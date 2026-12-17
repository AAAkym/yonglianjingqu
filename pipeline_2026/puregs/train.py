"""Full-frame 30k 3DGS fitting with absolute-gradient principal-axis refinement."""
import argparse
import concurrent.futures
import hashlib
import json
import math
import os
from pathlib import Path
import time

import cv2
import numpy as np
import torch
import torch.nn.functional as F
from torch import nn
from gsplat.optimizers import SelectiveAdam

from field import (initialize,cache_images,matrices,mip_filter,raster,image_path,
                   checkpoint,release,atomic_torch,effective,rectify)

RATE = {'means':.010, 'scales':.0045, 'quats':.001, 'opacities':.038, 'dc':.003, 'sh':.0006}
TOTAL = 30000
TARGET = 6100000
INTERVAL = 200


def share_device(step,count,host_bytes=0):
    """Let a foreground VR viewer finish a temporary allocation.

    The optimiser is still at the previous complete step. Never discard
    rays or change image resolution based on the free device memory.
    """
    budget=1350+(count*400-host_bytes)/1048576
    start=time.monotonic()
    for attempt in range(301):
        available=(torch.cuda.mem_get_info()[0]+torch.cuda.memory_reserved())/1048576
        if available>=budget:
            if attempt:print('GPU resumed',step,round(time.monotonic()-start,2),'s',flush=True)
            return
        if attempt==0:
            torch.cuda.empty_cache()
            print('GPU busy, preserving iteration',step,round(available),'of',round(budget),'MiB',flush=True)
        time.sleep(1.)
    raise TimeoutError('insufficient GPU memory for full sensor')


def schedule(views, steps):
    rng=np.random.default_rng(7210)
    basis=np.repeat(np.arange(len(views)),[v['weight'] for v in views])
    ids=np.concatenate([rng.permutation(basis) for _ in range(math.ceil(steps/len(basis)))])[:steps]
    return ids.tolist()


def observation(base,d,pilot):
    p=image_path(base,d)
    if p.exists():
        pixels=np.load(p)
    elif pilot:
        pixels=rectify(d,cv2.imread(str(base/'images'/d['name']))[:,:,::-1].copy())
    else:
        raise FileNotFoundError(p)
    return torch.from_numpy(pixels).pin_memory()


def ssim(a,b):
    if os.environ.get('PUREGS_FUSED_SSIM')=='1' and a.is_cuda and not b.requires_grad:
        from ssim7 import local_ssim
        return local_ssim(a,b)
    # Single-scale local statistics. All pixels participate at native resolution.
    x,y=a.permute(2,0,1)[None],b.permute(2,0,1)[None]
    means=F.avg_pool2d(torch.cat([x,y,x*x,y*y,x*y],1),7,1,3,count_include_pad=False)
    u,v,xx,yy,xy=means.chunk(5,dim=1)
    return (((2*u*v+.0001)*(2*(xy-u*v)+.0009)) /
            ((u.square()+v.square()+.0001)*(xx+yy-u.square()-v.square()+.0009))).mean()


def optimizers(params,exposure):
    opts={name:SelectiveAdam([{'params':[p],'lr':RATE[name]}],eps=1.e-15,betas=(.9,.999))
          for name,p in params.items()}
    return opts, torch.optim.Adam([exposure],lr=.001,eps=1.e-10)


@torch.no_grad()
def gather_stats(stats,info,d,subset):
    ids=info['gaussian_ids'].long()
    if subset is not None: ids=subset[ids]
    grad=info['means2d'].absgrad
    magnitude=torch.sqrt((grad[:,0]*(d['width']*.5))**2+(grad[:,1]*(d['height']*.5))**2)
    stats[ids,0]+=magnitude
    stats[ids,1]+=1
    stats[ids,2]+=magnitude.gt(1.e-11).float()
    mask=torch.zeros(len(stats),dtype=torch.bool,device=stats.device)
    mask[ids]=True
    return mask


@torch.no_grad()
def principal_axis(q,axis):
    q=F.normalize(q,dim=1)
    v=F.one_hot(axis,3).float()
    t=2*torch.linalg.cross(q[:,1:],v)
    return v + q[:,:1]*t + torch.linalg.cross(q[:,1:],t)


@torch.no_grad()
def refine(field,opts,mip,stats,step,start_count,target,finish=19600):
    """Budgeted gradient allocation. A split preserves the parent first moment."""
    s,alpha=effective(field,mip)
    large,axis=s.max(1)
    score=stats[:,0]/stats[:,1].clamp_min(1)
    # Avoid spending the budget on unsupported floaters or invisible padding.
    finite=torch.isfinite(score)&torch.isfinite(alpha)&torch.isfinite(large)
    dead=(~finite)|(large>12.)|(field['means'][:,1]<-10.)
    if step>2200: dead|=(alpha<.003)&(stats[:,1]>0)
    if step>4600: dead|=stats[:,2]==0
    # Rapid early refinement, then largely freeze geometry for radiance fitting.
    t=min(1.,max(0.,(step-400)/(finish-400)))
    goal=start_count+round((target-start_count)*(1-(1-t)**1.6))
    survivors=torch.where(~dead)[0]
    budget=max(0,min(goal-len(survivors),len(survivors)//4))
    candidate=(~dead)&(score>1.e-7)&(stats[:,1]>0)&(alpha>.009)&(large>1.25*mip)
    scores=torch.where(candidate,score*alpha.sqrt()*(stats[:,1].clamp(max=12)/12).pow(.15),-1.)
    sel=torch.topk(scores,budget,sorted=False).indices
    sel=sel[scores[sel]>0]
    # One parent becomes two children, separated along the longest eigenvector.
    dead[sel]=True
    rest=torch.where(~dead)[0]
    idx=torch.cat([rest,sel,sel])
    M=len(sel)
    split_axis=axis[sel]
    direction=principal_axis(field['quats'][sel],split_axis)
    displacement=direction*torch.exp(field['scales'][sel]).max(1).values[:,None]*.59
    for name,p in list(field.items()):
        opt=opts[name]
        previous=opt.state.pop(p,{})
        values=p.detach().index_select(0,idx)
        if M:
            if name=='means':
                values[-2*M:-M]-=displacement
                values[-M:]+=displacement
            elif name=='scales':
                values[-2*M:]-=F.one_hot(split_axis,3).float().repeat(2,1)*math.log(1.58)
            elif name=='opacities':
                values[-2*M:]=torch.logit((values[-2*M:].sigmoid()*.78).clamp(.005,.99))
        new=nn.Parameter(values)
        field[name]=new
        opt.param_groups[0]['params']=[new]
        for k,v in list(previous.items()):
            if isinstance(v,torch.Tensor) and v.ndim>0:
                v=v.index_select(0,idx)
                if M: v[-2*M:]=0.
                previous[k]=v
        if previous: opt.state[new]=previous
    new_stats=stats[idx]
    new_stats[:,:2]=0
    print('refine',step,'retained',len(rest),'split',M,'pruned',len(stats)-len(rest)-M,
          'size',len(idx),'goal',goal,flush=True)
    return mip[idx],new_stats


@torch.no_grad()
def frustum(field,camera,d):
    # Conservative guard band for large ellipsoids. gsplat then rejects
    # individual projected conics and clips them to the exact image tiles.
    if len(field['means'])<350000: return None
    pos=field['means']@camera[:3,:3].T+camera[:3,3]
    x,y,z=pos.unbind(1)
    m=field['scales'].amax(1).exp()*5.5+.04
    ok=(z>.1)&(x.abs()<(d['width']*.52/d['fx'])*z+m)&(y.abs()<(d['height']*.52/d['fx'])*z+m)
    return torch.where(ok)[0]


def save(folder,params,mip,exp,opts,affine,stats,step,n0,identity):
    atomic_torch(dict(field=params.state_dict(),mip=mip,exposure=exp.detach(),steps=step,
                      optim={k:o.state_dict() for k,o in opts.items()},affine=affine.state_dict(),
                      stats=stats,start_count=n0,identity=identity),folder/'resume.pt')


@torch.no_grad()
def evaluate(folder,root,views,V,K,params,mip,exp,step,preview=False):
    result=[]
    chosen=[i for i,d in enumerate(views) if d['benchmark'] or d['time'] is None]
    if preview: chosen=chosen[::max(1,len(chosen)//4)]
    dest=folder/('preview' if preview else 'evaluation')
    dest.mkdir(exist_ok=True)
    for i in chosen:
        d=views[i]
        selection=frustum(params,V[i],d)
        image,depth,alpha=raster(params,mip,d,V[i],K[i],exp[i],True,indices=selection)
        original=observation(root,d,True).to('cuda').float()/255.
        rmse=torch.mean((image.clip(0.,1.)-original).square()).sqrt()
        score=-20*torch.log10(rmse)
        rgb=(image.clip(0.,1.)*255+.5).byte().cpu().numpy()
        key=Path(d['name']).stem
        assert cv2.imwrite(str(dest/(key+'.png')),rgb[:,:,::-1])
        result.append(dict(name=d['name'],step=step,psnr_db=float(score),alpha_50_pct=float((alpha>.5).float().mean()),
                           observed_depth_median_m=float(depth[alpha>.55].median())))
    (dest/'scores.json').write_text(json.dumps(result,indent=2))
    print('evaluation',[round(d['psnr_db'],2) for d in result],flush=True)


def main(root,pilot=0,auxiliary=False,until=TOTAL,depth_tracks=False,full_lens=False):
    cv2.setNumThreads(1)
    torch.manual_seed(1729)
    torch.set_num_threads(1)
    path=root/('pilot_views.json' if pilot else 'views.json')
    identity=hashlib.sha256(path.read_bytes()).hexdigest()
    views=json.loads(path.read_text())
    folder=root/('pilot' if pilot else 'trained')
    folder.mkdir(exist_ok=True)
    if auxiliary:
        from native4k import camera_windows,prefetch,crop
        if full_lens:from window_raster import candidates,window_rgb
        assert not pilot and len(views)>=1200
        if any(d.get('epoch')!='dec17' for d in views):raise ValueError('wrong supplemental epoch')
    elif full_lens:raise ValueError('the primary images are already full-frame')
    elif not pilot:
        assert sum(d['time'] is not None for d in views)>=1200
        assert sum(d['time'] is None and d['weight']==4 for d in views)==6
        assert all((v['width'],v['height'])==((1920,1080) if v['time'] is not None else (2000,1500)) for v in views)
        cache_images(root,views)
    V,K=matrices(views)
    steps=pilot or until
    if not 0<steps<=TOTAL:raise ValueError('bad step limit')
    order=schedule(views,pilot or TOTAL)
    if auxiliary:tiles=camera_windows(views,order)
    tracks=None
    if depth_tracks:
        from depth_fit import DepthTracks,summarize
        tracks=DepthTracks(root/'depth_tracks.npz',identity)
        if len(tracks.spans)!=len(views):raise ValueError('wrong track count')
        checks=[]
    if pilot: order[0]=len(views)-1
    start=0
    if (folder/'resume.pt').exists() and not pilot:
        params,mip,exp,ck=checkpoint(folder/'resume.pt')
        assert ck['identity']==identity
        opts,affine=optimizers(params,exp)
        for k,o in opts.items():o.load_state_dict(ck['optim'][k])
        affine.load_state_dict(ck['affine'])
        start,n0,stats=ck['steps'],ck['start_count'],ck['stats'].cuda()
        del ck
        print('resumed',start,'N',len(mip),flush=True)
    else:
        params=initialize(root,pilot)
        n0=len(params['means'])
        mip=mip_filter(params['means'],views,V,K)
        stats=torch.zeros((n0,3),device='cuda')
        exp=nn.Parameter(torch.zeros((len(views),6),device='cuda'))
        opts,affine=optimizers(params,exp)
    print('training',torch.cuda.get_device_name(),'views',len(views),'start',start,'steps',steps,'initial',n0,flush=True)
    if tracks:
        print('depth tracks',tracks.digest,'start',start,flush=True)
        with (folder/'depth_runs.jsonl').open('a') as file:
            file.write(json.dumps(dict(begin=start,end=steps,digest=tracks.digest,full_lens=full_lens,
                 fused_ssim=os.environ.get('PUREGS_FUSED_SSIM')=='1'))+'\n')
    rolling=torch.zeros(3,device='cuda')
    timer=time.monotonic()
    samples=0
    with concurrent.futures.ThreadPoolExecutor(max_workers=3 if auxiliary else 1) as pool:
        future=None
        if auxiliary:iterator=prefetch(root,views,pool,order,tiles,start,steps)
        for ix in range(start,steps):
            step=ix+1
            if auxiliary and full_lens and ix%5==0:share_device(step,len(mip))
            i=order[ix]
            d=views[i]
            if auxiliary:
                pixels=next(iterator)
            else:
                pixels=future.result() if future is not None else observation(root,d,pilot)
                if step<steps: future=pool.submit(observation,root,views[order[step]],pilot)
            target=pixels.cuda(non_blocking=True).float()/255.
            for opt in [*opts.values(),affine]: opt.zero_grad(set_to_none=True)
            degree=int(step>=900 or bool(pilot))
            if auxiliary and full_lens and degree:
                window=tiles[ix]
                viewport=dict(width=window[2],height=window[3])
                subset=candidates(params,mip,d,V[i],window)
                img,info,*geometry=window_rgb({k:p.index_select(0,subset) for k,p in params.items()},
                    mip.index_select(0,subset),d,V[i],K[i],exp[i],window,train_depth=bool(tracks))
            elif auxiliary:
                viewport,intrinsic,subset=crop(params,V[i],K[i],tiles[ix])
            else:
                viewport,intrinsic,subset=d,K[i],frustum(params,V[i],d)
            if not (auxiliary and full_lens and degree):
                img,info,*geometry=raster(params,mip,viewport,V[i],intrinsic,exp[i],
                                           degree=degree,indices=subset,train_depth=bool(tracks))
            l1=(img-target).abs().mean()
            structural=ssim(img,target)
            # Only the visible subset needs anisotropy regularisation this step.
            selected=info['gaussian_ids'].long()
            scales=params['scales'].index_select(0,selected if subset is None else subset[selected])
            excess=F.relu(scales.amax(1)-scales.amin(1)-math.log(8.))
            # A native crop can contain nothing but sky. There is no shape
            # penalty in that case. Still supervise its RGB and exposure.
            if not len(selected):
                print('empty frustum',step,d['name'],tiles[ix] if auxiliary else 'full',flush=True)
            anisotropy=excess.square().sum()/max(1,len(selected))
            prior=exp[i].square().mean()
            if d['time'] is not None and i>0 and d.get('code')==views[i-1].get('code'):
                prior=prior+(exp[i]-exp[i-1]).square().mean()
            loss=.8*l1+.2*(1-structural)+.006*anisotropy+.025*prior
            if tracks:
                window=tiles[ix] if auxiliary else None
                loss+=.75*tracks.loss(i,*geometry,window=window)
                if step%10==0:checks.append(tracks.validation(i,*geometry,window=window))
            loss.backward()
            del geometry
            mask=gather_stats(stats,info,viewport,subset)
            for name,opt in opts.items():
                rate=RATE[name]
                if name=='means':rate*=min(1.,.12+step/600.)*math.exp(-4.35*ix/TOTAL)
                elif ix>20500:rate*=.25+.75*(TOTAL-ix)/9500
                opt.param_groups[0]['lr']=rate
                opt.step(mask)
                opt.zero_grad(set_to_none=True)
            affine.step()
            with torch.no_grad():
                exp[:,:3].clamp_(-.38,.38)
                exp[:,3:].clamp_(-.12,.12)
                rolling+=torch.stack([loss.detach(),-10*torch.log10((img.detach().clip(0.,1.)-target).square().mean()),structural.detach()])
            samples+=1
            del info,mask,img,scales,anisotropy,loss,selected,excess,l1,structural,target,prior,subset
            if (not pilot and step%INTERVAL==0 and 600<=step<=21000) or (pilot and step==pilot//2):
                mip,stats=refine(params,opts,mip,stats,step if not pilot else 5400,n0,TARGET if not pilot else 2*n0)
            if step==1 or step%(5 if pilot else 100)==0 or step==steps:
                metrics=(rolling/samples).tolist()
                wall=time.monotonic()-timer
                entry=dict(step=step,n=len(mip),loss=metrics[0],psnr_batch=metrics[1],ssim=metrics[2],
                           steps_s=round(samples/wall,3),peak_MiB=int(torch.cuda.max_memory_allocated()/2**20))
                if tracks and checks:
                    entry['depth_validation']=summarize(checks)
                    checks.clear()
                print(json.dumps(entry),flush=True)
                if not all(math.isfinite(m) for m in metrics): raise ValueError(entry)
                with (folder/'trace.jsonl').open('a') as f: f.write(json.dumps(entry,allow_nan=False)+'\n')
                rolling.zero_()
                samples=0
                timer=time.monotonic()
            if not pilot and (step%2000==0 or step in (500,1000,3000,steps)):
                save(folder,params,mip,exp,opts,affine,stats,step,n0,identity)
                if step%4000==0 and not auxiliary:
                    evaluate(folder,root,views,V,K,params,mip,exp,step,preview=True)
    if not pilot and steps<TOTAL:return
    sample=dict(sha256=identity,counts=np.bincount(order,minlength=len(views)).tolist())
    if auxiliary:
        sample.update(epoch='dec17',pixel_scale=1.,window_overlap=64,
                      windows_sha256=hashlib.sha256(np.array(tiles,dtype='<i4').tobytes()).hexdigest())
    (folder/'sampling.json').write_text(json.dumps(sample))
    del opts,affine,stats
    params,mip,n=release(params,mip,exp,views,steps,folder)
    if not auxiliary:evaluate(folder,root,views,V,K,params,mip,exp,steps,preview=bool(pilot))
    print('DONE',steps,n,flush=True)
    if not pilot and not 4000000<=n<=8000000:
        raise ValueError(f'effective count outside the specification: {n}')


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--root',type=Path,default=Path.cwd())
    parser.add_argument('--pilot',type=int,default=0,help='kernel exercise only, isolated from the production output')
    parser.add_argument('--supplement',action='store_true',help='independent native 4K epoch')
    parser.add_argument('--depth-tracks',action='store_true',help='supervise ED on registered feature tracks')
    parser.add_argument('--full-lens',action='store_true',help='project wide 4K lenses before pixel tiling')
    parser.add_argument('--until',type=int,default=TOTAL,help='save a resumable intermediate checkpoint')
    args=parser.parse_args()
    main(args.root,args.pilot,args.supplement,args.until,args.depth_tracks,args.full_lens)

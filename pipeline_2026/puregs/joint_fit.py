"""Finish the 24k flight field with high-resolution ground and UAV evidence.

One field for every rendering camera. The December epoch can introduce new
3D samples with a different season and exposure. New UAV images only update
the added points. Full-sensor ground views may also constrain appearance,
opacity and scale. Original views see all points and may adjust all of them.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import math
from pathlib import Path
import time
import cv2
import numpy as np
import torch
from torch import nn
from field import atomic_torch,checkpoint,matrices,mip_filter,raster,effective,release
from train import optimizers,ssim,frustum,observation,share_device
from native4k import crop,camera_windows,pixels
from quality import proposals,curriculum
from depth_fit import DepthTracks,summarize

PREFIX=24000
TOTAL=30000
FLIGHT=1506
# Rates for original, December stereo and new ground samples, respectively.
RATES=[
    dict(means=.000071,scales=.0011,quats=.00064,opacities=.009,dc=.0012,sh=.0009),
    dict(means=.0024,scales=.014,quats=.011,opacities=.065,dc=.012,sh=.013),
    dict(means=.0014,scales=.016,quats=.022,opacities=.072,dc=.018,sh=.016),
]


def read(path):
    return json.loads(path.read_text())


def digest(path):
    with path.open('rb') as file:return hashlib.file_digest(file,'sha256').hexdigest()


def inputs(work,root):
    stage=work/'dec17/street'
    photos=read(stage/'accepted.json')
    first=read(work/'joint/views.json')
    aerial=read(root/'supplement.json')
    if len(first)!=FLIGHT or len(photos)<3:raise ValueError('missing cameras')
    base=root/'images'
    base.mkdir(exist_ok=True,parents=True)
    for name,target in [('support',work/'dec17/images'),('street',work/'dec17/phone')]:
        dest=base/name
        if not dest.exists():dest.symlink_to(target.resolve())
        if dest.resolve()!=target.resolve():raise ValueError(dest)
    if digest(root/'supplement.npz')!=read(root/'supplement-meta.json')['sha256']:raise ValueError('bad stereo seed')
    street=[];data=[]
    for r in photos:
        if not r['accepted']:raise ValueError('unregistered phone shot')
        n=r['name'][:3]
        info=read(stage/'proposals'/(n+'.json'))
        path=stage/'proposals'/(n+'.npz')
        raw=base/'street'/r['name']
        if digest(path)!=info['output_sha256'] or digest(raw)!=info['input_sha256']:raise ValueError('bad street seed')
        with np.load(path) as file:data.append({k:file[k] for k in ('xyz','rgb','sigma')})
        v={k:r[k] for k in ['width','height','center','w2c','fx','radial']}
        v.update(weight=1,name='street/'+r['name'],time=None,epoch='dec17',kind='street',benchmark=False,
                 pose_source='multi-view resection' if r.get('region') else 'triangulated landmarks and two-view registration')
        street.append(v)
    np.savez(root/'street.npz',**{k:np.concatenate([v[k] for v in data]) for k in data[0]})
    views=first+aerial+street
    for d in views[FLIGHT:]:
        if not (base/d['name']).is_file():raise FileNotFoundError(d['name'])
    encoded=json.dumps(views,separators=(',',':'),allow_nan=False)+'\n'
    if (root/'views.json').exists() and (root/'views.json').read_text()!=encoded:raise ValueError('different input')
    (root/'views.json').write_text(encoded)
    return views


def schedule(views,clean_rays=False):
    order,focus,key=curriculum(views[:FLIGHT],20000)
    aerial=[i for i,d in enumerate(views) if d.get('kind')=='supplement']
    phone=[i for i,d in enumerate(views) if d.get('kind')=='street']
    rng=np.random.default_rng(20261217)
    main=np.repeat(np.arange(FLIGHT),[d['weight'] for d in views[:FLIGHT]])
    reference=np.repeat(np.array(key),[views[i]['weight'] for i in key])
    # The same 4:1 sampling ratio applies to every full primary and key-view
    # shuffle. Each new UAV image is observed in four native tiled windows.
    cycles=76 if clean_rays else 88
    remain=TOTAL-PREFIX-4*len(aerial)-4*cycles*len(phone)-2*len(main)
    if remain<0:raise ValueError('requested samples exceed the 30k budget')
    schedule=np.concatenate([np.tile(aerial,4),np.tile(phone,4*cycles),np.tile(main,2),
        np.tile(reference,remain//len(reference)),rng.permutation(reference)[:remain%len(reference)]])
    rng.shuffle(schedule)
    if clean_rays:
        # Leave a final exposure/detail pass, without changing a single
        # sampling count. Skip new-season aerial observations in this pass.
        tail=np.flatnonzero(np.isin(schedule,key))[:238]
        rest=np.delete(schedule,tail)
        selected=np.flatnonzero((rest<FLIGHT)|np.isin(rest,phone))[-408:]
        final=np.r_[schedule[tail],rest[selected]]
        rng.shuffle(final)
        schedule=np.r_[np.delete(rest,selected),final]
    order[PREFIX:]=schedule.tolist()
    extra=[i for i in order[PREFIX:] if i>=FLIGHT]
    windows=iter(camera_windows(views,extra))
    viewports=[None]*PREFIX+[next(windows) if i>=FLIGHT else None for i in order[PREFIX:]]
    return order,viewports,key


@torch.no_grad()
def initialize(work,root,views,V,K,source,clean_rays=False):
    base,mip,exp,ck=checkpoint(source)
    if ck['steps']!=PREFIX or ck['identity']!=digest(work/'joint/views.json') or ck['refinement']['step']!=20000:
        raise ValueError('not the verified 24k source')
    del ck
    new=[proposals(root/key) for key in ('supplement.npz','street.npz')]
    excluded=[0,0,0]
    drop=torch.zeros_like(mip,dtype=torch.bool)
    if clean_rays:
        from visibility import ray_limits,conflicts
        limits=ray_limits(work,views)
        for j,g in enumerate([base,*new]):
            size=g['scales'].amax(1).exp().cpu().numpy()
            bad=conflicts(g['means'].cpu().numpy(),limits,j<2,size)
            excluded[j]=int(bad.sum())
            if bad.mean()>.08:raise ValueError('camera disagreement beyond safe bounds')
            if j==0:drop=torch.from_numpy(bad).to(mip.device)
            else:
                keep=torch.from_numpy(~bad).to(mip.device)
                new[j-1]=nn.ParameterDict({k:nn.Parameter(v[keep]) for k,v in g.items()})
        print('conflicting proposals by group',excluded,flush=True)
    sizes=[len(v['means']) for v in new]
    # Reallocate low-opacity coefficients instead of spatial subsampling,
    # duplicating distant scenery or cutting high-contribution field regions.
    _,opacity=effective(base,mip)
    replace=int(len(mip)-excluded[0]+sum(sizes)-7970000)
    if not 0<replace<1500000:raise ValueError('inconsistent density allocation')
    spent=torch.topk(opacity.masked_fill(drop,torch.inf),replace,largest=False)
    threshold=float(spent.values.max())
    if threshold>.04:raise ValueError('would remove strong opacities')
    keep=~drop;keep[spent.indices]=False
    old=nn.ParameterDict({k:nn.Parameter(v[keep]) for k,v in base.items()})
    filters=[mip[keep]]
    del base,mip,opacity,spent
    new[0]['opacities'].fill_(-.85 if clean_rays else .05)
    new[1]['opacities'].fill_(1.35 if clean_rays else .18)
    priority=[i for i,v in enumerate(views) if v['weight']==4 or v.get('kind')=='street']
    sampling=[dict(d,weight=4 if i in priority else 1) for i,d in enumerate(views)]
    for d in new:filters.append(mip_filter(d['means'],sampling,V,K))
    exposure=nn.Parameter(torch.cat([exp.detach(),exp.new_zeros((len(views)-FLIGHT,6))]))
    info=dict(weakest_reused=replace,max_reused_alpha=threshold,groups=list(map(len,filters)),
              clean_rays=clean_rays,visibility_excluded=excluded,
              flight_checkpoint_sha256=digest(source),supplement_sha256=digest(root/'supplement.npz'),
              street_sha256=digest(root/'street.npz'))
    return [old,*new],filters,exposure,info


def merged(fields,filters):
    return {k:torch.cat([g[k].detach() for g in fields]) for k in fields[0]},torch.cat(filters)


def main(work,root,source,until=TOTAL,clean_rays=False,full_lens=False,packed_adam=False,host_moments=False):
    cv2.setNumThreads(1)
    torch.set_num_threads(1)
    torch.manual_seed(22842)
    if host_moments and not packed_adam:raise ValueError('host moments require packed Adam')
    if packed_adam:
        from packed_adam import collect,update,load,host_moments as stage_moments
        load(torch.device('cuda',torch.cuda.current_device()))
    if full_lens:
        if not clean_rays:raise ValueError('full-lens training needs calibrated free rays')
        from window_raster import candidates,window_rgb
    views=inputs(work,root)
    order,windows,key=schedule(views,clean_rays)
    identity=digest(root/'views.json')
    V,K=matrices(views)
    depth=DepthTracks(work/'joint/depth_tracks.npz',digest(work/'joint/views.json'))
    folder=root/'trained'
    folder.mkdir(exist_ok=True)
    if (folder/'resume.pt').exists():
        full,mip,exp,ck=checkpoint(folder/'resume.pt')
        if ck['identity']!=identity:raise ValueError('incompatible checkpoint')
        start=ck['steps']
        info=ck['allocation']
        if bool(info.get('clean_rays'))!=clean_rays:raise ValueError('different visibility recipe')
        if bool(info.get('full_lens'))!=full_lens:raise ValueError('different sensor projection')
        cuts=np.r_[0,np.cumsum(info['groups'])]
        fields=[];filters=[]
        for a,b in zip(cuts[:-1],cuts[1:]):
            fields.append(nn.ParameterDict({k:nn.Parameter(v.detach()[a:b]) for k,v in full.items()}))
            filters.append(mip[a:b])
        del full,mip
    else:
        fields,filters,exp,info=initialize(work,root,views,V,K,source,clean_rays)
        info['full_lens']=full_lens
        ck=None
        start=PREFIX
    assert PREFIX<=start<=until<=TOTAL
    opts=[]
    for field in fields:
        opt,affine=optimizers(field,exp)
        opts.append(opt)
    if ck:
        affine.load_state_dict(ck['affine'])
        for op,previous in zip(opts,ck['optim']):
            for k,o in op.items():o.load_state_dict(previous[k])
        del ck,previous
    host_bytes=0
    if host_moments:
        for k in ('sh','quats','scales','dc','opacities'):
            host_bytes+=stage_moments(opts[0][k])
        torch.cuda.empty_cache()
        print('mapped FP32 moments MiB',round(host_bytes/2**20,1),flush=True)
    sampling=dict(sha256=identity,counts=np.bincount(order[:until],minlength=len(views)).tolist(),
        allocation=info,depth_sha256=depth.digest,prefix_steps=PREFIX,run_until=until,
        original_views=FLIGHT,plan_sha256=hashlib.sha256(np.array(order,dtype='<u2').tobytes()).hexdigest(),
        native_crop_overlap=64,input_count=len(views),project_before_crop=full_lens,
        compact_optimizer_gradients=packed_adam,mapped_fp32_moment_bytes=host_bytes)
    (folder/'sampling.json').write_text(json.dumps(sampling,indent=1)+'\n')
    print('joint flight and supplemental epoch',start,until,info,flush=True)
    street=[i for i,d in enumerate(views) if d.get('kind')=='street']
    reference={i:observation(work/'local30',views[i],False) for i in key}
    phone_cache={}

    def data(i,window):
        if i in reference:return reference[i]
        if i in street:
            k=(i,window)
            if k not in phone_cache:phone_cache[k]=pixels(root,views[i],window)
            return phone_cache[k]
        if i>=FLIGHT:return pixels(root,views[i],window)
        return observation(work/'local30',views[i],False)

    def project(i,window,meter=False):
        d=views[i]
        if window and full_lens:
            indices=[candidates(g,f,d,V[i],window) for g,f in zip(fields,filters)]
        elif window:
            select=[crop(g,V[i],K[i],window) for g in fields]
            indices=[row[2] for row in select]
            view,projection,_=select[0]
        else:
            view=d;projection=K[i]
            indices=[frustum(g,V[i],d) for g in fields]
            indices=[idx if idx is not None else torch.arange(len(f),device='cuda') for idx,f in zip(indices,filters)]
        visible=collect(fields,indices) if packed_adam else {
            k:torch.cat([g[k].index_select(0,idx) for g,idx in zip(fields,indices)]) for k in fields[0]}
        filt=torch.cat([g.index_select(0,idx) for g,idx in zip(filters,indices)])
        if window and full_lens:
            img,extra=window_rgb(visible,filt,d,V[i],K[i],exp[i],window)
            metric=[]
        else:
            img,extra,*metric=raster(visible,filt,view,V[i],projection,exp[i],train_depth=meter)
        return img,extra,indices,metric,visible

    @torch.no_grad()
    def audit(step):
        scores=[];ground=[];checks=[]
        random=[i for i in range(0,1500,63) if i not in key]
        for i in key+random:
            if packed_adam:share_device(step,sum(map(len,filters)),host_bytes)
            image,extra,indices,metric,visible=project(i,None,True)
            del extra,indices,visible
            pixels0=data(i,None).cuda().float()/255
            scores.append(round(float(-10*torch.log10((image.clamp(0,1)-pixels0).square().mean())),4))
            checks.append(depth.validation(i,*metric))
            del image,pixels0,metric
        for i in street:
            if packed_adam:share_device(step,sum(map(len,filters)),host_bytes)
            errors=[]
            for tile in sorted({w for n,w in zip(order,windows) if n==i}):
                image=project(i,tile)[0].clamp(0,1)
                target=data(i,tile).cuda().float()/255
                errors.append(float((image-target).square().mean()))
            ground.append(round(float(-10*np.log10(np.mean(errors))),4))
        result=dict(step=step,keys=scores[:len(key)],flight_median=round(float(np.median(scores[len(key):])),4),
            flight_ids=random,flight=scores[len(key):],phone_tiles=ground,phone_ids=street,
            depth_validation=summarize(checks))
        with (folder/'scores.jsonl').open('a') as out:out.write(json.dumps(result,allow_nan=False)+'\n')
        print('audit',step,'min key',min(result['keys']),'flight',result['flight_median'],'phone',ground,
            'metric',result['depth_validation'],flush=True)
        return result

    @torch.no_grad()
    def save(step):
        if host_moments:
            torch.cuda.synchronize()
            field={k:torch.cat([g[k].detach().cpu() for g in fields]) for k in fields[0]}
            mip=torch.cat([f.cpu() for f in filters])
        else:field,mip=merged(fields,filters)
        atomic_torch(dict(field=field,mip=mip,steps=step,identity=identity,allocation=info,exposure=exp.detach(),
                          optim=[{k:o.state_dict() for k,o in op.items()} for op in opts],
                          affine=affine.state_dict()),folder/'resume.pt')

    if start==PREFIX:audit(start)
    stats=torch.zeros(3,device='cuda')
    t=time.monotonic()
    steps=0
    with ThreadPoolExecutor(max_workers=2) as pool:
        jobs={}
        for ix in range(start,until):
            for j in range(ix,min(ix+3,until)):
                if j not in jobs:jobs[j]=pool.submit(data,order[j],windows[j])
            step=ix+1
            if packed_adam and ix%5==0:share_device(step,sum(map(len,filters)),host_bytes)
            i=order[ix]
            raw=jobs.pop(ix).result()
            target=raw.cuda(non_blocking=True).float()/255.
            affine.zero_grad(set_to_none=True)
            primary=i<FLIGHT
            # Use all three groups for every render. Ground lenses observe the
            # undersides of the broad old kernels. Let them refine covariance,
            # opacity and radiance without relocating any old observations.
            ground=full_lens and i in street
            for k,value in fields[0].items():
                value.requires_grad_(primary or (ground and k not in ('means','quats')))
            img,raster_info,ids,maps,visible=project(i,windows[ix],primary)
            scales=visible['scales']
            delta=img-target
            mse=delta.square().mean()
            l1=delta.abs().mean()
            structure=ssim(img,target)
            high=(scales.amax(1)-scales.amin(1)-math.log(7.)).relu().square()
            penalty=high.sum()/max(len(high),1)
            loss=.34*l1+.16*mse+.08*(1-structure)+.42*mse.clamp_min(1.e-7).sqrt()+.005*penalty+.026*exp[i].square().mean()
            if primary:loss+=.44*depth.loss(i,*maps)
            loss.backward()
            # Continue SelectiveAdam only on points actually contributing.
            selected=raster_info['gaussian_ids'].long()
            offset=0
            for group,(op,index,rate) in enumerate(zip(opts,ids,RATES)):
                if group or primary or ground:
                    in_group=(selected>=offset)&(selected<offset+len(index))
                    mask=torch.zeros(len(index) if packed_adam else len(filters[group]),device='cuda',dtype=torch.bool)
                    local=selected[in_group]-offset
                    mask[local if packed_adam else index[local]]=True
                    tfrac=(ix-PREFIX)/(TOTAL-PREFIX)
                    for k,o in op.items():
                        if group==0 and ground and k in ('means','quats'):continue
                        lr=rate[k]*math.exp((-2.5 if k=='means' else -1.35)*tfrac)
                        if group==0 and ground:
                            # Extra exposure directions constrain the SH lobes.
                            # Keep the view-independent mean colour stable.
                            lr*=dict(scales=7.,opacities=5.5,sh=10.,dc=1.25)[k]
                        if group==2 and i not in street:lr*=.026 if clean_rays else .085
                        if group==1 and i in street:lr*=.25
                        if group==1 and primary:lr*=.87 if clean_rays else .64
                        if group==0 and i in key:lr*=1. if clean_rays else .8
                        o.param_groups[0]['lr']=lr
                        if packed_adam:
                            update(o,index,mask,visible[k].grad[offset:offset+len(index)])
                        else:
                            o.step(mask)
                            o.zero_grad(set_to_none=True)
                    del mask,in_group,local
                offset+=len(index)
            affine.param_groups[0]['lr']=.00024 if primary else .0014
            affine.step()
            with torch.no_grad():
                exp[:,:3].clamp_(-.38,.38);exp[:,3:].clamp_(-.12,.12)
                stats+=torch.stack([loss.detach(),-10*torch.log10(mse.detach()),structure.detach()])
            steps+=1
            del img,raster_info,ids,maps,scales,visible,target,delta,mse,l1,structure,high,loss,penalty,selected,raw
            if step%100==0 or step==start+1 or step==until:
                numbers=(stats/steps).tolist()
                entry=dict(step=step,loss=numbers[0],batch_db=numbers[1],ssim=numbers[2],
                    rate=round(steps/(time.monotonic()-t),3),peak_MiB=int(torch.cuda.max_memory_allocated()/2**20))
                print(entry,flush=True)
                with (folder/'trace.jsonl').open('a') as file:file.write(json.dumps(entry,allow_nan=False)+'\n')
                stats.zero_();t=time.monotonic();steps=0
            if step%1000==0 or step==until:save(step);audit(step)
    if until<TOTAL:return
    if host_moments:torch.cuda.synchronize()
    del opts,op,affine,field,opt
    params,filters=merged(fields,filters)
    del fields
    retained,mip,count=release(params,filters,exp,views,TOTAL,folder)
    if not 4000000<=count<=8000000:raise ValueError('unexpected effective count')
    print('completed joint field',count,flush=True)


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    for k in ('work','root','source'):ap.add_argument(k,type=Path)
    ap.add_argument('--until',type=int,default=TOTAL)
    ap.add_argument('--clean-rays',action='store_true',help='remove near-camera floaters before fitting')
    ap.add_argument('--full-lens',action='store_true',help='project on the original camera before cutting native windows')
    ap.add_argument('--packed-adam',action='store_true',help='retain gradients only for frustum candidates')
    ap.add_argument('--host-moments',action='store_true',help='use pinned memory for the largest FP32 moments')
    main(**vars(ap.parse_args()))

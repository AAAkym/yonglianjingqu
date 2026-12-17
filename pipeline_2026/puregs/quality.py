"""Second-stage native resolution fit of one 3D field. No per-view geometry.

Continue the same 8k absgrad reconstruction after introducing metric depth
proposals. Alternate complete shuffled traversals of the flight with sweeps
of the 16 reference cameras. Each pool samples an HD photograph four times
per participating video frame. Persist all actual sampling counts.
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
from field import (as_gpu,SH0,matrices,mip_filter,checkpoint,raster,atomic_torch,
                   release,cache_images,effective)
from train import frustum,optimizers,schedule,observation,ssim,evaluate

PREFIX=8000
TOTAL=30000
OLD=dict(means=.0023,scales=.0054,quats=.003,opacities=.044,dc=.0048,sh=.0035)
NEW=dict(means=.006,scales=.017,quats=.02,opacities=.072,dc=.017,sh=.024)


def curriculum(views,refill_step=None,depth_start=None):
    # The last partial shuffle is recorded in sampling.json as well.
    original=schedule(views,TOTAL)
    key=[i for i,v in enumerate(views) if v['benchmark'] or v['time'] is None]
    refs=[i for i in key for _ in range(views[i]['weight'])]
    assert len(key)==16 and len(refs)==34
    rng=np.random.default_rng(2145)
    # Warm up proposals against their measured colour, interleave ordinary
    # traversals and references, then finish with a balanced reference sweep.
    focus=np.zeros(TOTAL,dtype=bool)
    focus[PREFIX:PREFIX+800]=True
    focus[PREFIX+800:TOTAL-1400:4]=True
    focus[TOTAL-1400::2]=True
    if refill_step is not None:
        # Do not alter a single historical choice. Preserve the independent
        # primary and reference shuffle streams across portable checkpoints.
        if not PREFIX < refill_step < TOTAL:raise ValueError('bad refinement step')
        focus[refill_step:refill_step+170]=True
        focus[refill_step+170::2]=True
    if depth_start is not None:
        # Preserve the exact previous order and revisit a wider variety of
        # measured baselines during depth fitting.
        focus[depth_start:]=False
        focus[depth_start::4]=True
    n=int(focus.sum())
    ids=np.concatenate([rng.permutation(refs) for _ in range(math.ceil(n/len(refs)))])[:n]
    order=np.zeros(TOTAL,dtype=np.int32)
    order[~focus]=original[:TOTAL-n]
    order[focus]=ids
    return order.tolist(),focus,key


def proposals(path):
    with np.load(path) as hd:
        p=as_gpu(hd['xyz'])
        color=as_gpu(hd['rgb'])/255
        sizes=as_gpu(hd['sigma'])
    n=len(p)
    q=p.new_zeros(n,4)
    q[:,0]=1
    return nn.ParameterDict({k:nn.Parameter(v) for k,v in dict(means=p,quats=q,
          scales=sizes.log()[:,None].repeat(1,3),opacities=p.new_full((n,),-1.05),
          dc=(color-.5)/SH0,sh=p.new_zeros(n,3,3)).items()})


@torch.no_grad()
def reallocate(root,identity,views,V,K,field,filtered_mip,optimizer,step):
    """Reuse only weak supplemental splats. Never remove a base-field point."""
    file=root/'residual.npz'
    spec=json.loads((root/'residual.json').read_text())
    digest=hashlib.sha256(file.read_bytes()).hexdigest()
    if spec['sha256']!=digest or spec['cameras_sha256']!=identity or spec['input_steps']>step:
        raise ValueError('stale or mismatched refinement input')
    _,alpha=effective(field,filtered_mip)
    fresh=proposals(file)
    limit=.0068
    count=min(int((alpha<limit).sum()),len(fresh['means']))
    if not count:raise ValueError('no suitable opaque-error budget')
    weak,idx=alpha.topk(count,largest=False)
    for name,p in field.items():
        p[idx]=fresh[name][:count]
        for value in optimizer[name].state.get(p,{}).values():
            if torch.is_tensor(value) and value.shape==p.shape:value[idx]=0
    filtered_mip[idx]=mip_filter(fresh['means'][:count],views,V,K)
    details=dict(step=step,source_steps=spec['input_steps'],recycled=count,
                 max_recycled_alpha=float(weak.max()),source_sha256=digest)
    print('residual refinement',details,flush=True)
    return details


def split_file(path):
    """Make immutable transfer blocks while an interactive training cell runs."""
    h=hashlib.sha256()
    parts=[]
    with path.open('rb') as f:
        while data:=f.read(4*1024**2):
            h.update(data)
            part=path.parent/f'{path.name}.{len(parts):04d}.part'
            part.write_bytes(data)
            parts.append(hashlib.sha256(data).hexdigest())
    tmp=path.with_suffix('.manifest.tmp')
    tmp.write_text(json.dumps(dict(sha256=h.hexdigest(),parts=parts)))
    tmp.replace(path.parent/(path.name+'.parts.json'))
    print('ready',path.name,len(parts),h.hexdigest(),flush=True)


def resume_or_seed(root,start_path,views,V,K,identity):
    path=start_path or root/'field.pt'
    field,mip,exp,ck=checkpoint(path)
    step=ck['steps']
    count=json.loads((root/'allocation.json').read_text())
    n=count['base']
    if not start_path:
        assert step==PREFIX and len(mip)==n and len(exp)==len(views)
        extra=proposals(root/'extra.npz')
        new_filter=mip_filter(extra['means'],views,V,K)
        fields=[field,extra]
        filters=[mip,new_filter]
    else:
        assert ck['identity']==identity and ck['base']==n and step>=PREFIX
        fields=[nn.ParameterDict({k:nn.Parameter(v.detach()[sl].contiguous()) for k,v in field.items()})
                for sl in (slice(n),slice(n,None))]
        filters=[mip[:n],mip[n:]]
    assert sum(map(len,filters))==count['total']
    return fields,filters,exp,step,ck


@torch.no_grad()
def merge(fields,filters):
    return {k:torch.cat([v.detach(),fields[1][k].detach()]) for k,v in fields[0].items()},torch.cat(filters)


def main(root,restore=None,blocks=False,until=TOTAL,redensify=False,depth_tracks=False,compact=False):
    cv2.setNumThreads(1)
    torch.manual_seed(5712)
    torch.set_num_threads(1)
    path=root/'views.json'
    identity=hashlib.sha256(path.read_bytes()).hexdigest()
    views=json.loads(path.read_text())
    assert len(views)==1506
    assert all((v['width'],v['height'],v['weight'])==((1920,1080,1) if v['time'] is not None
               else (2000,1500,4)) for v in views)
    cache_images(root,views)
    V,K=matrices(views)
    fields,filters,exp,start,ck=resume_or_seed(root,restore,views,V,K,identity)
    change=ck.get('refinement')
    if redensify and change:raise ValueError('checkpoint already reallocated')
    refill_step=start if redensify else (change['step'] if change else None)
    tracks=None
    depth_start=ck.get('depth_start')
    if depth_tracks or depth_start is not None:
        from depth_fit import DepthTracks,summarize
        tracks=DepthTracks(root/'depth_tracks.npz',identity)
        if depth_start is None:depth_start=start
        if ck.get('depth_source',tracks.digest)!=tracks.digest:raise ValueError('wrong depth evidence')
        if len(tracks.spans)!=len(views):raise ValueError('wrong depth track count')
    if compact:
        from compact_rays import compact_raster
        if not tracks or depth_start!=24000:raise ValueError('compact refinement requires the 24k flight')
        if start>depth_start and not ck.get('compact'):raise ValueError('wrong checkpoint variant')
    order,focus,key=curriculum(views,refill_step,depth_start)
    folder=root/'quality'
    folder.mkdir(exist_ok=True)
    sample=dict(sha256=identity,counts=np.bincount(order,minlength=len(views)).tolist(),
                primary=np.bincount(np.array(order)[~focus],minlength=len(views)).tolist(),
                reference=np.bincount(np.array(order)[focus],minlength=len(views)).tolist())
    audit_ids=[i for i in range(0,1500,63) if i not in key]
    old,affine=optimizers(fields[0],exp)
    new,_=optimizers(fields[1],exp)
    opts=[old,new]
    if 'optim' in ck:
        for op,states in zip(opts,ck['optim']):
            for k,opt in op.items():opt.load_state_dict(states[k])
        affine.load_state_dict(ck['affine'])
    del ck
    if redensify:
        change=reallocate(root,identity,views,V,K,fields[1],filters[1],new,start)
    sample.update(refinement=change,complete_schedule_steps=TOTAL,run_until=until,compact=compact,
                  depth_start=depth_start,depth_source=tracks.digest if tracks else None,
                  prefix_steps=start,order_sha256=hashlib.sha256(np.array(order,dtype='<u2').tobytes()).hexdigest())
    (folder/'sampling.json').write_text(json.dumps(sample))
    print('quality',torch.cuda.get_device_name(),'start',start,'sizes',list(map(len,filters)),
          'target',until,'focus_steps',int(focus.sum()),flush=True)
    assert start<=until<=TOTAL
    cache={i:observation(root,views[i],False) for i in key}
    def pixels(i):
        return cache[i] if i in cache else observation(root,views[i],False)

    def render(i,regularize=False):
        d=views[i]
        ids=[frustum(g,V[i],d) for g in fields]
        visible={k:torch.cat([g[k].index_select(0,idx) for g,idx in zip(fields,ids)]) for k in fields[0]}
        mip=torch.cat([m.index_select(0,idx) for m,idx in zip(filters,ids)])
        if regularize:
            image,info,*depth=compact_raster(visible,mip,d,V[i],K[i],exp[i])
        else:
            image,info,*depth=raster(visible,mip,d,V[i],K[i],exp[i],train_depth=tracks is not None)
        return image,info,ids,visible['scales'],depth

    @torch.no_grad()
    def audit(step):
        scores=[];measurements=[]
        for i in key+audit_ids:
            image,_,_,_,depth=render(i)
            img=image.clamp(0,1)
            if tracks:measurements.append(tracks.validation(i,*depth))
            ref=pixels(i).cuda().float()/255
            scores.append(round(float(-10*torch.log10((img-ref).square().mean())),3))
        record=dict(step=step,keys=scores[:len(key)],flight_median=round(float(np.median(scores[len(key):])),3),
                    flight_ids=audit_ids,flight=scores[len(key):])
        if measurements:
            record['depth_validation']=summarize(measurements)
            print('reserved tracks',step,record['depth_validation'],flush=True)
        print('audit',step,record['keys'],'flight median',record['flight_median'],flush=True)
        with (folder/'scores.jsonl').open('a') as f:f.write(json.dumps(record)+'\n')

    @torch.no_grad()
    def save(step,portable):
        field,mip=merge(fields,filters)
        data=dict(field=field,mip=mip,exposure=exp.detach(),steps=step,base=len(filters[0]),identity=identity,
                  refinement=change,compact=compact)
        if tracks:data.update(depth_start=depth_start,depth_source=tracks.digest)
        if portable:
            path=root/f'qc{step}.pt'
            atomic_torch(data,path)
            if blocks:split_file(path)
        else:
            data.update(optim=[{k:o.state_dict() for k,o in op.items()} for op in opts],affine=affine.state_dict())
            atomic_torch(data,folder/'resume.pt')

    if tracks and start==depth_start:audit(start)
    if compact:
        with torch.no_grad():
            a=render(key[0])[0]
            b,info,*_=render(key[0],True)
            delta=(a-b).abs().mean().item()
            print('compact RGB mean error',delta,'dispersion',float(info['dispersion']),flush=True)
            if not delta<.0001:raise ValueError('inconsistent RGB rasterization')
            del a,b,info,_
    fields[0].requires_grad_(start>=PREFIX+800)
    rolling=torch.zeros(3,device='cuda')
    timer=time.monotonic()
    samples=0
    with ThreadPoolExecutor(max_workers=1) as pool:
        future=None
        for ix in range(start,until):
            if ix==PREFIX+800:fields[0].requires_grad_(True)
            step=ix+1
            i=order[ix]
            d=views[i]
            raw=future.result() if future is not None else pixels(i)
            if step<until:future=pool.submit(pixels,order[step])
            target=raw.cuda(non_blocking=True).float()/255
            affine.zero_grad(set_to_none=True)
            image,info,ids,scales,depth=render(i,compact)
            mse=(image-target).square().mean()
            l1=(image-target).abs().mean()
            structure=ssim(image,target)
            penalty=(scales.amax(1)-scales.amin(1)-math.log(8.)).relu().square().mean()
            prior=exp[i].square().mean()
            if d['time'] is not None and i>0:prior=prior+(exp[i]-exp[i-1]).square().mean()
            if change and focus[ix]:
                loss=.21*l1+.17*mse+.06*(1-structure)+.56*mse.clamp_min(1e-7).sqrt()+.005*penalty+.024*prior
            else:
                loss=.408*l1+.12*mse+.072*(1-structure)+.4*mse.clamp_min(1e-7).sqrt()+.005*penalty+.024*prior
            if tracks:loss=loss+tracks.loss(i,*depth)
            if compact:
                # Disallow a single enormous low-frequency ellipsoid from
                # obscuring the entire street at ground level. Leave room for
                # smooth water, roofs and background returns.
                spread=(scales.mean(1)-math.log(.75)).relu().square().mean()
                stage=(ix-depth_start)/(TOTAL-depth_start)
                strength=.46 if focus[ix] else 1.0
                loss+=strength*(.34*info['dispersion']+.026*spread)*min(1.,(1.-stage)*7.)
                del spread
            loss.backward()
            frac=(ix-PREFIX)/(TOTAL-PREFIX)
            visible=info['gaussian_ids'].long()
            offset=0
            for j,(op,indices,rates) in enumerate(zip(opts,ids,(OLD,NEW))):
                if j or ix>=PREFIX+800:
                    mask=filters[j].new_zeros(len(filters[j]),dtype=torch.bool)
                    inside=(visible>=offset)&(visible<offset+len(indices))
                    mask[indices[visible[inside]-offset]]=True
                    for name,opt in op.items():
                        rate=rates[name]*math.exp(-(3.1 if name=='means' else 1.65)*frac)
                        if j and not focus[ix]:rate*=.34
                        if not j and focus[ix]:rate*=.8
                        if j and change and focus[ix] and name!='means':
                            rate*=1.+.78*math.exp(-(ix-refill_step)/1800)
                        opt.param_groups[0]['lr']=rate
                        opt.step(mask)
                        opt.zero_grad(set_to_none=True)
                    del mask,inside
                offset+=len(indices)
            affine.param_groups[0]['lr']=.0011*math.exp(-1.6*frac)
            affine.step()
            with torch.no_grad():
                exp[:,:3].clamp_(-.38,.38)
                exp[:,3:].clamp_(-.12,.12)
                rolling+=torch.stack([loss.detach(),-10*torch.log10(mse.detach()),structure.detach()])
            samples+=1
            del image,info,ids,scales,target,loss,mse,l1,prior,structure,penalty,visible,depth
            if step%100==0 or step==until or step==start+1:
                val=(rolling/samples).tolist()
                row=dict(step=step,loss=val[0],psnr_batch=val[1],ssim=val[2],
                         steps_s=round(samples/(time.monotonic()-timer),3),
                         peak_MiB=int(torch.cuda.max_memory_allocated()/2**20))
                print(json.dumps(row),flush=True)
                if not all(math.isfinite(v) for v in val):raise ValueError(row)
                with (folder/'trace.jsonl').open('a') as f:f.write(json.dumps(row)+'\n')
                rolling.zero_()
                samples=0
                timer=time.monotonic()
            if step%2000==0 or step in (8800,until):audit(step)
            if step%2000==0 or step==until:save(step,False)
            if step in (12000,16000,20000,24000,28000,until) or (tracks and step==26000):save(step,True)
    if until<TOTAL:return
    scene,mip=merge(fields,filters)
    del opts,old,new
    retained,mip,count=release(scene,mip,exp,views,TOTAL,folder)
    assert 4000000<=count<=8000000
    evaluate(folder,root,views,V,K,retained,mip,exp,TOTAL)
    print('DONE',TOTAL,count,flush=True)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--root',type=Path,default=Path.cwd())
    p.add_argument('--restore',type=Path)
    p.add_argument('--blocks',action='store_true')
    p.add_argument('--redensify',action='store_true')
    p.add_argument('--depth-tracks',action='store_true')
    p.add_argument('--compact',action='store_true')
    p.add_argument('--until',type=int,default=TOTAL)
    a=p.parse_args()
    main(a.root,a.restore,a.blocks,a.until,a.redensify,a.depth_tracks,a.compact)

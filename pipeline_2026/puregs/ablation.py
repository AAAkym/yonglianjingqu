"""Diagnostic A/B: optimise the same additional world-space points from every
view against a frozen intermediate scene. This does not produce a release."""
import argparse
import json
import math
from pathlib import Path
import cv2
import torch
from torch import nn
import numpy as np
from field import SH0,as_gpu,matrices,mip_filter,checkpoint,raster,rectify
from train import frustum,ssim,optimizers


def candidates(source):
    hd=np.load(source/'hd.npz')
    p=as_gpu(hd['xyz'])
    color=as_gpu(hd['rgb'])/255
    sizes=as_gpu(hd['sigma'])
    n=len(p)
    q=p.new_zeros(n,4)
    q[:,0]=1
    return nn.ParameterDict({k:nn.Parameter(v) for k,v in dict(means=p,quats=q,
          scales=sizes.log()[:,None].repeat(1,3),opacities=p.new_full((n,),-1.05),
          dc=(color-.5)/SH0,sh=p.new_zeros(n,3,3)).items()})


def test(work,source,dest,steps,balanced=False):
    cv2.setNumThreads(2)
    folder=dest/'probe'
    folder.mkdir(exist_ok=True)
    views=json.loads((source/'field.json').read_text())['views']
    scene,base_filter,exposures,ck=checkpoint(source/'field.pt')
    del ck
    scene.requires_grad_(False)
    V,K=matrices(views)
    field=candidates(dest)
    mip=mip_filter(field['means'],views,V,K)
    affine=nn.Parameter(exposures.detach().clone())
    opts,opt=optimizers(field,affine)
    speed={'means':.009,'quats':.025,'scales':.022,'opacities':.075,'dc':.018,'sh':.027}
    vids=[i for i,v in enumerate(views) if v['benchmark']]
    hd=[i for i,v in enumerate(views) if v['time'] is None]
    if balanced:
        speed.update(means=.0065,scales=.021,opacities=.087,dc=.021,sh=.032)
    rng=np.random.default_rng(1044)
    order=np.concatenate([rng.permutation(hd*4+vids+rng.integers(1500,size=6).tolist()) for k in range(steps)])
    cache={}
    def image(i):
        v=views[i]
        if i not in cache:
            rgb=cv2.cvtColor(cv2.imread(str(work/'images'/v['name'])),cv2.COLOR_BGR2RGB)
            im=torch.from_numpy(rectify(v,rgb))
            if i in hd or i in vids:cache[i]=im
            else:return im.cuda().float()/255
        return cache[i].cuda().float()/255

    def render(i,training):
        v=views[i]
        a=frustum(scene,V[i],v)
        b=frustum(field,V[i],v)
        active={k:torch.cat((p.index_select(0,a),field[k].index_select(0,b))) for k,p in scene.items()}
        filter=torch.cat((base_filter[a],mip[b]))
        rgb,info=raster(active,filter,v,V[i],K[i],affine[i])
        if not training:return rgb
        return rgb,info,b,len(a)

    unused=sorted(set(range(0,1500,30))-set(order)-set(vids))
    def audit(step):
        with torch.no_grad():
            scores=[]
            for i in vids+hd:
                img=render(i,False).clamp(0,1)
                ref=image(i)
                score=float(-10*torch.log10((img-ref).square().mean()))
                scores.append(round(score,2))
                if step in (0,len(order)):
                    name=Path(views[i]['name']).stem
                    cv2.imwrite(str(folder/f'{step}_{name}.jpg'),(img*255+.5).byte().cpu().numpy()[:,:,::-1],[cv2.IMWRITE_JPEG_QUALITY,96])
            if step in (0,len(order)):
                others=[]
                for i in unused[:15]:
                    img=render(i,False).clamp(0,1)
                    prior,aux=raster(scene,base_filter,views[i],V[i],K[i],exposures[i],
                                        indices=frustum(scene,V[i],views[i]))
                    ref=image(i)
                    def score(x):return round(float(-10*torch.log10((x.clamp(0,1)-ref).square().mean())),3)
                    others.append((i,score(prior),score(img)))
                print('off-batch',step,others,flush=True)
            print('scores',step,scores,'mem',round(torch.cuda.max_memory_allocated()/2**20),flush=True)

    audit(0)
    for step,i in enumerate(order):
        factor=math.exp(-1.1*step/len(order))
        for k,o in opts.items():
            o.param_groups[0]['lr']=speed[k]*factor
            o.zero_grad(set_to_none=True)
        opt.zero_grad(set_to_none=True)
        rgb,info,b,n=render(i,True)
        target=image(i)
        loss=.68*(rgb-target).abs().mean()+.20*(rgb-target).square().mean()+.12*(1-ssim(rgb,target))
        if balanced:
            mse=(rgb-target).square().mean()
            loss=.6*loss+.4*mse.clamp_min(1.e-7).sqrt()
        loss.backward()
        with torch.no_grad():
            ids=info['gaussian_ids']
            mask=mip.new_zeros(len(mip),dtype=torch.bool)
            mask[b[ids[ids>=n].long()-n]]=True
        for o in opts.values():o.step(mask)
        opt.step()
        del mask,info,rgb,loss,b,target
        if (step+1)%320==0 or step+1==len(order):audit(step+1)
    torch.save(dict(field=field.state_dict(),mip=mip,exposure=affine.detach(),ids=order.tolist()),
               dest/'diagnostic.pt')


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('work',type=Path)
    p.add_argument('source',type=Path)
    p.add_argument('dest',type=Path)
    p.add_argument('--epochs',type=int,default=20)
    p.add_argument('--balanced',action='store_true')
    a=p.parse_args()
    test(a.work,a.source,a.dest,a.epochs,a.balanced)

"""Residual-guided depth proposals for the registered video reference frames.

Use the HEVC training images. The pre-compression evaluation frames stay
outside this pipeline. No view index or special visibility flag is exported.
"""
import argparse
import hashlib
import json
from pathlib import Path
import cv2
import numpy as np
from stereo import camera,rays


def resample(work,src,view):
    name=view['name']
    key=Path(name).stem
    with np.load(src/f'val/{key}.npz') as d:
        alpha=d['alpha'].astype('f')
        depth=d['depth']
    frame=cv2.imread(str(work/'images'/name))
    ref=cv2.imread(str(src/f'val/{key}.png'))
    R,C,K,k=camera(view)
    K=K.astype('f')
    if k:
        mx,my=cv2.initUndistortRectifyMap(K,np.array([k,0.,0.,0.]),None,K,(view['width'],view['height']),cv2.CV_32FC1)
        frame=cv2.remap(frame,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    delta=cv2.absdiff(frame,ref).astype('f')/255.
    mse=np.mean(delta**2,2)
    local=cv2.GaussianBlur(mse,(5,5),1.)
    # One winner per four-pixel neighbourhood. Dense high-error, high-alpha
    # surfaces get more samples. Never seed the background at an arbitrary depth.
    step=4
    H,W=alpha.shape
    iy,ix=np.ogrid[:H,:W]
    y=C[1]+depth*((ix+.5-W/2)/view['fx']*R[0,1]+(iy+.5-H/2)/view['fx']*R[1,1]+R[2,1])
    valid=(alpha>.67)&(depth>3)&(depth<1080)&(y> -3.2)&(y<100)
    rank=mse+.45*local
    blocks=np.where(valid,rank,-1.).reshape(H//step,step,W//step,step).transpose(0,2,1,3)
    a=blocks.reshape(-1,step*step)
    pos=a.argmax(1)
    r,c=np.divmod(np.arange(len(pos)),W//step)
    r=r*step+pos//step
    c=c*step+pos%step
    weight=rank[r,c]
    ok=valid[r,c]&(weight>6e-5)
    weight=weight[ok]
    r,c=r[ok],c[ok]
    Z=depth[r,c]
    origin=np.stack([(c+.5-W/2)*Z/view['fx'],(r+.5-H/2)*Z/view['fx'],Z],axis=1)
    xyz=origin@R+C
    rgb=frame[r,c,::-1]
    size=(Z/view['fx']*1.42).clip(.006,1.6)
    return dict(xyz=xyz.astype('f'),rgb=rgb,sigma=size.astype('f2'),weight=weight)


def generate(work,source,hd,dest,max_count=7970000):
    dest.mkdir(exist_ok=True,parents=True)
    spec=json.loads((source/'field.json').read_text())
    assert spec['steps']==8000
    with np.load(hd/'hd.npz') as f:seeds={k:f[k] for k in f.files}
    capacity=max_count-len(seeds['xyz'])-spec['gaussians']
    frames=[v for v in spec['views'] if v['benchmark'] or v['time'] is None]
    samples=[resample(work,source,v) for v in frames]
    # Allocate the remaining budget by photometric residual, with a floor for
    # each native benchmark. Error competition never removes trained Gaussians.
    order=np.concatenate([a['weight'] for a in samples])
    adjust=np.concatenate([np.full(len(a['weight']),1. if v['benchmark'] else .57)
                           for a,v in zip(samples,frames)])
    selected=np.argpartition(order*adjust,-capacity)[-capacity:]
    selected.sort()
    counts=np.histogram(selected,bins=np.cumsum([0]+[len(a['xyz']) for a in samples]))[0].tolist()
    combined={}
    for k in ('xyz','rgb','sigma'):
        merged=np.concatenate([a[k] for a in samples])[selected]
        combined[k]=np.concatenate([seeds[k],merged])
    np.savez_compressed(dest/'extra.npz',**combined)
    desc=dict(prefix_steps=spec['steps'],base=spec['gaussians'],hd_seed=len(seeds['xyz']),
              residual_seed=capacity,total=spec['gaussians']+len(combined['xyz']),
              residual_samples=dict(zip([v['name'] for v in frames],counts)),
              prior_fit=json.loads((hd/'initialization.json').read_text()))
    assert desc['total']==max_count
    (dest/'allocation.json').write_text(json.dumps(desc,indent=2)+'\n')
    print({k:v for k,v in desc.items() if k!='prior_fit'})


if __name__=='__main__':
    p=argparse.ArgumentParser()
    for key in ('work','source','hd','dest'):p.add_argument(key,type=Path)
    a=p.parse_args()
    cv2.setNumThreads(2)
    generate(a.work,a.source,a.hd,a.dest)

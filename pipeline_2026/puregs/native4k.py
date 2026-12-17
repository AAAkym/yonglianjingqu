"""Native-pixel supplementary survey. Preserve the original survey as a distinct epoch.

UHD camera rays use the original focal length and native pixel positions. Four
overlapping windows tile the frame, with a shuffled complete cycle per camera.
They reduce transient GPU memory without a reduction in sampling resolution.
"""
import argparse
from collections import Counter,deque
from functools import lru_cache
import hashlib
import json
from pathlib import Path
import cv2
import numpy as np


def camera_windows(views,order,margin=32):
    turns=Counter()
    result=[]
    rng=np.random.default_rng(4489)
    schedule={}
    for i in order:
        d=views[i]
        w,h=d['width'],d['height']
        if (w,h) not in ((3840,2160),(4032,2268),(4096,2304)):
            raise ValueError('expected native camera dimensions')
        turn=turns[i]%4
        if not turn:schedule[i]=rng.permutation(4)
        tile=int(schedule[i][turn])
        turns[i]+=1
        result.append(((w//2-margin)*(tile%2),(h//2-margin)*(tile//2),w//2+margin,h//2+margin))
    return result


@lru_cache(maxsize=12)
def remap(w,h,f,radial,window):
    x,y,width,height=window
    k=np.array([[f,0,w/2],[0,f,h/2],[0,0,1]],dtype='f')
    new=k.copy()
    new[:2,2]-=(x,y)
    return cv2.initUndistortRectifyMap(k,np.array([radial,0.,0.,0.]),None,new,
                                      (width,height),cv2.CV_32FC1)


def pixels(root,d,window):
    import torch
    raw=cv2.imread(str(root/'images'/d['name']))
    if raw is None or raw.shape[:2]!=(d['height'],d['width']):raise ValueError(d['name'])
    maps=remap(d['width'],d['height'],d['fx'],d['radial'],window)
    rgb=cv2.remap(raw,*maps,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return torch.from_numpy(cv2.cvtColor(rgb,cv2.COLOR_BGR2RGB)).pin_memory()


def prefetch(root,views,pool,order,tiles,start,end):
    pending=deque()
    next_job=start
    for ix in range(start,end):
        while next_job<min(end,ix+5):
            pending.append(pool.submit(pixels,root,views[order[next_job]],tiles[next_job]))
            next_job+=1
        yield pending.popleft().result()


def crop(gaussians,pose,K,window):
    import torch
    x,y,w,h=window
    k=K.clone()
    k[0,2]-=x
    k[1,2]-=y
    with torch.no_grad():
        q=gaussians['means']@pose[:3,:3].T+pose[:3,3]
        u,v,z=q.unbind(1)
        m=(gaussians['scales'].amax(1).exp()*5+.035)*k[0,0]
        a=u*k[0,0]+z*k[0,2]
        b=v*k[1,1]+z*k[1,2]
        valid=(z>.1)&(a>=-m)&(a<=w*z+m)&(b>=-m)&(b<=h*z+m)
        index=torch.where(valid)[0]
    return dict(width=w,height=h),k,index


def prepare(work,target):
    v=json.loads((work/'views.json').read_text())
    metric=json.loads((work/'metric.json').read_text())
    if len(v)<1200 or metric['validation_inliers']<20 or metric['validation_inlier_m']['p50']>.6:
        raise ValueError('supplementary registration not supported')
    target.mkdir(parents=True,exist_ok=True)
    pair=target/'images'
    if not pair.exists():pair.symlink_to((work.parent/'images').resolve())
    if pair.resolve()!=(work.parent/'images').resolve():raise ValueError('wrong source photos')
    for i,d in enumerate(v):
        if d['epoch']!='dec17' or d['tracks']<25:raise ValueError(d['name'])
        if not (target/'images'/d['name']).is_file():raise FileNotFoundError(d['name'])
        d['weight']=2 if d['time'] is None else 1
        d['benchmark']=bool(i%181==48)
    camera_windows(v,range(len(v)))
    encoded=json.dumps(v,separators=(',',':'))+'\n'
    path=target/'views.json'
    if path.exists() and path.read_text()!=encoded:raise ValueError('camera data has changed')
    path.write_text(encoded)
    print('registered',len(v),'sha256',hashlib.sha256(encoded.encode()).hexdigest(),flush=True)
    if not (target/'seed.npz').exists():(target/'seed.npz').symlink_to((work/'seed.npz').resolve())


def thin(root,limit):
    # Prefer detail with the smallest footprint per metric voxel. Do not
    # truncate the final trained field or treat repeated observations as points.
    with np.load(root/'seed.npz') as data:
        support=int(len(data['xyz']))
        if support<50000:raise ValueError('insufficient independent tracks')
    raw=root/'stereo-dense.npz'
    file=root/'dense.npz'
    if not raw.exists():file.rename(raw)
    with np.load(raw) as d:
        xyz,rgb,pixel=d['xyz'],d['rgb'],d['pixel']
    seq=np.argsort(pixel,kind='stable')
    cell=.09
    keep=np.arange(len(xyz))
    while len(keep)+support>limit:
        cell*=1.18
        ids=np.floor(xyz/cell).astype('i8')
        code=ids[:,0]*2**34+ids[:,1]*2**17+ids[:,2]
        del ids
        keep=seq[np.unique(code[seq],return_index=True)[1]]
        print(round(cell,4),len(keep),'stereo',support,'sparse',flush=True)
        if cell>2:raise ValueError('unexpected initialisation size')
    tmp=root/'dense.tmp.npz'
    np.savez_compressed(tmp,xyz=xyz[keep],rgb=rgb[keep],pixel=pixel[keep])
    tmp.replace(file)
    (root/'initialization.json').write_text(json.dumps(dict(input_stereo=len(xyz),
        sparse_tracks=support,stereo=len(keep),voxel_m=cell,initial=support+len(keep)),indent=2)+'\n')


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('work',type=Path)
    p.add_argument('target',type=Path)
    p.add_argument('--thin',action='store_true')
    p.add_argument('--limit',type=int,default=3100000)
    a=p.parse_args()
    if a.thin:thin(a.target,a.limit)
    else:prepare(a.work,a.target)

"""Metric training targets from the original, observed COLMAP feature tracks.

Never assume a 3D point is visible merely because it projects into a frame.
Use the stored feature association, reject short baselines and check that
the measured and predicted image coordinates agree after rectification.
"""
import argparse
import hashlib
import json
from pathlib import Path
import struct
import cv2
import numpy as np


def images(folder):
    with (folder/'images.bin').open('rb') as f:
        for _ in range(struct.unpack('<Q',f.read(8))[0]):
            head=f.read(64)
            if len(head)!=64:raise EOFError('image header')
            raw=bytearray()
            while True:
                c=f.read(1)
                if not c:raise EOFError('name')
                if c==b'\0':break
                raw+=c
            n=struct.unpack('<Q',f.read(8))[0]
            a=np.frombuffer(f.read(n*24),dtype=[('xy','<f8',(2,)),('id','<i8')])
            valid=a['id']>=0
            yield raw.decode(),a['xy'][valid],a['id'][valid]


def points(folder):
    header=struct.Struct('<QdddBBBdQ')
    pts=[]
    with (folder/'points3D.bin').open('rb') as f:
        for _ in range(struct.unpack('<Q',f.read(8))[0]):
            i,x,y,z,_,_,_,err,n=header.unpack(f.read(header.size))
            f.seek(n*8,1)
            if n>=4 and 0<=err<1.85:pts.append((i,x,y,z,err,n))
    pts=np.array(pts)
    return pts[np.argsort(pts[:,0])]


def pack(work,model=None,registration=None):
    folder=model or work/'recovered'
    metric=json.loads((registration or work/'metric.json').read_text())
    view_file=work/'views.json'
    views=json.loads(view_file.read_text())
    identity=hashlib.sha256(view_file.read_bytes()).hexdigest()
    index={d['name']:i for i,d in enumerate(views)}
    rows=points(folder)
    xyz=rows[:,1:4]@np.array(metric['rotation']).T*metric['scale']+metric['translation']
    ids=rows[:,0].astype('i8')
    high=np.full_like(xyz,-np.inf)
    low=-high.copy()
    support=[]
    for name,xy,keys in images(folder):
        if name not in index:continue
        i=index[name]
        v=views[i]
        j=np.searchsorted(ids,keys).clip(0,len(ids)-1)
        w,h,f=v['width'],v['height'],v['fx']
        rot=np.array(v['w2c'])[:3,:3]
        rel=xyz[j]-v['center']
        coords=rel@rot.T
        z=coords[:,2]
        K=np.array([[f,0,w/2],[0,f,h/2],[0,0,1.]],float)
        if not len(xy):continue
        coords2=cv2.undistortPoints(xy[:,None,:],K,np.array([v['radial'],0.,0.,0.]),P=K).reshape(-1,2)
        projected=coords[:,:2]*f/np.maximum(.01,z[:,None])+[w*.5,h*.5]
        residual=np.linalg.norm(coords2-projected,axis=1)
        valid=(keys==ids[j])&(z>2)&(z<570)&(residual<2.15)&(xyz[j,1]>-3)&(xyz[j,1]<55)
        valid&=(abs(coords2[:,0]-w/2)<w/2-2)&(abs(coords2[:,1]-h/2)<h/2-2)
        if not valid.any():continue
        j=j[valid]
        rays=rel[valid]/np.linalg.norm(rel[valid],axis=1,keepdims=True)
        low[j]=np.minimum(low[j],rays)
        high[j]=np.maximum(high[j],rays)
        support.append((i,j,coords2[valid].astype('f'),z[valid].astype('f'),residual[valid].astype('f')))
    spread=(high-low).max(1)
    out=[]
    counts=np.zeros(len(views),int)
    for i,idx,xy,z,err in sorted(support,key=lambda r:r[0]):
        # At least one component of the bearing must change by about 2 degrees.
        good=spread[idx]>.036
        good&=np.isfinite(spread[idx])
        key=idx[good]
        weights=(np.minimum(1.,spread[key]/.19)*np.sqrt(np.minimum(1.,rows[key,5]/14))
                 /(1+.45*err[good]))
        # Hold back whole *tracks* from this regularizer across every camera.
        # They remain part of the original COLMAP initialization.
        hold=((ids[key]*2654435761)%19)==1
        out.append(np.c_[xy[good],z[good],weights,hold].astype('f'))
        counts[i]+=len(key)
    data=np.concatenate(out)
    bounds=np.cumsum(np.r_[0,counts])
    stats=dict(views_sha256=identity,source='Observed COLMAP tracks only, camera Z in metres',
               observations=len(data),participating_views=int(sum(counts>0)),anchor_pixels_median=int(np.median(counts)),
               validation_observations=int(data[:,4].sum()),depth_median_m=round(float(np.median(data[:,2])),3))
    if len(data)<500000 or sum(counts>0)<1200:raise ValueError(stats)
    np.savez_compressed(work/'depth_tracks.npz',data=data,bounds=bounds,identity=identity)
    stats['sha256']=hashlib.sha256((work/'depth_tracks.npz').read_bytes()).hexdigest()
    (work/'depth_tracks.json').write_text(json.dumps(stats,indent=2)+'\n')
    print(stats,flush=True)


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('work',type=Path)
    ap.add_argument('--model',type=Path,help='COLMAP model containing the observations')
    ap.add_argument('--registration',type=Path,help='Sim(3) matching that model')
    pack(**vars(ap.parse_args()))

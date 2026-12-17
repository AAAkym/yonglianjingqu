"""Seed densification. Only retain points triangulated from at least three frames.

A sparse track neighbourhood predicts flow. The two independent LK tracks,
backwards cycle error, epipolar residual, parallax angle and agreement in
depth all have to pass before a pixel contributes a coloured 3D point.
"""
import argparse
import concurrent.futures
import json
import os
import warnings
from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np
from scipy.spatial import cKDTree

cv2.setNumThreads(1)


@lru_cache(maxsize=6)
def load(path):
    image=cv2.imread(str(path),cv2.IMREAD_GRAYSCALE)
    if image is None: raise ValueError(f'unreadable stereo frame {path}')
    return image


def camera(d):
    M = np.array(d['w2c'])
    f = d['fx']
    K = np.array([[f,0,d['width']/2],[0,f,d['height']/2],[0,0,1.]])
    return M[:3,:3],np.array(d['center']),K,d['radial']


def project(cam,world):
    R,C,K,k=cam
    q=(world-C)@R.T
    z=q[:,2]
    xy=q[:,:2]/np.maximum(.1,z[:,None])
    xy*=1.+k*(xy**2).sum(axis=1,keepdims=True)
    return xy*K[0,0]+K[:2,2],z


def rays(cam,uv):
    R,C,K,k=cam
    xy=cv2.undistortPoints(uv.astype('d').reshape(-1,1,2),K,np.array([k,0.,0.,0.])).reshape(-1,2)
    return np.c_[xy,np.ones(len(xy))]@R


def triangulate(A,B,start,other):
    a,b=rays(A,start),rays(B,other)
    rhs=B[1]-A[1]
    aa=(a*a).sum(1)
    ab=(a*b).sum(1)
    bb=(b*b).sum(1)
    det=np.maximum(aa*bb-ab*ab,1e-9)
    z=((a@rhs)*bb-(b@rhs)*ab)/det
    pred,depth=project(B,A[1]+a*z[:,None])
    ok=(depth>1.) & (z>2.) & (z<600.) & (det/(aa*bb)>.0007)
    ok&=np.linalg.norm(pred-other,axis=1)<1.65
    return z,ok


def track(A,B,gray,second,start,world):
    predicted,depth=project(B,world)
    h,w=second.shape
    inside=(depth>1)&(predicted[:,0]>10)&(predicted[:,0]<w-10)&(predicted[:,1]>10)&(predicted[:,1]<h-10)
    ids=np.flatnonzero(inside)
    result=np.full(len(start),np.nan)
    if not len(ids): return result
    src=start[ids].astype('f')
    flow=predicted[ids].astype('f')
    p=dict(winSize=(15,15),maxLevel=2,flags=cv2.OPTFLOW_USE_INITIAL_FLOW,
           criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT,16,.025))
    q,ok,err=cv2.calcOpticalFlowPyrLK(gray,second,src,flow,**p)
    back,bok,berr=cv2.calcOpticalFlowPyrLK(second,gray,q,src.copy(),**p)
    z,good=triangulate(A,B,src,q)
    good&=(ok.ravel()>0)&(bok.ravel()>0)&(err.ravel()<13.)&(berr.ravel()<13.)
    good&=np.linalg.norm(back-src,axis=1)<.85
    result[ids[good]]=z[good]
    return result


def choose(i,views,cams):
    R,C,_,_=cams[i]
    candidates=[]
    for j,B in enumerate(cams):
        if views[i].get('code')!=views[j].get('code'):continue
        delta=B[1]-C
        if j==i or abs(views[i]['time']-views[j]['time'])>9.: continue
        forward=B[0][2]@R[2]
        base=np.linalg.norm(np.cross(R[2],delta))
        if base < 1.7 or forward<.865 or np.linalg.norm(delta)>22: continue
        priority=abs(base-5.3)+36*(1-forward)+.18*abs(delta@R[2])
        candidates.append((priority,j,delta))
    chosen=[]
    for _,j,dc in sorted(candidates):
        if all(np.linalg.norm(dc-d)>2 for _,d in chosen):
            chosen.append((j,dc))
        if len(chosen)==3: break
    return [j for j,_ in chosen]


def stereo(i):
    output=root/'stereo'/f'{i:04d}.npz'
    if output.exists():
        return str(output)
    A=cams[i]
    nbr=choose(i,views,cams)
    if len(nbr)<2: return None
    ref=root/'images'/views[i]['name']
    gray=load(ref)
    h,w=gray.shape
    # Seeds act only as initial guesses, never as accepted depths.
    uv,z=project(A,xyz)
    good=(z>2)&(z<600)&(uv[:,0]>=0)&(uv[:,0]<w)&(uv[:,1]>=0)&(uv[:,1]<h)
    if good.sum()<100: return None
    tree=cKDTree(uv[good])
    # Native pixels throughout. At UHD there are already four times as
    # many native samples per view, so use a wider candidate spacing.
    pitch=9 if w>=3800 else 6
    yy,xx=np.mgrid[10:h-10:pitch,10:w-10:pitch]
    start=np.column_stack([xx.ravel(),yy.ravel()]).astype('f')
    rng=np.random.default_rng(i+1242)
    start+=rng.integers(-3,4,size=start.shape)
    distance,idx=tree.query(start,5)
    depth=np.median(z[good][idx],axis=1)
    near=distance[:,2]<(.025*w)
    start=start[near]
    depth=depth[near]
    if not len(start): return None
    direction=rays(A,start)
    world=A[1]+direction*depth[:,None]
    values=np.stack([track(A,cams[j],gray,load(root/'images'/views[j]['name']),start,world) for j in nbr])
    active=np.isfinite(values).sum(axis=0)>=2
    mid=np.zeros(len(start))
    mid[active]=np.nanmedian(values[:,active],axis=0)
    good=active&np.isfinite(values)&(np.abs(values-mid)<np.maximum(.085,.011*mid))
    robust=np.where(good,values,0.).sum(0)/np.maximum(1,good.sum(0))
    keep=(good.sum(0)>=2)&(abs(robust-depth)<np.maximum(2.,.09*depth))
    points=A[1]+direction[keep]*robust[keep,None]
    rgb=cv2.imread(str(ref))[start[keep,1].astype(int),start[keep,0].astype(int),::-1]
    valid=(points[:,1]>-2.5)&(points[:,1]<95.)&np.isfinite(points).all(1)
    tmp=output.with_suffix('.tmp.npz')
    np.savez(tmp,xyz=points[valid].astype('f'),rgb=rgb[valid],sigma=(robust[keep][valid]/A[2][0,0]).astype('f'))
    tmp.replace(output)
    return str(output)


def run(work,jobs,interval):
    global root, views, cams, xyz
    root=work
    views=[d for d in json.loads((root/'views.json').read_text()) if d['time'] is not None]
    cams=[camera(d) for d in views]
    seed=np.load(root/'seed.npz')
    xyz=seed['xyz']
    (root/'stereo').mkdir(exist_ok=True)
    subset=list(range(0,len(views),interval))
    with concurrent.futures.ThreadPoolExecutor(jobs) as pool:
        paths=[]
        for n,p in enumerate(pool.map(stereo,subset)):
            if p: paths.append(p)
            if n%20==0: print('stereo',n,len(subset),flush=True)
    if not paths: raise ValueError('no stereo observations')
    points,colors,scale=[],[],[]
    total=0
    # Bound temporary sorting buffers on long 4K flights. Selecting the
    # smallest projected footprint in batches is associative over voxels.
    for i,path in enumerate(paths):
        with np.load(path) as a:
            points.append(a['xyz']);colors.append(a['rgb']);scale.append(a['sigma'])
        total+=len(points[-1])
        if i%64==63 or i+1==len(paths):
            p,c,s=map(np.concatenate,(points,colors,scale))
            points,colors,scale=[],[],[]
            ids=np.floor(p/.09).astype(np.int64)
            code=ids[:,0]*2**34+ids[:,1]*2**17+ids[:,2]
            del ids
            order=s.argsort(kind='stable')
            selected=order[np.unique(code[order],return_index=True)[1]]
            points.append(p[selected]);colors.append(c[selected]);scale.append(s[selected])
            del p,c,s,order,selected,code
    print('triangulated',total,'from',len(paths),'views; unique 9cm voxels',len(points[0]))
    np.savez_compressed(root/'dense.npz',xyz=points[0],rgb=colors[0],pixel=scale[0])


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('root',type=Path)
    parser.add_argument('--jobs',type=int,default=6)
    parser.add_argument('--interval',type=int,default=4)
    a=parser.parse_args()
    run(a.root,a.jobs,a.interval)

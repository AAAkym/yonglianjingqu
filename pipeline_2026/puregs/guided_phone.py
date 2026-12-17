"""Refine a tentative PnP pose against local 3D descriptors, with hold-out checks.

Source labels only accelerate retrieval. Discard poses with narrow support,
poor reprojection, inconsistent neighbouring controls or an implausible camera.
"""
import argparse
import json
from pathlib import Path
import cv2
import numpy as np
from scipy.spatial import cKDTree
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
from mobile import features
from register import transform


def projection(p,points):
    r=Rotation.from_rotvec(p[:3]).as_matrix()
    c=(points-p[3:6])@r.T
    xy=c[:,:2]/np.maximum(.01,c[:,2,None])
    return xy*(p[6]*(1.+p[7]*np.sum(xy*xy,axis=1,keepdims=True)))+[2048,1152],c[:,2]


def search(initial,uv,desc,pos,control,radius):
    px,z=projection(initial,pos)
    candidates=np.flatnonzero((z>2)&(z<140)&(abs(px[:,0]-2048)<2110)&(abs(px[:,1]-1152)<1220))
    query=cKDTree(px[candidates])
    dist,near=query.query(uv,k=36,distance_upper_bound=radius,workers=3)
    left=np.flatnonzero(np.isfinite(dist[:,0]))
    if not len(left):return np.empty(0,int),np.empty(0,int)
    right=candidates[near[left].clip(0,len(candidates)-1)]
    s=np.einsum('ij,ikj->ik',desc[left],control[right])
    s[~np.isfinite(dist[left])]=-1
    winners=s.argmax(1)
    row=np.arange(len(left))
    match=right[row,winners]
    top=s[row,winners]
    # SIFT orientations at one spatial point count as one hypothesis.
    same=np.sum((pos[match,None]-pos[right])**2,2)<.025**2
    s[same]=-1
    second=s.max(1)
    keep=np.flatnonzero((top>.773)&((1-top)<.87*(1-second)))
    keep=keep[np.argsort(-top[keep])]
    _,idx=np.unique(match[keep],return_index=True)
    ii=keep[idx]
    return left[ii],match[ii]


def fit(guess,uv,points,fx):
    def residual(param):
        proj,z=projection(param,points)
        return np.r_[(proj-uv).ravel(),(param[6]-fx)/36,param[7]/.007]
    p=guess.copy()
    for scale in (5.,2.,1.2):
        p=least_squares(residual,p,loss='cauchy',f_scale=scale,x_scale='jac',max_nfev=80).x
    return p


def estimate(record,uv,desc,xyz,control,f):
    r0=np.array(record['w2c'])[:3,:3]
    p=np.r_[Rotation.from_matrix(r0).as_rotvec(),record['center'],record['fx'],0.]
    first=p.copy()
    hold=(np.floor(uv[:,0]/47).astype('i')*17+np.floor(uv[:,1]/47).astype('i')*23)%4==0
    x=xyz-p[3:6]
    valid=(np.linalg.norm(x,axis=1)<150)&(xyz[:,1]>-2)&(xyz[:,1]<33)
    points=xyz[valid]
    descriptors=control[valid].astype('f')
    left,right=search(p,uv,desc,points,descriptors,106.)
    # Freeze every match before refining. Candidate discovery never follows
    # the new estimate into an unobserved part of the image.
    if len(left)<15:return None
    check=hold[left]
    p=fit(p,uv[left[~check]],points[right[~check]],f)
    pr,z=projection(p,points[right])
    err=np.linalg.norm(pr-uv[left],axis=1)
    passed=(err<8.)&(z>1.)
    if passed.sum()<10:return None
    # Remove duplicate nearby keypoints from acceptance statistics.
    ind=np.flatnonzero(passed)
    ind=ind[np.argsort(err[ind])]
    _,unique=np.unique(np.floor(uv[left[ind]]/7).astype('i'),axis=0,return_index=True)
    ind=ind[unique]
    support=uv[left[ind]]
    span=np.ptp(support,axis=0)
    med=float(np.median(err[ind]))
    held=ind[check[ind]]
    coverage=cv2.contourArea(cv2.convexHull(support.astype('f')))/(4096*2304)
    rot=Rotation.from_rotvec(p[:3]).as_matrix()
    mat=np.eye(4);mat[:3,:3]=rot;mat[:3,3]=-rot@p[3:6]
    stable=bool(abs(p[6]/f-1)<.12 and abs(p[7])<.13 and .3<p[4]<5.5 and
                np.linalg.norm(p[3:6]-first[3:6])<2 and rot[1,1]<-.8)
    accepted=stable and len(ind)>=14 and len(held)>=3 and min(span)>260 and coverage>.008 and med<4.7
    stats=dict(name=record['name'],region=record.get('region','all'),matches=len(left),independent_pixels=len(ind),
               held_out=len(held),held_out_candidates=int(check.sum()),median_error_px=med,stable=stable,
               validation_median_px=float(np.median(err[held])) if len(held) else None,accepted=bool(accepted),
               spread_px=span.tolist(),hull_fraction=coverage,center=p[3:6].tolist(),w2c=mat.tolist(),
               fx=float(p[6]),radial=float(p[7]))
    return stats,dict(uv=support,xyz=points[right[ind]],depth=z[ind],error=err[ind],held=check[ind])


def run(work):
    base=work/'registered-tri'
    output=work/'guided'
    output.mkdir(exist_ok=True)
    info=json.loads((base/'metric.json').read_text())
    with np.load(base/'tracks.npz') as t:
        points=transform(t['xyz'],(info['scale'],np.array(info['rotation']),np.array(info['translation'])))
        control=t['desc']
    seeds=[]
    for root in ('phone-regions','phone-registered-tri','phone-registered-0'):
        for r in json.loads((work/root/'report.json').read_text()):
            if 'center' in r and .2<r['center'][1]<6.5 and r['w2c'][1][1]<-.72:
                seeds.append(dict(r,region=r.get('region',root)))
    attempts=[];best={}
    for name,uv,desc,f in features(work/'mobile.db'):
        for row in [d for d in seeds if d['name']==name]:
            ans=estimate(row,uv,desc,points,control,f)
            if ans is None:continue
            r,anchors=ans
            attempts.append(r)
            score=(r['accepted'],r['held_out'],r['independent_pixels'],-r['median_error_px'])
            print(name,r['region'],score,round(r['hull_fraction'],4),np.round(r['center'],3),flush=True)
            if name not in best or best[name][0]<score:
                best[name]=(score,r)
                np.savez(output/(name[:3]+'.npz'),**anchors)
    (output/'candidates.json').write_text(json.dumps(attempts,indent=2)+'\n')
    (output/'accepted.json').write_text(json.dumps([r for _,r in best.values() if r['accepted']],indent=2)+'\n')


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('work',type=Path)
    run(**vars(p.parse_args()))

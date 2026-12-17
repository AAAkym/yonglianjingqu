"""Test auxiliary Gaussian initializers where aerial stills have little overlap.

Use only the supplied HD photos for radiance. Fit inverse depth to well-covered
rays of a separate, multi-view initialization. Check discrepancy on held-out
pixels, record provenance, and exclude sky. A proposal has no direct route
to the mesh, DEM, route measurements or evaluation references.
"""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np

cv2.setNumThreads(2)


def smooth(a,sigma):
    h,w=a.shape
    low=cv2.resize(a,(w//10,h//10),interpolation=cv2.INTER_AREA)
    low=cv2.GaussianBlur(low,(0,0),sigma/10)
    return cv2.resize(low,(w,h),interpolation=cv2.INTER_LINEAR)


def align(prior,ed,certainty,cam):
    H,W=ed.shape
    yy,xx=np.ogrid[:H,:W]
    R=np.array(cam['w2c'],dtype='f')
    dy=R[2,1]+R[0,1]*(xx.astype('f')+.5-W/2)/cam['fx']+R[1,1]*(yy.astype('f')+.5-H/2)/cam['fx']
    height=cam['center'][1]
    y=height+dy*ed
    valid=(certainty>.9)&(dy<-.026)&(ed>4)&(ed<950)&(y>-2.8)&(y<40)&(prior>0)
    # Keep an independent subset of locations to diagnose local regularisation.
    check=valid & (((xx//24)*17+(yy//24)*313)%11==0)
    train=valid&~check
    rng=np.random.default_rng(441)
    ids=rng.choice(np.flatnonzero(train),min(90000,train.sum()),replace=False)
    if len(ids)<3500:raise ValueError('too little metric support')
    A=np.column_stack([prior.ravel()[ids],np.ones(len(ids))])
    B=1/ed.ravel()[ids]
    weights=np.ones(len(ids))
    for _ in range(8):
        fit=np.linalg.lstsq(A*weights[:,None],B*weights,rcond=None)[0]
        error=(A@fit-B)/B
        mad=np.median(np.abs(error))
        weights=np.power(1+(error/max(.02,mad*2))**2,-.5)/np.sqrt(B)
    if fit[0]<=0 or mad>.21:raise ValueError('disparity calibration failed')
    inv=(prior*fit[0]+fit[1]).astype('f')
    truth=1/np.maximum(ed,1.)
    robust=train/(1+np.square((inv-truth)/(truth*max(.055,mad*2.5))))
    delta=truth-inv
    for size in (112,32):
        residual=smooth((robust*delta).astype('f'),size)
        gain=smooth(robust.astype('f'),size)
        correction=residual/(gain+.045)
        inv+=correction
        delta=truth-inv
    depth=1/np.maximum(inv,.0005)
    # Corresponding reliable gsplat surfaces constrain the normalised scale.
    agreement=np.exp(-np.square((inv-truth)/(truth*.05)))
    weight=agreement*train*.55
    depth+=weight*(ed-depth)
    test=np.abs(depth[check]-ed[check])
    stats=dict(fit=fit.tolist(),anchors=int(train.sum()),test_pixels=int(check.sum()),
               ed_delta_m=np.percentile(test,[50,90]).round(4).tolist(),
               ed_rel_median=round(float(np.median(test/ed[check])),5))
    return depth,dy,stats


def proposal(work,source,cam,stride=3,adaptive=False):
    key=Path(cam['name']).stem
    original=cv2.cvtColor(cv2.imread(str(work/'images'/cam['name'])),cv2.COLOR_BGR2RGB)
    prior=np.load(work/f'priors/{key}.npy')
    with np.load(source/f'val/{key}.npz') as maps:
        ed=maps['depth']
        alpha=maps['alpha'].astype('f')
    depth,dy,stats=align(prior,ed,alpha,cam)
    h,w=depth.shape
    if adaptive:
        # Local focal length and image texture determine the sampling density.
        # The HD shots of distant facades and close courtyards are already
        # coarsely sampled by the EXIF lens and have less high-frequency content.
        contrast=float(cv2.Laplacian(cv2.cvtColor(original,cv2.COLOR_RGB2GRAY),cv2.CV_32F).std())
        stride=2 if contrast>29.0 else 3
        stats.update(laplacian_std=contrast,stride=stride)
        # A partially occluding object is nearer than expected depth. Project
        # the near estimate only if still supported by a plausible ED sample.
        metric_y=cam['center'][1]+dy*ed
        anchored=(alpha>.68)&(ed>4)&(ed<1550)&(metric_y>-3.5)&(metric_y<125)
        good=anchored&(np.abs(ed-depth)<depth*.22)
        depth=np.where(good,np.minimum(ed,depth),depth)
        candidate_y=cam['center'][1]+dy*depth
        failed=(candidate_y< -2.6)|(candidate_y>55.)|(prior<.012)
        depth=np.where(failed & anchored,ed,depth)
    y=cam['center'][1]+dy*depth
    # No far shells. Only admit actual image samples at geometrically plausible
    # depths. Far skylines with no angular support stay unknown.
    valid=(dy<-.014)&(depth<980.)&(prior>.008)&(y>-3.)&(y<59.)&(depth>3.)
    if adaptive:
        valid|=anchored&(y>-3.5)&(y<125.)&(depth<1550.)
    # One high-detail sample in a staggered cell. Penalise discontinuities of
    # disparity instead of smearing foreground colors far into the background.
    lum=cv2.cvtColor(original,cv2.COLOR_RGB2GRAY).astype('f')/255
    detail=cv2.magnitude(cv2.Sobel(lum,-1,1,0),cv2.Sobel(lum,-1,0,1))
    jump=np.abs(depth-cv2.GaussianBlur(depth,(5,5),1.3))/np.maximum(depth,.1)
    rng=np.random.default_rng(97120)
    score=(.04+detail)/(1+jump*250)+rng.random(detail.shape,dtype='f')*.31
    b=h//stride
    a=w//stride
    cells=np.where(valid,score,-1.)[:b*stride,:a*stride].reshape(b,stride,a,stride).transpose(0,2,1,3)
    sub=cells.reshape(-1,stride*stride).argmax(axis=1)
    row,col=np.divmod(np.arange(len(sub)),a)
    row=row*stride+sub//stride
    col=col*stride+sub%stride
    good=valid[row,col]
    row,col=row[good],col[good]
    z=depth[row,col]
    pos=np.stack([(col+.5-.5*w)*z/cam['fx'],(row+.5-.5*h)*z/cam['fx'],z],axis=1)
    xyz=pos@np.asarray(cam['w2c'])[:3,:3]+cam['center']
    rgb=original[row,col]
    sigma=(z/cam['fx']*stride*.65).clip(.009,1.5)
    stats.update(view=cam['name'],samples=len(z),in_mask_fraction=round(float(valid.mean()),5))
    return dict(xyz=xyz.astype('f'),rgb=rgb,sigma=sigma.astype('f2')),stats


def run(work,source,dest,stride,adaptive=False):
    dest.mkdir(exist_ok=True,parents=True)
    proposals=[]
    audit=[]
    for cam in json.loads((source/'field.json').read_text())['views']:
        if cam['time'] is not None:continue
        pts,row=proposal(work,source,cam,stride,adaptive)
        proposals.append(pts)
        audit.append(row)
        print(row,flush=True)
    combined={k:np.concatenate([q[k] for q in proposals]) for k in proposals[0]}
    np.savez_compressed(dest/'hd.npz',**combined)
    (dest/'initialization.json').write_text(json.dumps(audit,indent=2)+'\n')


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('work',type=Path)
    p.add_argument('source',type=Path)
    p.add_argument('dest',type=Path)
    p.add_argument('--stride',type=int,default=3)
    p.add_argument('--adaptive',action='store_true')
    args=p.parse_args()
    run(args.work,args.source,args.dest,args.stride,args.adaptive)

"""Tie the native December COLMAP reconstruction to the original measured park.

Only appearance correspondences between triangulated 3D tracks contribute to
the fine transform. GPS is a search prior, never a substitute for a track.
An independently withheld fifth of the track matches is reported for checking.
"""
import argparse
from pathlib import Path
import json
import hashlib
import numpy as np
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation
import pycolmap as c

from december_sfm import priors
from register import transform,umeyama,ransac,park_frame,percentiles
from tracks import describe


def sparse_data(root,frame=None):
    with np.load(root/'tracks.npz') as a:
        x=a['xyz']
        if frame is not None:x=transform(x,frame)
        # Preserve distant tracks in the source. Only the park contributes
        # control observations, so the skyline cannot dominate the solution.
        return x,a['desc'].astype('f'),a['n'],a['errors'],a['rgb']


def thin(x,n,err,step=.31):
    ok=np.flatnonzero((abs(x[:,0])<360)&(x[:,1]>-8)&(x[:,1]<65)&(abs(x[:,2])<420)&(n>=3)&(err<2.5))
    order=ok[np.argsort(-np.sqrt(n[ok])/(err[ok]+.65))]
    voxels=np.floor(x[order]/step).astype(np.int32)
    _,index=np.unique(voxels,axis=0,return_index=True)
    return order[index]


def nearest(x,X,d,D,radius,k):
    tree=cKDTree(X)
    best=np.full(len(x),len(X),dtype=np.int32)
    score=np.zeros(len(x))
    ratio=np.ones(len(x))
    for start in range(0,len(x),512):
        s=slice(start,start+512)
        dist,indices=tree.query(x[s],k=k,distance_upper_bound=radius,workers=2)
        good=np.isfinite(dist)
        corr=np.einsum('ij,ikj->ik',d[s],D[indices.clip(0,len(D)-1)])
        corr[~good]=-1
        winners=np.argmax(corr,axis=1)
        i=np.arange(len(winners))
        best[s]=indices[i,winners]
        score[s]=corr[i,winners]
        corr[i,winners]=-1
        second=corr.max(1)
        ratio[s]=np.sqrt(np.maximum(0,1-score[s])/np.maximum(.00001,1-second))
    return best,score,ratio


def tie(a,b,radius,k):
    x,d,n,err=a[:4]
    X,D,N,E=b[:4]
    ia=thin(x,n,err)
    ib=thin(X,N,E)
    print('control candidates',len(ia),len(ib),flush=True)
    if not len(ia) or not len(ib):raise ValueError('no triangulated park overlap')
    q,s,r=nearest(x[ia],X[ib],d[ia],D[ib],radius,k)
    j=np.unique(q[(q<len(ib))&(s>.76)&(r<.883)])
    p,t,u=nearest(X[ib[j]],x[ia],D[ib[j]],d[ia],radius,k)
    ix=np.flatnonzero((p<len(ia))&(u<.91))
    ix=ix[q[p[ix]]==j[ix]]
    left,right=ia[p[ix]],ib[j[ix]]
    weights=(np.maximum(.01,s[p[ix]]-.70)**2/(.6+err[left]+E[right]))*np.sqrt(
        np.minimum(16,n[left])*np.minimum(16,N[right]))
    print('mutual matches',len(left),flush=True)
    return left,right,weights


def consensus(X,Y,w,threshold=.72,seed=20261217):
    """High-outlier-rate RANSAC with a GPS-consistent scale and rotation."""
    if len(w)<12:raise ValueError('too few verified correspondences')
    g=np.random.default_rng(seed)
    order=np.argsort(-w)
    best,mask=0,None
    for n in range(3000):
        subset=g.choice(order[:min(len(order),35+n//2)],3,replace=False)
        try:h=umeyama(X[subset],Y[subset],w[subset])
        except ValueError:continue
        if abs(h[0]-1)>.09 or Rotation.from_matrix(h[1]).magnitude()>.12:continue
        d2=np.sum((transform(X,h)-Y)**2,axis=1)/threshold**2
        score=w@np.maximum(0.,1-d2)
        if score>best:best,mask=score,d2<1
    if mask is None or mask.sum()<10:raise ValueError('no visual tie consensus')
    robust=mask.astype(float)
    for _ in range(8):
        h=umeyama(X,Y,w*robust)
        distance=np.linalg.norm(transform(X,h)-Y,axis=1)
        robust=np.maximum(0.,1.-(distance/threshold)**2)**2
    mask=distance<threshold
    span=np.linalg.svd(X[mask]-X[mask].mean(0),compute_uv=False)/np.sqrt(mask.sum())
    if mask.sum()<10 or span[1]<4:raise ValueError('control points are not spatially distributed')
    return h,mask


def merge(a,b):
    return a[0]*b[0],b[1]@a[1],b[0]*b[1]@a[2]+b[2]


def as_json(sim):
    return dict(scale=float(sim[0]),rotation=sim[1].tolist(),translation=sim[2].tolist())


def run(work,joint,model_id,radius,k):
    model=work/'models'/model_id
    out=work/('registered-'+model_id)
    out.mkdir(exist_ok=True)
    parents=json.loads((work/'capture.json').read_text())['frames']
    rec=c.Reconstruction(model)
    byname={im.name:im for im in rec.images.values() if im.has_pose}
    frames=[v for v in parents if v['name'] in byname]
    im=[byname[v['name']] for v in frames]
    if len(im)<12:raise ValueError('small model')
    src=np.stack([q.projection_center() for q in im])
    weights=np.sqrt([min(4500,max(10,q.num_points3D)) for q in im])
    gps,fw=priors(frames)
    pre,inlier=ransac(src,gps,weights,threshold=9.,rounds=1100)
    Q,b=park_frame()
    rough=merge(pre,(1.,Q,b))
    delta=transform(src,pre)-gps
    print('model',model_id,len(im),'gps',inlier.sum(),percentiles(np.linalg.norm(delta,axis=1)),flush=True)
    stats=dict(images=len(im),registered_points=rec.num_points3D(),mean_reprojection_px=rec.compute_mean_reprojection_error(),
               gps_inliers=int(inlier.sum()),preliminary=as_json(rough),groups={})
    orientation=np.stack([q.cam_from_world().rotation.matrix()[2] for q in im])
    angles=np.degrees(np.arccos(np.clip(np.sum(fw*(orientation@pre[1].T),axis=1),-1,1)))
    groups=np.array([f['code'] if f['frame'] is not None else 'air' for f in frames])
    for group in sorted(set(groups)):
        ix=groups==group
        stats['groups'][group]=dict(n=int(ix.sum()),bias_enu_m=np.median(delta[ix],axis=0).round(3).tolist(),
                       direction_deg=percentiles(angles[ix]),error_m=percentiles(np.linalg.norm(delta[ix],axis=1)))
    (out/'gps.json').write_text(json.dumps(stats,indent=2)+'\n')
    del rec
    if not (out/'tracks.npz').exists():
        describe(model,work/'december.db',out/'tracks.npz')
    metric=json.loads((joint/'metric.json').read_text())
    old=sparse_data(joint,(metric['scale'],np.array(metric['rotation']),np.array(metric['translation'])))
    new=sparse_data(out,rough)
    left,right,w=tie(new,old,radius,k)
    X,Y=new[0][left],old[0][right]
    hold=np.random.default_rng(6321).permutation(len(w))%5==0
    np.savez(out/'matches.npz',source=X,target=Y,weight=w,holdout=hold,a=left,b=right)
    refine,train=consensus(X[~hold],Y[~hold],w[~hold])
    err=np.linalg.norm(transform(X,refine)-Y,axis=1)
    good=(err<.72)
    valid=hold&good
    if valid.sum()<4:raise ValueError('not enough held out visual support')
    sim=merge(rough,refine)
    stats.update(**as_json(sim),matches=len(w),inliers=int(good.sum()),fit_inliers=int(train.sum()),
        validation_candidates=int(hold.sum()),validation_inliers=int(valid.sum()),validation_inlier_m=percentiles(err[valid]),
        fit_inlier_m=percentiles(err[good&~hold]),correction=as_json(refine),validation_all_m=percentiles(err[hold]),
        covered_xz_min=Y[good][:,[0,2]].min(0).tolist(),covered_xz_max=Y[good][:,[0,2]].max(0).tolist(),
        source='4K COLMAP + weighted flight Sim(3) + cross-season reciprocal SIFT 3D ties with held-out track validation')
    cameras=[]
    rejected=[]
    for j,(d,cam) in enumerate(zip(frames,im)):
        if angles[j]>6. or np.linalg.norm(delta[j])>14 or cam.num_points3D<25:
            rejected.append(d['name'])
            continue
        center=transform(src[j],sim)
        R=cam.cam_from_world().rotation.matrix()@sim[1].T
        pose=np.eye(4)
        pose[:3,:3]=R
        pose[:3,3]=-R@center
        f,cx,cy,radial=cam.camera.params
        assert abs(cx-d['width']*.5)<.01 and abs(cy-d['height']*.5)<.01
        cameras.append(dict(name=d['name'],time=d['sec'],width=d['width'],height=d['height'],fx=float(f),radial=float(radial),
                 weight=1,benchmark=None,center=center.tolist(),w2c=pose.tolist(),code=d['code'],epoch='dec17',
                 tracks=int(cam.num_points3D),pose_source='triangulated native 4K COLMAP, matched 3D controls'))
    stats.update(accepted=len(cameras),rejected=rejected,unregistered=[d['name'] for d in parents if d['name'] not in byname])
    pos=transform(new[0],refine)
    keep=(abs(pos[:,0])<540)&(abs(pos[:,2])<605)&(pos[:,1]>-4)&(pos[:,1]<115)
    np.savez_compressed(out/'seed.npz',xyz=pos[keep].astype('f'),rgb=new[-1][keep],n=new[2][keep],errors=new[3][keep])
    (out/'views.json').write_text(json.dumps(cameras,separators=(',',':'))+'\n')
    (out/'metric.json').write_text(json.dumps(stats,indent=2)+'\n')
    print('triangulated controls',stats['inliers'],'validation inliers',valid.sum(),'error',stats['validation_inlier_m'],
          'accepted',len(cameras),flush=True)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('work',type=Path)
    p.add_argument('joint',type=Path)
    p.add_argument('--model-id',default='0')
    p.add_argument('--radius',type=float,default=12.)
    p.add_argument('--k',type=int,default=164)
    run(**vars(p.parse_args()))

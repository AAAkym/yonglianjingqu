"""Ground photographs tied to the aerial epoch by independent observations.

P19 and P24 are direct resection results. For P00 and P06 add drone tie
points and 2-D correspondences to P19. No phone contributes to TSDF before
training. No image is exposed to the viewer.
"""
import argparse
import json
from pathlib import Path
import cv2
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
from mobile import features
from street_control import controls
from guided_phone import projection
from stereo import camera,project,rays,triangulate

DIMS=dict(width=4096,height=2304)


def params(d):
    return np.r_[Rotation.from_matrix(np.array(d['w2c'])[:3,:3]).as_rotvec(),d['center'],d['fx'],d['radial']]


def pose(q):
    mat=np.eye(4)
    mat[:3,:3]=Rotation.from_rotvec(q[:3]).as_matrix()
    mat[:3,3]=-mat[:3,:3]@q[3:6]
    return dict(**DIMS,w2c=mat.tolist(),center=q[3:6].tolist(),fx=q[6],radial=q[7])


def link(left,right):
    cv2.setRNGSeed(125)
    a,desc,f=left
    b,ref,g=right
    matcher=cv2.FlannBasedMatcher(dict(algorithm=1,trees=8),dict(checks=160))
    pairs=matcher.knnMatch(desc,ref,k=2)
    used=set()
    points=[]
    for x,y in sorted(pairs,key=lambda r:r[0].distance/max(.0001,r[1].distance)):
        if x.distance>=y.distance*.86:continue
        u,v=a[x.queryIdx],b[x.trainIdx]
        cells=[(n,*np.floor(pt/6).astype(int)) for n,pt in enumerate((u,v))]
        if any(cell in used for cell in cells):continue
        points.append((u,v))
        used.update(cells)
    u,v=np.transpose(points,(1,0,2))
    # Fit a two-view model on the training matches only. The other matches
    # are kept for diagnostics. No feature sees its own validation residual.
    hold=((np.floor(u[:,0]/51)*17+np.floor(u[:,1]/53)*31)%5)==0
    F,mask=cv2.findFundamentalMat(u[~hold],v[~hold],cv2.USAC_MAGSAC,4.,.9999,40000)
    if F is None:raise RuntimeError('no two-view matches')
    ep=np.c_[u,np.ones(len(u))]@F.T
    err=abs(np.sum(ep*np.c_[v,np.ones(len(v))],1))/np.maximum(np.linalg.norm(ep[:,:2],axis=1),1.e-9)
    use=err<5.
    return u[use],v[use],hold[use],int(hold.sum())


def epipolar(a,b,u,v):
    # Point-line distance on the native reference sensor, accounting for both
    # cameras' radial distortion and the actual baseline in metres.
    x=rays(a,u);y=rays(b,v)
    line=np.cross(x,b[1]-a[1])@b[0].T
    pixel=np.sum(line*(y@b[0].T),axis=1)
    return pixel*b[2][0,0]/np.maximum(1.e-8,np.linalg.norm(line[:,:2],axis=1))


def solve(name,ties,images,guide,direct,work):
    names=[k for k,r in ties.items() if name in r['observations']]
    pt=np.array([ties[k]['xyz'] for k in names],float)
    uv=np.array([ties[k]['observations'][name] for k in names],float)
    u,v,hold,rawhold=link(images[name],images['p19'])
    ref=camera(direct['p19'])
    prior=2698. if name=='p00' else images[name][-1]
    K=np.array([[prior,0,2048],[0,prior,1152],[0,0,1.]],float)
    extra=np.empty((0,3));fixed=np.empty((0,2))
    if name=='p00':
        # The original unconstrained resection covers only the far ornaments.
        # They constrain bearing, but supply too little parallax on their own.
        selected=np.load(work/'guided/p00.npz')
        valid=(selected['uv'][:,0]<220)&(selected['error']<4)&(selected['depth']>25)
        extra,fixed=selected['xyz'][valid],selected['uv'][valid]
        guess=params(guide[name])
    else:
        ok,r,t=cv2.solvePnP(pt,uv,K,None,flags=cv2.SOLVEPNP_SQPNP)
        if not ok:raise RuntimeError(name)
        guess=np.r_[r[:,0],-cv2.Rodrigues(r)[0].T@t[:,0],prior,0.]
    def objective(q,phase):
        # The 3-D uncertainty of aerial tie points is much larger than a
        # mobile pixel at close range. Weight by the projected uncertainty.
        a,z=projection(q,pt)
        sensor=np.maximum(14.,q[6]*.18/np.maximum(1,z))
        err=(a-uv)/sensor[:,None]
        tie=(projection(q,extra)[0]-fixed)/2.6
        epi=epipolar(camera(pose(q)),ref,u[~hold],v[~hold])
        priors=np.r_[(q[6]-prior)/(23 if name=='p00' else 53),
                     (q[4]-ref[1][1])/.23,q[7]/(.014 if name=='p00' else .041)]
        # Many SIFT corners come from the same distant poster. They share
        # one reference-pose uncertainty and may otherwise overwhelm every
        # nearby triangulated control. Bound total information per pair.
        relative_weight=np.sqrt(min(1.,12./max(1,len(epi))))
        return np.r_[err.ravel(),tie.ravel(),priors,phase*relative_weight*epi/5.]
    q=guess.copy()
    for phase in (0,.2,1):
        q=least_squares(objective,q,args=(phase,),loss='cauchy',f_scale=1.6,x_scale='jac',max_nfev=90).x
    view=pose(q)
    cam=camera(view)
    ep=abs(epipolar(cam,ref,u,v))
    xyz,z=project(cam,pt)
    err=np.linalg.norm(xyz-uv,axis=1)
    meters=err*z/q[6]
    holdok=hold & (ep<9)
    trainok=(~hold)&(ep<9)
    span=np.ptp(u[ep<9],axis=0)
    points=triangulate(cam,ref,u,v)[0]
    world=q[3:6]+rays(cam,u)*points[:,None]
    valid=(ep<6)&(points>2)&(points<85)&(world[:,1]>-.7)&(world[:,1]<9)
    summary=dict(tie_points=names,tie_error_m=meters.round(4).tolist(),tie_median_m=round(float(np.median(meters)),4),
        descriptors_fit=int((~hold).sum()),fit_inliers=int(trainok.sum()),validation_total=rawhold,
        validation_candidates=int(hold.sum()),validation_inliers=int(holdok.sum()),
        validation_median_epipolar_px=round(float(np.median(ep[hold])),3) if hold.any() else None,
        spread_px=span.round(2).tolist(),triangulated=int(valid.sum()),direct_controls=len(extra))
    ok=(len(pt)>=4 and np.median(meters)<.34 and np.all(z>1) and trainok.sum()>=22
         and holdok.sum()>=5 and np.median(ep[hold])<7 and min(span)>250
         and abs(q[6]/prior-1)<.12 and .65<q[4]<3.5 and view['w2c'][1][1]<-.85)
    record=dict(name=name+'.jpg',accepted=bool(ok),**summary,**view)
    return record,dict(uv=np.r_[u[valid],uv,fixed],xyz=np.r_[world[valid],pt,extra],
        depth=np.r_[points[valid],z,projection(q,extra)[1]],street_uv=u,reference_uv=v,epipolar=ep,hold=hold)


def run(work):
    cv2.setNumThreads(2)
    out=work/'street'
    out.mkdir(exist_ok=True)
    ties=controls(json.loads((work/'epoch/views.json').read_text()))
    (out/'controls.json').write_text(json.dumps(ties,indent=2)+'\n')
    get=lambda key:json.loads((work/'guided'/(key+'.json')).read_text())
    direct={d['name'][:3]:dict(d,**DIMS) for d in get('accepted')}
    guide={d['name'][:3]:d for d in get('candidates')}
    images={n[:3]:(p,d,f) for n,p,d,f in features(work/'mobile.db') if n[:3] in ('p00','p06','p19','p24')}
    records=[]
    for n in ('p00','p06'):
        r,m=solve(n,ties,images,guide,direct,work)
        print(n,r['accepted'],np.round(r['center'],2),round(r['fx']),r['tie_median_m'],r['validation_inliers'],
              r['validation_candidates'],r['validation_median_epipolar_px'],r['spread_px'],r['triangulated'])
        np.savez(out/(n+'.npz'),**m)
        records.append(r)
    (out/'report.json').write_text(json.dumps(records,indent=2)+'\n')
    (out/'accepted.json').write_text(json.dumps([*direct.values(),*[r for r in records if r['accepted']]],indent=2)+'\n')


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('work',type=Path)
    run(**vars(ap.parse_args()))

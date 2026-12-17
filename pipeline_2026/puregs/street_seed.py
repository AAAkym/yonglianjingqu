"""Photometric 3D starting estimates for a sparse set of real ground views.

All RGB is from the original camera. The relative depth model cannot supply
metres. Estimate that scale with registered multi-view tracks. These samples
are proposals for 3DGS optimisation, never input to the TSDF integrator.
"""
import argparse
import hashlib
import json
from pathlib import Path
import cv2
import numpy as np
from field import rectify
from stereo import camera,project


def fit_inverse(disparity,z,confidence):
    # Minimise relative inverse depth error. Do not allow a small group of
    # spurious background matches to shift the entire street plane.
    a=np.column_stack((disparity*z,z)).astype(float)
    w=np.asarray(confidence,float)
    if len(a)<12:raise ValueError('too few stereo controls')
    theta=np.array([1./np.median(disparity*z),0.])
    for cutoff in (.48,.28,.18,.12,.085,.07):
        r=a@theta-1.
        robust=w/(1.+(r/cutoff)**2)
        lhs=a.T@(a*robust[:,None])
        rhs=a.T@robust
        theta=np.linalg.solve(lhs,rhs)
    if theta[0]<=0 or np.median(abs(a@theta-1.))>.28:
        raise ValueError('relative disparity could not be registered')
    return theta


def survey(work):
    result=[]
    for k in ['seed','stereo-dense']:
        with np.load(work/'epoch'/(k+'.npz')) as file:
            p=file['xyz']
            take=(p[:,0]>45)&(p[:,0]<188)&(p[:,1]>-.6)&(p[:,1]<16)&(p[:,2]>-94)&(p[:,2]<45)
            result.append(p[take])
    return np.concatenate(result)


def metric(proposal,cam,points,extra):
    H,W=proposal.shape
    p=np.r_[points,extra]
    uv,z=project(cam,p)
    u,v=uv.T
    ok=(u>=2)&(u<W-2)&(v>=2)&(v<H-2)&(z>1.8)&(z<60)
    idx=np.flatnonzero(ok)
    x,y=uv[idx].astype(int).T
    disp=proposal[y,x]
    z=z[idx]
    is_tie=idx>=len(points)
    floor=(p[idx,1]<.65)&(p[idx,1]>-.43)&(z<23)
    valid=(disp>.04)&(is_tie|floor)
    valid&=(p[idx,1]<12)&(p[idx,1]>-.6)
    # Stratify by observed locations rather than the density of a SIFT cluster.
    cells=(x//44)+(W//44+1)*(y//44)
    validation=(cells*277%13)==1
    # A projected aerial floor point need not be visible from the street.
    # Whenever there are enough actual image correspondences, reserve those
    # alone for both the scale solve and its independent spatial check.
    matched=valid&is_tie
    direct=(np.unique(cells[matched&~validation]).size>=40 and
            np.unique(cells[matched&validation]).size>=7)
    if direct:valid=matched
    train=valid&~validation
    if np.sum(train)<30 or np.sum(validation&valid)<4:raise ValueError('sparse metric support')
    freq=np.bincount(cells[train])
    importance=np.where(is_tie,4.,1.)/np.maximum(1.,freq.clip(1)[np.minimum(cells,len(freq)-1)])
    coeff=fit_inverse(disp[train],z[train],importance[train])
    inv=proposal*coeff.astype('f')[0]+np.float32(coeff[1])
    ratio=inv[y,x]*z-1.
    # Keep only locally consistent visible surfaces, discarding hits behind
    # another object. The check set remains excluded during this correction.
    close=(abs(ratio)<.22)&~validation&(disp>.04)
    low_shape=(H//32,W//32)
    iy=y//32;ix=x//32
    def grid(values):
        a=np.zeros(low_shape,'f')
        np.add.at(a,(iy[close],ix[close]),values[close].astype('f'))
        return cv2.GaussianBlur(a,(0,0),3.25)
    support=importance/(1.+(ratio/.074)**2)
    delta=grid(-ratio*support)/(grid(support)+.048)
    corrected=inv*(1.+cv2.resize(delta,(W,H),interpolation=cv2.INTER_LINEAR))
    depth=1./np.maximum(.002,corrected)
    test=validation&valid
    error=abs(depth[y[test],x[test]]/z[test]-1)
    stats=dict(fit=coeff.tolist(),controls=int(train.sum()),spatial_check=int(test.sum()),
            scale_source='matched features' if direct else 'matches and projected floor',
            relative_error_p50_p90=np.percentile(error,[50,90]).round(5).tolist(),
            local_controls=int(close.sum()),scale_units='m')
    if np.median(error)>.25:raise ValueError(stats)
    return depth,stats


def sample(image,depth,disparity,view,stride):
    h,w=depth.shape
    matrix,center,k,_=camera(view)
    f=view['fx']
    xx=(np.arange(w,dtype='f')+.5-w/2)/f
    yy=(np.arange(h,dtype='f')+.5-h/2)/f
    dy=matrix[0,1].astype('f')*xx[None,:]+matrix[1,1].astype('f')*yy[:,None]+np.float32(matrix[2,1])
    level=depth*dy+np.float32(center[1])
    # Reject sky, ground-penetrating estimates and remote scene backs. No
    # boards facing a selected camera, no single-colour depth fallback.
    valid=(disparity>.04)&(depth>1.3)&(depth<44)&(level>-.44)&(level<13.4)
    light=cv2.cvtColor(image,cv2.COLOR_RGB2GRAY).astype('f')/255
    contrast=cv2.magnitude(cv2.Sobel(light,-1,1,0),cv2.Sobel(light,-1,0,1))
    discontinuity=abs(depth-cv2.GaussianBlur(depth,(5,5),1.3))/np.maximum(.1,depth)
    rng=np.random.default_rng(172901)
    score=(.1+contrast)/(1.+discontinuity*75)+rng.random(light.shape,dtype='f')*.23
    valid&=discontinuity<.145
    score[~valid]=-1.
    m,n=h//stride,w//stride
    grid=score[:m*stride,:n*stride].reshape(m,stride,n,stride).transpose(0,2,1,3)
    best=grid.reshape(m*n,-1).argmax(1)
    row,col=np.divmod(np.arange(len(best)),n)
    y=row*stride+best//stride
    x=col*stride+best%stride
    good=valid[y,x]
    x=x[good];y=y[good]
    z=depth[y,x]
    position=np.column_stack((xx[x]*z,yy[y]*z,z))@matrix+center
    sigma=np.clip(z/f*stride*.66,.0035,.17)
    return dict(xyz=position.astype('f'),rgb=image[y,x],sigma=sigma.astype('f2')),float(valid.mean())


def run(work,only=None):
    cv2.setNumThreads(2)
    out=work/'street/proposals'
    out.mkdir(parents=True,exist_ok=True)
    views=json.loads((work/'street/accepted.json').read_text())
    controls=json.loads((work/'street/controls.json').read_text())
    points=survey(work)
    for view in views:
        assert view['accepted'] and (view['width'],view['height'])==(4096,2304)
        code=view['name'][:3]
        if only and code not in only:continue
        prior=np.load(work/'priors'/(code+'.npy'))
        assert prior.shape==(2304,4096)
        inp=work/'phone'/view['name']
        image=rectify(view,cv2.cvtColor(cv2.imread(str(inp)),cv2.COLOR_BGR2RGB))
        p=work/('street' if code in ('p00','p06') else 'guided')/(code+'.npz')
        with np.load(p) as file:ties=file['xyz']
        if code=='p19':
            ties=np.r_[ties,[r['xyz'] for r in controls.values() if code in r['observations']]]
        depth,stats=metric(prior,camera(dict(view,radial=0.)),points,ties)
        stride=5 if code=='p00' else 6
        cloud,fraction=sample(image,depth,prior,view,stride)
        dest=out/(code+'.npz')
        np.savez(dest,**cloud)
        stats.update(view=code,native_size=[4096,2304],stride=stride,valid_fraction=round(fraction,4),
                     samples=len(cloud['xyz']),input_sha256=hashlib.sha256(inp.read_bytes()).hexdigest(),
                     output_sha256=hashlib.sha256(dest.read_bytes()).hexdigest())
        (out/(code+'.json')).write_text(json.dumps(stats,indent=2)+'\n')
        print(code,'proposals',stats['samples'],'check',stats['relative_error_p50_p90'],'fit',stats['fit'],flush=True)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('work',type=Path)
    p.add_argument('--only',nargs='*')
    run(**vars(p.parse_args()))

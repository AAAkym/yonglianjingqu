"""Independent photogrammetric ground checks for obstructed road nodes.

No model, expected depth, annotated road height or fabricated bridge surface
enters the fit. Sweep metric elevations in raw calibrated cameras, correlate
native image patches and require agreement from disjoint sets of photographs.
These checks cannot add vertices to a TSDF mesh or grant walking permission.
"""
import argparse
import hashlib
import json
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path
import cv2
import numpy as np
from stereo import camera
from publish import sha

CONTROL=Path(__file__).with_name('control')/'site.json'
PITCH=.05
STEP=.085
SPAN=4.5
GROUP=4


def select(views,point,limit=5):
    """Prefer resolved, high-elevation views with independent baselines."""
    centers=np.array([v['center'] for v in views])
    delta=centers-np.array(point)
    dist=np.linalg.norm(delta,axis=1)
    dirs=delta/dist[:,None]
    focal=np.array([v['fx'] for v in views])
    h=np.array([v['height'] for v in views])
    w=np.array([v['width'] for v in views])
    r=np.array([v['w2c'] for v in views])[:,:3,:3]
    q=-np.einsum('nij,nj->ni',r,delta)
    depth=q[:,2].clip(1)
    uv=q[:,:2]/depth[:,None]
    uv*=1+np.array([v['radial'] for v in views])[:,None]*(uv*uv).sum(1,keepdims=True)
    margin=np.minimum(w*.5-np.abs(uv[:,0])*focal,h*.5-np.abs(uv[:,1])*focal)
    density=focal/depth
    valid=(q[:,2]>12)&(dirs[:,1]>.28)&(margin>(SPAN+2)*density)&(density>10)
    cost=dist/focal/dirs[:,1].clip(.2)*(1+.25*(uv*uv).sum(1))
    usable=np.flatnonzero(valid)
    result=[]
    while len(usable)>=GROUP and len(result)<limit:
        # Separate group directions when the orbit permits. Within each set
        # retain parallax but avoid severe viewpoint changes across a patch.
        prior=np.zeros(len(usable))
        if result:
            angular=1-(dirs[usable]@dirs[[g[0] for g in result]].T).max(1)
            prior=.025*np.exp(-angular/.021)
        anchor=usable[np.argmin(cost[usable]+prior)]
        chosen=[int(anchor)]
        angle=np.linalg.norm(dirs[usable]-dirs[anchor],axis=1)
        for n in range(GROUP-1):
            sep=np.linalg.norm(dirs[usable,None,:]-dirs[chosen][None],axis=2).min(1)
            good=(sep>.042)&(angle>(.105 if n<2 else .065))&(angle<.43)
            if not np.any(good):break
            s=cost[usable]+.095*abs(angle-.209)-.05*np.minimum(sep,.22)
            chosen.append(int(usable[np.argmin(np.where(good,s,np.inf))]))
        if len(chosen)==GROUP:result.append(chosen)
        else:chosen=chosen[:1]
        usable=usable[~np.isin(usable,chosen)]
    return result


@lru_cache(maxsize=5)
def gray(file):
    a=cv2.imread(str(file),cv2.IMREAD_GRAYSCALE)
    if a is None:raise ValueError(file)
    return a


def remap(images,view,xyz):
    # The COLMAP optical centre uses pixel centres at (0.5,0.5).
    rgb=gray(images/view['name'])
    if rgb.shape!=(view['height'],view['width']):raise ValueError('input dimensions')
    R,C,K,k=camera(view)
    dx,dy,dz=[np.asarray(v-c,dtype='f') for v,c in zip(xyz,C)]
    def component(r):
        return (dx*r[0]+dz*r[2])+dy*r[1]
    x,y,z=map(component,R.astype('f'))
    x/=z
    y/=z
    f=np.float32(K[0,0])*(1+np.float32(k)*(x*x+y*y))
    h,w=x.shape[1:]
    mx=(x*f+np.float32(K[0,2]-.5)).reshape(-1,w)
    my=(y*f+np.float32(K[1,2]-.5)).reshape(-1,w)
    warped=cv2.remap(rgb,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
    good=((mx>1)&(my>1)&(mx<rgb.shape[1]-2)&(my<rgb.shape[0]-2))
    return warped.astype('f'),good


def zncc(a,ok,b,visible,window=11):
    def mean(p):return cv2.boxFilter(p,cv2.CV_32F,(window,window),normalize=True)
    mu=mean(a);mv=mean(b)
    va=mean(a*a)-mu*mu
    vb=mean(b*b)-mv*mv
    r=(mean(a*b)-mu*mv)/np.sqrt(np.maximum(1.,va*vb))
    usable=(np.minimum(va,vb)>=3.2**2)&(mean((ok&visible).astype('f'))>.999)
    return np.where(usable,np.clip(r,-1,1),-1)


def peak(cost,heights):
    """Reject low texture, low contrast, ambiguous and out-of-range optima."""
    best=cost.argmax(0)
    rows=np.arange(cost.shape[1])
    x=cost[best,rows]
    previous=cost[np.maximum(best-1,0),rows]
    following=cost[np.minimum(best+1,len(heights)-1),rows]
    offset=.5*(following-previous)/np.maximum(2*x-previous-following,1e-6)
    z=heights[best]+np.clip(offset,-.5,.5)*(heights[1]-heights[0])
    competing=np.where(np.abs(np.arange(len(heights))[:,None]-best)>3,cost,-1.).max(0)
    keep=(best>0)&(best<len(heights)-1)&(x>.765)&(x-competing>.095)&(2*x-previous-following>.006)
    return np.where(keep,z,np.nan),x


def sweep(images,views,group,origin,bridge):
    x,z=origin
    h=np.arange(-.80,4.55 if bridge else 2.55,STEP,dtype='f')
    grid=np.arange(-int(SPAN/PITCH),int(SPAN/PITCH)+1,dtype='f')*PITCH
    n=len(grid)
    xyz=(grid[None,None,:]+x,h[:,None,None],grid[None,:,None]+z)
    a,ok=remap(images,views[group[0]],xyz)
    scores=[]
    for j in group[1:]:
        b,visible=remap(images,views[j],xyz)
        q=zncc(a,ok,b,visible).reshape(len(h),n,n)
        # The discarded border is wider than the box filter radius.
        scores.append(q[:,6:-6:3,6:-6:3].reshape(len(h),-1))
    scores=np.stack(scores)
    cost=.65*np.mean(scores,axis=0)+.35*scores.min(0)
    levels,confidence=peak(cost,h)
    return grid[6:-6:3],levels,confidence


def agreement(levels,confidence):
    vals=np.asarray(levels)
    q=np.asarray(confidence)
    # Use the tightest independent pair as a seed. The final height is
    # supported by every group in its physical neighbourhood.
    d=np.abs(vals[:,None]-vals[None])
    weight=(d<.18)*q[:,None]*q[None]
    seed=weight.sum(1).argmax(0)
    idx=np.arange(vals.shape[1])
    good=d[seed,:,idx].T<.18
    count=good.sum(0)
    z=(np.where(good,vals,0.)*q).sum(0)/np.maximum(.001,(good*q).sum(0))
    match=(count>=2)&(z>-.64)&np.isfinite(z)
    return np.where(match,z,np.nan),count,good


def init(root,output,camera_digest):
    global inputs,folder,views,identity
    inputs=root/'images'
    folder=output
    views=json.loads((root/'views.json').read_text())
    identity=camera_digest
    cv2.setNumThreads(1)


def run_node(row):
    key,node=row
    path=folder/(key+'.npz')
    x,_,z=node['three']
    bridge=node['kind'].startswith('bridge')
    groups=select(views,[x,1.,z])
    if len(groups)<2:return key,0,len(groups),0
    if path.exists():
        with np.load(path) as f:
            if str(f['identity'])==identity and np.array_equal(f['origin'],[x,z]):
                return key,len(f['xyz']),len(f['groups']),int(f['pixels'])
    levels=[];quality=[]
    for group in groups:
        grid,h,q=sweep(inputs,views,group,(x,z),bridge)
        levels.append(h);quality.append(q)
    height,counts,mask=agreement(levels,quality)
    xx,zz=np.meshgrid(grid,grid)
    points=np.stack([xx.ravel()+x,height,zz.ravel()+z],axis=1)
    ok=np.isfinite(height)&(height<(4.25 if bridge else 2.25))
    one=int(np.isfinite(np.array(levels)).sum())
    tmp=path.with_suffix('.tmp.npz')
    np.savez_compressed(tmp,identity=identity,groups=np.asarray(groups),origin=[x,z],xyz=points[ok],
        counts=counts[ok],support=mask[:,ok],scores=np.asarray(quality)[:,ok],pixels=one)
    tmp.replace(path)
    return key,int(ok.sum()),len(groups),one


def main(root,output,jobs,names):
    recipe=dict(views=sha(root/'views.json'),site=sha(CONTROL),code=sha(Path(__file__)),
                pitch_m=PITCH,step_m=STEP,group_size=GROUP)
    digest=hashlib.sha256(json.dumps(recipe,sort_keys=True).encode()).hexdigest()
    nodes=json.loads(CONTROL.read_text())['nav_graph']['nodes']
    todo=[(k,v) for k,v in nodes.items() if v['kind']!='indoor' and (not names or k in names)]
    if not todo:raise ValueError('no control nodes')
    output.mkdir(exist_ok=True,parents=True)
    result={}
    with ProcessPoolExecutor(max_workers=jobs,initializer=init,initargs=(root,output,digest)) as pool:
        for key,count,groups,pixels in pool.map(run_node,todo):
            print(key,count,groups,pixels,flush=True)
            result[key]=dict(verified_columns=count,groups=groups,single_matches=pixels)
    manifest=dict(recipe=recipe,identity=digest,nodes=result)
    (output/('partial.json' if names else 'observations.json')).write_text(json.dumps(manifest,indent=2)+'\n')
    print('nonempty',sum(k['verified_columns']>=12 for k in result.values()),'/',len(result))


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('root',type=Path)
    p.add_argument('output',type=Path)
    p.add_argument('--jobs',type=int,default=4)
    p.add_argument('--names',nargs='*')
    main(**vars(p.parse_args()))

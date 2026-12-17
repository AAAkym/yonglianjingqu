"""Select December survey observations to fill weakly sampled route corridors.

The route graph chooses where to spend density. It supplies no elevation,
appearance, wall geometry, building or deck. All centres and colour values
come directly from at least three registered views.
"""
import argparse
import hashlib
import json
from pathlib import Path
from collections import defaultdict
import numpy as np
from scipy.spatial import cKDTree

HERE=Path(__file__).resolve().parent


def path_samples(graph):
    samples=[]
    done=set()
    for r in graph['edges']:
        edge=tuple(sorted([r['from'],r['to']]))
        if edge in done:continue
        done.add(edge)
        a,b=[graph['nodes'][k] for k in edge]
        if 'indoor' in (a['kind'],b['kind']):continue
        begin,end=np.array([a['three'],b['three']])[:,::2]
        samples.append(np.linspace(begin,end,int(np.ceil(np.linalg.norm(end-begin)))+1))
    return np.concatenate(samples)


def choose(views,interval=6):
    groups=defaultdict(list)
    for i,v in enumerate(views):
        if v['tracks']<25:continue
        groups[v['code']].append(i)
    use=[]
    for group,g in groups.items():
        # The highest-support camera in every interval, plus each registered
        # independent still, all trained without downsampling.
        for i in range(0,len(g),interval):
            block=g[i:i+interval]
            use.append(max(block,key=lambda j:views[j]['tracks']))
    cameras=[]
    for i in sorted(use):
        c=views[i].copy()
        # time remains the actual timestamp within its own capture.
        c.update(benchmark=False,source_index=i,weight=1,epoch='dec17',kind='supplement',
                 name='support/'+c['name'])
        cameras.append(c)
    return cameras


def propose(work,root,limit=360000):
    base=work/'dec17/epoch'
    route=json.loads((HERE/'control/site.json').read_text())['nav_graph']
    road=cKDTree(path_samples(route))
    pts=[];colour=[];error=[]
    for tag in ('stereo-dense','seed'):
        with np.load(base/(tag+'.npz')) as source:
            x=source['xyz']
            valid=(abs(x[:,0])<305)&(abs(x[:,2])<351)&(x[:,1]>-.55)&(x[:,1]<18.)
            if tag=='seed':valid&=(source['n']>=4)&(source['errors']<1.9)
            pts.append(x[valid])
            colour.append(source['rgb'][valid])
            error.append(source['pixel'][valid] if tag=='stereo-dense' else np.full(valid.sum(),.048,'f'))
    ends=np.cumsum([len(a) for a in pts])
    x=np.concatenate(pts).astype('f');rgb=np.concatenate(colour);px=np.concatenate(error)
    del pts,colour,error
    distance=road.query(x[:,::2],workers=3,distance_upper_bound=14.)[0]
    town=(abs(x[:,0]-109.)<34.)&(abs(x[:,2]+31.)<31.)
    near_ground=x[:,1]<2.35
    mask=(distance<6.4)|(town&(distance<12.))|((distance<10.)&near_ground)
    # One independent observation per small spatial cell. No duplication of
    # camera samples and no shift towards predefined path centres.
    kept=np.flatnonzero(mask)
    fine=kept[np.argsort(px[kept],kind='stable')]
    cell=np.floor(x[fine]/.143).astype('i8')
    key=cell[:,0]*2**32+cell[:,1]*2**16+cell[:,2]
    ids=fine[np.unique(key,return_index=True)[1]]
    initial=np.concatenate([np.load(work/'joint'/(n+'.npz'))['xyz'] for n in ('dense','seed')])
    prior=cKDTree(initial)
    gap=prior.query(x[ids],workers=3,distance_upper_bound=1.45)[0].clip(0,1.45)
    score=(1.0+3.1*near_ground[ids]+town[ids]*.8)*(.35+gap/.4)**.6
    score/=1+(distance[ids]/5.)**2
    score*=np.minimum(1.,(.05/px[ids])**.5)
    rng=np.random.default_rng(1899)
    pick=np.argsort(-(score*rng.uniform(.74,1.26,len(ids))))[:limit]
    selected=ids[pick]
    xyz=x[selected]
    knn=cKDTree(xyz).query(xyz,k=4,workers=3)[0]
    sigma=np.maximum(np.median(knn[:,1:],axis=1)*.68,px[selected]*.76).clip(.043,.37)
    dest=root/'supplement.npz'
    np.savez(dest,xyz=xyz,rgb=rgb[selected],sigma=sigma.astype('f2'))
    views=choose(json.loads((base/'views.json').read_text()))
    (root/'supplement.json').write_text(json.dumps(views,separators=(',',':')))
    report=dict(cameras=len(views),native_4k=sum(bool(v['time'] is not None) for v in views),
                stills=sum(bool(v['time'] is None) for v in views),candidates=len(ids),
                selected=len(selected),within_2m=int(np.sum(distance[selected]<=2)),
                lower_returns=int(np.sum(near_ground[selected])),street=int(town[selected].sum()),
                stereo=int(np.sum(selected<ends[0])),sha256=hashlib.sha256(dest.read_bytes()).hexdigest())
    (root/'supplement-meta.json').write_text(json.dumps(report,indent=2)+'\n')
    print(report)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('work',type=Path)
    p.add_argument('root',type=Path)
    p.add_argument('--limit',type=int,default=360000)
    a=p.parse_args()
    a.root.mkdir(parents=True,exist_ok=True)
    propose(**vars(a))

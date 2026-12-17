"""Second-pass phone localization using small, visually relevant track sets.

The rough site labels below select candidate tracks only. Camera centres,
rotation, focal refinement and acceptance come from RANSAC and reprojection.
"""
import argparse
import json
from pathlib import Path
import numpy as np
from mobile import features,verify
from register import transform

RETRIEVAL=[
    ('town',(122,-16,60,76),[0,2,5,6,7,11,13,15,16,17,19,20,21,24]),
    ('stage',(107,-42,38,33),[0,5,6,13,15,19,21,24]),
    ('north',(-16,-260,61,45),[3,4,8,14]),
    ('pond',(-113,56,84,95),[1,9,10,12,18,22,23]),
    ('canal',(-96,-129,73,64),[13,23])]


def match(q,c):
    reverse=np.zeros(len(c),dtype=int)
    best=np.full(len(c),-np.inf,dtype='f')
    ids=[];values=[];next_best=[]
    for start in range(0,len(q),144):
        scores=q[start:start+144]@c.T
        winners=scores.argmax(1)
        row=np.arange(len(winners))
        ids.append(winners)
        values.append(scores[row,winners])
        # Only those winning a forward comparison need a reverse query.
        scores[row,winners]=-np.inf
        next_best.append(scores.max(1))
    ids,values,next_best=map(np.concatenate,(ids,values,next_best))
    check=np.flatnonzero((values>.74)&((1-values)<.94*(1-next_best)))
    order=[]
    for i in range(0,len(check),128):
        sel=check[i:i+128]
        j=(c[ids[sel]]@q.T).argmax(1)
        order.extend(sel[j==sel])
    order=np.array(order,dtype=int)
    ratio=np.sqrt(np.clip(1-values[order],0,1)/np.maximum(1-next_best[order],.00001))
    chosen=np.argsort(ratio)[:450]
    return order[chosen],ids[order[chosen]],ratio[chosen]


def run(work,registered):
    info=json.loads((registered/'metric.json').read_text())
    matrix=(info['scale'],np.array(info['rotation']),np.array(info['translation']))
    with np.load(registered/'tracks.npz') as t:
        xyz=transform(t['xyz'],matrix)
        desc=t['desc']
        n=t['n']
        error=t['errors']
    photos={int(name[1:3]):(name,xy,descriptor,f) for name,xy,descriptor,f in features(work/'mobile.db')}
    out=work/'phone-regions'
    out.mkdir(exist_ok=True)
    report=[]
    for key,(x,z,w,h),selection in RETRIEVAL:
        region=(abs(xyz[:,0]-x)<w)&(abs(xyz[:,2]-z)<h)&(xyz[:,1]>-1)&(xyz[:,1]<22)
        ids=np.flatnonzero(region&(n>=3)&(error<2.5))
        if len(ids)>42000:
            ids=ids[np.argsort(error[ids]/np.minimum(10,n[ids])**.5)[:42000]]
        control=desc[ids].astype('f')
        control/=np.linalg.norm(control,axis=1,keepdims=True).clip(.001)
        print('region',key,len(ids),flush=True)
        for j in selection:
            name,xy,descriptor,f=photos[j]
            left,right,ratio=match(descriptor,control)
            points=xyz[ids[right]]
            result=dict(name=name,exif_fx=f,region=key,matches=len(left),**verify(xy[left],points,f))
            file=key+'-'+name[:3]+'.npz'
            np.savez(out/file,uv=xy[left],xyz=points,nn=ratio)
            report.append(dict(candidate_file=file,**result))
            print(name,len(left),result['inliers'],result['accepted'],flush=True)
        (out/'report.json').write_text(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    p=argparse.ArgumentParser()
    for k in ('work','registered'):p.add_argument(k,type=Path)
    run(**vars(p.parse_args()))

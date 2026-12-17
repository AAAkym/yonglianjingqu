"""Attempt ground-photo localisation without assuming a pose from a filename.

The phone photos have no GPS and only two EXIF focal groups. They must pass
independent sparse 2D–3D geometric verification before use in a metric field.
Rejected images are reported separately and are never billboarded in the park.
"""
import json
import argparse
from contextlib import closing
from pathlib import Path
import sqlite3

import cv2
import numpy as np
import pycolmap as c
from reinforcement import SOURCE


def extract(work,src):
    dest=work/'phone'
    dest.mkdir(exist_ok=True)
    data=json.loads((work/'inventory.json').read_text())
    photos=[m for m in data if m['group']=='mobile']
    for m in photos:
        path=dest/(m['code']+'.jpg')
        if not path.exists():path.symlink_to((src/m['path']).resolve())
    for mm in sorted({p['exif_35mm'] for p in photos}):
        names=[m['code']+'.jpg' for m in photos if m['exif_35mm']==mm]
        w,h=4096,2304
        opts=c.ImageReaderOptions(camera_model='SIMPLE_RADIAL',camera_params=f'{w*mm/36},{w/2},{h/2},0')
        c.extract_features(work/'mobile.db',dest,names,camera_mode=c.CameraMode.SINGLE,reader_options=opts,
            extraction_options=c.FeatureExtractionOptions(num_threads=3,max_image_size=4096,
            sift={'max_num_features':10500,'first_octave':0}),device=c.Device.cpu)


def features(db):
    with closing(sqlite3.connect('file:'+str(db)+'?mode=ro',uri=True)) as conn:
        for i,name,cid in conn.execute('select image_id,name,camera_id from images order by name'):
            k,d=conn.execute('select k.cols,k.data from keypoints k where image_id=?',(i,)).fetchone()
            x=np.frombuffer(d,np.float32).reshape(-1,k)[:,:2].astype('d')
            raw=conn.execute('select data from descriptors where image_id=?',(i,)).fetchone()[0]
            desc=np.frombuffer(raw,np.uint8).reshape(-1,128).astype('f')
            desc/=np.maximum(1,np.linalg.norm(desc,axis=1,keepdims=True))
            f=np.frombuffer(conn.execute('select params from cameras where camera_id=?',(cid,)).fetchone()[0],np.float64)[0]
            yield name,x,desc,float(f)


def candidates(descriptor,control):
    import torch
    left=torch.as_tensor(descriptor,dtype=torch.float16,device='cuda')
    # k-NN search in bounded slabs permits parallel reconstruction on an
    # 8 GB laptop GPU. Require reciprocal and distinct track matches.
    best=[];second=[];ids=[]
    rev=torch.zeros(len(control),dtype=torch.long,device='cuda')
    value=torch.full((len(control),),-1,dtype=torch.float16,device='cuda')
    chunk=320 if len(control)>500000 else 832
    for start in range(0,len(left),chunk):
        scores=[];index=[]
        val=left[start:start+chunk]
        for init in range(0,len(control),65536):
            sl=slice(init,init+65536)
            sim=val@control[sl].T
            s,j=sim.topk(2,dim=1)
            scores.append(s)
            index.append(j+init)
            high,ix=sim.max(0)
            strong=high>value[sl]
            rev[sl]=torch.where(strong,ix+start,rev[sl])
            value[sl]=torch.maximum(high,value[sl])
            del sim
        s,idx=torch.cat(scores,1).topk(2,dim=1)
        ids.append(torch.cat(index,1).gather(1,idx)[:,0])
        best.append(s[:,0]);second.append(s[:,1])
    chosen=torch.cat(ids)
    first,second=[torch.cat(a).float().cpu().numpy() for a in (best,second)]
    ratio=np.sqrt(np.clip(1-first,0,1)/np.maximum(1-second,.0001))
    mutual=rev[chosen].cpu().numpy()==np.arange(len(descriptor))
    pick=np.flatnonzero(mutual&(first>.746)&(ratio<.954))
    pick=pick[np.argsort(ratio[pick])[:450]]
    return pick,chosen.cpu().numpy()[pick],ratio[pick]


def verify(uv,points,f):
    best=None
    for count in sorted(set(min(len(uv),n) for n in [25,65,170,450])):
        if count<10:continue
        cam=c.Camera(model='SIMPLE_RADIAL',width=4096,height=2304,params=np.asarray([f,2048.,1152.,0.]))
        options=c.AbsolutePoseEstimationOptions(ransac={'max_error':11.,'random_seed':7210,'confidence':.9999,'max_num_trials':26000})
        ref=c.AbsolutePoseRefinementOptions(refine_focal_length=True)
        r=c.estimate_and_refine_absolute_pose(uv[:count],points[:count],cam,options,ref)
        if not r or r['num_inliers']<7 or not .79*f<cam.params[0]<1.25*f:continue
        pose=r['cam_from_world']
        center=pose.inverse().translation
        m=pose.matrix()
        local=points@m[:,:3].T+m[:,3]
        px=local[:,:2]/np.maximum(.01,local[:,2,None])*cam.params[0]+[2048,1152]
        dist=np.linalg.norm(px-uv,axis=1)
        inliers=np.flatnonzero((dist<11)&(local[:,2]>.25))
        if len(inliers)<7:continue
        spread=np.ptp(uv[inliers],axis=0)
        err=float(np.median(dist[inliers]))
        valid=bool(len(inliers)>=12 and min(spread)>260 and err<6 and
                   .25<center[1]<6.5 and abs(center[0])<320 and abs(center[2])<380 and m[1,1]<-.63)
        record=dict(center=center.tolist(),fx=float(cam.params[0]),radial=0.,w2c=np.vstack([m,[0,0,0,1]]).tolist(),
                inliers=len(inliers),spread_px=spread.tolist(),median_px=err,accepted=valid)
        if best is None or (valid,len(inliers))>(best['accepted'],best['inliers']):best=record
    return best or {'accepted':False,'inliers':0}


def locate(work,registered):
    import torch
    from register import transform
    m=json.loads((registered/'metric.json').read_text())
    sim=(m['scale'],np.asarray(m['rotation']),np.asarray(m['translation']))
    with np.load(registered/'tracks.npz') as tracks:
        X=transform(tracks['xyz'],sim)
        valid=(np.abs(X[:,0])<415)&(np.abs(X[:,2])<500)&(X[:,1]<85)&(X[:,1]>-2.)
        X=X[valid]
        features3d=torch.as_tensor(tracks['desc'][valid],device='cuda')
    out=work/('phone-'+registered.name)
    out.mkdir(exist_ok=True)
    results=[]
    for name,xy,desc,f in features(work/'mobile.db'):
        left,right,ratio=candidates(desc,features3d)
        np.savez(out/(name[:-4]+'.npz'),uv=xy[left],xyz=X[right],nn=ratio)
        result=dict(name=name,exif_fx=f,matches=len(left),**verify(xy[left],X[right],f))
        results.append(result)
        print(name,'matches',len(left),'inliers',result['inliers'],'accepted',result['accepted'],flush=True)
    (out/'report.json').write_text(json.dumps(results,indent=2)+'\n')


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('work',type=Path)
    ap.add_argument('--src',type=Path,default=SOURCE)
    ap.add_argument('--registered',type=Path)
    a=ap.parse_args()
    if a.registered:locate(a.work,a.registered)
    else:extract(a.work,a.src)

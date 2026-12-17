"""Extract supplemental native 4K park observations, guided by per-frame telemetry.

No takeoff/home assumption transfers between the two recordings. Video 0024
points away from the park, 0031 continues after touchdown indoors. They are
not observations of the outdoor scene. Keep mobile photos separate pending
geometric verification. The original 1506 training views are never modified.
"""
import argparse
import concurrent.futures
import hashlib
import json
from pathlib import Path
import cv2
import numpy as np
from scipy.ndimage import gaussian_filter1d
from reinforcement import SOURCE,telemetry,ok,FIELDS

# Frame quotas reflect independent baselines: 0050 is the perimeter traverse
# and 0051 orbits the wheel. The very short stationary 0026 adds one view.
QUOTAS={'0025':195,'0026':1,'0031':104,'0032':142,'0050':760,'0051':230}


def groups(rows,code):
    good=np.asarray([ok(v[1:]) for v in rows])&np.isfinite(rows).all(1)
    good&=(rows[:,3]>7.)&(rows[:,5]>=-90.5)&(rows[:,5]<=3.)&(rows[:,8]==1.)
    if code=='0031':good&=rows[:,0]<2190
    ids=np.flatnonzero(good)
    raw=rows[ids]
    assert len(raw)>=QUOTAS[code]
    xyz=gaussian_filter1d(np.c_[(raw[:,2]-120.712)*94649,(raw[:,1]-31.8454)*110880,raw[:,3]],4,axis=0)
    yaw=np.unwrap(np.radians(raw[:,4]))
    angles=gaussian_filter1d(np.stack([yaw,np.radians(raw[:,5])],1),3,axis=0)
    s=np.linalg.norm(np.diff(xyz,axis=0),axis=1)/np.maximum(30,xyz[:-1,2])
    a=np.linalg.norm(np.diff(angles,axis=0),axis=1)
    weight=.00085+np.minimum(.027,s+.66*a)
    metric=np.r_[0.,weight.cumsum()]
    # Pick the sharpest of three nearby native exposures. Quantile boundaries
    # on accumulated parallax avoid spending a quota on a hovering camera.
    targets=(np.arange(QUOTAS[code])+.5)*metric[-1]/QUOTAS[code]
    centres=np.searchsorted(metric,targets)
    for i in range(len(centres)):
        centres[i]=min(len(raw)-len(centres)+i,max(centres[i],centres[i-1]+1 if i else 0))
    mids=(centres[1:]+centres[:-1])//2+1
    all_groups=[]
    for c,l,r in zip(centres,np.r_[0,mids],np.r_[mids,len(ids)]):
        candidates=ids[max(c-1,l):min(c+2,r)]
        assert len(candidates)
        all_groups.append(candidates.tolist())
    return all_groups


def clarity(img):
    # Native-pixel Laplacian variance over 15 cells. A median suppresses the
    # influence of sky, specular water and isolated bright objects.
    patches=[]
    for r in (410,1000,1620):
        for c in (240,1024,1792,2560,3328):
            patch=cv2.cvtColor(img[r:r+192,c:c+256],cv2.COLOR_BGR2GRAY)
            patches.append(float(cv2.Laplacian(patch,cv2.CV_16S).var()))
    return float(np.median(patches))


def write_image(target,image):
    if target.exists():
        with target.open('rb') as f:
            if f.read(8)==b'\x89PNG\r\n\x1a\n':return
    tmp=target.with_suffix('.partial.png')
    if not cv2.imwrite(str(tmp),image,[cv2.IMWRITE_PNG_COMPRESSION,1]):raise IOError(tmp)
    tmp.replace(target)


def extract(src,out,f,code):
    rows=telemetry(f.with_suffix('.SRT'))
    buckets=groups(rows,code)
    candidates={k:i for i,g in enumerate(buckets) for k in g}
    cap=cv2.VideoCapture(str(f),cv2.CAP_FFMPEG,[cv2.CAP_PROP_N_THREADS,6])
    assert cap.isOpened()
    dest=out/'images'/code
    dest.mkdir(exist_ok=True,parents=True)
    records=[]
    pending=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        best=None
        for k in range(max(candidates)+1):
            if not cap.grab():raise RuntimeError((f,k))
            if k not in candidates:continue
            success,img=cap.retrieve()
            if not success or img.shape!=(2160,3840,3):raise RuntimeError((f,k))
            score=clarity(img)
            if best is None or score>best[0]:best=(score,k,img)
            idx=candidates[k]
            if k==buckets[idx][-1]:
                score,t,buf=best
                best=None
                path=dest/f'f{t:05d}.png'
                if len(pending)>=7:pending.pop(0).result()
                pending.append(pool.submit(write_image,path,buf))
                records.append(dict(name=str(path.relative_to(out/'images')),code=code,frame=t,sec=t*1001/30000.,
                    width=3840,height=2160,laplacian=round(score,4),candidate_count=len(buckets[idx]),
                    aerial=rows[t,1:7].tolist(),focal_mm35=rows[t,7],zoom=rows[t,8]))
                if len(records)%50==0:print(code,len(records),'/',len(buckets),'frame',t,flush=True)
        for fut in pending:fut.result()
    cap.release()
    assert len(records)==len(buckets)
    (out/(code+'.json')).write_text(json.dumps(records,indent=1)+'\n')
    print('native',code,len(records),flush=True)
    return records


def capture(src,out):
    inventory=json.loads((out/'inventory.json').read_text())
    rows=[]
    excluded=[]
    mobile=[]
    for r in inventory:
        path=src/r['path']
        code=r['code']
        if r['group']=='flight':
            if code not in QUOTAS:
                excluded.append([code,'static view facing industrial area'])
                continue
            cached=out/(code+'.json')
            video=json.loads(cached.read_text()) if cached.exists() else extract(src,out,path,code)
            rows.extend(video)
        elif r['group']=='aerial':
            if not r['near_park']:
                excluded.append([code,'outside park GPS range'])
                continue
            target=out/'images'/'air'/(code+'.jpg')
            target.parent.mkdir(parents=True,exist_ok=True)
            if not target.exists():target.symlink_to(path.resolve())
            rows.append(dict(name='air/'+target.name,code=code,frame=None,sec=None,width=r['width'],height=r['height'],aerial=r['aerial']))
        else:
            mobile.append(dict(code=code,path=r['path'],width=r['width'],height=r['height']))
    excluded.append(['0031 tail','excluded all low-altitude, landed and indoor footage'])
    counts=dict(video=len(rows)-sum(r['frame'] is None for r in rows),air=sum(r['frame'] is None for r in rows),
                mobile_pending=len(mobile))
    report=dict(counts=counts,frames=rows,excluded=excluded,mobile=mobile)
    (out/'capture.json').write_text(json.dumps(report,indent=1,ensure_ascii=False)+'\n')
    print(counts)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('out',type=Path)
    p.add_argument('--source',type=Path,default=SOURCE)
    a=p.parse_args()
    cv2.setNumThreads(1)
    capture(a.source,a.out)

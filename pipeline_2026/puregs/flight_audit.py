"""Full-frame primary flight audit against the actual training images.

Distinguish these native-resolution *training* targets from the pre-HEVC
validation benchmarks and from genuinely novel camera positions.
"""
import argparse
import hashlib
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import time
import numpy as np
import torch
from train import observation,frustum
from field import checkpoint,matrices,raster
from depth_fit import DepthTracks,summarize


@torch.no_grad()
def run(source,root,output):
    torch.set_num_threads(1)
    out=json.loads((source/'field.json').read_text())
    original=json.loads((root/'views.json').read_text())
    if original!=out['views'][:len(original)] or len(original)!=1506:raise ValueError('different flight')
    p,mip,exposure,ck=checkpoint(source/'field.pt')
    assert out['steps']==ck['steps']==30000 and out['gaussians']==len(mip)
    del ck
    views=original
    identity=hashlib.sha256((root/'views.json').read_bytes()).hexdigest()
    tracks=DepthTracks(root/'depth_tracks.npz',identity)
    poses,cams=matrices(views)
    with (source/'park.npz').open('rb') as f:digest=hashlib.file_digest(f,'sha256').hexdigest()
    rows=[]
    checks=[]
    output.mkdir(exist_ok=True,parents=True)
    started=time.monotonic()
    with ThreadPoolExecutor(1) as pool:
        job=pool.submit(observation,root,views[0],False)
        for i,d in enumerate(views):
            raw=job.result()
            if i+1<len(views):job=pool.submit(observation,root,views[i+1],False)
            target=raw.cuda(non_blocking=True).float()/255
            select=frustum(p,poses[i],d)
            rgb,z,alpha=raster(p,mip,d,poses[i],cams[i],exposure[i],True,indices=select)
            assert rgb.shape==target.shape==(d['height'],d['width'],3)
            loss=(rgb.clip(0,1)-target).square().mean()
            psnr,cover=torch.stack([-10.*loss.log10(),(alpha>=.82).float().mean()]).tolist()
            checks.append(tracks.validation(i,z,alpha))
            rows.append(dict(index=i,name=d['name'],psnr_db=round(psnr,4),alpha_082=round(cover,5),
                             reference=bool(d['benchmark'] or d['time'] is None)))
            if i%100==0:print(i,rows[-1]['psnr_db'],round(time.monotonic()-started,1),flush=True)
            del raw,rgb,alpha,z,target,loss
    def summarize_set(a):
        db=np.array([q['psnr_db'] for q in a])
        return dict(count=len(a),p0_p10_p50_p90_p100=np.percentile(db,[0,10,50,90,100]).round(4).tolist(),
                    above_28_5=int(sum(db>=28.5)))
    result=dict(sha256=digest,steps=out['steps'],gaussians=len(mip),gpu=torch.cuda.get_device_name(),
        method='Native training frames, full RGB buffer, camera affine enabled. Video is after HEVC. Held-out tracks excluded from depth loss only.',
        reference=summarize_set([q for q in rows if q['reference']]),
        other=summarize_set([q for q in rows if not q['reference']]),all=summarize_set(rows),
        reserved_depth=summarize(checks),elapsed_s=round(time.monotonic()-started,1))
    print(json.dumps(result),flush=True)
    (output/'flight-audit.json').write_text(json.dumps(dict(**result,views=rows),indent=1,allow_nan=False)+'\n')


if __name__=='__main__':
    a=argparse.ArgumentParser()
    for k in ('source','root','output'):a.add_argument(k,type=Path)
    run(**vars(a.parse_args()))

"""Audit full RGB frames against the original capture and save expected camera Z."""
import argparse
import json
from pathlib import Path
import cv2
import numpy as np
import torch
from field import checkpoint,matrices,raster,rectify
from train import frustum


@torch.no_grad()
def evaluate(work,source,dest,hd_only=False,save_depth=False,all_cameras=None,street=False):
    data=json.loads((source/'field.json').read_text())
    views=data['views']
    if street:
        all_cameras=[i for i,d in enumerate(views) if d.get('kind')=='street']
        if not all_cameras:raise ValueError('no registered street cameras')
    params,mip,exp,ck=checkpoint(source/'field.pt')
    assert len(mip)==data['gaussians'] and ck['steps']==data['steps']
    del ck
    V,K=matrices(views)
    report=[]
    dest.mkdir(exist_ok=True,parents=True)
    for i,d in enumerate(views):
        if all_cameras is not None:
            if i not in all_cameras:continue
        elif d.get('kind') in ('supplement','street'):continue
        elif d['time'] is not None and (hd_only or not d['benchmark']):continue
        name=d['name']
        original=(work/'reference'/name)
        if not original.exists():
            if d['time'] is not None and all_cameras is None:raise FileNotFoundError(original)
            original=work/'images'/name
        ref=rectify(d,cv2.imread(str(original)))
        assert ref.shape==(d['height'],d['width'],3)
        sel=frustum(params,V[i],d)
        img,ed,a=raster(params,mip,d,V[i],K[i],exp[i],True,indices=sel)
        rgb=(img.clamp(0.,1.)*255+.5).byte().cpu().numpy()[:,:,::-1].copy()
        alpha=a.contiguous().cpu().numpy()
        key=Path(name).stem
        assert cv2.imwrite(str(dest/(key+'.png')),rgb,[cv2.IMWRITE_PNG_COMPRESSION,2])
        if save_depth:
            np.savez(dest/(key+'.npz'),depth=ed.cpu().numpy(),alpha=alpha.astype('f2'))
        psnr=cv2.PSNR(rgb,ref)
        row=dict(index=i,view=name,width=d['width'],height=d['height'],psnr_db=round(psnr,4),
                 alpha_gt_05_fraction=round(float((alpha>=.5).mean()),5),passed=bool(psnr>=28.5))
        report.append(row)
        print(key,row['psnr_db'],row['alpha_gt_05_fraction'],flush=True)
    audit=dict(steps=data['steps'],gaussians=data['gaussians'],images=report,target_db=28.5,
               evaluation='Training views. Full-frame RGB, no masks. Input video benchmark decoded before HEVC and rectified. HD originals unchanged.',
               passed=len(report)==16 and all(r['passed'] for r in report))
    if street:
        audit.update(evaluation='Additional native ground training views. Rectified photos. Not part of the sixteen primary benchmarks.',
                     passed=all(r['passed'] for r in report))
    (dest/'audit.json').write_text(json.dumps(audit,indent=2)+'\n')


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('work',type=Path)
    p.add_argument('source',type=Path)
    p.add_argument('dest',type=Path)
    p.add_argument('--hd-only',action='store_true')
    p.add_argument('--depth',action='store_true')
    p.add_argument('--street',action='store_true')
    args=p.parse_args()
    cv2.setNumThreads(2)
    evaluate(args.work,args.source,args.dest,args.hd_only,args.depth,street=args.street)

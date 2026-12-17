"""Optional, non-metric edge-aware initialization for the still cameras.

Only real pixels captured by the operator go into the estimator. Its relative
disparities never go into TSDF, the DEM, scoring, or the WebGL renderer.
"""
import argparse
import hashlib
import json
from pathlib import Path

import cv2
import numpy as np
import torch
import torch.nn.functional as F
from transformers import DepthAnythingForDepthEstimation

SHA='3152477ce0d8d6978d76b995120de97cb5b928701fd0f817769f59e249a16b70'


@torch.inference_mode()
def estimate(work,ids,street=False,device='cuda'):
    model_path=work/'depth-weights'
    with (model_path/'model.safetensors').open('rb') as f:
        if hashlib.file_digest(f,'sha256').hexdigest()!=SHA:
            raise ValueError('unrecognized model')
    net=DepthAnythingForDepthEstimation.from_pretrained(model_path,local_files_only=True).to(device).eval()
    base=work/'dec17' if street else work
    views=json.loads((base/('street/accepted.json' if street else 'joint/views.json')).read_text())
    out=base/'priors'
    out.mkdir(exist_ok=True)
    for i,d in enumerate(views):
        if not street and d['time'] is not None and (not ids or i not in ids):continue
        name=Path(d['name']).stem
        path=out/(name+'.npy')
        if path.exists():continue
        raw=cv2.cvtColor(cv2.imread(str(base/('phone' if street else 'images')/d['name'])),cv2.COLOR_BGR2RGB)
        if street:
            from field import rectify
            if not d['accepted']:raise ValueError('unverified phone view')
            raw=rectify(d,raw)
        h,w=raw.shape[:2]
        pixels=torch.from_numpy(raw).to(device).float()/255.
        pixels=(pixels-pixels.new_tensor([.485,.456,.406]))/pixels.new_tensor([.229,.224,.225])
        source=F.pad(pixels.permute(2,0,1)[None],(0,-w%14,0,-h%14),mode='reflect')
        with torch.autocast('cuda',torch.float16,enabled=device=='cuda'):
            d1=net(pixel_values=source).predicted_depth[0].float()
            d2=net(pixel_values=source.flip(3)).predicted_depth[0].float().flip(1)
        # A flip ensemble suppresses one-sided border artifacts.
        prior=((d1/d1.mean()+d2/d2.mean())*.5)[:h,:w].cpu().numpy()
        if not np.isfinite(prior).all():raise ValueError('nonfinite disparity')
        tmp=path.with_suffix('.tmp.npy')
        np.save(tmp,prior)
        tmp.replace(path)
        print(name,prior.shape,np.percentile(prior,[1,50,99]).round(3),
              int(torch.cuda.max_memory_allocated()/2**20) if device=='cuda' else 0,'MiB CUDA',flush=True)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('work',type=Path)
    p.add_argument('--ids',nargs='*',type=int)
    p.add_argument('--street',action='store_true')
    p.add_argument('--device',choices=['cuda','cpu'],default='cuda')
    a=p.parse_args()
    cv2.setNumThreads(2)
    estimate(a.work,a.ids,a.street,a.device)

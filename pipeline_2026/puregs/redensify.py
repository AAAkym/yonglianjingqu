"""Reallocate near-invisible splats to high residuals on measured 3D surfaces.

This stage consumes the earlier training RGB and expected camera-Z. The
uncompressed video references are never read. No camera id, UV coordinates,
image planes or visibility restrictions enter the resulting radiance field.
"""
import argparse
import hashlib
import json
from pathlib import Path

import cv2
import numpy as np

from stereo import camera


def select_tiles(score, valid, pitch=2):
    """Highest-error valid pixel per cell. Resolve ties deterministically."""
    h, w = score.shape
    ny, nx = h // pitch, w // pitch
    blocks = np.where(valid, score, -1)[:ny*pitch, :nx*pitch]
    a = blocks.reshape(ny, pitch, nx, pitch).transpose(0,2,1,3).reshape(-1,pitch*pitch)
    index = a.argmax(1)
    y,x = np.divmod(np.arange(len(index)),nx)
    y = y*pitch + index//pitch
    x = x*pitch + index%pitch
    keep = valid[y,x]
    return y[keep],x[keep]


def residual(work, src, view, exposure):
    R,C,K,k = camera(view)
    key = Path(view['name']).stem
    truth = cv2.imread(str(work/'images'/view['name']))
    H,W = truth.shape[:2]
    if k:
        K = K.astype('f')
        mx,my = cv2.initUndistortRectifyMap(K,np.array([k,0.,0.,0.]),None,K,(W,H),cv2.CV_32FC1)
        truth = cv2.remap(truth,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    trained = cv2.imread(str(src/'val'/f'{key}.png'))
    assert truth.shape == trained.shape == (view['height'],view['width'],3)
    with np.load(src/'val'/f'{key}.npz') as f:
        depth, alpha = f['depth'],f['alpha'].astype('f')
    mse = np.square(cv2.absdiff(truth,trained).astype('f')/255).mean(2)
    psnr = float(-10*np.log10(max(1.e-9,mse.mean())))
    fy = view['fx']
    r,c = np.ogrid[:H,:W]
    dy = R[2,1]+((r+.5-H/2)*R[1,1]+(c+.5-W/2)*R[0,1])/fy
    # Use the nearer observed mode at thin occlusion boundaries. Limit the
    # correction to at most two local pixels in metric depth.
    med = cv2.medianBlur(depth,3)
    z = np.minimum(depth, np.maximum(med, depth*(1.-2./fy)))
    world_y = C[1] + dy*z
    valid = ((alpha>.67)&(world_y>-3.5)&(world_y<122.)&(z>3.)&(z<1500.)&
             (mse>.00012)&np.isfinite(mse))
    score = (mse + .65*cv2.GaussianBlur(mse,(5,5),1.08))*np.sqrt(alpha)
    y,x = select_tiles(score,valid)
    z = z[y,x]
    xyz = np.stack([(x+.5-W/2)*z/fy,(y+.5-H/2)*z/fy,z],axis=1)@R+C
    rgb = truth[y,x,::-1].astype('f')/255
    rgb = (rgb-exposure[3:])*np.exp(-exposure[:3])
    return dict(xyz=xyz.astype('f'),rgb=(rgb.clip(0,1)*255+.5).astype('u1'),
                sigma=(z/fy*.91).clip(.004,1.3).astype('f'),score=score[y,x]),psnr


def generate(work,src,out,budget):
    cv2.setNumThreads(1)
    meta = json.loads((src/'trained/field.json').read_text())
    views = meta['views']
    primary = json.loads((work/'joint/views.json').read_text())
    if views != primary or not (8000<=meta['steps']<30000):raise ValueError('inconsistent cameras or prefix')
    candidates=[]
    scores=[]
    info=[]
    for i,d in enumerate(views):
        if d['time'] is not None and not d['benchmark']:continue
        a,psnr = residual(work,src,d,np.array(meta['appearance'][i]))
        # Weight the measured error itself. Allocate more capacity when the
        # error is spatially widespread, even across differently sized cameras.
        priority = np.clip(10.**((30.0-psnr)*.23),.08,5.)
        scores.append(a.pop('score')*priority)
        info.append(dict(name=d['name'],train_psnr_db=round(psnr,3),eligible=len(a['xyz'])))
        candidates.append(a)
    assert len(candidates)==16 and budget>0
    score = np.concatenate(scores)
    chosen = np.argpartition(-score,budget-1)[:budget]
    chosen = chosen[np.argsort(-score[chosen],kind='stable')]
    data = {k:np.concatenate([a[k] for a in candidates])[chosen] for k in ('xyz','rgb','sigma')}
    counts = np.histogram(chosen,bins=np.cumsum([0]+[len(s) for s in scores]))[0]
    for n,row in zip(counts,info):row['proposals']=int(n)
    assert np.isfinite(data['xyz']).all() and np.all(data['sigma']>0)
    out.mkdir(parents=True,exist_ok=True)
    target=out/'residual.npz'
    np.savez_compressed(target,**data)
    result = dict(input_steps=meta['steps'],budget=budget,source='HEVC and original HD / RGB+ED',
        sha256=hashlib.sha256(target.read_bytes()).hexdigest(),
        cameras_sha256=hashlib.sha256((work/'joint/views.json').read_bytes()).hexdigest(),training_views=info)
    (out/'residual.json').write_text(json.dumps(result,indent=2)+'\n')
    print('residual proposals',[(a['name'].split('/')[-1][:6],a['proposals']) for a in info])


if __name__=='__main__':
    p=argparse.ArgumentParser()
    for k in ('work','src','out'):p.add_argument(k,type=Path)
    p.add_argument('--budget',type=int,default=510000)
    a=p.parse_args()
    generate(a.work,a.src,a.out,a.budget)

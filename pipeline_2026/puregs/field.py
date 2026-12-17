"""Physical 3D Gaussian radiance field and the shared training/ED camera model."""
import json
import math
from pathlib import Path
import cv2
import numpy as np
import torch
from torch import nn
import gsplat
from scipy.spatial import cKDTree

SH0 = 0.28209479177387814
DEVICE = 'cuda'


def intrinsic(view):
    f = view['fx']
    return np.array([[f,0.,view['width']/2],[0.,f,view['height']/2],[0.,0.,1.]], dtype='f')


def rectify(d, raw):
    # Preserve the original canvas and focal length. Distortion is subpixel
    # in the centre but should not be ignored at the corners of the frame.
    k = d['radial']
    if not k: return raw
    K = intrinsic(d)
    mx,my = cv2.initUndistortRectifyMap(K,np.array([k,0.,0.,0.]),None,K,
            (d['width'],d['height']),cv2.CV_32FC1)
    return cv2.remap(raw,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)


def image_path(base,d):
    intrinsic_tag=f"{d['fx']:.5f}-{d['radial']:.9f}" if d['radial'] else 'pinhole'
    return base/'rgb'/(d['name']+'.'+intrinsic_tag+'.npy')


def cache_images(base, views):
    cv2.setNumThreads(1)
    for i,d in enumerate(views):
        out=image_path(base,d)
        if out.exists(): continue
        out.parent.mkdir(exist_ok=True,parents=True)
        rgb=cv2.cvtColor(cv2.imread(str(base/'images'/d['name'])),cv2.COLOR_BGR2RGB)
        assert rgb.shape==(d['height'],d['width'],3)
        tmp=out.with_suffix('.tmp.npy')
        np.save(tmp,rectify(d,rgb))
        tmp.replace(out)
        if i%200==0: print('RGB',i,'/',len(views),flush=True)


def as_gpu(a):
    return torch.as_tensor(a,device=DEVICE,dtype=torch.float32)


def matrices(views):
    return (as_gpu(np.stack([v['w2c'] for v in views])),as_gpu(np.stack([intrinsic(v) for v in views])))


def initialize(root, pilot=False):
    seed=np.load(root/('pilot_seed.npz' if pilot else 'seed.npz'))
    xyz=seed['xyz']
    rgb=seed['rgb']
    if not pilot and (root/'dense.npz').exists():
        stereo=np.load(root/'dense.npz')
        xyz=np.concatenate([xyz,stereo['xyz']])
        rgb=np.concatenate([rgb,stereo['rgb']])
    print('initial observations',len(xyz),flush=True)
    xyz=xyz.astype(np.float32)
    dist,idx=cKDTree(xyz).query(xyz,k=4,workers=2)
    scales=np.sqrt((dist[:,1:]**2).mean(1)).clip(.012,3.6)
    q=torch.zeros((len(xyz),4),device=DEVICE)
    q[:,0]=1
    return nn.ParameterDict({
        'means':nn.Parameter(as_gpu(xyz)),
        'scales':nn.Parameter(as_gpu(np.log(scales))[:,None].repeat(1,3)),
        'quats':nn.Parameter(q),
        'opacities':nn.Parameter(torch.full((len(xyz),),-1.85,device=DEVICE)),
        'dc':nn.Parameter((as_gpu(rgb)/255.-.5)/SH0),
        'sh':nn.Parameter(torch.zeros((len(xyz),3,3),device=DEVICE))
    })


@torch.no_grad()
def mip_filter(means, views, V, K):
    """3D smoothing set by the finest visible camera sampling rate (Mip-Splatting)."""
    pixel=torch.full((len(means),),float('inf'),device=means.device)
    for i in [*range(0,len(views),6), *[j for j,d in enumerate(views) if d['weight']==4]]:
        camera=means @ V[i,:3,:3].T + V[i,:3,3]
        width,height=views[i]['width'],views[i]['height']
        x,y,z=camera.unbind(1)
        dx=z/K[i,0,0]
        mask=(z>.3)&(abs(x)<.53*width*dx)&(abs(y)<.53*height*dx)
        pixel=torch.where(mask,torch.minimum(pixel,dx),pixel)
    return (torch.where(torch.isfinite(pixel),pixel,.05)*math.sqrt(.2)).clamp(.0005,.28)


def filtered(scales, logits, mip):
    sigma=torch.exp(scales)
    filtered_sigma=torch.sqrt(sigma.square()+mip[:,None].square())
    compensation=(sigma/filtered_sigma).prod(1)
    return filtered_sigma,torch.sigmoid(logits)*compensation


def effective(field, mip):
    scales,opa=filtered(field['scales'],field['opacities'],mip)
    return scales,opa


def raster(field,mip,view,V,K,exposure,depth=False,degree=1,indices=None,train_depth=False):
    if indices is None:
        p=field
    else:
        p={k:v.index_select(0,indices) for k,v in field.items()}
        mip=mip.index_select(0,indices)
    scales,alpha=effective(p,mip)
    colors=(torch.cat([p['dc'][:,None,:],p['sh']],dim=1) if degree else p['dc'][:,None,:])
    # No synthetic environment pictures, externally supplied foreground or mesh.
    # The same calibrated pinhole camera is used for GS colour and expected Z.
    out,opacity,info=gsplat.rasterization(
        means=p['means'],quats=p['quats'],scales=scales,opacities=alpha,colors=colors,
        viewmats=V[None],Ks=K[None],width=view['width'],height=view['height'],
        packed=True,absgrad=train_depth or not depth,sh_degree=degree,rasterize_mode='antialiased',
        eps2d=.3,near_plane=.12,far_plane=2400.,render_mode='RGB+ED' if (depth or train_depth) else 'RGB')
    # gsplat 1.5.3's packed and RGB+ED paths disagree on background
    # dimensions. Composite in RGB explicitly, keeping ED unmodified.
    color=out[0,:,:,:3]+(1.-opacity[0])*out.new_tensor([.715,.79,.85])
    if exposure is not None:
        color=color*exposure[:3].exp()+exposure[3:]
    if train_depth:return color,info,out[0,:,:,3],opacity[0,:,:,0]
    if depth: return color,out[0,:,:,3],opacity[0,:,:,0]
    return color,info


def checkpoint(path):
    ck=torch.load(path,weights_only=True,map_location='cpu')
    params=nn.ParameterDict({k:nn.Parameter(v.to(DEVICE)) for k,v in ck['field'].items()})
    return params,ck['mip'].to(DEVICE),nn.Parameter(ck['exposure'].to(DEVICE)),ck


def atomic_torch(data,path):
    tmp=path.with_suffix('.tmp')
    torch.save(data,tmp)
    tmp.replace(path)


@torch.no_grad()
def release(field,mip,exposure,views,steps,folder):
    """Cut only non-contributing Gaussians. No output count padding or random decimation."""
    sigma,alpha=effective(field,mip)
    valid=(alpha>=1/255) & torch.isfinite(alpha) & torch.isfinite(sigma).all(1)
    for val in field.values():
        valid&=torch.isfinite(val.reshape(len(alpha),-1)).all(1)
    count=int(valid.sum())
    retained={k:v[valid].detach() for k,v in field.items()}
    atomic_torch(dict(field=retained,mip=mip[valid],exposure=exposure.detach(),steps=steps),folder/'field.pt')
    def cpu(a):
        return a.detach().cpu().numpy()
    quats=nn.functional.normalize(retained['quats'],dim=1)
    # Lossless XYZ, FP16 log scales & radiance, signed unit quaternion, opacity.
    np.savez(folder/'park.npz',xyz=cpu(retained['means']),scales=cpu(sigma[valid].log().half()),
             quats=cpu((quats*32767).round().to(torch.int16)),alpha=cpu(alpha[valid].half()),
             dc=cpu(retained['dc'].half()),sh=cpu(retained['sh'].half()))
    data=dict(steps=steps,gaussians=count,optimized=len(alpha),min_effective_opacity=1/255,
              sh_degree=1,filter_3d=True,rasterize_mode='antialiased',packed=True,absgrad=True,
              appearance=cpu(exposure).tolist(),views=views)
    (folder/'field.json').write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False))
    print('Released',count,'effective /',len(alpha),'optimized',flush=True)
    return retained,mip[valid],count

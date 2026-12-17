"""Spatially tiled, front-loadable, anisotropic 3DGS stream for WebGL2.

The finest level retains every effective Gaussian. Far levels merge moments of
the same learned field, including the displacement covariance and colour SH.
No image, mesh or proxy texture is written into a Gaussian stream.
"""
import argparse
import gzip
import hashlib
import json
from pathlib import Path

import numpy as np
from scipy.spatial.transform import Rotation

SH0=.28209479177387814
RECORD=48


def split(points, ids, depth=0):
    a=points[ids]
    extent=np.ptp(a,axis=0)
    if len(ids)<=49000 and (max(extent[0],extent[2])<=52 or len(ids)<=7000 or depth>=32):
        yield ids
        return
    axis=0 if extent[0]>=extent[2] else 2
    val=a[:,axis]
    # Midpoint partition preserves locality even on a very sparse skyline.
    boundary=(val.max()+val.min())/2
    lo=val<boundary
    if not lo.any() or lo.all() or depth>=32:
        lo=np.arange(len(ids))<len(ids)//2
    yield from split(points, ids[lo], depth+1)
    yield from split(points, ids[~lo], depth+1)


def merge(g,cell):
    xyz,s,q,a,rgb,sh=g
    key=np.floor(xyz/cell).astype(np.int64)
    code=(key[:,0]<<42)+ (key[:,1]<<21)+key[:,2]
    _,order,inv=np.unique(code,return_index=True,return_inverse=True)
    inv=inv.reshape(-1)
    if len(order)>.986*len(xyz):return g
    area=np.sqrt(np.sum((s*np.roll(s,1,axis=1))**2,axis=1)/3.)
    mass=-np.log1p(-np.minimum(a,.9999))*area
    total=np.bincount(inv,mass)
    def blend(t):
        flat=t.reshape(len(inv),-1)
        return (np.stack([np.bincount(inv,k*mass) for k in flat.T],1)/np.maximum(total,1e-12)[:,None]
                 ).astype('f').reshape((len(order),)+t.shape[1:])
    centre=blend(xyz)
    d=xyz-centre[inv]
    axes=Rotation.from_quat(q[:,[1,2,3,0]]).as_matrix().astype('f')*s[:,None,:]
    covariance=blend(axes@axes.transpose(0,2,1)+d[:,:,None]*d[:,None,:])
    eig,U=np.linalg.eigh(covariance)
    U[:,:,0]*=np.sign(np.linalg.det(U))[:,None]
    quats=Rotation.from_matrix(U).as_quat()[:,[3,0,1,2]].astype('f')
    scale=np.sqrt(eig.clip(1e-10,None))
    new_area=np.sqrt(np.sum((scale*np.roll(scale,1,axis=1))**2,axis=1)/3.)
    alpha=(-np.expm1(-total/np.maximum(new_area,1.e-10))).astype('f')
    return centre,scale,quats,alpha,blend(rgb),blend(sh)


def quantize(g):
    # Three RGBA32UI texels. XYZ is float32, sigma/alpha/colour are float16,
    # wxyz is signed normalized 16 bit, SH1 is per-Gaussian block floating point.
    p,s,q,a,rgb,sh=g
    data=np.zeros((len(a),12),dtype='<u4')
    h=data.view('<f2')
    data.view('<f4')[:,:3]=p
    h[:,6:9]=s
    h[:,9]=a
    data.view('<i2')[:,10:14]=np.rint(np.clip(q,-1,1)*32767).astype('<i2')
    h[:,14:17]=rgb
    mag=np.max(np.abs(sh),axis=(1,2)).clip(1e-6,None)
    h[:,17]=mag
    data.view('u1')[:,36:].reshape(-1,3,4)[:,:,:3]=(128+np.round(sh*(127./mag)[:,None,None])).astype('u1')
    if not np.isfinite(h[:,6:10]).all() or not np.isfinite(h[:,14:18]).all():
        raise ValueError('non-finite data in stream')
    return data


def write(path, data):
    with path.open('wb') as raw,gzip.GzipFile(filename='',mode='wb',fileobj=raw,mtime=0,compresslevel=2) as f:
        f.write(data)
    return path.stat().st_size


def radiance(raw,ids):
    return (raw['xyz'][ids], np.exp(raw['scales'][ids].astype('f')),raw['quats'][ids].astype('f')/32767.,
            raw['alpha'][ids].astype('f'),.5+raw['dc'][ids].astype('f')*SH0,raw['sh'][ids].astype('f'))


def export(src,out,development=False):
    spec=json.loads((src/'field.json').read_text())
    with np.load(src/'park.npz') as inp:
        raw={k:inp[k] for k in inp.files}
    points=raw['xyz']
    if development and 'public' in out.resolve().parts:
        raise ValueError('diagnostic fields cannot be deployed')
    if not development and (spec['steps']!=30000 or not 4000000<=len(points)<=8000000):
        raise ValueError('release requires a 30k field with 4-8M effective Gaussians')
    if len(points)!=spec['gaussians'] or not np.isfinite(points).all():raise ValueError('invalid field')
    if len(spec['views'])<1206 or len(spec['appearance'])!=len(spec['views']):raise ValueError('camera count mismatch')
    if len(raw['sh'].shape)!=3 or raw['sh'].shape[1:]!=(3,3):raise ValueError('expected SH1')
    out.mkdir(exist_ok=True,parents=True)
    dest=out/'tiles'
    dest.mkdir(exist_ok=True)
    with (src/'park.npz').open('rb') as f:
        identity=hashlib.file_digest(f,'sha256').hexdigest()
    manifest=dict(version=2,sha256=identity,steps=spec['steps'],gaussians=len(points),test=development,
                  bytes=RECORD,source='gsplat',shDegree=1,levels=['overview','mid','full'],tiles=[])
    overview=[]
    size=[0,0,0]
    for tid,ids in enumerate(split(points,np.arange(len(points),dtype=np.int32))):
        # Reorder within a tile by a coarse Morton index to improve cache and compression.
        t=points[ids]
        u=((t-t.min(0))/(np.ptp(t,axis=0)+1.e-6)*1023.).astype('u4')
        morton=np.zeros(len(u),'u4')
        for k in range(10):
            for d in range(3):morton|=((u[:,d]>>k)&1)<<(3*k+d)
        ids=ids[np.argsort(morton)]
        full=radiance(raw,ids)
        mid=merge(full,.64)
        coarse=merge(mid,1.85)
        pad=3.4*full[1].max(axis=1,keepdims=True)
        bounds=np.concatenate([(t.min(0)),(t.max(0))])
        aabb=np.concatenate([(full[0]-pad).min(0),(full[0]+pad).max(0)])
        rec=dict(id=tid,box=bounds.tolist(),padded=aabb.tolist(),count=[len(g[0]) for g in (coarse,mid,full)])
        overview.append(quantize(coarse).tobytes())
        for lod,g in enumerate((mid,full),1):
            size[lod]+=write(dest/f'{tid}.{lod}.gsz',quantize(g).tobytes())
        manifest['tiles'].append(rec)
        if tid%50==0:print(tid,'tiles',len(ids),'full',flush=True)
    size[0]=write(dest/'overview.gsz',b''.join(overview))
    cursor=0
    for level in range(3):
        for rec in manifest['tiles']:
            rec.setdefault('offset',[]).append(cursor)
            cursor+=rec['count'][level]
    manifest['total']=cursor
    manifest['count']=[sum(t['count'][i] for t in manifest['tiles']) for i in range(3)]
    manifest['compressed']=size
    assert manifest['count'][2]==len(points)
    cameras=[dict(d,exposure=e) for d,e in zip(spec['views'],spec['appearance'])]
    (out/'cameras.json').write_text(json.dumps(cameras,separators=(',',':'),ensure_ascii=False))
    (out/'stream.json').write_text(json.dumps(manifest,separators=(',',':'),allow_nan=False))
    print('records',manifest['count'],'tiles',len(manifest['tiles']),'bytes',size,flush=True)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('dest',type=Path)
    p.add_argument('--development',action='store_true')
    args=p.parse_args()
    export(args.source,args.dest,args.development)

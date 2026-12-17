"""Projective TSDF directly from native-res gsplat RGB+ED. No prior meshes."""
import argparse
import ctypes as ct
import gzip
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import time
import tempfile
from collections import deque
from concurrent.futures import ThreadPoolExecutor
from ed_cache import DepthCache

import numpy as np

BOX = [-276.,-4.,-353.,306.,52.,356.]


class Volume:
    def __init__(self, library, voxel=.24, box=BOX, slab=None,scratch=None,resident=0):
        lib = self.lib = ct.CDLL(str(library.resolve()))
        lib.set_tsdf_threads.argtypes=[ct.c_int]
        lib.set_tsdf_threads.restype=None
        lib.set_tsdf_threads(int(os.environ.get('TSDF_THREADS','6')))
        f=ct.c_float
        i=ct.c_int
        p=ct.c_void_p
        lib.create.argtypes=[f,p]
        lib.create.restype=p
        lib.integrate.argtypes=[p,p,p,p,i,i,p,f,f,f,f,i,f]
        lib.integrate.restype=i
        lib.write_grid.argtypes=[p,ct.c_char_p,i]
        lib.write_grid.restype=i
        lib.count_blocks.argtypes=[p]
        lib.count_blocks.restype=ct.c_size_t
        lib.release_grid.argtypes=[p]
        lib.release_grid.restype=None
        self.bounds=np.array(box,dtype='f')
        self.handle=lib.create(voxel,self.bounds.ctypes.data)
        self.file=None
        if scratch is not None:
            self.file=tempfile.TemporaryFile(dir=scratch)
            lib.map_scratch.argtypes=[p,i,ct.c_size_t]
            lib.map_scratch.restype=i
            if lib.map_scratch(self.handle,self.file.fileno(),resident):
                self.close()
                raise OSError('cannot map TSDF scratch')
        if slab is not None:
            lib.select_slab.argtypes=[p,i,i]
            lib.select_slab.restype=None
            lib.select_slab(self.handle,*map(int,slab))
        self.voxel=voxel

    def restrict_xz(self,centres,radius):
        # Restriction only controls block allocation. A selected block is
        # integrated with the very same pixel rays, weights and TSDF sign.
        centres=np.asarray(centres,dtype=float)
        if (centres.ndim!=2 or centres.shape[1]!=2 or not len(centres) or
                not np.isfinite(centres).all() or not 0<radius<100):
            raise ValueError('invalid measurement region')
        step=self.voxel*8
        low=np.floor((centres.min(0)-radius)/step).astype(int)
        high=np.ceil((centres.max(0)+radius)/step).astype(int)
        dims=high-low+1
        if min(dims)<1 or max(dims)>8192:raise ValueError('measurement region too large')
        mask=np.zeros(tuple(dims[::-1]),dtype=np.uint8)
        for c in centres:
            x,z=np.floor((c-radius)/step).astype(int)-low
            u,v=np.ceil((c+radius)/step).astype(int)-low
            mask[z:v+1,x:u+1]=1
        f=self.lib.limit_region
        f.argtypes=[ct.c_void_p,ct.c_void_p,ct.c_int,ct.c_int,ct.c_int,ct.c_int]
        f.restype=ct.c_int
        if f(self.handle,mask.ctypes.data,*map(int,dims),*map(int,low)):
            raise ValueError('cannot change measurement region after integration')

    def integrate(self, depth, alpha, rgb, pose, K, stride=4, minimum=.82):
        h,w=depth.shape
        assert alpha.shape==depth.shape and rgb.shape==(h,w,3) and pose.shape==(4,4)
        depth,alpha,pose=[np.ascontiguousarray(x,dtype='f') for x in (depth,alpha,pose)]
        rgb=np.ascontiguousarray(rgb,dtype=np.uint8)
        result=self.lib.integrate(self.handle,depth.ctypes.data,alpha.ctypes.data,rgb.ctypes.data,
            w,h,pose.ctypes.data,K[0,0],K[1,1],K[0,2],K[1,2],stride,minimum)
        if result<0:raise OSError('could not extend TSDF scratch file')
        return result

    def close(self):
        if self.handle:
            self.lib.release_grid(self.handle)
            self.handle=None
        if self.file:
            self.file.close()
            self.file=None

    def write(self, path, count=2):
        blocks=self.lib.write_grid(self.handle,str(path).encode(),count)
        if blocks<0: raise IOError(path)
        return blocks

    def __len__(self):
        return self.lib.count_blocks(self.handle)


def compile_library(root):
    lib=root/'tsdf.so'
    src=Path(__file__).resolve().parent/'tsdf.cpp'
    subprocess.run(['g++','-std=c++17','-O3','-fopenmp','-fPIC','-shared',str(src),'-o',str(lib)],check=True)
    return lib


def pack(volume,root,name,min_views,metadata):
    path=root/(name+'.blocks')
    count=volume.write(path,min_views)
    if count==0: raise ValueError('no supported voxels')
    meta={**metadata,'sdf_type':'snorm16','blocks':count,'voxel_m':volume.voxel,'truncation_m':3*volume.voxel,
          'bounds':volume.bounds.tolist(),'min_views':min_views,'allocated_blocks':len(volume)}
    volume.close()
    seal(root,name,meta)


def seal(root,name,meta):
    count=meta['blocks']
    path=root/(name+'.blocks')
    # RFC 1952 permits a series of gzip members. Compress in parallel in
    # bounded buffers and feed the integrity digest from the very same read.
    pending=deque()
    sha=hashlib.sha256()
    tmp=path.with_suffix('.blocks.gz.tmp')
    with path.open('rb') as f,tmp.open('wb') as out,ThreadPoolExecutor(max_workers=3) as pool:
        while block:=f.read(4*1024**2):
            sha.update(block)
            pending.append(pool.submit(gzip.compress,block,compresslevel=3,mtime=0))
            if len(pending)>=6:out.write(pending.popleft().result())
        while pending:out.write(pending.popleft().result())
    tmp.replace(str(path)+'.gz')
    meta['sha256_raw']=sha.hexdigest()
    (root/(name+'.json')).write_text(json.dumps(meta,indent=2))
    print(name,count,'blocks',path.stat().st_size,'bytes',flush=True)


def node_volume(lib,control,scratch=None,voxel=.10):
    nodes=json.loads(control.read_text())['nav_graph']['nodes']
    coords=[n['three'][::2] for n in nodes.values() if n['kind']!='indoor']
    volume=Volume(lib,voxel,[-276.,-1.3,-353.,306.,5.3,356.],scratch=scratch)
    volume.restrict_xz(coords,6.5)
    return volume


def fuse(root,interval,voxel,pilot=False,slabs=1,mapped=False,resident_mib=0,nodes=False):
    import cv2
    import torch
    from field import checkpoint,matrices,raster,intrinsic
    from train import frustum
    torch.set_num_threads(1)
    lib=compile_library(root)
    tag='pilot' if pilot else 'trained'
    wd=root/tag
    data=json.loads((wd/'field.json').read_text())
    views=data['views']
    if not pilot and data['steps']!=30000: raise RuntimeError('production requires the 30k field')
    params,mip,exp,ck=checkpoint(wd/'field.pt')
    assert len(mip)==data['gaussians'] and ck['steps']==data['steps']
    del ck
    V,K=matrices(views)
    if not 1<=slabs<=12 or interval<1 or resident_mib<0 or (resident_mib and not mapped):
        raise ValueError('invalid TSDF allocation')
    with (wd/'park.npz').open('rb') as f:
        identity=hashlib.file_digest(f,'sha256').hexdigest()
    ids=[i for i,v in enumerate(views) if i%interval==0 or v['benchmark'] or v['time'] is None]
    if pilot:ids=ids[:8]
    step=8*voxel
    limits=np.linspace(np.floor(BOX[2]/step)-1,np.ceil(BOX[5]/step)+1,slabs+1).astype(int)
    minimum=2 if pilot else 3
    base=wd if pilot else root
    parts=[]
    # Each block belongs to exactly one slab. Join the raw measurements
    # before marching cubes so tile halos also cross the slab boundaries.
    control=Path(__file__).with_name('control')/'site.json'
    definition=dict(identity=identity,interval=interval,voxel=voxel,slabs=slabs,min_views=minimum,
        nodes_hash=hashlib.sha256(control.read_bytes()).hexdigest() if nodes else None,
        view_hash=hashlib.sha256((wd/'field.json').read_bytes()).hexdigest(),
        source_code=hashlib.sha256(b''.join(Path(__file__).with_name(name).read_bytes()
            for name in ('fuse.py','tsdf.cpp','field.py','train.py','ed_cache.py'))).hexdigest())
    cache=DepthCache(base,definition,views,ids) if slabs>1 and not pilot else None
    for number,(lo,hi) in enumerate(zip(limits,limits[1:])):
        tag=f'park-slab-{number:02d}'
        saved=base/(tag+'.json')
        raw=base/(tag+'.blocks')
        previous=json.loads(saved.read_text()) if saved.is_file() else {}
        if previous.get('recipe')==definition and raw.is_file():
            with raw.open('rb') as f:ok=hashlib.file_digest(f,'sha256').hexdigest()==previous['digest']
            if ok and (number or ((base/'bridges.json').is_file() and
                    (not nodes or (base/'nodes.json').is_file()))):
                parts.append(previous)
                print('reuse',tag,flush=True)
                continue
        scratch=root if mapped else None
        # Keep the first (most often revisited) blocks in RAM to avoid random
        # dirty-page writeback. Only newly discovered blocks spill to disk.
        budget=resident_mib*1024**2
        bridges=budget//6 if not number else 0
        main=Volume(lib,voxel,slab=(lo,hi),scratch=scratch,resident=budget-bridges)
        close=Volume(lib,.09,[-150.,-2.2,-200.,-43.,7.8,-111.],
                     scratch=scratch,resident=bridges) if not number else None
        detailed=node_volume(lib,control,scratch) if nodes and not number else None
        print(tag,'block range',lo,hi,flush=True)
        samples=render_views(wd,params,mip,exp,views,V,K,ids,main,close,cache,detailed)
        if cache:cache.flush()
        meta=dict(source='gsplat RGB+ED',field_sha256=identity,step=data['steps'],gaussians=data['gaussians'],
                  pixel_depth='camera_z_m',alpha_min=.82,views=samples)
        allocated=len(main)
        count=main.write(raw,minimum)
        main.close()
        if not count:raise ValueError('no supported voxels')
        if close is not None:
            if len(close) and not pilot:pack(close,root,'bridges',3,meta)
            else:close.close()
        if detailed is not None:
            if not pilot:pack(detailed,root,'nodes',3,dict(meta,site_sha256=definition['nodes_hash']))
            else:detailed.close()
        with raw.open('rb') as f:checksum=hashlib.file_digest(f,'sha256').hexdigest()
        part=dict(metadata=meta,blocks=count,allocated=allocated,recipe=definition,digest=checksum,name=tag)
        tmp=saved.with_suffix('.tmp')
        tmp.write_text(json.dumps(part))
        tmp.replace(saved)
        parts.append(part)
    combined=base/'park.blocks'
    dst=combined.with_suffix('.tmp')
    if len(parts)==1:
        if dst.exists():dst.unlink()
        os.link(base/(parts[0]['name']+'.blocks'),dst)
    else:
        with dst.open('wb') as out:
            for part in parts:
                with (base/(part['name']+'.blocks')).open('rb') as f:shutil.copyfileobj(f,out,4*1024**2)
    dst.replace(combined)
    info=parts[0]['metadata']
    for j,item in enumerate(info['views']):
        item['grid_blocks']=sum(d['metadata']['views'][j]['grid_blocks'] for d in parts)
    info.update(sdf_type='snorm16',blocks=sum(p['blocks'] for p in parts),voxel_m=voxel,
        truncation_m=3*voxel,bounds=BOX,min_views=minimum,allocated_blocks=sum(p['allocated'] for p in parts),
        partition_block_z=limits.tolist())
    seal(base,'park',info)
    if cache:cache.release()


def render_views(wd,params,mip,exp,views,V,K,ids,main,close,cache=None,detailed=None,main_stride=5):
    import torch
    from field import raster,intrinsic
    from train import frustum
    # A separate small volume for the two key crossings. It is never tiled or
    # copied elsewhere. Overlapping coarse triangles are removed at mesh export.
    samples=[]
    dest=wd/'ed'
    dest.mkdir(exist_ok=True)
    clock=time.monotonic()
    @torch.no_grad()
    def pixels(i):
        view=views[i]
        if cache:
            hit=cache.read(i,view['height'],view['width'])
            if hit is not None:return hit
        subset=frustum(params,V[i],view)
        img,ed,a=raster(params,mip,view,V[i],K[i],exp[i],True,indices=subset)
        rgb=(img.clamp(0.,1.)*255+.5).byte().cpu().numpy()
        depth=ed.contiguous().cpu().numpy()
        alpha=a.contiguous().cpu().numpy()
        if cache:cache.submit(i,depth,alpha,rgb)
        return depth,alpha,rgb
    # Overlap CUDA rendering / lossless reads with the OpenMP projective
    # integration. Keep image order identical and only one frame ahead.
    if V.is_cuda:torch.cuda.synchronize()
    with ThreadPoolExecutor(max_workers=1) as producer:
        future=producer.submit(pixels,ids[0])
        for j,i in enumerate(ids):
            view=views[i]
            depth,alpha,rgb=future.result()
            if j+1<len(ids):future=producer.submit(pixels,ids[j+1])
            pose=np.asarray(view['w2c'],dtype='f')
            cameras=(depth,alpha,rgb,pose,intrinsic(view))
            n=main.integrate(*cameras,stride=main_stride)
            h=close.integrate(*cameras,stride=3) if close is not None else 0
            samples.append(dict(name=view['name'],grid_blocks=n,bridge_blocks=h,
                                coverage=float((alpha>=.82).mean())))
            if detailed is not None:samples[-1]['node_blocks']=detailed.integrate(*cameras,stride=3)
            if close is not None and (view['benchmark'] or view['time'] is None):
                # Lossless metric depth and confidence for audit; never use RGB to fill a hole.
                np.savez_compressed(dest/(Path(view['name']).stem+'.npz'),depth_m=depth,alpha=alpha.astype('f2'))
            if j%10==0:
                print('fuse',j+1,len(ids),'active',n,h,'allocated',len(main),len(close) if close is not None else 0,
                      round(time.monotonic()-clock,2),'s',flush=True)
            if main.file and j%50==0 and shutil.disk_usage(wd).free<9*1024**3:
                raise OSError('insufficient scratch space, use additional slabs')
            if not main.file and len(main)+(len(close) if close is not None else 0)>1250000:
                raise MemoryError('volume budget exceeded; process slabs')
    return samples


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--root',type=Path,default=Path.cwd())
    p.add_argument('--interval',type=int,default=3)
    p.add_argument('--voxel',type=float,default=.24)
    p.add_argument('--pilot',action='store_true')
    p.add_argument('--slabs',type=int,default=1)
    p.add_argument('--mapped',action='store_true',help='single-pass file-backed sparse grid on local NVMe')
    p.add_argument('--resident-mib',type=int,default=0,help='RAM for leading blocks before spilling to NVMe')
    p.add_argument('--nodes',action='store_true',help='also measure 10 cm TSDF volumes around road nodes')
    a=p.parse_args()
    fuse(a.root.resolve(),a.interval,a.voxel,a.pilot,a.slabs,a.mapped,a.resident_mib,a.nodes)

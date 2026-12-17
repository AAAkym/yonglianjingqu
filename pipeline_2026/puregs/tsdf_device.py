"""Page-backed CUDA TSDF. No host copy of the native colour or depth is needed."""
import ctypes as ct
from functools import lru_cache
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import numpy as np
import torch

PAGE=4096
BOX=(-276.,-4.,-353.,306.,52.,356.)


@lru_cache(maxsize=4)
def load(device):
    cc='%d%d'%torch.cuda.get_device_capability(device)
    src=Path(__file__).with_suffix('.cu')
    folder=Path(os.environ.get('TORCH_EXTENSIONS_DIR','.'))/'tsdf_cuda'
    folder.mkdir(exist_ok=True,parents=True)
    key=hashlib.sha256(src.read_bytes()+(cc+torch.version.cuda).encode()).hexdigest()
    binary=folder/(key+'.so')
    if not binary.is_file():
        tmp=binary.with_suffix('.'+str(os.getpid())+'.tmp.so')
        nvcc=shutil.which('nvcc') or str(Path(os.environ.get('CUDA_HOME','/usr/local/cuda'))/'bin/nvcc')
        subprocess.run([nvcc,'-arch=sm_'+cc,'-O3','--fmad=false','-Xcompiler=-fPIC','--shared',
                        '--cudart=shared',str(src),'-o',str(tmp)],check=True)
        tmp.replace(binary)
    lib=ct.CDLL(str(binary.resolve()))
    p,i=ct.c_void_p,ct.c_int
    lib.select_blocks.argtypes=[p]*10
    lib.integrate_blocks.argtypes=[p]*7+[i,p]
    lib.write_blocks.argtypes=[p]*4+[i,i,p]
    for f in (lib.select_blocks,lib.integrate_blocks,lib.write_blocks):f.restype=i
    return lib


def check(code):
    if code:raise RuntimeError('TSDF CUDA error '+str(code))


class DeviceVolume:
    def __init__(self,voxel=.24,box=BOX,slab=None):
        self.device=torch.device('cuda',torch.cuda.current_device())
        self.lib=load(self.device)
        self.voxel=float(voxel)
        self.bounds=np.asarray(box,'f')
        if (self.bounds.shape!=(6,) or not np.isfinite(self.bounds).all() or
                not .01<=self.voxel<=2 or np.any(self.bounds[:3]>=self.bounds[3:])):
            raise ValueError('invalid volume bounds')
        step=8*self.voxel
        self.base=np.floor(self.bounds[:3]/step).astype(int)-1
        end=np.ceil(self.bounds[3:]/step).astype(int)+1
        self.slab=tuple(slab) if slab is not None else (self.base[2],end[2])
        if len(self.slab)!=2 or self.slab[0]>=self.slab[1]:raise ValueError('invalid slab')
        self.base[2]=max(self.base[2],self.slab[0])
        end[2]=min(end[2],self.slab[1])
        self.dim=end-self.base
        capacity=int(self.dim.prod())
        if min(self.dim)<1 or not 0<capacity<64*1024**2:raise ValueError('invalid TSDF address range')
        with torch.cuda.device(self.device):
            self.stamps=torch.zeros(capacity,dtype=torch.int32,device=self.device)
            self.slots=torch.full_like(self.stamps,-1)
            self.coords=torch.empty((capacity,3),dtype=torch.int32,device=self.device)
            self.active=torch.empty_like(self.stamps)
            self.counts=torch.zeros(2,dtype=torch.int32,device=self.device)
        self.roi=None
        self.pages=[]
        self.page_table=None
        self.n=self.stamp=0

    def restrict_xz(self,centres,radius):
        if self.stamp:raise ValueError('cannot change a live measurement region')
        points=np.asarray(centres,float)
        if (points.ndim!=2 or points.shape[1]!=2 or not len(points) or
                not np.isfinite(points).all() or not 0<radius<100):
            raise ValueError('invalid measurement region')
        size=8*self.voxel
        mask=np.zeros((self.dim[2],self.dim[0]),'u1')
        for pos in points:
            x,z=np.floor((pos-radius)/size).astype(int)-self.base[::2]
            u,v=np.ceil((pos+radius)/size).astype(int)-self.base[::2]
            if min(u,v)>=0:mask[max(0,z):v+1,max(0,x):u+1]=1
        self.roi=torch.as_tensor(mask,device=self.device)

    def __len__(self):return self.n

    @torch.no_grad()
    def integrate(self,depth,alpha,rgb,pose,K,stride=4,minimum=.82):
        h,w=depth.shape
        rgb=rgb.contiguous();depth=depth.contiguous();alpha=alpha.contiguous()
        if not (alpha.shape==(h,w) and rgb.shape==(h,w,3) and 0<h*w<2**30 and
                depth.dtype==alpha.dtype==torch.float32 and rgb.dtype==torch.uint8 and
                depth.device==alpha.device==rgb.device==self.device and int(stride)==stride and
                1<=stride<=32 and .1<=minimum<=1 and self.stamp<65535 and
                torch.cuda.current_device()==self.device.index):
            raise ValueError('invalid CUDA RGB+ED inputs')
        if isinstance(pose,torch.Tensor):pose=pose.detach().cpu().numpy()
        if isinstance(K,torch.Tensor):K=K.detach().cpu().numpy()
        if (pose.shape!=(4,4) or K.shape!=(3,3) or not np.isfinite(pose).all() or
                not np.isfinite(K).all() or min(K[0,0],K[1,1])<=0):
            raise ValueError('invalid camera')
        self.stamp+=1
        spec=np.zeros(36,'f')
        spec[:24]=[self.voxel,*self.bounds,*pose[:3].ravel(),K[0,0],K[1,1],K[0,2],K[1,2],minimum]
        spec.view('i')[24:]=[*self.base,*self.dim,*self.slab,w,h,stride,self.stamp]
        self.counts[1:].zero_()
        stream=torch.cuda.current_stream(self.device).cuda_stream
        check(self.lib.select_blocks(spec.ctypes.data,depth.data_ptr(),alpha.data_ptr(),
              self.roi.data_ptr() if self.roi is not None else None,self.stamps.data_ptr(),
              self.slots.data_ptr(),self.coords.data_ptr(),self.active.data_ptr(),
              self.counts.data_ptr(),stream))
        self.n,active=self.counts.tolist()
        if not 0<=active<=self.n<=len(self.coords):raise RuntimeError('bad block count')
        if not active:return 0
        if self.n>len(self.pages)*PAGE:
            while self.n>len(self.pages)*PAGE:
                self.pages.append(torch.zeros((PAGE,512,3),dtype=torch.int32,device=self.device))
            self.page_table=torch.tensor([a.data_ptr() for a in self.pages],device=self.device,dtype=torch.int64)
        check(self.lib.integrate_blocks(spec.ctypes.data,depth.data_ptr(),alpha.data_ptr(),rgb.data_ptr(),
              self.coords.data_ptr(),self.active.data_ptr(),self.page_table.data_ptr(),active,stream))
        return active

    @torch.no_grad()
    def write(self,path,count=3):
        if not 1<=count<=65535:raise ValueError('invalid minimum views')
        ordered=self.coords[:self.n].cpu().numpy()
        perm=np.lexsort(ordered.T).astype('i')
        total=0
        stream=torch.cuda.current_stream(self.device).cuda_stream
        with Path(path).open('wb') as file:
            for first in range(0,self.n,PAGE):
                ids=torch.as_tensor(perm[first:first+PAGE],device=self.device)
                block=torch.empty((len(ids),2060),device=self.device,dtype=torch.uint8)
                check(self.lib.write_blocks(self.page_table.data_ptr(),self.coords.data_ptr(),
                      ids.data_ptr(),block.data_ptr(),len(ids),count,stream))
                a=block.cpu().numpy()
                ok=a[:,1036:1548].any(axis=1)
                a[ok].tofile(file)
                total+=int(ok.sum())
        return total

    def close(self):
        self.pages.clear()
        self.coords=self.active=self.slots=self.stamps=self.page_table=self.roi=self.counts=None

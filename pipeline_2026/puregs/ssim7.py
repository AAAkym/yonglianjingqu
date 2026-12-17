"""Memory-bounded CUDA SSIM. Only used on native float32 RGB training pairs."""
import ctypes as ct
from functools import lru_cache
import hashlib
import os
from pathlib import Path
import subprocess
import torch


@lru_cache(maxsize=4)
def load(device):
    cc='%d%d'%torch.cuda.get_device_capability(device)
    src=Path(__file__).with_suffix('.cu')
    out=Path(os.environ['TORCH_EXTENSIONS_DIR'])/'ssim7'
    out.mkdir(exist_ok=True,parents=True)
    digest=hashlib.sha256(src.read_bytes()+(cc+torch.version.cuda).encode()).hexdigest()
    binary=out/(digest+'.so')
    if not binary.exists():
        tmp=binary.with_suffix('.'+str(os.getpid())+'.tmp.so')
        subprocess.run([str(Path(os.environ['CUDA_HOME'])/'bin/nvcc'),'-arch=sm_'+cc,
                        '-O3','-Xcompiler=-fPIC','--fmad=false','--shared','--cudart=shared',
                        str(src),'-o',str(tmp)],check=True)
        tmp.replace(binary)
    lib=ct.CDLL(str(binary))
    for fn,k in ((lib.score7,4),(lib.grad7,5)):
        fn.argtypes=[ct.c_void_p]*k+[ct.c_int,ct.c_int,ct.c_void_p]
        fn.restype=ct.c_int
    return lib


class SSIM7(torch.autograd.Function):
    @staticmethod
    def forward(ctx,a,b):
        if not (a.shape==b.shape and a.ndim==3 and a.shape[2]==3 and
            a.is_cuda and b.device==a.device and a.dtype==b.dtype==torch.float32 and
            not b.requires_grad and 0<a.numel()<2**29):
            raise ValueError('need an HWC float32 pair and fixed target')
        x=a.contiguous(); y=b.contiguous()
        out=torch.empty_like(x)
        coeff=x.new_empty((5,x.numel())) if ctx.needs_input_grad[0] else None
        with torch.cuda.device(x.device):
            stream=torch.cuda.current_stream().cuda_stream
            error=load(x.device).score7(x.data_ptr(),y.data_ptr(),out.data_ptr(),
                         coeff.data_ptr() if coeff is not None else None,x.shape[1],x.shape[0],stream)
            if error:raise RuntimeError(f'score7 failed {error}')
        ctx.save_for_backward(x,y,coeff)
        return out.mean()

    @staticmethod
    def backward(ctx,grad):
        x,y,coeff=ctx.saved_tensors
        out=torch.empty_like(x)
        with torch.cuda.device(x.device):
            stream=torch.cuda.current_stream().cuda_stream
            error=load(x.device).grad7(x.data_ptr(),y.data_ptr(),coeff.data_ptr(),grad.data_ptr(),out.data_ptr(),
                                        x.shape[1],x.shape[0],stream)
            if error:raise RuntimeError(f'grad7 failed {error}')
        return out,None


def local_ssim(x,y):
    return SSIM7.apply(x,y)

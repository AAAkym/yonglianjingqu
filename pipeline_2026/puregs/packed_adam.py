"""Maintain full precision SelectiveAdam moments with compact per-ray gradients."""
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
    out=Path(os.environ['TORCH_EXTENSIONS_DIR'])/'packed_adam'
    out.mkdir(exist_ok=True,parents=True)
    key=hashlib.sha256(src.read_bytes()+(cc+torch.version.cuda).encode()).hexdigest()
    binary=out/(key+'.so')
    if not binary.is_file():
        tmp=binary.with_suffix('.'+str(os.getpid())+'.tmp.so')
        subprocess.run([str(Path(os.environ['CUDA_HOME'])/'bin/nvcc'),'-arch=sm_'+cc,
                        '-O3','-Xcompiler=-fPIC','--shared','--cudart=shared',str(src),'-o',str(tmp)],check=True)
        tmp.replace(binary)
    lib=ct.CDLL(str(binary))
    fn=lib.packed_step
    fn.argtypes=[ct.c_void_p]*6+[ct.c_int]*3+[ct.c_float]*4+[ct.c_void_p]
    fn.restype=ct.c_int
    lib.mapped_moments.argtypes=[ct.c_void_p,ct.c_void_p,ct.POINTER(ct.c_void_p),ct.POINTER(ct.c_void_p)]
    lib.mapped_moments.restype=ct.c_int
    return lib


def collect(fields,ids):
    """Return leaf tensors. No full-field index_select backward allocations."""
    need_grad=torch.is_grad_enabled()
    with torch.no_grad():
        return {k:torch.cat([g[k].index_select(0,index) for g,index in zip(fields,ids,strict=True)])
                .requires_grad_(need_grad and any(g[k].requires_grad for g in fields)) for k in fields[0]}


@torch.no_grad()
def host_moments(opt):
    """Keep floating-point moments mapped for the lifetime of the optimizer.

    Synchronize the CUDA stream before reading these moments on the host,
    serializing the optimizer, or dropping its last reference.
    """
    group,=opt.param_groups
    param,=group['params']
    state=opt.state[param]
    if not state:state.update(step=torch.tensor(0.,dtype=torch.float32))
    mapped=[]
    for k in ('exp_avg','exp_avg_sq'):
        m=torch.empty_like(param,device='cpu',pin_memory=True)
        if k in state:m.copy_(state[k])
        else:m.zero_()
        mapped.append(m)
    ptr1,ptr2=ct.c_void_p(),ct.c_void_p()
    code=load(param.device).mapped_moments(*(m.data_ptr() for m in mapped),
                                            ct.byref(ptr1),ct.byref(ptr2))
    if code or not ptr1.value or not ptr2.value:raise RuntimeError('CUDA host mapping error '+str(code))
    state['exp_avg'],state['exp_avg_sq']=mapped
    opt.packed_addresses=(ptr1.value,ptr2.value,mapped[0].data_ptr(),mapped[1].data_ptr())
    return 2*param.element_size()*param.numel()


@torch.no_grad()
def update(opt,ids,visibility,grad):
    """The inputs are unique indices returned by torch.where / arange."""
    group=opt.param_groups[0]
    param,=group['params']
    state=opt.state[param]
    if not state:
        state.update(step=torch.tensor(0.,dtype=torch.float32),exp_avg=torch.zeros_like(param),
                     exp_avg_sq=torch.zeros_like(param))
    m=state['exp_avg']
    v=state['exp_avg_sq']
    inputs=(ids,visibility,grad,param)
    if m.is_cuda and v.is_cuda and m.device==v.device==param.device:
        moments=[m.data_ptr(),v.data_ptr()]
    elif not m.is_cuda and not v.is_cuda and m.is_pinned() and v.is_pinned():
        a,b,s,t=opt.packed_addresses
        if (s,t)!=(m.data_ptr(),v.data_ptr()):raise ValueError('rebind replaced host moments')
        moments=[a,b]
    else:raise ValueError('invalid moment devices')
    if not (m.is_contiguous() and v.is_contiguous() and len(opt.param_groups)==1 and ids.ndim==1 and ids.shape==visibility.shape and
            grad.shape==(len(ids),*param.shape[1:]) and param.shape==m.shape==v.shape and
            ids.dtype==torch.int64 and visibility.dtype==torch.bool and
            param.dtype==m.dtype==v.dtype==grad.dtype==torch.float32 and param.is_cuda and
            all(x.is_contiguous() and x.device==param.device for x in inputs) and
            0<param.numel()<2**30 and len(ids)<=len(param)):
        raise ValueError('invalid packed optimizer inputs')
    code=load(param.device).packed_step(*(x.data_ptr() for x in inputs),*moments,len(ids),
        param.numel()//len(param),len(param),group['lr'],*group['betas'],group['eps'],
        torch.cuda.current_stream(param.device).cuda_stream)
    if code:raise RuntimeError('packed Adam CUDA launch error '+str(code))

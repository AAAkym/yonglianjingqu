"""Compare gradients, values and peak allocations on the actual training device."""
import json
import statistics
import os
import sys
import torch
import cv2
from pathlib import Path
from train import ssim
from ssim7 import local_ssim

def one(method,input,target,trials):
    torch.cuda.synchronize()
    before=torch.cuda.memory_allocated()
    torch.cuda.reset_peak_memory_stats()
    events=[]
    x=input.detach().requires_grad_(True)
    for i in range(trials+2):
        x.grad=None
        start,end=torch.cuda.Event(enable_timing=True),torch.cuda.Event(enable_timing=True)
        start.record()
        result=method(x,target)
        result.backward()
        end.record()
        if i>=2:events.append((start,end))
    torch.cuda.synchronize()
    return result.detach(),x.grad,dict(ms=round(statistics.median(a.elapsed_time(b) for a,b in events),4),
           peak_MiB=round((torch.cuda.max_memory_allocated()-before)/1048576,2))

def main(work):
    os.environ.pop('PUREGS_FUSED_SSIM',None)
    torch.manual_seed(893)
    output=[]
    for h,w in [(1,1),(19,13),(89,544),(1080,1920),(1184,2080)]:
        if (h,w)==(1080,1920):
            x=cv2.imread(str(work/'jointclean/val/v0901.png'))
            y=cv2.imread(str(work/'reference/video/v0901.png'))
            assert x.shape==y.shape==(h,w,3)
            x=torch.tensor(x,device='cuda')/255
            y=torch.tensor(y,device='cuda')/255
        elif w==544:
            x=torch.full((h,w,3),.95,device='cuda')
            y=x*.97
        else:
            x=torch.rand(h,w,3,device='cuda')
            y=(x*.76+.29*torch.rand_like(x)).clamp(0.,1.)
        base,grad,before=one(ssim,x,y,7)
        b,f,after=one(local_ssim,x,y,7)
        # The usual float32 implementation loses precision in bright, flat
        # windows. Compare both implementations to double-precision autograd.
        tx=x.double().requires_grad_()
        accurate=ssim(tx,y.double())
        accurate.backward()
        a,g=accurate.detach(),tx.grad
        del accurate,tx
        delta=float(abs(a-b)); absolute=float((f-g).abs().max())
        rel=float((f-g).abs().sum()/g.abs().sum().clamp_min(1.e-9))
        item=dict(width=w,height=h,reference_fp64=float(a),result=float(b),absolute_delta=delta,
                  torch_fp32=float(base),torch_gradient_l1_relative=float((grad-g).abs().sum()/g.abs().sum().clamp_min(1.e-9)),
                  gradient_l1_relative=rel,gradient_max_absolute=absolute,torch=before,fused=after)
        print(json.dumps(item),flush=True)
        output.append(item)
    if any(x['absolute_delta']>1.e-5 or x['gradient_l1_relative']>.003 for x in output):
        raise ArithmeticError('reference tolerance')
    return output

if __name__=='__main__':
    args=map(Path,sys.argv[1:])
    work,out=args
    stats=main(work)
    out.write_text(json.dumps(dict(device=torch.cuda.get_device_name(),data=stats),indent=2)+'\n')

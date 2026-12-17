set -eu
cd /content/puregs
python3 -m venv --without-pip --system-site-packages .venv
.venv/bin/python -m pip install --disable-pip-version-check gsplat==1.5.3 ninja pycolmap plyfile
export PATH=/content/puregs/.venv/bin:$PATH MAX_JOBS=2
export TORCH_CUDA_ARCH_LIST="$(.venv/bin/python -c 'import torch;print("%d.%d"%torch.cuda.get_device_capability())')"
.venv/bin/python -u - <<'PY'
import os
if os.getenv("VR_KERNEL_SHA256"):
    from kernel_cache import automatic
    automatic()
import torch,gsplat,inspect,pycolmap
print(torch.__version__,gsplat.__version__,pycolmap.__version__,inspect.signature(gsplat.rasterization))
print(torch.cuda.get_device_name(),torch.cuda.get_arch_list())
q=torch.tensor([[1.,0.,0.,0.]],device='cuda')
m=torch.tensor([[0.,0.,2.]],device='cuda',requires_grad=True)
r,a,meta=gsplat.rasterization(m,q,torch.full_like(m,.1),q[:,0]*.9,torch.ones_like(m),torch.eye(4,device='cuda')[None],torch.tensor([[[50.,0.,32.],[0.,50.,32.],[0.,0.,1.]]],device='cuda'),64,64,packed=True,absgrad=True,rasterize_mode='antialiased',render_mode='RGB+ED')
r.sum().backward()
print('ED',r[0,32,32,3].item(),'absgrad',meta['means2d'].absgrad.shape,'GPU_OK')
PY

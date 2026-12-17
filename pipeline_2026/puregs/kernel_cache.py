"""Private build cache for the dedicated training runtime only.

Only load an archive with an externally supplied local SHA256, matching
Python/Torch/CUDA/driver/GPU ABI and identical gsplat source. On a miss,
leave gsplat's normal JIT behaviour unchanged.
"""
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import platform
import runpy
import subprocess
import sys
import sysconfig
import zipfile


def sha256(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()


def fingerprint():
    import torch,gsplat
    root=Path(gsplat.__file__).parent
    digest=hashlib.sha256()
    for src in sorted(root.rglob('*')):
        if src.suffix not in ('.cu','.cuh','.cpp','.h','.hpp','.py') or not src.is_file():continue
        digest.update(src.relative_to(root).as_posix().encode()+b'\0')
        digest.update(src.read_bytes())
    driver=subprocess.check_output(['nvidia-smi','--query-gpu=driver_version','--format=csv,noheader'],text=True).strip()
    return dict(abi=sysconfig.get_config_var('SOABI'),machine=platform.machine(),libc=list(platform.libc_ver()),
             torch=str(torch.__version__),cuda=torch.version.cuda,cxxabi=bool(torch._C._GLIBCXX_USE_CXX11_ABI),
             gpu=torch.cuda.get_device_name(),capability=list(torch.cuda.get_device_capability()),driver=driver,
             gsplat=gsplat.__version__,sources_sha256=digest.hexdigest())


def pack(path):
    from gsplat.cuda._backend import _C
    if _C is None:raise RuntimeError('no extension')
    module=Path(_C.__file__)
    if module.name!='gsplat_cuda.so':raise ValueError('expected JIT library')
    info=dict(environment=fingerprint(),library=sha256(module))
    tmp=path.with_suffix('.tmp')
    with zipfile.ZipFile(tmp,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=3) as out:
        out.writestr('build.json',json.dumps(info))
        out.write(module,'gsplat_cuda.so')
    tmp.replace(path)
    print('build',info,flush=True)
    print('sha256',sha256(path),flush=True)


def activate(path,expected):
    if not expected or not path.is_file():return False
    if sha256(path)!=expected:raise ValueError('untrusted CUDA cache archive')
    with zipfile.ZipFile(path) as data:
        info=json.loads(data.read('build.json'))
        if info['environment']!=fingerprint():
            print('CUDA ABI changed, using JIT',flush=True)
            return False
        content=data.read('gsplat_cuda.so')
    if hashlib.sha256(content).hexdigest()!=info['library']:raise ValueError('bad CUDA library digest')
    dest=path.parent/'kernel'/expected/'gsplat_cuda.so'
    dest.parent.mkdir(exist_ok=True,parents=True)
    if not dest.exists() or sha256(dest)!=info['library']:
        tmp=dest.with_suffix('.'+str(os.getpid())+'.tmp')
        tmp.write_bytes(content)
        tmp.replace(dest)
    import gsplat
    spec=importlib.util.spec_from_file_location('gsplat_cuda',dest)
    native=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(native)
    gsplat.csrc=native
    sys.modules['gsplat.csrc']=native
    print('Restored private gsplat kernel',info['library'],flush=True)
    return True


def automatic():
    return activate(Path(os.environ.get('VR_KERNEL_CACHE','gsplat-compiled.zip')),os.environ.get('VR_KERNEL_SHA256',''))


if __name__=='__main__':
    if sys.argv[1]=='pack':pack(Path(sys.argv[2]))
    elif sys.argv[1]=='run':
        automatic()
        sys.argv=sys.argv[2:]
        runpy.run_path(sys.argv[0],run_name='__main__')
    else:raise ValueError('expected pack or run')

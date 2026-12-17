"""One transient lossless native RGB+ED pass for all TSDF slabs."""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import os
from pathlib import Path
import shutil
import struct
import zlib
import numpy as np


class DepthCache:
    def __init__(self,folder,recipe,views,ids):
        key=hashlib.sha256(repr(recipe).encode()).hexdigest()
        self.path=folder/'ed-cache'/key
        self.path.mkdir(parents=True,exist_ok=True)
        self.pool=ThreadPoolExecutor(max_workers=1)
        self.waiting=None
        self.hits=self.stored=0
        # Cache is strictly an accelerator. A low-disk system still processes
        # all rays and frames by re-rendering the uncached subset.
        self.free=max(0,shutil.disk_usage(self.path).free-12*1024**3)
        self.size={i:views[i]['width']*views[i]['height']*11 for i in ids}

    def file(self,i):
        return self.path/f'{i:05d}.raw'

    def read(self,i,h,w):
        path=self.file(i)
        if not path.is_file() or path.stat().st_size!=self.size[i]+4:return
        with path.open('rb') as f:
            raw=f.read(self.size[i])
            if f.read(4)!=struct.pack('<I',zlib.crc32(raw)):return
        self.hits+=1
        z=np.frombuffer(raw,dtype='<f4',count=h*w).reshape(h,w)
        a=np.frombuffer(raw,dtype='<f4',count=h*w,offset=h*w*4).reshape(h,w)
        rgb=np.frombuffer(raw,dtype='u1',offset=h*w*8).reshape(h,w,3)
        return z,a,rgb

    def submit(self,i,*arrays):
        if self.waiting:self.waiting.result()
        if self.free<self.size[i]:return
        self.free-=self.size[i]
        self.waiting=self.pool.submit(self.write,i,arrays)

    def write(self,i,arrays):
        path=self.file(i)
        tmp=path.with_suffix('.tmp')
        try:
            crc=0
            with tmp.open('wb') as f:
                for a,dtype in zip(arrays,('<f4','<f4','u1')):
                    buf=memoryview(np.ascontiguousarray(a,dtype=dtype)).cast('B')
                    crc=zlib.crc32(buf,crc)
                    f.write(buf)
                if f.tell()!=self.size[i]:raise ValueError('invalid depth cache dimensions')
                f.write(struct.pack('<I',crc))
            tmp.replace(path)
            self.stored+=1
        except OSError as e:
            tmp.unlink(missing_ok=True)
            if e.errno!=28:raise
            self.free=0

    def flush(self):
        if self.waiting:self.waiting.result()
        self.waiting=None

    def release(self):
        self.flush()
        self.pool.shutdown()
        # Only remove our own derived cache after the final slab is sealed.
        for i in self.size:self.file(i).unlink(missing_ok=True)
        print('ED cache',self.stored,'stored',self.hits,'reused',flush=True)

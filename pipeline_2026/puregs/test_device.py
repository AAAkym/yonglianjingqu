"""Numerical equivalence between the native CPU and CUDA projective TSDFs."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
import numpy as np
import torch
from fuse import Volume,compile_library
from tsdf_device import DeviceVolume

DT=np.dtype([('index','<i4',3),('sdf','<i2',512),('support','u1',512),('green','u1',512)])


def compare(folder,lib,cell,slab=None,roi=None):
    box=[-6.,-.9,-5.,6.,4.,6.]
    ref=Volume(lib,cell,box,slab)
    gpu=DeviceVolume(cell,box,slab)
    if roi:
        for g in [ref,gpu]:g.restrict_xz(roi,1.4)
    h,w=305,480
    v,u=np.mgrid[:h,:w].astype('f')
    rng=np.random.default_rng(17362)
    rgb=rng.integers(0,256,(h,w,3),dtype='u1')
    depth=4.6+.56*np.sin(u*.015)+.22*np.cos(v*.04)
    depth[:73,82:239]+=1.17
    depth[6:8]=0
    alpha=(.81+.19*rng.random(depth.shape,dtype='f'))
    K=np.array([[303.,0.,w/2],[0.,302.,h/2],[0.,0.,1.]],dtype='f')
    for i in range(7):
        pose=np.array([[1.,0.,0.,.27*i-.8],[0.,0.,-1.,.37],[0.,-1.,0.,5.4],[0.,0.,0.,1.]],'f')
        rays=[np.ascontiguousarray(a) for a in (depth,alpha,rgb)]
        a=ref.integrate(*rays,pose,K,stride=3)
        b=gpu.integrate(*(torch.as_tensor(t,device='cuda') for t in rays),pose,K,stride=3)
        if (a,len(ref))!=(b,len(gpu)):raise AssertionError((a,b,len(ref),len(gpu)))
    result=[]
    for key,g in [('reference',ref),('cuda',gpu)]:
        file=folder/(key+'.blocks')
        n=g.write(file,3)
        rows=np.fromfile(file,dtype=DT)
        if n!=len(rows) or not n:raise ValueError('empty or truncated volume')
        result.append(rows[np.lexsort(rows['index'].T)])
        g.close()
    x,y=result
    for k in ('index','support','green','sdf'):np.testing.assert_array_equal(x[k],y[k],err_msg=k)
    print('identical',cell,len(x),'blocks',int((y['support']>0).sum()),'observations',flush=True)


class TestDevice(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp=TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.root=Path(tmp.name)
        cls.lib=compile_library(cls.root)

    def test_native_voxels(self):compare(self.root,self.lib,.24)
    def test_mask_and_slabs(self):compare(self.root,self.lib,.09,(-2,5),[(-.7,.4),(2.,.6)])
    def test_empty(self):
        vol=DeviceVolume(.12,[-3.,-.5,-3.,3.,3.,3.])
        z=torch.ones((200,128),device='cuda')
        n=vol.integrate(z,z*0,torch.zeros((200,128,3),device='cuda',dtype=torch.uint8),np.eye(4),np.eye(3))
        self.assertEqual(n,0)
        self.assertEqual(vol.write(self.root/'empty.bin',3),0)
        vol.close()


if __name__=='__main__':unittest.main(verbosity=2)

"""Numerical tests for native camera tracking, loss and recovery."""
import tempfile
import unittest
from pathlib import Path
import cv2
import numpy as np
import torch
from depth_fit import DepthTracks,summarize
from quality import curriculum
from street_control import intersect
from street_bundle import epipolar
from stereo import project
from visibility import RayLimits,conflicts
from joint_fit import schedule as combined_schedule


class DepthLossTest(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.source=Path(temp.name)/'depth.npz'
        a=np.array([[.5,.5,1,1,0],[1.5,1.5,4,1,1],[1,1,2.5,.5,0]],dtype='f')
        np.savez(self.source,data=a,bounds=[0,3,3],identity='test')
        self.tracks=DepthTracks(self.source,'test',device='cpu')
        self.ed=torch.tensor([[1.,2.],[3.,4.]],requires_grad=True)
        self.opacity=torch.ones_like(self.ed)

    def test_center_and_half_pixel(self):
        z,pred,_,_=self.tracks.observations(0,self.ed,self.opacity)
        torch.testing.assert_close(z,pred)

    def test_native_window_retains_only_projected_observations(self):
        ed,alpha=self.ed[1:,1:],self.opacity[1:,1:]
        self.assertEqual(self.tracks.loss(0,ed,alpha,window=(1,1,1,1)).item(),0.)
        self.assertEqual(self.tracks.validation(0,ed,alpha,(1,1,1,1)).tolist(),[[4.,4.,1.]])
        with self.assertRaises(ValueError):self.tracks.loss(0,ed,alpha,window=(1,1,2,2))

    def test_validation_is_separate(self):
        obs=self.tracks.validation(0,self.ed,self.opacity)
        self.assertEqual(obs.shape,(1,3))
        self.assertEqual(summarize([obs])['absolute_error_m'],[0,0])

    def test_unsupported_view_has_finite_zero_loss(self):
        loss=self.tracks.loss(1,self.ed,self.opacity)
        loss.backward()
        self.assertEqual(loss.item(),0.)
        self.assertTrue(torch.all(self.ed.grad==0))

    def test_gradient_points_towards_capture(self):
        loss=self.tracks.loss(0,self.ed+.4,self.opacity)
        loss.backward()
        self.assertGreater(self.ed.grad[0,0].item(),0.)
        self.assertTrue(torch.isfinite(self.ed.grad).all())

    def test_incompatible_capture_rejected(self):
        with self.assertRaises(ValueError):DepthTracks(self.source,'other',device='cpu')

    def test_exact_prefix_survives_depth_refinement(self):
        views=[dict(time=i,weight=1,benchmark=i<10) for i in range(1500)]
        views.extend([dict(time=None,weight=4,benchmark=False)]*6)
        before=curriculum(views,20000)
        after=curriculum(views,20000,24000)
        self.assertEqual(before[0][:24000],after[0][:24000])
        self.assertEqual(len(after[0]),30000)
        self.assertEqual(int(after[1][24000:].sum()),1500)
        counts=np.bincount(after[0][24000:],minlength=len(views))
        self.assertGreaterEqual(int(counts.min()),2)


class StreetTest(unittest.TestCase):
    def test_foreground_in_air_rejected_but_background_preserved(self):
        y,x=np.mgrid[-30:30,-40:40]
        wall=np.column_stack((x.ravel()*.2,y.ravel()*.2,np.full(x.size,10.))).astype('f')
        view=dict(center=[0,0,0],w2c=np.eye(4),fx=200,width=320,height=240)
        limits=RayLimits(view,wall)
        xyz=np.array([[0,0,3],[0,0,9.9],[0,0,18],[0,0,-3],[20,0,8]],'f')
        self.assertEqual(conflicts(xyz,[limits]).tolist(),[True,False,False,False,False])

    def test_an_off_axis_large_splat_cannot_mask_an_entire_camera(self):
        y,x=np.mgrid[-30:30,-40:40]
        wall=np.column_stack((x.ravel()*.2,y.ravel()*.2,np.full(x.size,10.))).astype('f')
        view=dict(center=[0,0,0],w2c=np.eye(4),fx=200,width=320,height=240)
        limits=RayLimits(view,wall)
        test=np.array([[3,0,2],[3,0,2],[3,0,12]],'f')
        actual=conflicts(test,[limits],True,np.array([.01,2.,2.]))
        self.assertEqual(actual.tolist(),[False,True,False])

    def test_street_allocation_keeps_the_exact_primary_prefix_and_native_windows(self):
        views=[dict(benchmark=i<10,time=i,weight=1) for i in range(1500)]
        views.extend([dict(benchmark=False,time=None,weight=4) for j in range(6)])
        views.extend([dict(kind='supplement',width=3840,height=2160) for j in range(269)])
        views.extend([dict(kind='street',width=4096,height=2304) for j in range(4)])
        order,windows,refs=combined_schedule(views,True)
        self.assertEqual(len(order),30000)
        np.testing.assert_array_equal(order[:24000],curriculum(views[:1506],20000)[0][:24000])
        self.assertEqual(len(refs),16)
        np.testing.assert_array_equal(np.bincount(order)[1506:1775],np.full(269,4))
        self.assertEqual({w[2:] for w in windows if w},{(1952,1112),(2080,1184)})

    def test_triangulated_reference_returns_metric_point(self):
        K=np.array([[700.,0,512],[0,700,288],[0,0,1.]])
        cams=[(np.eye(3),np.array(c),K,.03) for c in [(0.,0.,0.),(2.,.3,.1),(.2,1.,0.)]]
        p=np.array([[1.1,1.8,17.]])
        uv=[project(camera,p)[0] for camera in cams]
        np.testing.assert_allclose(intersect(cams,[x[0] for x in uv]),p[0],atol=1.e-6)
        np.testing.assert_allclose(epipolar(*cams[:2],*uv[:2]),0,atol=1.e-5)
        self.assertGreater(abs(epipolar(*cams[:2],uv[0],uv[1]+[0,5])[0]),4.)


class RayMetric(unittest.TestCase):
    def test_single_depth_is_sharp_and_two_surfaces_disperse(self):
        from compact_rays import dispersion
        z=torch.tensor([5., 8.])
        mass=torch.ones_like(z)
        self.assertAlmostEqual(float(dispersion(z,1/z,mass)),0.,places=6)
        inv=torch.tensor([.5/3+.5/7,1./8])
        d=dispersion(z,inv,mass)
        self.assertGreater(float(d),.001)
        self.assertAlmostEqual(float(d),float(dispersion(2*z,inv/2,mass)),places=6)
        self.assertEqual(float(dispersion(z,inv,torch.zeros_like(mass))),0.)


@unittest.skipUnless(torch.cuda.is_available(),'gsplat CUDA required')
class GroundProjection(unittest.TestCase):
    def test_native_windows_match_wide_camera_and_support_gradients(self):
        from field import matrices,raster
        from window_raster import candidates,window_rgb
        v=dict(width=512,height=288,fx=175.,w2c=np.eye(4).tolist())
        V,K=matrices([v])
        rng=torch.Generator(device='cuda').manual_seed(1703)
        def rand(*sz):return torch.randn(*sz,device='cuda',generator=rng)
        n=4096
        xyz=rand(n,3)
        xyz[:,2]=xyz[:,2].abs()+.15
        field=dict(means=xyz,quats=rand(n,4),scales=rand(n,3)*.64-3.3,
                   opacities=rand(n),dc=rand(n,3),sh=rand(n,3,3))
        for p in field.values():p.requires_grad_()
        mip=torch.full((n,),.018,device='cuda')
        exposure=rand(6)*.04
        with torch.no_grad():
            x,y,z=xyz.unbind(1)
            m=field['scales'].amax(1).exp()*5.5+.04
            ids=torch.where((x.abs()<v['width']*.52*z/v['fx']+m)&(y.abs()<v['height']*.52*z/v['fx']+m))[0]
            full,ed,a=raster(field,mip,v,V[0],K[0],exposure,True,indices=ids)
        for rect in [(0,0,272,160),(240,128,272,160),(113,51,213,177)]:
            x,y,w,h=rect
            sel=candidates(field,mip,v,V[0],rect)
            rgb,meta,depth,opacity=window_rgb({k:q[sel] for k,q in field.items()},mip[sel],v,V[0],K[0],exposure,rect,True)
            target=full[y:y+h,x:x+w]
            self.assertLess(float((rgb.detach()-target).abs().mean()),2.e-6)
            self.assertLess(float((depth.detach()-ed[y:y+h,x:x+w]).abs().mean()),3.e-6)
            self.assertLess(float((opacity.detach()-a[y:y+h,x:x+w]).abs().mean()),2.e-6)
            (rgb.square().mean()+.03*depth.mean()).backward()
            self.assertGreater(float(meta['means2d'].absgrad.sum()),0.)
            for p in field.values():
                self.assertTrue(torch.isfinite(p.grad).all())
                self.assertGreater(float(p.grad.abs().sum()),0.)
                p.grad=None

class CompactGradientsTest(unittest.TestCase):
    @unittest.skipUnless(torch.cuda.is_available(),'CUDA required')
    def test_mapped_moments_preserve_fp32_selective_adam(self):
        self.compare(True)

    def test_masked_gather_matches_full_precision_selective_adam(self):
        self.compare(False)

    def compare(self,mapped):
        from gsplat.optimizers import SelectiveAdam
        from packed_adam import collect,update,host_moments
        rng=torch.Generator(device='cuda').manual_seed(38)
        def create(p):
            return SelectiveAdam([{'params':[p],'lr':.006}],eps=1.e-15,betas=(.9,.999))
        for shape in [(117,), (275,3), (1120,4), (130,3,3)]:
            p=torch.nn.Parameter(torch.randn(shape,generator=rng,device='cuda'))
            compact=torch.nn.Parameter(p.detach().clone())
            opt0,opt1=create(p),create(compact)
            for i in range(5):
                if mapped and i==1:
                    self.assertEqual(host_moments(opt1),compact.numel()*8)
                ids=torch.randperm(len(p),device='cuda',generator=rng)[:len(p)//2]
                visible=torch.rand(len(ids),device='cuda',generator=rng)>.25
                mask=torch.zeros(len(p),device='cuda',dtype=torch.bool)
                mask[ids[visible]]=True
                other=collect([{'x':compact}],[ids])['x']
                other.square().sum().backward()
                p.index_select(0,ids).square().sum().backward()
                self.assertIsNone(compact.grad)
                update(opt1,ids,visible,other.grad)
                opt0.step(mask)
                opt0.zero_grad(set_to_none=True)
                torch.testing.assert_close(p,compact,rtol=1.e-6,atol=1.e-7)
                torch.cuda.synchronize()
                for k in ('exp_avg','exp_avg_sq'):
                    torch.testing.assert_close(opt0.state[p][k],opt1.state[compact][k].to(p.device),
                                               rtol=1.e-6,atol=1.e-7)

if __name__=='__main__':unittest.main(verbosity=2)

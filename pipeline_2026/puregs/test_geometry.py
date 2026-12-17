"""Small analytic tests. These generate no distributable scenery or measurements."""
import json
from pathlib import Path
import tempfile
import unittest
import numpy as np
from scipy.spatial.transform import Rotation
from fuse import Volume,compile_library
from surface import BLOCK,Heights,mesh_tile,tiles,export_glb
from terrain import Grid,measure_section
from stream import merge,quantize
from register import ransac,umeyama,transform
from deck import smooth_deck
from redensify import select_tiles
from native4k import camera_windows,remap
from ed_cache import DepthCache


class DepthCacheTest(unittest.TestCase):
    def test_native_depth_confidence_and_colours_replay_bit_exactly(self):
        with tempfile.TemporaryDirectory() as folder:
            c=DepthCache(Path(folder),dict(hash='A'),[dict(width=157,height=91)],[0])
            c.free=1<<24
            rng=np.random.default_rng(30)
            z=rng.uniform(2,361,(91,157)).astype('f')
            a=rng.random(z.shape,dtype='f')
            rgb=rng.integers(0,256,(*z.shape,3),dtype='u1')
            c.submit(0,z,a,rgb)
            c.flush()
            for expected,actual in zip((z,a,rgb),c.read(0,91,157)):
                self.assertEqual(expected.tobytes(),actual.tobytes())
            with c.file(0).open('r+b') as f:
                f.seek(81)
                f.write(b'wrong')
            self.assertIsNone(c.read(0,91,157))
            c.release()
            self.assertFalse(c.file(0).exists())


class LocalTerrainTest(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        file=Path(tmp.name)/'grid.npz'
        z,x=np.mgrid[-45:45,-45:45]
        elevation=.52+.1*(x+.5)*.1-.04*(z+.5)*.1
        elevation[::4,::6]+=1.1
        crown=np.where(x<0,7.,np.nan)
        np.savez(file,voxel=.1,low=[-45,-45],terrain=elevation,top=np.fmax(elevation,crown),
                 views=np.full(elevation.shape,6,'u1'),canopy=crown)
        self.grid=Grid(file)

    def test_recover_tangent_with_post_outliers(self):
        fit=self.grid.plane(0,0)
        np.testing.assert_allclose(fit['gradient_xz'],[.1,-.04],atol=.002)
        self.assertAlmostEqual(fit['height'],.52,delta=.003)
        self.assertAlmostEqual(fit['slope_deg'],np.degrees(np.arctan(np.hypot(.1,.04))),delta=.05)

    def test_no_elevation_across_unobserved_gap(self):
        self.grid.y[22:68,22:68]=np.nan
        self.assertIsNone(self.grid.plane(0,0))

    def test_bank_cannot_substitute_for_bridge(self):
        self.grid.y[37:53,37:53]=np.nan
        self.assertIsNone(self.grid.plane(0,0,True))

    def test_reject_wall_or_low_confidence_strips(self):
        self.grid.conf[:]=1
        self.grid.conf[45,:]=8
        self.assertIsNone(self.grid.plane(0,0))

    def test_crown_confidence_excludes_unknown_columns(self):
        self.assertEqual(self.grid.crown_observation(0,0)['fraction'],.5)
        self.grid.valid[:,:45]=False
        self.assertEqual(self.grid.crown_observation(0,0)['fraction'],0.)
        self.grid.valid[:]=False
        self.assertIsNone(self.grid.crown_observation(0,0))


class SupportTest(unittest.TestCase):
    def setUp(self):
        z,x=np.mgrid[-2:2:.1,-2:16:.1]
        self.coords=np.stack([x,z],axis=-1)
        self.y=.25+.073*x+.03*z
        self.views=np.full(x.shape,6,'u1')
        self.span=dict(p1_three=[0,38,0],p2_three=[14,-7,0],width_m=3.8)

    def test_deck_follows_measurement_not_endpoint_height(self):
        a,valid,*_=smooth_deck(self.coords,self.y,self.views,self.span,.1)
        center=valid&(self.coords[:,:,0]>1)&(self.coords[:,:,0]<13)
        self.assertGreater(center.sum(),2500)
        self.assertLess(np.median(abs(a[center]-self.y[center])),.04)

    def test_deck_preserves_real_gap_and_side_rails(self):
        x,z=self.coords.transpose(2,0,1)
        self.views[abs(x-6)<1.15]=0
        _,valid,*_=smooth_deck(self.coords,self.y,self.views,self.span,.1)
        self.assertFalse(valid[abs(x-6)<.54].any())
        self.assertFalse(valid[abs(z)>1.45].any())

    def test_deck_refuses_single_view(self):
        self.assertIsNone(smooth_deck(self.coords,self.y,self.views*0+1,self.span,.1))

    def test_residual_skips_invalid_and_empty_blocks(self):
        score=np.array([[1,4,3,2],[8,7,4,5.]])
        keep=np.array([[True,True,False,False],[False,True,False,False]])
        y,x=select_tiles(score,keep)
        self.assertEqual(list(zip(y,x)),[(1,1)])

    def test_uhd_windows_keep_original_pixel_grid(self):
        w,h=3840,2160
        camera=dict(width=w,height=h)
        windows=camera_windows([camera],[0]*4)
        coverage=np.zeros((h,w),'u1')
        for window in windows:
            x,y,a,b=window
            coverage[y:y+b,x:x+a]+=1
            u,v=remap(w,h,2811.,0.,window)
            self.assertLess(abs(u[314,728]-x-728),.001)
            self.assertLess(abs(v[314,728]-y-314),.001)
        self.assertTrue((coverage>0).all())
        self.assertTrue((coverage>1).any())
        remap.cache_clear()


class MetricTest(unittest.TestCase):
    def test_sim3_robust_weighted_no_mirror(self):
        rng=np.random.default_rng(1707)
        a=rng.normal(size=(80,3))*8
        true=1.303,Rotation.from_rotvec([-.04,.61,.017]).as_matrix(),np.array([63.5,2.5,-26.5])
        b=transform(a,true)
        b[:17]+=[16,3,-8]
        fitted,ok=ransac(a,b,np.linspace(.5,1.,len(a)),.10,250)
        self.assertEqual(int(ok.sum()),63)
        self.assertAlmostEqual(np.linalg.det(fitted[1]),1.,places=7)
        self.assertLess(abs(transform(a[ok],fitted)-b[ok]).max(),1.e-8)

    def test_sim3_reject_line(self):
        a=np.tile(np.arange(15)[:,None],(1,3))
        with self.assertRaises(ValueError):umeyama(a,a,np.ones(len(a)))

    def test_ramp_and_no_synthetic_shadow(self):
        s=measure_section([0,0,0],[14,0,0],lambda x,z:dict(height=.18*x),lambda x,z:None)
        self.assertAlmostEqual(s['slope_deg'],np.degrees(np.arctan(.18)),3)
        self.assertIsNone(s['canopy_ratio'])

    def test_profile_does_not_bridge_gap(self):
        s=measure_section([0,0,0],[10,0,0],lambda x,z:dict(height=.4 if x<3 else 4) if x<3 or x>7 else None,
                          lambda x,z:.25)
        self.assertNotIn('slope_deg',s)
        self.assertAlmostEqual(s['canopy_ratio'],.25)


class TSDFTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp=tempfile.TemporaryDirectory()
        cls.root=Path(cls.tmp.name)
        cls.lib=compile_library(cls.root)

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def plane(self,height=.53,observations=3,alpha=1.,green=False,slope=0,slab=None,mapped=False,resident=0,region=None):
        v=Volume(self.lib,.10,[-3.,height-.6,-2.4,3.,height+.6,2.4],slab=slab,
                 scratch=self.root if mapped else None,resident=resident)
        try:
            if region is not None:v.restrict_xz(*region)
            w,h=160,108
            pose=np.eye(4,dtype='f')
            pose[:3,:3]=[[1,0,0],[0,0,1],[0,-1,0]]
            K=np.array([[93.,0,w/2],[0.,93.,h/2],[0,0,1]],dtype='f')
            a=np.full((h,w),alpha,dtype='f')
            rgb=np.zeros((h,w,3),dtype='u1')
            if green:rgb[:,:,1]=170
            for i in range(observations):
                centre=np.array([.045*i,4.+height,.028*i])
                pose[:3,3]=-pose[:3,:3]@centre
                depth=(centre[1]-height-slope*centre[0])/(1+slope*(np.arange(w)+.5-w/2)/K[0,0])
                v.integrate(np.tile(depth,(h,1)),a,rgb,pose,K,stride=3)
            p=self.root/'slab'
            count=v.write(p,count=3)
            blocks=np.fromfile(p,dtype=BLOCK)
            self.assertEqual(count,len(blocks))
            return blocks
        finally:
            v.close()

    def test_single_observation_rejected(self):
        self.assertEqual(len(self.plane(observations=1)),0)

    def test_file_backed_grid_is_bit_identical(self):
        a=self.plane(slope=.14,green=True)
        b=self.plane(slope=.14,green=True,mapped=True)
        self.assertEqual(a.tobytes(),b.tobytes())

    def test_ram_and_disk_blocks_preserve_order_and_measurements(self):
        a=self.plane(slope=.11,green=True)
        self.assertGreater(len(a),7)
        b=self.plane(slope=.11,green=True,mapped=True,resident=7*6160)
        self.assertEqual(a.tobytes(),b.tobytes())

    def test_local_survey_preserves_original_tsdf_blocks(self):
        a=self.plane(slope=.07,green=True)
        b=self.plane(slope=.07,green=True,region=([[-.4,.3]],.87))
        self.assertTrue(0<len(b)<len(a))
        full={tuple(row['index']):row.tobytes() for row in a}
        for row in b:self.assertEqual(full[tuple(row['index'])],row.tobytes())

    def test_disjoint_memory_partitions_are_bit_identical(self):
        a=self.plane(slope=.08)
        b=np.concatenate([self.plane(slope=.08,slab=s) for s in ((-100,0),(0,100))])
        key=lambda slab:{tuple(row['index']):row.tobytes() for row in slab}
        self.assertEqual(len(a),len(b))
        self.assertEqual(key(a),key(b))

    def test_low_alpha_rejected(self):
        self.assertEqual(len(self.plane(alpha=.65)),0)

    def test_unsupported_corners_cannot_form_triangles(self):
        field=np.full((4,4,4),-32768,dtype='<i2')
        field[:,1:,:]=90
        self.assertIsNone(mesh_tile(field,np.zeros(3),.1))

    def test_metric_elevation_and_orientation(self):
        blocks=self.plane()
        grid=Heights(blocks,.1)
        positions=[]
        for start,sdf,obs,green in tiles(blocks):
            grid.add(start,sdf,obs,green)
            surf=mesh_tile(sdf,start,.1)
            if surf:positions.append(surf[0])
        v=np.concatenate(positions)
        self.assertGreater(len(v),1000)
        self.assertLess(abs(v[:,1]-.53).max(),.00001)
        self.assertAlmostEqual(float(np.nanmedian(grid.terrain)),.53,places=3)
        self.assertGreater(np.isfinite(grid.top).sum(),1000)
        self.assertEqual(np.isfinite(grid.canopy).sum(),0)

    def test_tilted_plane_not_ray_range(self):
        blocks=self.plane(slope=.13)
        vertices=[]
        for start,sdf,_,_ in tiles(blocks):
            surf=mesh_tile(sdf,start,.1)
            if surf:vertices.append(surf[0])
        v=np.concatenate(vertices)
        self.assertLess(abs(v[:,1]-.53-.13*v[:,0]).max(),.009)

    def test_green_roof_layer_is_not_walkable(self):
        b=self.plane(height=6.4,green=True)
        grid=Heights(b,.1)
        for tile in tiles(b):grid.add(*tile)
        self.assertFalse(np.isfinite(grid.terrain).any())
        self.assertAlmostEqual(float(np.nanmedian(grid.canopy)),6.4,places=2)

    def test_glb_contract(self):
        file=self.root/'unit.glb'
        export_glb(file,np.array([[0,.2,0],[1,.2,0],[0,.2,1]]),np.array([[0,1,2]]))
        parts=file.read_bytes()
        n=int.from_bytes(parts[12:16],'little')
        spec=json.loads(parts[20:20+n])
        self.assertEqual(spec['nodes'][0]['extras'],dict(visible=False,source='gsplat RGB+ED'))
        self.assertEqual(len(parts),int.from_bytes(parts[8:12],'little'))


class SurveyProfiles(unittest.TestCase):
    def test_grade_includes_only_connected_longitudinal_stations(self):
        from road_survey import profile_fit
        s=np.arange(9)*.6
        slope=profile_fit(s,1+.05*s)
        self.assertAlmostEqual(slope['slope_deg'],np.degrees(np.arctan(.05)),places=3)
        self.assertAlmostEqual(slope['signed_grade_pct'],5.)
        self.assertEqual(slope['method'],'TSDF longitudinal')
        self.assertEqual(slope['offset_m'],0.)

    def test_approach_does_not_replace_a_missing_bridge_or_grade_at_node(self):
        from road_survey import profile_fit
        s=np.arange(15)*.6
        h=np.where(s>=2.4,.04*s,np.nan)
        self.assertIsNone(profile_fit(s,h))
        self.assertIsNone(profile_fit(s,h,True,True))
        result=profile_fit(s,h,False,True)
        self.assertEqual(result['method'],'TSDF approach')
        self.assertAlmostEqual(result['offset_m'],2.4)

    def test_water_gap_and_vertical_obstacle_rejected(self):
        from road_survey import profile_fit
        s=np.arange(10)*.6
        h=np.zeros_like(s)
        h[3:5]=np.nan
        self.assertIsNone(profile_fit(s,h,False,True))
        self.assertIsNone(profile_fit(s,np.where(s<2,0.,.52)))
        self.assertIsNone(profile_fit(s,np.full_like(s,np.nan)))

    def test_no_cross_epoch_grade_fabricated_across_disjoint_depths(self):
        from road_survey import enrich
        def data(heights):
            node=lambda x:dict(three=[x,0.,0.],kind='path',observation=None,
                 grade_observation=None,canopy_observation=None,canopy_ratio=None)
            edge={'from':'a','to':'b','slope_deg':.2,'observation':dict(
                  heights_m=heights,canopy_ratio=None,ground_support=.4,shade_support=0.)}
            return dict(nav_graph=dict(nodes={'a':node(0.),'b':node(2.)},edges=[edge]),
                        survey={'field_sha256':'A'})
        scene=data([0.,None,None])
        other=data([None,None,1.])
        enrich(scene,True,True,other,dict(field_sha256='B'))
        self.assertEqual(scene['survey']['slope_nodes'],0)
        self.assertEqual(scene['survey']['slope_edges'],0)
        self.assertEqual(scene['nav_graph']['edges'][0]['observation']['heights_m'],[0.,None,None])
        with self.assertRaises(ValueError):enrich(scene,True,True,other,dict(field_sha256='A'))


class StereoChecks(unittest.TestCase):
    def test_featureless_and_ambiguous_patches_rejected(self):
        from ground_evidence import peak,zncc
        a=np.ones((48,48),dtype='f')*175
        ok=np.ones(a.shape,dtype=bool)
        self.assertTrue(np.all(zncc(a,ok,a,ok)==-1))
        h=np.linspace(-.5,1.5,21)
        cost=np.zeros((21,3))
        cost[5]=.95
        cost[17,0]=.93
        cost[5,2]=.58
        actual,_=peak(cost,h)
        self.assertTrue(np.isnan(actual[0]) and np.isnan(actual[2]))
        self.assertAlmostEqual(actual[1],0.)

    def test_consensus_requires_independent_camera_sets(self):
        from ground_evidence import agreement
        levels=np.array([[1.,1.,np.nan],[1.08,3.,.6],[3.,2.,np.nan]])
        h,n,_=agreement(levels,np.ones_like(levels)*.9)
        self.assertAlmostEqual(h[0],1.04)
        self.assertEqual(n[0],2)
        self.assertTrue(np.isnan(h[1:]).all())

    def test_registered_camera_indices_not_reused(self):
        from ground_evidence import select
        views=[]
        for x in np.arange(-20,21,.875):
            t=np.eye(4)
            t[:3,:3]=[[1,0,0],[0,0,1],[0,-1,0]]
            t[:3,3]=-t[:3,:3]@[x,65,0]
            views.append(dict(center=[x,65,0],w2c=t.tolist(),fx=2733,
                              height=2160,width=3840,radial=0.))
        groups=select(views,[0,0,0])
        self.assertGreaterEqual(len(groups),2)
        self.assertEqual(len(np.unique(groups)),4*len(groups))

    def test_plane_recovers_measured_rise_and_rejects_unseen_centre(self):
        from ground_audit import fit_patch
        x,z=np.mgrid[-1.4:1.41:.18,-1.4:1.41:.18].reshape(2,-1)
        y=.65+.062*x-.021*z
        y[::11]+=.6
        xyz=np.column_stack((x,y,z))
        fit=fit_patch(xyz,[0.,0.])
        self.assertAlmostEqual(fit['height_m'],.65,delta=.01)
        self.assertAlmostEqual(fit['gradient_xz'][0],.062,delta=.002)
        self.assertIsNone(fit_patch(xyz,[0.,2.7],True))



class CoverageReportTest(unittest.TestCase):
    def sample(self):
        return dict(nav_graph=dict(nodes=dict(
            a=dict(kind='path',label='南岸',three=[1.,2.,3.],slope_deg=0.,canopy_ratio=0.,
                   grade_observation=dict(slope_deg=0.,method='TSDF local plane'),
                   canopy_observation=dict(fraction=0.)),
            b=dict(kind='door',label='入口',three=[1.,2.,7.],approach_grade=dict(slope_deg=8.)),
            c=dict(kind='indoor',label='室内',three=[1.,2.,8.])),
            edges=[{'from':'a','to':'b'},{'from':'b','to':'a'},{'from':'b','to':'c'}]),pois=[],
            survey=dict(field_sha256='a'*64,slope_and_canopy_nodes=1,slope_nodes=1,canopy_nodes=1))

    def test_missing_distinct_from_zero_and_approach(self):
        from coverage_report import inventory
        data=inventory(self.sample())
        self.assertEqual(data['links'],[('a','b',False)])
        self.assertEqual(data['complete'],1)
        self.assertEqual(data['indoor'],1)
        self.assertEqual(data['rows'][0]['rank'],1)
        self.assertEqual(data['rows'][0]['approach'],8.)
        self.assertIsNone(data['rows'][0]['slope'])
        self.assertEqual(data['rows'][1]['slope'],0.)
        self.assertEqual(data['rows'][1]['canopy'],0.)

    def test_refuses_prior_and_wrong_total(self):
        from coverage_report import inventory
        for patch in [dict(slope_deg=3.),dict(canopy_ratio=.7),dict(slope_deg=float('nan'))]:
            site=self.sample()
            site['nav_graph']['nodes']['b'].update(patch)
            with self.assertRaises(ValueError):inventory(site)
        site=self.sample()
        site['survey']['slope_and_canopy_nodes']=2
        with self.assertRaises(ValueError):inventory(site)

    def test_escaped_local_document(self):
        from coverage_report import write
        site=self.sample()
        site['nav_graph']['nodes']['b']['label']='=2+2</script>'
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            write(site,root)
            self.assertNotIn('=2+2</script>',(root/'index.html').read_text())
            self.assertIn("'=2+2",(root/'缺测点位.csv').read_text(encoding='utf-8-sig'))


class CompressionTest(unittest.TestCase):
    def test_centroid_and_second_moment(self):
        pos=np.array([[.2,.5,.5],[.6,.5,.5]],dtype='f')
        data=(pos,np.full((2,3),.1,dtype='f'),np.tile([1.,0,0,0],(2,1)),np.array([.3,.3]),
              np.full((2,3),.65),np.zeros((2,3,3)))
        merged=merge(data,1.)
        self.assertEqual(len(merged[0]),1)
        self.assertAlmostEqual(float(merged[0][0,0]),.4,6)
        self.assertAlmostEqual(float(np.max(merged[1])**2),.05,5)
        records=quantize(data)
        self.assertEqual(records.nbytes,96)
        np.testing.assert_array_equal(records.view('f')[:,:3],pos)
        self.assertTrue(np.isfinite(records.view('f2')[:,14:18]).all())


if __name__=='__main__':unittest.main(verbosity=2)

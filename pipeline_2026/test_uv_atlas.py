"""Small geometry/filter regression tests runnable in Blender's NumPy environment."""
import math
import unittest
import numpy as np

from uv_atlas import aligned_chart, nearest_valid, shelf_pack, smooth_padded


class AtlasChecks(unittest.TestCase):
    def test_nearest_sources(self):
        for dims in [(1,3),(9,3),(7,8),(20,20),(32,32),(50,128)]:
            for n in [1,3,9,33,700]:
                rng = np.random.default_rng(n)
                valid = np.zeros(dims,bool)
                valid.ravel()[rng.integers(valid.size,size=n)] = True
                sites = np.column_stack(np.where(valid))
                points = np.indices(dims).reshape(2,-1).T
                ids = nearest_valid(valid).ravel()
                self.assertTrue(valid.ravel()[ids].all())
                coords = np.column_stack(np.unravel_index(ids,dims))
                actual = ((coords-points)**2).sum(1)
                expected = np.min(((sites[:,None,:]-points)**2).sum(2),axis=0)
                np.testing.assert_array_equal(actual,expected)

    def test_diagonal_chart(self):
        for angle in (0,.2,math.pi/4,1.32,-.8):
            c,s = math.cos(angle),math.sin(angle)
            _,w,h,base,area = aligned_chart([(1, [(c*x-s*y,c*y+s*x) for x,y in [(0,0),(22,0),(22,.1),(0,.1)]])])
            self.assertAlmostEqual(w,22.)
            self.assertAlmostEqual(h,.1)
            self.assertLessEqual(area,base+1e-7)

    def test_coverage_and_padding(self):
        islands = [(i,[],float(i+1),1.1) for i in range(43)]
        coords, density = shelf_pack(islands, 256, 2)
        self.assertGreater(density,0)
        used = np.zeros((256,256),bool)
        for x,y,w,h in coords:
            tile = used[y-2:y+h+2,x-2:x+w+2]
            self.assertEqual(tile.shape,(h+4,w+4))
            self.assertFalse(tile.any())
            tile[:] = True
        with self.assertRaises(ValueError):
            shelf_pack(islands, 11, 2)

    def test_zero_is_not_a_hole(self):
        v = np.zeros((15,20),bool)
        v[7,4] = v[7,15] = True
        values = np.zeros((15,20,1),np.float32)
        values[7,4,0] = 1
        out = smooth_padded(values, nearest_valid(v), .7)
        self.assertGreater(out[0,0,0],.999)
        self.assertLess(out[-1,-1,0],.001)


if __name__ == "__main__":
    unittest.main()

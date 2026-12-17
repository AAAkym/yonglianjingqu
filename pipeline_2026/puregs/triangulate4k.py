"""Recover all supported tracks after bounded global camera adjustment."""
import argparse
import os
from pathlib import Path
import pycolmap as c


def triangulate(work,threads):
    rec=c.Reconstruction(work/'models/0')
    dst=work/'models/tri'
    if dst.exists():raise FileExistsError(dst)
    tmp=work/'models'/('tri-'+str(os.getpid()))
    tmp.mkdir(parents=True,exist_ok=False)
    print('before',rec.summary(),flush=True)
    options=c.IncrementalPipelineOptions(num_threads=threads,random_seed=1217,ba_use_gpu=False,
        ba_global_max_refinements=0,ba_global_max_num_iterations=16,
        ba_refine_focal_length=False,ba_refine_principal_point=False,ba_refine_extra_params=False)
    options.triangulation.ignore_two_view_tracks=True
    options.triangulation.min_angle=1.38
    options.triangulation.create_max_angle_error=.6
    options.triangulation.continue_max_angle_error=.6
    options.triangulation.complete_max_reproj_error=4.
    assert options.check()
    model=c.triangulate_points(rec,work/'december.db',work/'images',tmp,clear_points=True,
                               options=options,refine_intrinsics=False)
    print('after',model.summary(),flush=True)
    if model.num_points3D()<30000:raise ValueError('failed to add tracks')
    if not (tmp/'points3D.bin').exists():model.write(tmp)
    tmp.rename(dst)


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('work',type=Path)
    ap.add_argument('--threads',type=int,default=4)
    triangulate(**vars(ap.parse_args()))

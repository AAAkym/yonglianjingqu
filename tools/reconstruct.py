r"""Test sparse multi-view geometry on multiple passes. No georeferencing or invented scale.
python tools/reconstruct.py --video "path\to\flight.mp4"
.research-venv\Scripts\python.exe tools/reconstruct.py
"""
from pathlib import Path
from argparse import ArgumentParser
import json,sys,os,hashlib
ROOT=Path(__file__).resolve().parents[1]
parser=ArgumentParser()
parser.add_argument('--video',type=Path)
parser.add_argument('--area',choices=['workshop','wheel','island'],default='workshop')
args=parser.parse_args()
if args.video:args.video=args.video.resolve()
times={'workshop':[(82,103),(182,203),(279,294)],'wheel':[(32,47),(140,156),(219,235),(302,315)],'island':[(56,71),(133,146),(295,315)]}
temp=ROOT/'.research-venv'/'sfm'/args.area
dest=ROOT/'evidence'/'sfm'/args.area
temp.mkdir(exist_ok=True,parents=True)
dest.mkdir(exist_ok=True,parents=True)
os.chdir(temp)
src=Path('images');src.mkdir(exist_ok=True)
out=Path('models');out.mkdir(exist_ok=True)
if args.video:
 import cv2
 movie=cv2.VideoCapture(str(args.video))
 assert movie.isOpened()
 fps=movie.get(cv2.CAP_PROP_FPS)
 for start,last in times[args.area]:
  movie.set(cv2.CAP_PROP_POS_FRAMES,round(start*fps))
  for i in range(round(start*fps),round(last*fps)+1):
   if not movie.grab():break
   if i%round(fps):continue
   ok,im=movie.retrieve()
   assert ok
   if not cv2.imwrite(str(src/f's{round(i/fps):03d}.png'),im):raise ValueError(i)
 movie.release()
 print('Decoded',len(list(src.glob('*.png'))))
 sys.exit(0)
import pycolmap as c
import numpy as np
assert len(list(src.glob('*.png')))>8
db='tracks.db'
if not Path(db).exists():
 ef=c.FeatureExtractionOptions();ef.num_threads=3;ef.sift.max_num_features=2400
 c.extract_features(db,str(src),camera_mode=c.CameraMode.SINGLE,camera_model='SIMPLE_RADIAL',extraction_options=ef,device=c.Device.cpu)
 mf=c.FeatureMatchingOptions();mf.num_threads=4
 c.match_exhaustive(db,matching_options=mf,device=c.Device.cpu)
opts=c.IncrementalPipelineOptions()
opts.num_threads=3;opts.random_seed=29;opts.mapper.random_seed=29
opts.max_num_models=6;opts.min_model_size=7
opts.max_runtime_seconds=360
parts=c.incremental_mapping(db,str(src),str(out),options=opts)
report={'area':args.area,'video_seconds_inclusive':times[args.area],'pycolmap':c.__version__,'trial_images':len(list(src.glob('*.png'))),'camera_model':'SIMPLE_RADIAL (single, uncalibrated)','max_features':2400,'random_seed':29,'models':[]}
for k,m in parts.items():
 m.update_point_3d_errors()
 pts=m.points3D
 ims=[m.images[j] for j in m.reg_image_ids()]
 info={p.name.split('.')[0]:[p.projection_center().tolist(),p.cam_from_world().matrix().tolist()] for p in ims}
 rec={'id':k,'registered':m.num_reg_images(),'points':m.num_points3D(),'mean_error_px':m.compute_mean_reprojection_error(),'track_length_mean':m.compute_mean_track_length(),'cameras':[cam.params.tolist() for cam in m.cameras.values()],'frames':sorted(info.keys())}
 report['models'].append(rec)
 (dest/f'poses-{k}.json').write_text(json.dumps(info,indent=2),'utf8')
 with (dest/f'points-{k}.ply').open('w',encoding='ascii') as f:
  f.write(f'ply\nformat ascii 1.0\ncomment Arbitrary scale. Source flight video. No GCPs.\nelement vertex {m.num_points3D()}\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nend_header\n')
  for j,p in pts.items():f.write(' '.join([f'{v:.6f}' for v in p.xyz]+[str(int(v)) for v in p.color])+'\n')
 print(rec,flush=True)
(dest/'result.json').write_text(json.dumps(report,indent=2),'utf8')

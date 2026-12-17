"""Prepare the native LK seed from calibrated PnP while COLMAP refines tracks."""
import json
import argparse
from pathlib import Path
import numpy as np
import pycolmap as c

from register import align,park_frame,transform


def prepare(work,reference):
    records=json.loads((work/'joint/ties.json').read_text())['video']
    meta=json.loads((work/'capture.json').read_text())
    times=np.array([d['sec'] for d in records])
    weights=np.clip([d['inliers']/1200 for d in records],.1,1.)
    p=np.stack([d['center'] for d in records])
    sim,report=align(p,times,weights,meta['telemetry'])
    Q,b=park_frame()
    s,R,t=sim
    scene=(s,Q@R,Q@t+b)
    rec=c.Reconstruction(work/'joint/initial')
    source=c.Reconstruction(reference/'models/0')
    out=work/'enhance'
    out.mkdir(exist_ok=True)
    if not (out/'images').exists(): (out/'images').symlink_to(work/'images')
    views=[]
    for d in records:
        im=rec.find_image_with_name(d['name'])
        center=transform(im.projection_center(),scene)
        M=im.cam_from_world().rotation.matrix()@scene[1].T
        v=np.eye(4)
        v[:3,:3]=M
        v[:3,3]=-M@center
        views.append(dict(name=d['name'],time=d['sec'],center=center.tolist(),w2c=v.tolist(),
                          width=1920,height=1080,fx=im.camera.params[0],radial=im.camera.params[3]))
    points=np.array([p.xyz for p in source.points3D.values() if p.error<2.5])
    xyz=transform(points,scene)
    (out/'views.json').write_text(json.dumps(views))
    np.savez_compressed(out/'seed.npz',xyz=xyz.astype('f'))
    print(len(views),len(xyz),report)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('work',type=Path)
    parser.add_argument('--reference',type=Path,default=Path('/mnt/work/AI/AI-Workspace/yonglianjingqu/.runtime/alignment'))
    a=parser.parse_args()
    prepare(a.work.resolve(),a.reference)

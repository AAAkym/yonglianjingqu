"""Register the full native capture to the same-flight wide-baseline survey.

The 1 Hz keyframes provide 2D-3D tie points only. They are never extra
training exposures. New views are localized by actual SIFT matches, not pose
interpolation. A separate database preserves any ongoing incremental solve.
"""
import argparse
import json
from pathlib import Path
import sqlite3

import numpy as np
import pycolmap as c

from register import CONTROL, read_control, align, umeyama, resection, transform

OFFSET = 2000
MAXID = 2147483647
HERE = Path(__file__).resolve().parent


def add_anchors(work,reference,raw,threads):
    joint=work/'joint'
    joint.mkdir(exist_ok=True)
    for f in ['capture.json','images','flight.mp4']:
        if not (joint/f).exists(): (joint/f).symlink_to(work/f)
    ctrl=work/'images/ctrl'
    if not ctrl.exists(): ctrl.symlink_to(raw/'evidence/flight/frames')
    path=joint/'colmap.db'
    if not path.exists():
        with sqlite3.connect(f'file:{work/"colmap.db"}?mode=ro',uri=True) as db, sqlite3.connect(path) as target:
            db.backup(target)
    with sqlite3.connect(path,uri=True) as dest:
        dest.execute("attach database ? as ref",(f'file:{reference/"match.db"}?mode=ro',))
        if not dest.execute('select count(*) from images where image_id>?',(OFFSET,)).fetchone()[0]:
            dest.executescript(f"""
            BEGIN;
            INSERT INTO frames SELECT frame_id+{OFFSET},rig_id FROM ref.frames;
            INSERT INTO frame_data SELECT frame_id+{OFFSET},data_id+{OFFSET},sensor_id,sensor_type FROM ref.frame_data;
            INSERT INTO images SELECT image_id+{OFFSET},'ctrl/'||name,camera_id FROM ref.images;
            INSERT INTO keypoints SELECT image_id+{OFFSET},rows,cols,data FROM ref.keypoints;
            INSERT INTO descriptors SELECT image_id+{OFFSET},type,rows,cols,data FROM ref.descriptors;
            INSERT INTO matches SELECT pair_id+{OFFSET*(MAXID+1)},rows,cols,data FROM ref.matches;
            INSERT INTO two_view_geometries SELECT pair_id+{OFFSET*(MAXID+1)},rows,cols,data,config,F,E,H,qvec,tvec,camera1,camera2 FROM ref.two_view_geometries;
            COMMIT;
            """)
    meta=json.loads((work/'capture.json').read_text())
    times=read_control()[0]
    names=[f'ctrl/{int(sec):03d}.jpg' for sec in sorted(map(int,json.loads((CONTROL/'cameras.json').read_text())['cameras']))]
    pairs=joint/'links.txt'
    lines=[f"{d['name']} {names[j]}\n" for d in meta['frames'] for j in np.argsort(abs(times-d['sec']))[:4]]
    controls=json.loads((CONTROL/'hd_controls.json').read_text())
    for d,control in zip(meta['hd'],controls):
        ids={int(obs[0]) for k in control['controls'] for obs in k.get('video',[])}
        for s in sorted(ids):
            if f'ctrl/{s:03d}.jpg' in names: lines.append(f"{d['name']} ctrl/{s:03d}.jpg\n")
    pairs.write_text(''.join(lines))
    print('Survey links',len(lines),flush=True)
    c.match_image_pairs(path,matching_options=c.FeatureMatchingOptions(num_threads=threads),
        pairing_options=c.ImportedPairingOptions(block_size=72,match_list_path=pairs),device=c.Device.cpu)


def track_map(old):
    lookup={}
    for im in old.images.values():
        if not im.has_pose: continue
        table=np.full((im.num_points2D(),3),np.nan)
        for index in im.get_observation_point2D_idxs():
            p=old.point3D(im.point2D(index).point3D_id)
            if p.error<2.5: table[index]=p.xyz
        lookup[im.image_id+OFFSET]=table
    return lookup


def locate(db, links, cam, iid):
    data=db.execute('SELECT rows,cols,data FROM keypoints WHERE image_id=?',(iid,)).fetchone()
    uv=np.frombuffer(data[2],np.float32).reshape(data[:2])[:,:2].astype('d')
    votes=[]
    rows=db.execute('SELECT pair_id, data FROM two_view_geometries WHERE pair_id>? AND pair_id<? AND rows>12',
                    (iid*MAXID+OFFSET,(iid+1)*MAXID))
    for pair,blob in rows:
        ctrl=pair%MAXID
        if ctrl not in links: continue
        a,b=np.frombuffer(blob,np.uint32).reshape(-1,2).T
        votes.append(np.column_stack([a,links[ctrl][b]]))
    if not votes: return None
    votes=np.concatenate(votes)
    votes=votes[np.isfinite(votes).all(1)]
    if len(votes)<18: return None
    ids=np.unique(votes[:,0],return_index=True)[1]
    xy=uv[votes[ids,0].astype(int)]
    obs=votes[ids,1:].copy()
    if len(obs)<18: return None
    result=c.estimate_and_refine_absolute_pose(xy,obs,cam,
        c.AbsolutePoseEstimationOptions(ransac={'max_error':3.0,'confidence':.9999,'random_seed':7210,'min_num_trials':40}),
        c.AbsolutePoseRefinementOptions(loss_function_scale=1.))
    if not result or result['num_inliers']<18: return None
    return result['cam_from_world'],result['num_inliers'],len(obs),uv


def localize(work,reference):
    joint=work/'joint'
    db=sqlite3.connect(f'file:{joint/"colmap.db"}?mode=ro',uri=True)
    meta=json.loads((work/'capture.json').read_text())
    rec=c.Reconstruction(reference/'models/0')
    model=c.Reconstruction()
    cam=rec.camera(1)
    model.add_camera_with_trivial_rig(cam)
    links=track_map(rec)
    records=[]
    for idx,d in enumerate(meta['frames']):
        iid=db.execute('SELECT image_id FROM images WHERE name=?',(d['name'],)).fetchone()[0]
        localized=locate(db,links,cam,iid)
        if not localized: continue
        pose,inliers,total,kps=localized
        model.add_image_with_trivial_frame(c.Image(name=d['name'],keypoints=kps,camera_id=1,image_id=iid),pose)
        records.append(dict(name=d['name'],center=pose.inverse().translation.tolist(),sec=d['sec'],
                            inliers=inliers,tie_points=total))
        if idx%120==0: print('PnP',idx,len(records),records[-1],flush=True)
    centres=np.stack([d['center'] for d in records])
    times=np.array([d['sec'] for d in records])
    weights=np.clip([d['inliers']/1200 for d in records],.1,1.)
    sim,report=align(centres,times,weights,meta['telemetry'])
    print('Metric alignment',report,flush=True)
    if len(records)<1200: raise RuntimeError('insufficient flight ties')
    survey=json.loads((CONTROL/'cameras.json').read_text())['cameras']
    source=np.array([d['enu'] for d in survey.values()])
    result=np.array([transform(rec.find_image_with_name(f'{int(s):03d}.jpg').projection_center(),sim) for s in survey])
    adj=umeyama(source,result,np.ones(len(source)))
    photo=[]
    controls=json.loads((CONTROL/'hd_controls.json').read_text())
    for j,(d,initial,control) in enumerate(zip(meta['hd'],read_control()[3],controls)):
        C,M,f,report_photo=resection(control,initial,adj)
        iid,cid=db.execute('SELECT image_id,camera_id FROM images WHERE name=?',(d['name'],)).fetchone()
        kps=db.execute('SELECT rows,cols,data FROM keypoints WHERE image_id=?',(iid,)).fetchone()
        uv=np.frombuffer(kps[2],np.float32).reshape(kps[:2])[:,:2].astype('d')
        hd_c=c.Camera(model='SIMPLE_RADIAL',width=2000,height=1500,params=[f,1000,750,0.],camera_id=cid)
        model.add_camera_with_trivial_rig(hd_c)
        scale,R,t=sim
        M=M@R
        center=R.T@(C-t)/scale
        pose=c.Rigid3d(c.Rotation3d(M),-M@center)
        model.add_image_with_trivial_frame(c.Image(name=d['name'],keypoints=uv,camera_id=cid,image_id=iid),pose)
        photo.append(dict(**report_photo,name=d['name']))
    print('Pose model',model.summary(),flush=True)
    initial=joint/'initial'
    initial.mkdir(exist_ok=True)
    model.write(initial)
    (joint/'ties.json').write_text(json.dumps(dict(telemetry=report,video=records,hd=photo),indent=1))


def triangulate(work,threads):
    joint=work/'joint'
    rec=c.Reconstruction(joint/'initial')
    out=joint/'models/0'
    out.mkdir(parents=True,exist_ok=True)
    # Wide-baseline PnP constrains the global gauge. Triangulate the high-density
    # video/HD loop graph and refine points at fixed calibrated camera intrinsics.
    opt=c.IncrementalPipelineOptions(num_threads=threads,random_seed=7210,ba_refine_focal_length=False,
        ba_refine_extra_params=False, ba_global_max_num_iterations=16,ba_global_max_refinements=2,
        ba_global_function_tolerance=1e-5, mapper={'filter_max_reproj_error':3.2},
        min_focal_length_ratio=.5,max_focal_length_ratio=2.15)
    combo=c.triangulate_points(rec,work/'colmap.db',joint/'images',out,options=opt)
    print('triangulated',combo.summary(),flush=True)
    combo.write(out)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('work',type=Path)
    parser.add_argument('stages',nargs='+',choices=['match','pose','triangulate'])
    parser.add_argument('--raw',type=Path,default=Path('/mnt/work/AI/AI-Workspace/yonglianjingqu'))
    parser.add_argument('--threads',type=int,default=6)
    a=parser.parse_args()
    reference=a.raw/'.runtime/alignment'
    if 'match' in a.stages: add_anchors(a.work.resolve(),reference,a.raw,a.threads)
    if 'pose' in a.stages: localize(a.work.resolve(),reference)
    if 'triangulate' in a.stages: triangulate(a.work.resolve(),a.threads)

"""RANSAC Sim(3), robust telemetry time/scale fit, HD resection and training cameras.

COLMAP/OpenCV cameras look down +Z with +Y down. World is Three +Y up.
Video telemetry has a 0.0001 degree horizontal quantization interval. Inspect
altitude and distance-to-home residuals separately from horizontal GPS errors.
"""
import argparse
import json
import math
import sqlite3
from pathlib import Path

import numpy as np
import pycolmap as c
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

from sfm import CONTROL, priors, read_control


def umeyama(p, q, weights):
    if len(p) < 3 or not np.all(np.isfinite(weights)) or weights.sum() <= 0:
        raise ValueError('insufficient independent observations')
    w = weights / weights.sum()
    a = w @ p
    b = w @ q
    u, s, vt = np.linalg.svd(((q - b) * w[:, None]).T @ (p - a))
    sign = np.array([1., 1., np.sign(np.linalg.det(u @ vt))])
    var = np.sum(w * np.sum((p - a)**2, axis=1))
    if var < 1e-12 or s[1] < 1e-10:
        raise ValueError('degenerate configuration')
    scale = float(s @ sign / var)
    R = u @ np.diag(sign) @ vt
    return scale, R, b - scale * R @ a


def transform(p, sim):
    scale, R, t = sim
    return scale * np.asarray(p) @ R.T + t


def ransac(p, q, w, threshold=9., rounds=800):
    generator = np.random.default_rng(20261217)
    best, accepted = -1, None
    for _ in range(rounds):
        sample = generator.choice(len(p), 5, replace=False)
        try:
            h = umeyama(p[sample], q[sample], w[sample])
        except ValueError:
            continue
        residual = np.linalg.norm(transform(p, h) - q, axis=1)
        score = np.dot(w, np.maximum(0., 1 - (residual / threshold)**2))
        if score > best:
            best, accepted = score, residual < threshold
    if accepted is None or accepted.sum() < .5 * len(p):
        raise ValueError('no metric consensus')
    for _ in range(4):
        h = umeyama(p, q, w * accepted)
        residual = np.linalg.norm(transform(p, h) - q, axis=1)
        accepted = residual < threshold
    return h, accepted


def percentiles(errors):
    return dict(zip(('p50','p90','p99','max'), np.percentile(np.asarray(errors), [50,90,99,100]).round(5).tolist()))


def align(centres, times, weights, telemetry):
    survey = np.array([[(d['lon']-120.712)*94649., (d['lat']-31.8454)*110880.,
                        d['alt_m'], d['dist_m']] for d in telemetry])
    sec = np.arange(len(survey))
    def groundtruth(delta):
        return np.array([np.interp(times+delta,sec,x) for x in survey.T]).T
    init, ok = ransac(centres, groundtruth(0.)[:,:3], weights)
    x0 = np.r_[Rotation.from_matrix(init[1]).as_rotvec(),init[0],init[2],0.]
    def unpack(x):
        return x[3], Rotation.from_rotvec(x[:3]).as_matrix(), x[4:7]
    def residual(x):
        p = transform(centres, unpack(x))
        target = groundtruth(x[7])
        return np.c_[p-target[:,:3],np.linalg.norm(p[:,:2],axis=1)-target[:,3]]
    def cost(x):
        w = np.sqrt(weights * np.where(ok,1,.03))
        return (residual(x) * w[:,None] / [3.3,3.7,.48,.7]).ravel()
    result = least_squares(cost, x0, loss='soft_l1', x_scale='jac',
                           bounds=([-np.inf]*3+[.000001]+[-np.inf]*3+[-2], [np.inf]*7+[2]))
    if not result.success:
        raise RuntimeError(result.message)
    delta = residual(result.x)
    stats = dict(inliers=int(ok.sum()), n=len(ok),time_offset_s=float(result.x[7]),
                 gps_horizontal_m=percentiles(np.linalg.norm(delta[:,:2],axis=1)),
                 relative_altitude_m=percentiles(abs(delta[:,2])),home_range_m=percentiles(abs(delta[:,3])))
    return unpack(result.x), stats


def park_frame():
    # Measured alignment of ENU to the current 1:0.472 flight-registered plan.
    a = math.radians(16.35)
    u, v = math.cos(a), math.sin(a)
    R = np.array([[u,-v,0.],[0.,0.,1.],[-v,-u,0.]])
    t = np.array([(443-800)*.472,.45,(499-900)*.472]) - R @ [69.53,102.09,.60]
    return R, t


def resection(hd_control, initial, adjustment):
    """Register via flight-triangulated tie points, even when cross-season SIFT fails."""
    points = np.array([v['xyz'] for v in hd_control['controls']])
    pixels = np.array([v['pixel'] for v in hd_control['controls']])
    w = np.array([v['weight'] for v in hd_control['controls']])
    p = transform(points, adjustment)
    guess = np.r_[transform(initial['enu'],adjustment),
                  Rotation.from_matrix(np.asarray(initial['camera_from_enu']) @ adjustment[1].T).as_rotvec(),
                  initial['f_px']]
    def project(params):
        q = (p-params[:3]) @ Rotation.from_rotvec(params[3:6]).as_matrix().T
        return (q[:,:2]/np.maximum(.01,q[:,2:]))*params[6] + [1000.,750.]
    def cost(params):
        residual = project(params)-pixels
        return np.r_[(residual*np.sqrt(w[:,None])).ravel(),(params-guess)/[4,4,4,.03,.03,.03,80]]
    sol = least_squares(cost,guess,loss='soft_l1',f_scale=2.,x_scale='jac')
    errors = np.linalg.norm(project(sol.x)-pixels,axis=1)
    record = dict(source='3D control resection',controls=len(p),inliers_12px=int((errors<12).sum()),
                  residual_px=percentiles(errors))
    if not sol.success or (errors<12).sum()<6 or np.median(errors)>12:
        raise RuntimeError(f"failed HD pose {hd_control['name']}: {record}")
    return sol.x[:3],Rotation.from_rotvec(sol.x[3:6]).as_matrix(),float(sol.x[6]),record


def register(work):
    meta=json.loads((work/'capture.json').read_text())
    anchored=(work/'ties.json').exists()
    models = sorted((work/'models').glob('*/images.bin'), key=lambda x:x.stat().st_size)
    recovered=(work/'recovered/images.bin').is_file() and (work/'recovered.json').is_file()
    rec=c.Reconstruction(work/'recovered' if recovered else models[-1].parent)
    rec.update_point_3d_errors()
    videos=[(i,d,rec.find_image_with_name(d['name'])) for i,d in enumerate(meta['frames'])]
    valid=[(i,d,im) for i,d,im in videos if im is not None and im.has_pose]
    print(rec.summary(), 'video registrations',len(valid),flush=True)
    if len(valid)<1200:
        raise RuntimeError('fewer than 1200 registered flight views')
    centers=np.stack([im.projection_center() for _,_,im in valid])
    ts=np.array([d['sec'] for _,d,_ in valid])
    counts=np.array([im.num_points3D for _,_,im in valid])
    w=np.clip(counts/1000,.1,1.)
    sim,report=align(centers,ts,w,meta['telemetry'])
    s, R, t=sim
    enu=transform(centers,sim)
    old_centres,_=priors(meta)
    # Reconcile two independently estimated SfMs using flight centres. Skip
    # high-acceleration intervals and do not treat rendering poses as survey truth.
    indices=np.array([i for i,_,_ in valid])
    adjust,support=ransac(old_centres[indices],enu,w,threshold=1.8)
    report.update(reference_centre_delta_m=percentiles(np.linalg.norm(transform(old_centres[indices],adjust)-enu,axis=1)),
                  reference_inliers=int(support.sum()))
    Q,b=park_frame()
    final = (s,Q@R,Q@t+b)
    report.update(scale=float(s),rotation=final[1].tolist(),translation=final[2].tolist(),
                  source_video_sha256=meta['video_sha256'],transport_sha256=meta['transport_sha256'],
                  registered_video=len(valid), input_video=len(videos),colmap_views=rec.num_reg_images(),
                  colmap_points=rec.num_points3D(),mean_colmap_error_px=rec.compute_mean_reprojection_error(),
                  unregistered_video=[d['name'] for _,d,im in videos if im is None or not im.has_pose])
    with sqlite3.connect(f"file:{work/'colmap.db'}?mode=ro",uri=True) as db:
        ids = dict(db.execute("SELECT image_id,name FROM images"))
        time_index = {f['name']: f['sec'] for f in meta['frames']}
        accepted = [(ids[a//2147483647],ids[a%2147483647],n)
                    for a,n in db.execute("SELECT pair_id,rows FROM two_view_geometries WHERE rows>=15")]
        report['geometric_pairs']=len(accepted)
        report['loop_pairs_over_12s']=sum(abs(time_index[a]-time_index[b])>12 for a,b,_ in accepted if a in time_index and b in time_index)
        report['hd_matches']={h['name']:sum(1 for a,b,n in accepted if h['name'] in (a,b)) for h in meta['hd']}
    cameras=[]
    def add(d, C, M, f, k, source, width=1920,height=1080):
        world_camera = M @ Q.T
        world_centre = Q @ C + b
        view = np.eye(4)
        view[:3,:3]=world_camera
        view[:3,3]=-world_camera@world_centre
        cameras.append(dict(name=d['name'],time=d.get('sec'),benchmark=d.get('benchmark'),
                            width=width,height=height,weight=d.get('weight',1),fx=float(f),radial=float(k),
                            center=world_centre.tolist(),w2c=view.tolist(),pose_source=source))
    for _,d,im in valid:
        params=im.camera.params
        add(d,transform(im.projection_center(),sim),im.cam_from_world().rotation.matrix()@R.T,
            params[0],params[-1],'COLMAP 2D-3D LO-RANSAC' if anchored else 'COLMAP incremental')
    if anchored:
        ties=json.loads((work/'ties.json').read_text())['video']
        report['wide_baseline_survey']=dict(original_views=352, registered=len(ties),
              pnp_inlier_counts=percentiles([d['inliers'] for d in ties]))
    if recovered:
        report['resection_after_triangulation']=json.loads((work/'recovered.json').read_text())
    report['hd']=[]
    controls=json.loads((CONTROL/'hd_controls.json').read_text())
    for d,initial,control in zip(meta['hd'], read_control()[3],controls):
        assert d['name'].endswith(Path(initial['ref']).name) and control['id']==initial['id']
        C,M,f,record = resection(control,initial,adjust)
        im=rec.find_image_with_name(d['name'])
        record.update(name=d['name'],direct_colmap=bool(not anchored and im is not None and im.has_pose))
        k=0.
        if im is not None and im.has_pose:
            dc=transform(im.projection_center(),sim)
            dm=im.cam_from_world().rotation.matrix()@R.T
            df,_,_,dk=im.camera.params
            record.update(colmap_offset_m=float(np.linalg.norm(dc-C)),direct_tracks=im.num_points3D)
            if anchored:
                # Use the same solved pose as joint triangulation. Do not
                # relabel a control resection as a direct SIFT registration.
                C,M,f,k=dc,dm,df,dk
                record['source']='COLMAP with 3D control resection'
            elif np.linalg.norm(dc-C)<6 and np.linalg.norm(dm-M)<.10 and abs(df/f-1)<.08 and im.num_points3D>50:
                C,M,f,k=dc,dm,df,dk
                record['source']='COLMAP'
        add(d,C,M,f,k,record['source'],2000,1500)
        report['hd'].append(record)
    rec.transform(c.Sim3d(s,c.Rotation3d(final[1]),final[2]))
    points=[v for v in rec.points3D.values() if v.error < 2.6 and v.track.length()>=3]
    xyz=np.stack([v.xyz for v in points])
    color=np.stack([v.color for v in points])
    keep=(xyz[:,1]>-6)&(xyz[:,1]<145)&(np.linalg.norm(xyz,axis=1)<1800)
    report['seed_points']=int(keep.sum())
    np.savez_compressed(work/'seed.npz',xyz=xyz[keep].astype('f'),rgb=color[keep].astype('uint8'))
    (work/'views.json').write_text(json.dumps(cameras,separators=(',',':')))
    (work/'metric.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print(json.dumps(report,ensure_ascii=False,indent=2))


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('work',type=Path)
    register(p.parse_args().work.resolve())

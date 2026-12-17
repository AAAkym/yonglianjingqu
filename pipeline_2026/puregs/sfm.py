"""Native multi-camera COLMAP with temporal and view-overlap loop closures."""
import argparse
import json
from pathlib import Path

import numpy as np
import pycolmap as c
from scipy.spatial.transform import Rotation, Slerp

CONTROL = Path(__file__).resolve().parent/'control'


def read_control():
    source = json.loads((CONTROL/'cameras.json').read_text())['cameras']
    ts = np.array(sorted(map(int, source)))
    items = [source[str(i)] for i in ts]
    # JPEG sequence was saved by the fps filter at the centre of the preceding
    # second (verified against the source). Nominal IDs are one-based seconds.
    times = (np.floor((ts-.5)*30000/1001)) * 1001 / 30000
    centres = np.array([i['enu'] for i in items])
    rotations = Slerp(times, Rotation.from_matrix([i['camera_from_enu'] for i in items]))
    return times, centres, rotations, json.loads((CONTROL/'hd_cameras.json').read_text())


def priors(meta):
    ts, centres, rotations, hd = read_control()
    t = np.clip([f['sec'] for f in meta['frames']], ts[0], ts[-1])
    video = np.array([np.interp(t, ts, axis) for axis in centres.T]).T
    return (np.concatenate([video, [f['enu'] for f in hd]]),
            np.concatenate([rotations(t).as_matrix(), [f['camera_from_enu'] for f in hd]]))


def pairs(meta):
    pos, R = priors(meta)
    n = len(meta['frames'])
    timestamps = np.array([d['sec'] for d in meta['frames']])
    pairs = {(i, i+delta) for delta in (1, 2, 4, 8, 14) for i in range(n-delta)}
    forward = R[:, 2]
    for i in [*range(0,n,3), *range(n,n+6)]:
        # Score volume overlap at several depths to connect outbound and
        # returning passes even when the camera centres are far apart.
        samples = pos[i] + forward[i] * np.array([40, 85, 160, 280, 400])[:,None]
        rays = samples[None] - pos[:n,None]
        depth = np.linalg.norm(rays,axis=2)
        cost = 1 - np.sum(rays * forward[:n,None],axis=2) / np.maximum(depth,1.)
        cost += .085 * abs(np.log(np.maximum(depth,1.) / [40,85,160,280,400]))
        score = np.min(cost,axis=1) + .17 * (1 - forward[:n] @ forward[i])
        used = [timestamps[i]] if i < n else []
        for j in np.argsort(score):
            if i < n and abs(timestamps[j] - timestamps[i]) < 12:
                continue
            if any(abs(timestamps[j] - prev) < (3 if i < n else 1.25) for prev in used):
                continue
            pairs.add(tuple(sorted((i,int(j)))))
            used.append(timestamps[j])
            if len(used) >= (7 if i < n else 72):
                break
    pairs.update((i,j) for i in range(n,n+6) for j in range(i+1,n+6))
    return sorted(pairs)


def run(work, stages, threads):
    meta = json.loads((work/'capture.json').read_text())
    db = work/'colmap.db'
    imgs = work/'images'
    videos = [d['name'] for d in meta['frames']]
    photos = [d['name'] for d in meta['hd']]
    names = videos + photos
    if 'extract' in stages:
        groups = [(videos, '1495.262059,960,540,-0.000581735')]
        groups += [([photo], f"{d['f_px']},1000,750,{d['k']}") for photo, d in zip(photos,read_control()[3])]
        for views, params in groups:
            c.extract_features(db, imgs, views, camera_mode=c.CameraMode.SINGLE,
                reader_options=c.ImageReaderOptions(camera_model='SIMPLE_RADIAL',camera_params=params),
                extraction_options=c.FeatureExtractionOptions(num_threads=threads,max_image_size=2048,
                  sift={'max_num_features': 4850 if len(views)>1 else 16000,'first_octave':0 if len(views)>1 else -1}),
                device=c.Device.cpu)
    if 'match' in stages:
        links = pairs(meta)
        pairfile = work/'pairs.txt'
        pairfile.write_text(''.join(f'{names[i]} {names[j]}\n' for i,j in links))
        print(len(links),'pairs',flush=True)
        c.match_image_pairs(db, matching_options=c.FeatureMatchingOptions(num_threads=threads),
            pairing_options=c.ImportedPairingOptions(block_size=80, match_list_path=pairfile), device=c.Device.cpu)
    if 'map' in stages:
        out = work/'models'
        out.mkdir(exist_ok=True)
        (work/'snapshots').mkdir(exist_ok=True)
        opts=c.IncrementalPipelineOptions(num_threads=threads,snapshot_path=work/'snapshots',snapshot_frames_freq=250,
            random_seed=2026,ba_global_frames_ratio=1.30,ba_global_points_ratio=1.30,
            ba_local_max_num_iterations=14,ba_global_max_num_iterations=32,ba_global_max_refinements=2,
            ba_local_max_refinements=1,ba_local_function_tolerance=1.e-5,ba_global_function_tolerance=1.e-5,
            min_model_size=12, max_num_models=3, mapper={'init_min_tri_angle':9.,
            'abs_pose_min_inlier_ratio':.12,'filter_max_reproj_error':3.5},
            max_extra_param=.18,min_focal_length_ratio=.5,max_focal_length_ratio=2.15)
        result = c.incremental_mapping(db,imgs,out,options=opts)
        for i,model in result.items():
            print(i,model.summary(),[cam.params for cam in model.cameras.values()],flush=True)


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('work',type=Path)
    p.add_argument('stages', nargs='+', choices=['extract','match','map'])
    p.add_argument('--threads',type=int, default=9)
    a = p.parse_args()
    run(a.work.absolute(), a.stages, a.threads)

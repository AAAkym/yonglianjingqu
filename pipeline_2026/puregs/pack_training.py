"""Align stereo seeds to the final Sim(3) and make the immutable training input."""
import argparse
import hashlib
import json
from pathlib import Path
import tarfile

import cv2  # Load before pycolmap on systems that use different libpng builds.
import numpy as np

from register import transform, umeyama


def pack(work):
    src, dst = work / 'enhance', work / 'joint'
    old = {d['name']: d['center'] for d in json.loads((src/'views.json').read_text())}
    views = json.loads((dst / 'views.json').read_text())
    common = [d for d in views if d['name'] in old]
    before = np.array([old[d['name']] for d in common])
    after = np.array([d['center'] for d in common])
    sim = umeyama(before, after, np.ones(len(common)))
    err = np.linalg.norm(transform(before, sim) - after, axis=1)
    if len(common) < 1200 or err.max() > .002:
        raise ValueError('non-rigid pose change, re-run multi-view stereo on the final cameras')
    with np.load(src / 'dense.npz') as stereo:
        xyz = transform(stereo['xyz'], sim).astype('f')
        assert np.isfinite(xyz).all()
        np.savez_compressed(dst/'dense.npz', xyz=xyz, rgb=stereo['rgb'])
    with np.load(dst/'seed.npz') as seeds:
        n = len(seeds['xyz'])
    with tarfile.open(work/'train.tar','w') as bundle:
        for name in ('seed.npz','dense.npz','views.json','metric.json'):
            bundle.add(dst/name,arcname=name)
    meta = dict(common_cameras=len(common), max_residual_m=float(err.max()), scale=sim[0],
                sparse=n, stereo=len(xyz), initial=n+len(xyz), views=len(views),
                sha256=hashlib.sha256((work/'train.tar').read_bytes()).hexdigest())
    print(meta, flush=True)
    (dst/'training_input.json').write_text(json.dumps(meta, indent=2)+'\n')


if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('work',type=Path)
    pack(parser.parse_args().work)

"""Offline audit for the versioned field, physical data and validation evidence.

Uses only the standard library. Does not initiate training, build a new
distribution, or need local media, a GPU, a Colab account or a Git checkout.
"""
import argparse
from pathlib import Path
from publish import DATA, PROJECT, VR, read, sha, verify


def require(value, message):
    if not value:
        raise ValueError(message)


def check(data, evidence):
    field = verify(data)
    stream = read(data/'stream.json')
    survey = read(data/'site.json')['survey']
    cameras = read(data/'cameras.json')
    manifest = read(evidence/'runtime-files.json')
    require(manifest['model_sha256'] == field, 'distribution model mismatch')
    content = {}
    for name in (*DATA, 'park_gs_collider.bvh', 'rooms'):
        entry = data/name
        require(not entry.is_symlink(), f'external link {entry}')
        for file in entry.rglob('*') if entry.is_dir() else [entry]:
            require(not file.is_symlink(), f'external link {file}')
            if file.is_file():
                content[file.relative_to(data).as_posix()] = file
    require(content.keys() == manifest['files'].keys(), 'incomplete distribution')
    for key, path in content.items():
        meta = manifest['files'][key]
        require(path.stat().st_size == meta['bytes'] and sha(path) == meta['sha256'], key)

    scores = read(evidence/'album/scores.json')
    perf = read(evidence/'performance/performance.json')
    tour = read(evidence/'review/walkthrough.json')
    bridges = read(evidence/'review/bridges.json')
    gallery = read(evidence/'review/album-qa.json')
    require(field == perf['hash'] == tour['model'] == gallery['hash'] == scores['sha256'],
            'inconsistent evaluation model')
    require(bridges['sha256'] == survey['surface_sha256'], 'bridge mesh mismatch')
    require(len(bridges['bridges']) == 2 and all(
        b['rail'] == 'rail' and b['closed'] == 'closed' and len(b['traversals']) == 2 and
        all(t['complete'] for t in b['traversals']) for b in bridges['bridges']), 'bridge walk')
    require(tour['passed'] and len(tour['steps']) >= 22 and all(t['ok'] for t in tour['steps']), 'tour')
    require(perf['pixels'] == [1920,1080] and len(perf['runs']) >= 5 and
            all(r['fps'] >= 45 and not r['glError'] for r in perf['runs']), 'performance')
    require(not gallery['errors'] and not gallery['external'] and len(gallery['views']) == 6, 'gallery')
    require(len(scores['views']) == 16 and len({r['index'] for r in scores['views']}) == 16 and
            all(min(r['browser_db'],r['cuda_db']) >= 28.5 for r in scores['views']), 'reference images')
    stills = [r for r in scores['views'] if r['hd']]
    require(len(stills) == 6, 'number of aerial photographs')
    for i,row in enumerate(stills,1):
        require(sha(evidence/f'album/original-{i:02}.jpg') == row['input_sha256'] and
                sha(evidence/f'album/webgl-{i:02}.png') == row['webgl_sha256'], f'album #{i}')
    video = [v for v in cameras if v['name'].startswith('video/')]
    require(1200 <= len(video) <= 1600 and all(
        v['width']==1920 and v['height']==1080 for v in video), 'video frame dimensions')
    for s in stills:
        v = cameras[s['index']]
        require((v['width'],v['height'],v['weight'])==(2000,1500,4), 'HD camera')
    if (evidence/'flight-audit.json').is_file():
        flight = read(evidence/'flight-audit.json')
        require(flight['sha256']==field and flight['all']['count']==len(cameras), 'full flight')
        print('All-view training PSNR >= 28.5 dB',flight['all']['above_28_5'],'/',len(cameras))
    print('Field',stream['gaussians'],'effective splats,',stream['steps'],'steps')
    print('Verified',len(content),'asset digests,',len(tour['steps']),'browser steps, 6 image pairs')
    print('Measured slope and canopy',survey['slope_and_canopy_nodes'],'/',survey['nodes'])
    print('These are consistency checks. They do not re-run the browser benchmarks.')


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--data',type=Path,default=VR)
    p.add_argument('--evidence',type=Path,default=PROJECT/'evidence/validation/puregs/calibrated-30k')
    check(**vars(p.parse_args()))

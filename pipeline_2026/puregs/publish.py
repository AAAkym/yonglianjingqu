"""Verify and stage the self-contained production subset. Never serve raw inputs."""
import argparse
import gzip
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor

PROJECT=Path(__file__).resolve().parents[2]
VR=PROJECT/'web/public/vr'
DATA=('tiles','cameras.json','stream.json','surface.json','site.json',
      'park_gs_collider.glb','park.dem.gz','bridges.dem.gz')


def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()


def read(p):
    return json.loads(p.read_text())


def verify(path):
    if not __debug__:raise RuntimeError('Verification requires Python without -O')
    stream,site,mesh,views=[read(path/(key+'.json')) for key in ('stream','site','surface','cameras')]
    if stream.get('test',True) or site['survey']['test'] or mesh['test']:raise ValueError('test data refused')
    assert 4000000<=stream['gaussians']<=8000000 and stream['steps']==30000
    assert stream['gaussians']==stream['count'][2] and stream['source']=='gsplat'
    assert len(site['pois'])==106 and len(views)>=1206
    assert stream['sha256']==site['survey']['field_sha256']==mesh['field_sha256']
    assert mesh['source']=='gsplat RGB+ED' and mesh['units']=='m'
    if 'street_captures' in site:
        report=site['street_captures']
        assert report['sha256']==stream['sha256'] and len(report['audit_sha256'])==64
        for key,item in report['views'].items():
            v=views[item['index']]
            assert item['index']>=0 and v.get('kind')=='street' and Path(v['name']).stem==key
            assert (v['width'],v['height'])==(4096,2304)
            assert item['webgl_db']>=28.5 and item['cuda_db']>=28.5
    assert mesh['glb_sha256']==sha(path/'park_gs_collider.glb')==site['survey']['surface_sha256']
    for key,spec in site['survey']['grids'].items():
        assert spec['url']==key+'.dem.gz' and sha(path/spec['url'])==spec['sha256']
        volume=mesh['volumes'][key]
        assert volume['gaussians']==stream['gaussians'] and volume['steps']==stream['steps']
        assert volume['min_views']>=3 and volume['cameras']>=300
    files={'overview':stream['count'][0]}
    for lod in range(3):
        assert sum(t['count'][lod] for t in stream['tiles'])==stream['count'][lod]
        if lod:files.update({f"{t['id']}.{lod}":t['count'][lod] for t in stream['tiles']})
    assert len(files)==1+2*len(stream['tiles'])
    assert not (path/'tiles').is_symlink()
    assert {p.name for p in (path/'tiles').iterdir()}=={k+'.gsz' for k in files}
    def check(k):
        p=path/'tiles'/(k+'.gsz')
        if p.is_symlink():raise ValueError('external file')
        with gzip.open(p,'rb') as f:
            if len(f.read())!=files[k]*stream['bytes']:raise ValueError('incomplete '+str(p))
    with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(check,files))
    print('Verified',stream['sha256'],len(files),'blocks,',mesh['triangles'],'faces',flush=True)
    return stream['sha256']


def publish(path,vr=VR):
    ver=verify(path)
    if path.resolve()==vr.resolve():return
    assert (vr/'rooms/workshops.glb').is_file() and (vr/'guide.js').is_file()
    root=PROJECT/'.runtime/puregs/releases'/str(time.time_ns())
    pending=root/'stage'
    previous=root/'previous'
    for d in (pending,previous):d.mkdir(parents=True)
    for name in DATA:
        item=path/name
        if item.is_symlink():raise ValueError(item)
        if item.is_dir():shutil.copytree(item,pending/name)
        else:shutil.copy2(item,pending/name)
    assert verify(pending)==ver
    subprocess.run(['node',str(PROJECT/'web/scripts/bake-release-bvh.mjs'),str(pending)],check=True)
    swap=DATA+('park_gs_collider.bvh',)
    if any((vr/n).exists() for n in DATA):
        if not (vr/'stream.json').exists() or read(vr/'stream.json').get('source')!='gsplat':
            raise ValueError('Refuse to replace unrelated data')
    try:
        for name in swap:
            if (vr/name).exists():os.rename(vr/name,previous/name)
        for name in swap:os.rename(pending/name,vr/name)
    except BaseException:
        for name in swap:
            if not (pending/name).exists() and (vr/name).exists():os.rename(vr/name,pending/name)
            if (previous/name).exists():os.rename(previous/name,vr/name)
        raise
    print('Distributed',ver,'to',vr,flush=True)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('path',type=Path)
    p.add_argument('--check',action='store_true')
    a=p.parse_args()
    (verify if a.check else publish)(a.path)

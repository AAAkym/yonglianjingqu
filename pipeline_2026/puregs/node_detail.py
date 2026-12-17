"""Refine surveyed node neighbourhoods with the original full 3DGS field.

The local high-resolution volume uses exactly the same rays as the park.
No floor-height hints or image masks are used to constrain their depth.
"""
import argparse
from pathlib import Path
import json
from publish import sha
from fuse import compile_library,node_volume,pack,render_views

CONTROL=Path(__file__).with_name('control')/'site.json'


def measure(root):
    from field import checkpoint,matrices
    import torch
    torch.set_num_threads(1)
    wd=root/'trained'
    data=json.loads((wd/'field.json').read_text())
    views=data['views']
    if not 4_000_000<=data['gaussians']<=8_000_000 or data['steps']!=30000 or len(views)<1200:
        raise ValueError('production model required')
    params,mip,exp,ck=checkpoint(wd/'field.pt')
    if len(mip)!=data['gaussians'] or ck['steps']!=data['steps']:raise ValueError('model size')
    del ck
    V,K=matrices(views)
    vol=node_volume(compile_library(root),CONTROL)
    rows=render_views(wd,params,mip,exp,views,V,K,list(range(len(views))),vol,None,main_stride=3)
    meta=dict(source='gsplat RGB+ED',field_sha256=sha(wd/'park.npz'),step=data['steps'],
              gaussians=data['gaussians'],site_sha256=sha(CONTROL),pixel_depth='camera_z_m',
              alpha_min=.82,views=rows)
    pack(vol,root,'nodes',3,meta)


def prepare(root):
    from surface import load,tiles,Heights
    blocks,meta=load(root,'nodes',False)
    trained=root/'trained'
    field=json.loads((trained/'field.json').read_text())
    if not (meta['field_sha256']==sha(trained/'park.npz') and meta['site_sha256']==sha(CONTROL) and
            meta['gaussians']==field['gaussians'] and meta['step']==field['steps']==30000 and
            meta['min_views']>=3 and meta['alpha_min']>=.82 and meta['voxel_m']<=.12 and
            [v['name'] for v in meta['views']]==[v['name'] for v in field['views']]):
        raise ValueError('measurement does not belong to this model and survey')
    h=Heights(blocks,meta['voxel_m'])
    for start,sdf,support,green in tiles(blocks,smooth=True):
        h.add(start,sdf,support,green)
    path=root/'nodes-height.npz'
    stats=h.save(path)
    stats.update(site_sha256=meta['site_sha256'],field_sha256=meta['field_sha256'],
        grid_sha256=sha(path),volume_sha256=meta['sha256_raw'],cameras=len(meta['views']),
        source=meta['source'],voxel_m=meta['voxel_m'],min_views=meta['min_views'])
    print('node grid',stats,flush=True)
    (root/'nodes-height.json').write_text(json.dumps(stats,indent=2)+'\n')


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('root',type=Path)
    p.add_argument('stages',nargs='+',choices=['measure','prepare'])
    args=p.parse_args()
    if 'measure' in args.stages:measure(args.root.resolve())
    if 'prepare' in args.stages:prepare(args.root.resolve())

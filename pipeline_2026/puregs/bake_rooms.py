"""Run in factory-startup Blender on an existing scene. Keep the UV2 chart layout."""
import json
import os
from pathlib import Path
import sys

import bpy

root=Path(__file__).resolve().parents[2]
os.environ['YONGLIAN_ROOT']=str(root)
sys.path.insert(0,str(root/'pipeline_2026'))
import assemble_bake_export as pipeline

dst=root/'.runtime/puregs/bake'
dst.mkdir(parents=True,exist_ok=True)
pipeline.ROOT=dst
pipeline.UV2_GROUPS=[(group,4096,96,collection,room)
                     for group,size,samples,collection,room in pipeline.UV2_GROUPS
                     if room in ('S01','S02')]
assert len(pipeline.UV2_GROUPS)==2
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.device='CPU'
scene.cycles.use_adaptive_sampling=False
scene.cycles.max_bounces=6
scene.cycles.diffuse_bounces=3
if not os.environ.get('BAKE_CPU'):
    prefs=bpy.context.preferences.addons['cycles'].preferences
    for kind in ('OPTIX','CUDA'):
        try:
            prefs.compute_device_type=kind
            prefs.refresh_devices()
            if any(d.type==kind for d in prefs.devices):
                for d in prefs.devices:d.use=(d.type==kind)
                scene.cycles.device='GPU'
                break
        except (TypeError,RuntimeError):pass
for ob in scene.objects:
    if ob.type in ('MESH','CURVE','FONT','VOLUME') and not ob.name.startswith(('S01_','S02_')):
        ob.hide_render=True
print('Rooms',pipeline.UV2_GROUPS,'device',scene.cycles.device,flush=True)
summary={}
for i,group in enumerate(pipeline.UV2_GROUPS):
    key=group[0]
    if (dst/f'{key}.json').exists():
        summary[key]=json.loads((dst/f'{key}.json').read_text())
        continue
    report=pipeline.bake_uv2_hero_lightmaps(scene,str(i))
    assert report[key]['resolution']==4096 and report[key]['indirect_p96']>0
    (dst/f'{key}.json').write_text(json.dumps(report[key],indent=2))
    summary.update(report)
(dst/'bake.json').write_text(json.dumps(summary,indent=2)+'\n')
print('4K_ROOMS_OK',flush=True)

"""Open the native sparse project and verify timeline camera bindings and raw PLY coordinates."""
import bpy,numpy as np
from pathlib import Path
root=Path(__file__).resolve().parents[1]
assert len([i for i in bpy.data.images if i.packed_files])==108
for s,(case,m,ref,n) in zip(sorted(bpy.data.scenes,key=lambda x:x.name),[('wheel',0,38,64),('workshop',1,195,44)]):
 bpy.context.window.scene=s
 assert len(s.timeline_markers)==n
 raw=next(o for o in s.objects if o.name.startswith('原始点'))
 data=np.loadtxt(root/f'evidence/sfm/{case}/points-{m}.ply',skiprows=11)
 xyz=np.empty((len(data),3),'f');raw.data.vertices.foreach_get('co',xyz.ravel())
 assert float(np.max(np.abs(xyz-data[:,:3])))<1e-5
 for mark in s.timeline_markers:
  assert mark.camera.data.background_images[0].image.packed_files
  assert mark.frame==mark.camera['影像秒数']*23+1
 s.frame_set(ref*23+1)
 assert s.camera['影像秒数']==ref
 s.render.filepath=str(root/f'evidence/sfm/{case}-s{ref:03d}.png')
 bpy.ops.render.render(write_still=True,scene=s.name)
 print('YQA',case,len(data),n,s.camera.name,flush=True)

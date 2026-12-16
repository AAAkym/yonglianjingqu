"""Run inside Blender. Reopen the native deliverable without executing auto-start scripts or reading local navigation files."""
from pathlib import Path
import sys,math,bpy,hashlib,json,base64,os
s=bpy.context.scene
root=Path(__file__).resolve().parents[1]
films=len(s.timeline_markers)==16
items=[i for i in bpy.data.images if i.source in ('FILE','MOVIE','TILED','SEQUENCE') and i.users>0]
def sha(txt):return hashlib.sha256(txt.encode('utf-8')).hexdigest()
def digest(f):
 hh=hashlib.sha256()
 with f.open('rb') as stream:
  for block in iter(lambda:stream.read(4194304),b''):hh.update(block)
 return hh.hexdigest()
report=dict(result='checking',blender=bpy.app.version_string,file=Path(bpy.data.filepath).name,
 engine=s.render.engine,scene=s.name,sha256=digest(Path(bpy.data.filepath)),
 objects=len(s.objects),materials=len(bpy.data.materials),meshes=len(bpy.data.meshes),
 instances=sum(o.instance_type=='COLLECTION' for o in s.objects),
 vertices=sum(len(m.vertices) for m in bpy.data.meshes),faces=sum(len(m.polygons) for m in bpy.data.meshes),
 cameras=sum(o.type=='CAMERA' for o in s.objects),default_camera=s.camera.name,
 collections=[(c.name,len(c.all_objects)) for c in bpy.data.collections if c.name[0].isdigit()],
 images=[dict(name=i.name,packed=len(i.packed_files),bytes=sum(f.packed_file.size for f in i.packed_files)) for i in items],
 texts=[t.name for t in bpy.data.texts],external_libraries=len(bpy.data.libraries),
 reference_cameras=[o.name for o in s.objects if o.type=='CAMERA' and len(o.data.background_images)])
unpacked=[i.name for i in items if not i.packed_files]
assert len(items)>=10 and not unpacked,unpacked
assert not bpy.data.libraries
assert s.render.engine=='CYCLES'
assert all(t in bpy.data.texts for t in ['walk.py','live.py','motion.py','navigation.py','daylight.py','land.bin','minimap.json','model.json'])
scripts=['walk.py','live.py','motion.py','navigation.py','daylight.py']
report['embedded_matches']={t:sha(bpy.data.texts[t].as_string().strip())==sha((root/'blender'/t).read_text('utf8').strip()) for t in scripts if (root/'blender'/t).is_file()}
assert all(report['embedded_matches'].values()),report['embedded_matches']
ids=[p+('%02d'%j) for p,n in [('A',12),('T',12),('F',12),('G',3),('B',21)] for j in range(n)]
assert set(ids)<=set(o.name[:3] for o in s.objects if o.type=='CAMERA')
report['map_markers']=len(bpy.data.collections['13 · 图纸校核点'].all_objects)
assert report['map_markers']>=138
assert all(not o.data.show_background_images for o in s.objects if o.type=='CAMERA')
if films:
 assert s.frame_end==1200 and s.render.fps==24
 report['shots']=[(m.name,m.frame) for m in s.timeline_markers]
 report['animation_channels']=len(bpy.data.actions)
 frames={}
 for i in (1,96,97,181,252,253,301,360,361,457,529,613,685,745,805,865,925,985,1045,1117,1200):
  s.frame_set(i)
  visible=sum(o.name.startswith('T · ') and not o.hide_render for o in s.objects)
  assert bool(visible)==(253<=i<=360),(i,visible)
  frames[i]=dict(cam=[round(f,4) for f in s.camera.location],visitor=visible,lens=round(s.camera.data.lens,3))
 report['timeline']=frames
else:
 assert s.camera.name.startswith('A00')
 # Emulate Blender's text editor executing its embedded walk.py. The path below contains no other source file.
 fake=Path(bpy.data.filepath).parent/'_embedded_only_51DD'/'walk.py'
 assert not fake.parent.exists()
 globals_={'__name__':'yl_audit','__file__':str(fake)}
 exec(compile(bpy.data.texts['walk.py'].as_string(),str(fake),'exec'),globals_)
 terrain=globals_['m']
 assert globals_['daylight'] and len(terrain.spots)==12 and len(terrain.spans)==11
 pilot=globals_['motion'].Pilot(s,terrain)
 tests=[]
 for mode in [1,2,3]:
  pilot.switch(mode)
  for idx in range(12):
   pilot.jump(idx);before=pilot.position.copy()
   pilot.keys.add('W')
   for k in range(10):pilot.tick(.025)
   pilot.keys.clear()
   delta=(pilot.position-before).length
   assert (mode==3 or delta>.1) and all(math.isfinite(el) for el in pilot.camera.location)
   assert pilot.hiker.shown==(mode==2)
   tests.append([mode,idx,round(delta,3)])
 report.update(embedded_navigation=tests,bridges=len(terrain.spans),colliders=len(terrain.solids),visitor_parts=len(pilot.hiker.parts))
report['result']='pass'
out=('film-project' if films else 'master')+'.json'
if '--record' in sys.argv:
 (root/'evidence/validation'/out).write_text(json.dumps(report,ensure_ascii=False,indent=2),'utf8')
print('YQA pass',out,report['file'],report['objects'],'objects',len(items),'packed images',report['cameras'],'cameras',flush=True)

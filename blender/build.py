"""Blender 4.5 native scene builder and validation render entry."""
from pathlib import Path
import os,time,json,sys,bpy,argparse,traceback
sys.path.insert(0,str(Path(__file__).resolve().parent))
from meshlib import *
from devices import cycles
from surfaces import world_lighting,init_materials
from landscape import create_ground
from views import create_cameras,setup_view
dest=BASE/'renders'
def args():
 p=argparse.ArgumentParser()
 p.add_argument('--only',default='')
 p.add_argument('--skip',default='')
 p.add_argument('--backend',default='AUTO')
 p.add_argument('--output',default='永联农耕园.blend')
 p.add_argument('--folder',default='preview')
 p.add_argument('--views',default='')
 p.add_argument('--samples',type=int,default=8)
 p.add_argument('--width',type=int,default=960)
 p.add_argument('--save',action='store_true')
 p.add_argument('--pack',action='store_true')
 p.add_argument('--reuse',action='store_true')
 return p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
def render(scene,cams,a):
 if not a.views:return
 folder=dest/a.folder;folder.mkdir(exist_ok=True,parents=True)
 dev=cycles(scene,a.samples,a.backend)
 scene.render.resolution_x=a.width;scene.render.resolution_y=round(a.width*9/16)
 for id in a.views.split(','):
  scene.camera=cams[id]
  scene.render.filepath=str(folder/(id+'.png'))
  if '空气透视强度' in scene.node_tree.nodes:scene.node_tree.nodes['空气透视强度'].inputs[1].default_value=.12 if id.startswith('G') else .47
  for obj in bpy.data.objects:
   if obj.name.startswith('T · '):obj.hide_render=not id.startswith('T');obj.hide_viewport=not id.startswith('T')
  if id.startswith('T') and '游客 · 根节点' in bpy.data.objects:
   root=bpy.data.objects['游客 · 根节点'];_,x,v,ax,av,_=SPOTS[int(id[1:])]
   from navigation import Map
   x0,y0,z0,yaw=Map.from_file().land(int(id[1:]))
   root.location=(x0,y0,z0);root.rotation_euler[2]=-yaw
  scene.view_settings.exposure=1.037 if id in ['B15','F08','T08'] else .648 if id in ['B16','B18','F10','T10'] else .46
  progress('RENDER '+id+' '+str(scene.render.resolution_x)+' / '+dev)
  started=time.monotonic()
  bpy.ops.render.render(write_still=True)
  meta=dict(camera=id,scene=scene.name,build=bpy.app.version_string,frame=scene.frame_current,
            backend=dev,samples=scene.cycles.samples,width=scene.render.resolution_x,height=scene.render.resolution_y,
            seconds=round(time.monotonic()-started,3),path=Path(scene.render.filepath).name)
  (folder/(id+'.json')).write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding='utf8')
def build():
 a=args()
 if a.reuse:
  sc=bpy.context.scene
  render(sc,{obj.name[:3]:obj for obj in sc.objects if obj.type=='CAMERA'},a)
  return
 bpy.ops.wm.read_factory_settings(use_empty=True)
 sc=bpy.context.scene;sc.name='永联 · 苏州江南农耕文化园'
 sc.unit_settings.system='METRIC';sc.render.fps=25;sc.frame_start=1;sc.frame_end=450
 bpy.context.preferences.filepaths.save_version=0
 cycles(sc,64,a.backend);init_materials();world_lighting(sc)
 mods=['land','bridge','wheel','houses','rides','islands','surround','details','waterside','trees','parkdetail','visitor','modelindex']
 if a.only:mods=a.only.split(',')
 for item in a.skip.split(','):
  if item in mods:mods.remove(item)
 progress('begin '+','.join(mods))
 for mod in mods:
  if mod=='land':create_ground()
  else:__import__(mod).create()
  progress(mod)
 create_letters()
 if 'trees' in mods:__import__('viewport').create()
 cams=create_cameras(sc)
 setup_view(sc,cams)
 for obj in list(bpy.data.objects):
  if obj.name.startswith('T · '):obj.hide_viewport=True;obj.hide_render=True
 for tag in ['航拍校核','场地说明']:
  sc[tag]='场景依 PDF 布局，航拍约束外观；近景门脸、尺寸和绿化含推定。'
 sc['源材料']='用户导览图、航拍及照片，外观与分布含推定'
 sc['坐标']='X=东，Y=北，Z=高，图纸 1 单位约 0.54 m。相对坐标。'
 if a.save:
  summary={'version':bpy.app.version_string,'scale':S,'geometry':STATS,'colliders':SOLIDS,'spots':SPOTS,'bridges':BRIDGES}
  (BASE/'blender/data/model.json').write_text(json.dumps(summary,ensure_ascii=False,indent=1),encoding='utf8')
  for file in ['model.json','land.bin']:
   path=BASE/'blender/data'/file
   tx=bpy.data.texts.new(file)
   if file.endswith('.bin'):
    import base64
    tx.write(base64.b64encode(path.read_bytes()).decode('ascii'))
   else:tx.write(path.read_text('utf8'))
  mm=read('blender/data/surfaces.json')
  bpy.data.texts.new('minimap.json').write(json.dumps({k:{v:mm[k][v] for v in ['verts','faces']} for k in ['lake','rivers','walk','wood','pools']},separators=(',',':')))
  for f in ['操作与来源.txt','navigation.py','walk.py','motion.py','live.py','daylight.py','devices.py']:
   path=BASE/'blender'/f
   if path.exists():bpy.data.texts.new(f).write(path.read_text('utf8'))
  if a.pack:bpy.ops.file.pack_all()
  bpy.ops.wm.save_as_mainfile(filepath=str(BASE/a.output),compress=True,relative_remap=True)
  progress('saved '+a.output)
 render(sc,cams,a)
 progress('done')
if __name__=='__main__':build()

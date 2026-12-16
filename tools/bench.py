"""Profile Workbench redraws in a dedicated viewer. No user settings are saved."""
import bpy,gpu,sys,json,time,collections,os,traceback
from pathlib import Path
base=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base/'blender'))
import walk
d={}
def draw():
 if walk.DRIVER and bpy.context.area==walk.DRIVER.area:times.append(time.perf_counter())
times=[]
def run():
 walk.start()
 driver=walk.DRIVER
 p=driver.p
 d.update(gpu=gpu.platform.renderer_get(),vendor=gpu.platform.vendor_get(),device=gpu.platform.device_type_get(),size=[driver.area.width,driver.area.height])
 driver.press('TWO')
 driver.help=False
 yield 2.7
 dg=bpy.context.evaluated_depsgraph_get()
 counts=collections.Counter()
 groups=collections.Counter()
 for obj in dg.objects:
  if obj.type!='MESH' or obj.hide_viewport:continue
  geo=obj.data
  count=len(geo.loops)-2*len(geo.polygons)
  counts[geo.name]+=count;groups[obj.original.users_collection[0].name]+=count
 d['meshes']=counts.most_common(12);d['groups']=groups.most_common(13);d['all_triangles']=sum(counts.values())
 print('YTEST',d,flush=True)
 handle=bpy.types.SpaceView3D.draw_handler_add(draw,(),'WINDOW','POST_PIXEL')
 driver.p.keys.add('Q')
 for key in ['baseline','no_aa','no_outliner','no_city','no_veg','no_plants','bare','no_camera','no_ui']:
  if key=='no_aa':
   bpy.context.preferences.system.viewport_aa='OFF'
   driver.area.spaces.active.shading.show_specular_highlight=False
  if key=='no_outliner':
   for area in driver.win.screen.areas:
    if area.type=='OUTLINER':area.spaces.active.display_mode='VIEW_LAYER';area.spaces.active.use_filter_object_mesh=False
  if key=='no_city':bpy.data.collections['10 · 园外背景'].hide_viewport=True
  if key=='no_veg':bpy.data.collections['12 · 行走预览植被'].hide_viewport=True
  if key=='no_plants':bpy.data.collections['农田'].hide_viewport=True
  if key=='bare':
   for c in bpy.context.scene.collection.children:
    if c.name[0:2] not in ['00','01','11']:c.hide_viewport=True
  if key=='no_camera':
   driver.p.keys.clear()
   def redraw():
    if not walk.DRIVER:return None
    driver.area.tag_redraw()
    return .0083
   bpy.app.timers.register(redraw)
  if key=='no_ui':
   walk.DRIVER.exit(bpy.context)
   return
  yield .66
  times.clear()
  yield 2.7
  fps=(len(times)-1)/max(.01,times[-1]-times[0]) if times else 0.
  d[key]=round(fps,2)
  print('YTEST',key,d[key],flush=True)
  (base/'evidence/validation/bench.json').write_text(json.dumps(d,indent=2,ensure_ascii=False),'utf8')
g=run()
def tick():
 try:return next(g)
 except StopIteration:pass
 except Exception:traceback.print_exc()
 bpy.ops.wm.quit_blender();return None
bpy.app.timers.register(tick,first_interval=.85)

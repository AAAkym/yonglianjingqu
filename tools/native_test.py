"""Dedicated Blender test process only. Uses Window.event_simulate and records real viewport draws."""
import sys,traceback,bpy,time,json,os,math
from pathlib import Path
from mathutils import Vector as V
base=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base/'blender'))
import walk
dest=base/'evidence'/'validation';dest.mkdir(exist_ok=True,parents=True)
screens=Path(os.environ.get('YL_PREVIEWS',base/'.runtime'));screens.mkdir(exist_ok=True,parents=True)
log={'result':'running','blender':bpy.app.version_string,'report':{}}
def note(k,v):
 print('YTEST',k,v,flush=True);log['report'][k]=v
 (dest/'native.json').write_text(json.dumps(log,indent=2,ensure_ascii=False),'utf8')
ticks=[]
def draw():
 if bpy.context.area==walk.DRIVER.area if walk.DRIVER else False:ticks.append(time.perf_counter())
def key(k,value='PRESS'):
 d=walk.DRIVER;w=d.win;r=d.region
 w.event_simulate(type=k,value=value,x=r.x+int(r.width*.5),y=r.y+int(r.height*.5))
def tap(k):
 key(k);key(k,'RELEASE')
def photo(k):
 d=walk.DRIVER
 with bpy.context.temp_override(window=d.win,area=d.area,region=d.region):
  bpy.ops.screen.screenshot(filepath=str(screens/('native-'+k+'.png')))
def run():
 yield .5
 old_screen=bpy.context.window_manager.windows[0].screen.name
 for i in range(6):
  delay=walk.start()
  if walk.DRIVER:break
  yield delay if delay else .32
 d=walk.DRIVER;p=d.p
 note('maximized',walk.PRESENT)
 note('renderer',{'api':__import__('gpu').platform.renderer_get(),'profile':'private'})
 note('startup',[p.mode,p.site,d.device,d.area.width,d.area.height])
 handle=bpy.types.SpaceView3D.draw_handler_add(draw,(),'WINDOW','POST_PIXEL')
 yield 2.5
 photo('open')
 note('hud_errors',d.err)
 assert not d.err,d.err
 def click(keyname):
  x,y,r,t,keycode=next(bb for bb in d.buttons if bb[4]==keyname)
  for state in ['PRESS','RELEASE']:
   d.win.event_simulate(type='LEFTMOUSE',value=state,x=d.region.x+round((x+r)/2),y=d.region.y+round((y+t)/2))
 for k in range(50):
  if d.buttons:break
  yield .36
 note('pointer_buttons',len(d.buttons));assert len(d.buttons)==9
 click('ONE');yield .38
 assert d.p.mode==1
 click('TWO');yield .38
 assert d.p.mode==2
 click('THREE');yield .45
 assert d.p.mode==3
 click('F');yield .45
 assert d.airname=='全园俯瞰'
 click('R');yield .45
 click('M');yield .52
 for i in range(30):
  if d.hits or d.err:break
  yield .3
 note('map',[d.menu,len(d.hits),d.err])
 assert d.menu and len(d.hits)==24 and not d.err
 photo('map')
 x,y,w,h,i=d.hits[6]
 for value in ['PRESS','RELEASE']:
  d.win.event_simulate(type='LEFTMOUSE',value=value,x=d.region.x+round((x+w)/2),y=d.region.y+round((y+h)/2))
 yield .98
 note('mouse_jump',p.site)
 assert not d.menu and p.site==3
 tap('ONE');yield .95
 note('first',p.mode);assert p.mode==1
 tap('R');yield .45
 tap('TWO');yield .99
 assert p.mode==2
 photo('third')
 before=p.position.copy()
 key('W');yield .8
 photo('step')
 ticks.clear();t=time.perf_counter()
 while time.perf_counter()-t<4.5:yield .224
 elapsed=time.perf_counter()-t;count=len(ticks)
 key('W','RELEASE');yield .5
 note('walking',{'width':d.region.width,'height':d.region.height,'draws':count,'seconds':round(elapsed,3),'draws_per_second':round(count/elapsed,2),'travel_m':round((p.position-before).length,3),'z_m':round(p.position.z,3)})
 assert (p.position-before).length>1.1
 note('display',{'direct':d.view.direct,'ready':bool(d.preview and d.preview.prepared and not d.preview.failed),'workbench_fallback':not d.view.direct})
 photo('walk')
 key('LEFT_SHIFT');key('W')
 summit=0.;t2=time.perf_counter()
 while time.perf_counter()-t2<14.2 and (p.position-before).length<43.1:
  summit=max(summit,float(p.position.z))
  if summit>3.421 and not log['report'].get('crest'):
   photo('crest');note('crest',round(summit,3))
  yield .062
 key('W','RELEASE');key('LEFT_SHIFT','RELEASE');yield .51
 photo('across')
 note('walk_bridge',{'max_height_m':round(summit,3),'delta_m':round((p.position-before).length,3),'end_z_m':round(p.position.z,3)})
 assert summit>3.422 and (p.position-before).length>41.96 and p.position.z<.2
 q=p.position.copy()
 tap('ONE');yield .23
 assert p.mode==1 and (p.position-q).length<.001
 tap('K');yield .29
 tap('K');yield .28
 photo('wheel')
 tap('K');yield .33
 photo('street')
 tap('R');yield .36
 note('handoff',list(q));tap('F');yield .52
 assert p.mode==3
 note('overview_z',p.camera.location.z)
 photo('full')
 tap('J');yield .3
 tap('K');yield .3
 assert p.site==0
 checked=[]
 for idx in range(12):
  tap('M');yield .158
  tap(['ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','ZERO','MINUS','EQUAL'][idx]);yield .165
  assert not d.menu and p.site==idx,(idx,p.site,d.menu)
  for key1,mode1 in [('ONE',1),('TWO',2),('THREE',3)]:
   tap(key1);yield .079
   assert p.mode==mode1,(idx,key1,p.mode)
   checked.append('%d-%02d'%(mode1,idx))
 note('jump_modes',len(checked));assert not d.err
 if os.environ.get('YL_CYCLES')=='1':
  tap('R');yield .4
  tap('V');yield 7.5
  photo('cycles');note('render_preview',[d.quality,d.area.spaces.active.shading.type,d.err])
  assert d.quality and d.area.spaces.active.shading.type=='RENDERED'
  tap('V');yield .8
 tap('ESC');yield .76
 w=bpy.context.window_manager.windows[0]
 for i in range(20):
  if not walk.PRESENT and not w.screen.show_fullscreen:break
  yield .36
 note('edit_view',[old_screen,w.screen.name,len(w.screen.areas),w.screen.show_fullscreen,walk.PRESENT])
 note('restored',not w.screen.show_fullscreen and len(w.screen.areas)>1)
 assert log['report']['restored']
 note('exit',walk.DRIVER==None)
 assert walk.DRIVER==None
 bpy.types.SpaceView3D.draw_handler_remove(handle,'WINDOW')
 log['result']='pass';note('complete',True)
g=run()
def tick():
 try:return next(g)
 except StopIteration:pass
 except Exception:
  log['result']='failed';traceback.print_exc();note('error',traceback.format_exc())
 bpy.ops.wm.quit_blender()
 return None
bpy.app.timers.register(tick,first_interval=.76)

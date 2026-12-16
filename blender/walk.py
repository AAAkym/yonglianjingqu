"""永联农耕园 / Blender 内的原生漫游。可从命令行或文本编辑器运行，不安装插件。"""
import bpy,sys,os,time,traceback,types,json,math
from pathlib import Path
from math import sin,cos,pi,hypot
def load_local(name):
 text=bpy.data.texts.get(name+'.py')
 path=Path(globals().get('__file__','')).resolve().parent/(name+'.py')
 src=path.read_text('utf8') if path.is_file() else text.as_string()
 mod=types.ModuleType('yl_'+name)
 mod.__file__=str(path)
 exec(compile(src,str(path),'exec'),mod.__dict__)
 return mod
nav=load_local('navigation')
motion=load_local('motion')
live=load_local('live')
try:daylight=load_local('daylight')
except Exception:daylight=None
m=nav.Map.from_file()
def geometry():
 block=bpy.data.texts.get('minimap.json')
 if block:return json.loads(block.as_string())
 path=Path(globals().get('__file__','')).resolve().parent/'data/surfaces.json'
 return json.loads(path.read_text('utf8')) if path.is_file() else {}
outline=geometry()
movement={'W','A','S','D','UP_ARROW','DOWN_ARROW','LEFT_ARROW','RIGHT_ARROW','LEFT_SHIFT','RIGHT_SHIFT','Q','E'}
DRIVER=None
PRESENT=False
def focus_area(win):
 global PRESENT
 if os.environ.get('YL_PRESENT')!='1' or getattr(win.screen,'show_fullscreen',False) or PRESENT:return False
 views=[a for a in win.screen.areas if a.type=='VIEW_3D']
 if not views:return False
 area=max(views,key=lambda a:a.width*a.height)
 region=next(r for r in area.regions if r.type=='WINDOW')
 try:
  with bpy.context.temp_override(window=win,area=area,region=region):
   res=bpy.ops.screen.screen_full_area(use_hide_panels=True)
  PRESENT='FINISHED' in res
 except RuntimeError:
  traceback.print_exc()
 return PRESENT
def reset_area():
 global PRESENT
 if not PRESENT or DRIVER:return None
 print('YLP restoring native window',flush=True)
 PRESENT=False
 win=bpy.context.window_manager.windows[0]
 views=[a for a in win.screen.areas if a.type=='VIEW_3D']
 if not views or not getattr(win.screen,'show_fullscreen',True):return None
 area=max(views,key=lambda a:a.width*a.height)
 region=next(r for r in area.regions if r.type=='WINDOW')
 try:
  with bpy.context.temp_override(window=win,area=area,region=region):
   print('YLP restore',bpy.ops.screen.screen_full_area(use_hide_panels=True),flush=True)
 except RuntimeError:traceback.print_exc()
 return None
def start_render_device():
 if bpy.context.scene.render.engine=='CYCLES':
  try:
   prefs=bpy.context.preferences.addons['cycles'].preferences
   for family in ['OPTIX','CUDA','HIP','METAL','ONEAPI']:
    try:
     prefs.compute_device_type=family;prefs.refresh_devices()
     if any(d.type==family for d in prefs.devices):
      for d in prefs.devices:d.use=(d.type==family)
      bpy.context.scene.cycles.device='GPU'
      return family
    except (TypeError,RuntimeError):pass
   bpy.context.scene.cycles.device='CPU'
  except Exception:traceback.print_exc()
 return 'CPU'
def fast(enable=True):
 layers=bpy.data.collections
 low=layers.get('12 · 行走预览植被');high=layers.get('09 · 绿化景观')
 if low and high:
  low.hide_viewport=not enable;high.hide_viewport=enable
  for label in ('稻穗近景','紫藤花序','密集灌草','农田'):
   if label in layers:layers[label].hide_viewport=enable
  for obj in bpy.context.scene.objects:
   if obj.name.startswith('紫藤.'):obj.hide_viewport=enable
   for mod in obj.modifiers:
    if mod.type=='BEVEL':mod.show_viewport=not enable
def enter_view(area,state):
 fast()
 space=area.spaces.active
 space.overlay.show_overlays=False;space.show_gizmo=False
 space.show_region_toolbar=False;space.show_region_ui=False;space.show_region_tool_header=False
 space.shading.type='SOLID'
 space.shading.color_type='MATERIAL';space.shading.light='STUDIO';space.shading.studio_light='outdoor.sl'
 space.shading.show_shadows=False;space.shading.show_cavity=False
 space.shading.background_type='VIEWPORT';space.shading.background_color=(.331,.55,.763)
 space.shading.show_object_outline=False;space.shading.show_specular_highlight=False
 space.clip_end=6200;space.clip_start=.075;space.lock_camera=False
 bpy.context.preferences.system.viewport_aa='FXAA'
 space.camera=state.camera;space.region_3d.view_perspective='CAMERA'
 space.region_3d.view_camera_zoom=29.3
 space.region_3d.view_camera_offset=(0.,0.)
 area.tag_redraw()
def overlay(self):
 import blf,gpu
 from gpu_extras.batch import batch_for_shader
 ctx=bpy.context
 if ctx.area!=self.area or not self.help and not self.menu:return
 sh=gpu.shader.from_builtin('UNIFORM_COLOR')
 gpu.state.blend_set('ALPHA')
 p=self.p;region=ctx.region
 w=region.width;h=region.height
 s=min(w/1050,h/632,1.58);s=max(.52,s)
 def draw(verts,color,indices=None,primitive='TRIS'):
  batch=batch_for_shader(sh,primitive,{"pos":verts},indices=indices)
  sh.bind();sh.uniform_float('color',color);batch.draw(sh)
 def rect(x,y,W,H,color):
  draw([(x,y),(x+W,y),(x+W,y+H),(x,y+H)],color,[(0,1,2),(2,3,0)])
 def dot(x,y,r,color):
  draw([(x,y)]+[(x+cos(pi*i/10)*r,y+sin(pi*i/10)*r) for i in range(21)],color,[(0,i+1,i+2) for i in range(20)])
 def box(x,y,W,H,r,color):
  r=min(W*.5,H*.5,r)
  v=[(x+W*.5,y+H*.5)]
  for k,(dx,dy) in enumerate([(W-r,H-r),(r,H-r),(r,r),(W-r,r)]):
   for i in range(7):
    t=(k+i/6)*pi*.5
    v.append((x+dx+r*cos(t),y+dy+r*sin(t)))
  draw(v,color,[(0,i,i+1 if i<len(v)-1 else 1) for i in range(1,len(v))])
 def text(x,y,label,size,col=(1,1,1,1)):
  blf.position(self.font,x,y,0);blf.size(self.font,max(9,int(size*s+.5)))
  blf.color(self.font,*col);blf.draw(self.font,label)
 navy=(.019,.066,.056,.93);gold=(1.,.817,.481,1);muted=(.749,.824,.774,1)
 try:
  bg=(.023,.082,.078,.889)
  self.buttons=[]
  top=h-81*s
  box(20*s,top,250*s,60*s,12*s,bg)
  dot(41*s,top+40*s,5*s,gold)
  text(55*s,top+33*s,'永联农耕园',17.4)
  text(163*s,top+35*s,'苏州 · 张家港',11.7,muted)
  caption=['','第一人称','第三人称','上帝视角'][p.mode]
  site=self.airname if p.mode==3 else '从 '+p.map.spots[p.site][0]+' 出发'
  text(35*s,top+12*s,caption+'   ·   '+site,12.7,gold)
  if self.menu:
   self.hits=[]
   W=638*s;H=471*s
   left=(w-W)*.5;btm=(h-H)*.5
   box(left,btm,W,H,14*s,navy)
   text(left+23*s,btm+431*s,'园区导览',21,gold)
   text(left+449*s,btm+433*s,'M 收起  /  点击地点前往',13,muted)
   x0=left+21*s;y0=btm+19*s
   rect(x0,y0,324*s,397*s,(.718,.775,.608,1.))
   def project(a,b):return x0+(a-141)*.247*s,y0+(1722-b)*.247*s
   gpu.state.scissor_test_set(True)
   gpu.state.scissor_set(int(x0),int(y0),int(324*s),int(397*s))
   for key,col in [('rivers',(.184,.442,.511,1)),('lake',(.184,.442,.511,1)),('walk',(.949,.908,.784,1)),('wood',(.673,.492,.288,1)),('pools',(.131,.556,.662,1))]:
    if key not in outline:continue
    layer=outline[key]
    draw([project(*q) for q in layer['verts']],col,layer['faces'])
   gpu.state.scissor_set(0,0,ctx.region.width,ctx.region.height)
   gpu.state.scissor_test_set(False)
   for i,(name,x,v,*_) in enumerate(p.map.spots):
    cx,cy=project(x,v);y=btm+(387-32.9*i)*s
    current=p.site==i
    dot(cx,cy,11*s,(.94,.561,.147,1) if current else navy)
    num=('%02d'%(i+1))
    text(cx-7*s,cy-4*s,num,11)
    if current:box(left+360*s,y-5*s,258*s,30*s,6*s,(.155,.277,.213,1))
    text(left+371*s,y+2*s,num,14,gold)
    text(left+416*s,y+2*s,name,15.2)
    self.hits.extend([(left+357*s,y-5*s,left+W-14*s,y+25*s,i),(cx-13*s,cy-13*s,cx+13*s,cy+13*s,i)])
   if p.mode!=3:
    x,y=project(*p.map.paper(p.position.x,p.position.y))
    a=p.heading
    draw([(x+16*s*sin(a+t),y+16*s*cos(a+t)) for t in [0,2.49,-2.49]],(1.,.97,.91,1),[(0,1,2)])
    draw([(x+12*s*sin(a+t),y+12*s*cos(a+t)) for t in [0,2.49,-2.49]],(.953,.323,.184,1.),[(0,1,2)])
    dot(x,y,2*s,(1.,1.,1.,1.))
   self.buttons.append((left+425*s,btm+416*s,left+W,btm+H,'M'))
   return
  if self.help:
   def button(x,y,width,hot,label,key,active=False,primary=False):
    hue=(.938,.957,.854,.992) if active else (.146,.308,.248,.984) if primary else (.085,.169,.159,.91)
    ink=(.068,.183,.155,1.) if active else (.964,.977,.927,1.)
    box(x,y,width*s,34*s,8*s,hue)
    text(x+11*s,y+12*s,hot,12.4,ink if active else gold)
    text(x+31*s,y+10.6*s,label,13.6,ink)
    self.buttons.append((x,y,x+width*s,y+34*s,key))
   x=w*.5-417.5*s;y=50*s
   box(x-7*s,y-29*s,849*s,69*s,13*s,bg)
   for k,(hot,label,key) in enumerate([('1','第一人称','ONE'),('2','第三人称','TWO'),('3','上帝视角','THREE')]):
    button(x+k*105*s,y,100,hot,label,key,p.mode==k+1 and not(p.mode==3 and self.airname=='全园俯瞰'))
   button(x+315*s,y,73,'F','全园','F',p.mode==3 and self.airname=='全园俯瞰')
   button(x+393*s,y,73,'M','地图','M',primary=True)
   button(x+471*s,y,85,'J','上一站','J')
   button(x+561*s,y,85,'K','下一站','K')
   button(x+651*s,y,73,'R','开场','R')
   button(x+729*s,y,106,'V','流畅预览' if self.quality else '光追预览','V',primary=True)
   tip='左键环绕   右键平移   滚轮缩放' if p.mode==3 else '左键看向   滚轮调距   Shift 快走'
   text(x+11*s,y-19*s,'WASD 移动    Q / E 转向    '+tip+'     H 隐藏操作    Esc 退出漫游',12.2,muted)
   text(x+676*s,y-19*s,('Cycles · '+self.device if self.quality else 'Blender · 交互预览'),12.2,gold)
 finally:gpu.state.blend_set('NONE')
def draw_avatar(self):
 if self.err:return
 try:
  if self.view.active and bpy.context.area==self.area:
   if self.preview and not self.preview.failed:
    try:self.preview.draw(bpy.context.region)
    except Exception:
     traceback.print_exc();self.preview.failed=True
     self.view.direct=False
     def recover():
      if DRIVER==self:
       self.area.spaces.active.show_object_viewport_mesh=True
       self.view.sync();self.area.tag_redraw()
      return None
     bpy.app.timers.register(recover,first_interval=.1)
   else:self.view.rig.draw()
 except Exception as e:
  self.err=str(e);traceback.print_exc()
def draw(self):
 if self.err:return
 try:overlay(self)
 except Exception as e:self.err=str(e);traceback.print_exc()
class YL_OT_walk(bpy.types.Operator):
 bl_idname='wm.yonglian_walk'
 bl_label='永联农耕园 · 开始漫游'
 bl_options={'BLOCKING'}
 def begin(self):
  global DRIVER
  import blf
  DRIVER=self
  self.menu=False;self.quality=False;self.help=True;self.drag='';self.err='';self.hits=[];self.buttons=[]
  self.font=0
  for f in [Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts/msyh.ttc',Path('/System/Library/Fonts/PingFang.ttc')]:
   if f.exists():
    n=blf.load(str(f))
    if n>=0:self.font=n;break
  self.p=motion.Pilot(bpy.context.scene,m)
  self.device=start_render_device()
  self.airname=self.p.map.spots[0][0]
  self.clock=time.perf_counter()
  enter_view(self.area,self.p)
  self.view=live.View(self.p,self.area)
  self.preview=daylight.Display(self.view) if daylight and os.environ.get('YL_SIMPLE')!='1' else None
  self.view.direct=bool(self.preview)
  if self.preview:self.area.spaces.active.show_object_viewport_mesh=False
  self.view.begin()
 def invoke(self,ctx,event):
  if DRIVER is not None:return {'CANCELLED'}
  self.area=ctx.area
  self.win=ctx.window
  self.region=next(r for r in self.area.regions if r.type=='WINDOW')
  self.begin()
  self.avatar_handle=bpy.types.SpaceView3D.draw_handler_add(draw_avatar,(self,),'WINDOW','POST_VIEW')
  self.handle=bpy.types.SpaceView3D.draw_handler_add(draw,(self,),'WINDOW','POST_PIXEL')
  self.timer=None
  def frame():
   if DRIVER!=self:return None
   if not self.area or self.area.type!='VIEW_3D':return None
   now=time.perf_counter();dt=now-self.clock;self.clock=now
   if self.p.tick(dt):self.view.sync();self.area.tag_redraw()
   return .00833 if self.p.keys or self.p.weight>0 else .022
  bpy.app.timers.register(frame,first_interval=.05)
  ctx.window_manager.modal_handler_add(self)
  print('WALK READY',self.device,self.area.width,self.area.height,flush=True)
  return {'RUNNING_MODAL'}
 def exit(self,ctx):
  global DRIVER
  DRIVER=None
  fast(False)
  if self.timer:ctx.window_manager.event_timer_remove(self.timer);self.timer=None
  if self.avatar_handle:bpy.types.SpaceView3D.draw_handler_remove(self.avatar_handle,'WINDOW');self.avatar_handle=None
  if self.handle:bpy.types.SpaceView3D.draw_handler_remove(self.handle,'WINDOW');self.handle=None
  self.view.end();self.p.keys.clear()
  if self.preview:self.preview.close()
  if self.area.type=='VIEW_3D':self.area.spaces.active.show_object_viewport_mesh=True
  if self.area and self.area.type=='VIEW_3D':
   self.area.spaces.active.show_gizmo=True
   self.area.spaces.active.show_region_toolbar=True
   self.area.tag_redraw()
  if PRESENT:bpy.app.timers.register(reset_area,first_interval=.16)
  print('WALK FINISHED',flush=True)
 def cancel(self,ctx):self.exit(ctx)
 def toggle_quality(self):
  self.quality=not self.quality
  fast(not self.quality)
  self.area.spaces.active.show_object_viewport_mesh=self.quality or not self.view.direct
  if self.quality:self.view.end()
  else:self.view.begin()
  self.area.spaces.active.shading.type='RENDERED' if self.quality else 'SOLID'
 def jump(self,i):
  self.buttons=[]
  self.menu=False;self.drag=''
  self.p.jump(i);self.airname=self.p.map.spots[self.p.site][0]
 def press(self,key):
  p=self.p
  if key=='M':
   self.buttons=[];self.hits=[]
   self.menu=not self.menu;self.drag='';p.keys.clear();return
  if key in ['J','PAGE_DOWN','K','PAGE_UP']:self.jump(p.site+(1 if key in ['K','PAGE_DOWN'] else -1));return
  if self.menu:
   if key in ['ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','ZERO','MINUS','EQUAL']:
    self.jump(['ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','ZERO','MINUS','EQUAL'].index(key))
   return
  if key in ('THREE','NUMPAD_3') and p.mode==3:
   p.air('A%02d'%p.site);self.airname=p.map.spots[p.site][0];return
  if key in ('ONE','TWO','THREE','NUMPAD_1','NUMPAD_2','NUMPAD_3'):
   p.switch(1+('ONE','TWO','THREE','NUMPAD_1','NUMPAD_2','NUMPAD_3').index(key)%3)
   if p.mode==3:self.airname=p.map.spots[p.site][0]
  elif key=='F':p.air('G00');self.airname='全园俯瞰'
  elif key=='R':p.reset();self.airname=p.map.spots[0][0]
  elif key=='H':self.help=not self.help
  elif key=='V':self.toggle_quality()
  elif key in movement:p.keys.add(key)
 def modal(self,ctx,event):
  t=event.type;value=event.value
  if self.area not in list(ctx.screen.areas) or self.area.type!='VIEW_3D':
   self.exit(ctx);return {'FINISHED'}
  if (t=='F12' or t=='S' and event.ctrl) and value=='PRESS':
   self.exit(ctx)
   if t=='F12':bpy.ops.render.render('INVOKE_DEFAULT')
   else:bpy.ops.wm.save_as_mainfile('INVOKE_DEFAULT')
   return {'FINISHED'}
  if t=='ESC' and value=='PRESS':
   if self.menu:self.menu=False;self.area.tag_redraw();return {'RUNNING_MODAL'}
   self.exit(ctx);return {'FINISHED'}
  if t=='WINDOW_DEACTIVATE':
   self.p.keys.clear();self.drag='';return {'PASS_THROUGH'}
  if t=='TIMER':return {'PASS_THROUGH'}
  x=event.mouse_x-self.region.x;y=event.mouse_y-self.region.y
  if t in {'LEFTMOUSE','RIGHTMOUSE','MIDDLEMOUSE'} and value=='RELEASE':self.drag=''
  if t in movement and value=='RELEASE':self.p.keys.discard(t)
  if t in {'LEFTMOUSE','RIGHTMOUSE','MIDDLEMOUSE','WHEELUPMOUSE','WHEELDOWNMOUSE'} and not 0<=x<=self.region.width:return {'PASS_THROUGH'}
  if t in {'LEFTMOUSE','RIGHTMOUSE','MIDDLEMOUSE','WHEELUPMOUSE','WHEELDOWNMOUSE'} and not 0<=y<=self.region.height:return {'PASS_THROUGH'}
  if t in {'LEFTMOUSE','RIGHTMOUSE','MIDDLEMOUSE'} and value=='PRESS':
   if t=='LEFTMOUSE' and (self.menu or self.help):
    for a,b,c,d,k in self.buttons:
     if a<=x<=c and b<=y<=d:
      self.drag='';self.press(k);self.view.sync();self.area.tag_redraw()
      return {'RUNNING_MODAL'}
   if self.menu:
    for a,b,c,d,i in self.hits:
     if a<=x<=c and b<=y<=d:self.jump(i);break
   else:self.drag=t;self.mouse=(x,y)
  elif t=='MOUSEMOVE':
   if not self.drag or self.menu:return {'PASS_THROUGH'}
   dx=x-self.mouse[0];dy=y-self.mouse[1];self.mouse=x,y
   if self.drag=='LEFTMOUSE' or self.p.mode!=3:self.p.orbit(dx,dy)
   else:self.p.pan(dx,dy)
  elif t in ['WHEELUPMOUSE','WHEELDOWNMOUSE'] and not self.menu:self.p.zoom(1 if t=='WHEELUPMOUSE' else -1)
  elif value=='PRESS':
   if event.ctrl or event.alt or t.startswith('F') and t[1:].isdigit():return {'PASS_THROUGH'}
   if not event.is_repeat:self.press(t)
  self.view.sync();self.area.tag_redraw()
  return {'RUNNING_MODAL'}
def start():
 if bpy.app.background:return None
 context=bpy.context
 if not context.window_manager.windows:return .35
 win=context.window_manager.windows[0]
 if focus_area(win):return .36
 areas=[a for a in win.screen.areas if a.type=='VIEW_3D']
 if not areas:return .48
 area=max(areas,key=lambda a:a.width*a.height);r=next(r for r in area.regions if r.type=='WINDOW')
 if hasattr(bpy.types,'YL_OT_walk'):
  try:bpy.utils.unregister_class(bpy.types.YL_OT_walk)
  except Exception:pass
 bpy.utils.register_class(YL_OT_walk)
 with context.temp_override(window=win,area=area,region=r):
  bpy.ops.wm.yonglian_walk('INVOKE_DEFAULT')
 return None
if __name__=='__main__' and not bpy.app.background:
 bpy.app.timers.register(start,first_interval=.5)

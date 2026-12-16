"""Animate the editable visitor and a real camera on a Blender timeline, or resume rendering."""
import sys,bpy,json,os,time,math,argparse
from math import sin,cos,pi,atan2,atan,ceil
from pathlib import Path
from mathutils import Vector as V
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'blender'))
import navigation,motion
from devices import cycles
parser=argparse.ArgumentParser()
parser.add_argument('--make',action='store_true')
parser.add_argument('--pack',action='store_true')
parser.add_argument('--width',default=1920,type=int)
parser.add_argument('--samples',default=28,type=int)
parser.add_argument('--interval',default=0.,type=float)
parser.add_argument('--frames',default='')
parser.add_argument('--start',type=int,default=0)
parser.add_argument('--end',type=int,default=0)
parser.add_argument('--dir',default='.runtime/cut50')
parser.add_argument('--name',default='永联农耕园·成片工程.blend')
a=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
s=bpy.context.scene
def setup():
 engine=cycles(s,a.samples)
 s.render.resolution_x=a.width;s.render.resolution_y=round(a.width*9/16);s.render.fps=24;s.render.fps_base=1
 s.view_settings.exposure=.46;s.render.use_persistent_data=True
 s.cycles.use_animated_seed=False;s.cycles.seed=53
 s.cycles.use_adaptive_sampling=True
 s.cycles.adaptive_threshold=.025 if a.samples>16 else .041
 s.cycles.adaptive_min_samples=min(8,max(3,a.samples//4))
 s.render.use_motion_blur=False
 s.render.use_file_extension=True
 s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.image_settings.compression=16
 s.render.use_overwrite=False;s.render.use_placeholder=False
 s.render.filepath='//renders/film/yl_'
 print('YLF',engine,bpy.app.version_string,s.render.resolution_x,s.cycles.samples,flush=True)
setup()
fps=s.render.fps
m=navigation.Map.from_file()
cams={o.name[:3]:o for o in s.objects if o.type=='CAMERA'}
def pt(x,v,z=0):
 a,b=m.world(x,v);return V((a,b,z))
def point(p):
 x,h,v,u,H,VV,f=p
 eye=pt(x,v,h);look=pt(u,VV,H);return eye,look-eye,f
def air(p,q,t):
 return point([a+(b-a)*t for a,b in zip(p,q)])
def walkpose(actor,p,yaw,travel,slope):
 # Analytic sagittal two-bone solve for each leg, with the support foot planted on the slope.
 from math import asin,acos,atan2,sqrt
 clamp=lambda q:max(-1,min(q,1))
 period=1.418
 t=travel*2*pi/period
 actor.pose(p,yaw,travel*1.51/period,1.)
 L1=math.hypot(.399,.022);L2=math.hypot(.383,.016)
 b1=atan2(.022,.399);b2=atan2(-.016,.383)
 legs=[];lower=.016+.029*sin(t)**2
 for sign,side in [(-1,'左'),(1,'右')]:
  u=t+(0 if sign>0 else pi);swing=max(0.,cos(u))
  y=period*.238*(sin(u) if swing>0 else 2*asin(sin(u))/pi)
  pitch=atan(slope)+.239*sin(u)*swing
  toe=.085*swing**1.22+max(0.,-.105*(pitch-atan(slope)))
  z=slope*y+toe
  lower=max(lower,.782-z-sqrt(max(.01,(L1+L2-.002)**2-y*y)))
  legs.append((side,y,z,pitch))
 actor.root.location.z-=.026*(.15+cos(2*t))+lower
 for side,y,z,pitch in legs:
  d=.782-z-lower
  r=math.hypot(d,y)
  a=atan2(y,d)+acos(clamp((r*r+L1*L1-L2*L2)/(2*r*L1)))
  b=atan2(y,d)-acos(clamp((r*r+L2*L2-L1*L1)/(2*r*L2)))
  upper=a-b1;knee=b-a-b2+b1
  actor.parts[side+'胯'].rotation_euler.x=upper
  actor.parts[side+'膝'].rotation_euler.x=knee
  actor.parts[side+'脚'].rotation_euler.x=pitch-upper-knee
# Frame-accurate shot durations. Local speeds, times and virtual camera heights are directorial choices.
shots=[
 ('01 · 牛岛与摩天轮',96,'air'),
 ('02 · 低飞掠过白桥',84,'air'),
 ('03 · 北门',72,'ground'),
 ('04 · 跟随游客上桥',108,'follow'),
 ('05 · 在桥上看牛岛',96,'walk'),
 ('06 · 抬头看摩天轮',72,'ground'),
 ('07 · 临水作坊',84,'ground'),
 ('08 · 河道与院落',72,'air'),
 ('09 · 儿童水寨与水上乐园',60,'air'),
 ('10 · 文体馆与阳光草坪',60,'air'),
 ('11 · 西门游船码头',60,'air'),
 ('12 · 紫藤长廊',60,'ground'),
 ('13 · 百鸟园',60,'air'),
 ('14 · 观光小火车',60,'ground'),
 ('15 · 林下营地',72,'air'),
 ('16 · 正北全园',84,'air')]
N=sum(row[1] for row in shots)
def bridge_pos(progress):
 u,v,U,V1,w,h=m.spans[0]
 p=pt(u+(U-u)*progress,v+(V1-v)*progress)
 p.z=m.floor(p.x,p.y)
 d=pt(u,v)-pt(U,V1)
 return p,atan2(d.x,d.y),d.length
def shot(which,t,frame,actor,cam):
 u=t*.54+.46*t*t*(3-2*t)
 if which==0:
  return air(m.spots[0][-1],(807,44.31,752,493,6.2,492,34.3),u)
 if which==1:
  return air((762,11.41,747,651,3.3,607,30.2),(739,5.18,688,656,2.41,613,29.6),u)
 if which==2:
  x,y,z,yaw=m.land(1)
  dis=4.5*u-3.25
  p=V((x,y,1.732+.069*cos(u*2.4)))+motion.unit(yaw)*dis+motion.unit(yaw+pi/2)*(.768-u*.917)
  focal=pt(791,324,2.761)
  return p,focal-p,46.2+u*6.28
 if which==3:
  distance=t*7.272
  p,heading,L=bridge_pos(.985-distance/m.bridges[0][4])
  slope=3.38*2.52*pi/L*sin(pi*(.015+distance/L))**1.52*cos(pi*(.015+distance/L))
  walkpose(actor,p,heading,distance,slope)
  behind=4.995+.386*cos(t*2.051)
  lateral=.773*(1-t)
  d=motion.unit(heading)
  eye=p-d*behind+motion.unit(heading+pi/2)*lateral
  eye.z=p.z+2.35-.23*sin(pi*t)
  target=p+d*.997+V((0,0,1.445+.094*u))
  return eye,target-eye,45.49
 if which==4:
  p,yaw,L=bridge_pos(.577-.193*t)
  eye=p+V((0.,0.,1.661+.014*cos(4*pi*6.79*t/1.58)))
  pivot=pt(443,499,16.6)
  yaw1=atan2(pivot.x-eye.x,pivot.y-eye.y)
  slope=math.atan2(pivot.z-eye.z,math.hypot(eye.x-pivot.x,eye.y-pivot.y))
  return eye,motion.unit(yaw+(yaw1-yaw)*(.192+.808*u),-.06*(1-u)+slope*u),55.2-u*11.46
 if which==5:
  x,y,z,yaw=m.land(2)
  eye=V((x,y,1.723))+motion.unit(yaw)*(.851+u*2.816)+motion.unit(yaw+pi/2)*(-1.199+u*1.78)
  return eye,pt(443,499,16.82+u*5.93)-eye,55.4
 if which==6:
  x,y,z,yaw=m.land(3)
  eye=V((x,y,1.703+.019*cos(u*4)))-motion.unit(yaw)*(2.521-5.342*t)+motion.unit(yaw+pi/2)*(.461-.815*u)
  return eye,motion.unit(yaw-.269+u*.421,.034+.023*cos(u*pi)),51.9
 if which==7:
  return air((837,22.6,1161,1008,5,934,31.28),(765,40.6,1120,995,3.7,936,32.869),u)
 if which==8:
  return air((967,34.6,678,1006,3.64,517,40.28),(910,47.77,641,1040,3.61,520,40.61),u)
 if which==9:
  return air((707,34.83,929,862,3.54,712,36.32),(726,31.42,941,909,3.83,734,35.16),u)
 if which==10:
  return air((579,23.64,797,442,2.31,665,30.78),(615,19.37,766,450,2.54,655,27.62),u)
 if which==11:
  return air((432,1.652,1028,481,1.92,983,50.87),(438,1.661,1022.5,492,2.16,974,53.12),u)
 if which==12:
  return air((552,20.46,1293,493,5.84,1232,32.91),(525,25.83,1304,493,5.14,1230,34.89),u)
 if which==13:
  return air((670,2.577,1136,699,1.62,1153,36.11),(676,2.532,1131,709,1.36,1149,34.91),u)
 if which==14:
  return air((850,3.814,1510,819,1.72,1465,34.6),(835,13.729,1521,819,2.135,1468,41.2),u)
 return air((530,836,1604,804,0,931,50.61),(819,1040,1270,819,0,936,49),u)
def key(obj,field,frame):obj.keyframe_insert(data_path=field,frame=frame)
def make():
 s.frame_start=1;s.frame_end=N
 for obj in s.objects:
  if obj.name.startswith(('A04 · 轮缘','吊点 ','彩色风车 · 12','旋转木马 · 转台')):
   if obj.animation_data and obj.animation_data.action:
    for fc in obj.animation_data.action.fcurves:
     if fc.data_path=='rotation_axis_angle' and fc.array_index==0:
      fc.extrapolation='LINEAR'
   elif obj.name.startswith('彩色风车'):
    for fr in (1,N):
     obj.rotation_axis_angle[0]=.196*(fr-1)/fps
     obj.keyframe_insert(data_path='rotation_axis_angle',index=0,frame=fr)
    for fc in obj.animation_data.action.fcurves:
     for k in fc.keyframe_points:k.interpolation='LINEAR'
 cam=bpy.data.objects.new('影片主镜头 · 01 至 16',cams['A00'].data.copy())
 cam.data.name='连续航拍与步行 · 相机参数'
 s.collection.objects.link(cam);s.camera=cam
 cam.data.background_images.clear()
 cam.data.clip_start=.061;cam.data.clip_end=6500
 actor=motion.Hiker(s)
 curves=[]
 for child in actor.parts.values():child.hide_viewport=False;child.hide_render=False
 for i in range(len(shots)):
  s.timeline_markers.new(shots[i][0],frame=1+sum(r[1] for r in shots[:i]))
 frame=1;data=[]
 fog=s.node_tree.nodes['空气透视强度'].inputs[1]
 for i,(label,length,kind) in enumerate(shots):
  first=frame;last=frame+length-1;show=kind=='follow'
  for child in actor.parts.values():
   child.hide_render=not show;child.hide_viewport=not show
   key(child,'hide_render',first);key(child,'hide_viewport',first)
  for fi in (first,last):
   fog.default_value=.12 if i==len(shots)-1 else .47;fog.keyframe_insert(data_path='default_value',frame=fi)
   s.view_settings.exposure=1.037 if i==11 else .648 if i in (12,13) else .46
   s.view_settings.keyframe_insert(data_path='exposure',frame=fi)
  for j in range(length):
   t=j/(length-1)
   eye,d,fov=shot(i,t,frame,actor,cam)
   motion.aim(cam,eye,d,fov)
   cam.data.clip_start=min(6.31,max(.073,eye.z*.014))
   if eye.z<3.88:cam.data.clip_start=.063
   for field in ['location','rotation_euler']:key(cam,field,frame)
   for field in ['lens','clip_start']:key(cam.data,field,frame)
   if show:
    for field in ['location','rotation_euler']:key(actor.root,field,frame)
    for child in actor.parts.values():key(child,'rotation_euler',frame)
   frame+=1
  data.append(dict(label=label,mode=kind,first=first,last=last,in_s=round((first-1)/fps,3),out_s=round(last/fps,3)))
 for item in [cam,cam.data,s,s.node_tree,actor.root,*actor.parts.values()]:
  if not item.animation_data or not item.animation_data.action:continue
  for fc in item.animation_data.action.fcurves:
   for k in fc.keyframe_points:
    k.interpolation='CONSTANT' if ('hide_' in fc.data_path or item==s.node_tree or item==s) else 'LINEAR'
 for area in bpy.context.screen.areas if bpy.context.screen else []:
  if area.type=='VIEW_3D':area.spaces.active.camera=cam
 s.frame_set(1)
 s['漫游影片']='16 个实景取材镜头，24 帧每秒。角色、镜头、轮体可以在时间轴编辑。'
 bpy.context.preferences.filepaths.save_version=0
 manifest={'fps':fps,'frames':N,'seconds':N/fps,'scenes':data}
 (root/'renders/镜头表.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),'utf8')
 print('YLF timelines',N,N/fps,flush=True)
 if a.pack:
  bpy.ops.wm.save_as_mainfile(filepath=str(root/a.name),compress=True,relative_remap=True)
  print('YLF saved',a.name,flush=True)
if a.make:make()
dest=root/a.dir;dest.mkdir(exist_ok=True,parents=True)
def proof(f):
 s.frame_set(f);s.render.filepath=str(dest/('yl_%04d.png'%f))
 started=time.monotonic()
 bpy.ops.render.render(write_still=True)
 print('YLF proof',f,round(time.monotonic()-started,3),flush=True)
if a.frames:
 for f in a.frames.split(','):proof(int(f))
if a.start:
 assert s.frame_end==N and len(s.timeline_markers)==len(shots),'Use the film project matching the shot list.'
 s.render.filepath=str(dest/'yl_')
 s.frame_start=a.start;s.frame_end=a.end or N
 dest.mkdir(exist_ok=True,parents=True)
 print('YLF sequence',s.frame_start,s.frame_end,flush=True)
 before=time.monotonic()
 def progress(scene):
  print('YLF frame',scene.frame_current,round(time.monotonic()-before,2),flush=True)
  if a.interval>0:time.sleep(a.interval)
 bpy.app.handlers.render_write.append(progress)
 bpy.ops.render.render(animation=True)
 print('YLF sequence complete',flush=True)

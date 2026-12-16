"""Runtime math shared between the native viewer and the Cycles camera rig."""
from math import sin,cos,pi,atan2,radians,hypot,tan,atan,sqrt,exp
from mathutils import Vector as V
import bpy
Z=V((0,0,1))
def clip(v,lo,hi):return max(lo,min(v,hi))
def unit(yaw,pitch=0.):return V((sin(yaw)*cos(pitch),cos(yaw)*cos(pitch),sin(pitch)))
def aim(cam,p,d,fov=None):
 cam.location=p
 cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
 if fov!=None:cam.data.lens=cam.data.sensor_width/(2*(16/9)*tan(radians(fov)*.5))
def yawpitch(cam):
 d=cam.rotation_euler.to_quaternion()@V((0.,0.,-1.))
 return atan2(d.x,d.y),atan2(d.z,hypot(d.x,d.y))
def copy_view(camera,ref):
 camera.location=ref.location;camera.rotation_euler=ref.rotation_euler
 camera.data.lens=ref.data.lens
class Hiker:
 def __init__(self,scene):
  self.root=scene.objects['游客 · 根节点']
  self.parts={o.name[4:]:o for o in scene.objects if o.name.startswith('T · ')}
  self.shown=None
 def show(self,on):
  if self.shown==on:return
  for o in self.parts.values():
   o.hide_viewport=not on;o.hide_render=not on
  self.shown=on
 def pose(self,pos,heading,dist=0.,weight=0.):
  # Mid stance near phase=0. Two steps per sine cycle, moving with distance, not frame rate.
  t=dist*2*pi/1.51
  lift=.026*weight*(.15+cos(t*2))
  self.root.location=(pos[0],pos[1],pos[2]+lift)
  self.root.rotation_euler.z=-heading
  p=self.parts
  p['躯干'].rotation_euler=(-.064*weight,.024*sin(t)*weight,.089*sin(t)*weight)
  for sign,side in [(-1,'左'),(1,'右')]:
   a=t+(pi if sign<0 else 0)
   upper=.414*sin(a+.13)*weight+.101*max(0,cos(a))*weight
   lower=-(.107+.749*max(0,cos(a+.26))**1.74)*weight
   p[side+'胯'].rotation_euler.x=upper
   p[side+'膝'].rotation_euler.x=lower
   p[side+'脚'].rotation_euler.x=-upper-lower+.198*sin(a)*weight-.321*max(0,cos(a+.52))*weight
   p[side+'肩'].rotation_euler.x=-.337*sin(a)*weight
   p[side+'肘'].rotation_euler.x=(.337-.184*sin(a))*weight
def chase(cam,m,pos,yaw,pitch=-.193,distance=4.36,fov=47.):
 # Shorten boom at main walls, lift the eye over the back of the stone arch.
 p=V(pos);u=unit(yaw)
 d=distance;h=pos[2]+2.45
 for i in range(1,24):
  q=p-u*distance*i/23.
  if m.blocked(q.x,q.y,.244) and i>4:
   d=max(.87,distance*(i-1)/23.);break
  deck=m.bridge(q.x,q.y)
  if deck!=None and deck>0:h=max(h,deck+1.85)
 eye=p-u*d;eye.z=h
 pitch+=atan2(-1.08,d+.84)-atan2(-1.08,distance+.84)
 aim(cam,eye,unit(yaw,pitch),fov)
class Pilot:
 def __init__(self,scene,m):
  self.scene=scene;self.map=m
  self.cams={o.name[:3]:o for o in scene.objects if o.type=='CAMERA' and len(o.name)>=3 and o.name[1:3].isdigit()}
  name='漫游 · 现场镜头'
  obj=scene.objects.get(name)
  if not obj:
   obj=bpy.data.objects.new(name,self.cams['A00'].data.copy())
   self.cams['A00'].users_collection[0].objects.link(obj)
  self.render_camera=obj;self.camera=obj;self.camera.data.clip_start=.07;self.camera.data.clip_end=6100
  self.hiker=Hiker(scene);self.keys=set();self.mode=3;self.travel=0
  self.weight=0;self.boom=4.36;self.site=0;self.fov=50
  self.jump(0)
 def mist(self):
  node=self.scene.node_tree.nodes.get('空气透视强度') if self.scene.node_tree else None
  if node:node.inputs[1].default_value=.12 if self.mode==3 and self.dist>780 else .47
 def air(self,name):
  self.mode=3;self.hiker.show(False);self.weight=0
  cam=self.camera
  copy_view(cam,self.cams[name])
  self.az,self.el=yawpitch(cam)
  if name.startswith('G'):
   self.dist=cam.location.z/max(.02,-sin(self.el))
  else:
   x,_,v,a,_,b,_=self.map.spots[self.site][-1]
   self.dist=hypot(x-a,v-b)*self.map.s/max(.1,cos(self.el))
  self.target=cam.location+unit(self.az,self.el)*self.dist
  self.scene.camera=self.render_camera;self.keys.clear();self.mist()
 def reset(self):
  self.mode=3;self.jump(0)
 def jump(self,index):
  self.keys.clear();self.site=index%len(self.map.spots)
  x,y,z,yaw=self.map.land(self.site)
  self.position=V((x,y,z));self.heading=yaw
  self.pitch=yawpitch(self.cams['F%02d'%self.site])[1]
  self.chase_pitch=yawpitch(self.cams['T%02d'%self.site])[1]
  self.weight=0;self.travel=0;self.boom,self.follow_fov={2:(7.54,60),4:(5.55,54),5:(6.823,55),9:(6.517,55)}.get(self.site,(4.36,47));self.fov=50.
  if self.mode==3:self.air('A%02d'%self.site)
  else:self.update()
 def switch(self,mode):
  self.keys.clear()
  if self.mode==mode:return
  if mode==3:
   self.air('A%02d'%self.site)
   return
  self.mode=mode;self.weight=0.
  self.update();self.mist()
 def orbit(self,dx,dy):
  if self.mode==3:
   self.az-=dx*.005
   self.el=clip(self.el+dy*.004,-pi*.499,-.046)
  else:
   self.heading+=dx*.004
   if self.mode==1:self.pitch=clip(self.pitch+dy*.0038,-1.34,1.42)
   else:self.chase_pitch=clip(self.chase_pitch+dy*.0035,-.78,.158)
  self.update()
 def pan(self,dx,dy):
  if self.mode!=3:return
  self.target+=(unit(self.az)*(-dy)-unit(self.az+pi/2)*dx)*self.dist*.0015
  self.target.z=clip(self.target.z,0.,29.)
  self.update()
 def zoom(self,n):
  if self.mode==3:
   self.dist=clip(self.dist*(.837**n),7.8,1725);self.mist()
  elif self.mode==2:self.boom=clip(self.boom*(.899**n),2.1,9.2)
  else:self.fov=clip(self.fov-3*n,29,75)
  self.update()
 def tick(self,dt):
  keys=self.keys
  a=float(bool({'W','UP_ARROW'}&keys))-float(bool({'S','DOWN_ARROW'}&keys))
  b=float(bool({'D','RIGHT_ARROW'}&keys))-float(bool({'A','LEFT_ARROW'}&keys))
  turn=float('E' in keys)-float('Q' in keys)
  fast='LEFT_SHIFT'in keys or 'RIGHT_SHIFT'in keys
  if a==b==turn==0 and self.weight<=.002:return False
  dt=clip(dt,.001,.112)
  if self.mode==3:
   self.az+=dt*turn*1.225
   v=unit(self.az)*a+unit(self.az+pi/2)*b
   if v.length>.01:self.target+=v.normalized()*dt*max(6.2,self.dist*.383)*(2.44 if fast else 1)
  else:
   self.heading+=dt*turn*1.486
   v=unit(self.heading)*a+unit(self.heading+pi/2)*b
   moving=False
   if v.length>.01:
    d=v.normalized()*dt*(3.8 if fast else 1.66)
    q=V(self.map.move(self.position,d.x,d.y))
    delta=(q-self.position).length
    if delta>.0004:
     self.travel+=delta*(-1 if a<0 else 1);self.position=q;moving=True
   self.weight+=((1. if moving else 0.)-self.weight)*(1-exp(-dt*14))
   if self.weight<.002:self.weight=0
  self.update();return True
 def update(self):
  self.hiker.show(self.mode==2)
  if self.mode==3:
   d=unit(self.az,self.el)
   eye=self.target-d*self.dist
   if eye.z<2.35:eye.z=2.35
   aim(self.camera,eye,self.target-eye)
  elif self.mode==1:
   aim(self.camera,self.position+Z*1.662,unit(self.heading,self.pitch),self.fov)
  else:
   self.hiker.pose(self.position,self.heading,self.travel,self.weight)
   chase(self.camera,self.map,self.position,self.heading,self.chase_pitch,self.boom,self.follow_fov)

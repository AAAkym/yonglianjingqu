"""Workbench viewport camera. Update view matrices without reevaluating the whole park.
The visitor pass draws the actual Blender rig meshes in POST_VIEW using current joint transforms.
Switching to Cycles commits the pose and camera to native objects for path tracing.
"""
from mathutils import Vector as V, Euler, Matrix
from math import sin,cos,pi
from types import SimpleNamespace as NS
import bpy
class Rig:
 def __init__(self,actor):
  self.native=actor
  self.base={n:node.location.copy() for n,node in actor.parts.items()}
  self.parents={n:node.parent.name[4:] if node.parent!=actor.root else '' for n,node in actor.parts.items()}
  self.root=NS(location=V(),rotation_euler=Euler())
  self.parts={n:NS(rotation_euler=Euler()) for n in self.base}
  self.mats={}
  self.batches={};self.shader=None
  self.shown=False
 def show(self,enabled):self.shown=enabled
 def pose(self,*args):
  type(self.native).pose(self,*args)
  self.mats={'':Matrix.Translation(self.root.location)@Euler(self.root.rotation_euler).to_matrix().to_4x4()}
  def matrix(n):
   if n not in self.mats:
    self.mats[n]=matrix(self.parents[n])@Matrix.Translation(self.base[n])@Euler(self.parts[n].rotation_euler).to_matrix().to_4x4()
   return self.mats[n]
  for name in self.parts:matrix(name)
 def create(self,linear=False):
  import gpu,numpy as np
  from gpu_extras.batch import batch_for_shader
  self.shader=gpu.shader.from_builtin('SMOOTH_COLOR')
  for name,node in self.native.parts.items():
   mesh=node.data
   mesh.calc_loop_triangles()
   xyz=np.empty((len(mesh.vertices),3),'f');mesh.vertices.foreach_get('co',xyz.ravel())
   normals=np.empty_like(xyz);mesh.vertices.foreach_get('normal',normals.ravel())
   light=np.maximum(0,normals@np.array([-.515,-.43,.74]))
   idx=np.empty((len(mesh.loop_triangles),3),'i');mesh.loop_triangles.foreach_get('vertices',idx.ravel())
   mats=np.array([tuple(m.diffuse_color[:3]) for m in mesh.materials])
   colors=np.empty((len(idx)*3,4),'f')
   colors[:,:3]=np.repeat(mats[[tr.material_index for tr in mesh.loop_triangles]],3,axis=0)
   colors[:,:3]*=(.35+.62*light[idx.ravel(),None]);colors[:,:3]=np.clip(colors[:,:3],0,1)**(.892 if linear else .47)
   colors[:,3]=1.
   self.batches[name]=batch_for_shader(self.shader,'TRIS',{'pos':xyz[idx.ravel()],'color':colors})
  self.shadow=batch_for_shader(self.shader,'TRIS',{'pos':[(0,0,.02)]+[(.34*cos(i*pi/10),.21*sin(i*pi/10),.02) for i in range(21)],'color':[(.04,.03,.02,.56)]+[(.04,.03,.02,0.)]*21},indices=[(0,i+1,i+2) for i in range(20)])
 def draw(self,linear=False):
  if not self.shown or not self.mats:return
  import gpu
  if not self.shader:self.create(linear)
  gpu.state.depth_test_set('LESS_EQUAL');gpu.state.depth_mask_set(True)
  try:
   self.shader.bind()
   for label,batch in self.batches.items():
    with gpu.matrix.push_pop():
     gpu.matrix.multiply_matrix(self.mats[label]);batch.draw(self.shader)
   gpu.state.depth_mask_set(False);gpu.state.blend_set('ALPHA')
   with gpu.matrix.push_pop():
    gpu.matrix.multiply_matrix(self.mats['']);self.shadow.draw(self.shader)
  finally:
   gpu.state.blend_set('NONE');gpu.state.depth_mask_set(False);gpu.state.depth_test_set('NONE')
class View:
 def __init__(self,p,area):
  self.p=p;self.area=area;self.native=p.hiker
  self.rig=Rig(self.native)
  self.space=area.spaces.active
  self.active=False
  self.camera=NS(location=V(),rotation_euler=Euler(),data=NS(lens=42.,sensor_width=36.))
 def begin(self):
  if self.active:return
  p=self.p;cam=p.render_camera
  self.camera.location=cam.location.copy();self.camera.rotation_euler=cam.rotation_euler.copy();self.camera.data.lens=cam.data.lens
  self.active=True;self.native.show(False);p.hiker=self.rig;p.camera=self.camera
  r=self.space.region_3d
  r.view_perspective='PERSP';r.view_distance=.1
  p.update();self.sync()
 def sync(self):
  if not self.active or getattr(self,'direct',False):return
  r=self.space.region_3d;cam=self.camera
  q=cam.rotation_euler.to_quaternion()
  lens=max(1.,min(250.,2*cam.data.lens))
  if abs(self.space.lens-lens)>.0001:self.space.lens=lens
  near=max(.058,min(9.6,cam.location.z*.016)) if self.p.mode==3 else .068
  if abs(self.space.clip_start-near)>.0001:self.space.clip_start=near
  r.view_rotation=q;r.view_location=V(cam.location)+q@V((0.,0.,-r.view_distance))
 def end(self):
  if not self.active:return
  self.active=False
  p=self.p;p.camera=p.render_camera;p.hiker=self.native
  p.camera.location=self.camera.location;p.camera.rotation_euler=self.camera.rotation_euler;p.camera.data.lens=self.camera.data.lens
  p.update()
  self.space.camera=p.camera
  self.space.region_3d.view_perspective='CAMERA'

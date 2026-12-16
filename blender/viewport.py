"""Low cost moving geometry for Workbench. The alternative collection is never rendered."""
from meshlib import *
from random import Random
import numpy as np
PRE='12 · 行走预览植被'
def merged(proto,objects,label):
 # Only 1 draw item per species. Native 3D crowns, no billboard textures.
 cells={}
 for o in objects:
  key=int(o.location.x//135),int(o.location.y//135)
  cells.setdefault(key,[]).append(o)
 for k,items in cells.items():
  xyz=np.array(proto.verts,'f');N=len(items);n=len(xyz)
  scl=np.array([o.scale[:] for o in items],'f')
  angles=np.array([o.rotation_euler.z for o in items],'f');s=np.sin(angles);c=np.cos(angles)
  p=xyz[None,:,:]*scl[:,None,:]
  a=p[:,:,0]*c[:,None]-p[:,:,1]*s[:,None]
  p[:,:,1]=p[:,:,0]*s[:,None]+p[:,:,1]*c[:,None]
  p[:,:,0]=a
  loc=np.array([o.location[:] for o in items],'f')
  anchor=loc.mean(axis=0);p+=(loc-anchor)[:,None,:]
  # Calculate varying face arities and loop offsets in the shared vertex array.
  size=np.array([len(f) for f in proto.faces],'i')
  corners=np.array([j for f in proto.faces for j in f],'i')
  arity=np.tile(size,N)
  offsets=np.empty_like(arity);offsets[0]=0
  np.cumsum(arity[:-1],dtype='i',out=offsets[1:])
  vert_ix=(corners[None,:]+np.arange(N,dtype='i')[:,None]*n).ravel()
  me=bpy.data.meshes.new(label)
  me.vertices.add(n*N);me.vertices.foreach_set('co',p.reshape(-1))
  me.loops.add(len(vert_ix));me.loops.foreach_set('vertex_index',vert_ix)
  me.polygons.add(len(arity));me.polygons.foreach_set('loop_start',offsets)
  for tag in proto.mats:me.materials.append(material(tag))
  me.polygons.foreach_set('use_smooth',np.tile(np.array(proto.smooth,dtype=bool),N))
  me.polygons.foreach_set('material_index',np.tile(np.array(proto.ids,'i'),N))
  me.update(calc_edges=True)
  o=put(bpy.data.objects.new(label,me),PRE);o.location=anchor;o.hide_render=True
  o['用途']='仅交互预览。正式渲染由 09 绿化景观代替。'
def visual():
 scene=bpy.context.scene
 scene.display.shading.light='STUDIO'
 scene.display.shading.color_type='MATERIAL'
 for m in bpy.data.materials:
  if not m.use_nodes:continue
  m.diffuse_color=tuple(min(1.,q*1.52+.0065) for q in m.diffuse_color[:3])+(1.,)
 for label,tone in [('湖水','558b98'),('泳池','47bfd0'),('沿岸草地','90a358'),('牧场草坪','96a45c'),('蓝玻','587888'),('幕墙','425e72'),('桥面石','e3dcd1')]:
  if label in MATERIALS:MATERIALS[label].diffuse_color=rgb(tone)
def create():
 trees=zone('09 · 绿化景观')
 source=list(trees.all_objects)
 rng=Random(4093);r=rng.uniform
 for n,name in enumerate(['香樟','杨树','梧桐','松针','柳树','林下灌木','盆栽','沿径草丛','岸边草本']):
  objects=[o for o in source if o.name.startswith(name)]
  if not objects:continue
  if n>=7:objects=objects[::3]
  b=Batch('行走预览 · '+name,PRE)
  if n<5:
   b.rod((0,0,-.05),(0,0,6.718),.286,'树皮',6,.105)
   color=[['37532a','4f7133','496637'],['5d7433','789247','6c813b'],['806635','b07735','907e3c'],['2b4026','3d522f','2d5035'],['566c37','7c9548','667936']][n]
   radius=[1.,.83,1.,.66,1.14][n]
   for k in range(8):
    h=[5.562,6.34,6.311,6.855,7.232,7.563,8.487,9.151][k]
    ax=k*2.393+n*.511
    dest=polar((2.94-.359*k)*radius,ax,h)
    b.rod((0,0,2.093+k*.471),dest,.139,'树皮',4,.043,caps=False)
    b.ball(dest,2.24*radius*r(.91,1.13),2.61*radius*r(.84,1.04),r(1.7,2.4),color[k%3],6,4,ax)
    b.ball(dest+polar(1.234,ax+.637,.72),1.59*radius,1.41*radius,1.37,color[(k+1)%3],5,3,ax)
  elif n==5:
   b.ball((.0,.0,.442),.665,.687,.472,'4a6528',7,4)
   for i in range(3):b.ball(polar(.345,i*2.399,.563),.426,.427,.358,'567434',5,3)
  else:
   for k in range(7):
    p=polar(.121,k*2.39,.178);q=polar(.05,k*2.39+pi/2)
    b.poly([V((0,0,0))-q,V((0,0,0))+q,p+Z*.07],'6c8535')
  if n<5:
   # Irregular terminal sprays on the silhouette. Only used during native movement.
   for k in range(26):
    az=k*2.398
    h=r(4.92,10.335)
    q=(1.-abs(h-7.25)*.112)*radius
    c=polar(r(2.51,4.23)*q,az,h)
    b.ball(c,.845*r(.711,1.246),.938*r(.641,1.146),.753*r(.817,1.22),color[k%3],4,3,az)
    for j in range(2):
     base=c+polar(r(.459,.823),az+j,.22)
     b.poly([base,base+polar(.46,az+.69,.159),base+polar(.41,az-.467,.423)],color[(k+j+1)%3])
  if n==5:
   for j in range(30):
    a=j*2.399
    p=polar(.67,a,r(.21,.779))
    u=polar(.109,a+pi/2)
    b.poly([p-u,p+polar(.225,a,.156),p+u,p-polar(.139,a,.11)],'6f8638' if j%2 else '3c521d')
  merged(b,objects,name+' · 快速预览')
 screen=zone(PRE)
 screen.hide_viewport=True;screen.hide_render=True
 visual()

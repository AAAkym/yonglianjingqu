"""Small native Blender construction kit. Author in metres in a local tangent system, +Z up."""
import bpy, os, sys, time, random, json
from pathlib import Path
from mathutils import Vector, Euler, Matrix
from math import *
from layout import *
V=Vector
Z=V((0,0,1));X=V((1,0,0));Y=V((0,1,0))
def pt(x,v,h=0):return V(P(x,v,h))
def vec(a):return a if isinstance(a,Vector) else V(a)
def mix(a,b,t):return vec(a).lerp(vec(b),t)
def polar(r,a,z=0):return V((r*cos(a),r*sin(a),z))
def rgb(code):
 if isinstance(code,tuple):return tuple(code[:3])+(1,)
 if isinstance(code,int):code='%06x'%code
 code=code.strip('#')
 def v(c):
  u=int(c,16)/255
  return u/12.92 if u<=.04045 else ((u+.055)/1.055)**2.4
 return tuple(v(code[i:i+2]) for i in [0,2,4])+(1,)
MATERIALS={};GROUPS={};SOLIDS=[];PLANTERS=[];LABELS=[];STATS={'mesh':0,'points':0,'faces':0,'instances':0}
CLOCK=time.monotonic()
def progress(label):
 print('YLP %6.1fs |'% (time.monotonic()-CLOCK),label,' | ',STATS,flush=True)
def zone(label):
 if isinstance(label,bpy.types.Collection):return label
 if label not in GROUPS:
  c=bpy.data.collections.new(label.split('/')[-1]);GROUPS[label]=c
  parent=zone(label.rsplit('/',1)[0]) if '/' in label else bpy.context.scene.collection
  parent.children.link(c)
 return GROUPS[label]
def put(obj,coll):zone(coll).objects.link(obj);return obj
def blank(label,coll,xyz=(0,0,0),size=.45):
 o=put(bpy.data.objects.new(label,None),coll);o.location=xyz;o.empty_display_size=size;return o
def material(tag):
 if isinstance(tag,bpy.types.Material):return tag
 if tag not in MATERIALS:
  color=rgb(tag)
  m=bpy.data.materials.new('饰面 · '+str(tag));m.diffuse_color=color
  m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF')
  bs.inputs['Base Color'].default_value=color;bs.inputs['Roughness'].default_value=.62
  MATERIALS[tag]=m
 return MATERIALS[tag]
def attrs(obj,**kw):
 for name,k in kw.items():obj[name]=k
 return obj
def dataobject(name,mesh,coll,loc,angle=0,s=1):
 obj=put(bpy.data.objects.new(name,mesh),coll);obj.location=loc
 obj.rotation_euler[2]=angle;obj.scale=(s,s,s) if isinstance(s,(int,float)) else s
 STATS['instances']+=1
 return obj
def blocks(center,w,d,a):
 SOLIDS.append([round(center[0],4),round(center[1],4),round(w/2,3),round(d/2,3),round(cos(a),6),round(sin(a),6)])
class Batch:
 """Each batch becomes an independently named and editable Blender mesh with real material slots."""
 def __init__(self,name='',coll='00 · 原点'):
  self.name=name;self.coll=coll;self.verts=[];self.faces=[];self.ids=[];self.mats={};self.smooth=[]
 def vert(self,p):
  i=len(self.verts);self.verts.append(tuple(p));return i
 def loop(self,pts):
  i=len(self.verts);self.verts.extend(tuple(p) for p in pts);return list(range(i,len(self.verts)))
 def face(self,indices,m,s=False):
  self.faces.append(tuple(indices));self.ids.append(self.mats.setdefault(m,len(self.mats)));self.smooth.append(s)
 def poly(self,ps,m,s=False):self.face(self.loop(ps),m,s)
 def quad(self,a,b,c,d,m,s=False):self.poly((a,b,c,d),m,s)
 def join(self,A,B,m,s=False,closed=True):
  for i in range(len(A) if closed else len(A)-1):
   j=(i+1)%len(A)
   self.face((A[i],A[j],B[j],B[i]),m,s)
 def oriented(self,p,u,v,w,m):
  p=vec(p);u=vec(u);v=vec(v);w=vec(w)
  A=self.loop((p-u-v-w,p+u-v-w,p+u+v-w,p-u+v-w))
  B=self.loop((p-u-v+w,p+u-v+w,p+u+v+w,p-u+v+w))
  self.join(A,B,m);self.face(A[::-1],m);self.face(B,m)
 def box(self,p,w,d,h,m,a=0,rx=0,ry=0):
  if min(w,d,h)<.00008:return
  if rx or ry:
   e=Euler((rx,ry,a)).to_matrix()
   self.oriented(p,e.col[0]*(w*.5),e.col[1]*(d*.5),e.col[2]*(h*.5),m)
  else:
   c=cos(a);s=sin(a)
   self.oriented(p,(c*w*.5,s*w*.5,0),(-s*d*.5,c*d*.5,0),(0,0,h*.5),m)
 def beam(self,a,b,w,h,m,normal=None):
  a=vec(a);b=vec(b);k=(b-a)
  if k.length<.00005:return
  u=k.normalized();v=(vec(normal) if normal is not None else Z if abs(u.z)<.978 else X).cross(u).normalized()
  self.oriented((a+b)*.5,k*.5,v*(w*.5),u.cross(v)*(h*.5),m)
 def rod(self,a,b,r,m,n=8,r2=None,caps=True,smooth=True):
  a=vec(a);b=vec(b);k=b-a
  if k.length_squared<.00000001:return
  k.normalize();t=(X if abs(k.z)>.98 else Z).cross(k).normalized();u=k.cross(t)
  R=r if r2 is None else r2
  vecs=[t*cos(i*tau/n)+u*sin(i*tau/n) for i in range(n)]
  A=self.loop(a+p*r for p in vecs);B=self.loop(b+p*R for p in vecs)
  self.join(A,B,m,smooth)
  if caps:self.face(A[::-1],m);self.face(B,m)
 def cyl(self,p,r,h,m,n=16,top=None,a=0):
  p=vec(p);a=p-Z*(h/2);b=p+Z*(h/2)
  self.rod(a,b,r,m,n,top)
 def rail(self,pts,r,m,n=6,close=False):
  pts=list(pts)
  for a,b in zip(pts,pts[1:]+([pts[0]] if close else [])):self.rod(a,b,r,m,n,caps=False)
 def ring(self,p,r,t,m,n=40,axis=Z,arc=tau,start=0,cross=7):
  p=vec(p);axis=vec(axis).normalized()
  u=(Z if abs(axis.z)<.98 else Y).cross(axis).normalized();v=axis.cross(u);last=None
  for i in range(n+1):
   phi=start+arc*i/n;q=u*cos(phi)+v*sin(phi)
   k=self.loop(p+q*(r+t*cos(tau*j/cross))+axis*(t*sin(tau*j/cross)) for j in range(cross))
   if last is not None:self.join(k,last,m,True)
   last=k
 def ball(self,p,w,d,h,m,n=10,k=6,a=0):
  p=vec(p);u=V((cos(a)*w,sin(a)*w,0));v=V((-sin(a)*d,cos(a)*d,0))
  basis=[u*cos(tau*j/n)+v*sin(tau*j/n) for j in range(n)]
  low=self.vert(p-Z*h)
  for i in range(1,k):
   phi=pi*i/k-pi/2
   B=self.loop(p+t*cos(phi)+Z*(sin(phi)*h) for t in basis)
   if i>1:self.join(A,B,m,True)
   else:
    for j in range(n):self.face([B[(j+1)%n],B[j],low],m,True)
   A=B
  high=self.vert(p+Z*h)
  for j in range(n):self.face([B[j],B[(j+1)%n],high],m,True)
 def frustum(self,p,profiles,m,n=32):
  p=vec(p);last=None
  for h,r in profiles:
   ring=self.loop(p+polar(r,i*tau/n,h) for i in range(n))
   if last is not None:self.join(last,ring,m,True)
   last=ring
 def make(self,origin=None):
  mesh=bpy.data.meshes.new(self.name)
  if origin is None:origin=V(self.verts[0]) if self.verts else V((0,0,0))
  x,y,z=origin
  mesh.from_pydata([(i-x,j-y,k-z) for i,j,k in self.verts],[],self.faces)
  for m in self.mats:mesh.materials.append(material(m))
  if self.ids:
   mesh.polygons.foreach_set('material_index',self.ids);mesh.polygons.foreach_set('use_smooth',self.smooth)
  mesh.update()
  STATS['mesh']+=1;STATS['points']+=len(self.verts);STATS['faces']+=len(self.faces)
  self.verts.clear();self.faces.clear();self.smooth.clear();self.ids.clear();self.mats.clear()
  return mesh
 def done(self,origin=None,bevel=0):
  if not self.verts:return None
  if origin is None:
   import numpy as np
   coords=np.asarray(self.verts)
   origin=tuple((coords.min(axis=0)+coords.max(axis=0))/2)
  o=put(bpy.data.objects.new(self.name,self.make(origin)),self.coll)
  o.location=origin
  if bevel:
   mod=o.modifiers.new('棱边倒角','BEVEL');mod.width=bevel;mod.segments=2;mod.limit_method='ANGLE';mod.angle_limit=.64
   mod.use_clamp_overlap=False;mod.harden_normals=True
  return o
class Frame:
 """u follows the eave, v points toward the front, z upward."""
 def __init__(self,p,a=0):
  self.o=V(p);self.a=a;self.x=V((cos(a),sin(a),0));self.v=V((sin(a),-cos(a),0))
 @classmethod
 def map(cls,x,v,a=0,z=0):return cls(pt(x,v,z),a)
 def p(self,x=0,v=0,z=0):return self.o+self.x*x+self.v*v+Z*z
 def sub(self,x=0,v=0,a=0,z=0):return Frame(self.p(x,v,z),self.a+a)
 def box(self,b,x,v,z,w,d,h,m,tilt=0,rot=0):b.box(self.p(x,v,z),w,d,h,m,self.a,tilt,-rot)
 def solid(self,w,d,x=0,v=0):blocks(self.p(x,v),w,d,self.a)
def fontmesh(text,f,width,height,mat,coll,u,v,z,detail=.008):
 LABELS.append((text,f,width,height,mat,coll,u,v,z,detail))
def create_letters():
 cache={}
 fontfile=next((p for p in [Path('C:/Windows/Fonts/simkai.ttf'),Path('C:/Windows/Fonts/simhei.ttf'),Path('C:/Windows/Fonts/msyh.ttc')] if p.is_file()),None)
 ft=bpy.data.fonts.load(str(fontfile)) if fontfile else bpy.data.fonts.get('Bfont')
 for word,f,width,height,tone,col,u,v,z,d in LABELS:
  key=(word,tone,d)
  if key not in cache:
   cu=bpy.data.curves.new('题字 · '+word,'FONT');cu.align_x='CENTER';cu.align_y='CENTER';cu.font=ft;cu.body=word
   cu.resolution_u=4;cu.extrude=d;cu.bevel_depth=.002;cu.bevel_resolution=1
   tmp=put(bpy.data.objects.new('字样',cu),col)
   me=bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
   me.materials.append(material(tone));me.name='转曲 · '+word
   bpy.data.objects.remove(tmp,do_unlink=True);bpy.data.curves.remove(cu)
   if len(me.vertices)==0:continue
   from mathutils import Vector
   lo=V((min(t.co[k] for t in me.vertices) for k in range(3)));hi=V((max(t.co[k] for t in me.vertices) for k in range(3)))
   me.transform(Matrix.Translation(-(lo+hi)/2));cache[key]=(me,hi-lo)
  me,ext=cache[key];o=dataobject(word,me,col,f.p(u,v,z))
  o.rotation_euler=(pi/2,0,f.a)
  sc=min(width/max(ext.x,.01),height/max(ext.y,.01))
  o.scale=(sc,sc,sc)
 if fontfile and ft.users==0:bpy.data.fonts.remove(ft)


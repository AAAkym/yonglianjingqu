"""Shared walking surface in true Blender coordinates. This module works with Blender's bundled Python."""
from math import sin, pi, floor, hypot, ceil, atan2, cos
import json,base64,zlib
from pathlib import Path
class Map:
 def __init__(self,doc,data):
  self.s=doc['scale'];self.grid=zlib.decompress(data);self.solids=doc['colliders'];self.spots=doc['spots'];self.spans=doc['bridges'];self.bridges=[]
  for i,(x,v,x1,v1,w,h) in enumerate(self.spans):
   a,b=self.world(x,v);c,d=self.world(x1,v1);l=hypot(c-a,d-b)
   self.bridges.append((a,b,(c-a)/l,(d-b)/l,l,w,h,i))
  self.cells={}
  for row in self.solids:
   x,y,w,d,c,s=row;r=hypot(w,d)+1.2
   for u in range(floor((x-r)/16),floor((x+r)/16)+1):
    for v in range(floor((y-r)/16),floor((y+r)/16)+1):self.cells.setdefault((u,v),[]).append(row)
 @classmethod
 def from_folder(cls,folder=None):
  f=Path(folder) if folder else Path(__file__).parent/'data'
  return cls(json.loads((f/'model.json').read_text('utf8')),(f/'land.bin').read_bytes())
 @classmethod
 def from_file(cls):
  import bpy
  return cls(json.loads(bpy.data.texts['model.json'].as_string()),base64.b64decode(bpy.data.texts['land.bin'].as_string()))
 def world(self,x,v):return ((x-800)*self.s,(900-v)*self.s)
 def paper(self,x,y):return (800+x/self.s,900-y/self.s)
 def zone(self,x,y):
  p,q=self.paper(x,y)
  return self.grid[floor(q)*1600+floor(p)] if 0<=p<1600 and 0<=q<1800 else 0
 def blocked(self,x,y,r=.309):
  for a,b,w,d,c,s in self.cells.get((floor(x/16),floor(y/16)),()):
   if abs((x-a)*c+(y-b)*s)<w+r and abs((x-a)*s-(y-b)*c)<d+r:return True
  return False
 def bridge(self,x,y):
  for a,b,c,s,l,w,h,i in self.bridges:
   u=((x-a)*c+(y-b)*s)/l
   if u<0 or u>1:continue
   d=abs((x-a)*s-(y-b)*c)
   if d<w/2+.18:return .054+h*sin(pi*u)**(2.52 if i==0 else 1.16) if d<w*.5-.425 else -1.
  return None
 def floor(self,x,y):
  if x< -278 or x>329 or y< -410 or y>418 or self.blocked(x,y):return None
  b=self.bridge(x,y)
  if b is not None:return None if b<0 else b
  return (None,.018,None,.072,.061)[self.zone(x,y)]
 def land(self,index):
  _,u,v,a,b,_=self.spots[index]
  tx,ty=self.world(a,b)
  for j in range(40):
   for i in range(28):
    x,y=self.world(u+sin(i*2.4)*j*.55,v+cos(i*2.4)*j*.55);z=self.floor(x,y)
    if z is None or self.blocked(x,y,.616):continue
    return x,y,z,atan2(tx-x,ty-y)
  raise ValueError('No landing for '+str(index))
 def move(self,point,dx,dy):
  x,y,z=point
  n=max(1,ceil(hypot(dx,dy)/.105));dx/=n;dy/=n
  for j in range(n):
   for a,b in ((dx,dy),(dx,0),(0,dy)):
    if not a and not b:continue
    h=self.floor(x+a,y+b)
    if h is not None and abs(h-z)<.217:
     x+=a;y+=b;z=h;break
   else:break
  return x,y,z


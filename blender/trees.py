"""Linked native 3D broadleaf trees with individual branch systems and foliage geometry.
LOD detail depends on proximity to key ground cameras; the trees rotate correctly with the lens.
"""
from meshlib import *
from landscape import region
from random import Random
import numpy as np
COL='09 · 绿化景观'
TYPES=['香樟','杨树','梧桐','松针','柳树']
def path(b,points,radii,n=7):
 # tube that bends about each limb
 kprev=X;loop=None
 for j,p in enumerate(points):
  direction=(points[min(len(points)-1,j+1)]-points[max(0,j-1)]).normalized()
  k=direction.cross(kprev)
  if k.length<.005:k=direction.cross(Y)
  k.normalize();jvec=k.cross(direction).normalized();kprev=jvec
  A=b.loop(p+(jvec*cos(i*tau/n)+k*sin(i*tau/n))*radii[j] for i in range(n))
  if loop is None:b.face(A[::-1],'树皮')
  else:b.join(loop,A,'树皮',True)
  loop=A
 b.face(A,'树皮')
def crown(b,center,scale,count,lod,kind,rnd,summer=False):
 # Leaves form irregular radial sprays around the terminal branches. Both front and back transmit light.
 sx,sy,sz=scale
 for j in range(count):
  a=rnd.uniform(0,tau);dz=rnd.uniform(-1,1);d=sqrt(1-dz*dz);rad=rnd.random()**.395
  side=polar(1,a)
  loc=center+V((side.x*sx*d,side.y*sy*d,sz*dz))*rad
  q=rnd.uniform(-.86,.86)+(.34 if dz>0 else -.24)
  direction=(side+Z*q).normalized()
  left=V((-side.y,side.x,0));up=direction.cross(left)
  tilt=rnd.uniform(-1.06,1.06)
  left=left*cos(tilt)+up*sin(tilt)
  half=rnd.uniform(.72,1.23)*(.155 if lod==2 else .243 if lod==1 else .382)
  if summer:half*=.58
  r=half*(rnd.uniform(.38,.78) if kind!=4 else .37)
  if kind==4:direction=(direction-Z*1.24).normalized()
  tip=loc+direction*half-Z*r*.29
  stem=loc-direction*half
  tone=TYPES[kind]+('向阳' if rnd.random()+dz*.19+center.z*.043>.81 else '浓叶')
  if summer:tone='灌丛近叶'
  if lod<2:
   b.quad(stem,loc-left*r,tip,loc+left*r,tone)
  else:
   mid=loc+Z*.014
   b.poly([stem,loc-left*r-direction*(half*.21),mid-left*r*.73+direction*(half*.45),tip,loc+left*r*.76+direction*(half*.41),loc+left*r-direction*(half*.24)],tone)
def prototype(kind,seed,lod):
 rnd=Random(seed);r=rnd.uniform
 b=Batch(TYPES[kind]+' · 树形 %03d / D%d'%(seed%333,lod),COL)
 def drift(scale):return V((r(-scale,scale),r(-scale,scale),r(-scale*.45,scale*.45)))
 length=10
 tr=r(.171,.274)
 tip=drift(.43)+Z*8.7
 trunk=[V((0,0,-.139)),V((0,0,.41)),Z*1.84+drift(.07),Z*3.2+drift(.16),Z*5.4+drift(.33),Z*7.2+drift(.49),tip]
 path(b,trunk,[tr*1.89,tr*1.21,tr,tr*.91,tr*.617,tr*.432,.083],10 if lod>0 else 6)
 if lod>0:
  for j in range(6):
   a=tau*j/6
   path(b,[trunk[1],polar(.264,a,.11),polar(r(.55,.99),a,-.06)],[.131,.142,.033],6)
 n=[9,13,15][lod]
 radial=[1.0,.812,1,.61,1.05][kind]
 for i in range(n):
  t=i/n;ang=i*2.39996+r(-.27,.27)
  axis=polar(1,ang)
  origin=mix(trunk[2],trunk[5],.09+.88*t)
  width=(2.5+(1-t)*1.82)*r(.64,1.096)*(1-t**2.6)**.56*radial
  end=polar(width,ang,(5.49+4.06*t+r(-.65,.55)))
  if kind==4:end.z-=1.35*(1-t)
  elbow=mix(origin,end,.42)+Z*r(-.4,.76)+drift(.27)
  path(b,[origin,elbow,mix(elbow,end,.59)+drift(.28),end],[tr*(.63-.37*t),tr*(.438-.207*t),.049,.016],7 if lod else 5)
  for j in range([4,5,7][lod]):
   attached=mix(elbow,end,r(.23,1))
   side=polar(r(.63,1.56),ang+r(-1.9,1.9),r(.36,1.59))
   target=attached+side
   if kind==3:target=attached+side*.62
   path(b,[attached,mix(attached,target,.587)+drift(.19),target],[.049,.028,.009],5)
   if kind==4 and j%2==1:
    for u in range(4):
     start=target+drift(.41)
     last=start
     for k in range(5):
      dest=start-Z*(k+1)*.467+drift(.152)
      b.rod(last,dest,.012,'树皮',4);last=dest
      crown(b,dest,(.23,.2,.464),8,2,kind,rnd,True)
   if lod==0:
    crown(b,target,(1.38,1.32,1.27),36,lod,kind,rnd)
    continue
   for k in range([1,3,4][lod]):
    endpoint=target+polar(r(.19,.99),k*2.4+ang,r(-.24,.91))
    if lod>1:b.rod(target,endpoint,.017,'树皮',4,.006,caps=False)
    scale=r(.73,1.28)
    crown(b,endpoint,(.925*scale,.855*scale,.71*scale),[0,41,62][lod],lod,kind,rnd)
 return b.make((0,0,0))
def hedge(seed,low=False):
 b=Batch('灌木簇 %02d'%seed,COL)
 rnd=Random(seed)
 for j in range(10 if low else 20):
  p=polar(rnd.uniform(.03,.451),rnd.uniform(0,tau),rnd.uniform(.25,.69))
  b.rod((0,0,-.029),p,.026,'树皮',5,.009)
  crown(b,p,(.312,.312,.294),18 if low else 54,1 if low else 2,1,rnd,True)
 return b.make((0,0,0))
def details(key,ids):
 # Import glTF accessor geometry without a runtime dependency. Only the selected native primitives are retained.
 folder=BASE/'assets/botany'/key
 data=json.loads((folder/'mesh.gltf').read_text('utf-8-sig'))
 blob=(folder/(key+'.bin')).read_bytes()
 mat=material('58632e').copy();mat.name=key+' · 植被'
 tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.location=(-453,356)
 tex.image=bpy.data.images.load(str(folder/'textures'/(key+'_diff_1k.jpg')),check_existing=True)
 bs=mat.node_tree.nodes.get('Principled BSDF');mat.node_tree.links.new(tex.outputs[0],bs.inputs['Base Color'])
 def attr(idx):
  acc=data['accessors'][idx];view=data['bufferViews'][acc['bufferView']]
  dim={'VEC2':2,'VEC3':3,'SCALAR':1}[acc['type']]
  return np.frombuffer(blob,dtype={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[acc['componentType']],offset=view.get('byteOffset',0)+acc.get('byteOffset',0),count=dim*acc['count']).reshape(-1,dim)
 res=[]
 for j in ids:
  g=data['meshes'][j]['primitives'][0]
  vert=attr(g['attributes']['POSITION'])
  points=np.column_stack((vert[:,0],-vert[:,2],vert[:,1]-np.min(vert[:,1])))
  uv=attr(g['attributes']['TEXCOORD_0'])
  indices=attr(g['indices']).reshape(-1,3)
  me=bpy.data.meshes.new(data['nodes'][j]['name'])
  me.from_pydata(points.tolist(),[],indices.tolist());me.materials.append(mat)
  ly=me.uv_layers.new(name='植被 UV')
  arr=uv[indices.reshape(-1)];arr[:,1]=1-arr[:,1]
  ly.data.foreach_set('uv',arr.ravel());me.update()
  res.append(me)
 return res
def create():
 scatter=read('blender/data/planting.json')
 rng=Random(7827);r=rng.uniform;pick=rng.choice
 prototypes={};bushes=[hedge(13),hedge(8),hedge(4,True)]
 def blocked(p,margin):
  x,y=p.x,p.y
  for a,b,w,d,c,s in SOLIDS:
   if abs((x-a)*c+(y-b)*s)<w+margin and abs((x-a)*s-(y-b)*c)<d+margin:return True
  return False
 def tree(x,v,h,width,kind,lod=0,group='/混合林'):
  if any((x-a)**2+(v-b)**2<(max(h,width)*.59+4)**2 for _,a,b,*_ in SPOTS):return
  if 450<v<516 and 602<x<641 and v>495 and x<623: return
  if 1467<v<1522 and 770<x<865 and kind!=3 and group=='/混合林':return
  if 516<v<615 and abs(x-(443+(v-499)*.22))<12.5:return
  if lod==2 and kind not in (0,1,4):lod=1
  seed=kind*29+lod*7+41
  if (kind,lod) not in prototypes:
   prototypes[kind,lod]=prototype(kind,seed,lod)
  p=pt(x,v,-.032)
  s=(width/9.84,width/9.84*r(.86,1.08),h/10.67)
  o=dataobject(TYPES[kind],prototypes[kind,lod],COL+group,p,r(0,tau),s)
  o['植被级别']=lod
 def shrub(x,v,h,w,low=False):
  return dataobject('林下灌木',bushes[2] if low else pick(bushes[:2]),COL+'/地被与绿篱',pt(x,v,-.035),r(0,tau),(w*.675,w*.758,h))
 for x,v in scatter['trees']:
  p=pt(x,v)
  if blocked(p,2.28):continue
  if (x-490)**2+(v-400)**2<167**2 and (x-443)**2+(v-499)**2>42**2 and rng.random()<.082:continue
  if 381<x<570 and 506<v<585 and x-v<-64 and v>554 and x>453:continue
  if 532<x<609 and 438<v<510 and x-v>78:continue
  kind=pick([0,0,0,0,1,1,2,3,0,0])
  h=r(5.5,10.84)
  if 230<v<355:h*=1.18
  if 465<x<566 and 440<v<546:h*=.88
  lod=1 if 300<x<832 and 170<v<674 or any((x-s[1])**2+(v-s[2])**2<79**2 for s in SPOTS) else 0
  if (x-548)**2+(v-512)**2<78**2:lod=2
  tree(x,v,h,h*r(.82,1.34),kind,lod)
 progress('main canopy')
 for x,v,h,w,k in [(578,617,3.4,2.3,3),(601,582,6.3,6.5,4),(546,633,4.5,3.9,0),(622,580,5.3,6.5,0),(553,653,7.8,9.1,0),(570,660,5,6.1,0),(614,668,3.5,3.2,1),(579,665,3.6,4.8,0),(684,565,8.2,9.2,0),(697,544,9.4,12.4,0),(703,616,5.2,5.4,1),(464,545,10.4,13.1,0),(487,524,11,13,0),(505,519,9,10,0),(507,509,7,10,0),(498,512,8.9,13,1),(632,528,8,9,0),(607,663,4.6,6,4),(603,560,4.2,4.8,4),(531,529,5.5,6.6,1),(567,509,7.3,8.3,0),(596,532,7.8,9.7,0),(535,608,6.2,4.1,4)]:
  if region(x,v)==0 and not blocked(pt(x,v),.5):tree(x,v,h,w,k,2,'/岸边近景')
 for i in range(23):
  x,v=751-i*2.32,384+i*6.15
  if region(x,v)==0 and not blocked(pt(x,v),1.3):tree(x,v,r(4.9,7.2),r(3.1,5.2),pick([0,1]),1,'/北门林荫道')
 for j in range(2):
  for i in range(112):
   x=284+i*10.1+r(-3.4,3.4);v=.37*x-51+(-49 if j else 86)+r(-6,6)
   if v>245 and j==0 or 710<x<856 and j==0:continue
   tree(x,v,r(8.1,14.6),r(8.5,14.2),pick([0,0,1,0]),0,'/背景林带')
  for i in range(152):
   v=130+i*10.3+r(-4.1,4.1);x=(159 if not j else 280)+r(-9,10)
   if 648<v<800:continue
   tree(x,v,r(7,14),r(8.1,14),pick([0,0,0,1,3]),0,'/背景林带')
  for i in range(111):
   v=587+10*i;x=1166+max(0,1230-v)*.448+66+j*26+r(-6,9)
   if not blocked(pt(x,v),1.6):tree(x,v,r(6.7,12.6),r(8.2,12.9),pick([0,0,1]),0,'/背景林带')
 for i in range(142):
  x=289+i*4.66;v=1612+r(-19,25)
  if region(x,v)==0:tree(x,v,r(7.2,12.1),r(7.7,11.6),pick([0,1]),0,'/背景林带')
 for j in range(142):
  x=r(318,701);v=r(207,356)
  if region(x,v)==0 and not blocked(pt(x,v),2.3):
   tree(x,v,r(7.5,14.6),r(7.6,13.9),pick([0,0,0,1,2]),1,'/游乐区树阵')
 for x,v in scatter['shrubs']+scatter['bank']:
  p=pt(x,v)
  if blocked(p,.48):continue
  if (x-585)**2+(v-612)**2<62**2:continue
  h=r(.56,1.52)
  shrub(x,v,h,h*r(1.36,2.41),not(310<x<777 and 380<v<723))
 for j in range(175):
  x,v=r(638,741),r(524,635)
  if region(x,v)==0 and not blocked(pt(x,v),.8):shrub(x,v,r(.41,1.14),r(1.1,2.3))
 grasses=details('grass_medium_01',[3,4,6,12,16])
 sprigs=details('shrub_03',[0,2])
 for x,v in scatter['trail']:
  if blocked(pt(x,v),.2):continue
  close=any((x-s[1])**2+(v-s[2])**2<71**2 for s in SPOTS[:5])
  if not close and rng.random()<.55:continue
  for j in range(5 if close else 2):
   scale=r(.72,1.77)
   dataobject('沿径草丛',pick(grasses),COL+'/草本',pt(x+r(-.58,.58),v+r(-.54,.54),-.04),r(0,tau),(scale*1.33,scale*1.33,scale))
 for x,v in scatter['bank']:
  if 600<x<880 and 654<v<823:continue
  scale=r(.7,2.2)
  dataobject('岸边草本',pick(sprigs),COL+'/草本',pt(x,v,-.045),r(0,tau),(scale*1.76,scale*1.76,scale))
 for loc,scale in PLANTERS:
  for j in range(6):
   d=scale*r(1.02,1.82)
   dataobject('盆栽',pick(sprigs),COL+'/店铺盆栽',loc+polar(scale*r(.04,.21),r(0,tau)),r(0,tau),(d*1.25,d*1.26,d))
 # Additional groups matched to the visible shadows and bank silhouettes. Avoid the path centre lines.
 for j,(cx,cv,rad,n,hmax) in enumerate([
  (494,540,32,16,10.07),(540,494,25,8,9.11),(596,504,26,14,8.65),(651,516,32,14,10.5),
  (670,552,26,12,8.95),(643,584,24,13,10.2),(694,540,26,8,8.7),(473,578,29,11,9.1),(465,532,21,11,8.44),
  (407,537,46,18,9.4),(520,610,16,6,7.3),(683,413,44,13,7.8),(770,633,40,10,7.49),
  (661,475,33,8,6.81),(687,498,31,9,8.31),(899,858,54,21,8.67),(941,796,33,7,6.72),
  (1016,1054,38,13,8.77),(1143,883,58,20,9.26),(1094,975,51,19,8.06),(960,1004,42,12,7.38),
  (1029,785,31,11,7.3),(1210,796,37,11,8.73),(825,1047,42,15,10.25),(865,1151,44,14,11.29),
  (776,1184,59,9,7.17),(709,1223,48,11,7.74),(628,1314,41,7,8.42),(610,1167,24,6,7.76),(465,1184,49,16,10.46),
  (356,641,58,11,7.6),(408,631,32,9,7.91),(715,324,47,10,8.1),(827,332,29,12,8.25),
  (951,378,38,10,6.5),(908,623,21,5,5.7),(1197,436,37,10,7.36),(1350,498,29,9,6.63)]):
  for k in range(n):
   x=cx+r(-rad,rad);v=cv+r(-rad,rad)
   if region(x,v)!=0 or blocked(pt(x,v),1.82):continue
   if (x-632)**2+(v-1275)**2<42**2 or (x-525)**2+(v-1433)**2<34**2:continue
   if 551<v<656 and 532<x<644:continue
   if 618<v<679 and x>647 and x<763:continue
   if 602<v<683 and x<638 and x>529:continue
   if 1063<v<1441 and 544<x<913:
    if min(abs((x+v)-1858),abs((x+v)-1987))<9:continue
   h=r(.618,1.14)*hmax
   tree(x,v,h,h*r(.83,1.42),pick([0,0,0,1,2,4] if j<10 else [0,1,2,0,3]),1,'/滨水树群')
   for k2 in range(5):
    xx=x+r(-5.1,5.1);vv=v+r(-5.1,5.1)
    if region(xx,vv)==0 and not blocked(pt(xx,vv),.62):shrub(xx,vv,r(.74,1.62),r(2.24,4.1),j>=10)
 # Hedge-like shrubs and finer grasses in front of the camera.
 for j,(cx,cv,dx,dv,n) in enumerate([(471,584,-28,18,28),(534,548,-21,19,33),(600,501,27,19,36),(631,568,45,12,48),(423,528,10,32,21),
  (631,532,23,19,35),(664,563,32,15,41),(690,366,47,18,26),(852,895,29,62,31),(951,1045,53,40,33),(715,535,54,42,26),(731,620,36,27,23)]):
  for k in range(n):
   t=r(0,1);x=cx+dx*t+r(-4,4);v=cv+dv*t+r(-4,4)
   if region(x,v)!=0 or blocked(pt(x,v),.51):continue
   t0=r(.67,1.43)
   shrub(x,v,t0,r(1.38,2.75),False)
   for _ in range(2):
    dataobject('岸边草本',pick(sprigs),COL+'/草本',pt(x+r(-.58,.58),v+r(-.64,.64),-.03),r(0,tau),r(2.13,4.15))
 # East/west industrial buffer, avenue of trees, and view under the apartments.
 for j in range(3):
  for i in range(105):
   x=423+i*10.21+r(-5.,5.);v=x*.361-196-20*j+r(-11,11)
   tree(x,v,r(6.2,13.5),r(9.2,15.8),pick([0,0,0,1]),0,'/背景林带')
  for i in range(114):
   x=-56+j*32+r(-6,7);v=i*11.1-77+r(-7,7)
   tree(x,v,r(5.1,10.7),r(6.2,12.6),pick([1,0,0,0]),0,'/背景林带')
 for i in range(133):
  v=513+i*8.226;x=1474-.51*(v-483)+r(5,28)
  if region(x,v)==0:tree(x,v,r(8.5,12.3),r(9.2,14.8),pick([0,1,0,3]),0,'/背景林带')
 progress('planted')

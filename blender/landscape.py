"""Map-based shorelines, water surfaces, paving and background landscape."""
from meshlib import *
import zlib
LAND=read('blender/data/surfaces.json')
GRID=zlib.decompress((BASE/'blender/data/land.bin').read_bytes())
def region(x,v):
 if 0<=x<1600 and 0<=v<1800:return GRID[int(x)+1600*int(v)]
 return -1
def surface(key,label,tone,h,coll='01 · 场地 /按图分层'):
 info=LAND[key]
 b=Batch(label,coll)
 b.verts=[P(x,v,h) for x,v in info['verts']]
 for face in info['faces']:b.face(face,tone)
 o=b.done();attrs(o,source='农耕园地图(1).pdf · 第1页',data_layer=key,vertical='视觉估值')
 return o
def create_ground():
 surface('land','陆地与岛屿','沿岸草地',-.024)
 surface('lake','天鹅湖 · 支汊与内塘','湖水',-.54)
 surface('rivers','六干河与永南河','湖水',-.58)
 surface('walk','沿湖公共铺装及导览通道','坊间铺地',.014)
 surface('wood','实际图面 · 沿岸亲水平台','栈道木',.057)
 surface('beach','泳池边缘与广场','桥面石',.067)
 surface('pools','海浪池、漂流河与水寨','泳池',.038)
 surface('grassTrail','牛岛草径','田埂',.019)
 surface('asphalt','永钢大道 · 妙丰公路','外环车道',.016)
 for i,r in enumerate(LAND['lake']['rings']):
  b=Batch('水岸砌石 %02d'%i,'01 · 场地 /临水驳岸')
  trim=Batch('驳岸压顶 %02d'%i,'01 · 场地 /临水驳岸')
  for p,q in zip(r,r[1:]):
   x=pt(*p);y=pt(*q)
   if (x-y).length<.006:continue
   b.beam(x-Z*.38,y-Z*.38,.285,.804,'旧砖驳岸')
   trim.beam(x+Z*.064,y+Z*.064,.347,.113,'砌石')
   b.beam(x-Z*.451,y-Z*.451,.302,.188,'464d37')
  b.done();trim.done()
 for key,w,h,m in [('rivers',.27,-.31,'旧砖驳岸'),('wood',.19,-.14,'乌木'),('pools',.31,.086,'石灰白麻')]:
  b=Batch(key+' · 水面边带','01 · 场地 /临水驳岸')
  for r in LAND[key]['rings']:
   for i,(p,q) in enumerate(zip(r,r[1:])):
    x=pt(*p,h);y=pt(*q,h);b.beam(x,y,w,.74 if key=='rivers' else .35 if key=='wood' else .102,m)
    if key=='wood' and i%2==0:b.cyl(x-Z*.33,.121,.86,'乌木',8)
  b.done()
 # Scenic edge curb
 b=Batch('步道分隔石','01 · 场地 /步道细部')
 for r in LAND['walk']['rings']:
  for i,(p,q) in enumerate(zip(r,r[1:])):
   if mathdist(p,q)<.2:continue
   b.beam(pt(*p,.020),pt(*q,.020),.154,.068,'9c9b91')
 b.done()
 b=Batch('西北道路标线与隔离带','10 · 园外背景 /道路')
 for x0,v0,x1,v1 in [(246,54,222,835),(222,835,221,1554),(221,1554,232,1898),(315,35,900,257),(900,257,1608,519)]:
  a=pt(x0,v0,.024);c=pt(x1,v1,.024);L=(a-c).length;u=(c-a).normalized();d=Z.cross(u)
  b.beam(a,c,2.4,.128,'6b7b41')
  for s in [-1,1]:
   b.beam(a+d*s*1.25,c+d*s*1.25,.173,.18,'b3afa1')
   b.beam(a+d*s*13.1,c+d*s*13.1,.131,.01,'d1d2ce')
   for k in [5.18,9.16]:
    t=0
    while t<L:
     b.beam(a+u*t+d*s*k,a+u*(t+4.)+d*s*k,.13,.016,'d9dcda');t+=10.
   for j in range(int(L/29.)):
    q=a+u*(29*j+8)+d*s*14.0
    b.rod(q,q+Z*8.75,.124,'镀锌',8,.078)
    b.rod(q+Z*8.5,q+Z*9-d*s*1.8,.064,'镀锌')
    b.beam(q+Z*9-d*s*1.8,q+Z*9-d*s*2.78,.43,.145,'暗钢')
 b.done()
 # Low-contrast farming parcels beyond the mapped boundary.
 b=Batch('远景田块 · 示意','10 · 园外背景 /道路')
 from surfaces import textured
 palettes=[('黍色远田','95904f',(1.13,.994,.591)),('收割远田','a89561',(1.17,.973,.736)),('青色远田','77834b',(.678,.896,.565)),('稻色远田','86904d',(.912,.947,.532)),('熟色远田','947344',(1.153,.913,.538))]
 for label,color,tint in palettes:textured(label,color,'aerial_grass_rock',77.6,tint,.935,.012,.181,.74)
 random.seed(208)
 for i in range(-18,20):
  for j in range(-14,16):
   x,v=800+i*144,911+j*158
   if -240<x<1650 and -85<v<1880:continue
   if abs(v-.37*x+78)<103 or abs(x-222)<147 or (x>1180 and v<725) or (x<200 and abs(v-1683)<176) or (x>870 and x<1630 and v>1174):continue
   f=Frame.map(x,v,0.0)
   k=random.choice((2,3,3,4,5));wi=76.4/k;colors=random.sample(palettes,3)
   for n in range(k):
    u=wi*(n-(k-1)/2)
    f.box(b,u,0,-.11,wi-.411,83.75,.215,random.choices(colors,weights=(2,1,1))[0][0])
    f.box(b,u+wi*.5,0,-.108,.388,83.88,.219,'林下腐殖土')
    for j1 in range(5):
     f.box(b,u+wi*(j1/5-.456),0,-.006,.154,83.6,.012,'6b753f')
   f.box(b,0,42.175,-.043,76.711,.58,.102,'6f7652')
 b.done()
def mathdist(p,q):return hypot(q[0]-p[0],q[1]-p[1])

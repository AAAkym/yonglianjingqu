"""Unsurveyed skyline masses constrained by the skyline and vanishing points of the opening shot."""
from meshlib import *
from random import Random
C='10 · 园外背景'
def residence(rng,variant):
 b=Batch('住宅立面 %d'%variant,C);f=Frame((0,0,0))
 floors=[15,13,16][variant]
 W=37.3;h=2.96*floors;d=15.2
 m=['f1eee5','eeefeb','f5f4f1'][variant];back='dededb'
 f.box(b,0,0,h*.5,W,d,h,m)
 f.box(b,0,0,h+.23,W+.82,d+.91,.45,'bcc0c0')
 f.box(b,0,0,h+.49,W-.67,d-.77,.17,'b4bbc1')
 for s in [-1,1]:
  f.box(b,s*9,0,h+.73,12.42,d+1.34,1.78,m)
  f.box(b,s*9,0,h+1.59,12.97,d+1.67,.29,'a9b0b4')
  f.box(b,s*9,0,h+2.96,6.83,6.41,2.86,m)
  f.box(b,s*9,0,h+4.46,7,6.88,.17,'b1b4b0')
  side=f.sub(W*.5*s,0,s*Q)
  for k in range(floors):
   for j in [-3.7,2.8]:
    side.box(b,j,0,k*2.96+1.58,1.16,.10,1.49,'蓝玻')
  for j in [-1,1]:
   f.box(b,9.35*s,j*(d/2+.18),h/2,11.2,.81,h,back)
 for side in [1,-1]:
  face=f.sub(0,0,0 if side==1 else pi)
  for k in range(floors):
   y=k*2.96
   for j in range(12):
    x=(j-5.5)*3.04;front=d/2+(.57 if 3.74<abs(x)<14.95 else 0)
    wide=j%4 in (1,2) if side==1 else j%5==2
    face.box(b,x,front+.043,y+1.59,2.47 if wide else 1.774,.183,1.97 if wide else 1.51,rng.choice(['576674','6f7983','384f62','44535f','82909c']))
    if side==1:face.box(b,x,front+.121,y+1.59,.09,.067,1.97,'d5d5d6')
    if wide:
     face.box(b,x,front+.331,y+.47,2.858,.75,.175,m)
     face.box(b,x,front+.675,y+.851,2.745,.088,.585,'899399')
     face.box(b,x,front+.702,y+1.176,2.855,.1,.07,m)
   if k%3==1:face.box(b,0,d/2+.016,y+2.89,W+.125,.146,.152,'b9bdbd')
  for j in range(7):face.box(b,(j-3)*5.5,d/2+.114,h*.5,.228,.33,h,'faf7f2')
 return b.make((0,0,0))
def offices():
 for j,(x,v,h,w,d) in enumerate([(57,-104,21.1,30,23),(158,-132,27.5,40.8,30),(558,-324,21,34,24)]):
  f=Frame.map(x,v,.045)
  b=Batch('远处办公楼 '+str(j+1),C+'/北侧办公园')
  f.box(b,0,0,h/2,w,d,h,'蓝玻')
  f.box(b,0,0,h+.276,w+2.22,d+2.4,.65,'303947')
  f.box(b,0,0,h+.684,w+.34,d+.27,.26,'8a95a1')
  f.box(b,-w*.12,0,h+1.23,w*.33,7.1,1.64,'9ca6ac')
  for n in [-1,1]:
   f.box(b,n*w*.49,d*.27,h/2,2.1,d*.43,h,'f2f4f4')
   side=f.sub(n*(w*.5+.03),-d*.156,n*pi/2)
   for k in range(7):side.box(b,0,.03,(k+.15)*h/7,d*.65,.238,.54,'bcc3cb')
   for k in range(8):side.box(b,(k-3.5)*d*.081,.09,h/2,.111,.183,h,'979eab')
  for k in range(round(w/5.5)+1):
   u=w*(k/round(w/5.5)-.5)
   f.box(b,u,0,h*.5,1.61,d+1.35,h,'f2f2ed')
  for k in range(1,8):f.box(b,0,d*.5,h*k/8,w,.24,.16,'86989e')
  f.box(b,0,0,.018,w+21,d+21,.08,'858887')
  b.done()
def plant(rng):
 b=Batch('北侧天际线 · 厂房与筒仓',C+'/工业远景')
 for j in range(2):
  for i in range(10):
   x=695+204*i;v=x*.362-390-285*j
   f=Frame.map(x,v,-.34)
   w=83+rng.uniform(-8,7);d=rng.uniform(30,64);h=rng.uniform(10.6,22.4)
   f.box(b,0,0,h*.5,w,d,h,'b8c1be')
   for s in [-1,1]:
    f.box(b,0,s*d/4,h+.93,w+1.85,d*.502,.47,'818e97',.067*s)
    for k in [2.63,6.73,h-1.7]:
     f.box(b,0,s*d*.502,k,w*.96,.481,1.55,'70838e')
    for k in range(12):f.box(b,(k-5.5)*w/12,s*d*.503,h*.5,.274,.61,h,'b8c8c4')
   for k in range(4):
    height=rng.uniform(22,44)
    c=f.p(k*11.-18,-d*.5-10)
    b.cyl(c+Z*(height*.5),4.74,height,'a2afb2',16)
    b.cyl(c+Z*(height+1.49),4.88,3,'849191',16,1.09)
    b.ring(c+Z*(height-.65),4.76,.176,'49555a',18)
   if i%2==0:
    c=f.p(-21,-d*.5-13)
    b.cyl(c+Z*25,2,50,'939997',12,1.48)
    for k in [41,44,47]:b.cyl(c+Z*k,1.73,1.06,'8d594d',12)
   for z in range(2):
    b.beam(f.p(-38,-d/2,12+z*3),f.p(57,-d/2,32+z*3),3.7,.46,'6a7c83')
   for k in range(26):
    b.beam(f.p(-38+k*3.6,-d/2,12+.759*k+3*(k%2)),f.p(-38+(k+1)*3.6,-d/2,12+.759*(k+1)+3*(1-k%2)),.37,.39,'5b6869')
 for j in range(13):
  x=224+173*j
  f=Frame.map(x,1963+rng.uniform(-26,24),-.033)
  f.box(b,0,0,6.53,79,47,13,'b9c3bd')
  for s in [-1,1]:
   f.box(b,0,11.84*s,14.12,80,23.88,.451,'7a858c',s*.09)
   for h in [3.5,7,10.5]:f.box(b,0,23.57*s,h,77,.3,1.719,'728796')
 b.done()
def create():
 rng=Random(1871)
 apartments=[residence(rng,j) for j in range(3)]
 for i,x in enumerate([-325,-206,-85]):
  for j in range(7):
   v=j*89+81+(x+255)*.218
   dataobject('住宅组团',rng.choice(apartments),C+'/西北住宅',pt(x,v),1.491,(.98,1.,rng.uniform(.73,.919)))
 for i in range(3):
  dataobject('高层住宅',apartments[i],C+'/西北住宅',pt(-378+86*i,-12),-.291,(1,1,.9))
 for j in range(6):
  dataobject('西侧住宅',apartments[j%3],C+'/西北住宅',pt(48,886+j*100),Q,(.974,1,.666))
 # Low white terraces have dark roof slopes and bays visible just below the apartments.
 b=Batch('白墙低层住宅',C+'/西北住宅')
 for i in range(2):
  for j in range(24):
   if j in (13,14):continue
   f=Frame.map(41+i*68,41+j*49,1.453);h=rng.choice([8.2,10.41,11.16])
   f.box(b,0,0,h/2,17,h+3,h,'f6f5ef')
   for s in [-1,1]:
    for k in range(3):
     for m in range(4):
      f.box(b,(m-1.5)*3.84,s*(h+3.06)/2,h*(k+.49)/3,1.8,.28,h*.211,'蓝玻')
    f.box(b,0,s*(h+3.68)/4,h+1.5,18,(h+3.4)*.577,.33,'58616b',s*.421)
   f.box(b,0,0,h+2.94,18,.43,.261,'485360')
 b.done()
 b=Batch('妙丰公路对景 · 广场雕塑体量',C)
 c=pt(51,729)
 b.cyl(c+Z*.021,30,.147,'坊间铺地',46);b.cyl(c+Z*.185,18.5,.21,'江南青石板',46)
 b.cyl(c+Z*.73,5.25,1.1,'砌石',32)
 b.ball(c+Z*6.85,3.14,2.53,6.44,'暖金',22,12)
 for j in range(5):
  a=c+V(((j-1.84)*1.096,0,9.7));h=[4,6.4,8,7,5.1][j]
  b.rod(a,a+Z*h,.685,'暖金',12,.53)
  b.ball(a+Z*h,.53,.53,.62,'暖金')
 b.done()
 offices();plant(rng)

"""White truss wheel. Cabins share four native linked meshes and self-level on the suspended pins."""
from meshlib import *
COL='03 · 游乐区/A04 · 摩天轮'
WHITE='轮架'
def spin(o,axis,angle):
 o.rotation_mode='AXIS_ANGLE'
 for frame,deg in [(1,0),(451,angle)]:
  o.rotation_axis_angle=(deg,*axis)
  o.keyframe_insert(data_path='rotation_axis_angle',index=0,frame=frame)
 if o.animation_data and o.animation_data.action:
  for fc in o.animation_data.action.fcurves:
   for k in fc.keyframe_points:k.interpolation='LINEAR'
 o.rotation_axis_angle=(0,*axis)
def fence(b,a,c,h,col='白漆',gate=False):
 n=ceil((a-c).length/(.235 if gate else 1.34))
 for j in range(n+1):
  u=mix(a,c,j/n)
  b.rod(u,u+Z*h,.031 if j%4 else .046,col,6)
 for u in [.15,.83,1.0]:b.rod(a+Z*(h*u),c+Z*(h*u),.043,col)
def pod(k):
 b=Batch('A04 · 吊厢样式 '+str(k+1),COL)
 color='轿厢'+str(k)
 b.frustum((0,0,0),[(-2.71,.01),(-2.672,.681),(-2.589,.831),(-2.383,1.028),(-2.26,1.098),(-1.997,1.108),(-1.94,1.058)],color,28)
 b.cyl((0,0,-2.638),.695,.086,'暗钢',24)
 b.frustum((0,0,0),[(-1.944,1.04),(-1.72,1.087),(-.82,1.061),(-.695,.925)],'蓝玻',28)
 b.frustum((0,0,0),[(-.77,1.076),(-.636,1.09),(-.47,.917),(-.349,.514),(-.329,.01)],color,28)
 for z,r in [(-1.967,1.092),(-.757,1.058),(-2.183,1.097)]:
  b.ring((0,0,z),r,.036 if z>-2 else .021,'镀锌' if z<-2 else color,24)
 for i in range(10):
  a=tau*i/10+.013
  b.rod(polar(1.075,a,-1.951),polar(1.075,a,-.72),.039,color,7)
 for d in [-1,1]:
  b.rod((0,.603*d,.032),(0,.643*d,-.516),.072,'白漆',9)
  b.rod((0,.049*d,-.236),(0,.673*d,-.511),.055,'镀锌')
  for j in [-1,1]:b.rod((.41*j,d*1.022,-1.941),(.4*j,d*1.012,-.739),.039,color)
  b.rod((.27,d*1.09,-1.586),(.27,d*1.096,-1.319),.027,'镀锌')
 b.rod((0,-.818,0),(0,.818,0),.155,'暗钢',12)
 return b.make((0,0,0))
def create():
 f=Frame.map(443.13,499.22,radians(47))
 f.solid(21.05,10.25)
 H=24;R=18.92;N=20
 b=Batch('A04 · 八边形进站台与楼梯',COL)
 b.cyl(f.p(0,0,.047),16.45,.079,'江南青石板',88)
 b.ring(f.p(0,0,.067),15.63,.121,'砌石',76)
 f.box(b,0,0,1.284,16.44,8.21,2.4,'b17b45')
 f.box(b,0,0,2.48,16.82,8.57,.147,'d3a05f')
 for s in [-1,1]:
  f.box(b,0,4.11*s,1.782,16.52,.082,.268,'f1d098')
  f.box(b,0,4.19*s,1.028,1.686,.132,1.952,'暗钢')
  for i in range(12):
   x=-8.03+1.344*i
   b.quad(f.p(x,4.183*s,2.384),f.p(x+.667,4.183*s,1.91),f.p(x+1.32,4.183*s,2.386),f.p(x+.668,4.183*s,2.268),'f2dab0')
  for half in [-1,1]:f.box(b,half*.371,s*4.275,1.028,.681,.054,1.819,'蓝玻')
  fence(b,f.p(-8.22,s*4.059,2.56),f.p(8.22,s*4.059,2.56),1.03,gate=True)
  fence(b,f.p(-7.89,s*1.77,2.56),f.p(7.89,s*1.77,2.56),.96,'镀锌')
  for j in range(14):
   x=s*(8.485+j*.316);h=(14-j)*.177
   f.box(b,x,0,h/2+.086,.322,2.414,h,'江南青石板')
   f.box(b,x,0,h+.075,.339,2.473,.061,'砌石')
  for side in [-1,1]:
   b.rod(f.p(8.38*s,side*1.124,3.55),f.p(12.86*s,side*1.124,1.169),.052,'镀锌')
   for j in range(0,14,2):
    x=s*(8.49+j*.316);h=(14-j)*.177
    b.rod(f.p(x,side*1.124,h+.116),f.p(x,side*1.124,h+1.012),.042,'白漆')
 b.done()
 b=Batch('A04 · 双侧白钢支架',COL)
 for s in [-1,1]:
  fork=f.p(0,s*3.57,10.92)
  for side in [-1,1]:
   foot=f.p(side*8.61,s*4.306,.753)
   f.box(b,side*8.61,s*4.306,.581,1.992,1.74,.99,'石灰白麻')
   f.box(b,side*8.61,s*4.306,1.036,1.59,1.623,.15,'镀锌')
   for j in [-1,1]:
    for l in [-1,1]:b.cyl(foot+f.x*j*.652+f.v*l*.67+Z*.413,.065,.137,'暗钢',6)
   b.rod(foot,fork,.64,WHITE,18,.602)
   for t in [.05,.5,.922]:
    v=(fork-foot).normalized()*.095;q=mix(foot,fork,t)
    b.rod(q-v,q+v,.691,WHITE,18)
  b.ball(fork,.782,.81,.754,WHITE,16,10)
  b.rod(fork,f.p(0,s*2.5,H),.762,WHITE,24,.674)
  b.rod(f.p(0,1.65*s,H),f.p(0,3.04*s,H),1.027,WHITE,24)
  b.rod(f.p(0,2.99*s,H),f.p(0,3.147*s,H),.754,'镀锌',20)
  b.rod(f.p(0,3.09*s,H),f.p(0,3.247*s,H),.473,'轮架',18)
  for j in range(14):
   c=polar(.889,j*tau/14)
   b.rod(f.p(c.x,3*s,H+c.y),f.p(c.x,3.128*s,H+c.y),.058,'暗钢',6)
 b.rod(f.p(0,3.57,10.92),f.p(0,-3.57,10.92),.32,WHITE,14)
 b.done()
 pivot=f.p(0,0,H)
 c=Batch('A04 · 轮缘、双排拉索与中轴',COL)
 def radial(i,r,z):
  t=i*tau/N-.06
  return f.p(r*sin(t),z,H+r*cos(t))
 c.rod(pivot-f.v*2.1,pivot+f.v*2.1,.929,WHITE,22)
 for s in [-1.33,1.33]:
  for i in range(N):
   outer=radial(i,R,s);inner=radial(i,14.57,s);middle=radial(i+.5,15.82,s)
   for a,e,r in [(f.p(0,s,H),outer,.076),(f.p(0,s,H),middle,.051),(outer,middle,.069),(middle,radial(i+1,R,s),.069),
                 (inner,radial(i+1,14.57,s),.084),(radial(i,14.04,s),radial(i+1,14.04,s),.053),
                 (radial(i,6.28,s),radial(i+1,6.28,s),.053),(inner,radial(i+1,14.05,-s),.045),
                 (radial(i,5.12,s),radial(i+1,14.12,s),.027),(radial(i,5.12,s),radial(i-1,14.12,s),.027)]:
    c.rod(a,e,r,WHITE,6)
   c.ball(inner,.118,.118,.118,'白漆',7,4)
  for rad in [14.329,14.79]:c.ring(pivot+f.v*s,rad,.033,'白漆',100,f.v,cross=5)
 for i in range(N):
  for r in [6.28,14.57,R]:
   c.rod(radial(i,r,-1.373),radial(i,r,1.373),.099 if r==R else .067,WHITE,8)
  c.rod(radial(i,R,-1.414),radial(i,R,-1.307),.168,'镀锌')
  c.rod(radial(i,R,1.307),radial(i,R,1.414),.168,'镀锌')
 rotor=c.done(pivot)
 speed=tau*18/228
 spin(rotor,f.v,speed)
 attrs(rotor,来源='A04 / 用户照片与航拍 00:38、02:25、05:05',说明='按轮廓辨识为20个吊点，外径、层高、动画转速均为视觉估值')
 pods=[pod(k) for k in range(4)]
 for i in range(N):
  at=radial(i,R,0)
  o=dataobject('彩厢 %02d'%(i+1),pods[i%4],COL+'/吊厢',at-pivot);o.parent=rotor
  # Rotation about the same horizontal axis cancels the motion of the main wheel.
  ob=blank('吊点 %02d'%(i+1),COL+'/吊厢',at-pivot,.17);ob.parent=rotor
  o.parent=ob;o.location=(0,0,0);o.rotation_euler[2]=f.a
  spin(ob,f.v,-speed)
 b=Batch('游乐区 · 高杆灯',COL)
 foot=pt(491,384)
 b.rod(foot,foot+Z*24.6,.184,'白漆',12,.104)
 for j in range(6):
  a=j*tau/6
  b.beam(foot+Z*24.36,foot+polar(1.3,a,24.39),.12,.086,'镀锌')
  b.box(foot+polar(1.13,a,24.43),.395,.35,.27,'白漆',a)
 b.done()


"""Amusement equipment and water park landmarks. Named locations follow the PDF legend."""
from meshlib import *
from wheel import spin,fence
from houses import house,bench
A='03 · 游乐区'
W='08 · 水上乐园'
C=['c34d31','2f978f','d3a13b','497baa','ddd6ba','e1ad48']
def canopy(b,p,r,h,colors,panels=16):
 for j in range(panels):
  a=j*tau/panels;t=(j+1)*tau/panels
  prev=None
  for rad,ht in [(1,0),(.71,.189),(.398,.443),(.128,.803),(.008,1)]:
   curve=b.loop(p+polar(rad*r,a+(t-a)*k/4,ht*h) for k in range(5))
   if prev:b.join(prev,curve,colors[j%len(colors)],True,False)
   prev=curve
  b.beam(p+polar(r,a),p+polar(r,t),.089,.13,'暖金')
  b.beam(p+polar(r,a,-.267),p+polar(r,t,-.267),.091,.104,'暖金')
  b.quad(p+polar(r,a),p+polar(r,t),p+polar(r,t,-.251),p+polar(r,a,-.251),'7f4b32')
  b.ball(p+polar(r,(a+t)/2,-.186),.068,.067,.077,'灯芯',7,4)
  b.rail([p+polar(rad*r,a,h*ht+.014) for rad,ht in [(1,0),(.71,.189),(.398,.443),(.128,.803),(.008,1)]],.028,'暖金',5)
 b.cyl(p+Z*(h+.235),.104,.52,'暖金',12,.049)
 b.ball(p+Z*(h+.517),.154,.154,.18,'暖金')
def horse(b,f):
 p=f.p
 b.ball(p(0,0,.754),.619,.243,.311,'eee2cb',12,8,f.a)
 b.ball(p(-.013,0,.946),.276,.303,.137,'a53229',9,6,f.a)
 b.rod(p(.315,0,.769),p(.531,0,1.225),.202,'eee2cb',9,.119)
 b.ball(p(.656,0,1.194),.26,.146,.191,'eadac8',9,6,f.a)
 b.rod(p(.29,0,.984),p(.421,0,1.316),.098,'75533b')
 b.rod(p(-.526,0,.771),p(-.79,0,.292),.084,'684536',7,.117)
 for side in [-1,1]:
  b.ball(p(.711,side*.132,1.231),.029,.03,.03,'2c2015',7,4)
  b.rod(p(.561,.082*side,1.251),p(.521,.092*side,1.457),.044,'eadbc7',6,.008)
  for u in [-1,1]:
   a=p(.376*u,.136*side,.663);bend=p(u*.508,.143*side,.382+side*.114*u);toe=p(.61*u-.09*side,.146*side,.097+.031*u*side)
   b.rod(a,bend,.086,'eee3cb',7,.061);b.rod(bend,toe,.062,'ede0c7',7,.045);b.cyl(toe,.068,.087,'63462e',7)
def carousel():
 f=Frame.map(562.97,434.66);c=f.o;f.solid(10.8,10.8)
 b=Batch('旋转木马 · 篷顶与护栏',A+'/A15 · 旋转木马')
 b.cyl(c+Z*.13,6.883,.235,'江南青石板',48)
 b.cyl(c+Z*.301,6.216,.172,'暖金',48)
 b.cyl(c+Z*2.168,.871,4.161,'檐柱',16)
 for j in range(16):
  a=j*tau/16
  if j%8!=0:fence(b,c+polar(6.448,a,.278),c+polar(6.448,a+tau/16,.278),.895,'暖金')
  if j%2==0:b.rod(c+polar(6.274,a,.25),c+polar(6.274,a,4.583),.078,'915c3e')
  b.rod(c+polar(.678,a,4.18),c+polar(6.263,a,4.483),.062,'暖金')
 canopy(b,c+Z*4.577,6.689,2.31,['4a7977','658f83','879b86','9f6043'])
 b.done()
 b=Batch('旋转木马 · 转台与坐骑',A+'/A15 · 旋转木马')
 b.cyl(c+Z*.454,5.733,.148,'ab7845',48)
 b.cyl(c+Z*2.362,1.81,3.644,'aa5136',18)
 for j in range(12):
  a=j*tau/12;R=4.77 if j%2 else 3.51
  b.rod(c+polar(1.873,a,.515),c+polar(1.873,a,4.417),.061,'暖金')
  b.rod(c+polar(R,a,.497),c+polar(R,a,4.352),.036,'暖金')
  b.ball(c+polar(1.846,a,2.389),.26,.293,.581,'d7b474')
  horse(b,Frame(c+polar(R,a,.668+.104*sin(2.4*j)),a+Q))
 o=b.done(c);spin(o,Z,tau*.819)
def coaster():
 f=Frame.map(404,223,.031);f.solid(40.7,21.3)
 b=Batch('A08 · 丛林飞鼠 · 连续轨道',A+'/北侧游乐设施')
 def path(t):
  return f.p(18.51*sin(t),9.36*sin(2*t+.39),4.4+2.16*cos(3*t)+1.02*sin(2*t))
 for side in [-1,1]:
  curve=[]
  for j in range(193):
   a=tau*j/192;q=path(a);v=Z.cross(path(a+.01)-q).normalized()
   curve.append(q+v*(side*.48))
   if side==1 and j%3==0:b.beam(q-v*.62,q+v*.62,.123,.083,'237f98')
   if j%8==0:
    base=q-Z*q.z+v*(side*.989)
    b.rod(base,q+v*.38*side,.118,'c5983a',7)
    b.cyl(base+Z*.17,.263,.36,'砌石')
  b.rail(curve,.097,'2c8898',7)
 for j in range(6):
  t=.159+j*.053
  direction=path(t+.012)-path(t)
  b.box(path(t)+Z*.315,1.23,1.111,.491,C[j%3],atan2(direction.y,direction.x))
 f.box(b,0,9.707,1.29,12.7,3.221,2.56,'bd8054')
 f.box(b,0,9.70,2.863,13.33,3.97,.308,'925333')
 b.done()
def pirate():
 p=pt(347,506);f=Frame(p,.085);f.solid(10,18)
 b=Batch('A01 · 海盗船',A+'/北侧游乐设施')
 for s in (-1,1):
  for j in (-1,1):
   b.rod(f.p(s*3.544,j*5.342),f.p(s*2.686,0,11.833),.24,'408589',10)
   f.box(b,s*3.544,j*5.342,.237,.747,.766,.474,'砌石')
 b.rod(f.p(-2.967,0,11.847),f.p(2.967,0,11.847),.292,'暖金',12)
 for j in range(24):
  t=j/23;y=(t-.5)*14.361;h=1.51+(2*t-1)**2*2.02
  f.box(b,0,y,h,4.31,.72,1.04,'8a4632',-.386*(2*t-1))
  if j%3==0:f.box(b,0,y,h+.807,4.026,.504,.695,'bc8b46')
 for s in [-1,1]:
  for end in [-1,1]:b.rod(f.p(s*2.06,end*5.34,2.257),f.p(s*2.208,0,11.85),.128,'b04e2f')
 b.done()
def other_rides():
 pirate();coaster();carousel()
 for id,name,x,v,w,d,h in [(2,'鬼城',346,431,15,35,4.3),(3,'碰碰车',348,358,16,32,4.89),(17,'欢乐战城',507,317,23,13,4.1)]:
  f=Frame.map(x,v,-.28 if id==17 else .018);f.solid(w,d);b=Batch('A%02d · '%id+name,A+'/北侧游乐设施')
  f.box(b,0,0,.131,w,d,.22,'江南青石板')
  if id!=3:f.box(b,0,0,h*.49,w-.502,d-.415,h-.06,'c2ad8c')
  for s in (-1,1):
   for i in range(8):
    f.box(b,(w*.5-.28)*s,(i/7-.5)*(d-.25),h*.5,.23,.254,h,'檐柱')
   f.box(b,s*w*.253,0,h+.968,w*.565,d+1.22,.194,['605d5d','b67b60','42675b'][[2,3,17].index(id)],0,-s*.245)
  if id==3:
   for j in range(12):
    p=f.p((j%3-1)*3.489,(j//3-1.5)*5.53,.376)
    b.ball(p,1.063,.862,.324,C[j%6]);b.ring(p,1.093,.159,'暗钢',14);b.rod(p,p+Z*4.182,.022,'镀锌')
  b.done()
 for id,name,x,v,r,h in [(5,'激战鲨鱼岛',418,432,6.57,5),(6,'飓风飞椅',442,373,8.5,8.3),(7,'霹雳转盘',409,309,7.7,5.5),(13,'自控飞机',610,283,6.97,4.27),(19,'迪斯科转盘',643,335,5.5,4.13),(9,'花果山漂流',467,222,6,2.1),(10,'欢乐跑马',492,229,5.47,3.8),(11,'梦幻蘑菇',519,236,4.42,3.4),(12,'太空漫步',566,262,8.32,4.7),(18,'迷你穿梭',473,298,6.21,1.4),(14,'儿童游船',572,344,5.27,2.1),(16,'欢乐喷球车',565,399,4.58,3.49)]:
  f=Frame.map(x,v);c=f.o
  f.solid(r*1.48,r*1.48)
  b=Batch('A%02d · '%id+name,A+'/北侧游乐设施')
  b.cyl(c+Z*.191,r,.375,'泳池' if id in (5,9,14) else '砌石',34)
  if id in (7,19):
   b.cyl(c+Z*.726,r*.841,.613,'c67d4d',32)
   b.ring(c+Z*1.562,r*.755,.651,'b59150',32)
  elif id in (12,18):
   for s in (-1,1):b.ring(c+Z*h,r*.808+s*.34,.073,'518c82',56)
   for j in range(16):b.rod(c+polar(r*.81,j*tau/16),c+polar(r*.81,j*tau/16,h),.089,'镀锌')
  else:
   b.cyl(c+Z*h*.51,.651,h,'d79f64',12,.456)
   if id in (6,10,11,16):canopy(b,c+Z*h,r*.775,1.457,['af4932','ca8260','b84831','db9665'] if id==6 else ['588f74','568675','d8b37a'])
  for j in range(12):
   a=j*tau/12
   z=1.61 if id in (7,19) else h+.308 if id in (12,18) else 1.349+.32*sin(3*a)
   q=c+polar(.798*r,a,z)
   if id==6:
    for s in (-1,1):b.rod(c+polar(.722*r,a+.031*s,h),q+polar(.301*s,a+Q),.022,'镀锌',5)
   elif id not in [7,19,12,18,9,14]:b.rod(c+Z*1.75,q,.083,'暖金',6)
   b.ball(q,.775,.463,.336,C[(j+id)%6],9,5,a+Q)
   b.ball(q+Z*.226,.428,.333,.212,'eee1ce',8,4,a+Q)
  b.done()


def tube(b,pts,r,color,cut=False,segs=14):
 prev=None;side=None
 for j,p in enumerate(pts):
  axis=(pts[min(j+1,len(pts)-1)]-pts[max(j-1,0)]).normalized()
  x=Z.cross(axis)
  if x.length<.0001:x=side if side is not None else X
  x.normalize()
  if side is not None and x.dot(side)<0:x=-x
  side=x
  y=axis.cross(x).normalized()
  A=b.loop(p+r*(x*cos(t)+y*sin(t)) for t in [pi+k*(pi if cut else tau)/segs for k in range(segs+1)])
  if prev:b.join(prev,A,color if isinstance(color,str) else color[(j//5)%len(color)],True,False)
  if j%11==0 and not cut:b.ring(p,r+.017,.028,'白漆',14,axis,cross=5)
  if cut and prev:
   for k in [0,segs]:b.rod(b.verts[prev[k]],b.verts[A[k]],.063,'白漆',5)
  prev=A
def tower(b,f,h,w=5.8,d=5.8):
 n=max(2,round(h/3.6))
 for s in [-1,1]:
  for r in [-1,1]:
   b.rod(f.p(w*.43*s,d*.43*r),f.p(w*.43*s,d*.43*r,h+1.148),.148,'镀锌',10)
  for j in range(n):
   b.rod(f.p(w*.43*s,-d*.43,h*j/n),f.p(w*.43*s,d*.43,h*(j+1)/n),.066,'镀锌')
   b.rod(f.p(-w*.43,d*.43*s,h*j/n),f.p(w*.43,d*.43*s,h*(j+1)/n),.066,'镀锌')
 for j in range(n):
  z=h*(j+1)/n
  f.box(b,0,0,z,w,d,.177,'砌石')
  for s in [-1,1]:fence(b,f.p(w*.43*s,-d*.43,z),f.p(w*.43*s,d*.43,z),1.064,'镀锌')
  for k in range(16):
   t=k/16
   f.box(b,(.5-t)*w*.79*((-1)**j),0,z-h/n*(1-t),w*.06,1.564,.156,'b8b7aa')
def park():
 # W09. Open orange-and-yellow conical slide on an inclined axis.
 f=Frame.map(1140,485,-.332);f.solid(12.47,19.374)
 b=Batch('W09 · 大喇叭与落水槽',W)
 base=f.p(-2.1,-8.838,10.378);tip=f.p(1.614,9.06,1.869)
 axis=(tip-base).normalized();q=axis.cross(Z).normalized();v=axis.cross(q)
 for i in range(40):
  a=i*tau/40;t=(i+1)*tau/40;R=9.34
  A=q*cos(a)+v*sin(a);B=q*cos(t)+v*sin(t)
  b.quad(base+A*R,base+B*R,tip+B*1.431,tip+A*1.431,'fbb32d' if i%4<2 else 'de5620',True)
  b.rod(base+A*R,tip+A*1.432,.044,'ed8d28',5)
 b.ring(base,9.39,.157,'e26321',64,axis)
 for k in range(5):
  t=(k+1)/6;c=mix(base,tip,t);r=9.33-7.9*t
  b.ring(c,r+.083,.058,'镀锌',32,axis,cross=5)
  for side in [-1,1]:
   end=c+q*r*.891*side-v*r*.425
   b.rod(V((end.x,end.y,0)),end,.121,'镀锌')
 tower(b,f.sub(-9.1,-7.44),15.91,4.7,6.74)
 tube(b,[f.p(-9.1+6.151*t,-7.64-3.62*sin(t*pi),16.52-4.38*t) for t in [i/34 for i in range(35)]],.805,['ea702c','f3a928'])
 tube(b,[tip+f.v*10*t-Z*.643*t for t in [k/26 for k in range(27)]],1.372,'dd6d23',True)
 b.done()
 # W11. Multi-lane straight water slides beside the eastern river.
 f=Frame.map(1353,523,-.576);b=Batch('W11 · 并列滑道组',W)
 tower(b,f,13.38,12,5.6);f.solid(12,4.5)
 for j in range(6):
  def pt1(t):
   return f.p((j-2.5)*1.893,2.36+t*76.5,1.064+12.97*(1-min(1,t*1.58))**2.28+sin(3*pi*t)**2*(1-t)*1.53)
  tube(b,[pt1(k/68) for k in range(69)],.883,'4386b1' if j%2 else '80cadd',True)
  for k in range(1,12):
   point=pt1(k/12);b.rod(point-Z*point.z,point-Z*.782,.083,'镀锌')
 b.done()
 # W05. The drawing and legend differ on the label. Spiral shape is provisional.
 f=Frame.map(1291,502);f.solid(9.838,9.838)
 b=Batch('W05 · 螺旋滑道',W);tower(b,f,11.87)
 for i in range(2):
  curve=[]
  for j in range(111):
   a=j*tau*1.92/110+pi*i;t=j/110
   r=3.33+min(1,t*7)*5.55
   p=f.p(cos(a)*r,sin(a)*r,12.55-11.6*t)
   if j%13==2:b.cyl(p-Z*(p.z*.5),.114,p.z,'镀锌')
   curve.append(p)
  tube(b,curve,.713,['3e91ab','de9232'] if i else ['e89f5b','4a8ba1'])
 b.done()
 f=Frame.map(950,531,-.21);b=Batch('W08 · 儿童水寨',W)
 for i in range(7):
  g=f.sub((i%3-1)*6.73,(i//3-1)*5.71);h=3.18+1.09*(i%3)
  f1=g.p(0,0,h)
  for j in range(4):b.cyl(g.p(1.44*(1 if j%2 else -1),1.561*(1 if j<2 else -1),h*.5),.133,h,'d77767')
  g.box(b,0,0,h*.59,4.016,3.604,.132,'ecb365')
  canopy(b,f1,2.827,1.37,['e67772','d36773','efa0a2'],8)
  tube(b,[g.p(1.65,+7.47*t,.893+.656*h*(1-t)**2) for t in [k/22 for k in range(23)]],.572,'e59298',True)
 b.done()
 b=Batch('W03 · 浮桥与水上无动力设施',W)
 for i in range(7):
  for j in range(3):
   p=pt(1093+i*13.23,522+j*10.642)
   b.box(p+Z*.257,4.33,2.37,.391,['eba34a','ee7737','5596a2'][j],-.09)
   b.ball(p+Z*.725,1.125,.746,.58,'e9c369',10,5)
 for j in range(14):
  t=j/13;c=pt(1062+126*t,687+89*t)
  b.cyl(c+Z*1.244,.063,2.47,'镀锌')
  canopy(b,c+Z*2.47,2.569,.852,['f6ebd5','d8d7cf'],8)
  for side in [-1,1]:
   b.box(c+V((side*1.07,.122,.406)),.827,2.336,.115,'e6dbc5',-.496)
   b.box(c+V((side*1.07+.339,.943,.611)),.854,.817,.114,'ece8d9',-.496,.412)
 b.done()
 for j,(x,v,w,d,h,a) in enumerate([(1039,396,13,8,4,-.345),(1031,435,22,11,4.4,-.34),(1161,473,18,8,3.64,-.392),(1270,554,22,13,3.17,-.598),(971,417,14.1,6.43,3.23,-.38),(1054,738,12,5,2.3,.6)]):
  f=Frame.map(x,v,a)
  b=Batch(['W01 · 售票处','W02 · 更衣楼','W09 · 配套','W06 · 舞台','W14 · 总台','W12 · 冲浪区'][j],W)
  f.box(b,0,0,.31,w,d,.544,'砌石')
  for s in [-1,1]:
   for k in range(6):f.box(b,(k/5-.5)*w,d*.47*s,h/2,.173,.177,h,'镀锌')
  f.box(b,0,0,h,w+.97,d+1.076,.251,'bddad7')
  if j<3:
   f.box(b,0,0,h*.54,w-.267,d-.58,h-.624,'889fa6');f.solid(w-.267,d-.58)
  elif j==3:f.solid(w-.267,d-.58)
  if j>=3:f.box(b,0,-d*.489,h/2,w,.186,h,'528492')
  b.done()
def create():
 other_rides();park()

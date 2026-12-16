"""Southern islands and campsite. Plan geometry references map ID's. All heights are estimates."""
from meshlib import *
from houses import house, tile, bench, pot
from rides import horse
from wheel import fence
from landscape import region
G='06 · 肥米粒与萌宠乐园/紫藤与亲水台'
P='06 · 肥米粒与萌宠乐园/萌宠岛'
C='07 · 小森林营地'
A=.736
def pergola(f,L,w,col,flowers=False):
 b=Batch('G06 · 紫藤长廊' if flowers else 'C02 · 农耕长廊',col)
 n=round(L/3.14)
 for s in [-1,1]:
  for i in range(n+1):
   x=L*(i/n-.5)
   f.box(b,x,s*w/2,1.499,.205,.205,2.998,'檐柱')
   f.box(b,x,s*w/2,.215,.357,.357,.43,'青砖')
   f.box(b,x,s*w/2,2.78,.537,.317,.11,'乌木')
   f.solid(.23,.23,x,s*w/2)
   for t in [-1,1]:
    b.beam(f.p(x,w*s*.5,2.42),f.p(x+t*.526,w*s*.5,2.994),.078,.089,'檐柱')
   if i%3==1 and i<n:
    bench(b,f.sub(x+L/n/2,s*(w/2-.34),pi if s>0 else 0),0,0)
  f.box(b,0,s*w/2,3.049,L+1.08,.19,.197,'檐柱')
 for i in range(n*5+1):
  x=L*(i/(n*5)-.5)
  f.box(b,x,0,3.182,.109,w+.973,.151,'檐柱')
 for j in range(10):
  f.box(b,0,(j/9-.5)*(w+.434),3.304,L+.897,.077,.115,'乌木')
 b.done()
 if not flowers:return
 rnd=random.Random(1233);r=rnd.uniform
 b=Batch('木质藤本 · 缠绕枝',col)
 for side in [-1,1]:
  for i in range(n+1):
   x=L*(i/n-.5);v=side*w*.5
   b.rail([f.p(x+.151*cos(j*.397),v+.151*sin(j*.397),j*.169) for j in range(21)],.059,'树皮',7)
   for t in range(4):
    end=r(-1.62,1.62)
    b.rail([f.p(x+j/9*end,v*(1-j*.114)+r(-.08,.08),3.375+r(-.06,.11)) for j in range(10)],.032,'树皮',5)
 b.done()
 for i in range(5):
  b=Batch('紫藤 · 绿叶与残花 %d'%i,G)
  for j in range(57):
   base=polar(r(.02,.87),r(0,tau),r(-.04,.224))
   side=polar(1,r(0,tau));d=Z.cross(side)
   tip=base+side*r(.222,.367)-Z*r(.08,.27)
   b.rod(base,tip,.006,'466327',4)
   for t in range(7):
    a=mix(base,tip,.155*t);left=d*(-1 if t%2 else 1)
    u=(left+side*.6)*r(.08,.128);c=r(.07,.13)
    b.poly([a,a+u*.38-side*.033,a+u-side*.011-Z*.017,a+u*1.16-Z*.046,a+u*.5+side*.03],rnd.choice(['53692e','4d6421','648636','7a8934']))
  for j in range(8):
   base=polar(r(.05,.75),r(0,tau),.03)
   tone=rnd.choice(['8173a9','8c7cab','9f94bf','ada1c4'])
   h=r(.188,.459)
   b.rod(base-Z*h,base,.008,'5b6623',5)
   for k in range(17):
    w=.034*(1.2-k*.043)
    b.ball(base+polar(w*.86,k*2.425,-k*h/17),w,w,w*1.428,tone,5,3)
  m=b.make((0,0,0))
  for k in range(round(L*.48)):
   dataobject('紫藤',m,col,f.p(r(-L*.51,L*.51),r(-2.22,2.22),r(3.19,3.38)),r(0,tau),r(.93,1.55))
def pavilion(x,v,rad,col,tag):
 b=Batch(tag,col);p=pt(x,v)
 if region(x,v)==2:
  for i in range(6):b.cyl(p+polar(rad*.779,tau*i/6,-.321),.253,1.085,"砌石",9)
  b.beam(p-Z*.032,p-X*4.98-Z*.032,2.65,.237,"栈道木")
 b.cyl(p+Z*.181,rad,.343,'桥面石',6)
 b.cyl(p+Z*.094,rad+.427,.185,'砌石',6)
 for j in range(6):
  a=j*pi/3;t=a+pi/3
  c=p+polar(rad*.796,a,.34)
  b.cyl(c+Z*1.448,.15,2.913,'檐柱',12)
  b.cyl(c+Z*.139,.226,.263,'砌石',9)
  d=p+polar(rad*.796,t,.34)
  if j%3!=1:
   b.beam(c+Z*.426,d+Z*.426,.443,.11,'栈道木')
   b.beam(c+Z*.89,d+Z*.89,.15,.13,'檐柱')
  b.beam(c+Z*2.875,d+Z*2.875,.227,.274,'乌木')
  prev=None
  for i in range(9):
   q=i/8
   grow=rad*1.221*(1-q)
   def rim(s):
    u=a+(t-a)*s
    return p+mix(polar(grow,a),polar(grow,t),s)+Z*(3.317+.33*abs(2*s-1)**2*(1-q)+1.825*q**1.587)
   line=b.loop(rim(i/9) for i in range(10))
   if prev:b.join(prev,line,'蓝灰瓦',True,False)
   if i:b.rod(peak,rim(0),.074,'屋脊')
   else:b.rail([rim(i/9)-Z*.05 for i in range(10)],.09,'屋脊',7)
   prev=line;peak=rim(0)
 b.frustum(p,[(4.92,.255),(5.29,.118),(5.514,.189),(5.811,.05)],'屋脊',12)
 b.done()
def aviary():
 f=Frame.map(493,1233,-.448);p=f.o;b=Batch('P15 · 百鸟园穹网与中央塔',P)
 f.solid(19.14,19.14)
 b.cyl(p,.64,28.44,'树皮',16)
 b.cyl(p+Z*.086,13.18,.132,'场地砂土',64)
 for j in range(48):
  a=tau*j/48
  pts=[p+polar(12.65,a,.06),p+polar(12.65,a,4.32)]
  pts+=[p+polar(12.65*cos(pi*k/26),a,4.32+9.95*sin(pi*k/26)) for k in range(1,13)]
  b.rail(pts,.078 if j%4==0 else .019,'暗钢',6)
  d=pts[0]
  if j%4==0:b.cyl(d+Z*.25,.26,.5,'砌石',8)
  if 32<j<40:continue
  b.beam(d+Z*.303,p+polar(12.65,a+tau/48,.363),.249,.71,'旧砖驳岸')
 for k in range(23):
  t=max(0,(k-6)/16)*pi/2
  b.ring(p+Z*(min(k*.72,4.32)+9.95*sin(t)),12.65*cos(t),.056 if k%6==0 else .017,'暗钢',48,cross=5)
 for j in range(14):
  a=j*2.4;d=p+polar(7.22,a,5+.255*j)
  b.rod(p+Z*(3+.27*j),d,.265,'树皮',9,.085)
  b.cyl(d,.483,.42,'栈道木',10)
  b.cyl(d+Z*.482,.732,.374,'蓝灰瓦',10,.084)
 b.cyl(p+Z*14.058,2.215,.763,'蓝灰瓦',16,.402)
 b.cyl(p+Z*14.691,.076,.861,'暗钢',8)
 b.done()
 house(f.sub(0,13.73),7.92,3.51,1,'百鸟园',1,True,P,15)
def arena():
 f=Frame.map(526,1433,pi);b=Batch('P19 · 动物表演场阶梯与遮棚',P)
 b.cyl(f.p(0,0,-.03),20.838,.146,'坊间铺地',44)
 f.solid(34,23,0,-5)
 for j in range(42):
  t=pi*(.058+j*.884/42);u=pi*(.058+(j+1)*.884/42)
  def q(a,r,z):return f.p(cos(a)*r,-sin(a)*r,z)
  for k in range(11):
   r=9.106+k*.89;h=.26*k+.175
   b.quad(q(t,r,h),q(t,r+.89,h),q(u,r+.89,h),q(u,r,h),'桥面石')
   b.quad(q(t,r,h-.266),q(t,r,h),q(u,r,h),q(u,r,h-.266),'砌石')
   if j%9!=0:
    b.beam(q(t,r+.391,h+.256),q(u,r+.391,h+.256),.368,.111,'栈道木')
  for r,z,r1,z1 in [(19,6.87,14.67,6.58),(14.67,6.58,9.32,6.89)]:
   b.quad(q(t,r,z),q(u,r,z),q(u,r1,z1),q(t,r1,z1),'e4dbc4')
  if j%3==0:
   b.rod(q(t,18.77,0),q(t,18.77,7.4),.113,'白漆')
   b.rod(q(t,18.77,7.24),q(t,9.32,6.89),.051,'白漆')
 f.box(b,0,4,.574,22,8,1.145,'旧砖驳岸')
 f.box(b,0,4,1.153,22.2,8.16,.157,'栈道木')
 b.done()
 house(f.sub(0,10),23,4.3,1,'',-1,False,P,19)
def train():
 pts=[pt(*p,.103) for p in rings('train')[0]]
 if (pts[0]-pts[-1]).length>.03:pts.append(pts[0])
 b=Batch('P17 · 园内环线与枕木',P);segments=[];l=0
 for p,q in zip(pts,pts[1:]):
  L=(p-q).length
  if L<.018:continue
  axis=(q-p)/L;v=Z.cross(axis)
  segments.append((l,L,p,axis));l+=L
  b.beam(p-Z*.12,q-Z*.12,2.388,.172,'场地砂土')
  for j in range(ceil(L/.83)):
   c=p+axis*((j+.5)*L/ceil(L/.83))
   b.beam(c-v*.864,c+v*.864,.175,.111,'栈道木')
  for s in [-1,1]:
   delta=s*v*.536+Z*.08;b.beam(p+delta,q+delta,.058,.112,'暗钢')
 b.done()
 for i in range(5):
  t=19.77+i*3.58
  l,L,p,axis=next(row for row in segments if row[0]+row[1]>=t)
  f=Frame(p+axis*(t-l),atan2(axis.y,axis.x));f.solid(3.04,1.67)
  b=Batch('小火车 · %02d'%i,P)
  color=['962a1c','365d41','216988','9e3426','c99237'][i]
  f.box(b,0,0,.717,3.219,1.636,.361,color)
  f.box(b,0,0,.53,3.35,1.566,.127,'暗钢')
  for x in [-1.09,1.09]:
   for s in [-1,1]:
    b.rod(f.p(x,.45*s,.392),f.p(x,.673*s,.392),.287,'暗钢',16)
    b.rod(f.p(x,.665*s,.392),f.p(x,.72*s,.392),.193,'暖金',14)
  if i==0:
   b.rod(f.p(-1.5,0,1.06),f.p(.484,0,1.06),.459,'暗钢',19)
   b.rod(f.p(-1.543,0,1.06),f.p(-1.493,0,1.06),.394,'暖金',18)
   b.cyl(f.p(-1,0,1.822),.132,.931,'暗钢',12,.246)
   b.cyl(f.p(-1,0,2.24),.293,.169,'暖金')
   f.box(b,1,0,1.456,1.214,1.38,1.62,color)
   f.box(b,1,0,1.747,1.222,1.396,.636,'蓝玻')
   f.box(b,1,0,2.33,1.583,1.733,.155,'暗钢')
  else:
   for x in [-1.425,0,1.425]:
    for s in [-1,1]:b.cyl(f.p(x,s*.743,1.602),.034,1.42,'暖金')
   for x in [-.98,.057,1.14]:
    f.box(b,x,0,.984,.411,1.558,.216,'栈道木');f.box(b,x+.19,0,1.196,.094,1.536,.522,'檐柱')
   for j in range(7):
    t=pi*j/7;u=t+pi/7
    b.quad(*[f.p(x,.919*cos(q),2.2+.313*sin(q)) for x,q in [(-1.603,t),(1.603,t),(1.603,u),(-1.603,u)]],color)
  b.done()

def enclosures():
 for no,(x,v,w,d,a) in enumerate([(435,924,21,12,A),(469,967,14,8,A),(548,864,19,11,A),(641,839,13,15,-.7),(499,1047,12,12,.23),(484,1080,15,7,-.19),(391,993,13,10,A),(523,1351,10,10,-.73),(540,1376,12,10,-.82),(746,1304,12.94,6.78,A),(799,1246,17,7,.943),(833,1199,10,8,.774),(773,1149,12,9,-.794),(715,1194,14,8,-.88),(697,1008,16,11,-.831)]):
  f=Frame.map(x,v,a);b=Batch('围场与草料棚 · %02d'%(no+1),G if no<7 else P)
  f.solid(w,d)
  for s in [-1,1]:
   for angle,W,D in [(0,w,d),(pi/2,d,w)]:
    ff=f.sub(0,0,angle)
    for j in range(ceil(W/1.81)+1):
     u=(j/ceil(W/1.81)-.5)*W
     ff.box(b,u,s*D/2,.633,.106,.106,1.268,'檐柱')
    for z in [.28,.534,.809,1.152]:
     ff.box(b,0,s*(D/2+.052),z,W,.068,.119,'栈道木')
  g=f.sub(-w*.19,-d*.18);L=min(w*.47,6.441);D=min(d*.451,3.585)
  for i in [-1,1]:
   for j in [-1,1]:g.box(b,i*(L/2-.269),j*(D/2-.246),1.193,.126,.126,2.456,'檐柱')
   g.box(b,0,i*D/4,2.591,L,D*.55,.142,'深色瓦垄',i*.36)
  for j in range(5):
   g.box(b,0,.104*j+.122,.541,L*.771,.088,.124,'栈道木')
  for i in [-1,1]:g.box(b,i*L*.332,.318,.286,.114,.472,.58,'乌木')
  b.done()
 f=Frame.map(632,1275,A);b=Batch('P29 · 马场与训练栏',P)
 # Racetrack inside the small train circuit
 for j in range(40):
  a=tau*j/40;t=tau*(j+1)/40
  def rim(a):return f.p(23.4*copysign(abs(cos(a))**.53,cos(a)),10.94*copysign(abs(sin(a))**.53,sin(a)),.053)
  x,y=rim(a),rim(t)
  b.poly([x,y,f.p(0,0,.053)],'场地砂土')
  b.cyl(x+Z*.593,.069,1.2,'白漆',7)
  for u in [.426,.775,1.184]:b.beam(x+Z*u,y+Z*u,.086,.126,'白漆')
 for i in range(5):horse(b,f.sub((i-2)*5.6,sin(i*7.58)*6,.178*i+1.62,.05))
 b.done()
def tower():
 f=Frame.map(733,1246,A);b=Batch('P28 · 木制观光塔',P)
 f.solid(5.12,5.12)
 for i in range(4):
  sub=f.sub(0,0,pi/2*i)
  sub.box(b,-2.11,-2.11,5.55,.352,.352,11.1,'檐柱')
  for j in range(3):
   z=j*2.826
   for sign in [-1,1]:
    b.beam(sub.p(-2.096*sign,-2.11,z+.096),sub.p(2.096*sign,-2.11,z+2.746),.162,.178,'栈道木')
   sub.box(b,0,-2.11,z+2.742,4.589,.352,.253,'檐柱')
  fence(b,sub.p(-2.474,-2.474,8.55),sub.p(2.474,-2.474,8.55),1.038,'檐柱')
  b.poly([sub.p(-3.024,-3.024,10.961),sub.p(3.024,-3.024,10.961),sub.p(0,0,12.969)],'蓝灰瓦')
  b.beam(sub.p(-3.024,-3.024,10.961),sub.p(0,0,12.969),.211,.173,'屋脊')
 for j in range(3):f.box(b,0,0,2.827*(1+j),5.195,5.195,.178,'栈道木')
 for k in range(51):
  q=f.sub(0,0,k*.285)
  q.box(b,.818,0,.166*(k+1),1.482,.417,.107,'栈道木')
 b.cyl(f.o+Z*4.208,.196,8.416,'暗钢')
 b.done()
def tent(f,scale=1):
 b=Batch('林下帐篷 · 推定陈设',C)
 w=1.736*scale;d=1.935*scale;h=2.358*scale
 f.solid(w*1.75,d*2)
 f.box(b,0,0,.092,2*w+.556,2*d+.361,.173,'栈道木')
 for s in [-1,1]:
  b.quad(f.p(0,d,h),f.p(w*s,d,.21),f.p(w*s,-d,.21),f.p(0,-d,h),'daccaa')
  b.poly([f.p(0,d,h),f.p(w*s,d,.21),f.p(w*s*.74,d+.004,.21),f.p(0,d,1.586)],'bfa074')
  b.poly([f.p(w*s*.74,d-.021,.21),f.p(0,d-.021,1.638),f.p(0,d-.021,.21)],'463b2c')
  b.poly([f.p(0,-d,h),f.p(w*s,-d,.175),f.p(0,-d,.175)],'d1b997')
  for side in [-1,1]:
   b.rod(f.p(s*w,side*d,.166),f.p(-s*.186,side*d,h+.218),.035,'栈道木',8)
   b.rod(f.p(s*w*.525,side*d,h*.55),f.p(s*w*1.62,side*d*1.263,.122),.009,'dec399',5)
 b.done()
def picnic(f,num,col,shade=True):
 b=Batch('野餐桌 %02d'%num,col)
 f.solid(2.04,1.59)
 for j in [-1,1]:
  f.box(b,0,j*.651,.482,2.12,.332,.106,'栈道木')
  for k in [-1,1]:
   b.beam(f.p(k*.73,j*.617,0),f.p(k*.73,-j*.176,.78),.107,.093,'檐柱')
  f.box(b,.735*j,0,.386,.103,1.679,.099,'檐柱')
 for k in range(6):f.box(b,0,(k-2.5)*.147,.838,2.16,.132,.071,'栈道木')
 if shade:
  b.cyl(f.p(0,0,1.544),.043,3.088,'檐柱')
  for i in range(8):
   t=i*pi/4;a=t+pi/4;p=f.p(0,0,2.982)
   q=p+polar(1.816,t,-.674);e=p+polar(1.816,a,-.674)
   b.poly([p,q,e],'e1ceb0' if num%3 else '766d4a')
   b.rod(q,p,.024,'栈道木')
 b.done()
def south():
 pavilion(991,1124,3.024,C,'C01 · 景观亭')
 pavilion(748,803,3.077,G,'G14 · 六角亭')
 pergola(Frame.map(469,994,A),57.06,4.427,G,True)
 pergola(Frame.map(823,1431,A),33.234,4.472,C)
 for i,(x,v,w,d,a) in enumerate([(857,1052,11,8,-.82),(775,1023,8.7,7,-.82),(878,1117,17,6,.73),(649,1378,12.1,8,.73),(661,1341,13.8,6.2,.73),(706,1393,25,12,.73),(687,1424,15,6,.73),(550,1293,9,5,.73),(709,1063,8.3,5,.73),(679,1092,7,4,.73),(653,1116,7,4,.73),(628,1136,6.8,4.6,.73),(587,1162,14.5,4.6,.73),(551,1225,4,9,0),(475,1589,53.97,6.511,-.015),(365,1573,11,6,.048),(1013,1248,12,8,-.669),(976,1212,8,5,-.657),(651,811,6.875,4.164,.141)]):
  house(Frame.map(x,v,a),w,d,1,{1:'小浣熊餐厅',2:'陌上小院',7:'萌宠商店',14:'农家土灶'}.get(i,''),1,i==1 or i==7,P if i<14 else G if i==18 else C,i+1)
 for i,(x,v) in enumerate([(767,1487),(790,1480),(816,1461),(838,1441),(860,1422),(887,1391),(914,1365)]):
  f=Frame.map(x,v,A)
  b=Batch('林缘木屋 · %d'%(i+1),C)
  f.solid(6.18,4.561)
  f.box(b,0,0,1.412,6.277,4.602,2.824,'栈道木')
  for j in range(17):
   f.box(b,0,0,.154+j*.147,6.468,4.787,.12,'栈道木')
  for s in [-1,1]:
   f.box(b,s*1.833,2.416,1.535,1.605,.144,1.429,'窗玻')
   for j in range(-2,3):f.box(b,s*1.833+j*.361,2.491,1.535,.064,.084,1.432,'檐柱')
   b.poly([f.p(3.139*s,-2.294,2.803),f.p(3.139*s,2.294,2.803),f.p(3.139*s,0,4.278)],'檐柱')
   f.box(b,s*2.94,2.83,1.358,.151,.18,2.703,'檐柱')
  f.box(b,0,2.411,1.118,1.17,.108,2.236,'檐柱')
  f.box(b,0,2.932,.126,6.573,1.23,.256,'栈道木')
  tile(b,f,7.646,6.293,2.716,1.56,True)
  b.done()
 for i,(x,v) in enumerate([(780,1553),(801,1550),(818,1544),(840,1541),(860,1541),(933,1499),(934,1441),(903,1460),(902,1515),(962,1463),(953,1524),(964,1562),(876,1481)]):
  tent(Frame.map(x,v,A+sin(i*4.367)*.992),.91+.159*cos(i*5))
 for i,(x,v) in enumerate([(808,1519),(782,1544),(795,1535),(842,1487),(855,1480),(893,1492),(920,1532),(952,1497),(857,1559),(922,1116),(929,1133),(914,803),(914,817),(906,829),(945,795),(940,780),(909,695),(559,808),(574,801)]):
  picnic(Frame.map(x,v,A+sin(i*9)),i,C if v>1080 else G if x<650 else '05 · 阳光草坪',i%5!=0)
 # Playground towers and connecting ropes
 for j,(x,v) in enumerate([(670,1561),(551,980),(802,684),(682,538)]):
  f=Frame.map(x,v,A);b=Batch('绳网与平衡木 %d'%(j+1),C if j==0 else G if j==1 else '05 · 阳光草坪')
  for side in [-1,1]:
   g=f.sub(side*3.812,0,pi if side<0 else 0)
   for k in [-1,1]:
    for y in [-1,1]:b.cyl(g.p(k*1.021,y*1.021,1.627),.083,3.312,'栈道木')
    g.box(b,0,k*.662,3.68,2.742,1.591,.121,'ad6a3a',k*.575)
   g.box(b,0,0,1.334,2.341,2.341,.171,'栈道木')
   for k in range(7):g.box(b,1.242+.242*k,0,1.305-.187*k,.29,.916,.142,'栈道木')
  for i in range(20):
   t=i/19;h=1.34-.562*sin(t*pi)
   f.box(b,(t-.5)*5.466,0,h,.226,1.384,.104,'栈道木')
   for s in [-1,1]:
    b.rod(f.p((t-.5)*5.466,s*.644,h),f.p((t-.5)*5.466,s*.683,h+.811),.022,'775737')
    if i:b.rod(f.p((t-.5)*5.466,s*.683,h+.811),f.p((t-.5-1/19)*5.466,s*.683,prev+.811),.033,'5f4129')
   prev=h
  b.done()
def create():
 south();aviary();arena();train();tower();enclosures()

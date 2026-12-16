"""Secondary map details and representative paddock silhouettes. All animals and furnishings are provisional."""
from meshlib import *
from houses import house,bench,tile
from wheel import fence
from landscape import region,LAND
from random import Random
G='06 · 肥米粒与萌宠乐园/西岛细节'
P='06 · 肥米粒与萌宠乐园/南岛细节'
F='05 · 农家乐园/稻田田埂'
FO='07 · 小森林营地/林下营地家具'
def lotus():
 rng=Random(4917);r=rng.uniform
 # Shallow peripheral clusters at the smaller mapped pools. Never place rosettes outside water.
 for index,(x,v,width,depth,name) in enumerate([(744,887,23,29,'P07 · 荷塘'),(676,362,23,34,'F08 · 湿地'),(745,941,27,20,'P08 · 内湖')]):
  b=Batch(name,P if index!=1 else F)
  for j in range(23):
   a=x+r(-width,width);d=v+r(-depth,depth)
   if region(a,d)!=2:continue
   for k in range(7):
    u=a+r(-3.,3.);w=d+r(-3.,3.)
    if region(u,w)!=2:continue
    h=r(0,.065) if index==2 else r(.02,.404)
    p=pt(u,w,-.525+h);R=r(.123,.385)
    col=rng.choice(['5e803d','3d692f','588943','496f32','739452'])
    b.rod(p-Z*(h+.104),p,.011,'63843d',5)
    for i in range(12):
     t=tau*i/12;s=tau*(i+1)/12
     def rim(a):return p+polar(R*(.96+.049*sin(3.1*a+.68*k)),a,.017+.021*cos(a*3.3))
     b.poly([p,rim(t),rim(s)],col,True)
     if i%3==1:b.rod(p+Z*.002,rim(t),.003,'909e42',4)
    if k!=1 or j%3:continue
    c=p+Z*.255
    b.rod(p,c,.009,'89a445',6)
    b.ball(c,.08,.08,.067,'e6bf55',9,5)
    for k1 in range(12):
     a=k1*2.39
     b.ball(c+polar(.074,a,.031),.084,.038,.041,'eb9ca1' if k1%3 else 'faebdf',6,4,a)
  b.done()
def western():
 # G04 small commemorative wall. No invented text.
 f=Frame.map(369,958,.82);b=Batch('G04 · 景墙与木质格栅',G)
 f.box(b,0,0,1.36,6.3,.321,2.697,'粉墙')
 f.box(b,0,0,.284,6.47,.51,.559,'青砖')
 for j in range(9):
  f.box(b,(j-4)*.672,.203,1.598,.481,.077,1.592,'檐柱')
  for k in range(5):
   f.box(b,(j-4)*.672,.256,1.071+.263*k,.363,.067,.156,'9d382b' if (k+j)%3 else 'b97339')
 tile(b,f,6.831,1.3,2.738,.39,False,.087);b.done()
 # G05, G11, G13, G15. Small timber-fenced runs with shade frames. These illustrate enclosures, not animal counts.
 for i,(u,v,rw,rd,code) in enumerate([(422,1099,11.83,8.12,'G05'),(591,960,8.91,6.41,'G11'),(642,893,6.44,5.07,'G13'),(444,992,8.2,6.45,'G15'),(742,1054,6.86,5.79,'P09'),(843,1028,10.07,6.17,'P02'),(538,1244,6.46,5.47,'P32')]):
  f=Frame.map(u,v,.734);b=Batch(code+' · 小型展区外栏',G if i<=3 else P)
  f.solid(rw,rd)
  for j in range(4):
   g=f.sub(0,0,j*Q);L,D=(rw,rd) if j%2==0 else (rd,rw)
   for k in range(ceil(L/1.42)):
    h=1.346;j1=(k/ceil(L/1.42)-.5)*L
    g.box(b,j1,D*.5,h/2,.132,.138,h,'檐柱')
    if code in ('G05','P32'):
     b.cyl(g.p(j1,D*.5,1.673),.038,3.281,'暗钢',7)
     b.rod(g.p(j1,D*.5,3.29),g.p(0,0,4.23),.026,'暗钢',6)
     for k1 in range(7):
      xx=j1+k1*L/ceil(L/1.42)/7
      g.box(b,xx,D*.5,1.691,.007,.007,3.33,'暗钢')
   for z in (.303,.651,1.05,1.291):g.box(b,0,D*.5,z,L,.067,.087,'栈道木')
   if code in ('G05','P32'):
    for t in range(19):g.box(b,0,D*.5,.096+t*.174,L,.007,.007,'暗钢')
  for j in range(3):
   g=f.sub(.18*rw*(j-1),-rd*.162,j*.62)
   g.box(b,0,0,.51,.098,.151,1.015,'树皮')
   g.box(b,0,0,1.,1.319,1.043,.118,'栈道木')
   if code in ('G05','P32','P09'):
    g.box(b,0,0,1.262,.568,.72,.519,'b38553')
    g.box(b,0,.387,1.27,.26,.018,.274,'乌木')
    for s in [-1,1]:g.box(b,.19*s,0,1.626,.438,.831,.088,'644035',0,-.475*s)
  b.done()
 # G09. Floral globe with a hollow iron armature.
 b=Batch('G09 · 百花球与鸽子广场',G);p=pt(542,961)
 Frame(p).solid(3.08,3.08)
 b.cyl(p+Z*.215,1.376,.438,'砌石',24)
 b.cyl(p+Z*.691,.195,.991,'暗钢',12)
 p+=Z*2.382
 for i in range(9):b.ring(p,1.469,.034,'暗钢',28,polar(1,i*pi/9))
 for i in range(500):
  u=i*2.39996;v=(i+.5)/250-1
  c=p+(polar(sqrt(1-v*v),u)+Z*v)*1.429
  b.ball(c,.152,.148,.148,['9b2930','ae4137','dc8d64','647135','b83447','729535'][int(abs(64*sin(u*.5+v)))%6],5,3)
 p=pt(518,992)
 b.cyl(p+Z*.006,6.421,.034,'江南青石板',36)
 for j in range(3):b.ring(p+Z*.019,2.11*(j+1),.051,'c0afa4',42,cross=4)
 for j in (1,2,3,7):bench(b,Frame(p+polar(5.72,j*pi/4),j*pi/4-Q),0,0,1.921)
 b.done()
 # G12 and P06. Handrail and open rest segments on the map's actual timber deck boundaries.
 for idx,(u,v,label) in enumerate([(627,965,'G12 · 滨水栈道'),(783,860,'P06 · 栈桥'),(485,1544,'C05 · 水边平台'),(521,794,'G01 · 亲水平台')]):
  b=Batch(label,G if idx in [0,3] else P if idx==1 else FO)
  for ring in LAND['wood']['rings']:
   for a,c in zip(ring,ring[1:]):
    av=pt(*a,.07);cv=pt(*c,.07);length=(cv-av).length
    m=mix(av,cv,.5);delta=(m-pt(u,v)).length
    if delta>24.76 or length<.23:continue
    side=Z.cross(cv-av).normalized()
    if not any(region(*page(*(m+side*.78*t)[:2]))==2 for t in [-1,1]):continue
    if min(hypot(x-page(*m[:2])[0],y-page(*m[:2])[1]) for span in BRIDGES for x,y in (span[:2],span[2:4]))<12:continue
    for k in range(ceil(length/2.17)):
     p=mix(av,cv,k/ceil(length/2.17));b.cyl(p+Z*.486,.062,.982,'檐柱',7)
    b.beam(av+Z*.971,cv+Z*.971,.088,.114,'栈道木')
    for z in [.327,.609]:b.rod(av+Z*z,cv+Z*z,.018,'镀锌',5)
  b.done()
def lagoon():
 # P03 service pool on land, P04 small angling area, P20 service block.
 f=Frame.map(823,1006,.693);b=Batch('P03 · 环池阶梯与矮棚',P)
 f.solid(13.8,10.87)
 p=f.o
 b.cyl(p+Z*.141,5.716,.251,'砌石',38);b.cyl(p+Z*.274,5.414,.059,'泳池',38)
 for j in range(26):
  a=(j/26-.49)*pi;c=((j+1)/26-.49)*pi
  for k in range(4):
   x=p+polar(6.08+k*.67,a,.31+k*.249);q=p+polar(6.08+k*.67,c,.31+k*.249)
   b.beam(x,q,.91,.269,'桥面石')
   b.beam(x+Z*.201,q+Z*.201,.367,.117,'栈道木')
  if j%4==0:b.cyl(p+polar(8.36,a,2.051),.084,4.107,'白漆',7)
  b.quad(p+polar(4.8,a,4.37),p+polar(4.8,c,4.37),p+polar(8.73,c,4.04),p+polar(8.73,a,4.04),'c1d6ce' if (j//3)%2 else 'e0d8c3')
 b.done()
 f=Frame.map(786,1055,.751);b=Batch('P04 · 儿童垂钓区休憩架',P)
 for i in range(3):bench(b,f,(i-1)*1.671,-.626,1.342)
 for s in [-1,1]:
  for k in [-1,1]:f.box(b,s*2.254,k*1.047,1.248,.09,.092,2.467,'檐柱')
  f.box(b,0,s*.719,2.732,5.19,1.58,.143,'深色瓦垄',s*.364)
 b.done()
 house(Frame.map(659,1438,.735),9.57,5.348,1,'',1,False,P,20)
def rural():
 # F07 outer panels only. No aphorisms are fabricated.
 b=Batch('F07 · 农耕谚语林木牌',F)
 for j in range(6):
  f=Frame.map(726+j*1.749,392+j*6.13,1.243)
  if region(*page(*f.o[:2]))!=0:continue
  for s in [-1,1]:f.box(b,.711*s,0,1.01,.091,.091,2.035,'檐柱')
  f.box(b,0,0,1.182,1.536,.112,1.01,'栈道木')
  f.box(b,0,.076,1.183,1.38,.043,.907,'b99d72')
  for s in [-1,1]:f.box(b,0,.201*s,2.017,1.943,.494,.122,'屋脊',s*.396)
 b.done()
 # Open-frame camping furniture and kiln silhouettes, unobstructive at route level.
 f=Frame.map(475,1589,-.015);b=Batch('C04 · 农家灶台与案板',FO)
 for i in range(6):
  g=f.sub((i-2.5)*6.481,4.39)
  if region(*page(*g.o[:2]))!=0:continue
  g.box(b,0,0,.412,2.677,.811,.819,'青砖')
  g.box(b,0,0,.846,2.754,.885,.118,'石灰白麻')
  g.box(b,-.663,.412,.311,.425,.062,.327,'乌木')
  b.cyl(g.p(-.664,0,.931),.367,.096,'暗钢',21)
  b.cyl(g.p(-.665,0,.989),.337,.109,'栈道木',19,.24)
  g.box(b,.436,0,.964,.89,.468,.079,'栈道木')
 b.done()
def create():
 western();lotus();lagoon();rural();wildlife()

def wildlife():
 # A small set of static animals within the map's enclosures, modelled in local metres.
 # Sika deer are not counted on site. Physical detail is representative.
 from surfaces import shader
 for key,col in [('鹿背','885030'),('鹿腹','c38a58'),('耳部','cf9373'),('鹿角','b68959'),('鹿蹄','36261f'),('浅斑','ebdcb5'),('白腹','e6d6ae')]:
  shader(key,col,.817)
 rng=Random(242)
 def animal(f,id,scale,buck,spots):
  b=Batch(id+' · 静态鹿形（推定）',P)
  def p(u,v,z):return f.p(scale*u,scale*v,scale*z)
  def body(rings,m,mid=0.):
   prev=None;meridians=20
   for j,(u,z,width,height) in enumerate(rings):
    vs=b.loop(p(u,mid+width*cos(a*tau/meridians),z+height*sin(a*tau/meridians)) for a in range(meridians))
    if not prev:b.face(vs,'鹿背')
    else:
     for k in range(meridians):
      a=(k+1)%meridians;col=m
      if k in (12,13,14,15,16,17):col='鹿腹'
      if k in (14,15):col='白腹'
      b.face((prev[k],vs[k],vs[a],prev[a]),col,True)
    prev=vs
   b.face(vs[::-1],m)
  body([(-.692,.862,.028,.051),(-.656,.852,.124,.137),(-.521,.828,.203,.226),(-.393,.806,.212,.241),(-.219,.784,.191,.224),
    (-.057,.76,.219,.253),(.213,.768,.208,.252),(.349,.782,.183,.224),(.456,.826,.147,.196),(.524,.867,.096,.124),(.546,.885,.042,.075)],'鹿背')
  # Tapered neck, brow and muzzle.
  b.rod(p(.365,0,.857),p(.673,0,1.424),.167*scale,'鹿背',17,.086*scale)
  b.rod(p(.457,0,.772),p(.728,0,1.394),.085*scale,'鹿腹',16,.067*scale)
  body([(.552,1.428,.017,.026),(.603,1.437,.081,.096),(.666,1.423,.098,.125),(.753,1.414,.102,.127),(.813,1.382,.079,.088),(.904,1.331,.064,.069),(.984,1.294,.061,.055),(1.017,1.298,.029,.025)],'鹿背')
  b.ball(p(.998,0,1.316),.031*scale,.051*scale,.03*scale,'鹿蹄',11,6,f.a)
  b.rod(p(-.634,0,.92),p(-.752,.024,.806),.041*scale,'白腹',9,.026*scale)
  for sign in (-1,1):
   b.ball(p(.768,.089*sign,1.455),.024*scale,.012*scale,.02*scale,'1e1714',10,5,f.a)
   b.ball(p(.781,.096*sign,1.459),.006*scale,.005*scale,.004*scale,'d2c9b5',6,3,f.a)
   b.rod(p(.636,.067*sign,1.506),p(.594,.169*sign,1.592),.022*scale,'鹿腹',10,.049*scale)
   b.rod(p(.594,.169*sign,1.592),p(.537,.222*sign,1.653),.049*scale,'鹿背',10,.004*scale)
   b.rod(p(.646,.108*sign,1.559),p(.556,.211*sign,1.648),.026*scale,'耳部',9,.005*scale)
   if buck:
    a=[p(.678,.042*sign,1.513),p(.647,.125*sign,1.729),p(.517,.198*sign,1.923),p(.486,.281*sign,2.07)]
    for i in range(3):b.rod(a[i],a[i+1],(.024-.005*i)*scale,'鹿角',9,max(.003,.019-.006*i)*scale)
    b.rod(a[1],p(.811,.159*sign,1.895),.016*scale,'鹿角',8,.003*scale)
    b.rod(a[2],p(.667,.227*sign,2.065),.014*scale,'鹿角',8,.002*scale)
   for leg in (0,1):
    u=.305 if leg else -.493;v=.132*sign
    knee=u+(.02 if leg else .165)+sign*.038
    hock=u+(.045 if leg else -.052)+sign*.071
    ankle=u+sign*.097;toe=ankle+.086
    a=p(u,v,.824);d=p(knee,v,.495);e=p(hock,v,.331);g=p(ankle,v,.122);h=p(toe,v,.045)
    b.ball(p(u,v,.699),(.109 if leg else .148)*scale,.089*scale,.217*scale,'鹿背',12,6,f.a)
    for A,B,w,z,col in [(a,d,.084 if leg else .127,.052 if leg else .086,'鹿背'),(d,e,.057 if leg else .081,.036,'鹿腹'),(e,g,.034,.02,'鹿腹'),(g,h,.025,.023,'鹿背')]:
     b.rod(A,B,w*scale,col,9,z*scale)
    b.ball(e,.038*scale,.031*scale,.041*scale,'鹿腹',8,5)
    b.ball(g,.029*scale,.025*scale,.036*scale,'鹿背',8,5)
    b.ball(h,.058*scale,.037*scale,.046*scale,'鹿蹄',9,5,f.a)
   if spots:
    for t in range(18):
     u=rng.uniform(-.485,.22);h=rng.uniform(.794,.934)
     width=.201*sqrt(max(.01,1-((h-.777)/.234)**2))
     b.ball(p(u,width*sign,h),.024*scale,.02*scale,.015*scale,'浅斑',7,4,f.a)
  o=b.done();o['说明']='参考图纸展区名称的示意体，未核对实际动物数量和分布。'
 for idx,(x,v,angle,code) in enumerate([(746,1304,.736,'P23'),(833,1199,.774,'P25'),(773,1149,-.794,'P26')]):
  f=Frame.map(x,v,angle)
  animal(f.sub(-1.86,1.43,.31),code,1.15 if idx else 1.01,True,idx==0)
  animal(f.sub(2.123,.762,-2.829),code,.866,False,idx!=1)
  animal(f.sub(.47,2.113,2.796),code,.588,False,True)
 # P27 ostrich/emu area. Two large ground birds for scale.
 for x,v,a in [(717,1196,.059),(711,1199,-.595)]:
  f=Frame.map(x,v,a);b=Batch('P27 · 大型走禽（示意）',P)
  for s in (-1,1):
   q=f.p(0,.126*s,.939);g=f.p(-.056+s*.121,.146*s,.489);toe=f.p(.112+s*.18,.152*s,.057)
   b.rod(q,g,.071,'957559',8,.039);b.rod(g,toe,.036,'ae8c6c',8,.026)
   b.rod(toe,toe+f.x*.196-Z*.031,.027,'957559',7,.011)
  b.ball(f.p(0,0,1.179),.566,.358,.411,'342d29',15,10,a)
  for s in [-1,1]:b.ball(f.p(-.161,.243*s,1.195),.481,.113,.227,'4a4541',12,8,a)
  b.ball(f.p(-.516,0,1.261),.19,.264,.178,'c1b49f',12,8,a)
  b.rod(f.p(.291,0,1.357),f.p(.503,0,1.749),.108,'aa8b79',12,.063)
  b.rod(f.p(.503,0,1.749),f.p(.468,0,2.232),.062,'ba9c85',12,.049)
  b.ball(f.p(.511,0,2.264),.113,.081,.079,'8b8177',13,8,a)
  b.rod(f.p(.581,0,2.262),f.p(.715,0,2.228),.049,'c3ac8b',10,.013)
  for s in [-1,1]:b.ball(f.p(.554,.074*s,2.284),.014,.012,.013,'2c2722',7,4)
  b.done()

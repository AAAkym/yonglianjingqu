"""F03 stone arch, timber crossings, island implements and western wharf."""
from meshlib import *
BR='02 · 牛岛与桥梁'
def arch(f,L,w):
 col=BR+'/F03 · 白拱桥'
 body=Batch('白桥 · 承拱与腹墙',col)
 deck=Batch('白桥 · 石材面层及压顶',col)
 bal=Batch('白桥 · 栏板与望柱',col)
 stone=Batch('白桥 · 砌石拱券',col)
 R=4.78;base=-.695;spring=3.27
 def p(u,d,h=0):return f.p(u*L,d,rise(0,u)+h)
 def soff(u):
  q=(u-.5)*L/R
  return base+spring*sqrt(max(0,1-q*q))
 U=sorted(set([i/104 for i in range(105)]+[.5+R/L*cos(pi*i/80) for i in range(81)]))
 r=w*.5-.084
 for u,v in zip(U,U[1:]):
  if v-u<.000001:continue
  y=soff(u);t=soff(v)
  for s in (-1,1):
   d=s*r
   q=[f.p(u*L,d,y),f.p(v*L,d,t),p(v,d,-.082),p(u,d,-.082)]
   body.poly(q if s==1 else q[::-1],'石灰白麻')
  body.quad(f.p(u*L,-r,y),f.p(v*L,-r,t),f.p(v*L,r,t),f.p(u*L,r,y),'砌石',True)
 colors=['d6d2c8','c8c8bf','c1c3b9','bdbaae','cbcac2','cacac2']
 for i in range(68):
  u,v=i/68,(i+1)/68
  body.quad(p(u,-w*.5,-.022),p(u,w*.5,-.022),p(v,w*.5,-.022),p(v,-w*.5,-.022),'青砖',True)
  for k in range(5):
   d=w*(k-2)/5
   deck.beam(p(u+.00013,d,-.046),p(v-.00013,d,-.046),w/5-.009,.092,'石灰白麻')
  for s in [-1,1]:
   for d,h,depth,ht,m in [(r,-.09,.29,.218,'石灰白麻'),(r,-.237,.31,.075,'a3a398'),(r-.106,.12,.32,.235,'石灰白麻')]:
    deck.beam(p(u,s*d,h),p(v,s*d,h),depth,ht,m)
 for s in [-1,1]:
  def archstone(a,h,off):return f.p(L*.5+(R+h)*cos(a),s*(r+off),base+(spring+h)*sin(a))
  for i in range(35):
   a=pi*i/35;b=pi*(i+1)/35
   k=.427 if i==17 else .34
   A=archstone(a,-.018,.09);B=archstone(a,k,.09);C=archstone(b,k,.09);D=archstone(b,-.018,.09)
   stone.poly([A,B,C,D] if s==1 else [D,C,B,A],colors[(i*17)%len(colors)])
   stone.quad(A,D,archstone(b,0,-.01),archstone(a,0,-.01),'石灰白麻')
   stone.rod(A,B,.011,'8c8b84',6)
   stone.beam(A,D,.054,.04,'e0dfd8')
   stone.beam(B,C,.074,.055,'d9d8cb')
  for dx in [-1,1]:
   pos=L*.5+dx*5.32
   f.box(stone,pos,s*r,.17,.51,.343,1.63,'石灰白麻')
   f.box(stone,pos,s*r,1.02,.659,.439,.128,'d9d7ce')
   f.box(stone,pos,s*r,-.28,.71,.474,.285,'9b998a')
  d=s*(w/2-.215)
  for i in range(23):
   u=i/22;v=(i+1)/22
   x=p(u,d);m=.28 if i in (0,11,22) else .225
   for h,ht,ds,c in [(.56,1.08,m,'粉墙'),(.108,.216,m+.105,'石灰白麻'),(.284,.116,m+.072,'cccac1'),(1.013,.081,m+.071,'石灰白麻'),(1.091,.09,m+.037,'粉墙')]:
    bal.box(x+Z*h,ds,ds,ht,c,f.a)
   bal.frustum(x,[(1.13,.103),(1.203,.12),(1.25,.085),(1.31,.028),(1.312,.001)],'粉墙',10)
   if i==22:continue
   for h,w1,h1,c in [(.296,.156,.143,'石灰白麻'),(.853,.165,.068,'cccac1'),(.938,.166,.116,'粉墙')]:
    bal.beam(p(u,d,h),p(v,d,h),w1,h1,c)
   for j in range(1,5):
    A=p(u+j/(5*22),d)
    bal.box(A+Z*.578,.099,.115,.532,'粉墙',f.a)
    bal.box(A+Z*.46,.142,.14,.07,'石灰白麻',f.a)
    bal.box(A+Z*.78,.132,.134,.064,'石灰白麻',f.a)
 attrs(body.done(),source='原片 01:05 / 05:05 · F03',height_source='以可见单孔拱形拟合，非量测')
 deck.done(bevel=.003);stone.done();bal.done(bevel=.009)
def timber(idx,f,L,w):
 b=Batch('木桥 %02d · 纵梁与栏杆'%idx,BR+'/园内步行桥')
 panel=Batch('木桥 %02d · 桥面板'%idx,BR+'/园内步行桥')
 def p(t,d,y=0):return f.p(t*L,d,y+rise(idx,t))
 n=ceil(L/.23)
 for i in range(n):panel.beam(p(i/n+.00011,0,-.065),p((i+1)/n-.00011,0,-.065),w,.13,'乌木' if idx==1 or i%8==0 else '栈道木')
 n=ceil(L/2.2)
 for s in [-1,1]:
  d=s*(w*.5-.2)
  for j in range(n+1):
   u=j/n;v=(j+1)/n
   a=p(u,d)
   b.box(a+Z*.538,.151,.148,1.14,'乌木',f.a)
   b.box(a+Z*1.1,.187,.19,.088,'暗钢',f.a)
   if j%2==1:
    b.rod(f.p(L*u,d,-1.08),a-Z*.147,.191,'86a0a3',12)
    b.box(a-Z*.298,.38,.38,.24,'乌木',f.a)
   if j==n:continue
   for y,dep,h,c in [(-.219,.32,.36,'乌木'),(.23,.123,.104,'乌木'),(.994,.148,.102,'栈道木')]:
    b.beam(p(u,d,y),p(v,d,y),dep,h,c)
   for r in [-1,1]:b.beam(p(u,d,.58+.362*r),p(v,d,.58-.362*r),.073,.073,'乌木')
 b.done();panel.done()
 if idx==1:
  bu=Batch('白红救生圈',BR)
  center=p(.48,1+w/2-.7,.862)
  for k in range(8):bu.ring(center,.419,.093,'白漆' if k%2 else '朱漆',8,f.v,pi/4,k*pi/4,8)
  bu.done()
def island():
 col=BR+'/F03 · 牧场与风车'
 b=Batch('白色三横杆围栏',col)
 ring=[pt(x*.94+596*.06,y*.94+613*.06) for x,y in rings('lake')[6]]
 for i,(a,d) in enumerate(zip(ring,ring[1:]+[ring[0]])):
  x,y=page(*a[:2])
  if x>638 and 610<y<663:continue
  l=(d-a).length
  if l<.01:continue
  ang=atan2((d-a).y,(d-a).x)
  for j in range(ceil(l/3.15)):
   p=mix(a,d,j/ceil(l/3.15))
   b.box(p+Z*.69,.141,.139,1.39,'白漆',ang)
   b.box(p+Z*1.381,.162,.159,.044,'白漆',ang)
  for h in [.347,.786,1.223]:b.beam(a+Z*h,d+Z*h,.082,.107,'白漆')
 b.done(bevel=.006)
 b=Batch('岛上 · 白框与木栅',col)
 for x,v,ang,w in [(566,607,.95,4.27),(593,666,.83,3.64)]:
  g=Frame.map(x,v,ang)
  for s in [-1,1]:
   b.rod(g.p(s*w*.42),g.p(s*w*.42,0,2.65),.073,'白漆')
   b.rod(g.p(s*w*.21,0,2.6),g.p(s*w*.21,0,2.29),.015,'暖金')
  b.rod(g.p(-w*.5,0,2.64),g.p(w*.5,0,2.64),.088,'白漆')
 f=Frame.map(568,631,.879)
 for j in range(-9,10):
  h=2.16+.182*cos(j*1.37)
  f.box(b,j*.249,0,h*.5,.177,.09,h,'栈道木')
 for i in range(3):f.box(b,0,-.072,.35+i*.67,4.61,.09,.082,'乌木')
 # No assumed text on this board.
 for x,v in [(578,617),(601,582),(546,633)]:
  t=pt(x,v)
  for i in range(3):b.rod(t+polar(.93,i*tau/3),t+Z*1.42,.049,'ba9f71')
  b.ring(t+Z*1.42,.15,.035,'乌木')
 b.done()
 f=Frame.map(580,601,.902)
 b=Batch('彩色风车 · 桁架',col)
 for c in [-1,1]:
  for s in [-1,1]:
   b.rod(f.p(c*1.53,s*1.53),f.p(c*.368,s*.368,6.3),.094,'白漆',12,.055)
   f.box(b,c*1.53,s*1.53,.074,.272,.275,.148,'砌石')
  for z in [1.9,3.42,4.73,5.73]:
   t=1.53-(1.53-.36)*z/6.3
   b.rod(f.p(c*t,-t,z),f.p(c*t,t,z),.039,'白漆')
   b.rod(f.p(-t,c*t,z),f.p(t,c*t,z),.039,'白漆')
 b.rod(f.p(0,-.77,6.34),f.p(0,.755,6.34),.183,'暗钢',16)
 b.done()
 hub=f.p(0,.83,6.34)
 b=Batch('彩色风车 · 12 片叶轮',col)
 colors=['f6c936','46adbc','df4339','e1ebd8','1769ab','80af4e']
 for j in range(12):
  a=j*tau/12
  v=f.x*cos(a)+Z*sin(a)
  d=-f.x*sin(a)+Z*cos(a)
  b.rod(hub,hub+v*2.57,.028,'白漆',6)
  p=hub+v*.742;q=hub+v*2.6
  b.quad(p-d*.085,p+d*.085,q+d*.22+f.v*.068,q-d*.22-f.v*.068,colors[j%6])
  b.beam(q-d*.22-f.v*.068,q+d*.22+f.v*.068,.029,.028,colors[j%6])
 b.rod(hub-f.v*.16,hub+f.v*.251,.266,'白漆',18)
 b.ball(hub+f.v*.238,.169,.169,.17,'暖金')
 o=b.done(hub);o.rotation_mode='AXIS_ANGLE';o.rotation_axis_angle=(0,*f.v)
 o['旋转轴']=list(f.v)
def other():
 b=Batch('湖畔步道 · 园灯','01 · 场地 /步道细部')
 for i,row in enumerate(PATHS[:5]):
  if i==2:continue
  for (x,v),(x1,v1) in zip(row,row[1:]):
   L=hypot(x1-x,v1-v)
   for t in range(24,int(L-12),59):
    px=x+(x1-x)*t/L+(v1-v)/L*7.28;pv=v+(v1-v)*t/L-(x1-x)/L*7.28
    if any((px-bx)**2+(pv-bv)**2<15**2 for bx,bv,*_ in BRIDGES):continue
    a=pt(px,pv)
    b.cyl(a+Z*1.51,.062,3.03,'暗钢',10,.042);b.cyl(a+Z*.23,.127,.46,'暗钢')
    b.cyl(a+Z*3.144,.245,.393,'灯芯',8,.291)
    b.cyl(a+Z*3.377,.369,.157,'暗钢',8,.048)
    for j in range(4):b.rod(a+polar(.246,j*pi/2,2.937),a+polar(.283,j*pi/2,3.32),.018,'暗钢')
 b.done()
 for n in range(9):
  f=Frame.map(442+4.18*n,668-4.3*n,.79)
  b=Batch('码头游船 %02d'%(n+1),'02 · 牛岛与桥梁/西门游船码头')
  col='轿厢'+str(n%4)
  b.ball(f.p(0,0,-.41),1.201,2.208,.581,col,18,8,f.a)
  f.box(b,0,-.12,.02,2.192,2.89,.523,'白漆')
  f.box(b,0,0,.276,1.997,2.369,.048,'窗玻')
  for s in [-1,1]:
   for d in [-1,1]:b.rod(f.p(.935*s,1.132*d,.21),f.p(.817*s,1.108*d,1.633),.038,'镀锌')
   f.box(b,0,s*.71,.44,1.833,.54,.25,'fff5db')
  f.box(b,0,-.05,1.651,2.078,2.816,.156,col)
  b.done(bevel=.017)
def create():
 for i,(x,v,u,t,w,h) in enumerate(BRIDGES):
  p,q=pt(x,v),pt(u,t);a=atan2(q.y-p.y,q.x-p.x);f=Frame(p,a)
  if i==0:arch(f,(p-q).length,w)
  else:timber(i,f,(p-q).length,w)
 island();other()

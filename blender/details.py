"""Ground-scale items inferred from the shoreline silhouettes and aerial views.
All signs and furnishings are individually replaceable approximations."""
from meshlib import *
from landscape import region,LAND
from houses import bench,lantern,plaque,pot,tile
from wheel import fence
from random import Random
C='01 · 场地 /临水工艺'
GR='09 · 绿化景观/密集灌草'
def reeds():
 rng=Random(619);r=rng.uniform;pick=rng.choice
 beds=[]
 for k in range(4):
  b=Batch('水生草簇 · %02d'%k,GR)
  for i in range(42 if k else 18):
   angle=r(0,tau)
   root=polar(r(0,.44),angle,-.14)
   axis=polar(1,angle)
   H=r(.82,1.62);L=r(.32,.77);leaf=Z.cross(axis)*r(.011,.031)
   bend=r(.11,.46)
   p=root
   color=pick(['7d7937','8c9047','64682b','737536','817a3b','芦苇'])
   for j in range(1,6):
    t=j/5;q=root+axis*L*t*t+Z*H*(t-bend*t**3)
    b.quad(p-leaf*(1-.096*(j-1)),q-leaf*(1-.133*j),q+leaf*(1-.133*j),p+leaf*(1-.096*(j-1)),color,True)
    p=q
   if k%2 and i%7==1:
    p=root+Z*H*1.096+axis*.255
    b.rod(root,p,.012,'939259',5,.006)
    b.ball(p,.042,.038,.187,'b5a166',6,4)
  beds.append(b.make((0,0,0)))
 for ring in LAND['lake']['rings']:
  length=0.
  for pp,qq in zip(ring,ring[1:]):
   a,b=pt(*pp),pt(*qq);D=(b-a).length
   if D<.03:continue
   u=(b-a)/D;d=Z.cross(u)
   t=-length
   while t<D:
    c=a+u*t;x,v=page(*c[:2]);t+=r(.64,1.76)
    if v<320 or (x-587)**2+(v-611)**2<56**2:continue
    wet=region(*page(*(c+d*.751)[:2]))
    sign=1 if wet==2 else -1
    shore=c-d*(sign*.919)
    if region(*page(*shore[:2]))!=0 or region(*page(*(c+d*(sign*.744))[:2]))!=2:continue
    near=x<805 and 431<v<670
    if v<700 and x>523 and x<653 and v>571 and x-v<19:continue
    chance=(sin(.113*x-.032*v)+sin(.051*x+.119*v))*.295
    if rng.random()>(.465 if near else .31)+chance:continue
    for j in range(2 if near or chance>.2 else 1):
     h=r(.62,1.316)
     loc=c+d*sign*r(.25,.729)+u*r(-.32,.32);loc.z=-.574
     size=r(.73,1.43);strength=(.74 if x<707 and v<668 else 1.02)
     dataobject('水生草簇',pick(beds),GR,loc,r(0,tau),(size,size,h*strength))
   length=D-t
def bank_works():
 # Extra detailing at the north-west timber bridge.
 f=Frame.map(517,549,atan2(48,53));L=hypot(53,48)*S
 b=Batch('木桥下的桩排和挂环',C)
 for j in range(1,8):
  x=L*j/8;h=.054+.68*sin(pi*j/8)**1.16-.298
  f.box(b,x,0,h-.24,.276,6.153,.35,'乌木')
  for s in [-1,1]:
   b.rod(f.p(x,s*2.36,-1.052),f.p(x,s*2.36,h-.103),.181,'9f9e97')
   f.box(b,x,s*2.36,-.411,.382,.382,.384,'6d796f')
   b.beam(f.p(x,s*2.36,-.466),f.p(x+.906,s*2.36,h-.136),.142,.154,'乌木')
   b.beam(f.p(x,s*2.36,-.466),f.p(x-.906,s*2.36,h-.136),.142,.154,'乌木')
 for x in [2.92,L-3.04]:
  y=3.179
  b.cyl(f.p(x,y,1.015),.051,1.996,'白漆',8)
  for k in range(8):b.ring(f.p(x,y+.066,1.735),.294,.074,'f4e6c6' if k%2 else 'b03221',6,f.v,pi/4,k*pi/4,7)
 b.done()
 # Shelters on the opposite bank have long grey roof ridges in the original photo.
 for i,(x,v,a,W) in enumerate([(615,505,.725,10.6),(627,500,.725,9.1),(620,465,.72,6.58),(468,553,-.13,5.16)]):
  if region(x,v)!=0:continue
  f=Frame.map(x,v,a);b=Batch('临水木廊 %02d'%(i+1),C)
  for s in [-1,1]:
   for j in [-1,0,1]:
    f.box(b,j*(W/2-.348),s*1.244,1.442,.177,.177,2.883,'檐柱')
    f.box(b,j*(W/2-.348),s*1.244,.151,.312,.318,.302,'砌石')
   f.box(b,0,s*1.244,2.803,W-.25,.211,.294,'檐柱')
  f.box(b,0,0,.122,W,3.25,.234,'青砖')
  tile(b,f,W+.991,4.285,2.86,1.124,True)
  for j in [-1,1]:bench(b,f,j*W*.233,-.911,W*.31)
  b.done()
 # Spare tires and mooring cleats at the two marine landings.
 b=Batch('码头防护环与系船柱',C)
 for poly in LAND['wood']['rings']:
  if len(poly)<4:continue
  for u,v in zip(poly,poly[1:]):
   a,c=pt(*u),pt(*v);L=(a-c).length
   if L<4.2:continue
   q=(c-a).normalized();d=Z.cross(q)
   for j in range(ceil(L/4.22)):
    p=mix(a,c,(j+.32)/ceil(L/4.22))
    side=next((s for s in (-1,1) if region(*page(*(p+d*s*.551)[:2]))==2),None)
    if side is None:continue
    mount=p+d*side*.156
    b.ring(mount-Z*.193,.241,.077,'2a2d2a',14,d,cross=7)
    b.cyl(p-d*side*.167+Z*.16,.062,.261,'暗钢',9)
    b.rod(p-d*side*.167+Z*.24+q*.13,p-d*side*.167+Z*.24-q*.132,.039,'镀锌',8)
 b.done()
def craft():
 f=Frame.map(*SHOP_ORIGIN)
 b=Batch('店廊 · 檐灯与小型展架','04 · 临水作坊/沿街立面')
 # Ceramic vessels, ginger jars and wooden drying racks.
 for idx,(u,v,a) in enumerate([(-88,5,0),(-72,5,0),(-51,3,0),(-29,3,0),(-16,3,0),(-65,22,pi),(-22,22,pi),(-8,23,pi)]):
  g=f.sub(u*S,v*S,a)
  g.box(b,0,.42,.816,2.016,.748,.088,'栈道木')
  for x in [-.838,.838]:
   for d in [-.247,.247]:
    g.box(b,x,.42+d,.396,.095,.085,.786,'檐柱')
   g.box(b,x,.419,.391,.118,.613,.098,'檐柱')
  for k in range(4):
   x=(k-1.5)*.442;h=1+.26*sin(6.435*k+idx)
   p=g.p(x,.386,.861)
   b.frustum(p,[(0,.099),(.018,.121),(.061*h,.139),(.174*h,.17),(.249*h,.164),(.368*h,.073),(.391*h,.068),(.415*h,.092),(.443*h,.085),(.443*h,.064),(.353*h,.052)],['6a3a24','917545','497778','ada98a'][(idx+k)%4],16)
   b.ring(p+Z*.392*h,.075,.007,'d7bf78',16)
   if (idx+k)%4==0:
    b.cyl(p+Z*.463*h,.095,.043,'a94b29',16,.067)
  if idx%3==1:pot(b,g,1.859,.504,.972,3)
 for x in [-80,-62,-41,-15,0]:
  g=f.sub(x*S,21*S,pi)
  for s in [-1,1]:
   g.box(b,s*.073,.457,2.84,.038,1.172,.065,'檐柱')
  lantern(b,g,0,.918,2.206,.734)
 b.done()
 # Low decorative planting strips, separated by footpaths.
 b=Batch('作坊院墙 · 矮花池','04 · 临水作坊/临水围墙')
 for x,v,w in [(-101,-93,9.4),(-73,-91,6.831),(-137,-86,9.95),(-155,-92,7.795),(-104,21,5.517)]:
  g=f.sub(x*S,v*S)
  g.box(b,0,0,.133,w,1.123,.263,'旧砖驳岸')
  g.box(b,0,0,.273,w+.088,1.166,.096,'石灰白麻')
  g.box(b,0,0,.289,w-.163,.94,.078,'林下腐殖土')
  for j in range(ceil(w/.516)):
   p=g.p((j/ceil(w/.516)-.5)*(w-.338),0,.279)
   PLANTERS.append((p,.758))
 b.done()
def meadow():
 # Sparse activity furniture along the eastern side of the central lawn. Temporary cloth canopies.
 f=Frame.map(895,726,-.711)
 b=Batch('阳光草坪 · 临时篷架（推定）','05 · 阳光草坪')
 for k in range(3):
  g=f.sub((k-1)*6.059,0)
  if region(*page(*g.o[:2]))!=0:continue
  for x in [-1,1]:
   for v in [-1,1]:
    p=g.p(x*2.78,v*2.597)
    b.cyl(p+Z*1.557,.066,3.112,'白漆',9,.048)
    b.beam(p+Z*3.087,g.p(0,0,4.617),.059,.074,'白漆')
  for i in range(4):
   sub=g.sub(0,0,pi*i/2)
   for j in range(8):
    a=j/8;t=(j+1)/8
    def part(q,side):
     shape=1-q
     return sub.p(side*(2.821 if i%2==0 else 2.637)*shape,(2.637 if i%2==0 else 2.821)*shape,3.117+.65*q+1.117*q*q)
    b.quad(part(a,-1),part(a,1),part(t,1),part(t,-1),'e7e1cf',True)
   sub.box(b,0,(2.637 if i%2==0 else 2.821),3.032,5.642 if i%2==0 else 5.267,.048,.173,'ded5bf')
  for j in range(2):bench(b,g,(2*j-1)*1.364,.433)
 b.done()
def create():
 bank_works();reeds();craft();meadow();waterpark()


def waterpark():
 c='08 · 水上乐园/场地细部'
 # Light roof trusses at the wave-pool stage; reference 02:50 and 04:50.
 f=Frame.map(1270,554,-.598)
 b=Batch('舞台上方 · 桁架与弧形顶棚',c)
 for v in [-5.743,-1.196,3.732,6.133]:
  def arch(t,h):return f.p((t-.5)*23.39,v,4.427+3.417*sin(pi*t)+h)
  for j in range(24):
   u=j/24;t=(j+1)/24
   for h in [0,.517]:b.rod(arch(u,h),arch(t,h),.075,'白漆',7)
   b.rod(arch(u,.517*(j%2)),arch(t,.517*(1-j%2)),.037,'镀锌',6)
   if v!=6.133:
    def rim(a,z):return f.p((a-.5)*23.39,z,4.974+3.417*sin(pi*a))
    last={-5.743:-1.196,-1.196:3.732,3.732:6.133}[v]
    b.quad(rim(u,v),rim(t,v),rim(t,last),rim(u,last),'529a9f' if (j//3)%2 else '8cc3bc',True)
   if v==6.133 and j%3==0:b.ball(arch(t,-.19),.163,.207,.256,'暗钢')
  for a in (0,1):
   p=arch(a,0);b.rod(V((p.x,p.y,.08)),p,.159,'白漆')
 f.box(b,0,-4.113,2.147,16.815,.355,3.713,'254968')
 for side in (-1,1):
  f.box(b,9.67*side,1.962,1.588,1.34,.963,3.164,'暗钢')
  for j in range(3):b.rod(f.p(9.67*side,2.359,.618+j*.893),f.p(9.67*side,2.546,.618+j*.893),.436,'24282a',20)
 b.done()
 b=Batch('漂流河、儿童池及大池 · 池边标带',c)
 for r in LAND['pools']['rings']:
  for i,(p,q) in enumerate(zip(r,r[1:])):
   x=pt(*p,.123);y=pt(*q,.123)
   if (x-y).length<.008:continue
   b.beam(x,y,.32,.023,'dbe2dc')
   normal=(y-x).normalized().cross(Z)
   for s in (-1,1):
    a=x+normal*.36*s;d=y+normal*.36*s
    middle=mix(a,d,.5)
    if region(*page(*middle[:2]))==3:
     a.z=d.z=.075
     b.beam(a,d,.288,.019,'65a3ae' if i%9 else 'd6bc84')
 b.done()
 # Slatted shade strips and lifebuoy stands, indicative furnishing, not operational inventory.
 for i,(x,v,angle,count) in enumerate([(1011,665,-.15,5),(1068,430,-.315,6),(1147,434,-.387,4),(1227,466,-.36,4),(1294,601,-1.017,6),(1281,681,-1.074,8),(953,413,-.3,4)]):
  f=Frame.map(x,v,angle)
  b=Batch('遮阳构架与坐凳 %02d'%i,c)
  for j in range(count):
   g=f.sub((j-count*.5)*3.729,0)
   if region(*page(*g.o[:2])) not in [0,3]:continue
   protect=False
   for p0,p1 in zip(PATHS[6],PATHS[6][1:]):
    u,v1=pt(*p0),pt(*p1);direction=v1-u
    ratio=max(0,min(1,(g.o-u).dot(direction)/max(.0001,direction.length_squared)))
    if (u+direction*ratio-g.o).length<4.446:protect=True;break
   if protect:continue
   for s in [-1,1]:
    for a in [-1,1]:b.cyl(g.p(1.765*s,1.064*a,1.451),.048,2.85,'白漆',7)
    g.box(b,0,.75*s,3.06,3.71,1.668,.106,'358a95' if j%3 else 'dee2ce',s*.21)
   bench(b,g,0,-.36,2.35);g.solid(2.362,.585,0,-.36)
  b.done()
 b=Batch('环池座椅与木格休息隔断',c)
 for j in range(11):
  v=467+j*19;x=909-(v-467)*.431
  g=Frame.map(x,v,-.367)
  if region(x,v) not in [0,3]:continue
  for s in [-1,1]:b.cyl(g.p(0,s*1.474,1.092),.081,2.166,'白漆',8)
  for k in range(26):g.box(b,0,0,.24+k*.073,.083,3.02,.043,'b89b68')
  for k in [0,1]:
   g.box(b,1.673,.63-k*1.16,.344,2.268,.872,.143,'ede6d4')
   g.box(b,2.419,.63-k*1.16,.504,.792,.883,.115,'c8d6cf',rot=.37)
 b.done()

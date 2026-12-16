"""Courtyards, shop fronts, farm, both entrances and the long glazed hall."""
from meshlib import *
from random import Random
C='04 · 临水作坊'
FARM='05 · 农家乐园'
NORTH='06 · 北门与文体馆'
rng=Random(30192)
def plaque(b,f,word,width,h,z,v,thin=False):
 m='石灰白麻' if thin else '招牌漆';tone='暗钢' if thin else '暖金'
 f.box(b,0,v,z,width+.101,.13,h+.091,'乌木')
 f.box(b,0,v+.077,z,width,.043,h,m)
 for s in [-1,1]:
  f.box(b,0,v+.109,z+s*(h*.5-.037),width-.059,.014,.016,tone)
  f.box(b,s*(width*.5-.039),v+.11,z,.017,.015,h-.066,tone)
 fontmesh(word,f,width*.87,h*.705,tone if thin else 'efd194',b.coll,0,v+.13,z,.019)
def lantern(b,f,x,v,z,s=1):
 p=f.p(x,v,z)
 b.frustum(p,[(k*s,r*s) for k,r in [(-.278,.104),(-.228,.182),(-.119,.242),(0,.264),(.112,.242),(.228,.177),(.27,.117)]],'灯笼',20)
 for j in range(12):
  a=j*tau/12
  b.rail([p+polar(r*s,a,h*s) for h,r in [(-.248,.162),(-.129,.24),(.0,.262),(.13,.24),(.249,.16)]],.006*s,'e16a26',5)
 for d in [-1,1]:b.cyl(p+Z*.259*s,.147*s,.067*s,'暖金',12)
 b.rod(p-Z*.261*s,p-Z*.326*s,.02*s,'暖金')
 b.rod(p-Z*.318*s,p-Z*.521*s,.041*s,'c64b1e',9,.068*s)
 b.rod(p+Z*.27*s,p+Z*.62*s,.018,'暗钢')
def pot(b,f,x,v,size=1,tone=0):
 p=f.p(x,v,0)
 b.frustum(p,[(h*size,r*size) for h,r in [(0,.281),(.039,.297),(.104,.269),(.339,.373),(.523,.386),(.578,.338),(.62,.386),(.656,.385),(.658,.331),(.601,.302)]],['釉陶','496365','913d26','334754'][tone%4],20)
 b.cyl(p+Z*.614*size,size*.334,.023,'49362e',16)
 b.ring(p+Z*(.511*size),.385*size,.015,'b49c74',18)
 PLANTERS.append((p+Z*.61*size,size))
 for j in range(10):
  a=j*2.4
  q=p+polar(size*.244,a,size*(1.018+.132*sin(j*.64)))
  b.rod(p+Z*.59*size,q,.011,'46562a',4)
  b.ball(q,size*.052,size*.046,size*.046,['e5b458','e89967','f0dbc7','cc4632'][tone%4],7,4)
def bench(b,f,x,v,w=1.922):
 for s in [-1,1]:
  f.box(b,x+s*(w*.36),v,.221,.151,.516,.41,'暗钢')
  f.box(b,x+s*(w*.36),v-.269,.608,.077,.063,.687,'暗钢',-.113)
 for j in range(5):f.box(b,x,v-.2+.101*j,.447,w,.091,.061,'栈道木')
 for j in range(3):f.box(b,x,v-.259+j*.017,.653+j*.111,w,.047,.096,'栈道木',-.123)
def tile(b,f,w,d,h,rise,hero=False,lift=.207):
 # A ruled roof surface with slight camber, tipped corners and cylindrical weathering caps.
 def q(u,t,side):
  return f.p(u*w*.5,t*d*.5*side,h+rise*(1-t)*(1-t*.237)+abs(u)**6*lift*(.44+.56*t))
 for s in [-1,1]:
  for j in range(20):
   u=j/10-1;v=(j+1)/10-1
   for k in range(5):
    a=k/5;c=(k+1)/5
    ps=[q(u,a,s),q(u,c,s),q(v,c,s),q(v,a,s)]
    b.poly(ps if s>0 else ps[::-1],'深色瓦垄',True)
   A=q(u,1,s);B=q(v,1,s)
   b.beam(A-Z*.105,B-Z*.105,.181,.202,'屋脊')
   b.beam(A-Z*.224,B-Z*.224,.201,.066,'檐柱')
  for edge in [-1,1]:
   e=[q(edge,k/6,s) for k in range(7)]
   b.rail(e,.124,'屋脊',8)
  if hero:
   n=max(4,int(w/.257))
   for j in range(n+1):
    x=2*j/n-1
    b.rail([q(x,t/4,s)+Z*.003 for t in range(5)],.069,'蓝灰瓦' if j%7 else '屋脊',7)
    b.rod(q(x,1,s)+f.v*s*.067,q(x,1,s)-f.v*s*.096,.077,'屋脊',8)
    if j%2==0:
     f.box(b,x*w*.5,s*(d*.5-.512),h-.135,.097,1.012,.129,'乌木',s*.176)
 b.rail([q(t/10,0,1)+Z*.076 for t in range(-10,11)],.174,'屋脊',10)
 for e in [-1,1]:
  p=q(e,0,1)
  b.beam(p-f.x*(e*.72)+Z*.141,p+f.x*(e*.12)+Z*.324,.281,.185,'屋脊')
  b.ball(p+f.x*(e*.119)+Z*.363,.144,.161,.199,'屋脊')
def window(b,f,x,v,z,w,h,hero=False):
 f.box(b,x,v+.042,z,w,.139,h,'窗玻')
 f.box(b,x,v+.1,z-h*.5-.068,w+.211,.285,.128,'青砖')
 for sign in [-1,1]:
  f.box(b,x+sign*(w*.5-.042),v+.135,z,.082,.133,h+.01,'檐柱')
  f.box(b,x,v+.135,z+sign*(h*.5-.052),w,.134,.109,'檐柱')
 if not hero:
  for i in [-1,0,1]:f.box(b,x+i*w*.242,v+.116,z,.057,.058,h,'乌木')
  f.box(b,x,v+.138,z+.29*h,w,.06,.052,'乌木')
  return
 for i in range(-3,4):
  f.box(b,x+i*w/8,v+.144,z,.036 if i%2 else .058,.064,h,'檐柱')
 for k in [-.349,-.264,.253,.348]:
  f.box(b,x,v+.142,z+h*k,w,.089,.041,'乌木')
 for k in [-1,1]:
  for j in range(8):f.box(b,x+(j-3.5)*w/8,v+.175,z+k*h*.382,.026,.047,h*.177,'檐柱')
def threshold(b,f,z,d,w,hero):
 v=d/2
 f.box(b,0,v+.038,1.387,w+.201,.207,2.751,'201915')
 f.box(b,0,v+.346,.104,w+.64,.783,.157,'江南青石板')
 f.box(b,0,v+.837,.057,w+.661,.241,.082,'砌石')
 for s in [-1,1]:
  f.box(b,s*w*.25,v+.154,1.417,w*.48,.123,2.476,'檐柱')
  window(b,f,s*w*.25,v+.168,1.914,w*.402,1.267,hero)
  for y in [.333,1.078]:f.box(b,s*w*.253,v+.238,y,w*.378,.042,.054,'8e6542')
  b.rod(f.p(s*.108,v+.228,1.123),f.p(s*.108,v+.276,1.123),.069,'暖金',12)
  b.ring(f.p(s*.108,v+.297,1.023),.087,.013,'暖金',14,f.v)
def awning(b,f,w,d,h,idx,label):
 col=['深蓝布','994634','8e8258','2f4455'][idx%4];v=d/2
 width=min(3.185,w*.55)
 for s in [-1,1]:
  x=s*(width*.5-.086)
  f.box(b,x,v+.511,3.232,.108,1.263,.126,'檐柱')
  b.beam(f.p(x,v+.161,2.746),f.p(x,v+.857,3.246),.102,.116,'檐柱')
  f.box(b,x,v+.299,1.5,.151,.158,2.866,'檐柱')
  f.box(b,x,v+.299,.199,.258,.264,.317,'江南青石板')
  pot(b,f,s*min(w*.39,2.33),v+.722,.76+.133*((idx+1)%3),idx)
 f.box(b,0,v+.704,3.383,width+.821,1.52,.138,'深色瓦垄',.145)
 f.box(b,0,v+.921,2.654,width+.111,.089,.085,'檐柱')
 for j in range(5):
  x=(j-2)*width/5
  for k in range(8):
   a=x-width*.098+k*width*.0244;q=a+width*.0244
   edge=.945+.021*sin(k*1.571);edge1=.945+.021*sin((k+1)*1.571)
   b.quad(f.p(a,v+edge,2.127),f.p(q,v+edge1,2.127),f.p(q,v+edge1,2.616),f.p(a,v+edge,2.616),col,True)
  f.box(b,x,v+.967,2.164,width/5-.027,.008,.014,'ddd1a0')
  b.ring(f.p(x,v+.978,2.376),.122,.008,'d4c49d',15,f.v,cross=4)
  for a in [0,pi/2]:
   b.beam(f.p(x-.081*cos(a),v+.975,2.37-.081*sin(a)),f.p(x+.081*cos(a),v+.975,2.37+.081*sin(a)),.012,.014,'e3cca2')
 plaque(b,f,label,min(3.19,w*.75),.62,2.971,v+.457)
 for s in [-1,1]:lantern(b,f,s*min(w*.402,2.211),v+.574,2.483,1.09)
 if w>10.6:
  bench(b,f,-w*.34,v+.629)
  for j in range(5):
   p=f.p(w*.318+(j-2)*.312,v+.534,1.181)
   b.frustum(p,[(0,.105),(.084,.13),(.21,.116),(.28,.06),(.288,.053)],'釉陶',12)
   b.cyl(p+Z*.295,.066,.026,'821a0a',12)
  f.box(b,w*.318,v+.438,1.107,1.791,.618,.141,'檐柱')
  for k in [-1,1]:f.box(b,w*.318+k*.71,v+.454,.56,.115,.339,1.029,'乌木')
def house(f,w,d,floors=1,label='',front=1,hero=False,coll=C,index=0,solid=True):
 name=label or '民居 %02d'%index
 b=Batch(name+' · 粉墙与门窗',coll)
 height=3.44*floors+.175;rise=min(d*.301,2.924)
 if solid:f.solid(w,d)
 f.box(b,0,0,.305,w+.094,d+.111,.61,'青砖')
 f.box(b,0,0,(.522+height)/2,w,d,height-.522,'粉墙')
 f.box(b,0,0,height-.144,w+.117,d+.12,.265,'檐柱')
 for j in range(1,floors):f.box(b,0,0,j*3.423,w+.211,d+.213,.241,'乌木')
 if hero:
  for y in [.16,.29,.427,.561]:f.box(b,0,0,y,w+.109,d+.123,.012,'353738')
 for s in [-1,1]:
  face=f.sub(0,0,0 if s>0 else pi);main=front==s
  n=max(3,floor(w/2.88)|1);bw=w/n
  for j in range(n):
   x=(j+.5)*bw-w*.5;door=main and j==(n-1)//2
   for k in range(floors):
    y=k*3.44+1.829;sw=min(bw*.695,2.212)
    if k==0 and door:threshold(b,face,y,d,sw,hero)
    else:
     window(b,face,x,d/2,y,sw,1.625,hero and main)
     if hero and k==0 and j%3==0 and main:
      face.box(b,x,d/2+.174,2.678,sw+.181,.231,.117,'a58655')
      for i in range(14):face.box(b,x,d/2+.227,2.581-i*.034,sw-.028,.04,.03,'b49765' if i%2 else '947246')
   if hero or floors>1:face.box(b,x+bw*.5-.067,d*.5+.074,height/2,.145,.151,height,'檐柱')
  if main and label:awning(b,face,w,d,height,index,label)
  end=f.sub(s*w*.5,0,s*Q)
  b.poly([end.p(-d/2,-.003,height-.04),end.p(d/2,-.003,height-.04),end.p(0,-.003,height+rise)],'粉墙')
  for a in [-1,1]:
   b.beam(end.p(a*d*.5,.016,height+.131),end.p(0,.016,height+rise+.1),.197,.154,'屋脊')
   if d>5:window(b,end,a*d*.214,.005,1.893,.937,1.192,hero)
  if hero or floors==2:
   end.box(b,0,.008,height+.288,d*.43,.165,.143,'檐柱')
   for t in range(-2,3):end.box(b,t*.132,.068,height+.61,.08,.085,.483,'窗玻')
 shell=b.done()
 roof=Batch(name+' · 双坡青瓦',coll)
 tile(roof,f,w+1.158,d+1.575,height,rise,hero)
 roof.done()
 attrs(shell,来源='航拍可辨屋面与地图布局。近看门脸含推定。')
def wall(f,L,h=2.11,col=C):
 b=Batch('白粉院墙 · 瓦当',col)
 f.box(b,0,0,h/2,L,.351,h,'粉墙')
 f.box(b,0,0,.227,L+.08,.425,.454,'青砖')
 f.box(b,0,0,h,L+.17,.624,.125,'屋脊')
 for s in [-1,1]:f.box(b,0,s*.141,h+.111,L+.126,.376,.126,'深色瓦垄',s*.344)
 for j in range(ceil(L/6)+1):
  x=L*(j/ceil(L/6)-.5);f.box(b,x,0,h/2,.398,.44,h+.09,'石灰白麻');f.box(b,x,0,h+.198,.594,.571,.149,'屋脊')
 f.solid(L,.342);b.done()
def workshop():
 lane=Frame.map(*SHOP_ORIGIN)
 for j,(u,v,w,d,*rest) in enumerate(SHOPS):
  n,label,front,rotation=tuple(rest+[1,'',1,0][len(rest):])
  f=lane.sub(u*S,v*S,rotation)
  house(f,w*S-.42,d*S-.38,n,label,front,bool(label) or -104<u<52 and -18<v<43,C+'/沿街立面' if label else C+'/院落与后场',j+1)
 for u,v,a,length in [(-173,-32,Q,62),(-75,-101,0,121),(-156,-81,pi/4,46)]:
  wall(lane.sub(u*S,v*S,a),length*S,2.07,C+'/临水围墙')
 b=Batch('临水小亭',C+'/临水围墙');f=lane.sub(-162*S,-24*S)
 f.box(b,0,0,.126,4.8,4.5,.252,'江南青石板')
 for u in [-1.72,1.72]:
  for v in [-1.553,1.553]:
   b.cyl(f.p(u,v,1.648),.14,3.107,'檐柱',12)
   b.cyl(f.p(u,v,.308),.208,.274,'砌石')
 tile(b,f,5.21,4.596,3.176,1.189,True,.504);b.done()
 b=Batch('作坊街 · 休憩坐凳和盆栽',C)
 for u in [-96,-76,-53,-31,-13]:
  f=lane.sub(u*S,19*S,pi)
  bench(b,f,0,0,2.11)
  pot(b,f,-1.59,0,.898,3);pot(b,f,1.59,0,.898,0)
 b.done()

def west_and_fields():
 # 05:40. White wing walls and pitched roof on the western street edge.
 loc=Frame.map;ang=radians(42.2)
 for i,(x,v,a,w,d,label) in enumerate([(333,779,Q-.035,23,6.5,'商店'),(333,672,Q-.035,10,7.1,'售票处'),(367,655,ang,16,5.3,''),
  (613.7,485,ang,23.7,5.9,''),(645,479,ang-Q,16.8,4.8,''),(698,436,ang,15.1,10.45,'稻田餐厅'),(679.5,432,ang-Q,11.8,5.35,'')]):
  house(loc(x,v,a),w,d,1,label,1,True,FARM+'/餐厅与临水农舍' if x>400 else '07 · 西门与游船',i)
 b=Batch('西门 · 白墙灰瓦门楼','07 · 西门与游船')
 f=loc(311,728,Q);w=13.08
 for s in [-1,1]:
  u=s*(w/2-1.39)
  f.box(b,u,0,2.258,2.66,3.88,4.52,'粉墙');f.solid(2.64,3.92,u,0)
  for v in [-2.06,2.06]:
   f.box(b,u,v,2.571,3.,.453,5.14,'粉墙')
   f.box(b,u,v,5.195,3.17,.601,.126,'屋脊')
   f.box(b,u,v,.17,3,.513,.34,'青砖')
  lantern(b,f,u*.55,1.93,2.695,1.18)
 tile(b,f,w-3,5.48,3.68,1.24,True,.18)
 f.box(b,0,0,3.55,w-4,4.54,.39,'屋脊')
 for j in (0,pi):plaque(b,f.sub(0,0,j),'江南农耕文化园',w-6.4,.815,3.57,2.271)
 b.done()
 b=Batch('日晷与环形台阶','07 · 西门与游船');p=pt(377,710)
 b.cyl(p+Z*.139,2.23,.266,'江南青石板',36);b.cyl(p+Z*.417,1.393,.297,'砌石',32)
 b.cyl(p+Z*.882,.599,.806,'乌木',20,.452)
 u=V((0,.696,.718)).normalized()
 b.rod(p+Z*1.61-u*.123,p+Z*1.61+u*.123,1.24,'石灰白麻',40);b.rod(p+Z*1.61-u*.144,p+Z*1.61+u*1.41,.049,'暖金',10)
 b.done()
 # Native linked rice tufts. Planting season and density are estimates.
 tuft=Batch('稻穗样式',FARM);grass=['c4984a','c5ae58','bb9140','a1933b','828334','ad943e']
 for j in range(15):
  a=j*2.4;h=rng.uniform(.32,.64)
  origin=polar(.026,a);tip=polar(.18,a,h);mid=polar(.082,a,h*.842)
  q=polar(.018,a+Q)
  tuft.quad(origin-q,origin+q,mid+q,mid-q,grass[j%6]);tuft.poly([mid-q,mid+q,tip],grass[j%5])
  if j%4==0:tuft.rod(tip,tip+polar(.087,a,-.076),.022,'ddbb72',5,.011)
 me=tuft.make((0,0,0))
 for j,(x,v,r,w,d) in enumerate([(675,454,ang,16,4.5),(684,409,ang,11.5,5.4),(696,400,ang,13,4.2)]):
  f=loc(x,v,r);b=Batch('稻田 %d'%(j+1),FARM+'/农田')
  f.box(b,0,0,.04,w,d,.138,'田埂')
  for s in [-1,1]:
   f.box(b,0,d*.5*s,.18,w,.131,.249,'7a633b')
   f.box(b,w*.5*s,0,.18,.118,d,.249,'7a633b')
  for m in range(int(w/.308)):
   for k in range(int(d/.32)):
    p=f.p(-w*.5+.24+m*.308+rng.uniform(-.037,.037),-d*.5+.25+k*.32,.105)
    dataobject('稻苗',me,FARM+'/农田',p,rng.random()*tau,rng.uniform(.8,1.14))
  b.done()
 # Repeated stone markers along the north walk. 02:45.
 b=Batch('F06 · 柱列和步道两侧花钵',FARM)
 for i in range(16):
  f=loc(762-i*2.9,392+i*7.26,-.368)
  f.box(b,0,0,1.897,.638,.654,3.783,'石灰白麻')
  f.box(b,0,0,.29,.862,.868,.565,'砌石')
  f.box(b,0,0,3.81,.738,.742,.105,'b5b1a1')
  f.box(b,-.326,0,2.127,.023,.296,1.066,'a4916c')
  f.solid(.66,.66)
 b.done()
def hall(f,w,d,h,bays,visitor=False):
 col=NORTH+('/游客中心' if visitor else '/文体馆与商业侧翼')
 b=Batch('游客中心 · 格栅和幕墙' if visitor else 'W04 · 玻璃幕墙与金属屋面',col)
 f.solid(w,d)
 f.box(b,0,0,h/2,w,d,h,'3d4045')
 f.box(b,0,0,.351,w+.45,d+.7,.702,'656464')
 n=2 if h>10 else 1
 def facade(face,length,depth,count):
  dh=h/n;gap=length/count
  for k in range(n):
   z=dh*(k+.5)
   face.box(b,0,depth/2+.1,z,length-.46,.138,dh-.87,'幕墙' if k else '蓝玻')
   for ht in [-.61,.62]:
    face.box(b,0,depth/2+.196,z+ht,length-.46,.145,.083,'282b30')
   face.box(b,0,depth/2+.202,k*dh+.457,length,.445,.263,'暗钢')
   for j in range(count+1):
    u=gap*(j-count/2)
    face.box(b,u,depth/2+.246,z,.159,.284,dh,'212328')
    for i in (1,2):
     if j<count:face.box(b,u+gap*i/3,depth/2+.2,z,.062,.081,dh-.724,'25282c')
    if k==0 and j%2==0:
     face.box(b,u,depth/2+.788,dh/2,.412,.43,dh,'343538')
     face.box(b,u,depth/2+.789,.315,.494,.56,.63,'青砖')
   if k>0 and not visitor:
    face.box(b,0,depth/2+.432,k*dh,length+.24,1.403,.651,'333538')
    face.box(b,0,depth/2+1.089,k*dh+.273,length+.114,.12,.126,'868682')
  if length>17:
   face.box(b,0,depth/2+1.447,3.665,9.22,2.81,.209,'暗钢')
   for j in range(4):
    x=(j-1.5)*1.17
    face.box(b,x,depth/2+.375,1.76,1.108,.095,3.291,'幕墙')
    face.box(b,x,depth/2+.476,1.642,.064,.065,.996,'镀锌')
 for turn in (0,pi):
  facade(f.sub(0,0,turn),w,d,bays)
  facade(f.sub(0,0,turn+Q),d,w,max(3,round(d/4)))
 f.box(b,0,0,h+.094,w+2.68,d+2.86,.478,'33353b')
 pitch=.284 if visitor else .141;edge=(d+3.15)/2
 for s in (-1,1):
  p=f.sub(s*w/2,0,Q*s)
  b.poly([p.p(-edge,0,h+.214),p.p(edge,0,h+.214),p.p(0,0,h+.345+edge*tan(pitch))],'393d44')
  f.box(b,0,s*edge*.5,h+.27+edge*tan(pitch)*.5,w+2.857,edge/cos(pitch),.262,'46484f',pitch*s)
  rcount=round(w/(.68 if visitor else 1.1))
  for j in range(rcount+1):
   x=(j/rcount-.5)*(w+2.72)
   f.box(b,x,s*edge*.5,h+.432+edge*tan(pitch)*.5,.093 if visitor else .064,edge/cos(pitch),.161 if visitor else .066,'7b8287' if visitor else '53555b',pitch*s)
 f.box(b,0,0,h+.31+edge*tan(pitch),w+3,.468,.187,'66696c')
 if visitor:
  plaque(b,f,'游客中心',4.74,.918,4.373,d*.5+.953,True)
 if not visitor and w>90:
  for a in (0,pi):
   side=f.sub(0,0,a)
   side.box(b,0,d*.5+.45,h*.706,19.33,.32,2.53,'35363a')
   fontmesh('永联文体馆',side,15.88,1.613,'e0ded4',col,0,d*.5+.654,h*.713)
 b.done()


def entrance():
 a=-.368;g=Frame.map
 for x,v,turn,w,d,h,k in [(798.7,455.5,1.202,104,29,13.8,24),(860,365,a,48,20,13.85,11),(901,398,1.202,25,13,9.4,6),
  (819,558,1.202,50,19,11.55,13),(770,558,-.82,40,18,11.6,9),(849,610,-.695,34,10,7.3,8),(918,672,-.695,67,23,7.35,16)]:
  hall(g(x,v,turn),w,d,h,k)
 hall(g(731,326,a),27,14,5.15,7,True)
 hall(g(714,304,a+Q),15,10,5.2,4)
 hall(g(744,303,a),17,8,5.05,4)
 b=Batch('北门 · 门廊格栅与雨棚',NORTH+'/入口门廊')
 f=g(791,324,a)
 for x in [-6.6,6.6]:
  f.box(b,x,0,2.423,.799,4.762,4.84,'53555b');f.box(b,x,0,.222,.896,4.859,.441,'青砖')
  f.solid(.812,4.77,x,0)
  for s in [-1,1]:
   f.box(b,x,s*2.398,2.459,.599,.076,3.92,'檐柱')
   for j in range(7):f.box(b,x+(j-3)*.082,2.437*s,2.433,.036,.049,3.757,'8d6b4e')
   f.box(b,x,s*2.459,2.451,.087,.052,3.554,'暖金')
   f.box(b,x,s*2.72,4.39,1.118,1.288,.232,'7e807e')
 f.box(b,0,0,4.804,17.36,6.48,.525,'3d4044')
 f.box(b,0,0,4.365,14.453,5.896,.514,'464750')
 for i in range(-11,12):f.box(b,i*.617,0,4.039,.171,6.113,.178,'檐柱')
 for j in range(-13,14):f.box(b,j*.611,0,5.148,.087,6.472,.173,'7a7d84')
 for side in [-1,1]:
  for x in (-5.32,5.32):lantern(b,f,x,2.193*side,3.36,1.32)
  face=f.sub(0,0,0 if side==1 else pi)
  plaque(b,face,'江南农耕文化园',7.64,1.108,4.406,3.276)
  face.box(b,0,3.244,4.66,17.08,.084,.058,'997954')
  face.box(b,0,3.212,4.97,17.198,.111,.055,'222830')
  for j in range(5):face.box(b,0,2.938,4.151+j*.086,14.4,.053,.021,'8a765e')
 bdone=b.done(bevel=.005)
 attrs(bdone,依据='游客中心位置见导览图北门，02:45 屋面参照。门头、字牌、细节为推定。')
 b=Batch('北门 · 服务指引、座椅、花钵',NORTH+'/入口门廊')
 for side in [-1,1]:
  x=side*6.6
  for i in range(3):pot(b,f,x+side*(i*.86-.612),3.187,.841+i*.108,i)
  for i in range(7):
   f.box(b,x-side*.406,.047,.862+i*.458,.068,4.611,.023,'797775')
   f.box(b,side*(7.461+i*.529),0,1.04,.114,.192,2.1,'535355')
  for h in [.286,1.54]:f.box(b,x+side*2.186,0,h,3.63,.223,.13,'暗钢')
  bd=f.sub(side*9.23,3.797,-.267*side)
  for j in [-1,1]:bd.box(b,j*.963,0,1.146,.109,.141,2.294,'乌木')
  bd.box(b,0,0,1.427,2.072,.157,1.55,'乌木')
  bd.box(b,0,0,2.283,2.342,.441,.162,'屋脊')
  plaque(b,bd,'游客中心' if side<0 else '园区导览',1.807,.455,1.821,.085,True)
  for i in range(3):
   for j in range(4):
    bd.box(b,(j-1.5)*.414,.095,.872+i*.219,.361,.049,.163,['788d6b','628d89','b69a6d'][(i+j)%3])
  bench(b,f,9.53*side,5.685,2.23)
  for j in range(4):
   p=f.p(side*(2.72+j*.927),-2.923)
   b.cyl(p+Z*.447,.087,.876,'暗钢',12)
   b.cyl(p+Z*.838,.088,.063,'暖金',12)
   b.cyl(p+Z*.938,.098,.082,'镀锌',12)
   b.cyl(p+Z*.124,.149,.203,'青砖',12)
  # Dark flagstones framing the main pedestrian strip.
  f.box(b,side*4.05,1.688,.022,.336,19.323,.01,'江南青石板')
  for k in range(7):f.box(b,side*4.05,-5.34+k*2.43,.031,.312,.143,.01,'砌石')
 b.done()
 # A small apron along the road, away from the pedestrian gate.
 b=Batch('北侧前场 · 停车分隔线',NORTH+'/入口门廊')
 for i in range(-9,9):
  g=f.sub(i*2.77,-26.4)
  for t in [-4.7,4.7]:g.box(b,0,t,.041,.082,4.288,.019,'d6d7c9')
 f.box(b,0,-26.4,.018,54.53,15.06,.035,'外环车道')
 b.done()
def create():
 workshop()
 west_and_fields()
 entrance()


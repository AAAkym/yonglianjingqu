"""Field-character pass. Exterior horizon, riparian plants, path edges and pools.
The surroundings and non-visible furnishings are illustrations, not an inventory."""
from meshlib import *
import surfaces as surf
from landscape import region,LAND
from random import Random
from rides import tube,canopy
from wheel import fence
from houses import bench,pot
from navigation import Map

COL='09 · 绿化景观'
D='10 · 园外背景/环境轮廓'
W='08 · 水上乐园/戏水结构'
I='01 · 场地 /游览细节'
def finish():
 # Use a geographic coordinate for large patches, preserving the existing high-frequency surface coordinates.
 for name,low,high,scale,power in [
 ('沿岸草地',(0.302,.342,.218),(1.17,1.08,.817),.065,.86),
 ('坊间铺地',(.618,.608,.58),(1.01,.989,.968),.137,.681),
 ('桥面石',(.63,.624,.60),(1.09,1.08,1.072),.082,.55),
 ('石灰白麻',(.543,.559,.523),(1.004,1.002,1.006),.81,.52),
 ('旧砖驳岸',(.357,.391,.316),(1.,1.,.93),.357,.71),
 ('深色瓦垄',(.49,.504,.463),(1.141,1.159,1.085),.194,.856),
 ('粉墙',(.783,.76,.69),(1.021,1.02,1.0),.31,.632),
 ('栈道木',(.55,.592,.59),(.92,.95,.97),.42,.76)]:
  mat=MATERIALS[name]
  n=mat.node_tree.nodes;link=mat.node_tree.links.new
  bs=n.get('Principled BSDF');bs.location=(654,406);n.get('Material Output').location=(987,423)
  src=bs.inputs['Base Color'].links[0].from_socket
  geo=surf.node(n,'ShaderNodeNewGeometry',-1296,-797).outputs['Position']
  macro=surf.noise(n,link,geo,scale,4,(-978,-763))
  mottled=surf.ramp(n,link,macro,low,high,.317,.662,(-702,-702))
  final=surf.mixnode(n,link,src,mottled,power,'MULTIPLY',(214,256))
  if name=='沿岸草地':
   # Warm straw between green patches. The source video shows grass with uneven seasonal colour.
   dry=surf.noise(n,link,geo,.031,4,(-969,-1088))
   straw=surf.ramp(n,link,dry,(.66,.759,.62),(1.46,.932,.523),.354,.701,(-666,-1084))
   final=surf.mixnode(n,link,final,straw,.896,'MULTIPLY',(421,220))
  if name in ('粉墙','石灰白麻','旧砖驳岸'):
   z=surf.node(n,'ShaderNodeSeparateXYZ',-678,-1052)
   link(geo,z.inputs[0]);height=surf.node(n,'ShaderNodeMath',-493,-1014)
   height.operation='MULTIPLY_ADD';height.inputs[1].default_value=.972;height.inputs[2].default_value=.081
   link(z.outputs[2],height.inputs[0])
   fade=surf.node(n,'ShaderNodeMath',-288,-952);fade.operation='ADD'
   link(height.outputs[0],fade.inputs[0]);link(macro,fade.inputs[1])
   ground=surf.ramp(n,link,fade.outputs[0],(.427,.398,.297),(1.,1.,.992),.487,.97,(-72,-846))
   final=surf.mixnode(n,link,final,ground,.77,'MULTIPLY',(433,130))
  link(final,bs.inputs['Base Color'])
 # Pool-floor colour changes in shallow water. Two superimposed ripples give irregular light lines.
 mat=MATERIALS['泳池'];node=mat.node_tree.nodes;L=mat.node_tree.links.new
 bs=node['Principled BSDF'];source=bs.inputs['Base Color'].links[0].from_socket
 bs.location=(651,300);node['Material Output'].location=(976,320)
 uv=surf.node(node,'ShaderNodeNewGeometry',-1522,-811).outputs['Position']
 wave=surf.node(node,'ShaderNodeTexNoise',-1305,-784);wave.inputs['Scale'].default_value=1.13;wave.inputs['Detail'].default_value=2
 L(uv,wave.inputs[0])
 add=surf.node(node,'ShaderNodeVectorMath',-1060,-756);add.operation='ADD'
 L(uv,add.inputs[0]);L(wave.outputs['Color'],add.inputs[1])
 cells=surf.node(node,'ShaderNodeTexVoronoi',-828,-752);cells.feature='DISTANCE_TO_EDGE';cells.inputs['Scale'].default_value=2.66
 L(add.outputs[0],cells.inputs[0])
 pattern=surf.ramp(node,L,cells.outputs[0],(.602,1.22,1.21),(.0,.0,.0),.001,.055,(-489,-711))
 out=surf.mixnode(node,L,source,pattern,.208,'ADD',(203,183))
 L(out,bs.inputs['Base Color'])
 bs.inputs['Roughness'].default_value=.101
 # Bluer sky close to the measured opening frame. Maintain the environment texture as the true reflection source.
 world=bpy.context.scene.world.node_tree
 for n in world.nodes:
  if n.type=='HUE_SAT':n.inputs['Saturation'].default_value=1.316
  if n.type=='MATH' and n.operation=='MULTIPLY_ADD':n.inputs[1].default_value=-.296
 # Avoid specular pinpoints on broad leaves.
 for material_name in ['香樟浓叶','香樟向阳','杨树浓叶','杨树向阳','松针浓叶','松针向阳','梧桐浓叶','梧桐向阳','柳树浓叶','柳树向阳','灌丛近叶','路边草','芦苇']:
  b=MATERIALS[material_name].node_tree.nodes.get('Principled BSDF')
  b.inputs['Specular IOR Level'].default_value=.262;b.inputs['Roughness'].default_value=.687
def meadow_tiles():
 # Native clumped blades, in 2 m islands. Only scatter close to the ground routes to keep the GPU footprint small.
 rgen=Random(673018);r=rgen.uniform;pick=rgen.choice
 tiles=[];colors=['657139','777c3c','71743a','77773f','遮阴草','草梢','路边草','8b7e42','6d7233','556431']
 surf.leaf('遮阴草','3c5424','6c722e',.28);surf.leaf('草梢','8e8a40','a49452',.23)
 for j in range(5):
  b=Batch('混合草叶 %02d'%j,COL)
  for t in range(318):
   root=polar(sqrt(r(0,1))*1.22,r(0,tau),-.008)
   size=r(.033,.121) * (1+.37*sin(root.x*4.701))
   color=pick(colors)
   for k in range(5):
    c=root+polar(r(.015,.066),2.4*k)
    a=2.399*k+r(-1.87,.76)
    d=polar(1,a);w=polar(r(.0024,.0065),a+Q);h=r(.63,1.13)*size
    mid=c+d*h*.314+Z*h*.622
    tip=c+d*h*r(.5,1.28)+Z*h*.912
    vs=b.loop([c-w,c+w,mid+w*.65,tip,mid-w*.65])
    b.face([vs[u] for u in (0,1,2,4)],color,True);b.face(vs[2:],color,True)
  tiles.append(b.make((0,0,0)))
 test=Map(dict(scale=S,colliders=SOLIDS,bridges=BRIDGES,spots=SPOTS),(BASE/'blender/data/land.bin').read_bytes())
 keys=set()
 for x,v,dx,dv in [(575,601,43,35),(602,631,41,27),(691,591,36,29),(478,559,24,40),(702,517,55,69),(570,542,32,20),
 (917,786,69,44),(552,1286,52,55),(656,1137,52,40),(819,1480,69,57),(429,1028,40,68),(382,669,38,27),(744,353,42,25),(932,882,47,34)]:
  for u in range(x-dx,x+dx,4):
   for t in range(v-dv,v+dv,4):
    if r(0,1)<.36:continue
    mark=(round(u/4),round(t/4))
    if mark in keys:continue
    keys.add(mark)
    a,c=u+r(-.91,.91),t+r(-.91,.91)
    loc=pt(a,c,-.027)
    if region(a,c)!=0 or test.blocked(*loc[:2],.85):continue
    if any(region(a+cos(i*Q)*1.94,c+sin(i*Q)*1.94)!=0 for i in range(4)):continue
    sc=r(.791,1.26)
    dataobject('草坪细丝',pick(tiles),COL+'/草本',loc,r(0,tau),(sc,sc*r(.91,1.14),r(.56,1.06)))
 # Scattered leaf litter tucked against pathway edge stones. Surfaces share the same height field.
 for j in range(3):
  b=Batch('路缘落叶 · '+str(j),COL+'/草本')
  for x,v in read('blender/data/planting.json')['trail'][j::3]:
   if min((x-loc[1])**2+(v-loc[2])**2 for loc in SPOTS)>84**2:continue
   if r(0,1)<.5:continue
   for i in range(17):
    a=x+r(-2.5,2.5);c=v+r(-2.5,2.5)
    if region(a,c)!=1 or (a-581)**2+(c-609)**2<56**2:continue
    t=r(0,tau);d=polar(r(.025,.072),t);q=polar(r(.011,.032),t+Q)
    p=pt(a,c,r(.0148,.0168))
    col=pick(['78532a','605333','514730','806545','ae8444','997441','75743d'])
    b.quad(p-d,p-q+Z*.0022,p+d+Z*.011,p+q+Z*.001,col)
  b.done()


def woodland():
 # Reuse the species LODs already constructed by trees.py.
 rng=Random(274300);r=rng.uniform;pick=rng.choice
 ground=Map(dict(scale=S,colliders=SOLIDS,bridges=BRIDGES,spots=SPOTS),(BASE/'blender/data/land.bin').read_bytes())
 plants=zone(COL).all_objects[:]
 by={}
 bush={}
 for item in plants:
  if item.name.startswith('林下灌木'):bush[item.data.name]=item.data
  if '植被级别' not in item:continue
  key=item.name.split('.')[0];by[key,item['植被级别']]=item.data
 def plant(x,v,h,w,kind='香樟',lod=1,far=False):
  p=pt(x,v,-.052)
  if not far:
   if region(x,v)!=0 or ground.blocked(p.x,p.y,1.87):return
   if min((x-s[1])**2+(v-s[2])**2 for s in SPOTS)<(w*.72+4)**2:return
  mesh=by.get((kind,lod)) or by.get((kind,0)) or by.get(('香樟',1))
  o=dataobject(kind,mesh,COL+('/远处乔木' if far else '/庭院与水岸'),p,r(0,tau),(w*.105,w*r(.09,.114),h/10.67));o['植被级别']=lod
 def shrub(x,v,h,w):
  p=pt(x,v,-.057)
  if region(x,v)!=0 or ground.blocked(p.x,p.y,.72):return
  dataobject('林下灌木',pick(list(bush.values())),COL+'/庭院与水岸',p,r(0,tau),(w*.71,w*.67,h))
 # The line behind the bridge, the two banks flanking the wheel and the field by the colonnade.
 for x,v,h,w,k in [(590,575,6.55,7.3,'柳树'),(599,586,4.93,6.9,'柳树'),(588,568,5.81,6.27,'杨树'),(555,578,5.15,6.21,'香樟'),
 (529,579,6.56,8.76,'香樟'),(626,620,3.77,4.29,'柳树'),(569,669,6.83,8.54,'香樟'),(714,591,6.74,8.45,'香樟'),
 (676,585,4.48,5.82,'柳树'),(641,553,6.17,6.93,'香樟'),(610,558,7.03,8.38,'柳树'),
 (497,523,11.72,15.09,'香樟'),(508,522,10.2,11.11,'香樟'),(470,539,9.7,14.12,'香樟'),(453,544,10.4,13.23,'杨树'),
 (542,483,8.53,11.02,'香樟'),(562,490,7.65,8.7,'香樟'),(556,497,8.53,12.52,'香樟'),(552,494,9.38,10.76,'梧桐')]:
  plant(x,v,h,w,k,2)
 # More irregular density behind the stage, beside the workshop walls and by the southern forest.
 for i,(x,v,width,height,count,h) in enumerate([(1071,829,89,24,21,8.77),(1002,905,84,55,25,7.75),(952,993,63,33,22,8.52),
 (779,565,46,43,18,8.46),(734,436,19,77,20,6.73),(713,370,28,32,13,8.45),(839,639,54,29,12,8.94),(800,707,44,19,8,6.77),
 (913,724,41,16,6,6.66),(643,401,15,46,11,7.45),(512,526,30,37,12,9.63),(527,477,43,19,7,8.24),
 (716,1463,95,62,56,11.85),(841,1476,80,58,32,8.61),(748,1575,121,57,47,9.94),(896,1452,76,71,40,9.04),
 (592,1366,117,81,40,9.98),(713,1211,158,95,45,10.34),(411,1235,50,86,46,11.84),(532,1215,53,68,34,9.51),
 (833,1117,55,58,20,8.94),(750,1033,81,47,37,9.11),(540,959,144,141,58,10.66),(396,954,27,93,30,11.44),(371,629,42,47,23,10.58)]):
  for j in range(count):
   px=x+r(-width,width);pv=v+r(-height,height)
   if 568<px<700 and 1180<pv<1359 and (px-635)**2+(pv-1274)**2<58**2:continue
   if 414<px<491 and 518<pv<602 and abs(px-443-.22*(pv-499))<13:continue
   if 410<pv<580 and 660<px<790 and abs(px-.36*(520-pv)-716)<12:continue
   if 1495<pv<1514 and 801<px<903:continue
   H=h*r(.76,1.15)
   plant(px,pv,H,H*r(.746,1.28),pick(['香樟','香樟','香樟','杨树','梧桐','柳树']),1)
   for k in range(7):shrub(px+r(-6,6),pv+r(-6,6),r(.52,1.53),r(1.18,3.42))
 # Tapered borders on the approaches. Avoid the middle of every mapped path.
 for x,v,dx,dv,n in [(752,383,-53,140,78),(777,388,-56,144,93),(711,516,-26,46,79),(1037,808,-127,119,90),(933,835,-41,107,44),
 (884,814,25,-18,32),(898,740,-57,-22,38),(451,591,-12,-56,65),(474,579,-9,-39,48),(432,553,23,-37,48),(520,1294,-34,-66,41),
 (686,1158,54,-42,33),(769,1485,100,-71,67),(872,1526,73,-52,32),(412,1051,69,-64,46)]:
  for i in range(n):
   q=r(0,1);shrub(x+dx*q+r(-2.4,2.4),v+dv*q+r(-2.16,2.16),r(.44,1.163),r(1.12,2.35))
 # The backdrop is outside the PDF. Subdued bands of trees hide the edge of the diagram and break up long rooflines.
 for j in range(4):
  for k in range(120):
   u=k*17-460+r(-6,6);v=u*.355-188-j*87+r(-22,22)
   plant(u,v,r(7.8,14.7),r(10.43,18.31),pick(['香樟','香樟','梧桐','杨树']),0,True)
  for k in range(94):
   v=k*24+187+r(-9,9);x=-191-82*j+r(-23,23)
   plant(x,v,r(8.04,17.2),r(10.3,22.7),pick(['香樟','香樟','杨树']),0,True)
def sky_edge():
 rng=Random(71239);r=rng.uniform;pick=rng.choice
 # Subdued housing, industrial roofs and silos in the visual background only.
 b=Batch('远景 · 住宅与厂房轮廓（估计）',D)
 for i in range(116):
  a=i*2.399;distance=r(971,1505)
  p=polar(distance,a)
  A=Frame(p,round(a/(pi*.5))*(pi*.5)+r(-.17,.17))
  hh=r(5,23) if i%6 else r(24,41)
  cnt=2+i%4
  for j in range(cnt):
   f=A.sub(j*54+r(-7,7),r(-24,24));h=hh*r(.71,1.18);w=r(27,55);d=r(15,47)
   f.box(b,0,0,h*.5,w,d,h,pick(['bab8b0','abb4b7','cdcabc','dddace','9da5a8']))
   f.box(b,0,0,h+.181,w+1.3,d+1.3,.414,pick(['667688','6d747a','5b626c','9eadae']))
   for face in (0,Q,pi,-Q):
    count=max(1,round(h/3.36))
    g=f.sub(0,0,face);W,D1=(w,d) if face in (0,pi) else (d,w)
    for k in range(count):
     g.box(b,0,D1*.501,(k+.56)*h/count,W*.87,.12,1.17,'747d83')
   if i%5==1:f.box(b,0,0,h+1.29,w*.46,d*.31,2.28,'a4aaab')
 b.done()
 b=Batch('永钢大道以北 · 高低厂房（估计）',D)
 for n in range(23):
  x=336+n*89+r(-13,14);v=x*.34-306-r(0,69)
  f=Frame.map(x,v,-.34);h=r(8,16.4);w=r(21.8,41.41);d=r(21,55)
  f.box(b,0,0,h*.5,w,d,h,pick(['e9e5db','bbc0bc','cbc6b6','e6e3db']))
  for side in [-1,1]:
   f.box(b,0,d*side*.25,h+1.21,w+1.56,d*.517,.327,pick(['5c6472','596879','788997']),side*atan2(2.42,d*.5))
   for a in [0,Q]:
    g=f.sub(0,0,a);W,D1=(w,d) if a==0 else (d,w)
    for j in range(3):
     g.box(b,0,D1*side*.501,(j+.62)*h/3,W-.71,.17,1.7,'546372')
    for j in range(12):g.box(b,(j-5.5)*W/12,D1*side*.503,h*.52,.376,.31,h*.97,'e3e3d9')
  if n in [7,12,14,16,17,22]:
   q=f.sub(-12,-39)
   for k in range(3):
    p=q.p(9*k-9,0)
    b.cyl(p+Z*9,4.03,18.7,'aaa99e',14);b.cyl(p+Z*19.33,4.21,1.39,'b2aba4',14,1.13)
   q.box(b,0,0,20.06,32,1.44,.51,'暗钢')
   p=q.p(19,-5);b.cyl(p+Z*16,1.366,32,'8b826f',16,.87);b.cyl(p+Z*32,.94,.55,'9d998d')
 b.done()

def splash():
 # W08: pink linked adventure platforms, return chutes and pipes visible in 02:50, 04:45 and 04:55.
 b=Batch('W08 · 水寨连廊和粉色弯管',W)
 hub=Frame.map(952,536,-.21)
 points=[]
 for k,(x,v,h) in enumerate([(-10,-7,5.1),(.4,-10.5,6.7),(9.1,-5.7,5.5),(10.1,5.8,4.7),(4.6,12.6,3.77),(-7.6,13.4,4.06),(-12,3.5,4.7)]):
  f=hub.sub(x,v,k*.29)
  points.append(f.p(0,0,h*.64))
  for a in (-1,1):
   for u in (-1,1):
    p=f.p(a*1.73,u*1.51)
    b.cyl(p+Z*(h/2),.126,h,'e89597',10)
    b.cyl(p+Z*.274,.213,.548,'a9625c',10)
    b.cyl(p+Z*(h*.65),.154,1.44,'ead6ca',10)
   fence(b,f.p(-1.701,a*1.529,h*.64),f.p(1.701,a*1.529,h*.64),.917,'f4e2d8')
  f.box(b,0,0,h*.64,3.887,3.574,.276,'c75b78')
  g=f.p(0,0,h)
  if k!=1:canopy(b,g,2.931,1.884,['d06888','eb97a4','e7ad94'],7)
  else:
   b.rod(g-f.x*2,g+f.x*2,.117,'白漆')
   b.cyl(g+Z*.207,1.055,2.374,'d57783',20,1.497)
   b.ring(g+Z*1.359,1.498,.099,'f6ecd8',30)
   b.cyl(g+Z*1.393,1.414,.043,'a7536d',20)
 for i,p in enumerate(points):
  q=points[(i+1)%len(points)]
  d=q-p;right=d.cross(Z).normalized()
  for j in range(26):
   t=(j+.5)/26;v=p+d*t
   b.beam(v-right*.77,v+right*.77,d.length/26+.01,.125,'ea9e76')
  for sign in (-1,1):
   a=p+right*.76*sign;c=q+right*.76*sign
   fence(b,a,c,.921,'e7e1d2')
   b.beam(a,c,.106,.213,'bd4766')
 for j,(ox,ov,direc,angle,H) in enumerate([(-9,1,-1,.05,5.72),(10,2,1,pi,5.03),(-3.4,17,1,-1.62,4.86),(-7,-15,-1,1.76,4.32)]):
  pts=[]
  for i in range(89):
   t=i/88;a=angle+direc*t*1.728*pi
   px=ox+(4.94+1.647*t)*cos(a);pv=ov+4.84*sin(a)
   p=hub.p(px,pv,.893+(H-.893)*(1-t)**1.23)
   pts.append(p)
   if i%14==4:b.rod(p-Z*p.z,p-Z*.57,.097,'da9e9e',8)
  tube(b,pts,.676,['e68c9f','dc6c93','f3ada8'] if j%2==0 else ['df848c','fff0d3','da7294'],j%2==0)
 b.done()
 # Low raised edge in turquoise around the lazy river with handrails and channel steps.
 b=Batch('W13 · 漂流河花池壁与扶手',W)
 for r in LAND['pools']['rings']:
  for j,(p,q) in enumerate(zip(r,r[1:])):
   if max(p[0],q[0])>1025 or min(p[1],q[1])<398:continue
   a=pt(*p,.383);d=pt(*q,.383)
   if (a-d).length<.027:continue
   if 904<p[0]<981 and 460<p[1]<604:continue
   b.beam(a,d,.263,.693,'459dad')
   b.beam(a+Z*.363,d+Z*.363,.329,.097,'ece8dc')
   b.beam(a+Z*.194,d+Z*.194,.282,.116,'baddd6')
   if j%11==0:b.box(a+Z*.083,.371,.374,.941,'e8e5df')
 b.done()
 # A second steel gantry and aqua support frame give the orange funnel its silhouette in the aerial view.
 b=Batch('W09 · 高架滑梯与支承塔',W)
 f=Frame.map(1140,485,-.332)
 for x in (-11.33,-6.91):
  for v in (-10.83,-4.169):
   p=f.p(x,v)
   b.cyl(p+Z*9.093,.164,18.06,'ebeeea')
   b.cyl(p+Z*.292,.344,.548,'94a1a7')
  for i in range(5):
   y=3.209*i
   b.rod(f.p(x,-10.83,y+3.141),f.p(x,-4.169,y),.057,'eef1ec',6)
   for v in (-10.81,-4.184):b.rod(f.p(-11.33,v,y+3.141),f.p(-6.91,v,y),.056,'ecedeb',6)
 for s in [-1,1]:
  f.box(b,-9.13+s*1.456,-7.452,18.511,3.246,7.04,.164,'5e9499',0,-s*.363)
  f.box(b,-9.13+s*2.985,-7.452,17.93,.128,7.03,.198,'4f6871')
 for y in range(4):
  z=3.341*y+3.119
  for x in [-11.327,-6.94]:b.rod(f.p(x,-11.252,z),f.p(x,-3.275,z),.133,'ddddcf')
 curve=[]
 for k in range(87):
  t=k/86
  p=f.p(-9.1-3.56*sin(2*pi*t)+6.318*t,-7.989-11.21*sin(t*pi)-2.91*t,16.082-6.98*t**1.097)
  curve.append(p)
  if k%16==3:
   b.rod(p-Z*p.z,p-Z*.771,.157,'白漆')
   b.rod(p-Z*p.z+X*1.78,p-Z*4,.114,'镀锌')
 tube(b,curve,.985,['f6c055','dc7936','ed984a'])
 b.done()
 b=Batch('W07 · 海浪池周边斑纹遮阳棚',W)
 for n,(x,v,angle,N) in enumerate([(1110,563,-.074,12),(1246,687,-1.04,9),(1144,785,-.553,9),(987,693,-.47,6),(1143,445,-.318,9)]):
  f=Frame.map(x,v,angle)
  for i in range(N):
   g=f.sub((i-N*.5)*3.751,0)
   if region(*page(*g.o[:2]))!=3:continue
   if min((g.o-pt(*p)).length for p in PATHS[6])<5.473:continue
   if 1071<page(*g.o[:2])[0]<1205 and 437<page(*g.o[:2])[1]<508:continue
   for s in (-1,1):
    b.rod(g.p(-1.678,.892*s,.108),g.p(-1.678,.892*s,2.71),.041,'白漆')
    g.box(b,0,1.113*s,2.694,3.727,2.361,.084,'62a7ac' if i%2==0 else 'e6e7de',s*.252)
    for h in [-1,1]:
     g.box(b,h*.781,0,.296,.719,2.069,.155,'edeeec')
     g.box(b,h*.781,.732,.593,.724,.861,.136,'70afbc',-.554)
 b.done()
def vehicle(b,f,paint):
 # Generic, non-identifying cars beyond the park entrance. No registration plates.
 f.box(b,0,0,.551,1.827,4.13,.546,paint)
 f.box(b,0,.202,.828,1.816,3.698,.21,paint)
 f.box(b,0,-.281,1.066,1.714,2.236,.596,'384248')
 f.box(b,0,-.264,1.398,1.623,2.134,.135,paint)
 for s in [-1,1]:
  f.box(b,0,-.275+s*1.298,1.151,1.629,.706,.077,'425561',s*.683)
  f.box(b,.854*s,-.229,1.104,.083,.114,.539,paint)
  for t in [-1,1]:
   q=f.p(s*.88,1.286*t,.347)
   b.rod(q-f.x*.139,q+f.x*.139,.352,'232426',12)
   b.rod(q-f.x*.148,q+f.x*.148,.207,'a8abac',11)
   f.box(b,.552*s,t*2.083,.702,.548,.067,.147,'e2dfd3' if t>0 else 'ad4238')
def parking():
 rng=Random(91)
 b=Batch('远景示意 · 入口外停放车辆及绿岛',D)
 f=Frame.map(791,324,-.368)
 for s in [-1,1]:
  for j in range(-9,9):
   if rng.random()<.52 or -2<=j<=0:continue
   g=f.sub((j+.5)*2.77,-26.4+s*4.83,pi if s==1 else 0)
   vehicle(b,g,rng.choice(['eceae8','d4d5d2','263242','25242a','802e22','e8e6db','97a2ad']))
 for j in range(6):vehicle(b,Frame.map(157+(j%2)*3,657+j*23,.043),rng.choice(['f3f0e9','29394a','697483']))
 b.done()
def create():
 finish();sky_edge();parking();splash();woodland();meadow_tiles();progress('scenic details')

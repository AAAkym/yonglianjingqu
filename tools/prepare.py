"""Shapely preprocessing for Blender. Source PDF outlines stay in their original coordinate space."""
import sys,math,json,base64,zlib,random
from pathlib import Path
import numpy as np
import shapely as sh
from shapely.geometry import Polygon,LineString,Point,box
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'blender'))
from layout import *
OUT=BASE/'blender'/'data';OUT.mkdir(exist_ok=True)
def clean(p):
 if not p.is_valid:p=sh.make_valid(p)
 return p.buffer(0)
def compound(data):
 p=Polygon()
 for r in data:
  if len(r)<3:continue
  sub=clean(Polygon(r))
  if sub.area<.001:continue
  p=clean(sh.symmetric_difference(p,sub,grid_size=.005))
 return clean(p)
def layer(key):
 return sh.union_all([compound(f['rings']) for f in MAP['layers'][key]['features']],grid_size=.005)
def strip(ps,r,cap='round'):return LineString(ps).buffer(r,quad_segs=5,cap_style=cap)
water=layer('lake').union(clean(Polygon(rings('animal_island')[1])))
shore=layer('rivers')
shore=sh.union_all([shore,strip([(1438,614),(1840,34),(2360,-672)],56),strip([(1098,1740),(1201,2140),(1530,2850)],88),strip([(190,1681),(-722,1645),(-1244,1598)],23)]).buffer(0)
roads=sh.union_all([layer('outer_roads'),strip([(245,53),(265,-875)],37),strip([(226,1732),(224,3023)],37),strip([(1377,424),(2170,711),(2680,916)],36),strip([(-870,730),(225,730)],17)])
park=Polygon(rings('ring_road')[1])
routes=sh.union_all([strip(r,[5.6,5.1,2.8][i] if i<3 else 3.85) for i,r in enumerate(PATHS)])
cattle=clean(Polygon(rings('lake')[6]))
grasswalk=strip(COW[1:],2.38).intersection(cattle)
basepaving=sh.union_all([layer(k) for k in ['paving','other_paving','ring_road']])
paving=sh.union_all([basepaving.difference(cattle),routes.difference(cattle),strip(COW[:2],4.3),grasswalk])
decks=layer('decks')
tide=water.union(shore)
main=box(-4000,-3900,5400,5700).difference(tide)
W=MAP['layers']['water_park']['features']
pool=Polygon();pooldeck=Polygon()
for i,f in enumerate(W):
 if i>=13:continue
 p=compound(f['rings'])
 if f['fill'] in ('29a0ba','53a4ad'):pool=pool.union(p)
 else:pooldeck=pooldeck.union(p);pool=pool.difference(p)
pooldeck=pooldeck.difference(pool)
paving=paving.difference(sh.union_all([tide,pool,pooldeck,decks]))
sides=sh.union_all([strip(row,1.8) for row in PATHS[:2]]).intersection(paving)
walk=sh.union_all([paving,pooldeck,decks]).difference(pool)
grass=park.difference(tide.union(walk).union(pool))
# Preserve outlines, including nested islands. Constrained Delaunay triangulation avoids broken holes.
def polish(x,tol=.055):
 return clean(sh.set_precision(clean(x),.01)).simplify(tol,preserve_topology=True)
def dump(key,poly,tol=.075):
 poly=polish(poly,tol)
 triangles=sh.constrained_delaunay_triangles(poly)
 inds={};faces=[]
 for tr in triangles.geoms:
  if tr.area<.000001:continue
  row=[]
  for x,y in tr.exterior.coords[:3]:
   pk=(round(x,4),round(y,4))
   row.append(inds.setdefault(pk,len(inds)))
  if tr.exterior.is_ccw:row.reverse()
  faces.append(row)
 rings=[]
 for g in sh.get_parts(poly):
  if not isinstance(g,Polygon) or g.area<.02:continue
  for ring in [g.exterior,*g.interiors]:
   rings.append([[round(x,3),round(y,3)] for x,y in ring.coords])
 print(key,round(poly.area*S*S,1),len(faces),len(rings))
 return dict(verts=list(inds),faces=faces,rings=rings)
layers={'land':main,'lake':water,'rivers':shore,'walk':paving,'wood':decks,'asphalt':roads,'pools':pool,'beach':pooldeck,'grassTrail':grasswalk.intersection(paving)}
result={k:dump(k,v) for k,v in layers.items()}
(OUT/'surfaces.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')),'utf8')
# 1 PDF unit per cell. Encoded 0 grass, 1 walkable, 2 water, 3 pool surround, 4 deck.
grid=np.zeros((1800,1600),dtype=np.uint8)
for id,poly in [(1,paving),(2,tide),(3,pooldeck),(2,pool),(4,decks)]:
 sh.prepare(poly)
 for a in range(0,1800,150):
  y,x=np.mgrid[a:a+150,:1600]
  grid[a:a+150][sh.intersects_xy(poly,x+.5,y+.5)]=id
(OUT/'land.bin').write_bytes(zlib.compress(grid.tobytes(),9))
# Deterministic mature tree positions. Exterior masses only suggest the skyline.
rng=np.random.default_rng(19707)
treebuffer=grass.buffer(-3.55)
brushbuffer=grass.buffer(-.78)
def allowed(poly,points):
 sh.prepare(poly)
 return points[sh.intersects_xy(poly,points[:,0],points[:,1])]
def candidates(poly,n):
 return allowed(poly,rng.uniform([279,150],[1410,1660],(n,2)))
treepts=candidates(treebuffer,32000);brushpts=candidates(brushbuffer,31000)
no_tree=[(443,499,41),(563,435,17),(578,613,76),(493,1233,31),(525,1440,60),(803,684,39),(793,336,17),(751,430,24),(795,532,83),(993,920,77),(908,775,65),(435,675,35),(985,590,125),(413,229,55)]
def permit(x,y):
 if any((x-a)**2+(y-b)**2<r*r for a,b,r in no_tree):return False
 if 1070<y<1390 and abs(x+y-1910)<95:return False
 if 360<y<760 and 851<x<1385:return False
 if 740<y<1045 and x>870:return False
 if 350<y<680 and 638<x<846:return False
 if 444<x<580 and y>360 and 54<x-y<135:return False
 if 544<x<915 and 1105<y<1479 and (x-650)**2+(y-1265)**2<120**2:return False
 return True
def spaced(pts,dist,p):
 out=[];seen=set()
 for x,z in pts:
  k=(round(x/dist),round(z/dist))
  if k in seen or not permit(x,z):continue
  if rng.random()>p:continue
  seen.add(k);out.append([round(float(x),2),round(float(z),2)])
 return out
main_trees=spaced(treepts,10,.78)
shrubs=spaced(brushpts,4.5,.40)
bank=allowed(brushbuffer,rng.uniform([307,300],[1060,1570],(23000,2)))
edge=water.buffer(3.86)
bank=allowed(edge,bank).round(2).tolist()
edge2=sh.union_all([paving.buffer(2.1),water.buffer(1.87)])
trail=allowed(edge2,candidates(brushbuffer,120000)).round(2).tolist()
print('vegetation scatter candidates',len(main_trees),len(shrubs),len(bank),len(trail))
(OUT/'planting.json').write_text(json.dumps(dict(trees=main_trees,shrubs=shrubs,bank=bank,trail=trail),separators=(',',':')),'utf8')


"""Independent repeatable check of model route samples and the native walk solver."""
import sys, json, time
from pathlib import Path
from collections import deque
from math import ceil,hypot,dist,cos,sin,pi
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'blender'))
from layout import BASE, PATHS, BRIDGES, S, SPOTS, rise
from navigation import Map
def check():
 start=time.monotonic()
 a=Map.from_folder()
 assert a.s==S and len(a.spots)==len(SPOTS) and len(a.spans)==len(BRIDGES)
 report=dict(routes=[],bridges=[],landings=[],colliders=len(a.solids))
 def error(u,v):
  x,y=a.world(u,v)
  if a.floor(x,y)!=None:return ''
  if a.blocked(x,y):return 'solid'
  return 'edge' if a.bridge(x,y)!=None else 'water' if a.zone(x,y)==2 else 'outside'
 for i,row in enumerate(PATHS):
  bad=[];zbad=[];count=0;travel=0;prior=None
  for p,q in zip(row,row[1:]):
   n=max(1,ceil(dist(p,q)*S/.10));travel+=dist(p,q)*S
   for k in range(n+1):
    u,v=[t+(y-t)*k/n for t,y in zip(p,q)];x,y=a.world(u,v)
    code=error(u,v)
    count+=1
    if code:bad.append([round(u,2),round(v,2),code]);continue
    z=a.floor(x,y)
    if prior!=None and abs(z-prior)>.217:zbad.append([u,v])
    prior=z
  report['routes'].append(dict(id=i,samples=count,blocked=len(bad),gap=len(zbad),first=bad[:1],last=bad[-1:],model_metres=round(travel,3)))
 for i,row in enumerate(BRIDGES):
  u,v,U,V,w,h=row;X,Y=a.world(u,v);x,y=a.world(U,V);L=hypot(x-X,y-Y)
  e=(x-X)/L;f=(y-Y)/L
  record=dict(id=i,length=round(L,2),rise=h,clear=True,edge=True,maxerr_m=0)
  for sign in [1,-1]:
   startx,starty=(X,Y) if sign==1 else (x,y)
   z=a.floor(startx,starty)
   if z==None:record['clear']=False;break
   p=(startx,starty,z)
   n=ceil(L/.17)
   for k in range(n):
    p=a.move(p,sign*e*L/n,sign*f*L/n)
    r=(k+1)/n
    expected=[startx+r*e*sign*L,starty+r*f*sign*L,rise(i,r)]
    record['maxerr_m']=round(max(record['maxerr_m'],dist(p,expected)),5)
    if dist(p,expected)>.078:record['clear']=False
   m=((x+X)/2,(y+Y)/2,rise(i,.5))
   q=a.move(m,-f*sign*(w+1),e*sign*(w+1))
   if not (w*.5-.61<dist(m,q)<w*.5-.398):record['edge']=False
  report['bridges'].append(record)
 # Build a second graph from half-unit cell centres, then flood-fill from first landing.
 valid=bytearray(len(a.grid))
 cand={i for i,val in enumerate(a.grid) if val in (1,3,4)}
 for u,v,U,V,w,h in BRIDGES:
  for j in range(int(min(v,V)-8),int(max(v,V)+10)):
   for i in range(int(min(u,U)-8),int(max(u,U)+10)):cand.add(j*1600+i)
 for j in cand:
  x,y=a.world(j%1600+.5,j//1600+.5)
  if a.floor(x,y)!=None:valid[j]=1
 def cell(x,y,z,yaw):
  u,v=a.paper(x,y)
  return int(v)*1600+int(u)
 c=cell(*a.land(0));valid[c]=2;queue=deque([c])
 while queue:
  v=queue.popleft()
  for j in (v-1,v+1,v-1600,v+1600):
   if valid[j]==1:valid[j]=2;queue.append(j)
 for i,row in enumerate(SPOTS):
  x,y,z,yaw=a.land(i);u,v=a.paper(x,y);c=cell(x,y,z,yaw)
  steps=[]
  for k in range(8):
   angle=k*pi/4
   p=a.move((x,y,z),2.55*sin(angle),2.55*cos(angle))
   steps.append(dist(p,(x,y,z)))
  forward=a.move((x,y,z),sin(yaw)*5,cos(yaw)*5)
  report['landings'].append(dict(forward_in_first_5m=round(dist((x,y,z),forward),2),id=i,label=row[0],paper=[round(u,2),round(v,2)],connected=valid[c]==2,clear_directions=sum(v>2.23 for v in steps),displacement_m=round(dist([u,v],row[1:3])*S,2)))
 report['connected_cells']=valid.count(2)
 report['samples']=sum(row['samples'] for row in report['routes'])
 report['success']=all(not(v['blocked'] or v['gap']) for v in report['routes']) and all(v['edge'] and v['clear'] for v in report['bridges']) and all(v['connected'] and v['clear_directions']>=2 and v['forward_in_first_5m']>3.75 for v in report['landings'])
 report['elapsed']=round(time.monotonic()-start,2)
 path=BASE/'evidence/validation';path.mkdir(parents=True,exist_ok=True)
 (path/'routes.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),'utf8')
 for row in report['routes']:
  if row['blocked'] or row['gap']:print('route',row)
 for row in report['bridges']:
  if not row['edge'] or not row['clear']:print('bridge',row)
 for row in report['landings']:
  if not row['connected'] or row['clear_directions']<2 or row['forward_in_first_5m']<=3.75 or row['displacement_m']>0:print('landing',row)
 print('samples',report['samples'],'connected',report['connected_cells'],'pass',report['success'])
 return report
if __name__=='__main__':sys.exit(0 if check()['success'] else 1)

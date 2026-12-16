"""Estimate a family of plausible oblique camera poses. x/z = PDF units, y = visual model metres."""
import numpy as np, json, math
from pathlib import Path
R=Path(__file__).resolve().parents[1]
G=json.loads((R/'evidence/map/geometry.json').read_text('utf-8-sig'))
ring=np.array(G['layers']['lake']['features'][0]['rings'][6])
N=len(ring)
pts=np.array([[443,24,499],[443,42,499],[443,5,499],[580,6.34,601],[580,0,601],[544,1.45,525],[563,7,435],[614,3.8,485],[641,4,477],[438,43,504]])
shell=np.array([[.939*x+596*.061,1.22,.939*z+613*.061]for x,z in ring])
pts=np.vstack([pts,shell])
def image(params):
 x,y,z,az,el,fov=params
 V=(pts-np.array([x,y,z]))*[.54,1,.54]
 a,e=np.deg2rad([az,el])
 c,s,ce,se=np.cos(a),np.sin(a),np.cos(e),np.sin(e)
 v=np.dot(V,np.array([[c,0,-s],[-s*se,ce,-c*se],[-s*ce,-se,-c*ce]]).T)
 return (v[:,:2]/np.maximum(.3,v[:,2:]))*(364/math.tan(math.radians(fov/2)))*[1,-1]+[654,364]
def lines(p):
 im=image(p)
 y=im[10:]
 return np.vstack([im[:9], y[np.argmax(y[:,0])],y[np.argmin(y[:,1])]])
target=[[475,244],[475,82],[475,392],[373,585],[373,664],[658,552],[1082,468],[1120,571],[1225,577],[697,699],[320,595]]
wts=[[8,8],[28,12],[44,15],[23,20],[25,20],[38,22],[65,80],[65,52],[95,76],[56,92],[165,36]]
prior=np.array([700.,24.,740.,40.34,4.55,27.])
def err(p):
 horizon=364-364/math.tan(math.radians(p[5]/2))*math.tan(math.radians(p[4]))
 return np.hstack([((lines(p)-target)/wts).flatten(),(p-prior)/[110,14,110,18,8,16],(horizon-217)/15])
def camera(p):
 x,y,z,az,el,fov=p
 a,e=np.deg2rad([az,el])
 d=math.hypot(x-443,z-499)
 return [x,y,z,x-d*np.sin(a),y-.54*d*np.tan(e),z-d*np.cos(a),fov]
if __name__=='__main__':
 p=prior.copy(); best=1e8
 for i in range(70):
  e=err(p)
  J=np.array([(err(p+v)-e)/.005 for v in np.eye(len(p))*.005]).T
  step=np.linalg.lstsq(J,-e,rcond=None)[0]
  p=p+step*.32
  if np.linalg.norm(err(p))<best: best=np.linalg.norm(err(p));ans=p.copy()
 for p in (prior,ans):
  print('parameters',np.round(p,2),'camera',np.round(camera(p),3))
  print('screen points',np.round(lines(p)).astype(int))

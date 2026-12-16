"""Acquire optional original CC0 diffuse maps + meshes from Poly Haven, with provider hashes."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import requests,sys,json,hashlib,time
ROOT=Path(__file__).resolve().parents[1]/'assets'/'botany'
headers={'User-Agent':'YonglianOfflinePark/model-materials (local offline preview)'}
def get(url):
 for i in range(3):
  try:
   res=requests.get(url,headers=headers,timeout=22);res.raise_for_status()
   return res
  except Exception:
   if i>=2:raise
   time.sleep(1.7)
def file(path,meta):
 path.parent.mkdir(exist_ok=True,parents=True)
 if path.is_file() and hashlib.md5(path.read_bytes()).hexdigest()==meta['md5']:return
 data=get(meta['url']).content
 assert hashlib.md5(data).hexdigest()==meta['md5']
 path.write_bytes(data)
def single(key):
 try:
  folder=ROOT/key
  info=folder/'source.json'
  if info.is_file(): d=json.loads(info.read_text(encoding='utf8'))
  else:
   data=get('https://api.polyhaven.com/files/'+key).json()
   d=data['gltf']['1k']['gltf']
   folder.mkdir(exist_ok=True,parents=True)
   info.write_text(json.dumps(d,indent=2),'utf8')
  file(folder/'mesh.gltf',d)
  gltf=json.loads((folder/'mesh.gltf').read_text(encoding='utf8'))
  defs=[(m['name'],sum(gltf['accessors'][p['indices']]['count']//3 for p in m['primitives'])) for m in gltf['meshes']]
  print(key,defs,[(n,r['size']) for n,r in d['include'].items() if 'diff' in n or n.endswith('.bin')],flush=True)
  if '--get' in sys.argv:
   for n,r in d['include'].items():
    if any(t in n.lower() for t in ('diff','albedo','alpha','basecolor','.bin','opacity')):file(folder/n,r)
   print('stored',key,flush=True)
 except Exception as e:print(key,'failed',e,flush=True)
with ThreadPoolExecutor(max_workers=3) as p:list(p.map(single,[k for k in sys.argv[1:] if not k.startswith('--')]))


"""Extract the two baked, existing workshop rooms without re-encoding Draco data."""
import argparse
from copy import deepcopy
import hashlib
import json
from pathlib import Path
import shutil
import struct

from PIL import Image

ROOT=Path(__file__).resolve().parents[2]
ROOMS={'S01':'tofu','S02':'wine'}


def write_chunked(dest,doc,body):
    doc['buffers']=[{'byteLength':len(body)}]
    data=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode()
    data+=b' '*(-len(data)%4)
    body+=b'\0'*(-len(body)%4)
    tmp=dest.with_suffix('.tmp')
    with tmp.open('wb') as stream:
        stream.write(struct.pack('<4sIII4s',b'glTF',2,28+len(data)+len(body),len(data),b'JSON'))
        stream.write(data)
        stream.write(struct.pack('<I4s',len(body),b'BIN\0'))
        stream.write(body)
    tmp.replace(dest)


def extract(raw,out,lightmaps):
    src=raw/'models/park_workshops_indoors.glb'
    with src.open('rb') as f:
        source_hash=hashlib.file_digest(f,'sha256').hexdigest()
        f.seek(0)
        magic,v,total,n,fmt=struct.unpack('<4sIII4s',f.read(20))
        assert magic==b'glTF' and v==2 and fmt==b'JSON'
        g=json.loads(f.read(n))
        b,fmt=struct.unpack('<I4s',f.read(8))
        data=f.read(b)
        assert len(data)==b and fmt==b'BIN\0'
    doc={k:deepcopy(g[k]) for k in ['asset','extensionsUsed','extensionsRequired','samplers']}
    doc.update(scene=0,scenes=[dict(name='BakedWorkshopInteriors',nodes=[])])
    ids={k:{} for k in ['nodes','meshes','materials','textures','images','accessors','bufferViews']}
    body=bytearray()
    out.mkdir(exist_ok=True,parents=True)
    def textures(x):
        if not isinstance(x,dict):return
        for k,v in x.items():
            if k.endswith('Texture') and isinstance(v,dict) and 'index' in v:v['index']=take('textures',v['index'])
            else:textures(v)

    def take(key,index):
        if index in ids[key]:return ids[key][index]
        obj=deepcopy(g[key][index])
        new=ids[key][index]=len(doc.setdefault(key,[]))
        doc[key].append(obj)
        if key=='nodes':
            assert 'children' not in obj and 'mesh'in obj
            obj['mesh']=take('meshes',obj['mesh'])
        elif key=='meshes':
            for p in obj['primitives']:
                for attr,acc in p['attributes'].items():p['attributes'][attr]=take('accessors',acc)
                if 'indices' in p:p['indices']=take('accessors',p['indices'])
                if 'material' in p:p['material']=take('materials',p['material'])
                draco=p.get('extensions',{}).get('KHR_draco_mesh_compression')
                if draco:draco['bufferView']=take('bufferViews',draco['bufferView'])
        elif key=='materials':textures(obj)
        elif key=='textures':
            if 'source'in obj:obj['source']=take('images',obj['source'])
            for e in obj.get('extensions',{}).values():
                if 'source'in e:e['source']=take('images',e['source'])
        elif key in ['accessors','images']:
            assert 'sparse' not in obj and 'uri' not in obj
            if 'bufferView' in obj:obj['bufferView']=take('bufferViews',obj['bufferView'])
        elif key=='bufferViews':
            assert obj['buffer']==0
            start=obj.get('byteOffset',0)
            body.extend(b'\0'*(-len(body)%4))
            obj['byteOffset']=len(body)
            body.extend(data[start:start+obj['byteLength']])
        return new
    audit=dict(source_file=src.name,sha256=source_hash,rooms={})
    for rid,slug in ROOMS.items():
        rows=[(i,n) for i,n in enumerate(g['nodes']) if n.get('name','').startswith(rid+'_') and 'mesh' in n]
        shell=next(n for i,n in rows if 'Hollow_shell' in n['name'])
        count=0
        for i,n in rows:
            # Keep inner faces of the existing walls, roof, door leaves, trim
            # and readable signage. The exterior street and landscape are absent.
            if any(s in n['name'] for s in ['Canal_rest_bench','Silk_shop_banner','Flush_bluestone_ramp']):continue
            doc['scenes'][0]['nodes'].append(take('nodes',i))
            if n.get('extras',{}).get('lightMap')=='lm_'+slug+'_indoor.webp':count+=1
        assert count>25
        audit['rooms'][rid]=dict(baked_nodes=count,center=shell['translation'],rotation=shell['rotation'],slug=slug)
        for tag in ['lm','ao']:
            f=lightmaps/f'{tag}_{slug}_indoor.webp'
            assert Image.open(f).size==(4096,4096)
            shutil.copyfile(f,out/f.name)
        probe=raw/f'probes/probe_{slug}_workshop.hdr'
        assert probe.open('rb').read(10).startswith((b'#?RADIANCE',b'#?RGBE'))
        shutil.copyfile(probe,out/probe.name)
    for tag in ['lm','ao']:
        f=raw/f'lightmaps/{tag}_workshop_courtyards.webp'
        shutil.copyfile(f,out/f.name)
    out_file=out/'workshops.glb'
    write_chunked(out_file,doc,body)
    audit.update(nodes=len(doc['nodes']),meshes=len(doc['meshes']),bytes=out_file.stat().st_size)
    (out/'rooms.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n')
    print(audit)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--assets',type=Path,default=ROOT/'web/public/assets')
    p.add_argument('--dest',type=Path,default=ROOT/'web/public/vr/rooms')
    p.add_argument('--lightmaps',type=Path,default=ROOT/'.runtime/puregs/bake/web/public/assets/lightmaps')
    a=p.parse_args()
    extract(a.assets,a.dest,a.lightmaps)

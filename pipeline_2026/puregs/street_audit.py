"""Score the complete native 4K sensors, not the training window scores."""
import argparse
import json
from pathlib import Path
import cv2
from field import rectify
from publish import read,sha

TITLES={'p00':'传统豆腐坊门前','p19':'美术馆与作坊街口','p06':'豆腐坊侧街','p24':'老街广场',
        'p13':'木桥与作坊街牌坊','p15':'作坊街铜锣','p21':'作坊街回望'}

def score(root,stream,output,attach=False,allowed=None):
    spec=read(stream/'stream.json')
    src=root/'trained'
    web=root/'webstreet'
    gpu=root/'streetval'
    views=read(stream/'cameras.json')
    browser=read(web/'render.json')
    name_map={v['name']:v for v in browser['views']}
    if (browser['sha256']!=spec['sha256'] or sha(src/'park.npz')!=spec['sha256'] or
        spec['test'] or spec['steps']!=30000 or browser['errors'] or browser['external']):
        raise ValueError('wrong render source')
    if any(v['name']!=c['name'] or v['w2c']!=c['w2c'] or v['fx']!=c['fx']
           for v,c in zip(read(src/'field.json')['views'],views,strict=True)):
        raise ValueError('camera set mismatch')
    report=[]
    for i,d in enumerate(views):
        if d.get('kind')!='street':continue
        name=Path(d['name']).stem
        rendered=name_map[name]
        if not (rendered['state']['complete'] and rendered['error']==0 and
                rendered['size']==[4096,2304] and rendered['state']['levels'][:2]==[0,0]):
            raise ValueError('incomplete street capture')
        photo=root/'images'/d['name']
        ref=rectify(d,cv2.imread(str(photo)))
        paths=[t/(name+'.png') for t in (gpu,web)]
        a,b=[cv2.imread(str(file)) for file in paths]
        if ref.shape!=a.shape or ref.shape!=b.shape or ref.shape!=(2304,4096,3):
            raise ValueError('different canvases')
        srcdb,webdb=cv2.PSNR(ref,a),cv2.PSNR(ref,b)
        keep=bool(min(srcdb,webdb)>=28.5 and name in TITLES)
        report.append(dict(index=i,name=name,title=TITLES.get(name,name),
            width=d['width'],height=d['height'],center=d['center'],camera_calibration=d['pose_source'],
            webgl_db=round(webdb,5),cuda_db=round(srcdb,5),webgl_vs_cuda_db=round(cv2.PSNR(a,b),5),
            input_sha256=sha(photo),cuda_sha256=sha(paths[0]),webgl_sha256=sha(paths[1]),
            passed=keep,enabled=keep and (allowed is None or name in allowed)))
        print(name,'browser',round(webdb,3),'CUDA',round(srcdb,3),'pass',keep,flush=True)
    if not report:raise ValueError('no registered street photographs')
    data=dict(sha256=spec['sha256'],method='Native rectified 4096 by 2304 training views. Full unmasked WebGL and gsplat images.',
              threshold_db=28.5,images=report,device=browser['renderer'])
    output.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    if not attach:return
    site=read(stream/'site.json')
    if site['survey']['field_sha256']!=spec['sha256']:raise ValueError('wrong site')
    enabled={d['name']:{k:d[k] for k in ['index','title','webgl_db','cuda_db']} for d in report if d['enabled']}
    site['street_captures']=dict(sha256=spec['sha256'],audit_sha256=sha(output),views=enabled)
    temp=stream/'street-site.tmp'
    temp.write_text(json.dumps(site,ensure_ascii=False,separators=(',',':'),allow_nan=False))
    temp.replace(stream/'site.json')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    for k in ('root','stream','output'):p.add_argument(k,type=Path)
    p.add_argument('--attach',action='store_true')
    p.add_argument('--allowed',nargs='*')
    cv2.setNumThreads(1)
    score(**vars(p.parse_args()))

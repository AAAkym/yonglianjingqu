"""Compare complete unmasked native buffers and assemble a local 1:1 album.

Only evaluation code reads reference photographs. The production web host
does not serve any of the input photos or this evidence directory.
"""
import argparse
import hashlib
import html
import json
from pathlib import Path
import shutil
import cv2
import numpy as np
from field import rectify

TITLE=['临水作坊与戏楼','摩天轮、北门与文体馆','水上乐园与商业街','萌宠区与天鹅湖','牛岛、摩天轮与天际线','南岸马场与林带']


def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()


def audit(work,source,browser,cuda,out):
    spec=json.loads((source/'stream.json').read_text())
    cams=json.loads((source/'cameras.json').read_text())
    rendered=json.loads((browser/'render.json').read_text())
    capture=json.loads((work/'capture.json').read_text())
    hashes={f['name']:f['sha256'] for f in capture['hd']}
    by_name={f['name']:f for f in rendered['views']}
    if spec['test'] or spec['steps']!=30000 or rendered['errors'] or rendered['external']:
        raise RuntimeError('Only complete production captures may enter the album')
    if rendered.get('sha256')!=spec['sha256']:raise ValueError('mismatched browser capture')
    out.mkdir(exist_ok=True,parents=True)
    report=[]
    photos=[]
    for i,v in enumerate(cams):
        if not (v.get('benchmark') or v['name'] in hashes):continue
        hd=v['name'] in hashes
        original=work/('images' if hd else 'reference')/v['name']
        if hd:assert digest(original)==hashes[v['name']]
        name=original.stem
        proof=browser/(name+'.png')
        training=cuda/(name+'.png')
        item=by_name[name]
        assert item['state']['complete'] and item['error']==0
        assert item['size']==[v['width'],v['height']]
        assert item['state']['levels'][0:2]==[0,0]
        raw=cv2.imread(str(original))
        reference=rectify(v,raw)
        a=cv2.imread(str(proof))
        b=cv2.imread(str(training))
        assert reference.shape==a.shape==b.shape==(v['height'],v['width'],3)
        score=lambda lhs,rhs:round(cv2.PSNR(lhs,rhs),5)
        row=dict(index=i,name=v['name'],size=item['size'],hd=hd,
            browser_db=score(a,reference),cuda_db=score(b,reference),browser_vs_cuda_db=score(a,b),
            input_sha256=digest(original),webgl_sha256=digest(proof),cuda_sha256=digest(training),
            draw=item['state']['draw'])
        report.append(row)
        if hd:
            if v['radial']!=0:raise ValueError('HD album must use unwarped originals')
            n=len(photos)+1
            src=f'original-{n:02d}.jpg'
            image=f'webgl-{n:02d}.png'
            shutil.copyfile(original,out/src)
            shutil.copyfile(proof,out/image)
            photos.append(dict(title=TITLE[n-1],left=src,right=image,db=row['browser_db'],gpu=row['cuda_db'],n=n))
        print(name,'web',row['browser_db'],'gsplat',row['cuda_db'],'consistency',row['browser_vs_cuda_db'],flush=True)
    if len(report)!=16 or len(photos)!=6:raise ValueError('Incomplete benchmark set')
    summary=dict(steps=spec['steps'],gaussians=spec['gaussians'],sha256=spec['sha256'],
      renderer=rendered['renderer'],target_db=28.5,training_views=True,
      method='Full native RGB frames, uint8, no masks/crops. Ten pre-HEVC video frames rectified to the recovered pinhole cameras and six original unwarped JPGs. These are training views.',
      timing_note='Screenshots are real browser drawing buffers after full LOD loading. FPS is measured separately.',
      passed_views={k:sum(v[k]>=28.5 for v in report) for k in ('browser_db','cuda_db')},views=report)
    (out/'scores.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n')
    template=Path(__file__).with_name('album.html').read_text()
    html_doc=template.replace('__PHOTOS__',json.dumps(photos,ensure_ascii=False)).replace('__COUNT__',f"{spec['gaussians']:,}")
    (out/'index.html').write_text(html_doc.replace('__GPU__',html.escape(rendered['renderer'])))
    return summary


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    for key in ('work','source','browser','cuda','out'):ap.add_argument(key,type=Path)
    args=ap.parse_args()
    cv2.setNumThreads(2)
    print(audit(**vars(args))['passed_views'])

"""Validate transport against original decoded native frames, without resampling."""
import argparse
import hashlib
import json
from pathlib import Path

import cv2
import numpy as np

from prepare import RAW, ROOT, WORK


def verify(root, raw, dest):
    cv2.setNumThreads(2)
    meta=json.loads((root/'capture.json').read_text())
    cap=cv2.VideoCapture(str(raw/'DJI_0720.MP4'))
    levels=[]
    originals={}
    for item in meta['frames']:
        frame = item['frame']
        while cap.get(cv2.CAP_PROP_POS_FRAMES)<frame:
            if not cap.grab(): raise RuntimeError('capture ended prematurely')
        ok,img=cap.read()
        packed=cv2.imread(str(root/'images'/item['name']))
        assert ok and img.shape == packed.shape == (1080,1920,3)
        psnr = cv2.PSNR(img,packed)
        levels.append(psnr)
        if item.get('benchmark'):
            ref=root/'reference'/item['name']
            ref.parent.mkdir(parents=True,exist_ok=True)
            assert cv2.imwrite(str(ref),img)
            originals[item['benchmark']]=dict(frame=frame,name=item['name'],transfer_psnr=round(psnr,4))
    cap.release()
    report=dict(scope='HEVC transfer only, not 3DGS',frames=len(levels),shape=[1920,1080],
                transfer_psnr_db={k:float(v) for k,v in zip(('min','p5','p50','p95','max'),np.percentile(levels,[0,5,50,95,100]))},
                benchmarks=originals,transfer_bytes=meta['transport_bytes'],hd=meta['hd'])
    print(json.dumps(report,ensure_ascii=False,indent=2))
    dest.write_text(json.dumps(report,ensure_ascii=False,indent=2))


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--raw',type=Path,default=RAW)
    parser.add_argument('--work',type=Path,default=WORK)
    parser.add_argument('--dest',type=Path,default=ROOT/'evidence/validation/puregs/transfer.json')
    a=parser.parse_args()
    verify(a.work,a.raw,a.dest)

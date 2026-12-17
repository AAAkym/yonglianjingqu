"""Verify a downloaded training state and release a local diagnostic field."""
import argparse
import hashlib
import json
from pathlib import Path
import torch

from field import checkpoint,release

if __name__ == '__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('checkpoint',type=Path)
    ap.add_argument('views',type=Path)
    ap.add_argument('dest',type=Path)
    args=ap.parse_args()
    if 'public' in args.dest.resolve().parts:raise ValueError('use a private diagnostic folder')
    p,mip,exp,ck=checkpoint(args.checkpoint)
    if ck['identity']!=hashlib.sha256(args.views.read_bytes()).hexdigest():
        raise ValueError('view hash mismatch')
    args.dest.mkdir(exist_ok=True,parents=True)
    step=ck['steps']
    print('verified',step,'steps,',len(mip),'optimized',flush=True)
    del ck
    release(p,mip,exp,json.loads(args.views.read_text()),step,args.dest)

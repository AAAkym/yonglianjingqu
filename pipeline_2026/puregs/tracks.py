"""Create one appearance descriptor per triangulated track for epoch ties.

Read COLMAP's public binary sparse point format in one pass. Decoding only
track indices and the descriptor table avoids loading millions of redundant
image associations. Geometrically weak tracks are excluded.
"""
import argparse
from collections import defaultdict
from contextlib import closing
from pathlib import Path
import sqlite3
import struct
import numpy as np


def describe(model,database,out):
    obs=defaultdict(list)
    xyz=[];rgb=[];err=[];support=[]
    header=struct.Struct('<QdddBBBdQ')
    with (model/'points3D.bin').open('rb') as f:
        n=struct.unpack('<Q',f.read(8))[0]
        for _ in range(n):
            _,x,y,z,r,g,b,e,m=header.unpack(f.read(header.size))
            buf=f.read(m*8)
            if m<3 or not 0<=e<3:continue
            point=len(xyz)
            xyz.append((x,y,z))
            rgb.append((r,g,b))
            err.append(e)
            support.append(m)
            step=max(1,m//10)
            for k,(cam,idx) in enumerate(struct.iter_unpack('<II',buf)):
                if k%step==0:obs[cam].append((idx,point))
        assert f.tell()==(model/'points3D.bin').stat().st_size
    print('tracks',len(xyz),'total',n,'cameras',len(obs),flush=True)
    feat=np.zeros((len(xyz),128),dtype='f')
    with closing(sqlite3.connect('file:'+str(database)+'?mode=ro',uri=True)) as db:
        for cam,ids in sorted(obs.items()):
            row=db.execute('SELECT rows,cols,data FROM descriptors WHERE image_id=?',(cam,)).fetchone()
            if row is None or row[1]!=128:raise ValueError(cam)
            desc=np.frombuffer(row[2],np.uint8).reshape(row[0],128)
            ii,point=np.asarray(ids).T
            if ii.max()>=len(desc):raise ValueError('track database not from same reconstruction')
            feat[point]+=desc[ii]
        obs.clear()
    # COLMAP SIFT is already normalised, restore the L2 norm after pooling.
    norm=np.maximum(np.linalg.norm(feat,axis=1),1)
    feat/=norm[:,None]
    np.savez(out,xyz=np.asarray(xyz),rgb=np.asarray(rgb,np.uint8),errors=np.asarray(err,dtype='f'),
             n=np.asarray(support,np.int32),desc=feat.astype('f2'))
    print(out,flush=True)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    for k in ('model','database','out'):p.add_argument(k,type=Path)
    describe(**vars(p.parse_args()))

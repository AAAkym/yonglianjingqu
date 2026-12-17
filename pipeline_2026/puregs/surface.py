"""Build a measured, sparse collision mesh and height fields from projective TSDF.

Coordinates use metres, +Y up. Grid samples lie at voxel centres. Never let an
unseen sample masquerade as a negative TSDF: all eight corners of every extracted
cell must meet the distinct-view floor. A one-sample positive halo prevents seams.
"""
import argparse
from contextlib import contextmanager
import gzip
import hashlib
import json
from pathlib import Path
import shutil
import struct
import subprocess

import numpy as np
from scipy import ndimage
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

HERE = Path(__file__).resolve().parent
BLOCK = np.dtype([('index','<i4',3), ('sdf','<i2',(8,8,8)), ('support','u1',(8,8,8)), ('green','u1',(8,8,8))])
UNKNOWN = -32768


def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()


def load(root, key, development=False):
    path = root/(key+'.blocks')
    meta = json.loads((root/(key+'.json')).read_text())
    if meta['source'] != 'gsplat RGB+ED' or meta['pixel_depth'] != 'camera_z_m':
        raise ValueError('unrecognized depth source')
    if not development and (meta['step'] != 30000 or not 4000000 <= meta['gaussians'] <= 8000000 or
                            meta['min_views'] < 3 or len(meta['views']) < 300):
        raise ValueError('refusing to deploy a test volume')
    if not path.exists() or digest(path)!=meta['sha256_raw']:
        tmp = path.with_suffix('.tmp')
        with gzip.open(str(path)+'.gz','rb') as f, tmp.open('wb') as out:
            shutil.copyfileobj(f,out,2**20)
        if digest(tmp) != meta['sha256_raw']:
            raise ValueError('bad TSDF checksum')
        tmp.replace(path)
    if meta.get('sdf_type')!='snorm16':
        raise ValueError('reintegrate the legacy 8-bit TSDF before extracting a surface')
    if path.stat().st_size!=BLOCK.itemsize*meta['blocks']:
        raise ValueError('incomplete TSDF blocks')
    return np.memmap(path,mode='r',dtype=BLOCK),meta


@contextmanager
def simplifier():
    proc = subprocess.Popen(['node',str(HERE/'decimate.mjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    def reduce(xyz, faces, ratio, tolerance, seams):
        n = len(faces)
        if n < 60 or ratio >= 1:
            return faces, 0.
        proc.stdin.write(struct.pack('<IIIf',len(xyz),n,max(1,round(n*ratio)),tolerance))
        proc.stdin.write(np.ascontiguousarray(xyz,dtype='<f4').tobytes())
        proc.stdin.write(np.ascontiguousarray(faces,dtype='<u4').tobytes())
        proc.stdin.write(np.ascontiguousarray(seams,dtype='u1').tobytes())
        proc.stdin.flush()
        count,error = struct.unpack('<If',proc.stdout.read(8))
        return np.frombuffer(proc.stdout.read(count*12),'<u4').reshape(-1,3),error
    try:
        yield reduce
    finally:
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError('meshoptimizer failed')
        proc.stdout.close()


def tiles(blocks,side=16,smooth=False):
    ix,iy,iz = blocks['index'].T.copy()
    # The coarse and fine volumes can use different origins and spacing.
    keys = np.unique(np.stack((ix//side,iz//side),axis=1),axis=0)
    for tx,tz in keys:
        x0,z0 = tx*side,tz*side
        margin=int(smooth)
        sel = np.where((ix>=x0-margin)&(ix<=x0+side)&(iz>=z0-margin)&(iz<=z0+side))[0]
        y0,y1 = iy[sel].min(),iy[sel].max()+1
        slab = blocks[sel]
        z,y,x = iz[sel]-z0+margin,iy[sel]-y0,ix[sel]-x0+margin
        def cube(field,blank=0):
            length=side+1+margin
            a = np.full((length,y1-y0,length,8,8,8),blank,dtype=BLOCK[field].base)
            a[z,y,x] = slab[field]
            r=slice(7,side*8+10) if smooth else slice(0,side*8+1)
            return a.transpose((0,3,1,4,2,5)).reshape(length*8,-1,length*8)[r,:,r]
        sdf,obs,green=cube('sdf',UNKNOWN),cube('support'),cube('green')
        if smooth:
            # Denoise the metric SDF before zero-crossing extraction. A one
            # voxel halo is read on both sides. Never invent support: neither
            # an unknown voxel nor a low-confidence one may become observed.
            weight=np.sqrt(np.minimum(obs,24).astype('f'))
            weight[sdf==UNKNOWN]=0.
            numerator=ndimage.uniform_filter(sdf*weight,3,mode='constant')
            denom=ndimage.uniform_filter(weight,3,mode='constant')
            valid=weight>0
            sdf[valid]=np.rint(numerator[valid]/denom[valid]).clip(-32767,32767).astype('i2')
            sdf,obs,green=[a[1:-1,:,1:-1] for a in (sdf,obs,green)]
        yield np.array([x0,y0,z0])*8,sdf,obs,green


def crossing_mask(xz,spans,extra=4.):
    keep=np.zeros(len(xz),bool)
    for sp in spans:
        a=np.asarray(sp['p1_three'])[[0,2]]
        b=np.asarray(sp['p2_three'])[[0,2]]
        unit=(b-a)/np.linalg.norm(b-a)
        t=((xz-a)@unit).clip(-extra,np.linalg.norm(b-a)+extra)
        keep|=np.sum((xz-a-t[:,None]*unit)**2,axis=1)<(sp['width_m']*.5+extra)**2
    return keep


def connected(v,f,seams,minimum):
    """Discard small, disconnected islands with no continuation over a tile edge."""
    if not len(f):return f
    graph=coo_matrix((np.ones(2*len(f),'u1'),(f[:,:2].ravel(),f[:,1:].ravel())),shape=(len(v),len(v)))
    _,labels=connected_components(graph,directed=False)
    labels_f=labels[f[:,0]]
    passed=np.bincount(labels_f,minlength=len(v))>=minimum
    passed[labels[seams]]=True
    return f[passed[labels_f]]


def mesh_tile(sdf, start, voxel):
    # Only cells that straddle zero, with high-corner mask indexing as used by
    # skimage's Lewiner implementation. The sentinel -32768 is excluded explicitly.
    lo,hi = sdf,sdf
    for axis in range(3):
        a,b = [slice(None)]*3,[slice(None)]*3
        a[axis],b[axis] = slice(None,-1),slice(1,None)
        lo = np.minimum(lo[tuple(a)],lo[tuple(b)])
        hi = np.maximum(hi[tuple(a)],hi[tuple(b)])
    supported = (lo>-32768)&(lo<=0)&(hi>0)
    if not supported.any(): return None
    mask = np.zeros(sdf.shape,bool)
    mask[1:,1:,1:] = supported
    try:
        v,f,_,_ = marching_cubes(sdf, level=0, mask=mask, gradient_direction='descent',allow_degenerate=False)
    except RuntimeError as exc:
        if 'No surface found' in str(exc): return None
        raise
    # skimage indexes z,y,x. Reversing the axes reverses the winding.
    xyz = ((v[:,::-1]+start+.5)*voxel).astype('<f4')
    return xyz,np.ascontiguousarray(f[:,::-1],dtype='<u4')


class Heights:
    def __init__(self,blocks,voxel):
        self.voxel = voxel
        xz = blocks['index'][:,[0,2]]
        self.low = xz.min(0)*8
        nx,nz = (xz.max(0)+1)*8-self.low
        self.terrain = np.full((nz,nx),np.nan,dtype='f')
        self.top = self.terrain.copy()
        self.canopy = self.terrain.copy()
        self.views = np.zeros((nz,nx),np.uint8)
        self.topviews = self.views.copy()

    def add(self,start,sdf,support,green):
        # A visible horizontal surface has positive distances above and negative
        # distances beneath it. Keep separate estimates for walkable and top DSM.
        below,above = sdf[:-1,:-1,:-1],sdf[:-1,1:,:-1]
        z,y,x = np.nonzero((below>-32768)&(below<=0)&(above>0))
        if not len(z):return
        lo = below[z,y,x].astype('f')
        level = (start[1]+y+.5-lo/(above[z,y,x]-lo))*self.voxel
        weight = np.minimum(support[z,y,x],support[z,y+1,x])
        spectral = .5*(green[z,y,x].astype('f')+green[z,y+1,x])
        col,row = start[0]-self.low[0]+x,start[2]-self.low[1]+z
        # Lexicographic selection avoids depending on a repeated-index scatter.
        address = row*self.terrain.shape[1]+col
        def save(mask, score, dest, counts=None):
            pos = np.where(mask)[0]
            order = pos[np.lexsort((-score[pos], address[pos]))]
            ids = order[np.unique(address[order],return_index=True)[1]]
            dest[row[ids],col[ids]] = level[ids]
            if counts is not None:counts[row[ids],col[ids]]=weight[ids]
        save(level>-3, level, self.top, self.topviews)
        # Candidate floor layers only. The route sampler also checks neighbourhood
        # coherence and prior height, and never infers a floor through a canopy.
        save((level>-.64)&(level<4.75), np.log1p(weight)-.22*abs(level-.55),
             self.terrain,self.views)
        save((level>2.9)&(level<28.)&(spectral>140),level,self.canopy)

    def save(self,path):
        valid = np.isfinite(self.canopy)
        canopy = ndimage.uniform_filter(valid.astype('f'),size=5)
        self.canopy[canopy<.28]=np.nan
        np.savez_compressed(path,terrain=self.terrain,top=self.top,canopy=self.canopy,
                            views=self.views,topviews=self.topviews,voxel=self.voxel,low=self.low)
        return dict(shape=list(self.terrain.shape),voxel_m=self.voxel,
                    origin_voxel=self.low.tolist(),observed_ground_cells=int(np.isfinite(self.terrain).sum()),
                    observed_top_cells=int(np.isfinite(self.top).sum()),vegetation_cells=int(np.isfinite(self.canopy).sum()))


def export_glb(file,xyz,tri):
    xyz = np.ascontiguousarray(xyz,dtype='<f4')
    tri = np.ascontiguousarray(tri,dtype='<u4')
    assert len(tri)>0 and tri.max() < len(xyz) and np.isfinite(xyz).all()
    n = xyz.nbytes+tri.nbytes
    obj = dict(asset=dict(version='2.0',generator='Yonglian RGB+ED sparse TSDF'),scene=0,scenes=[dict(nodes=[0])],
        nodes=[dict(mesh=0,name='TSDF_Collision_Only',extras=dict(visible=False,source='gsplat RGB+ED'))],
        meshes=[dict(primitives=[dict(attributes=dict(POSITION=0),indices=1,mode=4)])],
        buffers=[dict(byteLength=n)], bufferViews=[dict(buffer=0,byteLength=xyz.nbytes,target=34962),
        dict(buffer=0,byteOffset=xyz.nbytes,byteLength=tri.nbytes,target=34963)],
        accessors=[dict(bufferView=0,componentType=5126,count=len(xyz),type='VEC3',min=xyz.min(0).tolist(),max=xyz.max(0).tolist()),
                   dict(bufferView=1,componentType=5125,count=tri.size,type='SCALAR')])
    js = json.dumps(obj,separators=(',',':')).encode()
    js += b' '*(-len(js)%4)
    tmp = file.with_suffix('.tmp')
    with tmp.open('wb') as f:
        f.write(struct.pack('<4sIII4s',b'glTF',2,28+len(js)+n,len(js),b'JSON'))
        f.write(js)
        f.write(struct.pack('<I4s',n,b'BIN\0'))
        xyz.tofile(f)
        tri.tofile(f)
    tmp.replace(file)


def extract(root, out, development=False):
    out.mkdir(parents=True,exist_ok=True)
    if development and 'public' in out.resolve().parts:
        raise ValueError('test volume must remain outside public/')
    vertices,faces = [],[]
    total=0
    close_tree = None
    audit = {'test':development,'source':'gsplat RGB+ED','units':'m','volumes':{},
             'filter':'sqrt support weighted 3-voxel TSDF, unchanged support mask, locked tile seams'}
    spans=json.loads((HERE/'control/site.json').read_text())['bridges'][:2]
    keys=['bridges','park'] if (root/'bridges.json').exists() else ['park']
    if not development and len(keys)!=2: raise ValueError('missing close-range block set')
    if not development:
        audit['field_sha256']=digest(root/'trained/park.npz')
    with simplifier() as reduce:
        for key in keys:
            b,m=load(root,key,development)
            if not development and m.get('field_sha256')!=audit['field_sha256']:
                raise ValueError('different radiance field in TSDF')
            voxel=m['voxel_m']
            h=Heights(b,voxel)
            raw,kept,error,removed,n_tiles=0,0,0.,0,0
            discarded=0
            for start,sdf,support,green in tiles(b,smooth=True):
                h.add(start,sdf,support,green)
                if key=='bridges':
                    # The bounding box encloses large parts of the river and
                    # the island. Only replace the normal park resolution near
                    # the two real decks, approaches and their railings.
                    zz,xx=np.indices((sdf.shape[0],sdf.shape[2]))
                    xz=(np.column_stack((xx.ravel(),zz.ravel()))+start[[0,2]]+.5)*voxel
                    valid=crossing_mask(xz,spans).reshape(xx.shape)
                    if not valid.any():continue
                    sdf=np.where(valid[:,None,:],sdf,UNKNOWN)
                surf=mesh_tile(sdf,start,voxel)
                if not surf: continue
                v,f=surf
                raw+=len(f)
                n_tiles+=1
                local=v[:,[0,2]]/voxel-start[[0,2]]-.5
                seams=np.any((local<.002)|(local>np.array(sdf.shape)[[2,0]]-1.002),axis=1)
                clean=connected(v,f,seams,36 if key=='bridges' else 24)
                discarded+=len(f)-len(clean)
                f=clean
                if not len(f):continue
                if close_tree is not None:
                    a,b1=v.min(0),v.max(0)
                    if (a<close_tree.maxes).all() and (b1>close_tree.mins).all():
                        # Never clip an entire rectangular patch. Replace a coarse
                        # triangle only where the close-range surface is present.
                        hit=close_tree.query(v[f].mean(1),distance_upper_bound=voxel*1.05)[0]
                        removed+=int(np.isfinite(hit).sum())
                        f=f[~np.isfinite(hit)]
                if not len(f):continue
                f,err=reduce(v,f,.14 if key=='bridges' else .048,voxel*(.57 if key=='bridges' else .82),seams)
                if not len(f):continue
                error=max(error,err)
                live,remap=np.unique(f.reshape(-1),return_inverse=True)
                vertices.append(v[live])
                faces.append(remap.reshape(-1,3).astype('<u4')+total)
                total+=len(live)
                kept+=len(f)
                if n_tiles%64==0:print(key,n_tiles,'tiles',kept,'faces',flush=True)
            if not kept: raise ValueError(f'{key} has no supported zero crossings')
            if key=='bridges':close_tree=cKDTree(np.concatenate(vertices))
            audit['volumes'][key]=dict(sha256=m['sha256_raw'],cameras=len(m['views']),steps=m['step'],
                 gaussians=m['gaussians'],min_views=m['min_views'],triangles_raw=raw,triangles=kept,
                 removed_overlap=removed,removed_fragments=discarded,max_meshopt_error_m=error,
                 **h.save(root/(key+'-height.npz')))
            print(key, audit['volumes'][key],flush=True)
    xyz,tri = np.concatenate(vertices),np.concatenate(faces)
    if 'bridges' in audit['volumes']:
        from deck import apply
        xyz,tri,audit['deck_filter']=apply(root,spans,xyz,tri,mesh_tile)
    fname = out/'park_gs_collider.glb'
    export_glb(fname,xyz,tri)
    audit.update(vertices=len(xyz),triangles=len(tri),glb_bytes=fname.stat().st_size,glb_sha256=digest(fname))
    (out/'surface.json').write_text(json.dumps(audit,indent=2)+'\n')
    return audit


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('root',type=Path)
    ap.add_argument('out',type=Path)
    ap.add_argument('--development',action='store_true')
    arg=ap.parse_args()
    extract(arg.root,arg.out,arg.development)

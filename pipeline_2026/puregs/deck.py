"""Local, support-limited TSDF denoising for photographed bridge decks.

The survey lines select a corridor in XZ only. Elevation, camber, longitudinal
profile and coverage come from observed zero crossings. A missing strip or a
coherent obstruction must survive filtering. No synthetic bridge/rail is drawn.
"""
import json
from pathlib import Path
import numpy as np
from scipy import ndimage


def smooth_deck(xz, y, views, span, voxel):
    a,b=np.array([span['p1_three'],span['p2_three']])[:,[0,2]]
    length=np.linalg.norm(b-a)
    axis=(b-a)/length
    u=(xz-a)@axis
    v=(xz-a)@np.array([-axis[1],axis[0]])
    half=span['width_m']*.5
    # The outer half metre containing handrails and vertical faces is protected.
    region=(abs(v)<=half-.48)&(u>=-.55)&(u<=length+.55)
    observed=region&np.isfinite(y)&(views>=3)
    grid=np.arange(-1.,length+1.2,.18)
    levels=np.full(grid.shape,np.nan)
    count=np.zeros_like(grid)
    for i,r in enumerate(grid):
        measured=observed&(abs(u-r)<.64)&(abs(v)<half-.61)
        if measured.sum()<max(12,round(.24/voxel**2)):continue
        e=y[measured]
        center=np.percentile(e,39)
        within=abs(e-center)<.48
        if within.mean()<.31:continue
        heights=e[within]
        w=np.sqrt(views[measured][within].clip(3,24))
        levels[i]=np.average(heights,weights=w)
        count[i]=len(w)
    ok=np.isfinite(levels)
    if ok.sum()<3:return None
    blur=lambda a:ndimage.gaussian_filter1d(a,.56/.18,mode='nearest')
    smooth=blur(np.nan_to_num(levels)*count)/np.maximum(blur(count),1.e-6)
    longitudinal=np.interp(u,grid,smooth)
    # An IRLS update preserves crossfall with a compact neighbourhood. The
    # longitudinal median removes coherent bias from railings at either side.
    delta=np.where(observed,y-longitudinal,0.)
    weight=np.where(observed&(abs(delta)<.63),np.sqrt(np.minimum(views,24))/(1.+(delta/.235)**2),0.)
    gauss=lambda a:ndimage.gaussian_filter(a,.395/voxel,mode='constant',truncate=2.4)
    d=gauss(weight)
    fitted=longitudinal+gauss(weight*delta)/np.maximum(d,1.e-6)
    # Local evidence must be present in both dimensions. No interpolation
    # through an unsupported gap and no extrapolation along a missing span.
    distance=ndimage.distance_transform_edt(weight==0)*voxel
    # A bimodal histogram at one strip can fail the 1-D quantile test even
    # when the surrounding strips and the local 2-D returns agree. Require a
    # majority of strips, in addition to a nearby inlier at the point itself.
    reliable=region&(d>.13)&(distance<=.49)&(np.interp(u,grid,blur(ok.astype(float)))>.53)
    # Leave intact obstacles whose elevated returns dominate their footprint.
    elevated=observed&((y-fitted)>.52)
    ratio=gauss(elevated.astype('f'))/np.maximum(.2,gauss(observed.astype('f')))
    reliable&=ratio<.68
    return fitted,reliable,observed,distance,region


def from_grid(grid,span,mesh_tile):
    voxel=float(grid['voxel'])
    ij0=grid['low']
    a,b=np.array([span['p1_three'],span['p2_three']])[:,[0,2]]
    margin=span['width_m']/2+2.
    low=np.maximum(np.floor((np.minimum(a,b)-margin)/voxel).astype(int),ij0)
    high=np.minimum(np.ceil((np.maximum(a,b)+margin)/voxel).astype(int),ij0+grid['terrain'].shape[::-1])
    if not (high-low>3).all():return None
    patch=np.s_[low[1]-ij0[1]:high[1]-ij0[1],low[0]-ij0[0]:high[0]-ij0[0]]
    z,x=np.mgrid[low[1]:high[1],low[0]:high[0]]
    xz=(np.stack([x,z],axis=2)+.5)*voxel
    y,views=grid['terrain'][patch],grid['views'][patch]
    result=smooth_deck(xz,y,views,span,voxel)
    if result is None:return None
    fit,valid,observed,dist,region=result
    if valid.sum()<20:return None
    # Recompute a local metric signed distance from the fitted zero crossings.
    # Missing columns keep the exact same sentinel as the original volume.
    bottom=int(np.floor(fit[valid].min()/voxel))-2
    top=int(np.ceil(fit[valid].max()/voxel))+3
    height=(np.arange(bottom,top)+.5)*voxel
    sdf=np.rint((height[None,:,None]-fit[:,None,:])*(32767/(3.*voxel))).clip(-32767,32767).astype('i2')
    sdf=np.where(valid[:,None,:],sdf,-32768).astype('i2')
    mesh=mesh_tile(sdf,np.array([low[0],bottom,low[1]]),voxel)
    if mesh is None:return None
    # Update only directly observed entries in the published height grid.
    # The reported sample count is never inflated by the local kernel.
    common=observed&valid
    diff=abs(fit[common]-y[common])
    detail=dict(id=span['id'],width_m=span['width_m'],voxel_m=voxel,
                candidate_cells=int(region.sum()),direct_observations=int(observed.sum()),
                supported_cells=int(valid.sum()),direct_fit_cells=int(common.sum()),
                max_distance_to_observation_m=round(float(dist[valid].max()),4),
                median_change_m=round(float(np.median(diff)),4) if len(diff) else None,
                triangles=len(mesh[1]))
    y[common]=fit[common]
    return low,high,fit,valid,mesh,detail


def apply(root,spans,vertices,triangles,mesh_tile):
    p=Path(root)/'bridges-height.npz'
    with np.load(p) as f:g={k:f[k] for k in f.files}
    if 'raw_terrain' in g:g['terrain']=g['raw_terrain'].copy()
    else:g['raw_terrain']=g['terrain'].copy()
    voxel=float(g['voxel'])
    report=[]
    for span in spans:
        data=from_grid(g,span,mesh_tile)
        if data is None:continue
        low,high,fit,valid,(v,f),stats=data
        ij=np.floor(vertices[:,[0,2]]/voxel).astype(int)
        inside=np.flatnonzero(((ij>=low)&(ij<high)).all(1))
        x,z=(ij[inside]-low).T
        dy=vertices[inside,1]-fit[z,x]
        keep=np.ones(len(vertices),bool)
        keep[inside[valid[z,x]&(dy>-.71)&(dy<1.83)]]=False
        keep_faces=keep[triangles].all(1)
        stats['discarded_conflicting_faces']=int((~keep_faces).sum())
        triangles=np.vstack([triangles[keep_faces],f+len(vertices)])
        vertices=np.vstack([vertices,v])
        report.append(stats)
    used,remap=np.unique(triangles.ravel(),return_inverse=True)
    tmp=p.with_name('bridges-height.tmp.npz')
    np.savez_compressed(tmp,**g)
    tmp.replace(p)
    return vertices[used],remap.reshape(-1,3).astype('<u4'),report


def reprocess(root,old,out):
    """Recheck a raw extraction without rereading the entire sparse volume."""
    from surface import HERE,digest,export_glb,mesh_tile
    import struct
    meta=json.loads((old/'surface.json').read_text())
    if meta.get('deck_filter') or meta['glb_sha256']!=digest(old/'park_gs_collider.glb'):
        raise ValueError('expected unfiltered verified surface')
    if meta['field_sha256']!=digest(root/'trained/park.npz'):
        raise ValueError('mismatched field')
    for key,item in meta['volumes'].items():
        if item['sha256']!=json.loads((root/(key+'.json')).read_text())['sha256_raw']:
            raise ValueError('mismatched source')
    with (old/'park_gs_collider.glb').open('rb') as f:
        f.seek(12)
        length=struct.unpack('<I',f.read(4))[0]
        f.seek(28+length)
        xyz=np.fromfile(f,'<f4',meta['vertices']*3).reshape(-1,3)
        tri=np.fromfile(f,'<u4',meta['triangles']*3).reshape(-1,3)
    spans=json.loads((HERE/'control/site.json').read_text())['bridges'][:2]
    xyz,tri,stats=apply(root,spans,xyz,tri,mesh_tile)
    out.mkdir(exist_ok=True,parents=True)
    target=out/'park_gs_collider.glb'
    export_glb(target,xyz,tri)
    meta.update(vertices=len(xyz),triangles=len(tri),glb_bytes=target.stat().st_size,
                glb_sha256=digest(target),deck_filter=stats)
    (out/'surface.json').write_text(json.dumps(meta,indent=2)+'\n')
    print(stats)


if __name__=='__main__':
    import argparse
    ap=argparse.ArgumentParser()
    for k in ('root','old','out'):ap.add_argument(k,type=Path)
    a=ap.parse_args()
    reprocess(a.root,a.old,a.out)

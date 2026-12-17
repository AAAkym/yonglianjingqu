"""Use registered street observations to reject in-air floaters during seeding.

The input is an estimated ray distance built from proposals at the corresponding
camera, in metres. This module is not a mesh source or a renderer. It only
chooses a spatially consistent starting set before optimisation. The same
surviving Gaussians render in every camera and in every depth pass.
"""
from pathlib import Path
import cv2
import numpy as np


def project(d,xyz):
    c=np.asarray(d['center'],'f')
    R=np.asarray(d['w2c'],'f')[:3,:3]
    p=(xyz-c)@R.T
    uv=p[:,:2]*(d['fx']/np.maximum(.1,p[:,2:]))+np.array((d['width'],d['height']),'f')*.5
    return uv,p[:,2]


class RayLimits:
    def __init__(self,view,proposals,stride=8):
        self.view=view
        self.stride=stride
        shape=(view['height']//stride,view['width']//stride)
        grid=np.full(shape,np.inf,'f')
        uv,z=project(view,proposals)
        x,y=np.floor(uv/stride).astype(int).T
        keep=(z>1)&(z<45)&(x>=0)&(y>=0)&(x<shape[1])&(y<shape[0])
        np.minimum.at(grid,(y[keep],x[keep]),z[keep])
        # Take the foremost surface near an edge. Unknown cells stay unknown.
        self.front=cv2.erode(grid,np.ones((3,3),'u1'))
        self.front[(~np.isfinite(self.front))|(self.front>45)]=0
        self.front=cv2.medianBlur(self.front,5)

    def reject(self,xyz,previous=False,radius=None):
        delta=xyz-np.asarray(self.view['center'],'f')
        dist=np.einsum('ij,ij->i',delta,delta)
        nearby=np.flatnonzero(dist<46**2)
        uv,z=project(self.view,xyz[nearby])
        x,y=np.floor(uv/self.stride).astype(int).T
        h,w=self.front.shape
        visible=(z>.08)&(x>=0)&(x<w)&(y>=0)&(y<h)
        depth=self.front[y.clip(0,h-1),x.clip(0,w-1)]
        # A positive depth gap is necessary even for large splats. Do not
        # reject unseen points behind the first surface or across an edge.
        gap=depth-z
        bad=visible & (depth>1.) & (gap>np.maximum(.32,depth*(.13 if previous else .23)))
        if previous:
            # A close, broad lobe may overlap most of the sensor even if its
            # centre projects just outside the measured cone.
            if radius is not None:
                footprint=radius[nearby]*3.6
                pad=footprint*self.view['fx']/self.stride/np.maximum(.1,z)
                touches=(z>.05)&(x>=-pad)&(x<w+pad)&(y>=-pad)&(y<h+pad)
                # A screen-space ellipse can be much larger than the FoV
                # when the optical centre lies inside its 3D support. Test
                # overlap with measured free rays, including off-image means.
                for lower,upper in [(0,3),(3,10),(10,32),(32,96),(96,256),(256,np.inf)]:
                    candidates=np.flatnonzero(touches&(pad>lower)&(pad<=upper)&(z<20.))
                    if not len(candidates):continue
                    size=int(min(upper,384)*.8)
                    mask=cv2.dilate(self.front,np.ones((size*2+1,)*2,'u1'))
                    limit=mask[y[candidates].clip(0,h-1),x[candidates].clip(0,w-1)]
                    bad[candidates]|=z[candidates]<np.minimum(14.,limit*.66)
            bad|=visible&(depth==0)&(z<5.)&(delta[nearby,1]>.35)
        # No surface can occupy the optical centre itself.
        bad|=dist[nearby]<.32**2
        return nearby[bad]


def ray_limits(work,views):
    result=[]
    for v in views:
        if v.get('kind')!='street':continue
        name=Path(v['name']).stem
        with np.load(work/'dec17/street/proposals'/(name+'.npz')) as data:
            result.append(RayLimits(v,data['xyz']))
    if not result:raise ValueError('No street observations')
    return result


def conflicts(xyz,limits,previous=False,radius=None):
    remove=np.zeros(len(xyz),dtype=bool)
    for d in limits:
        remove[d.reject(xyz,previous,radius)]=True
    return remove

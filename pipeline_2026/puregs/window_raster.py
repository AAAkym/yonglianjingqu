"""Native-resolution subwindows with the same camera as a complete render.

The perspective covariance bound in gsplat depends on sensor width and
height. Moving the principal point alone changes the footprints of broad
ellipsoids, especially through wide ground lenses. Project on the original
sensor, then translate the projected means to the requested pixel rectangle.
"""
import math
import torch
import gsplat
from field import effective


@torch.no_grad()
def candidates(field,mip,v,pose,window):
    """Conservative world-space bounds inside the production camera frustum."""
    x0,y0,w,h=window
    W,H,f=v['width'],v['height'],v['fx']
    if not (0<=x0<x0+w<=W and 0<=y0<y0+h<=H):
        raise ValueError('window outside calibrated image')
    u,b,z=(field['means']@pose[:3,:3].T+pose[:3,3]).unbind(1)
    largest=field['scales'].amax(1).exp()
    edge=5.5*largest+.04
    full=(z>.1)&(u.abs()<(.52*W/f)*z+edge)&(b.abs()<(.52*H/f)*z+edge)
    # Bound EWA support by the maximum norm of a row of the full-camera
    # Jacobian, including the 3-D mip smoothing and a 2-D subpixel AA halo.
    span=torch.sqrt(largest.square()+mip.square())
    mx=3.5*math.hypot(f,.65*W)*span+3*z
    my=3.5*math.hypot(f,.65*H)*span+3*z
    dx=u*f+(.5*W-x0)*z
    dy=b*f+(.5*H-y0)*z
    return torch.where(full&(dx>=-mx)&(dx<=w*z+mx)&(dy>=-my)&(dy<=h*z+my))[0]


def window_rgb(field,mip,v,pose,K,exposure,window,train_depth=False):
    x,y,w,h=window
    sigma,alpha=effective(field,mip)
    xyz=field['means']
    _,cid,gid,radii,uv,depth,conics,energy=gsplat.fully_fused_projection(
        xyz,None,field['quats'],sigma,pose[None],K[None],v['width'],v['height'],
        packed=True,near_plane=.12,far_plane=2400.,eps2d=.3,
        calc_compensations=True,opacities=alpha)
    local=uv-uv.new_tensor([x,y])
    with torch.no_grad():
        u,b=local.unbind(1)
        a,c=radii.unbind(1)
        sel=torch.where((u+a>0)&(u-a<w)&(b+c>0)&(b-c<h))[0]
    local=local[sel]
    gid=gid[sel]
    center=torch.linalg.inv(pose)[:3,3]
    sh=torch.cat((field['dc'][gid,None,:],field['sh'][gid]),1)
    color=(gsplat.spherical_harmonics(1,xyz[gid]-center,sh)+.5).clamp_min(0)
    if train_depth:color=torch.cat((color,depth[sel,None]),1)
    opacity=alpha[gid]*energy[sel]
    tw,th=math.ceil(w/16),math.ceil(h/16)
    _,tiles,flat=gsplat.isect_tiles(local,radii[sel],depth[sel],16,tw,th,packed=True,
                                   n_images=1,image_ids=cid[sel],gaussian_ids=gid)
    start=gsplat.isect_offset_encode(tiles,1,tw,th).reshape(1,th,tw)
    rgb,acc=gsplat.rasterize_to_pixels(local,conics[sel],color,opacity,w,h,16,start,flat,
                                       packed=True,absgrad=True)
    image=rgb[0,:,:,:3]+(1.-acc[0])*rgb.new_tensor([.715,.79,.85])
    if exposure is not None:image=image*exposure[:3].exp()+exposure[3:]
    meta=dict(gaussian_ids=gid,means2d=local)
    if train_depth:
        a=acc[0,:,:,0]
        return image,meta,rgb[0,:,:,3]/a.clamp_min(1.e-10),a
    return image,meta

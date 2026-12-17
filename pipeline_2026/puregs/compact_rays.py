"""Camera-normalized depth spread during 3DGS optimization.

At a pixel with accumulated opacity A and transmittance weights w, compute
E[z] E[1/z] - 1. This nonnegative dispersion vanishes on a single opaque
layer. Bound the penalty on occlusions and ignore unreliable sky pixels.
The released renderer and TSDF use ordinary gsplat RGB+ED.
"""
import torch
import gsplat
from field import effective


def dispersion(z,inverse,opacity):
    # inverse contains the accumulated (not normalized) reciprocal depth.
    raw=(z*inverse/opacity.clamp_min(.01)-1).clamp_min(0.)
    mass=((opacity.detach()-.85)/.12).clamp(0,1)
    bounded=.008*torch.log1p(raw/.008)
    return (bounded*mass).sum()/mass.sum().clamp_min(1.)


def compact_raster(p,mip,d,V,K,exp):
    means=p['means']
    scales,alpha=effective(p,mip)
    coeff=torch.cat([p['dc'][:,None,:],p['sh']],dim=1)
    origin=-V[:3,:3].T@V[:3,3]
    rgb=(.5+gsplat.spherical_harmonics(1,means-origin,coeff)).clamp_min(0.)
    metric=(means@V[2,:3]+V[2,3]).clamp_min(.12)
    features=torch.cat([rgb,metric.reciprocal()[:,None]],dim=1)
    out,acc,info=gsplat.rasterization(means=means,quats=p['quats'],scales=scales,
        opacities=alpha,colors=features,viewmats=V[None],Ks=K[None],width=d['width'],height=d['height'],
        packed=True,absgrad=True,rasterize_mode='antialiased',eps2d=.3,
        near_plane=.12,far_plane=2400.,render_mode='RGB+ED')
    color=out[0,:,:,:3]+(1-acc[0])*out.new_tensor([.715,.79,.85])
    color=color*exp[:3].exp()+exp[3:]
    z,opacity=out[0,:,:,4],acc[0,:,:,0]
    info['dispersion']=dispersion(z,out[0,:,:,3],opacity)
    return color,info,z,opacity

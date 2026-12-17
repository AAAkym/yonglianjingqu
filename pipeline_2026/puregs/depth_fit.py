"""Supervise camera-Z expectations at actual subpixel multiview observations."""
import hashlib
import numpy as np
import torch
from torch.nn import functional as F


class DepthTracks:
    def __init__(self,source,identity,device='cuda'):
        with source.open('rb') as f:self.digest=hashlib.file_digest(f,'sha256').hexdigest()
        with np.load(source) as file:
            if str(file['identity'])!=identity:raise ValueError('incompatible COLMAP cameras')
            data,bounds=file['data'],file['bounds']
        if (bounds[0]!=0 or bounds[-1]!=len(data) or np.any(np.diff(bounds)<0) or
                not np.isfinite(data).all() or np.any(data[:,2:4]<=0)):
            raise ValueError('invalid depth observations')
        self.data=torch.as_tensor(data,device=device)
        self.spans=list(zip(bounds[:-1],bounds[1:]))

    def observations(self,i,ed,alpha,validation=False,window=None):
        begin,end=self.spans[i]
        rows=self.data[begin:end]
        chosen=(rows[:,4]>.5)==validation
        h,w=ed.shape
        x=y=0
        if window is not None:
            x,y,ww,hh=window
            if (ww,hh)!=(w,h):raise ValueError('inconsistent depth window')
            chosen&=(rows[:,0]>=x+.5)&(rows[:,0]<=x+w-.5)&(rows[:,1]>=y+.5)&(rows[:,1]<=y+h-.5)
        rows=rows[chosen]
        z=rows[:,2]
        weights=rows[:,3]
        # COLMAP pixel centres are at (0.5,0.5), matching align_corners=False.
        grid=torch.stack((2*(rows[:,0]-x)/w-1,2*(rows[:,1]-y)/h-1),1)
        src=torch.stack((ed,alpha),0)[None]
        pred,opacity=F.grid_sample(src,grid[None,None],mode='bilinear',
                                  padding_mode='border',align_corners=False)[0,:,0].unbind(0)
        return z,pred,opacity,weights

    def loss(self,i,ed,alpha,window=None):
        z,pred,opacity,weights=self.observations(i,ed,alpha,window=window)
        # Normalise by distance. A bounded influence function prevents a
        # background landmark visible through a fence controlling its bars.
        delta=pred.clamp_min(.25)/z-1
        robust=(delta.square()+.0018**2).sqrt()-.0018
        depth=.032*torch.log1p(robust/.032)
        confidence=opacity.detach().clamp(.05,1.)
        values=.52*confidence*depth+.027*F.relu(.92-opacity).square()
        return torch.dot(values,weights)/weights.sum().clamp_min(1.)

    @torch.no_grad()
    def validation(self,i,ed,alpha,window=None):
        z,pred,opacity,_=self.observations(i,ed,alpha,True,window)
        return torch.stack((z,pred,opacity),1).cpu().numpy()


def summarize(tracks):
    arr=np.concatenate(tracks)
    if not len(arr):return dict(n=0)
    z,pred,opacity=arr.T
    err=abs(pred-z)
    score=lambda x:np.percentile(x,[50,90]).round(5).tolist()
    return dict(n=len(z),opacity_gte_082=round(float((opacity>=.82).mean()),5),
                absolute_error_m=score(err),relative_error=score(err/z))

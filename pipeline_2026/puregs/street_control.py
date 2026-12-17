"""Tie close street views to the same surveyed coordinate frame.

The image picks are pixel observations, not assumed sizes, depths, wall
coordinates, GPS or a completed 3-D pose. Each tie is triangulated from
independent COLMAP cameras before the phone photograph is considered.
"""
from pathlib import Path
import json
import numpy as np
from stereo import camera,project,rays

# Crop origin and display scale at which the point was picked. The original
# unresized 4032 x 2268 cameras are used for all projections.
DRONE={'0030':(1162,1152,779/720),'0028':(1036,1221,1104/720),'0027':(1247,1373,1.)}
# 0030, 0028, 0027, street image observations at quarter original size.
TIES={
 'gate_east_cap':[(260,448),(197,198),(274,193),{'p19':(630,183),'p06':(104,38)}],
 'gate_west_cap':[(124,497),(101,198),(164,191),{'p19':(491,186)}],
 'gate_keystone':[(195,545),(152,254),(218,261),{'p19':(563,273)}],
 'gate_east_plinth':[(288,663),(209,360),(273,387),{'p19':(640,442),'p06':(80,425)}],
 'gate_west_plinth':[(162,714),(111,359),(164,387),{'p19':(491,442)}],
 'guide_cartoon':[(326,626),(229,342),(290,357),{'p19':(699,407),'p06':(165,357)}],
 'gallery_base':[(59,775),(25,373),(62,395),{'p19':(355,443)}],
 'tofu_gable_ridge':[(363,205),(410,88),(504,105),{'p00':(985,4),'p19':(771,228),'p06':(334,199)}],
 'tofu_corner_tile':[(222,324),(308,138),(379,175),{'p00':(810,120),'p19':(662,306),'p06':(211,249)}],
 'tofu_yellow_sign':[(269,343),(334,161),(415,202),{'p00':(868,258),'p19':(690,334),'p06':(246,278)}],
 'tofu_umbrella':[(176,387),(300,159),(371,205),{'p00':(640,294)}],
 'tofu_table':[(194,408),(300,195),(369,251),{'p00':(624,493)}],
 'tofu_side_eave':[(415,499),(308,278),(392,285),{}],
 'tofu_side_sill':[(449,568),(341,343),None,{'p19':(845,434),'p06':(376,366)}],
 'tofu_class_badge':[(638,566),(437,377),None,{'p06':(561,330)}],
 'tofu_class_post':[(649,453),(462,302),(566,298),{'p06':(564,227)}],
 'tofu_next_gable':[(480,248),(477,128),(580,126),{'p06':(462,164)}],
}
def intersect(cams,uv):
    directions=np.vstack([rays(c,p[None])[0] for c,p in zip(cams,uv)])
    unit=directions/np.linalg.norm(directions,axis=1,keepdims=True)
    a=np.eye(3)[None]-unit[:,:,None]*unit[:,None,:]
    origins=np.stack([c[1] for c in cams])
    return np.linalg.solve(a.sum(0),np.einsum('ijk,ik->j',a,origins))


def controls(views,show=False):
    cameras={k:camera(next(v for v in views if v['name']=='air/'+k+'.jpg')) for k in DRONE}
    output={}
    for label,(*observations,phone) in TIES.items():
        uvs=[];cams=[]
        for k,obs in zip(DRONE,observations):
            if obs is None:continue
            u,v,scale=DRONE[k]
            uvs.append(np.array(obs)*scale+[u,v])
            cams.append(cameras[k])
        pt=intersect(cams,uvs)
        e=np.array([np.linalg.norm(project(c,pt[None])[0][0]-p) for c,p in zip(cams,uvs)])
        baseline=max(np.linalg.norm(a[1]-b[1]) for a in cams for b in cams)
        if show:print(label,pt.round(2),e.round(1))
        if np.max(e)>10. or baseline<15 or pt[1]<-1 or pt[1]>10:continue
        output[label]=dict(xyz=pt.tolist(),air_error_px=e.tolist(),observations={k:(np.array(v)*4).tolist() for k,v in phone.items()})
    return output

if __name__=='__main__':
    import argparse
    ap=argparse.ArgumentParser()
    ap.add_argument('work',type=Path)
    args=ap.parse_args()
    controls(json.loads((args.work/'epoch/views.json').read_text()),True)

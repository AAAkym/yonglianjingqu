"""Report independent stereo evidence beside the TSDF, never merge their counts."""
import argparse
import json
from pathlib import Path
import numpy as np
from ground_evidence import CONTROL
from publish import read,sha
from terrain import compact


def fit_patch(xyz,origin,bridge=False):
    """A plane needs independent near-centre observations spanning both axes."""
    if len(xyz)<12:return None
    xy=xyz[:,::2]-origin
    d=np.linalg.norm(xy,axis=1)
    for radius in ((1.25,1.85) if bridge else (1.5,2.5,3.75)):
        points=xyz[d<radius]
        if len(points)<12:continue
        offset=points[:,::2]-origin
        h=points[:,1]
        A=np.column_stack((offset,np.ones(len(h))))
        u=np.array([0.,0.,np.median(h)])
        for scale in (.5,.35,.23,.17,.11,.08):
            w=1./np.sqrt(1+((h-A@u)/scale)**2)
            u=np.linalg.lstsq(A*w[:,None],h*w,rcond=None)[0]
        good=np.abs(h-A@u)<.17
        if good.sum()<12 or good.mean()<.60:continue
        planar=offset[good]
        nearest=np.linalg.norm(planar,axis=1).min()
        if nearest>(.65 if bridge else 1.5) or np.linalg.norm(planar.mean(0))>.54*radius:continue
        axes=np.linalg.eigvalsh(np.cov(planar.T))
        if axes[0]<.045 or axes[1]<.112:continue
        rm=np.median(np.abs(h-A@u)[good])
        if rm>.10 or np.linalg.norm(u[:2])>.445:continue
        # Nearby windows overlap. Check unique ground footprints separately
        # instead of citing every correlated pixel as an independent sample.
        patches=np.unique(np.floor(planar/.55),axis=0)
        if len(patches)<6:continue
        return dict(radius_m=radius,inliers=int(good.sum()),footprints=len(patches),nearest_m=compact(nearest),
                    median_residual_m=compact(rm),height_m=compact(u[2]),gradient_xz=list(map(compact,u[:2])),
                    slope_deg=compact(np.degrees(np.arctan(np.linalg.norm(u[:2])))))
    return None


def inspect(work,images):
    spec=read(images/'observations.json')
    if spec['recipe']['site']!=sha(CONTROL) or sha(work/'views.json')!=spec['recipe']['views']:
        raise ValueError('stereo views do not match')
    views=read(work/'views.json')
    nodes=read(CONTROL)['nav_graph']['nodes']
    points={}
    for key,entry in spec['nodes'].items():
        n=nodes[key]
        if entry['verified_columns']<12:continue
        with np.load(images/(key+'.npz')) as measurements:
            if str(measurements['identity'])!=spec['identity']:raise ValueError(key+' identity')
            groups=measurements['groups']
            if groups.size!=np.unique(groups).size or groups.max()>=len(views) or groups.min()<0:
                raise ValueError(key+' camera reuse')
            if not (measurements['support'].sum(0)>=2).all():raise ValueError('not independent')
            xyz=measurements['xyz']
            if not np.allclose(measurements['origin'],n['three'][::2]):raise ValueError(key+' moved')
            fit=fit_patch(xyz,n['three'][::2],n['kind'].startswith('bridge'))
            if fit:points[key]=dict(**fit,groups=groups.tolist(),measures_sha256=sha(images/(key+'.npz')))
    return dict(views_sha256=spec['recipe']['views'],source_sha256=sha(images/'observations.json'),
                candidate_nodes=len(spec['nodes']),with_12_columns=sum(x['verified_columns']>=12 for x in spec['nodes'].values()),
                local_planes=len(points),measurements=points)


def compare(planes,site):
    result={}
    for key,row in planes.items():
        n=site['nav_graph']['nodes'][key]
        grade=n.get('grade_observation')
        if not grade:continue
        q=dict(tsdf_method=grade['method'],epoch=grade.get('epoch','main'),slope_deg=grade['slope_deg'])
        # A single longitudinal derivative and a two-dimensional local
        # gradient measure different quantities. Never subtract the two.
        if 'gradient_xz' in grade:
            q['slope_difference_deg']=compact(abs(row['slope_deg']-grade['slope_deg']))
            q['height_difference_m']=compact(abs(row['height_m']-grade['height']))
        result[key]=q
    def stats(key):
        a=[v[key] for v in result.values() if key in v]
        return {'count':len(a),'p50':compact(np.median(a)) if a else None,'p90':compact(np.percentile(a,90)) if a else None}
    return dict(shared=len(result),height_difference_m=stats('height_difference_m'),
                slope_difference_deg=stats('slope_difference_deg'),points=result)


def audit(root,data,output):
    site=read(data/'site.json')
    results={}
    for epoch,work,folder in [('video',root/'joint',root/'mvs-flight'),
                              ('dec17',root/'dec17/epoch',root/'dec17/mvs-ground')]:
        report=inspect(work,folder)
        report['comparison']=compare(report['measurements'],site)
        results[epoch]=report
        print(epoch,report['with_12_columns'],'candidate neighbourhoods',report['local_planes'],'supported planes',
              report['comparison']['height_difference_m'],report['comparison']['slope_difference_deg'])
    d=dict(method='Native ZNCC metric height sweep. Disjoint four-camera groups. Validation only.',
           field_sha256=site['survey']['field_sha256'],site_sha256=sha(data/'site.json'),sources=results)
    output.write_text(json.dumps(d,indent=2,ensure_ascii=False,allow_nan=False)+'\n')


if __name__=='__main__':
    p=argparse.ArgumentParser()
    for key in ('root','data','output'):p.add_argument(key,type=Path)
    audit(**vars(p.parse_args()))

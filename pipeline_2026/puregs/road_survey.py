"""Transfer measured grades between registered epochs without filling the collision mesh.

Each terrain sample, local plane, longitudinal transect and crown estimate
comes from an identified RGB+ED volume. A transect belongs to one connected
road segment, never to the nearest unrelated patch across the water. A ramp
on approach to a junction is reported separately from the grade at its centre.
"""
from collections import defaultdict
from pathlib import Path
import json
import math
import numpy as np
from scipy.stats import theilslopes
from surface import digest
from terrain import Grid,Terrain,compact


def registered_epoch(work,registration):
    """Refuse mixed captures or a coarse GPS-only fit, even in an offline build."""
    trained=work/'trained'
    model=json.loads((trained/'field.json').read_text())
    reg=json.loads(registration.read_text())
    views=json.loads((work/'views.json').read_text())
    if (len(views)<1200 or model['steps']!=30000 or not 4_000_000<=model['gaussians']<=8_000_000 or
        reg['accepted']!=len(views) or reg['validation_inliers']<100 or
        reg['validation_inlier_m']['p50']>.6 or reg['validation_inlier_m']['p90']>.85 or
        not all(v['epoch']=='dec17' for v in views) or model['views']!=views):
        raise ValueError('unsupported supplementary survey or mismatched cameras')
    sha=digest(trained/'park.npz')
    meta=dict(field_sha256=sha,camera_sha256=digest(work/'views.json'),
              registration_sha256=digest(registration),cameras=len(views),steps=model['steps'],
              gaussians=model['gaussians'],registration_validation=dict(
                  candidates=reg['validation_candidates'],inliers=reg['validation_inliers'],
                  inlier_error_m=reg['validation_inlier_m'],candidate_error_m=reg['validation_all_m']),
              volume_sha256={},grid_sha256={})
    grids={}
    for tag in ('park','bridges'):
        vol=json.loads((work/(tag+'.json')).read_text())
        gridfile=work/(tag+'-height.npz')
        if not (vol['field_sha256']==sha and vol['gaussians']==model['gaussians'] and
                vol['step']==30000 and vol['source']=='gsplat RGB+ED' and
                vol['pixel_depth']=='camera_z_m' and vol['min_views']>=3 and vol['alpha_min']>=.82 and
                [r['name'] for r in vol['views']]==[v['name'] for v in views]):
            raise ValueError('supplementary TSDF source mismatch')
        grids[tag]=Grid(gridfile)
        if not math.isclose(float(vol['voxel_m']),grids[tag].voxel,rel_tol=1.e-5):
            raise ValueError('wrong survey resolution')
        meta['volume_sha256'][tag]=vol['sha256_raw']
        meta['grid_sha256'][tag]=digest(gridfile)
    return Terrain(grids['park'],grids['bridges']),meta


def profile_fit(distances,values,bridge=False,approach=False):
    """Fit one sustained grade. Discontinuities and obscured points stay missing."""
    s=np.asarray(distances,dtype=float)
    y=np.asarray(values,dtype=float)
    ids=np.flatnonzero(np.isfinite(y))
    if len(ids)<5:return None
    near=.65 if bridge else 1.9
    # A crossing must be observed at the requested end. Never substitute
    # nearby pavement, the other bank, the rail or a parallel bridge.
    if s[ids[0]]>near and (bridge or not approach):return None
    if s[ids[0]]>6.:return None
    # Compare only adjacent stations of the same connected, visible section.
    split=np.flatnonzero(np.diff(s[ids])>1.25)
    if len(split):ids=ids[:split[0]+1]
    ids=ids[s[ids]<=s[ids[0]]+5.]
    if len(ids)<5 or s[ids[-1]]-s[ids[0]]<2.75:return None
    d=s[ids];h=y[ids]
    slope,intercept,lo,hi=theilslopes(h,d,alpha=.9,method='joint')
    residual=abs(h-intercept-slope*d)
    if (np.median(residual)>.11 or np.percentile(residual,85)>.21 or
        np.any(abs(np.diff(h))>.42) or abs(slope)>.44 or hi-lo>.38):return None
    return dict(method='TSDF approach' if d[0]>near else 'TSDF longitudinal',
                slope_deg=compact(np.degrees(np.arctan(abs(slope)))),
                signed_grade_pct=compact(100*slope),offset_m=compact(d[0]),
                length_m=compact(d[-1]-d[0]),samples=len(ids),
                spread_m=compact(np.median(residual)),
                stations_m=[compact(r) for r in d],heights_m=[compact(v) for v in h])


def transect(source,p,q,bridge=False,approach=False):
    start,end=np.asarray(p)[::2],np.asarray(q)[::2]
    length=np.linalg.norm(end-start)
    if length<3:return None
    direction=(end-start)/length
    maxdist=min(11 if approach and not bridge else 6,length*.80)
    s=np.arange(0,maxdist+.001,.6)
    heights=[]
    for d in s:
        x,z=start+d*direction
        sample=None
        if bridge and source.close is not None:sample=source.close.measure(x,z,.52,True)
        if not sample:sample=source.general.measure(x,z,.72 if bridge else .88,bridge)
        heights.append(sample['height'] if sample and sample['spread_m']<=.21 else np.nan)
    fit=profile_fit(s,heights,bridge,approach)
    if not fit or fit['offset_m']>length*.35:return None
    x,z=start+direction*fit['offset_m']
    return dict(fit,origin_xz_m=[compact(x),compact(z)])


def recount(site):
    n=list(site['nav_graph']['nodes'].values())
    e=site['nav_graph']['edges']
    def local(q):return bool(q.get('grade_observation'))
    def shade(q):return q.get('canopy_ratio') is not None
    def approach(q):return bool(q.get('approach_grade'))
    site['survey'].update(measured_nodes=sum(bool(q['observation']) for q in n),
           canopy_nodes=sum(map(shade,n)),slope_nodes=sum(map(local,n)),
           slope_and_canopy_nodes=sum(local(q) and shade(q) for q in n),
           approach_only_nodes=sum(approach(q) and not local(q) for q in n),
           local_or_approach_and_canopy=sum((local(q) or approach(q)) and shade(q) for q in n),
           slope_edges=sum('slope_deg' in q['observation'] for q in e),
           canopy_edges=sum(q['observation']['canopy_ratio'] is not None for q in e))


def fine_grid(work,field):
    from node_detail import CONTROL
    meta=json.loads((work/'nodes-height.json').read_text())
    grid=work/'nodes-height.npz'
    if not (field==meta['field_sha256'] and meta['site_sha256']==digest(CONTROL) and
            meta['source']=='gsplat RGB+ED' and meta['cameras']>=1200 and
            meta['min_views']>=3 and 0<meta['voxel_m']<=.12 and meta['grid_sha256']==digest(grid)):
        raise ValueError('incompatible high resolution road TSDF')
    result=Grid(grid)
    if not math.isclose(result.voxel,meta['voxel_m'],rel_tol=1.e-5):
        raise ValueError('inconsistent high resolution grid')
    return result,meta


def refine_node_grades(site,work,epoch='main'):
    """Use the finer TSDF only where a local slope is missing.

    This extra near-ground volume is vertically limited. It must never be
    queried for tree coverage or replace the floor used by collision tests.
    """
    survey=site['survey']
    record=survey if epoch=='main' else survey['additional_epoch']
    grid,meta=fine_grid(work,record['field_sha256'])
    added=[]
    for name,n in site['nav_graph']['nodes'].items():
        if n['kind']=='indoor' or n.get('grade_observation'):continue
        x,_,z=n['three']
        crossing=n['kind'].startswith('bridge')
        prior=n.get('observation') if epoch=='main' else n.get('supplementary_height')
        fit=grid.plane(x,z,crossing,prior['height'] if prior else None)
        if not fit:continue
        if not crossing and not -.64<fit['height']<2.25:continue
        n['grade_observation']=dict(fit,grid='nodes',epoch=epoch)
        n['slope_deg']=fit['slope_deg']
        n.pop('approach_grade',None)
        added.append(name)
    survey.setdefault('local_volumes',{})[epoch]=dict(meta,added_grades=added)
    recount(site)
    return Terrain(grid,None)


def enrich(site,primary,supplement=None,extra_site=None,source_meta=None,details=None):
    """Prefer the primary field and use registered auxiliary surfaces only in gaps."""
    graph=site['nav_graph']
    nodes=graph['nodes']
    neighbors=defaultdict(set)
    for e in graph['edges']:
        a,b=e['from'],e['to']
        neighbors[a].add((b,e.get('bridge_id')))
        neighbors[b].add((a,e.get('bridge_id')))
    sources=[('main',primary)]
    if supplement:
        if source_meta['field_sha256']==site['survey']['field_sha256']:raise ValueError('duplicate field')
        sources.append(('dec17',supplement))
        site['survey']['additional_epoch']=source_meta
        other=extra_site['nav_graph']
        if nodes.keys()!=other['nodes'].keys():raise ValueError('incompatible nodes')
        oe={(e['from'],e['to']):e for e in other['edges']}
        for e in graph['edges']:
            x=e['observation'];y=oe[(e['from'],e['to'])]['observation']
            if x.get('slope_deg') is None and y.get('slope_deg') is not None:
                # Replace the entire longitudinal observation at once. Never
                # splice heights from two different flights into a single slope.
                saved={k:x.get(k) for k in ('canopy_ratio','shade_support')}
                e['observation']=x=dict(y,grade_epoch='dec17',**saved)
                e['slope_deg']=x['slope_deg']
            if x.get('canopy_ratio') is None and y.get('canopy_ratio') is not None:
                x.update(canopy_ratio=y['canopy_ratio'],shade_support=y['shade_support'],shade_epoch='dec17')
                e['shade_ratio']=x['canopy_ratio']
        for key,n in nodes.items():
            if n['kind']=='indoor':continue
            r=other['nodes'][key]
            if np.linalg.norm(np.asarray(r['three'])[::2]-np.asarray(n['three'])[::2])>.01:
                raise ValueError('incompatible survey control')
            if not n.get('grade_observation') and r.get('grade_observation'):
                n['grade_observation']=dict(r['grade_observation'],epoch='dec17')
                n['slope_deg']=r['slope_deg']
            if not n.get('observation') and r.get('observation'):
                # Keep the collision altitude in the primary frame. Only the
                # measured attributes used by the planner are enriched here.
                n['supplementary_height']=dict(r['observation'],epoch='dec17')
            if not n.get('canopy_observation') and r.get('canopy_observation'):
                n['canopy_observation']=dict(r['canopy_observation'],epoch='dec17')
                n['shade']=n['canopy_ratio']=r['canopy_ratio']
    if details:
        for epoch,work in details:
            src=refine_node_grades(site,work,epoch)
            sources.append((epoch+'_nodes',src))
    for key,n in nodes.items():
        if n['kind']=='indoor' or n.get('grade_observation'):continue
        candidates=[]
        for end,span in sorted(neighbors[key],key=lambda x:x[0]):
            other=nodes[end]
            if other['kind']=='indoor':continue
            bridge=n['kind'].startswith('bridge')
            if bridge and (not span or not key.startswith(span+'_')):continue
            for source,reader in sources:
                fit=transect(reader,n['three'],other['three'],bool(span),True)
                if not fit:continue
                candidates.append(dict(fit,epoch=source,toward=end))
        if candidates:
            best=min(candidates,key=lambda c:(c['method']=='TSDF approach',c['offset_m'],
                    -c['length_m'],c['spread_m'],c['epoch']!='main',c['toward']))
            if best['method']=='TSDF approach':n['approach_grade']=best
            else:
                n['grade_observation']=best
                n['slope_deg']=best['slope_deg']
    recount(site)
    site['survey']['supplementary_heights']=sum('supplementary_height' in n for n in nodes.values())
    site['survey']['grade_method']='Local tangent or observed contiguous longitudinal profile. Offset approaches are counted separately.'
    return site

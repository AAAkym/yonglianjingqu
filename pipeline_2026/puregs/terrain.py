"""Measure route sections from the TSDF. Preserve missing samples and map priors."""
import argparse
import gzip
import json
import math
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter1d, uniform_filter
from scipy.stats import theilslopes

from surface import HERE, UNKNOWN, digest


def compact(v):
    return None if not np.isfinite(v) else round(float(v),3)


class Grid:
    def __init__(self,path):
        with np.load(path) as g:
            self.voxel=float(g['voxel'])
            self.low=g['low']
            self.y=g['terrain']
            self.top=g['top']
            self.conf=g['views']
            self.canopy=g['canopy']
        # The numerator is tree crowns. The denominator is observed columns.
        # Roofs with no elevated green return are not counted as vegetation.
        self.valid=np.isfinite(self.top)
        self.trees=np.isfinite(self.canopy)
        self.dim=np.array(self.y.shape[::-1])

    def patch(self, x, z, radius):
        ij=np.array([x,z])/self.voxel-self.low-.5
        n=radius/self.voxel
        i,j=np.maximum(np.floor(ij-n).astype(int),0)
        u,v=np.minimum(np.ceil(ij+n).astype(int)+1,self.dim)
        if i>=u or j>=v:return None
        yy,xx=np.ogrid[j:v,i:u]
        inside=(xx-ij[0])**2+(yy-ij[1])**2<=n*n
        return np.s_[j:v,i:u],inside

    def measure(self,x,z,radius,bridge=False):
        patch=self.patch(x,z,radius)
        if patch is None:return None
        index,area=patch
        ground=self.y[index]
        valid=area & np.isfinite(ground) & (self.conf[index]>=3)
        if not bridge:valid&=(ground<2.25)
        cells=int(valid.sum())
        if cells<max(4,area.sum()*.07):return None
        heights=ground[valid]
        # Robust location of the dominant layer. A small, stable lower stratum
        # can be a walkway partly hidden under a tree or a deck below a rail.
        q=np.percentile(heights,42 if bridge else 43)
        dev=np.median(abs(heights-q))
        keep=abs(heights-q)<=min(.8,max(.14,dev*2.8))
        if keep.sum()<4 or dev>(.67 if bridge else .47):return None
        return dict(height=compact(np.median(heights[keep])),samples=int(keep.sum()),
                    radius_m=radius,spread_m=compact(dev),fraction=compact(keep.sum()/area.sum()),
                    views=int(np.median(self.conf[index][valid][keep])))

    def shade(self,x,z,radius=2.5):
        patch=self.patch(x,z,radius)
        if patch is None:return None
        idx,area=patch
        observed=area&self.valid[idx]
        if observed.sum()<max(6,.2*area.sum()):return None
        return compact(np.count_nonzero(observed&self.trees[idx])/observed.sum())

    def crown_observation(self,x,z):
        # A tree can cover several neighbouring DEM columns. Quantify the
        # visible plan area, including a support fraction and a sample radius.
        for radius in (2.5,3.5,5.):
            patch=self.patch(x,z,radius)
            if patch is None:continue
            idx,area=patch
            seen=area & self.valid[idx]
            count=int(seen.sum())
            if count<max(12,.2*area.sum()):continue
            trees=seen & self.trees[idx]
            return dict(radius_m=radius,cells=count,observed_fraction=compact(count/area.sum()),
                        fraction=compact(trees.sum()/count),
                        canopy_top_m=compact(np.median(self.canopy[idx][trees])) if trees.any() else None)
        return None

    def plane(self,x,z,bridge=False,center=None):
        """Local tangent plane from independent TSDF columns, never synthetic fill."""
        # At a bridge the river bank must never stand in for a missing deck.
        radii=(1.15,1.9) if bridge else (1.75,2.7,4.,5.)
        for radius in radii:
            patch=self.patch(x,z,radius)
            if patch is None:continue
            idx,area=patch
            heights=self.y[idx]
            keep=area & np.isfinite(heights) & (self.conf[idx]>=3)
            if not bridge:keep&=heights<2.25
            if center is not None:keep &= abs(heights-center)<.8
            if keep.sum()<12:continue
            rows,cols=np.nonzero(keep)
            dx=(self.low[0]+idx[1].start+cols+.5)*self.voxel-x
            dz=(self.low[1]+idx[0].start+rows+.5)*self.voxel-z
            distance=np.hypot(dx,dz)
            if distance.min()>(.65 if bridge else 1.9):continue
            weights=np.sqrt(np.minimum(24,self.conf[idx][keep].astype(float)))/(1+(distance/(.62*radius))**2)
            y=heights[keep].astype(float)
            design=np.column_stack([dx,dz,np.ones(len(y))])
            coeff=np.array([0.,0.,np.median(y) if center is None else center])
            for scale in (.40,.25,.18,.13,.11):
                residual=y-design@coeff
                robust=np.sqrt(weights/(1.+(residual/scale)**2))
                coeff=np.linalg.lstsq(design*robust[:,None],y*robust,rcond=None)[0]
            good=abs(design@coeff-y)<.235
            if good.sum()<12 or good.mean()<.5:continue
            near=distance[good].min()
            if near>(.65 if bridge else 1.9):continue
            points=design[good,:2]
            axes=np.linalg.eigvalsh(np.cov(points.T))
            if axes[0]<.045 or axes[1]<.112:continue
            # Avoid an extrapolation across a wall or a missing river span.
            if np.linalg.norm(np.average(points,axis=0,weights=weights[good]))>.55*radius:continue
            residual=design[good]@coeff-y[good]
            mad=np.median(abs(residual))
            grade=np.degrees(np.arctan(np.linalg.norm(coeff[:2])))
            if mad>.135 or grade>24.:continue
            if center is not None and abs(coeff[2]-center)>.38:continue
            return dict(height=compact(coeff[2]),slope_deg=compact(grade),
                        gradient_xz=[compact(v) for v in coeff[:2]],samples=int(good.sum()),
                        views=int(np.median(self.conf[idx][keep][good])),radius_m=radius,
                        spread_m=compact(mad),nearest_m=compact(near),
                        fraction=compact(good.sum()/area.sum()),method='TSDF local plane')
        return None

    def publish(self,directory,name):
        file=directory/(name+'.dem.gz')
        # Row major Z,X. Three signed little-endian cm layers then uint8 view
        # counts. Keep no-data explicitly distinct from height zero.
        with file.open('wb') as raw,gzip.GzipFile(filename='',mode='wb',fileobj=raw,mtime=0,compresslevel=5) as f:
            for a in (self.y,self.top,self.canopy):
                f.write(np.where(np.isfinite(a),np.rint(a*100),UNKNOWN).astype('<i2').tobytes())
            f.write(self.conf.tobytes())
        return dict(url=file.name,shape_zx=list(self.top.shape),voxel_m=self.voxel,origin_voxel_xz=self.low.tolist(),
                    layers=['ground_cm','surface_cm','canopy_top_cm','views'],nodata=UNKNOWN,sha256=digest(file))


def measure_section(start,end,sample,shade,spacing=1.):
    x0,_,z0=start
    x1,_,z1=end
    length=math.hypot(x1-x0,z1-z0)
    t=np.linspace(0,1,max(2,math.ceil(length/spacing)+1))
    xx=x0+(x1-x0)*t
    zz=z0+(z1-z0)*t
    obs=[sample(x,z) for x,z in zip(xx,zz)]
    data=[o['height'] if o else np.nan for o in obs]
    shadow=np.array([shade(x,z) for x,z in zip(xx,zz)],dtype='f')
    valid=np.isfinite(data)
    cover=np.isfinite(shadow)
    result=dict(length_m=compact(length),spacing_m=compact(length/(len(t)-1)),
                ground_support=compact(valid.mean()),shade_support=compact(cover.mean()),
                heights_m=[compact(v) for v in data],
                canopy_ratio=compact(np.nanmean(shadow)) if cover.mean()>=.35 else None)
    if valid.sum()>=3 and valid.mean()>=.45 and length>1.5:
        # Report a robust longitudinal grade in degrees. Discontinuities
        # across gaps longer than 3 m do not count as an observed slope.
        s=length*t[valid]
        y=np.asarray(data)[valid]
        dy=[]
        for i,x in enumerate(s):
            j=np.searchsorted(s,x+min(4.,.72*length))
            if j>=len(s) or np.any(np.diff(s[i:j+1])>3.1):continue
            dy.append(abs(theilslopes(y[i:j+1],s[i:j+1])[0]))
        if dy:
            result['slope_deg']=compact(np.degrees(np.arctan(np.median(dy))))
            result['p90_slope_deg']=compact(np.degrees(np.arctan(np.percentile(dy,90))))
    return result


class Terrain:
    def __init__(self,general,close=None):
        self.general=general
        self.close=close

    def sample(self,x,z,bridge=False):
        if self.close and bridge:
            for radius in (.46,.95,1.38):
                value=self.close.measure(x,z,radius,True)
                if value:return dict(grid='bridges',**value)
        for radius in ((.8,1.25) if bridge else (.8,1.55,2.6)):
            value=self.general.measure(x,z,radius,bridge)
            if value:return dict(grid='park',**value)
        return None

    def calibrate(self,site):
        graph=site['nav_graph']
        nodes,edges=graph['nodes'],graph['edges']
        bridges={b['id']:b for b in site['bridges']}
        for n in nodes.values():
            x,y,z=n['three']
            indoor=n['kind']=='indoor'
            bridge=n['kind'].startswith('bridge')
            m=None if indoor else self.sample(x,z,bridge)
            plane=None
            if not indoor:
                for grid,name in ((self.close,'bridges'),(self.general,'park')):
                    if grid is None or (name=='bridges' and not bridge):continue
                    fit=grid.plane(x,z,bridge,m['height'] if m else None)
                    if fit:
                        plane=dict(grid=name,**fit)
                        if not m:m=plane
                        break
            crown=None if indoor else self.general.crown_observation(x,z)
            shade=crown['fraction'] if crown else None
            n['prior']={'h':n['h'],'shade':n['shade']}
            n['observation']=m
            n['grade_observation']=plane
            n['slope_deg']=plane['slope_deg'] if plane else None
            n['canopy_observation']=crown
            n['canopy_ratio']=shade
            if m:
                n['three'][1]=n['bl'][2]=n['h']=m['height']
            if shade is not None:n['shade']=shade
        for b in bridges.values():
            profile=measure_section(b['p1_three'],b['p2_three'],lambda x,z:self.sample(x,z,True),self.general.shade,.55)
            heights=np.array(profile['heights_m'],dtype='f')
            d=np.linspace(0,1,len(heights))
            parts=[heights[d<.16],heights[(d>.4)&(d<.6)],heights[d>.84]]
            profile['rise_m']=None
            if all(np.isfinite(p).mean()>=.5 for p in parts) and profile['ground_support']>=.65:
                a,crown,z=map(np.nanmedian,parts)
                profile['rise_m']=compact(crown-(a+z)*.5)
                if profile.get('p90_slope_deg') is not None:
                    b['prior_max_slope_deg']=b['max_slope_deg']
                    b['max_slope_deg']=profile['p90_slope_deg']
            b['observations']=profile
        cache={}
        for e in edges:
            a,b=nodes[e['from']],nodes[e['to']]
            key=tuple(sorted((a['id'],b['id'])))
            e['prior']={k:e[k] for k in ('slope_deg','shade_ratio','length_m')}
            if key in cache:
                sec=dict(cache[key])
                sec['heights_m']=sec['heights_m'][::-1]
            elif 'indoor' in (a['kind'],b['kind']):
                sec=dict(ground_support=0,shade_support=0,heights_m=[],canopy_ratio=None)
            else:
                sec=measure_section(a['three'],b['three'],lambda x,z:self.sample(x,z,bool(e.get('bridge_id'))),self.general.shade)
                cache[key]=sec
            e['observation']=sec
            if 'slope_deg' in sec:e['slope_deg']=sec['slope_deg']
            if sec['canopy_ratio'] is not None:e['shade_ratio']=sec['canopy_ratio']
            if a['observation'] and b['observation']:
                e['length_m']=max(.01,compact(math.dist(a['three'],b['three'])))
        site['survey']=dict(type='gsplat RGB+ED → TSDF',ground_survey=False,
            source_note='航拍三维重建估计。缺测路段沿用导览图估值，林冠投影不代表实时日照或避雨能力。',
            nodes=len(nodes),measured_nodes=sum(bool(n['observation']) for n in nodes.values()),
            canopy_nodes=sum(n['canopy_ratio'] is not None for n in nodes.values()),
            slope_nodes=sum(n['slope_deg'] is not None for n in nodes.values()),
            slope_and_canopy_nodes=sum(n['slope_deg'] is not None and n['canopy_ratio'] is not None for n in nodes.values()),
            edges=len(edges),slope_edges=sum('slope_deg'in e['observation'] for e in edges),
            canopy_edges=sum(e['observation']['canopy_ratio'] is not None for e in edges))
        return site


def generate(work,out,profiles=False,survey_work=None,registration=None,node_detail=False):
    meta=json.loads((out/'surface.json').read_text())
    if meta['test'] and 'public' in out.resolve().parts:raise ValueError('cannot publish diagnostic data')
    grids={key:Grid(work/(key+'-height.npz')) for key in meta['volumes']}
    c=json.loads((HERE/'control/site.json').read_text())
    terrain=Terrain(grids['park'],grids.get('bridges'))
    site=terrain.calibrate(c)
    site['survey']['grids']={key:g.publish(out,key) for key,g in grids.items()}
    site['survey']['surface_sha256']=meta['glb_sha256']
    site['survey']['field_sha256']=meta.get('field_sha256')
    site['survey']['test']=meta['test']
    details=[]
    if node_detail:
        if meta['test']:raise ValueError('cannot attach fine TSDF to a test field')
        details=[('main',work)]
        if survey_work is not None:details.append(('dec17',survey_work))
    if survey_work is not None or registration is not None:
        from road_survey import registered_epoch,enrich
        if survey_work is None or registration is None:raise ValueError('need both 4K survey and registration')
        if meta['test']:raise ValueError('do not combine tests with a real survey')
        other,record=registered_epoch(survey_work,registration)
        second=other.calibrate(json.loads((HERE/'control/site.json').read_text()))
        enrich(site,terrain,other,second,record,details)
    elif profiles or node_detail:
        from road_survey import enrich
        enrich(site,terrain,details=details)
    (out/'site.json').write_text(json.dumps(site,ensure_ascii=False,separators=(',',':'),allow_nan=False))
    print(json.dumps({k:v for k,v in site['survey'].items() if k!='grids'},ensure_ascii=False,indent=2))


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('work',type=Path)
    ap.add_argument('out',type=Path)
    ap.add_argument('--profiles',action='store_true')
    ap.add_argument('--node-detail',action='store_true',help='use audited local 10 cm TSDF measurements')
    ap.add_argument('--survey-work',type=Path)
    ap.add_argument('--registration',type=Path)
    a=ap.parse_args()
    generate(a.work,a.out,a.profiles,a.survey_work,a.registration,a.node_detail)

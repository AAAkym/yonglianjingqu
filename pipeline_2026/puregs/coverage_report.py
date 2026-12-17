"""Build a portable audit of observed road grades and crown cover in park metres."""
import argparse
from collections import defaultdict
import csv
import json
from math import isfinite
from pathlib import Path

TARGET=104
STRATA=('bridge_head','bridge_crown','door','gate','indoor_entry','junction')
METHODS={'TSDF local plane':'局部坡面','TSDF longitudinal':'相邻路段纵坡','TSDF approach':'接近段纵坡'}


def metric(record,key,lo,hi):
    value=record.get(key)
    if value is not None and (isinstance(value,bool) or not isfinite(value) or not lo<=value<=hi):
        raise ValueError(key)
    return value


def inventory(site):
    graph=site['nav_graph']
    nodes=graph['nodes']
    pois=defaultdict(list)
    for p in site['pois']:
        if p.get('nearest_nav_node') in nodes:
            pois[p['nearest_nav_node']].append(p['name'])
    rows=[]
    for key,n in nodes.items():
        if n['kind']=='indoor':continue
        slope=metric(n,'slope_deg',0,90)
        canopy=metric(n,'canopy_ratio',0,1)
        grade=n.get('grade_observation') or {}
        crown=n.get('canopy_observation') or {}
        if (bool(grade)!=(slope is not None) or bool(crown)!=(canopy is not None)
            or grade.get('slope_deg')!=slope or grade.get('method')=='TSDF approach'):
            raise ValueError('inconsistent measurement at '+key)
        missing=[text for text,value in [('坡度',slope),('林冠',canopy)] if value is None]
        rank=0 if not missing else 1 if n['kind'] in STRATA else 2 if pois[key] else 3
        x,_,z=n['three']
        a=n.get('approach_grade') or {}
        rows.append(dict(id=key,name=n['label'],x=x,z=z,pois=pois[key],slope=slope,canopy=canopy,
                         rank=rank,missing=missing,source=grade.get('epoch','main') if grade else None,
                         crownSource=crown.get('epoch','main') if crown else None,
                         method=METHODS.get(grade.get('method'),grade.get('method')),
                         samples=grade.get('samples'),approach=a.get('slope_deg'),
                         primaryHeight=(n.get('observation') or {}).get('height'),
                         moreHeight=(n.get('supplementary_height') or {}).get('height')))
    ids={r['id'] for r in rows}
    links={(min(e['from'],e['to']),max(e['from'],e['to']),bool(e.get('bridge_id')))
           for e in graph['edges'] if e['from'] in ids and e['to'] in ids}
    complete=sum(not r['rank'] for r in rows)
    summary=site['survey']
    if (complete!=summary['slope_and_canopy_nodes'] or
        sum(r['slope'] is not None for r in rows)!=summary['slope_nodes'] or
        sum(r['canopy'] is not None for r in rows)!=summary['canopy_nodes']):
        raise ValueError('published totals differ from the source observations')
    rows.sort(key=lambda r:(r['rank'] or 4,r['z'],r['x'],r['id']))
    return dict(rows=rows,links=sorted(links),target=TARGET,complete=complete,
                field=summary['field_sha256'],indoor=len(nodes)-len(rows),pois=len(site['pois']),
                extra=summary.get('additional_epoch',{}).get('field_sha256'))


def safe(value):
    if isinstance(value,str) and value.lstrip().startswith(('=','+','-','@')):return "'"+value
    return value


def write(site,dest):
    data=inventory(site)
    dest.mkdir(parents=True,exist_ok=True)
    with (dest/'缺测点位.csv').open('w',encoding='utf-8-sig',newline='') as file:
        out=csv.writer(file,lineterminator='\n')
        out.writerow(('建议顺序','节点编号','位置','园区 X（米）','园区 Z（米）','缺测项','已测坡度（度）',
                      '已测林冠（%）','临近景点','建议采集范围'))
        for r in data['rows']:
            if not r['rank']:continue
            note=[]
            if r['slope'] is None:note.append('沿实际步道往返拍摄，覆盖节点前后路面及两侧边界')
            if r['canopy'] is None:note.append('同一点位补充树冠及开阔天空的多角度影像')
            out.writerow(map(safe,(r['rank'],r['id'],r['name'],r['x'],r['z'],'、'.join(r['missing']),
                r['slope'],round(100*r['canopy'],1) if r['canopy'] is not None else None,
                '、'.join(r['pois']),'。'.join(note))))
    template=Path(__file__).with_name('coverage_report.html').read_text()
    payload=json.dumps(data,allow_nan=False,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    (dest/'index.html').write_text(template.replace('%%DATA%%',payload))
    print(json.dumps(dict(outdoor=len(data['rows']),complete=data['complete'],
        missing=len(data['rows'])-data['complete'],to_target=max(0,TARGET-data['complete']))))


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('site',type=Path)
    p.add_argument('output',type=Path)
    a=p.parse_args()
    write(json.loads(a.site.read_text()),a.output)

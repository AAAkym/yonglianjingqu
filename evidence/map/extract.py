"""Reproduce the map evidence from the supplied PDF. See README.md for units."""
from pathlib import Path
import csv
import hashlib
import json
import math
import subprocess
import sys
import pymupdf as fitz

OUT = Path(__file__).resolve().parent
SHA = '17b58153c3c0e8ff842fcee96f16a9c974911f40aa91d88b00df131d5bef980c'

# Names transcribed in order from the printed legend. Each sequence number is a
# manually matched vector draw operation on page 1, not an identifier in the park.
GROUPS = [
    ('A', '游乐区', 'f79332',
     '海盗船|鬼城|碰碰车|摩天轮|激战鲨鱼岛|飓风飞椅|霹雳转盘|丛林飞鼠|花果山漂流|欢乐跑马|梦幻蘑菇|太空漫步|自控飞机|儿童游船|旋转木马|欢乐喷球车|欢乐战城|迷你穿梭|迪斯科转盘',
     [5995,5991,5997,5999,6001,6003,6005,6024,6022,6556,6014,6016,6018,6007,5993,6543,6010,6012,6020]),
    ('W', '水上乐园', '2e3092',
     '售票处|更衣楼|水上无动力设施|永联文体馆|螺旋漂流|舞台|海浪池|儿童水寨|大喇叭|商业区|滑梯|模拟冲浪|漂流河|总台',
     [6334,6337,6276,6340,6285,6291,7490,6143,6491,6497,7501,6532,6538,6470]),
    ('P', '肥米粒/萌宠乐园', '514264',
     '兔豚鼠|海狸鼠|海狮表演场|儿童垂钓区|小浣熊餐厅|栈桥|荷塘|天鹅湖|萌兔|狐獴|豪猪|松鼠猴|土拨鼠|小猪跳水|百鸟园|萌宠商店|嘟嘟小火车|斑马|动物表演场|管理用房|小鸡历险记|马厩|梅花鹿|欧洲盘羊|麋鹿|黇鹿|鸵鸟 鸸鹋|观光塔|马场|白长角羚|黑帽悬猴|猕猴|侏儒羊|陌上小院',
     [6073,6069,6075,6077,6079,6081,6083,6087,6488,6494,6526,6529,6535,6085,6071,6444,6446,6089,6091,6101,6103,6105,6099,6097,6095,6093,6107,6441,6109,6508,6698,6702,6706,6710]),
    ('G', '肥米粒/萌宠乐园', 'a78a5e',
     '亲水平台|婆罗门鸡|孔雀园|爱情墙|松鼠乐园|紫藤长廊|鸽子棚|鸽子广场|百花球|无动力设施|水豚|滨水栈道|白鹿园|六角亭|羊驼|驼羊',
     [6479,6476,6396,6129,6464,6134,6611,6137,6146,6149,6517,6520,6523,6467,6659,6663]),
    ('C', '小森林营地', '6b4631',
     '景观亭|农耕长廊|无动力设施|农家土灶|滨水平台|排涝站',
     [6111,6114,6117,6120,6650,6389]),
    ('S', '作坊区', 'f36f42',
     '豆腐坊|酒坊|老味道粉条坊|暨阳书画社|沙洲春晓|永瓷工坊|物流出入口|永联美术馆|永联戏楼',
     [6267,6270,6273,6279,6282,6288,7487,6140,7505]),
    ('F', '农家乐园', 'a25742',
     '稻田餐厅|农家小院|牛岛|无动力设施|无动力设施|紫玉兰大道|农耕谚语林|湿地',
     [6152,6155,6164,6158,6161,6167,6173,6170]),
]
EXCEPTIONS = {
    'F02': ('枇杷小院', '图面与图例名称不同，待园方确认。'),
    'W05': ('螺旋滑梯', '图面与图例名称不同，待园方确认。'),
    'G16': ('驼羊', '另有西岸同色同号的圆标，旁注仓库，见 X16。'),
    'P08': ('天鹅湖', '岛内小水面，园内较大的水面另有天鹅湖字样。'),
    'P03': ('海狮表演场', '圆标色值与本组略异，按位置、编号与名称匹配。'),
    'S07': ('物流出入口', '与相邻的东门文字分别标注，未核实游客通行权限。'),
}
UNLISTED = {1:6026,2:6029,3:6032,5:6053,6:6035,7:6038,8:6041,9:6044,
            10:6047,12:6065,15:6062,16:6050,17:6059,18:6056}
# Approximate visual centres on the 1600-wide full page. These are not surveys.
MANUAL = [
    ('N_IN','北门入口',790,320,'图标'),('N_OUT','北门出口',816,330,'图标'),
    ('N_INFO','游客中心',751,314,'图标'),('N_MED','医务室',752,327,'图标'),
    ('N_VOL','志愿者服务V站',739,303,'图标'),('N_BOX','北门售票处',751,303,'图标'),
    ('W_IN','西门入口',318,725,'图标'),('W_OUT','西门出口',325,765,'图标'),
    ('W_BOX','西门售票处',327,746,'图标'),('W_STORE','西门商店',342,787,'图标'),
    ('W_SUN','日晷',377,710,'图形'),('W_PIER','游船码头',437,675,'橙色平台近似中部'),
    ('PARK_IN','水上乐园入口',994,390,'图标'),('PARK_OUT','水上乐园出口',1076,402,'图标'),
    ('GATE_E','东门',1132,918,'文字，开放状态未知'),('GATE_S','南门',543,1638,'文字，开放状态未知'),
    ('BRIDGE','永清桥',972,1706,'图标'),('LAWN','阳光草坪',920,781,'文字'),
    ('LAKE','天鹅湖',600,1083,'外侧水体文字，另见 P08'),('KILN','龙窑',1057,1058,'文字'),
    ('ROCK','假山',1021,1143,'图形'),('RIVER_E','六干河',1187,1043,'文字'),
    ('RIVER_S','永南河',657,1693,'文字'),('ROAD_W','妙丰公路',225,1020,'文字'),
    ('ROAD_N','永钢大道',1101,316,'文字'),
    ('AREA_A','游乐区',423,401,'区名牌'),('AREA_W','水上乐园',1158,626,'区名牌'),
    ('AREA_G','肥米粒/萌宠乐园',519,897,'金色区名牌'),('AREA_P','肥米粒/萌宠乐园',644,1251,'紫色区名牌'),
    ('AREA_C','小森林营地',882,1506,'区名牌'),('AREA_S','作坊区',1055,927,'区名牌'),
    ('AREA_F','农家乐园',665,580,'区名牌'),
]

def rgb(v):
    return ''.join(f'{round(x*255):02x}' for x in v or ())

def write_csv(name, fields, records):
    with (OUT / name).open('w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(fields)
        w.writerows(records)

def write_json(name, obj):
    (OUT / name).write_text(json.dumps(obj, ensure_ascii=False, separators=(',',':'))+'\n',encoding='utf-8')

def export_points(draw, scale):
    def marker(seq, color, small=False):
        d = draw[seq]
        r = d['rect']*scale
        assert rgb(d['fill']) == color and len(d['items']) == 4, (seq,color)
        assert abs(r.width - (14 if small else 20.5)) < .5
        return round((r.x0+r.x1)*.5,2),round((r.y0+r.y1)*.5,2)

    pois = []
    for code, group, group_color, names, ops in GROUPS:
        for n, (name, seq) in enumerate(zip(names.split('|'),ops,strict=True),1):
            key = f'{code}{n:02}'
            color = group_color if key!='P03' else '504c6a'
            x, y = marker(seq,color)
            map_name, note = EXCEPTIONS.get(key,(name,''))
            pois.append([key,group,n,name,map_name,x,y,seq,'#'+color,note])
    assert len(pois) == len({x[7] for x in pois}) == 106
    write_csv('pois.csv',['id','group','number','legend_name','map_name','x','y','pdf_seq','color','note'],pois)
    anchors = [(*r,'') for r in MANUAL]
    anchors.append(('X16','仓库',*marker(6132,'a78a5e'),'金色16号重复，图例未另列仓库',6132))
    for number, seq in UNLISTED.items():
        anchors.append((f'U{number:02}','',*marker(seq,'00a54f',True),'未列名称的绿色编号',seq))
    write_csv('anchors.csv',['id','label','x','y','basis','pdf_seq'],anchors)

def path_ops(d, scale):
    def point(p):
        return [round(p.x*scale,3),round(p.y*scale,3)]
    parts=[]
    for item in d['items']:
        code, start, *rest = item
        assert code in ('l','c')
        if not parts or parts[-1][-1][-2:]!=point(start):
            parts.append([['M',*point(start)]])
        parts[-1].append([code.upper(),*(val for p in rest for val in point(p))])
    return parts

def path_d(parts):
    return ' '.join(cmd[0]+' '.join(map(str,cmd[1:])) for part in parts for cmd in part)

def sample(part):
    points=[part[0][1:]]
    for cmd in part[1:]:
        if cmd[0]=='C':
            pts=[points[-1],cmd[1:3],cmd[3:5],cmd[-2:]]
            n=max(4,math.ceil(sum(math.dist(a,b) for a,b in zip(pts,pts[1:]))/5))
            for k in range(1,n):
                t=k/n
                w=[(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3]
                points.append([round(sum(v*pt[i] for v,pt in zip(w,pts)),3) for i in (0,1)])
        points.append(cmd[-2:])
    return points

def route_intersections(routes):
    # Count shared vertices once by considering left-closed edges.
    def diff(a,b):
        return a[0]-b[0],a[1]-b[1]
    def cross(a,b):
        return a[0]*b[1]-a[1]*b[0]
    land,boat = [routes[k]['points'] for k in ('land','boat')]
    out=[]
    for a,b in zip(land,land[1:]):
        for c,d in zip(boat,boat[1:]):
            u,v,w=diff(b,a),diff(d,c),diff(c,a)
            denominator=cross(u,v)
            if abs(denominator)<1e-9:
                continue
            s,t=cross(w,v)/denominator,cross(w,u)/denominator
            if 0<=s<1 and 0<=t<1:
                out.append([round(x+s*y,1) for x,y in zip(a,u)])
    return out

LAYERS = {
    'lake':([407], '内湖及岛岸复合轮廓，分别保留所有环'),
    'animal_island':([409], '紫色组岛岸、岛内水面及附属小岛'),
    'pet_island':([562], '金色组主体岛岸'),
    'rivers':([411], '外河等复合轮廓'),
    'outer_roads':([422], '西侧和北侧园外道路'),
    'ring_road':([624], '环路色块'),
    'paving':([591], '主体铺装色块，含道路、桥面及其他硬地'),
    'other_paving':([447,455,469,480,878,1303,2000,2077,2567], '局部铺装色块候选，含牛岛'),
    'decks':([2075,2349,2417,2421,2640,2642,6386,6426], '橙色图面，含平台、墙、栈道、码头等'),
    'water_park':([3,12,14,16,18,20,34,35,37,39,41,49,53,55,57,61], '水上乐园局部色块，叠绘关系按 seq 递增'),
    'train':([6437], '马场外围橙色线，具体用途待确认'),
}

def export_geometry(page, draw, scale):
    def raw(seq, dense=True):
        d=draw[seq]
        parts=path_ops(d,scale)
        obj={'seq':seq,'fill':rgb(d['fill']),'stroke':rgb(d['color']),'evenOdd':d['even_odd'],
             'd':path_d(parts)}
        if dense:
            obj['rings']=[sample(part) for part in parts]
        return obj
    boundaries={k:{'label':note,'features':[raw(s) for s in seqs]} for k,(seqs,note) in LAYERS.items()}
    assert [len(boundaries[key]['features'][0]['rings']) for key in ('lake','animal_island','pet_island')] == [7,5,1]
    routes={}
    for key, seqs in [('land',range(6586,6609)),('boat',[6645])]:
        full=[]
        for s in seqs:
            assert rgb(draw[s]['color'])=='ee1d23'
            (cmds,)=path_ops(draw[s],scale)
            if full:
                assert math.dist(full[-1][-2:],cmds[0][-2:]) < 13
                cmds[0][0]='L'
            full.extend(cmds)
        points=sample(full)
        assert points[-1] == points[0 if key=='land' else 1]
        routes[key]={'seqs':list(seqs),'d':path_d([full]),'points':points}
    common={'source_sha256':SHA,'page':1,'width':1600,'height':round(page.rect.height*scale,6),
            'coord':'整页左上角为原点，x 向右、y 向下，非米制，未地理配准。'}
    crossings=route_intersections(routes)
    assert len(crossings)==4
    write_json('geometry.json',{**common,'routes':routes,'crossings2D':crossings,'layers':boundaries})
    faces=[raw(s,False) for s,d in draw.items() if s!=422 and d['rect'].y1*scale<1787
           and rgb(d['fill']) in ('a98a7a','dcd4c3')]
    write_json('roof-candidates.json',{**common,'note':'仅按图纸填充色筛选的分面，包含非屋顶图形，同一栋建筑有多个分面。','features':faces})
    print(f'{len(faces)} colour-selected faces, {len(routes)} route traces, {len(boundaries)} reference layers')

if __name__=='__main__':
    source=Path(sys.argv[1]).resolve()
    if hashlib.sha256(source.read_bytes()).hexdigest()!=SHA:
        sys.exit('This script is tied to a different source PDF. Check the hash before re-indexing.')
    with fitz.open(source) as doc:
        page=doc[0]
        scale=1600/page.rect.width
        draw={p['seqno']:p for p in page.get_drawings()}
        export_points(draw,scale)
        export_geometry(page,draw,scale)
        print('PyMuPDF',fitz.__version__, 'Reference width, height:',1600,page.rect.height*scale)
    if '--data-only' not in sys.argv:
        for width in (1600,4800):
            subprocess.run(['pdftoppm','-singlefile','-scale-to-x',str(width),'-scale-to-y','-1','-png',
                            str(source),str(OUT/f'page-{width}')],check=True)

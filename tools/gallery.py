"""Create the complete offline index. JS image containers preserve JPEG bytes unchanged for file:// viewing."""
from pathlib import Path
import base64,json,sys
root=Path(__file__).resolve().parents[1]
model=json.loads((root/'blender/data/model.json').read_text('utf8'))
spots=[
 ('农家乐园','F03',38,'从牛岛的白围栏和彩色风车望向摩天轮。','开场图按用户照片方向拟合。轮架、风车和木桥有影像依据，树木位置、桥拱尺寸和施工区内细节含推定。'),
 ('北侧入口','N_IN',165,'从入口门廊看游客中心和文体馆前场。','航拍能辨认北侧建筑组合，正门牌匾和门脸缺少平视照片。原片末段临街门楼更接近西门。'),
 ('游乐区','A04',145,'在林荫道尽头仰望白色轮架与彩色吊厢。','轮缘、彩色座舱及三角支撑按照片塑形。轮径、高度和速度为视觉估计。'),
 ('作坊区','S01–S09',200,'沿着灰瓦街巷看檐下招牌、木窗与沿河院落。','沿水墙线和屋脊从航拍判断。店铺标牌、物件、挂帘和开间为近似设计。'),
 ('文体馆','W04',165,'穿过石柱行列，沿深色玻璃立面看向北门。','原片可见深色长屋面和前场柱列。层高、立面分格和近处装饰尚需核对。'),
 ('水上乐园','W01–W14',290,'看喇叭滑道、海浪池和其他水上设施的分布。','区域和主要设施方向取自导览图。支撑、滑道弯曲和池边陈设含推定，水面不代表现场开放状态。'),
 ('湖畔休闲区','LAWN',170,'沿湖岸散步，观察临水草坪和文体馆之间的关系。','照片中可辨认开阔草坪和岸边平台，帐篷、桌椅和灯柱位置为推定。'),
 ('西门','W_PIER',240,'站在亲水平台上看游船与对岸的白拱桥。','航拍可见彩棚游船和临水平台。停靠数量与位置随时间变化。'),
 ('萌宠乐园 · 西岛','G06',210,'从林荫入口走进紫藤廊架。','航拍用于核对岛岸和植被。廊架依据地图标注生成，花量、柱距和近景构造待补拍。'),
 ('萌宠乐园 · 南岛','P15',270,'在步道转角寻找树林中的圆顶鸟园。','原片可见圆顶骨架。网格尺度、入口、中央构架和植物为参考性重建。'),
 ('萌宠乐园 · 南岛','P17 / P28',265,'在火车环线旁看观光塔和围场。','原片只提供周边环境参考。小火车、围场、动物和观光塔按地图位置近似表达，不能核实当天展项。'),
 ('小森林营地','C02',265,'从南侧步道看林缘木屋和农耕长廊。','目前缺少此处清晰近景。对照采用 PDF 南端位置，营地木屋、帐篷和家具均待现场确认。')]
views=[('G00','正北全园',0),('G01','西南鸟瞰',0),('G02','东南鸟瞰',0),
 ('B05','临湖望白桥',0),('B00','牛岛与单孔石拱桥',0),('B01','牛岛和游乐区',0),('B02','岛上看摩天轮',2),
 ('B03','作坊街外景',3),('B04','北侧文体馆',4),('B06','西门游船码头',7),('B07','临水院落',3),
 ('B08','老味道粉条坊',3),('B09','湖畔亲水平台',7),('B10','稻田与文体馆',4),('B11','作坊临水外墙',3),('B12','牛岛侧面',0),
 ('B13','儿童水寨与漂流河',5),('B14','大喇叭与平台',5),('B15','紫藤廊下',8),('B16','百鸟园与林梢',9),
 ('B17','水边六角亭',8),('B18','岛上观光小火车',10),('B19','梅花鹿围场 · 示意',10),('B20','营地木屋与步道',11)]
data=[]
for i,((zone,code,ts,desc,note),s) in enumerate(zip(spots,model['spots'])):
 data.append(dict(name=s[0],zone=zone,code=code,ts=ts,desc=desc,note=note,xy=s[1:3]))
panoramas=root/'renders/panorama'
web=panoramas/'web';web.mkdir(exist_ok=True,parents=True)
for file in panoramas.glob('P??.jpg'):
 if not file.with_suffix('.json').exists():continue
 target=web/(file.stem+'.js')
 target.write_text('window.YLP360('+str(int(file.stem[1:]))+',"data:image/jpeg;base64,'+base64.b64encode(file.read_bytes()).decode('ascii')+'");','ascii')
info={'places':data,'more':views}
page=(root/'tools/viewer.html').read_text('utf8').replace('/*OFFLINE_DATA*/{}',json.dumps(info,separators=(',',':'),ensure_ascii=False))
(root/'打开离线导览.html').write_text(page,'utf8')
print('gallery',len(spots),len(views),len(list(web.glob('P??.js'))))

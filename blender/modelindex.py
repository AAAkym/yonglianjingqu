"""A user-facing index for the numbered legend and non-rendered native PDF registration markers."""
from layout import *
import collections
info={}
def bind(codes,status,view,what,more):
 for code in codes.split():
  assert code not in info,code
  info[code]=(status,view,what,more)
bind('A04','重点地标','A00 / T02','白色双缘轮架、支腿、钢索、彩舱与站台','轮径、舱数、转速和支腿基距待核')
bind('A15','地标外景','A00','木马转台、坐骑、篷顶、护栏','屋面色序、装饰纹样待核')
bind('A01 A08','地标外景','A02','摆船框架或轨道与车厢','按分区线索建模，设备型号与轨道形状待核')
bind('A02 A03 A17','设施示意','A02','游乐设施外壳或棚架','仅按图布置体量，内部及墙绘未核')
bind('A05 A06 A07 A09 A10 A11 A12 A13 A14 A16 A18 A19','设施示意','A02','按类型生成转台、吊椅、车组、轨道或池面','构造与座位为简化表现，不表示当前可用')
bind('W04','地标外景','A04 / F04','文体馆深色幕墙、分段金属屋面与入口','幕墙分格、柱距、室内用途待核')
bind('W03 W05 W06 W07 W08 W09 W11 W13','地标外景','A05 / B13 / B14','按图面表现池形、滑道、舞台或水寨','水位、配色、开季布置与实际构造待核')
bind('W01 W02 W14','设施示意','A05','池区服务建筑或雨棚','门牌、入口、使用状态待核')
bind('W10','区域表达','B04 / A06','文体馆南部侧翼的连续建筑体量','未核店名、商铺数量和招牌')
bind('W12','设施示意','A05','小水池及服务棚','未模拟冲浪设备与水流')
bind('S01 S02 S03 S04 S05 S06 S08 S09','重点组团','A03 / F03 / B08','临水建筑、街巷、门窗、瓦顶及推定牌匾','具体房号、开间、立面文字及营业状态待核')
bind('S07','图纸留位','A03','仅保留物流口的图纸索引','不作游客入口，现场权限和门楼待核')
bind('F01 F02','地标外景','B10 / B04','农舍组合、稻田、部分临街门面','园方需确认门牌、庭院布置和现用名称')
bind('F03','重点地标','A00 / B05 / F00','岛岸、白拱桥、白围栏、白框、彩色风车与草地','疑似施工处按访谈简化，拱高、通行和构架待核')
bind('F04 F05 G10 C03','设施示意','A06 / A08 / A11','绳网、平衡木与小型攀爬架','位置参照图纸，未确认现场器材')
bind('F06 F07 F08','区域表达','B10 / A04','林荫道、柱列、空白木牌或湿地植被','未推写谚语正文，植物品种、密度与湿地边界待核')
bind('P01 P10 P11 P12 P13 P14 P21 P22 P31','区域表达','A09 / A10','图示位置附近的屋面、栏舍或棚体','未按物种逐只建模，展区边界仅供比对')
bind('P02 P09 P18 P24 P30 P32 P33','设施示意','A09 / A10','围栏、栖架或草料棚','未推定动物数量和个体，圈舍类型待补拍')
bind('P03 P04 P20','设施示意','A09 / A10','环形池与阶梯、垂钓休憩架或管理用房','按图推定外观，无动物表演或内部功能')
bind('P05 P16 P34 C04 C06','设施示意','A09 / A10 / A11','农舍或服务建筑，部分带招牌、台面','建筑立面和门牌待核，未做室内与机电')
bind('P06 G01 G12 C05','设施示意','A08 / B17 / A11','按导览图提取亲水木平台与栈道边线','位置、护栏、台阶、能否通行待核')
bind('P07 P08','区域表达','A10','岛内小水面、岸线与荷叶簇','水生植被密度为示意，湖名适用范围待核')
bind('P15','地标外景','F09 / B16','圆顶笼架、中央构架和小入口','网格、入口、内部及是否营业待核')
bind('P17','地标外景','F10 / B18','轨道、枕木、机车和车厢','静态陈列，线路与车身样式待核')
bind('P19 P28 P29','地标外景','A09 / A10','阶梯与遮棚、观光塔或马场和训练栏','通过图上编号定位，场地形制与高度待核')
bind('P23 P25 P26 P27','设施示意','A10 / B19','圈舍内布置静态鹿形或大型走禽','依据图例作体量示意，不能用来认种或清点数量')
bind('G02 G03 G05 G07 G11 G13 G15 G16','设施示意','A08','岛内外栏、格栅、栖架及棚体','外围体量近似，未以现场动物为原型')
bind('G04 G08 G09','设施示意','A08','木格景墙、小广场或花球','颜色与造型推定，未编造墙面文字')
bind('G06 G14','地标外景','B15 / B17','紫藤垂花与步廊或临水六角亭','架体走向、花期、实际柱距和平台尺寸待核')
bind('C01 C02','地标外景','A11 / B20','景观亭或农耕长廊及周边营地','木屋、长廊及园艺布景待核')
assert set(info)=={row['id'] for row in POIS},(len(info),set(row['id'] for row in POIS)-set(info))
headers=['图纸ID','分区','图例名称','图面名称','图纸X','图纸Y','模型X','模型Y','表达程度','同区参考机位','场景处理','核验边界','图面疑点']
def rows():
 for r in POIS:
  k=r['id'];x,y=[float(r[key]) for key in ('x','y')]
  yield [k,r['group'],r['legend_name'],r['map_name'],x,y,*[round(t,3) for t in P(x,y)[:2]],*info[k],r['note']]
def export():
 path=BASE/'docs/模型资产对照.csv'
 with path.open('w',encoding='utf-8-sig',newline='') as f:
  writer=csv.writer(f);writer.writerow(headers);writer.writerows(rows())
 print('map registry',len(info),dict(collections.Counter(t[0] for t in info.values())))
def create():
 from meshlib import blank,zone
 c='13 · 图纸校核点'
 for row in rows():
  k,name,word,desc,x,v,wx,wy,*_=row
  o=blank('图号 '+k+' · '+word,c+'/'+k[0]+' · '+name.replace('/','与'),(wx,wy,1.08),1.81)
  o.empty_display_type='CIRCLE';o.show_name=True;o.show_in_front=True
  for key,x1 in zip(headers,row):o[key]=x1
  o['说明']='导览图圆标中心。无法当作建筑中心或导航落点。'
 count=0
 with (BASE/'evidence/map/anchors.csv').open(encoding='utf-8-sig') as f:
  for i,r in enumerate(csv.DictReader(f)):
   if not r['label']:continue
   o=blank('图号 '+r['id']+' · '+r['label'],c+'/附加地标',P(float(r['x']),float(r['y']),1.13),2.3)
   o.empty_display_type='CIRCLE';o.show_name=True;o.show_in_front=True
   o['说明']='图纸补充索引，仅用于位置核验';o['依据']=r['basis'];count+=1
 z=zone(c);z.hide_viewport=True;z.hide_render=True
 z['编号条目']=len(info);z['其他标注']=count
if __name__=='__main__':export()

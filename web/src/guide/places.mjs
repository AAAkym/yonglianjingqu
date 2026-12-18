import {photoGuide,categories} from '../pure/explore-data.mjs'

// The coordinates come from signs in the supplied PDF at 1600 px width.
// The last field is the nearby public path, not a surveyed facility entrance.
const wc=[
 ['北门服务区',717,295,'GATE_NORTH'],
 ['自控飞机旁',646,301,'BR_12_AMUSE_NORTH_A'],
 ['作坊街酒坊旁',1124,871,'WORKSHOP_WINE_DOOR'],
 ['马场南侧',573,1403,'PET_SOUTH_SHOW'],
 ['营地东侧',1002,1396,'CAMP_EAST_BEND'],
 ['营地西侧',396,1575,'CAMP_STOVE_HUB'],
 ['更衣楼旁',1064,442,'WATERPARK_TERRACE_MID'],
 ['戏楼北侧',990,730,'WATERPARK_SOUTH_GATE'],
 ['水上乐园东北侧',1242,474,'WATERPARK_TERRACE_NE'],
 ['游乐区西北侧',345,304,'AMUSE_NORTH_LOOP'],
 ['西门北侧',338,628,'WEST_TAKEOFF_PLAZA'],
 ['萌宠区北侧',671,812,'PET_G14_SHORE']
]
export const extras=[
 ...wc.map(([area,x,y,node],i)=>['WC'+String(i+1).padStart(2,'0'),area+'卫生间',x,y,node,'卫生间']),
 ['N_INFO','游客中心',751,314,'GATE_NORTH','游客服务'],
 ['N_MED','医务室',752,327,'GATE_NORTH','游客服务'],
 ['N_VOL','志愿者服务V站',739,303,'GATE_NORTH','游客服务'],
 ['N_BOX','北门售票处',751,303,'GATE_NORTH','游客服务'],
 ['W_BOX','西门售票处',327,746,'GATE_WEST','游客服务'],
 ['W_STORE','西门商店',342,787,'GATE_WEST','零售'],
 ['WEST_PIER_HUB','西门码头路口',422,674,'WEST_PIER_HUB','码头'],
 ['SUNSHINE_LAWN_N','阳光草坪北步道',884,756,'SUNSHINE_LAWN_N','步道']
]
export const featured=new Set(['A04','A15','F03','F01','G06','G11','S01','S02','S09','W04','W07','P08','P15','P29','C04','C02','N_INFO','SUNSHINE_LAWN_N'])
export const topics={
 '卫生间':extras.filter(x=>x[5]==='卫生间').map(x=>x[0]),
 '游客服务':['N_INFO','N_MED','N_VOL','N_BOX','W_BOX','W14','W01','W02','GATE_NORTH','GATE_WEST','WEST_PIER_HUB'],
 '餐饮':categories.餐饮,'歇脚':['G06','G14','C01','C02','SUNSHINE_LAWN_N'],
 '手作':categories.手作,'商店':['P16','W_STORE','W10']
}
export const shots={...photoGuide,
 S02:{title:'木甑与酒坛',subject:'作坊',tip:'从门边斜向取景，用一排酒坛的红封口引出灶台上的木甑。不要挡住通道。',light:'屋里偏暗，可以试试用门边的光。'},
 S09:{title:'戏台的框景',subject:'建筑',tip:'站在戏楼前的广场边缘，让左右两侧的廊柱框住戏台。竖构图时多留一点飞檐。',light:'傍晚屋檐和天空更容易分出层次。'}
}
export function nearby(paths,state,ids,withHere=true){
 const {start,mode,stops}=state,next=stops[0]||state.exit
 const baseline=next&&paths.trace(start,[next],mode)
 return [...new Set(ids)].flatMap(id=>{
  const o=paths.book.get(id)
  if(!o||!withHere&&id===start||paths.unavailable.has(id))return []
  const r=paths.trace(start,[id],mode)
  if(!r)return []
  const onward=baseline&&paths.trace(id,[next],mode)
  const detour=onward?Math.max(0,r.meters+onward.meters-baseline.meters):null
  return [{id,place:o,walk:r.walkMin,meters:r.meters,detour,gap:o.gap||0}]
 }).sort((a,b)=>a.meters+a.gap-b.meters-b.gap)
}
export const synonyms={
 S01:'豆花 豆腐 石磨 磨黄豆 做豆浆 木榨 豆制品',S02:'酿酒 酒作坊 木甑 接酒 白酒 封坛 酒坛',S03:'粉条坊 做粉条',S04:'书画社',S06:'陶艺 做陶瓷 捏泥巴 瓷器',S08:'美术馆 看画 画展',
 S09:'戏台 看戏 戏楼 听戏 唱戏 飞檐',F03:'白拱桥 白色拱桥 白色的拱桥',F01:'吃饭 午餐 晚饭 餐馆 稻田',P05:'亲子餐厅 吃饭 午餐 晚饭 餐馆',P08:'湖面 湖边 倒影 天鹅',P09:'兔子',P15:'鸟类 看鸟',G11:'卡皮巴拉 水豚',N_INFO:'服务台 问讯处 咨询 游客服务中心',N_MED:'医疗点 医务室',GATE_NORTH:'北入口 北出口',GATE_WEST:'西入口 西出口',WEST_PIER_HUB:'码头 游船',SUNSHINE_LAWN_N:'阳光草坪 集合 大草坪',W07:'造浪池 玩水',C04:'农家灶 土灶',C02:'农耕文化长廊',A04:'摩天轮 吊舱',A15:'木马'
}
export function keywords(o){
 return [o.id,o.name,o.group,o.kind,o.hint,synonyms[o.id],o.kind==='卫生间'?'厕所 洗手间 公厕 WC 茅厕 如厕':'',shots[o.id]?'拍照 摄影 机位':''].filter(Boolean).join(' ')
}
export const category=o=>o.kind==='卫生间'?'wc':o.shop?'shop':o.service||o.kind==='出入口'?'info':'near'
export const filters={all:'全部',near:'景点',shop:'商户',wc:'卫生间',info:'服务',shot:'机位'}
export const matches=(o,filter)=>!filter||filter==='all'||(filter==='shot'?!!shots[o.id]:category(o)===filter)


import {entrances, nodeOf, options, publicStop} from '../tour.mjs'
import {merchants} from '../merchants.mjs'

// The aerial survey supplies walking nodes, not live availability or exact shop doors.
// Keep the catalogue explicit. Do not infer visitor facilities from imagery.
export const categories={
  餐饮:['F01','P05'],
  购物:['P16','W10'],
  咨询票务:['GATE_NORTH','W14','W01','W02'],
  亭廊:['G06','G14','C01','C02'],
  出入口:entrances,
  手作:['S01','S02','S03','S06','C04']
}
export const services=[...new Set(Object.values(categories).flat())]
export const serviceNotes={
  GATE_NORTH:'游客中心广场',GATE_WEST:'入口检票广场',W01:'水上乐园售票点',
  W02:'水上乐园更衣楼',W10:'水上乐园商业区',W14:'水上乐园总台',
  G06:'藤架长廊',G14:'临湖亭廊',C01:'营地区亭廊',C02:'农耕文化长廊'
}
export const merchantIds=Object.keys(merchants)

// camera refers to a pre-existing capture ID in content.vistas; the nearby
// public stop is a composition suggestion, never a drone launch coordinate.
export const photoGuide={
  F03:{title:'白拱桥的弧线',subject:'水岸',camera:1325,
       tip:'在牛岛步道望向桥头，试着让拱桥和倒影在画面中央合成一个圆。',light:'水面平静时更容易拍出完整的桥影。'},
  A04:{title:'树梢上的摩天轮',subject:'乐园',camera:143,
       tip:'在广场边缘仰拍，让枝叶占一角，等彩色吊舱转进树梢的空隙。',light:'天空明亮时，试着以吊舱为对焦点。'},
  S01:{title:'白墙与黛瓦',subject:'街巷',camera:1500,
       tip:'从豆腐坊门前沿街取景，用屋檐和石板路两道斜线把视线带向街尾。',light:'侧光适合拍灰瓦叠出的层次。'},
  P08:{title:'天鹅湖的两岸',subject:'水岸',camera:1503,
       tip:'站在湖东步道上，把对岸树冠和倒影各留半幅。水面起风时，换拍细碎波纹。',light:'阴天也可以尝试低反差的湖面构图。'},
  P29:{title:'牧场的白围栏',subject:'乐园',camera:1505,
       tip:'从跑道口的公共步道斜望围栏，借白色栏杆衬托草地，留出马匹前行的空间。',light:'斜射光适合表现草地和树影。'},
  WEST_PIER_HUB:{title:'码头看远岸',subject:'水岸',camera:15,
       tip:'在码头路口朝水面取景，试着让栈桥从画面一角延伸到远处的树线。',light:'水面逆光时可把船拍成剪影。'}
}

export function validOrigin(park,id){
  if(typeof id!=='string')return false
  if(publicStop(park,id))return !park.unavailable.has(id)
  return Object.hasOwn(park.nodes,id)&&!park.nodes[id].indoor
}

function allowed(park,id){
  return (publicStop(park,id)||entrances.includes(id))&&validOrigin(park,id)
}

export function walkingChoices(park,{from,ids,next,mode='balanced',includeHere=false}){
  if(!validOrigin(park,from)||!Object.hasOwn(options,mode))return []
  const start=nodeOf(park,from)
  const base=next&&next!==from&&allowed(park,next)?park.route(start,[next],mode):null
  const places=[]
  for(const id of new Set(ids)){
    if(!allowed(park,id)||(!includeHere&&from===id))continue
    // Request an exact destination. Itinerary may substitute a view across
    // the water for an inaccessible island, which is unsuitable for a stop.
    const route=park.route(start,[id],mode)
    if(!route)continue
    const row={id,meters:route.meters,minutes:route.walkMin,bridges:route.bridges,
      nearNode:nodeOf(park,id),extra:null,extraMinutes:null}
    if(base&&next!==id){
      const via=park.route(start,[id,next],mode)
      if(via){
        row.extra=Math.max(0,Math.round((via.meters-base.meters)*10)/10)
        row.extraMinutes=Math.ceil(row.extra/(mode==='stroller'?62:78))
      }else row.blockedReturn=true
    }
    places.push(row)
  }
  return places.sort((a,b)=>Number(!!a.blockedReturn)-Number(!!b.blockedReturn)||
    (a.extra??(a.id===next?0:a.meters))-(b.extra??(b.id===next?0:b.meters))||
    a.meters-b.meters||a.id.localeCompare(b.id))
}

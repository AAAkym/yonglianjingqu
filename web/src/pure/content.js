import { icon } from './icons.js'
import { ARCH, TIMBER, DOORS, INGRESS, MARK, describeHeight, fareLegend } from './park.mjs'

export const examples=[
 '两大一小，孩子1米1，预算150元，还有3小时，不想走回头路',
 '已入园，带老人和推车，想参观豆腐坊，有两小时',
 '已入园，亲子豆腐DIY，预算80元，想找林荫和室内避雨',
]
export const vistas=[
  [1325,'牛岛与白拱桥','水岸漫游'],[143,'摩天轮与河湾','游乐区'],[15,'西门入水巷','低空航线'],
  [1500,'白墙黛瓦','非遗作坊街'],[1501,'北门迎客','游客中心'],[1502,'水上乐园','亲水游乐'],
  [1503,'天鹅湖畔','萌宠乐园'],[1504,'摩天轮与天际线','全园纵览'],[1505,'林梢与马场','南岸风光'],
  [464,'水杉长堤','林下漫游'],[901,'隔水望江南','低空航线'],[1463,'西门上空','入园广场'],
]
export const modes={balanced:'均衡推荐',stroller:'婴儿车 / 长者平坡',shade:'清凉林荫 / 室内'}
export const gateOptions=[[INGRESS,'北门游客中心'],['GATE_WEST','西门'],['FERRIS_PLAZA','摩天轮广场'],
  ['WATERSIDE_CORRIDOR','临水长廊'],['WORKSHOP_TOFU_DOOR','豆腐坊门前']]
export const esc=text=>String(text??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
export const htmlButton=(act,label,id='',className='chip',attrs='')=>
 '<button type="button" data-act="'+esc(act)+'" data-id="'+esc(id)+'" class="'+className+'" '+attrs+'>'+label+'</button>'
export const action=(act,label,id='',alt=false,attrs='')=>htmlButton(act,label,id,'act '+(alt?'secondary':'primary'),attrs)
export const chip=(act,label,id,active)=>htmlButton(act,label,id,'chip',active===undefined?'':'aria-pressed="'+!!active+'"')
export const amount=(a,b=a)=>a===b?'¥'+a:'¥'+a+'–'+b
export const meters=x=>x>=1000?(x/1000).toFixed(2)+' 公里':Math.round(x)+' 米'
export const nameOf=(park,id)=>esc(park.name(id))
export const notes=lines=>lines?.length?'<div class="warn">'+[...new Set(lines)].map(esc).join('<br>')+'</div>':''
export const metric=data=>'<div class="metric">'+data.map(([title,n])=>'<div><b>'+n+'</b><small>'+title+'</small></div>').join('')+'</div>'
export const stageNo=(i)=>'<span class="stage-no">'+String(i+1).padStart(2,'0')+'</span>'
export const pair=(...v)=>'<div class="pair">'+v.join('')+'</div>'
export const group=v=>'<div class="group">'+v.join('')+'</div>'
export const row=(a,b)=>'<div class="row"><span>'+a+'</span><span class="price">'+b+'</span></div>'
export const fine=text=>'<p class="fine">'+text+'</p>'
export const note=text=>'<div class="note">'+text+'</div>'
export const section=(label,content)=>'<details><summary>'+label+'</summary>'+content+'</details>'
export const poiRow=(park,p)=>{
 const fee=p.included_in_ticket?'含大门票':p.price_max?amount(p.price_min,p.price_max):'费用待核实'
 const closed=park.status(p.id)!=='开放'
 return htmlButton('poi','<span>'+nameOf(park,p.id)+'<small>'+esc(p.group)+' · '+(closed?park.status(p.id):fee)+'</small></span>'+
   (DOORS[p.id]?'<span class="status">可步入</span>':'')+icon('next'),p.id,'row')
}
export function startSelect(park,start,here){
  const roots=[...gateOptions]
  if(here&&!roots.some(([id])=>id===here))roots.unshift([here,'当前位置 · '+park.name(here)])
  if(!roots.some(([id])=>id===start))roots.unshift([start,park.name(start)])
  return '<label for="origin">出发地点</label><select id="origin">'+roots.map(([id,label])=>
    '<option value="'+esc(id)+'" '+(id===start?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select>'
}
export const routeInfo=(park,r)=>{
 if(!r)return notes(['暂时没有满足条件的通路。'])
 const names=r.bridges.map(k=>esc(park.bridges[k].name))
 return metric([['路程估计',meters(r.meters)],['步行约',r.walkMin+' 分钟'],['林荫估计',r.shade+'%']])+
   (names.length?fine('经过 '+names.join('、')):'')+notes(r.warnings)
}
export const legend=track=>fine('实线贴合重建路面，虚线为路网推算'+(track?'。当前路线有 '+track.percent+'% 采样点命中地面':''))
export const leadActions=(id='')=>pair(action('lead',icon('walk')+'开始领航',id),action('fast',icon('play')+'空中快览',id,true))

export function priceList(park,id){
 return park.rooms[id].menu_items.map(item=>row(esc(item.name),amount(item.price_cny))).join('')+
   fine('单份参考价 · 参观免费，体验自选，以门店当日公示为准。'+(id==='S02'?'酒类体验仅面向成年人。':''))
}
export function workshops(park,offer){
 const all=Object.keys(DOORS).map(k=>poiRow(park,park.pois[k])).join('')
 if(!offer)return all+note('两间工坊目前均暂停接待。')
 return '<div class="offer"><span class="eyebrow">跨桥优享 · '+MARK+'</span><strong>'+nameOf(park,offer.id)+'</strong>'+
  '<p>从摩天轮广场出发，跨过木栈桥'+(offer.via?'，顺访'+nameOf(park,offer.via):'')+'。</p>'+
  '<p class="fine">'+meters(offer.route.meters)+' · 约 '+offer.route.walkMin+' 分钟'+
  (offer.via?' · 比直达多 '+offer.extra+' 米':'')+'</p>'+
  action('offer','看工艺与价目 '+icon('arrow'),offer.id)+'</div><h3>步入式工坊</h3>'+all+
  fine('室外来自航拍三维重建。两间室内按非遗工艺复原，使用独立烘焙光照。')
}
export function planner(park,start,here,text,config){
 return startSelect(park,start,here)+'<label for="wish">同行人数、身高、时间与预算</label>'+
  '<textarea id="wish" rows="3" maxlength="320" placeholder="告诉我你想怎么玩">'+esc(text)+'</textarea>'+
  group(['亲子 150 元','长者平坡','豆腐 DIY'].map((x,i)=>chip('example',x,i)))+
  fine('未说明已购票时计入大门票。年龄不能代替身高，优惠资格未明时按全票预留。')+
  section('可选 · 联网偏好排序',
   fine('默认离线。填写后会向指定接口发送需求和公开景点名录，密钥仅保留在当前页面。')+
   '<label>兼容接口地址<input id="endpoint" autocomplete="off" placeholder="https://…" value="'+esc(config.endpoint)+'"></label>'+
   '<label>模型名称<input id="model" autocomplete="off" value="'+esc(config.model)+'"></label>'+
   '<label>访问密钥<input type="password" autocomplete="off" id="secret"></label>'+
   htmlButton('offline','恢复离线','','link'))+
  fine('参考 2024–2026 年票务资料。'+fareLegend+'。')
}
export function planResult(park,r,track){
 const rows=r.items.map(item=>htmlButton('poi','<span>'+nameOf(park,item.id)+(item.experience?'<small>'+esc(item.experience)+'</small>':
  item.optional?'<small>另选最多 '+amount(item.optional)+'，未计入</small>':'')+'</span><small>'+item.stay+' 分钟</small><b>'+
  (item.max?amount(item.min,item.max):'已含')+'</b>',item.id,'row')).join('')
 const gate=describeHeight(r.intent)
 return '<div class="split"><small>'+(r.ranked?'联网偏好 · 本地核价':'离线多目标规划')+' · '+r.solverMs+' ms</small>'+
  htmlButton('plan','调整条件','','link')+'</div>'+
  (r.route?metric([['全程预估',amount(r.costMin,r.costMax)],['游玩含步行',r.time+' 分钟'],['步行',meters(r.route.meters)]])+
   '<p><b>'+modes[r.route.mode]+'</b> · '+nameOf(park,r.route.start)+'出发</p>':'')+
  notes(r.warnings)+row('大门票<small>'+esc(gate)+'</small>',amount(r.gateMin,r.gateMax))+
  (rows?'<div class="stops">'+rows+'</div>':'')+
  (r.route?legend(track):'')+fine('按 2024–2026 年园区资料估算，未选的单项消费不计入总价。')
}
export function bridgeProfile(b){
 const p=b.observations
 const has=p?.rise_m!=null&&p?.ground_support>=.65
 const values=p?.heights_m??[]
 let chart=''
 if(has){
   const points=values.filter(x=>x!=null)
   const h=Math.min(...points),s=Math.max(1.5,Math.max(...points)-h)
   let d='',gap=true
   for(let i=0;i<values.length;i++){
     if(values[i]==null){gap=true;continue}
     d+=(gap?'M':'L')+(3+i*306/(values.length-1)).toFixed(1)+' '+(51-45*(values[i]-h)/s).toFixed(1)
     gap=false
   }
   chart='<svg class="chart" viewBox="0 0 312 58" role="img" aria-label="高程剖面，纵轴放大"><path d="M2 52H310" stroke="#abc3b8"/><path d="'+d+'" stroke="#19765e" stroke-linecap="round" stroke-width="2.2" fill="none"/></svg>'
 }
 return '<div class="row"><span><b>'+esc(b.name)+'</b><small>'+(has?'重建估计 · 地面覆盖 '+Math.round(p.ground_support*100)+'%':'导览图估计 · 重建支撑不足')+
   '</small></span><span>高差约 '+(has?p.rise_m:b.rise_m).toFixed(2)+' m</span></div>'+chart
}
export function compare(park,routes,i,track){
 const options=routes.map((r,k)=>{
  const delta=r&&routes[0]?Math.round(r.meters-routes[0].meters):0
  const title=Object.values(modes)[k]
  return htmlButton('variant','<span class="split"><b>'+title+'</b><span>'+(r?meters(r.meters):'不可达')+
    '</span></span>'+(r?'<small>最大坡度约 '+Number(r.maxSlope).toFixed(1)+'° · 林荫约 '+r.shade+'%'+
    (k&&delta?' · '+(delta>0?'多走 ':'少走 ')+Math.abs(delta)+' 米':'')+'</small>':''),k,'route-choice',
    'aria-pressed="'+(i===k)+'" '+(!r?'disabled':''))
 }).join('')
 const r=routes[i]
 return '<p><b>'+nameOf(park,r?.start??INGRESS)+'</b> 出发 · 牛岛景观 → 豆腐坊</p>'+options+
  notes(r?.warnings)+(r?fine('坡度重建支撑 '+r.slopeCoverage+'% · 树冠支撑 '+r.shadeCoverage+'% · 缺测沿用路网估值'):'')+
  (i===2?note('可在豆腐坊入内休息。树荫与室内分开计算，树冠不能遮挡暴雨。'):'')+
  section('桥面高差与数据来源',bridgeProfile(park.bridges[ARCH])+bridgeProfile(park.bridges[TIMBER])+
    fine('高差取桥顶与两端的差值。纵轴放大，坡度为模型估计，实际无障碍条件请以现场为准。'))+legend(track)
}
export function operations(park,state,result,before){
 const arch=result.bridges.find(b=>b.id===ARCH)
 const closed=park.closed.has(ARCH)
 const controls=group([chip('congest','白拱桥拥堵','',state.congested),chip('closure',closed?'恢复通行':'临时封桥',ARCH,closed),
  chip('stagger','多班错峰','',state.stagger)])
 const bars=result.bridges.map(b=>{
   const load=before?b.before:b.after
   return '<div class="bar"><div class="split"><span>'+esc(b.name)+'</span><b>'+b.before+' → '+b.after+' 人</b></div>'+
    '<div class="gauge"><i class="'+(load>b.threshold?'over':'')+'" style="width:'+100*load/300+'%"></i></div>'+
    '<small>'+(b.closed?'临时封闭':load>b.threshold?'超出阈值，建议分流':'未超预警阈值')+' · 预警 '+b.threshold+' 人</small></div>'
 }).join('')
 const rows=result.after.map(({team,delay,route})=>htmlButton('team','<span>'+team+' 班 · '+(delay?'延后 '+delay+' 分钟':'立即出发')+
  '<small>'+route.stops.map(k=>nameOf(park,k)).join(' → ')+'</small></span>'+icon('next'),team,'row')).join('')
 return '<p><b>研学团 · 6 个班 / 300 人</b></p>'+controls+
   metric([['白拱桥原峰值',arch.before+' 人'],['方案峰值',arch.after+' 人'],['可排班级',result.after.length+' / 6']])+
   group([chip('before','分流前','',before),chip('after','分流后','',!before),chip('reset','恢复初始')])+
   '<h3>窄桥负载</h3>'+bars+(!result.feasible?notes(['存在超载或无法排班的团队，请调整时段或开放设施。']):'')+
   fine('热力表示班级累计途经人数，峰值按在桥时段重叠估算。实时客流、票务与排队接口待接入。')+
   section('查看各班的路线与时差',rows||'无可用班级路线')
}
export function funnel(park,campaign){
 const state=campaign.state
 const k=state.preferred
 const {counts,rate}=campaign.report(k)
 const labels=['曝光','查看详情','发起导航','步入预览']
 const bars=labels.map((label,j)=>'<div class="bar"><div class="split"><span>'+label+'</span><b>'+counts[j]+'</b></div>'+
  '<div class="gauge"><i style="width:'+(100*counts[j]/Math.max(1,counts[0]))+'%"></i></div></div>').join('')
 return '<h3>跨桥优享投放</h3>'+group(['S01','S02'].map(id=>chip('publish',nameOf(park,id),id,id===k)))+
  fine('面向摩天轮广场周边游客。同一浏览器的导览页会同步变化。')+
  '<p>当前引流至 <b>'+nameOf(park,k)+'</b></p>'+bars+note('步入预览转化率　<b>'+(rate==null?'暂无曝光':rate+'%')+'</b>')+
  fine('仅统计本机演示会话按顺序完成的互动，每次访问去重。步入室内预览不代表到店、消费或核销。')
}
export function facilities(park){
 const ids=[ARCH,TIMBER,'A04','S01','S02','W04','S08','P08','F03']
 return ids.map(k=>{
   const active=park.status(k)==='开放'
   return row(esc(park.bridges[k]?.name||park.name(k))+'<small>'+park.status(k)+'</small>',
     htmlButton('closure',active?'暂停':'恢复',k,'status '+(active?'':'danger')))
 }).join('')+fine('仅影响本机推演。运行中的游客路线会随设施变更重新计算。')
}

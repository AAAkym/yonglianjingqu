import {publicStreets} from './streets.mjs'
import { Park } from '../spatial.mjs'
import { merchants } from '../merchants.mjs'
import {extras,featured} from './places.mjs'
import { stories } from '../tour.mjs'
export const workshop=['S01','S02','S09']
export const doors={S01:'WORKSHOP_TOFU_DOOR',S02:'WORKSHOP_WINE_DOOR'}
export const gates=['GATE_NORTH','GATE_WEST']
export const modes={balanced:'少走路',stroller:'推婴儿车',shade:'多走树荫'}
export const validMode=m=>Object.hasOwn(modes,m)
export const key='yl.walkbook.v3'
export function load(key,base=null){
  try{return JSON.parse(localStorage.getItem(key))??base}catch{return base}
}
export function store(key,data){
  try{if(data===null)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}
}
export function placeBook(data){
  const items=new Map()
  const add=item=>{if(!data.nav_graph.nodes[item.node])throw Error('缺少通行节点 '+item.id);items.set(item.id,item)}
  for(const p of data.pois){
    if(!p.is_public)continue
    const shop=merchants[p.id]
    add({id:p.id,name:p.name,group:p.group,kind:shop?.kind||'景点',shop:!!shop,anchor:shop?.anchor||p.three_pos,
      hint:shop?.hint,uv:[p.u,p.v],node:doors[p.id]||p.nearest_nav_node,minutes:p.stay_min||10,
      story:stories[p.id],audio:!!stories[p.id],indoor:!!doors[p.id],near:!doors[p.id]&&p.snap_dist_m>15})
  }
  for(const id of gates){
    const n=data.nav_graph.nodes[id]
    add({id,name:id==='GATE_NORTH'?'北门':'西门',kind:'出入口',group:'入园服务',node:id,uv:[n.u,n.v],anchor:n.three,minutes:0,
      story:id==='GATE_NORTH'?'北门靠近游客中心和售票处。入园后，先挑一条适合今天的路线。':'西门靠近码头。先核对门牌，再挑选想去的地方。'})
  }
  for(const [id,name,u,v,node,kind] of extras){
    const wc=kind==='卫生间',shop=kind==='零售',pier=id==='WEST_PIER_HUB',lawn=id==='SUNSHINE_LAWN_N'
    const [x,y]=data.coordinate_system.origin_pdf_uv,k=data.coordinate_system.scale_m_per_pdf_unit
    add({id,name,node,kind,shop,service:!lawn,uv:[u,v],anchor:[(u-x)*k,3.15,(v-y)*k],
      group:lawn?'阳光草坪':wc?'公共设施':'入园服务',minutes:wc?5:lawn?10:5,audio:pier,
      story:stories[id]||(lawn?'集合参考点在阳光草坪北侧步道。团队集合前请和领队核对具体位置。':
        name+'标注在园区导览图上。'+(wc?'是否设有无障碍厕位和母婴设施，请看现场标识。':'服务时间请以现场公示为准。'))})
  }
  for(const o of items.values()){
    const n=data.nav_graph.nodes[o.node]
    o.gap=Math.round(Math.hypot(o.uv[0]-n.u,o.uv[1]-n.v)*data.coordinate_system.scale_m_per_pdf_unit)
    o.near=o.gap>=13||!!o.service&&o.gap>2||['S08','P05','S06'].includes(o.id)
    o.featured=featured.has(o.id)
    o.audio=!!stories[o.id]
  }
  return items
}
export const alias={N:'GATE_NORTH',W:'GATE_WEST',M:'WEST_PIER_HUB'}
export function sign(book,s){
  const raw=String(s||'').normalize('NFKC').trim().toUpperCase()
  const id=alias[raw]||raw
  return book.has(id)?id:null
}
export function decodeEntry(book,raw){
  const direct=sign(book,raw)
  if(direct)return {type:'point',id:direct}
  const invalid={type:'invalid'}
  if(typeof raw!=='string'||raw.length>2048)return invalid
  let u
  try{u=new URL(raw)}catch{return invalid}
  if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return invalid
  const q=u.searchParams
  const keys=['checkin','shared','tour','gate','origin','mode','voice','poi','scene','join']
  if(keys.some(k=>q.getAll(k).length>1))return invalid
  const p=u.pathname.match(/^\/(p|view)\/([\w-]+)\/?$/)
  if(p){
    if(keys.some(k=>q.has(k)))return invalid
    const id=sign(book,p[2]);return id?{type:p[1]==='p'?'point':'view',id}:invalid
  }
  if(!['/','/index.html','/map','/guide'].includes(u.pathname))return invalid
  if(q.has('join')){
    const token=q.get('join')
    if(keys.filter(k=>q.has(k)).length!==1||!/^[\w-]{24}$/.test(token))return invalid
    return {type:'join',token}
  }
  if(q.has('checkin')||q.has('poi')){
    if(keys.filter(k=>q.has(k)).length!==1)return invalid
    const id=sign(book,q.get('checkin')||q.get('poi'))
    return id?{type:q.has('checkin')?'point':'view',id}:invalid
  }
  if(q.has('shared')||q.has('tour')){
    if(q.has('scene')||q.has('shared')&&q.get('shared')!=='1')return invalid
    const ids=(q.get('tour')||'').split(',')
    const from=q.get('origin')||q.get('gate')||'GATE_NORTH',mode=q.get('mode')||'balanced'
    if(!validMode(mode)||!book.has(from)||ids.length>24||!ids.every(id=>book.has(id))||q.has('gate')&&!gates.includes(q.get('gate')))return invalid
    return {type:'trip',ids,from,mode}
  }
  return null
}
export function timing(book,stops,visits=[]){
  return stops.map((id,i)=>{
    const row=visits?.[i]?.id===id?visits[i]:null
    const stay=Number.isInteger(row?.stay)&&row.stay>=0&&row.stay<=720?row.stay:book.get(id).minutes
    const wait=Number.isInteger(row?.wait)&&row.wait>=0&&row.wait<=120?row.wait:0
    return {id,visitId:/^[A-Za-z0-9_-]{1,70}$/.test(row?.visitId||'')?row.visitId:'v'+i+'-'+id,stay,wait,
      window:/^\d\d:\d\d[-–~]\d\d:\d\d$/.test(row?.window||'')?row.window:''}
  })
}
export function fresh(book,s={}){
  const valid=id=>typeof id==='string'&&book.has(id)
  const ids=a=>Array.isArray(a)&&a.length<=24&&a.every(valid)?a.slice():[]
  return {visits:timing(book,ids(s?.stops),s?.visits),pace:[48,62,78].includes(s?.pace)?s.pace:null,
    buffer:[0,5,10,15].includes(s?.buffer)?s.buffer:0,fixed:s?.fixed===true,
    start:valid(s?.start)?s.start:'GATE_NORTH',confirmed:valid(s?.start)&&s.confirmed===true,
    mode:validMode(s?.mode)?s.mode:'balanced',stops:ids(s?.stops),visited:ids(s?.visited),
    deadline:Number.isSafeInteger(s?.deadline)&&s.deadline>0?s.deadline:0,exit:gates.includes(s?.exit)?s.exit:null,
    lastCheck:Number.isSafeInteger(s?.lastCheck)?s.lastCheck:0}
}
export function arrive(s,id,now=Date.now()){
  if(s.confirmed&&s.start===id&&(s.stops[0]!==id||now-s.lastCheck<5000))return s
  // Complete only the next visit. A repeated lunch stop must survive the first check-in.
  const stops=s.stops[0]===id?s.stops.slice(1):s.stops
  const visits=stops===s.stops?s.visits:s.visits?.slice(1)
  const exit=!stops.length&&id===s.exit?null:s.exit
  return {...s,visits,exit,confirmed:true,start:id,stops,visited:[...s.visited,id].slice(-24),lastCheck:now}
}
export function minutesLeft(s,now=Date.now()){return s.deadline?Math.max(0,Math.ceil((s.deadline-now)/60000)):null}
export class Paths extends Park{
  constructor(data,book){
    super(publicStreets(data));this.book=book;this.unavailable=new Set()
    // The visitor planner uses public thresholds. Keep the engine's actual
    // indoor nodes unchanged for verified step-through and collision replay.
    for(const [id,node] of Object.entries(doors))this.pois[id]={...this.pois[id],nearest_nav_node:node}
  }
  trace(from,ids,mode='balanced'){
    const start=this.book.get(from)
    if(!start||!validMode(mode)||!Array.isArray(ids)||ids.some(id=>!this.book.has(id)||this.unavailable.has(id)))return null
    const route=this.route(start.node,ids.map(id=>this.book.get(id).node),mode)
    return route?{...route,places:[...ids]}:null
  }
  review(state,now=Date.now()){
    const ids=[...state.stops]
    if(state.exit&&state.exit!==(ids.at(-1)||state.start))ids.push(state.exit)
    const route=this.trace(state.start,ids,state.mode)
    if(!route)return null
    let from=state.start,elapsed=0,walk=0
    const summary=timing(this.book,ids,state.visits)
    const visits=ids.map((id,index)=>{
      const r=this.trace(from,[id],state.mode)
      const {wait,stay}=summary[index]
      const walking=Math.ceil(r.meters/Math.min(state.pace||78,state.mode==='stroller'?62:78))
      const row={...summary[index],index,id,walk:walking,meters:r.meters,eta:elapsed+wait+walking}
      elapsed+=stay+walking+wait
      walk+=walking;from=id
      return row
    })
    elapsed+=state.buffer||0
    const left=minutesLeft(state,now)
    return {route,visits,elapsed,walk,left,late:left===null?0:Math.max(0,elapsed-left)}
  }
}

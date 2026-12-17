import { Park, parseIntent, distance } from '../spatial.mjs'
import { bridgePeaks, preferences } from '../services.js'

export const ARCH='BR_01_WHITE_ARCH',TIMBER='BR_02_TIMBER_SLUICE'
export const DOORS={S01:'WORKSHOP_TOFU_DOOR',S02:'WORKSHOP_WINE_DOOR'}
export const INGRESS='GATE_NORTH'
export const MARK='演示模拟态'
export const fareLegend='门票按园区资料估算，体验价供参考，以现场公示为准'
export const segmentKey=(a,b)=>a<b?a+'|'+b:b+'|'+a

export function describeHeight(intent){
  if(intent.ticketed)return '已购票，本次只计算园内支出'
  const lines=[intent.adults+' 名成人 × 60 元']
  if(intent.freeChildren)lines.push(intent.freeChildren+' 名儿童按 1.2 米及以下免大门票')
  if(intent.paidChildren)lines.push(intent.paidChildren+' 名儿童按 30–60 元预留，半价资格待核实')
  if(intent.unknownChildren)lines.push(intent.unknownChildren+' 名儿童身高待确认，按全票预留')
  return lines.join(' · ')
}

export class PurePark extends Park {
  constructor(source){
    const data=structuredClone(source)
    for(const p of data.pois)if(DOORS[p.id]) {
      p.indoorNode=p.nearest_nav_node
      p.nearest_nav_node=DOORS[p.id]
    }
    super(data)
    this.unavailable=new Set()
    this.source=source
  }
  facility(id,closed){
    if(this.bridges[id])return this.setClosed(id,closed)
    if(!this.pois[id]?.is_public)return false
    if(closed)this.unavailable.add(id)
    else this.unavailable.delete(id)
    this.trees.clear()
    return true
  }
  status(id){
    if(this.bridges[id])return this.closed.has(id)?'临时封闭':'开放'
    if(!this.pois[id]?.is_public)return '园务区域'
    return this.unavailable.has(id)?'暂停接待':'开放'
  }
  search(text=''){
    const q=text.trim().toLowerCase()
    return this.data.pois.filter(p=>[p.name,this.rooms[p.id]?.name,p.group,p.id].some(n=>n?.toLowerCase().includes(q)))
  }
  route(start,stops,mode='balanced',position){
    if(!stops.length||stops.some(id=>this.unavailable.has(id)))return null
    const r=super.route(start,stops,mode,position)
    if(!r)return null
    let slopeMeters=0,canopyMeters=0
    for(const e of r.edges){
      const source=e.observation
      if(source?.slope_deg!=null)slopeMeters+=e.length_m*source.ground_support
      if(source?.canopy_ratio!=null)canopyMeters+=e.length_m*source.shade_support
    }
    r.slopeCoverage=Math.min(100,Math.round(100*slopeMeters/(r.meters||1)))
    r.shadeCoverage=Math.min(100,Math.round(100*canopyMeters/(r.meters||1)))
    r.warnings=r.warnings.map(s=>s.includes('已先引导')?'已规划就近下桥，请现场确认可通行方向。':s)
    return r
  }
  itinerary(start,stops,mode='balanced',position){
    const actual=[],notes=[]
    let tail=start
    for(const id of stops){
      if(this.pois[id]&&!this.pois[id].is_public)return null
      let chosen=id
      if(id==='F03'&&!this.route(tail,[id],mode,actual.length?null:position)){
        chosen='COW_OVERLOOK'
        notes.push('牛岛仅确认白拱桥上岛。改到对岸观景点，木栈桥连接摩天轮与临水长廊。')
      }
      if(this.unavailable.has(chosen))return null
      actual.push(chosen)
      tail=this.pois[chosen]?.nearest_nav_node??chosen
    }
    const r=this.route(start,actual,mode,position)
    if(r){r.warnings.unshift(...notes);r.requested=[...stops]}
    return r
  }
  compare(start=INGRESS,stops=['F03','S01']){
    return ['balanced','stroller','shade'].map(mode=>this.itinerary(start,stops,mode))
  }
  plan(text,start=INGRESS,prefs=[],position){
    const t0=performance.now()
    const normalized=text.normalize('NFKC').replace(/(?:小朋友|小童|小宝)/g,'小孩')
      .replace(/(\d+|[一二两三四五])位家长/g,'$1大人')
      .replace(/(\d|[一二三四五])个?娃娃/g,'$1小孩')
    const intent=parseIntent(normalized)
    // One quoted project per request. Never multiply a family workshop by all
    // guests or silently treat a paid project as part of free admission.
    const experiences=[]
    if(/豆腐.{0,8}(?:DIY|体验|手作)|(?:DIY|手作).{0,6}豆腐/i.test(normalized))
      experiences.push({id:'S01',...this.rooms.S01.menu_items[1]})
    if(/封坛|酒坊.{0,5}DIY/i.test(normalized))experiences.push({id:'S02',...this.rooms.S02.menu_items[1]})
    const reserve=experiences.reduce((s,i)=>s+i.price_cny,0)
    const explicit=experiences.map(e=>this.pois[e.id].name).join('、')
    const augmented=reserve ? (Number.isFinite(intent.budget)?'预算'+Math.max(0,intent.budget-reserve)+'元，':'')+normalized+'，'+explicit : normalized
    const proposal=super.plan(augmented,start,prefs.filter(id=>this.status(id)==='开放'),position)
    const actual=experiences.filter(e=>proposal.stops.includes(e.id))
    const subtotal=actual.reduce((s,i)=>s+i.price_cny,0)
    proposal.intent=intent
    proposal.costMin+=subtotal
    proposal.costMax+=subtotal
    proposal.experiences=actual
    for(const item of proposal.items){
      const extra=actual.find(e=>e.id===item.id)
      if(extra){
        item.min+=extra.price_cny;item.max+=extra.price_cny
        item.optional=0
        item.experience=extra.name+' × 1 份'
      }
    }
    if(proposal.costMin>intent.budget||(!proposal.conditional&&proposal.costMax>intent.budget)){
      proposal.route=null
      proposal.stops=[];proposal.items=[];proposal.experiences=[]
      proposal.warnings.push('已选项目超过预算，请减少体验或提高预算。')
    }
    for(const i of experiences)if(!proposal.stops.includes(i.id))
      proposal.warnings.unshift(i.name+' 未计入，请先确认余量或预算。')
    if(/牛岛|F03/.test(text)&&!proposal.stops.includes('F03')&&
       (this.closed.has(ARCH)||intent.mode==='stroller'||this.unavailable.has('F03')))
      proposal.warnings.unshift('牛岛暂不可按此条件上岛，可在平坡对比中查看对岸观景点。')
    proposal.solverMs=Math.round((performance.now()-t0)*100)/100
    return proposal
  }
  async suggest(text,start,config,position){
    // Offline first. An opt-in endpoint may rank public POIs only.
    const local=this.plan(text,start,[],position)
    if(!config?.endpoint||!config?.model)return local
    try{
      const ids=await preferences(config,text,this)
      const r=this.plan(text,start,ids,position)
      r.ranked=ids.length>0
      return r
    }catch{return local}
  }
  referral(from,preferred='S01',mode='balanced'){
    const eligible=[preferred,...Object.keys(DOORS).filter(id=>id!==preferred)]
    for(const id of eligible){
      if(!DOORS[id])continue
      const direct=this.route(from,[id],mode)
      if(!direct)continue
      const via=['S09','S08','F02','W04'].map(stop=>({stop,trip:this.route(from,[stop,id],mode)}))
        .filter(s=>s.trip&&s.trip.meters-direct.meters<=Math.max(24,.12*direct.meters))
        .sort((a,b)=>a.trip.meters-b.trip.meters || a.stop.localeCompare(b.stop))[0]
      const route=via?.trip??direct
      return {id,via:via?.stop??null,extra:Math.round(route.meters-direct.meters),route,
        bridges:route.bridges.map(b=>this.bridges[b].name)}
    }
    return null
  }
  nearestStop(hit,cap=25){
    const list=this.data.pois.filter(p=>p.is_public)
    const p=this.nearest(hit,list)
    if(!p||distance(hit,p.three_pos)>cap)return null
    return p
  }
}

function shiftPlan(park,i,stagger,congested){
  const targets=['S01','S02','S08'].filter(k=>park.status(k)==='开放')
  const end=targets[i%targets.length]
  if(!end)return null
  const rows=[
    ['F03',end],['A04','WATERSIDE_CORRIDOR',end],['W04','S09',end],
    ['COW_OVERLOOK',end],['F02','S08',end],['F03','S09',end]]
  let order=stagger?[i%6,(i+1)%6,(i+2)%6]:[0]
  const avoid=congested&&stagger&&i!==0
  for(const q of order){
    const stops=(avoid?rows[q].map(k=>k==='F03'?'COW_OVERLOOK':k):rows[q])
      .filter((k,j,row)=>j===row.indexOf(k))
    const r=park.itinerary(INGRESS,stops,'balanced')
    if(r&&(!avoid||!r.bridges.includes(ARCH)))return r
  }
  return park.route(INGRESS,[end])
}

export function dispatchTeams(park,{stagger=true,congested=false}={}){
  const reference=new PurePark(park.source)
  const baseline=reference.route(INGRESS,['F03','S01'])
  const before=Array.from({length:6},(_,i)=>({team:i+1,delay:0,route:baseline}))
  const initial=bridgePeaks(before)
  const after=[]
  for(let i=0;i<6;i++){
    const route=shiftPlan(park,i,stagger,congested)
    if(!route)continue
    const record={team:i+1,route,delay:stagger?i*2:0}
    // Check every crossing, including return legs. Delay this cohort until the
    // tail of the preceding class clears; never report an infeasible shift as OK.
    if(stagger)for(;record.delay<45;record.delay++){
      const trial=bridgePeaks(after.concat(record))
      if([...trial].every(([k,n])=>n<=park.bridges[k].capacity_warn))break
    }
    after.push(record)
  }
  const revised=bridgePeaks(after)
  const bridges=park.data.bridges.filter(b=>initial.has(b.id)||revised.has(b.id)||park.closed.has(b.id))
    .map(b=>({id:b.id,name:b.name,before:initial.get(b.id)??0,after:revised.get(b.id)??0,
      threshold:b.capacity_warn,closed:park.closed.has(b.id)}))
  const feasible=after.length===6&&bridges.every(b=>b.after<=(b.closed?0:b.threshold))
  return {before,after,bridges,feasible,stagger,congested,people:300,mark:MARK}
}

export function heat(schedule){
  const counts=new Map()
  for(const row of schedule)for(const n of new Set(row.route.nodes))counts.set(n,(counts.get(n)??0)+50)
  return [...counts].map(([id,people])=>({id,people})).sort((a,b)=>b.people-a.people)
}

export const STAGES=['exposure','detail','navigation','entry']
export function aggregate(events,offer){
  const groups=new Map()
  const byTime=events.filter(e=>e.offer===offer).sort((a,b)=>a.at-b.at||STAGES.indexOf(a.stage)-STAGES.indexOf(b.stage))
  for(const e of byTime) {
    const step=groups.get(e.journey)||0
    if(STAGES[step]===e.stage)groups.set(e.journey,step+1)
  }
  const counts=STAGES.map((_,i)=>Array.from(groups.values()).filter(n=>n>i).length)
  return {counts,rate:counts[0]?Math.round(1000*counts[3]/counts[0])/10:null}
}

export class Campaign {
  constructor(storage,journey){
    this.storage=storage
    this.journey=journey
    this.prefix='yl.pure.v2.'
    this.key=this.prefix+'dispatch'
  }
  get state(){
    try{return JSON.parse(this.storage.getItem(this.key))||{revision:1,preferred:'S01',closed:[],congested:false,stagger:false}}
    catch{return {revision:1,preferred:'S01',closed:[],congested:false,stagger:false}}
  }
  publish(next){
    const prev=this.state
    const revision=prev.revision+Number(next.preferred!==undefined&&next.preferred!==prev.preferred)
    const state={...prev,...next,revision}
    this.storage.setItem(this.key,JSON.stringify(state))
    return state
  }
  offer(id){return this.state.revision+'-'+id}
  record(id,stage,at=Date.now()){
    if(!STAGES.includes(stage)||!DOORS[id])return false
    const offer=this.offer(id)
    const key=[this.prefix+'visit',offer,this.journey,stage].join('.')
    if(this.storage.getItem(key))return false
    this.storage.setItem(key,JSON.stringify({offer,journey:this.journey,stage,at}))
    return true
  }
  report(id){
    const events=[]
    for(let i=0;i<this.storage.length;i++){
      const key=this.storage.key(i)
      if(key?.startsWith(this.prefix+'visit.')){
        try{const value=JSON.parse(this.storage.getItem(key));if(value)events.push(value)}catch{}
      }
    }
    return aggregate(events,this.offer(id))
  }
}

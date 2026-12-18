// Source modules are pinned in vendor/yanxue-pricing-lab/README.md.
import { extractDemandFieldsFromText } from '../vendor/yanxue-pricing-lab/demand-auto-extract.ts'
import { AUDIENCE_PROFILES, inferAudienceProfile, matchResourcesForDemand } from '../vendor/yanxue-pricing-lab/demand-resource-match.ts'
import { entrances, options, stories, journey, nodeOf, legalStops, publicStop, pier } from './tour.mjs'

export const profiles = Object.fromEntries([
  ['visitor','朋友 / 自由行'],
  ...AUDIENCE_PROFILES.map(p => [p.id,p.label])
])

// Only publicly mapped attractions are eligible. Tags describe subjects for
// observation, not a guarantee an activity can be booked or is open today.
export const topics = {
  farm:   ['农耕文化','农耕劳动/采摘体验',/农耕|农事|农田|农具|乡村|采摘|劳动|田园|稻田/,'C02 F07 F08 C04 F02 C01 S01 S03'],
  animals:['萌宠观察','萌宠互动/轻松休闲',/萌宠|宠物|动物|鸟|鹿|羊驼|水豚|小兔|养殖/,'G11 P15 P09 P23 G03 P25 G15 P01 P10 P18 G13 P12 P06 G05 G07 P11'],
  craft:  ['非遗手作','非遗传承/文化手作',/非遗|手艺|工坊|作坊|手作|手工|豆腐|粉条|陶瓷|陶艺|匠/,'S01 S06 S03 S05 S02 S04 S08'],
  nature: ['自然生态','自然科普/生态探究',/自然|科普|生态|湖|湿地|植物|水景|观鸟|荷塘|赏花|林荫|散步/,'P08 F08 P07 G06 G12 P15 G14 C05 F06 G01 P06 C01'],
  photo:  ['拍照打卡','拍照出片/网红打卡',/摄影|拍照|出片|打卡|航拍|风车|牛岛|风景|取景/,'F03 A04 G06 P08 G12 F06 G04 G09 S09 P28 G14 P34'],
  food:   ['田园食育','食育美食/田园烹饪',/饮食|食育|吃饭|美食|食物|烹饪|餐厅|小吃|土灶|午餐/,'C04 S01 S03 F01 S05 P05 F02'],
  arts:   ['人文艺术','书画与建筑',/艺术|书画|人文|美术|书法|戏楼|戏曲|建筑|文化馆/,'S08 S04 S09 S06 F07 C02'],
  rides:  ['游乐探索','游乐设施观察',/游乐|乐园游玩|摩天轮|旋转木马|小火车|游船|碰碰车/,'A04 A15 P17 A14 A11 A12 A03 A10']
}
const fit = {
  visitor:'F03 P08 A04 S01 G06 S08', family:'F03 P08 A04 S01 G11 A15 P09',
  kindergarten:'P09 P01 G03 G06 F03 F08 P08', primary_low:'S01 G11 P15 F07 C02 P08',
  primary_high:'C02 S03 F08 S06 P15 S01', high_school:'S08 S06 F03 C02 F08 A04',
  corporate_relax:'G06 S08 P08 F02 F03 F01', corporate_team:'C02 F03 C05 S03 A04 F07',
  corporate_party:'C02 F07 S08 S04 C04 F08', elderly_leisure:'G06 F06 S08 S04 P08 S09 F07'
}
const nudges={
  S01:'按顺序找一找石磨、大锅和木榨，说说它们各管哪一步。', S06:'从器口看到器足，换个角度观察釉面的反光。',
  P08:'比较湖边树冠和水中倒影，观察波纹怎样改变轮廓。', S03:'想一想粉条是在哪一步变成细长形状的。',
  F03:'从白色围栏向远处望，找出风车、树冠和摩天轮。',A04:'选一个彩色吊舱，观察它怎样沿着轮缘移动。'
}
const profileNotes={
  visitor:'按兴趣串联景点，留出自由探索时间。',family:'亲子同行，可轮流找线索、拍照，再说说各自的发现。',
  kindergarten:'以短时观察为主，站间放慢脚步，预留休息时间。',
  primary_low:'每站找一条线索，用自己的话讲给同伴听。',primary_high:'分组记录现象，选两站比较原理或工序。',
  high_school:'按主题收集图文素材，结束后讨论一项具体发现。',elderly_leisure:'按较慢步速估算，可在行程中段安排休息。',
  corporate_relax:'自由结伴走访，给交流和合影留出时间。',corporate_team:'分组完成观察任务，在下一站交流答案。',
  corporate_party:'从劳动、农具和地方文化中各选一个角度交流。'
}
const words=id=>topics[id][3].split(' ')
const includes=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj,key)
const clock=n=>(n>=1440?'次日 ':'')+String(Math.floor((n%1440)/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
export const label=id=>topics[id][0]
export const activity=(id)=>nudges[id]||stories[id].split(/(?<=[。！？])/u).slice(0,2).join('')
export const walkMode=profile=>['elderly_leisure','kindergarten'].includes(profile)?'stroller':'balanced'
const blockedPrefix=/(?:不要去|不去|不要|不看|不玩|不想去|避开|排除|不想看|跳过|不逛|不喜欢|不想玩)\s*$/

export function nameMatches(park,text){
  const q=text.toUpperCase(), hits=[],omit=new Set()
  for(const id of Object.keys(stories)){
    const aliases=new Set([id,park.name(id),park.pois[id]?.name,...(id===pier?['西门码头','游船码头']:[])])
    for(const s of aliases){
      if(!s||s==='无动力设施')continue
      const at=q.indexOf(s)
      if(at<0)continue
      if(blockedPrefix.test(q.slice(0,at)))omit.add(id)
      else hits.push([id,at])
    }
  }
  return { pins:[...new Set(hits.sort((a,b)=>a[1]-b[1]).map(([id])=>id))].filter(id=>!omit.has(id)),omit:[...omit] }
}

function arabic(s){
  const digit=c=>'零一二三四五六七八九'.indexOf(c==='两'?'二':c)
  const [a,b]=s.split('十')
  if(b===undefined)return [...s].map(digit).join('')
  return String((a?digit(a):1)*10+(b?digit(b):0))
}
function parseClockRange(text){
  const match=text.match(/(上午|早上|中午|下午|晚上)?\s*(\d{1,2})\s*(?:[:：]\s*(\d\d)|[点时]\s*(半|\d{1,2})?分?)\s*[-~～—到至]\s*(上午|早上|中午|下午|晚上)?\s*(\d{1,2})\s*(?:[:：]\s*(\d\d)|[点时]\s*(半|\d{1,2})?分?)/)
  if(!match)return null
  const value=(h,m,part)=>{
    let hour=Number(h)
    if(/下午|晚上/.test(part)&&hour<12)hour+=12
    if(part==='中午'&&hour<6)hour+=12
    return hour*60+(m==='半'?30:Number(m||0))
  }
  const from=value(match[2],match[3]||match[4],match[1])
  let end=value(match[6],match[7]||match[8],match[5]||match[1])
  if(end<from&&!match[5]&&Number(match[6])<12&&from<720)end+=720
  if(end>from)return {minutes:end-from,start:clock(from)}
  return null
}

// Accept the upstream PlannerDemandInput vocabulary and terse visitor prompts.
export function readDemand(park,raw={},base={}){
  const data=typeof raw==='string'?{prompt:raw}:raw
  const prompt=String(data.prompt||'').slice(0,600).trim()
  const t=prompt.normalize('NFKC')
    .replace(/[零一二三四五六七八九十两]{1,3}(?=\s*(?:点|分|个?半小时|小时|口人?))/g,arabic)
    .replace(/(\d+)\s*个?半小时/g,(_,n)=>Number(n)+'.5小时')
  const found=extractDemandFieldsFromText(t)
  const a=data.audienceProfile
  const profile=includes(profiles,a)?a:inferAudienceProfile(data.audience||found.audience,t)||
    (/带娃|亲子|孩子|小孩|全家|一家\d+口|婴儿车/.test(t)?'family':/研学|小学/.test(t)?'primary_low':base.profile||'family')
  const fields=[t,data.specialConstraints,...(Array.isArray(data.planDirections)?data.planDirections:[])].filter(Boolean).join(' ')
  const matches=Object.keys(topics).filter(key=>{
    const m=fields.match(topics[key][2])
    return m&&!blockedPrefix.test(fields.slice(0,m.index))
  })
  const mins=t.match(/(\d+)\s*分钟/)
  const hours=t.match(/(\d+(?:\.\d+)?)个?小时/)
  const range=parseClockRange(t)
  let minutes=Math.round(Number(data.durationHours??found.durationHours??0)*60)
  if(!data.durationHours){
    if(range)minutes=range.minutes
    else if(hours||mins)minutes=Math.round(Number(hours?.[1]||0)*60+Number(mins?.[1]||0))
    else if(/半小时|半个小时/.test(t)&&!/[一二三四五六七八九两\d]个?半/.test(t))minutes=30
  }
  const forcedGate=/西门(?:进|出发|开始|入口)|从西门|^西门/.test(fields)?'GATE_WEST':
    /北门(?:进|出发|开始|入口)|从北门|^北门/.test(fields)?'GATE_NORTH':null
  const mode=/推车|婴儿车|轮椅|少坡|无障碍/.test(fields)?'stroller':
    /林荫|树荫|遮阴|遮荫|遮阳|避晒|避暑|不晒|阴凉/.test(fields)?'shade':walkMode(profile)==='stroller'?'stroller':base.mode||'balanced'
  const {pins,omit}=nameMatches(park,[t,data.specialConstraints].filter(Boolean).join(' '))
  if(!pins.length&&!omit.includes('P08')&&/看湖|湖景|观湖|湖边/.test(fields))pins.push('P08')
  const topicsChosen=matches.length?matches:base.interests||['nature','craft']
  const family=t.replace(/[一二三四五六七八九两十]{1,3}(?=\s*(?:大|小|成人|孩子|儿童))/g,arabic).match(/(\d+)\s*(?:大人?|成人)\s*[,，、+和及 ]*\s*(\d+)\s*(?:小(?!时)|儿童|孩子)/)
  const familyCount=family?Number(family[1])+Number(family[2]):t.match(/(?:一家|全家)\s*(\d+)\s*口/)?.[1]
  return {profile:family&&!a?'family':profile, people:Number(data.peopleCount??familyCount??found.peopleCount??base.people??3),
    minutes:minutes||(base.minutes??120),start:data.startTime||range?.start||found.startTime||base.start||'09:00',
    gate:forcedGate||base.gate||entrances[0],mode,interests:topicsChosen,pins,omit,
    exact:/只去|只逛|只看|只安排|仅去/.test(t)&&pins.length>0}
}

export function validateRequest(d){
  if(!includes(profiles,d.profile)||!entrances.includes(d.gate)||!includes(options,d.mode))throw Error('请选择有效的同行人、入口和路线偏好。')
  if(!Number.isInteger(d.people)||d.people<1||d.people>10000)throw Error('人数应为 1 至 10000 之间的整数。')
  if(!Number.isInteger(d.minutes)||d.minutes<15||d.minutes>720)throw Error('请输入 15 到 720 分钟的园内游览时长。')
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(d.start))throw Error('请填写正确的出发时间。')
  const [h,m]=d.start.split(':').map(Number)
  if(h*60+m+d.minutes>1440)throw Error('本次只安排当天的行程，请缩短时长或提前出发。')
  if(!Array.isArray(d.interests)||!d.interests.length||!d.interests.every(k=>includes(topics,k)))throw Error('至少选择一个感兴趣的主题。')
  return h*60+m
}
export function publicDemand(d){
  return {audience:profiles[d.profile],audienceProfile:d.profile,peopleCount:d.people,
    durationHours:d.minutes/60,startTime:d.start,planDirections:d.interests.map(id=>topics[id][1]),
    prompt:d.interests.map(label).join('、'),seasonOrDate:'',specialConstraints:options[d.mode],useExternalReference:false}
}

function resources(park,d){
  const listing=Object.keys(stories).filter(id=>publicStop(park,id)).map(id=>{
    const themes=Object.keys(topics).filter(k=>words(k).includes(id))
    return {id,scope:'internal_case',title:park.name(id),category:park.pois[id]?.group||'水岸',
      tags:themes.map(k=>topics[k].slice(0,2).join(' ')).join(' '),content:stories[id],themes}
  })
  // The upstream matcher ranks internal cases. Here each case is a public
  // POI and its narration. No staff documents or warehouse records are read.
  const input={...publicDemand(d),customKeywords:d.interests.map(label)}
  const {internalCases}=matchResourcesForDemand(input,listing,[])
  const scores=new Map(internalCases.map(o=>[o.id,o.score]))
  const favorites=fit[d.profile].split(' ')
  const list=listing.map(({id,themes})=>{
    const matched=d.interests.filter(k=>themes.includes(k))
    const preferred=favorites.indexOf(id)
    const best=Math.min(...matched.map(k=>words(k).indexOf(id)))
    const score=5+(preferred<0?0:10-preferred*.7)+Math.max(0,6-best*.8)+
      Math.min(7,(scores.get(id)||0)/5)+(matched.length>1?1:0)
    return {id,score,matched}
  })
  return list.filter(p=>p.matched.length&&!d.omit?.includes(p.id)).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))
}
function walking(park,d){
  const slow=['kindergarten','elderly_leisure'].includes(d.profile)
  const pace=slow?48:d.mode==='stroller'||d.people>35?62:78
  const cache=new Map()
  return (from,id)=>{
    const key=from+'/'+id
    if(cache.has(key))return cache.get(key)
    const r=park.route(from,[id],d.mode)
    const part=r?{meters:r.meters,walk:Math.ceil(r.meters/pace)}:null
    cache.set(key,part)
    return part
  }
}
function duration(park,d,id){
  const stay=park.pois[id]?.stay_min||15
  if(d.profile==='kindergarten')return Math.min(20,stay)
  if(['primary_low','primary_high','high_school'].includes(d.profile))return Math.max(20,stay)
  return stay
}
function pause(d,elapsed,previous){
  if(!elapsed)return d.people>35?10:0
  const interval=['kindergarten','elderly_leisure'].includes(d.profile)?60:95
  return elapsed-previous>=interval?10:0
}

export function schedule(park,d,ids,overrides={}){
  const start=validateRequest(d)
  if(!Array.isArray(ids)||ids.length===0||ids.length>8||legalStops(park,ids).length!==ids.length)
    throw Error('需要一至八个不同的游客景点。')
  const route=d.origin?park.route(d.origin,ids,d.mode):journey(park,d.gate,ids,d.mode)
  if(!route)throw Error('当前路线无法连通，请改变入口、通行偏好或站点。')
  const walkPart=walking(park,d)
  let elapsed=0,prior=d.origin||d.gate,previous=0,walkingMinutes=0,breakMinutes=0
  const rows=ids.map(id=>{
    const {walk,meters}=walkPart(prior,id)
    const wait=pause(d,elapsed,previous)
    if(wait)previous=elapsed+wait
    const leave=elapsed+wait
    const stay=overrides[id]??duration(park,d,id)
    if(!Number.isInteger(stay)||stay<1||stay>720)throw Error('每站停留时长应在 1 至 720 分钟之间。')
    const arrive=leave+walk
    elapsed=arrive+stay
    walkingMinutes+=walk
    breakMinutes+=wait
    prior=nodeOf(park,id)
    const theme=d.interests.find(k=>words(k).includes(id))
    return {id,title:id===pier?'西门游船码头路口':park.name(id),walk,meters,wait,stay,arrive:clock(start+arrive),until:clock(start+elapsed),
      tag:theme?label(theme):'指定景点',activity:activity(id)}
  })
  const home=d.exit?walkPart(prior,d.exit):null
  if(d.exit&&!home)throw Error('无法在当前通行条件下抵达指定出口。')
  elapsed+=(home?.walk||0)+(d.buffer||0)
  walkingMinutes+=home?.walk||0
  const slack=d.minutes-elapsed
  const covered=new Set(ids.flatMap(id=>d.interests.filter(k=>words(k).includes(id))))
  const missed=d.interests.filter(k=>!covered.has(k)).map(label)
  return {d,route,rows,home,elapsed,slack,walkingMinutes,breakMinutes,missed,
    finish:clock(start+elapsed),deadline:clock(start+d.minutes),guidance:profileNotes[d.profile]}
}

// Diverse high-scoring routes within a hard time budget. State is bounded
// independently of group size, without enumerating every permutation.
export function recommendations(park,d){
  validateRequest(d)
  const pins=d.pins||[]
  if(legalStops(park,pins).length!==pins.length)throw Error('请只指定一至八个不同的公开景点。')
  const ordered=pins.length?schedule(park,d,pins):null
  if(ordered&&(d.exact||ordered.slack<=0||pins.length===8))return [ordered]
  const pool=resources(park,d)
  const nextPart=walking(park,d)
  const seed={stops:[],from:d.origin||d.gate,minutes:0,rest:0,score:0,seen:[],meters:0}
  const all=[]
  // Explicit stops come first, in the requested order, even if a detour would score higher.
  let beam=[seed]
  for(let depth=0;depth<8;depth++){
    const options=pins[depth]?[{id:pins[depth],score:22,matched:d.interests.filter(k=>words(k).includes(pins[depth]))}]:pool
    const next=[]
    for(const item of beam)for(const spot of options){
      const {id,matched}=spot
      if(item.stops.includes(id))continue
      const leg=nextPart(item.from,id)
      if(!leg)continue
      const wait=pause(d,item.minutes,item.rest)
      const minutes=item.minutes+leg.walk+wait+duration(park,d,id)
      const home=d.exit?nextPart(nodeOf(park,id),d.exit):null
      if(d.exit&&!home||minutes+(home?.walk||0)+(d.buffer||0)>d.minutes)continue
      const seen=[...new Set([...item.seen,...matched])]
      const novelty=seen.length-item.seen.length
      const score=item.score+spot.score+novelty*26-leg.walk*(d.profile==='elderly_leisure'?2.1:1.15)
      next.push({stops:[...item.stops,id],from:nodeOf(park,id),minutes,seen,
        rest:wait?item.minutes+wait:item.rest,score,meters:item.meters+leg.meters})
    }
    if(!next.length)break
    const rank=s=>s.score+Math.min(s.minutes,d.minutes*.84)*.23
    next.sort((a,b)=>rank(b)-rank(a)||a.meters-b.meters)
    beam=next.slice(0,40)
    if(depth+1>=pins.length)all.push(...beam)
  }
  if(!all.length){
    if(ordered)return [ordered]
    throw Error('当前时长不够走到景点并完成停留。请多留一些时间，或更换入口和主题。')
  }
  const score=s=>s.score+Math.min(s.minutes,d.minutes*.84)*.23-Math.max(0,s.minutes-d.minutes*.94)*.6
  all.sort((a,b)=>score(b)-score(a)||a.meters-b.meters)
  const best=all[0]
  const main=compactOrder(park,d,best.stops,pins.length,nextPart)
  const choices=[main]
  const light=all.filter(s=>s.meters+10<main.route.meters&&s.minutes<=main.elapsed&&s.stops.length>=Math.max(1,best.stops.length-2))
    .sort((a,b)=>(score(b)-b.meters*.12)-(score(a)-a.meters*.12))[0]
  if(light){
    const alternative=compactOrder(park,d,light.stops,pins.length,nextPart)
    if(alternative.route.meters+10<main.route.meters&&alternative.elapsed<=main.elapsed)choices.push(alternative)
  }
  return choices
}

// Shortest open walk through this station set. Never rearrange a visitor's
// named prefix, an edited itinerary or a plan imported from the study tool.
function compactOrder(park,d,ids,locked,leg){
  const initial=schedule(park,d,ids)
  if(ids.length-locked<2)return initial
  const lead=ids.slice(0,locked),tail=ids.slice(locked)
  const memo=new Map()
  function solve(from,mask){
    if(!mask)return {cost:d.exit?leg(from,d.exit)?.meters??Infinity:0,list:[]}
    const key=from+'/'+mask
    if(memo.has(key))return memo.get(key)
    let best={cost:Infinity,list:[]}
    for(let i=0;i<tail.length;i++){
      if(!(mask&(1<<i)))continue
      const id=tail[i],segment=leg(from,id)
      if(!segment)continue
      const rest=solve(nodeOf(park,id),mask^(1<<i))
      const cost=rest.cost+segment.meters
      if(cost<best.cost)best={cost,list:[id,...rest.list]}
    }
    memo.set(key,best)
    return best
  }
  const result=solve(locked?nodeOf(park,lead.at(-1)):d.origin||d.gate,(1<<tail.length)-1)
  if(!Number.isFinite(result.cost))return initial
  const short=schedule(park,d,[...lead,...result.list])
  return short.slack>=0&&short.route.meters<initial.route.meters?short:initial
}

export function exportTrip(trip){
  const {d,rows}=trip
  const demand=publicDemand(d)
  const docTitle='永联农耕园 · '+d.interests.map(label).join('与')+'之旅'
  const plan={docTitle,subtitle:'游客参考行程',meta:{audience:demand.audience,peopleCount:d.people,
    totalDuration:d.minutes+'分钟',seasonOrDate:'',parkLocation:'永联江南农耕文化园'},
    schedule:rows.map(r=>({timeRange:r.arrive+'-'+r.until,duration:r.stay+'分钟',
      activityName:r.tag,location:r.title==='无动力设施'?r.id:r.title,goalAndContent:r.activity,supportNotes:'步行约 '+r.walk+' 分钟'})),
    sections:[],materials:[],safetyPlan:[],landingChecks:[],knowledgeSources:[]}
  return {demand,plan,guide:{version:1,gate:d.gate,mode:d.mode,interests:d.interests,stops:trip.route.stops}}
}

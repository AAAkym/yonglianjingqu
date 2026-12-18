import {readDemand,recommendations,profiles,topics} from '../trip-planner.mjs'
import {timing,validMode,gates,minutesLeft} from './core.mjs'
import {intent} from './intent.mjs'
import study from './routes.json' with {type:'json'}

export const cards=study.routes
export const cardVersion=study.version
export const profileMenu=profiles
export const interests=Object.fromEntries(Object.entries(topics).map(([k,v])=>[k,v[0]]))
export const exitOptions={'':'不指定出口',GATE_NORTH:'回到北门',GATE_WEST:'回到西门'}
export function parseRequest(paths,s,text='',profile={}){
 const left=minutesLeft(s)
 const base={profile:profile.profile||'visitor',mode:profile.mode||s.mode,interests:profile.interests||['nature','craft'],
   minutes:left===null?90:Math.max(0,left),people:1}
 const d=readDemand(paths,text,base)
 const countKnown=/(?:[0-9零一二三四五六七八九十两]+\s*(?:个?人|口|位|大人?\s*[、，,+和及 ]*\s*[0-9零一二三四五六七八九十两]+\s*小(?!时)|名))/.test(text.normalize('NFKC'))
 if(d.profile==='family'&&!countKnown&&d.people===1)d.people=2
 const guess=intent({text,memory:{profile}},paths.book)
 const alternate=guess.ambiguous?[]:guess.ids.filter(id=>paths.pois[id]?.is_public)
 const pins=[...new Set([...d.pins,...alternate])].filter(id=>!d.omit.includes(id))
 const exit=/西门(?:出园|离园|结束)|回(?:到)?西门/.test(text)?'GATE_WEST':/北门(?:出园|离园|结束)|回(?:到)?北门/.test(text)?'GATE_NORTH':s.exit||''
 const from=/从西门|西门出发/.test(text)?'GATE_WEST':/从北门|北门出发/.test(text)?'GATE_NORTH':s.start
 return {...d,countKnown,start:'00:00',from,exit,buffer:exit?5:0,pins,
  omit:[...new Set([...d.omit,...(profile.omit||[])])],rain:/下雨|雨天|室内|避雨/.test(text),
  explicitTime:/\d+\s*(小时|分钟)|半小时/.test(text),
  conflict:guess.ambiguous&&guess.type==='clarify',prompt:text}
}
export function suggest(paths,state,request){
 const d={...request}
 if(!paths.book.has(d.from)||d.exit&&!gates.includes(d.exit))throw Error('请重新选择公开起点和出口。')
 if(d.conflict)throw Error('园里有多个同名地点，请在“找地点”选择具体区域。')
 d.origin=paths.book.get(d.from).node
 d.gate=gates.includes(d.from)?d.from:'GATE_NORTH'
 d.start='00:00'
 d.buffer=d.exit?5:0
 if(d.minutes<15)throw Error('剩余时间不足 15 分钟。建议先查看出口路线，或调整可用时间。')
 const ignored=new Set([...d.omit,...paths.unavailable])
 for(const id of [...state.visited,d.from])if(!d.pins.includes(id))ignored.add(id)
 if(d.rain){
  for(const o of paths.book.values())if(!o.indoor)ignored.add(o.id)
  if(d.pins.some(id=>!paths.book.get(id)?.indoor))throw Error('指定站点未核实可入室，无法保证避雨。可改选豆腐坊或酒坊。')
  d.interests=['craft']
 }
 if(d.pins.some(id=>ignored.has(id)))throw Error('指定地点不可用，请先调整所选地点。')
 d.omit=[...ignored]
 let trips
 try{trips=recommendations(paths,d)}catch(e){
   if(d.rain)throw Error('未找到时间内可达的已确认室内点。请先在现场找合适的避雨处。')
   throw e
 }
 const pace=['kindergarten','elderly_leisure'].includes(d.profile)?48:d.people>35?62:null
 return trips.map(t=>{
  const stops=t.rows.map(x=>x.id)
  const visits=timing(paths.book,stops,t.rows.map((r,i)=>({...r,visitId:'plan-'+i+'-'+r.id})))
  const proposed={...state,visits,start:d.from,confirmed:state.confirmed&&d.from===state.start,mode:d.mode,stops,
    pace,deadline:0,buffer:d.buffer,exit:d.exit||null,fixed:false}
  const summary=paths.review(proposed)
  if(!summary)throw Error('当前路况无法完成这条行程。')
  return {proposed,summary,slack:d.minutes-summary.elapsed,guidance:t.guidance,rows:t.rows,missed:t.missed}
 })
}
// Imports are pure data. Unknown locations cannot be silently replaced or skipped.
export function fromDocument(input,book){
 const schedule=input?.plan?.schedule||input?.schedule
 if(!Array.isArray(schedule)||schedule.length<1||schedule.length>24)throw Error('请选择包含 1 至 24 次到访的研学方案 JSON。')
 if(input.guide?.stops&&(!Array.isArray(input.guide.stops)||input.guide.stops.length!==schedule.length))throw Error('导览编号与行程表行数不一致。')
 const visits=schedule.map((r,i)=>{
  const name=typeof r.location==='string'?r.location.trim().slice(0,60):''
  const provided=input.guide?.stops?.[i]||r.targetId||''
  if(provided&&!book.has(provided))throw Error('第 '+(i+1)+' 站不是公开地点，请先核对导出内容。')
  const candidates=[...book.values()].filter(o=>o.name===name||o.id===name.toUpperCase())
  const id=provided?candidates.find(x=>x.id===provided)?.id:candidates.length===1?candidates[0].id:null
  const m=/^(\d{1,3})\s*分钟$/.exec(String(r.duration||''))
  const stay=m&&Number(m[1])<=720?Number(m[1]):null
  return {id:id||null,visitId:'import-'+(i+1),location:name||'未注明地点',options:provided?[]:candidates.map(x=>x.id),
    stay,window:/^\d\d:\d\d[-–~]\d\d:\d\d$/.test(r.timeRange)?r.timeRange:''}
 })
 return {name:'导入的研学行程',id:'file',mode:validMode(input.guide?.mode)?input.guide.mode:'balanced',visits}
}
export function resolveCard(card,selection,paths,state){
 const visits=card.visits.map((v,i)=>{
  const id=v.id||selection[i]
  if(!id||!paths.book.has(id)||!v.id&&!v.options.includes(id))throw Error('第 '+(i+1)+' 站还没有核实落点。')
  if(paths.unavailable.has(id))throw Error('第 '+(i+1)+' 站临时暂停，无法导入整条路线。')
  return {...v,id}
 })
 const stops=visits.map(x=>x.id)
 const s={...state,stops,mode:card.mode,visits:timing(paths.book,stops,visits),pace:null,deadline:0,exit:null,buffer:0,fixed:true}
 const summary=paths.review(s)
 if(!summary)throw Error('至少有一段无法通过。已保留原路线。')
 return {proposed:s,summary}
}
export function shorter(paths,s){
 if(s.fixed||!s.stops.length)return null
 const curr=paths.review(s)
 const variants=[]
 for(let i=0;i<s.stops.length;i++){
  const drop=xs=>xs?.filter((_,k)=>k!==i)
  const state={...s,stops:drop(s.stops),visits:drop(s.visits)}
  if(!state.stops.length&&!state.exit)continue
  const r=paths.review(state)
  if(r&&(!curr||r.elapsed<curr.elapsed))variants.push({i,state,summary:r})
 }
 return variants.sort((a,b)=>a.summary.late-b.summary.late||b.summary.elapsed-a.summary.elapsed)[0]||null
}

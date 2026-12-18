import {publicStop,legalStops,nodeOf,entrances,options} from '../tour.mjs'
import {validateTrip} from './trails.mjs'

export const key='yl-journey-v2'
export const validPoint=(p,id)=>entrances.includes(id)||publicStop(p,id)
export function validRoute(p,origin,ids,mode='balanced'){
  if(!validPoint(p,origin)||!Array.isArray(ids)||!ids.length||!ids.every(id=>validPoint(p,id))||!Object.hasOwn(options,mode))return null
  const r=p.itinerary(nodeOf(p,origin),ids,mode)
  return r?.stops.length===ids.length&&r.stops.every((k,i)=>k===ids[i])?r:null
}
export const duration=(park,id)=>Math.max(0,Number(park.pois[id]?.stay_min) || (publicStop(park,id)?10:0))
export const clockMinute=n=>String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
export function timeline(park,from,stops,mode,start=0){
  let minutes=start,meters=0
  const rows=[]
  for(const id of stops){
    const leg=validRoute(park,from,[id],mode)
    if(!leg)return null
    const stay=duration(park,id)
    minutes+=leg.walkMin
    const arrive=clockMinute(minutes)
    minutes+=stay
    rows.push({id,arrive,until:clockMinute(minutes),walk:leg.walkMin,stay,meters:leg.meters})
    meters+=leg.meters
    from=id
  }
  return {rows,elapsed:minutes-start,finish:clockMinute(minutes),meters}
}

// At most eight stops. Each (set,last) needs only the quickest feasible path.
// Start and destination use public IDs, never user-provided coordinates.
export function fitTrip(park,{from,stops,mode='balanced',minutes=120,rest=0,first=null,exit=null,start=0}){
  const ids=legalStops(park,stops)
  if(!validPoint(park,from)||!Array.isArray(stops)||ids.length!==stops.length||
    !Object.hasOwn(options,mode)||!Number.isFinite(minutes)||minutes<0||minutes>1440||
    !Number.isFinite(rest)||rest<0||rest>minutes||first&&!ids.includes(first)||exit&&!entrances.includes(exit))return null
  const paths=new Map(),n=ids.length,max=1<<n,states=Array.from({length:max},()=>new Map())
  const edge=(a,b)=>{
    const k=a+'|'+b
    if(!paths.has(k))paths.set(k,validRoute(park,a,[b],mode))
    return paths.get(k)
  }
  states[0].set(from,{last:from,used:rest,length:0,stops:[]})
  let best=null
  for(let mask=0;mask<max;mask++)for(const state of states[mask].values()){
    const back=exit?edge(state.last,exit):null
    const time=state.used+(back?.walkMin||0),distance=state.length+(back?.meters||0)
    if((!first||state.stops[0]===first)&&(!exit||back)&&time<=minutes){
      const diff=best?state.stops.length-best.stops.length:1
      if(diff>0||diff===0&&(time<best.time||time===best.time&&distance<best.distance))
        best={stops:state.stops,time,distance,exit,back}
    }
    for(let i=0;i<n;i++){
      const id=ids[i],bit=1<<i
      if(mask&bit||(!mask&&first&&id!==first))continue
      const route=edge(state.last,id)
      if(!route)continue
      const used=state.used+route.walkMin+duration(park,id),length=state.length+route.meters
      if(used>minutes)continue
      const target=states[mask|bit],old=target.get(id)
      if(!old||used<old.used||used===old.used&&length<old.length)
        target.set(id,{last:id,used,length,stops:[...state.stops,id]})
    }
  }
  if(!best)return null
  const schedule=timeline(park,from,best.stops,mode,start+rest)
  return {...best,rest,minutes,from,mode,rows:schedule.rows,finish:clockMinute(start+best.time),
    omitted:ids.filter(id=>!best.stops.includes(id))}
}

// Use a real deadline only after the visitor explicitly sets remaining time.
export function minutesLeft(trip,now=Date.now()){
  if(trip?.deadline)return Math.min(720,Math.max(0,Math.ceil((trip.deadline-now)/60000)))
  return trip?.minutes||trip?.elapsed||null
}
export function remainingPlan(park,trip,origin,stops,mode,start){
  const rest=trip?.rest||0,exit=trip?.exit||null
  const route=timeline(park,origin,stops,mode,start+rest)
  if(!route)return null
  const back=exit?validRoute(park,stops.at(-1)||origin,[exit],mode):null
  if(exit&&!back)return null
  const elapsed=rest+route.elapsed+(back?.walkMin||0)
  return {origin,mode,stops,rows:route.rows,rest,exit,elapsed,finish:clockMinute(start+elapsed),
    minutes:trip?.minutes||elapsed,deadline:trip?.deadline||null}
}

export function restoreState(p,raw){
  try{
    const x=JSON.parse(raw)
    if(!x||x.version!==2)return null
    const state={version:2,confirmed:validPoint(p,x.confirmed)?x.confirmed:null,
      visited:legalStops(p,x.visited),skipped:legalStops(p,x.skipped),savedAt:Number(x.savedAt)||0}
    if(!x.trip)return state
    const data=validateTrip(p,x.trip)
    if(!data||!Number.isInteger(x.station)||x.station<0||x.station>=data.stops.length)return state
    state.trip={...data,origin:validPoint(p,x.trip.origin)?x.trip.origin:data.gate,
      title:typeof x.trip.title==='string'?x.trip.title.slice(0,60):'',exit:entrances.includes(x.trip.exit)?x.trip.exit:null,
      deadline:Number.isSafeInteger(x.trip.deadline)&&x.trip.deadline>0?x.trip.deadline:null,
      rest:Math.min(120,Math.max(0,+x.trip.rest||0)),elapsed:Math.min(1440,Math.max(0,+x.trip.elapsed||0)),
      finish:/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x.trip.finish)?x.trip.finish:'',minutes:Math.min(1440,Math.max(0,+x.trip.minutes||0))}
    state.station=x.station
    state.arrived=x.arrived===true&&x.preview!==true
    state.progress=Number.isFinite(x.progress)&&x.progress>0?x.progress:0
    return state
  }catch{return null}
}

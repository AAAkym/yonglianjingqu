import qrcode from '../../vendor/qrcode-generator/qrcode.mjs'
import {entrances,nodeOf,pier,publicStop} from '../tour.mjs'
import {validateTrip} from './trails.mjs'

const aliases={N:'GATE_NORTH',W:'GATE_WEST',M:pier}
export function signCode(id){
  return Object.keys(aliases).find(k=>aliases[k]===id)||id
}
export function pointAllowed(park,id){
  return typeof id==='string' && (entrances.includes(id) ? !!park.nodes[id] : publicStop(park,id)&&!park.unavailable?.has(id))
}
export function signId(park,raw){
  const code=String(raw??'').normalize('NFKC').trim().toUpperCase()
  const id=Object.hasOwn(aliases,code)?aliases[code]:code
  return pointAllowed(park,id)?id:null
}

// Share a route snapshot, never the original trip object, memories, voice
// history, identity or an automatically inferred position.
export function shareSnapshot(park,input){
  const t=validateTrip(park,input)
  if(!t)return null
  const {gate,mode,stops,voice}=t
  const trip={gate,mode,stops,voice}
  if(input.origin&&input.origin!==gate){
    if(!pointAllowed(park,input.origin))return null
    trip.origin=input.origin
  }
  return trip
}
export function previewRoute(park,trip){
  if(!trip)return null
  const r=park.itinerary(nodeOf(park,trip.origin||trip.gate),trip.stops,trip.mode)
  if(!r||r.stops.length!==trip.stops.length||r.stops.some((s,i)=>s!==trip.stops[i]))return null
  return r
}

// A LAN invite may contain the short-lived pairing token. Never inherit
// arbitrary query strings, debug flags or route data from the current tab.
export function encodeFieldLink(park,base,item){
  const url=new URL(base)
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw Error('请检查手机联动地址。')
  const invite=url.searchParams.get('pair')
  url.hash=''
  url.search=''
  if(invite)url.searchParams.set('pair',invite)
  if(item?.type==='point'&&pointAllowed(park,item.id))url.searchParams.set('checkin',item.id)
  else{
    const t=item?.type==='trip'&&shareSnapshot(park,item.trip)
    if(!t)throw Error('点位或路线不可用。')
    url.searchParams.set('shared','1')
    url.searchParams.set('tour',t.stops.join(','))
    url.searchParams.set('gate',t.gate)
    if(t.origin)url.searchParams.set('origin',t.origin)
    url.searchParams.set('mode',t.mode)
    url.searchParams.set('voice',t.voice?'1':'0')
  }
  return url.href
}

export const fieldKeys=['checkin','shared','tour','gate','origin','mode','voice']
export function decodeFieldLink(park,q){
  if(!q.has('checkin')&&!q.has('shared'))return null
  const invalid={type:'invalid'}
  if(fieldKeys.some(k=>q.getAll(k).length>1))return invalid
  if(q.has('checkin')){
    if(fieldKeys.slice(1).some(k=>q.has(k)))return invalid
    const id=signId(park,q.get('checkin'))
    return id?{type:'point',id}:invalid
  }
  if(q.get('shared')!=='1'||!['1','0'].includes(q.get('voice'))||!q.get('tour')||q.get('tour').length>180)return invalid
  const trip=shareSnapshot(park,{stops:q.get('tour').split(','),gate:q.get('gate'),
    mode:q.get('mode'),origin:q.get('origin'),voice:q.get('voice')==='1'})
  return trip?{type:'trip',trip}:invalid
}

export function decodeFieldInput(park,text){
  if(typeof text!=='string'||text.length>2048)return null
  const id=signId(park,text)
  if(id)return {type:'point',id}
  // Never navigate to or fetch a scanned URL. A recognised payload still
  // needs the visitor's explicit confirmation in the current session.
  try{
    const u=new URL(text)
    if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return null
    return decodeFieldLink(park,u.searchParams)
  }catch{return null}
}

export function qrPattern(url){
  if(!url||url.length>1024)throw Error('分享地址过长，请改用短码。')
  const qr=qrcode(0,'M')
  qr.addData(url,'Byte')
  qr.make()
  const n=qr.getModuleCount(),size=n+8
  const black=[]
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))black.push([c+4,r+4])
  const path=black.map(([x,y])=>'M'+x+' '+y+'h1v1h-1z').join('')
  const svg='<svg class="fl-qr" role="img" aria-label="永联导览二维码" viewBox="0 0 '+size+' '+size+'" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="#101c2c" d="'+path+'"/></svg>'
  return {size,black,svg}
}

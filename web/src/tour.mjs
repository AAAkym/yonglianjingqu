import stories from '../public/field/stories.json' with {type:'json'}
export {stories}
export const pier='WEST_PIER_HUB'
export const entrances=['GATE_NORTH','GATE_WEST']
export const options={balanced:'均衡',stroller:'推车少坡',shade:'优先林荫'}
export const storeKey='yl-field-stops-v1'
export const recommended=['A04','F03','P08','S01']
export const shots=[
 ['island','牛岛与白拱桥','F03'],['wheel','风车与摩天轮','A04'],['quay','西门码头',pier],
 ['lake','林梢望湖','P08'],['canal','作坊水巷','S01']
]
export function publicStop(park,key){
  return typeof key==='string'&&Object.hasOwn(stories,key)&&
    (park.pois[key]?.is_public===true||(key===pier&&!!park.nodes[key]))
}
export function legalStops(park,steps){
  if(!Array.isArray(steps))return []
  return [...new Set(steps.filter(id=>publicStop(park,id)))].slice(0,8)
}
export function saved(park){
  try{return legalStops(park,JSON.parse(localStorage.getItem(storeKey)||'[]'))}catch{return []}
}
export function save(park,steps){
  const ids=legalStops(park,steps)
  try{localStorage.setItem(storeKey,JSON.stringify(ids))}catch{}
  return ids
}
export function skyShot(id){return shots.find(row=>row[2]===id)?.[0]}
export function nodeOf(park,id){return park.pois[id]?.nearest_nav_node??id}
export function parseTrip(park,query){
  if(!query.has('tour'))return null
  const raw=query.get('tour').split(',')
  const stops=legalStops(park,raw)
  const gate=query.get('gate')||entrances[0]
  const mode=query.get('mode')||'balanced'
  const start=query.get('begin')||'walk'
  if(!stops.length||raw.length!==stops.length||!entrances.includes(gate)||!Object.hasOwn(options,mode)
    || !['land','walk'].includes(start))return false
  return {stops,gate,mode,start,narrate:query.get('voice')!=='0'}
}
export function linkTo(stops,gate,mode,start='walk',voice=true){
  return './?'+new URLSearchParams({tour:stops.join(','),gate,mode,begin:start,voice:voice?'1':'0'})
}
export function placeInfo(park,id,pos){
  const poi=park.pois[id]
  const p=pos??park.nodes[nodeOf(park,id)].three
  const dist=poi?Math.round(Math.hypot(p[0]-poi.three_pos[0],p[2]-poi.three_pos[2])):0
  return {title:park.name(id),node:park.name(nodeOf(park,id)),dist,
    note:!poi?'码头路口':poi.walkin_interior?'室内讲解点':dist>18?'观赏入口 · 距图标约 '+dist+' 米':'景点附近'}
}
export function journey(park,gate,ids,mode){
  const safe=legalStops(park,ids)
  if(!safe.length||safe.length!==ids.length||!entrances.includes(gate)||!Object.hasOwn(options,mode))return null
  const route=park.route(gate,safe,mode)
  if(!route)return null
  let start=gate,total=0
  const legs=[]
  for(const id of safe){
    const r=park.route(start,[id],mode)
    if(!r)return null
    total+=r.meters
    legs.push({id,node:nodeOf(park,id),meters:r.meters,end:total,bridges:r.bridges})
    start=nodeOf(park,id)
  }
  return {...route,legs}
}
export function guideError(code){
  return ({
    invalid:'请只输入游览问题，避免填写密钥、电话或其他个人信息。',
    busy:'提问较多，请稍后再试。',auth:'DeepSeek 验证未通过，需要在本机更新密钥。',balance:'DeepSeek 账户余额不足。',
    timeout:'DeepSeek 回复超时。',bad_response:'模型回复不完整。',offline:'本机暂未连接 DeepSeek。',model:'当前模型暂不可用。'
  })[code]||'AI 服务暂时不可用。'
}
export async function guideAsk(text,focus,stops,signal){
  if(!text.trim()||text.length>600||/(?:sk-[A-Za-z0-9_-]{12,}|bearer\s+[a-z0-9_.-]{10,})/i.test(text))throw Error('invalid')
  const response=await fetch('./api/guide/ask',{method:'POST',redirect:'error',
    signal:AbortSignal.any([signal,AbortSignal.timeout(28000)]),
    headers:{'Content-Type':'application/json','X-Park-Guide':'1'},body:JSON.stringify({text,focus,stops})})
  const result=await response.json().catch(()=>({error:'offline'}))
  if(!response.ok||!result.reply||!Array.isArray(result.stops))throw Error(result.error||'bad_response')
  return result
}
export function escapeText(s){
  return String(s??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]))
}

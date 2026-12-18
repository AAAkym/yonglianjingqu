// Only manually checked, short-lived announcements are accepted. A cancelled
// show never implies that access to its building or plaza has changed.
export const events={S09:'戏楼演出',S01:'豆腐制作演示',S02:'酿造工艺演示'}
export const origins={sign:'门前告示',desk:'游客中心回复',announcement:'园方公告',host:'现场工作人员回复'}
export const changes={next:'场次预告',cancel:'本场取消',pause:'活动暂停'}
export const localTime=ms=>new Date(ms+8*3600000).toISOString().slice(5,16).replace('T',' ')
export function normalizeNotice(id,raw,now){
 if(!Object.hasOwn(events,id)||!raw||!Object.hasOwn(changes,raw.status)||!Object.hasOwn(origins,raw.source))return null
 const {status,source}=raw
 if(typeof source!=='string'||typeof status!=='string')return null
 if(status==='pause'){
   if(![30,60,120,240].includes(raw.duration))return null
   return {id,status,source,checked:now,until:now+60000*raw.duration}
 }
 if(!Number.isSafeInteger(raw.at)||raw.at<=now||raw.at>now+86400000)return null
 return {id,status,source,checked:now,at:raw.at,until:raw.at}
}
export function currentNotice(paths,id,now=Date.now()){
 const n=paths.notices?.get(id)
 return n&&n.until>now?n:null
}
export function summary(n){
 return events[n.id]+' · '+(n.at?localTime(n.at)+' ':'')+changes[n.status]
}
export function provenance(n){
 return '本机登记 · '+origins[n.source]+' · '+localTime(n.checked)+' 更新 · '+localTime(n.until)+' 失效'
}
export function noticeReply(n){
 return summary(n)+'。'+provenance(n)+'。活动安排与场所通行分开记录，请留意现场变化。'
}

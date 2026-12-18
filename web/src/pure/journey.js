import {action,chip,esc,fine,group,htmlButton as button,meters,pair} from './content.js'
import {entrances,options,publicStop,nodeOf,stories} from '../tour.mjs'
import {key,fitTrip,restoreState,minutesLeft,remainingPlan,validPoint,validRoute} from './journey-core.mjs'
import {photos} from './trails.mjs'
import {icon} from './icons.js'

const $=id=>document.getElementById(id)
const time=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()}
const gates={GATE_NORTH:'北门',GATE_WEST:'西门'}
const row=(act,name,hint,id='')=>button(act,'<span><strong>'+esc(name)+'</strong><small>'+esc(hint)+'</small></span>'+icon('next'),id,'visit-row')
export class Journey{
 constructor(v){
  this.v=v;this.g=v.g;this.p=v.p
  this.visited=[];this.skipped=[]
  this.read()
  if(!v.fieldMode){
    window.addEventListener('pagehide',()=>this.record())
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.record()})
  }
 }
 read(){
  let saved
  try{saved=restoreState(this.p,localStorage.getItem(key))}catch{}
  this.last=saved
  this.confirmed=saved?.confirmed
  this.visited=saved?.visited||[]
  this.skipped=saved?.skipped||[]
 }
 record(clear=false){
  const v=this.v,t=clear?null:v.trip
  if(!clear&&!t)return
  const progress=(!v.arrived||v.preview)&&this.g.routing==='visitorLeg'&&v.w.nav?.route?.stops?.[0]===t?.stops[v.station]?v.w.nav?.s||0:0
  const checkpoint={version:2,trip:t?{...t,reason:undefined,option:undefined}:null,station:v.station||0,
    arrived:!!v.arrived,preview:!!v.preview,progress,visited:this.visited,skipped:this.skipped,confirmed:this.confirmed,savedAt:Date.now()}
  const raw=JSON.stringify(checkpoint)
  this.last=restoreState(this.p,raw)
  document.body.classList.toggle('can-resume',!!this.last?.trip)
  try{localStorage.setItem(key,raw)}catch{if(!this.warned){this.g.notice('浏览器未允许在本机保存进度。');this.warned=true}}
 }
 state(){
  return this.v.trip?this.v:this.last
 }
 remaining(){
  const s=this.state()
  return s?.trip?.stops.slice(s.station+(s.arrived&&!s.preview?1:0))||[]
 }
 origin(){
  const s=this.state(),t=s?.trip
  if(this.confirmed)return this.confirmed
  if(t){
    const i=s.station+(s.arrived&&!s.preview?1:0)
    return t.stops[i-1]||t.origin||t.gate
  }
  return validPoint(this.p,this.g.selected)?this.g.selected:entrances.includes(this.g.start)?this.g.start:'GATE_NORTH'
 }
 target(){return this.remaining()[0]||null}
 context(){
  const s=this.state(),t=s?.trip
  return {origin:this.origin(),visited:[...this.visited],remaining:this.remaining(),minutes:minutesLeft(t)}
 }
 name(id){return gates[id]||this.v.name(id)}
 names(ids){return ids.map(id=>esc(this.name(id))).join(' → ')}
 shareable(){
  const t=this.state()?.trip, left=this.remaining()
  const ids=left.length?left:this.v.list
  if(!ids.length)return null
  const d=t||this.v.itinerary.values
  const origin=left.length?this.origin():d.gate
  return {gate:d.gate,mode:d.mode,voice:d.voice!==false,stops:ids,origin}
 }
 importShared(t){
  if(!t?.stops?.length)return
  const origin=validPoint(this.p,t.origin)?t.origin:t.gate
  this.v.plan({...t,origin,title:'同行路线',newJourney:true})
 }
 begin(input){
  if(!input.ongoing)this.skipped=[]
  if(input.newJourney)this.confirmed=null
  this.record()
 }
 pause(){
  if(this.v.w.nav?.active)this.v.w.interrupt()
  this.record()
 }
 open(){
  this.pause()
  const s=this.state(),t=s?.trip,left=this.remaining(),id=this.origin()
  const info=this.confirmed?'最近自行确认 · '+this.name(id):'参考起点 · '+this.name(id)
  const meta=this.confirmed?fine('位置来自上次确认，可重新扫码或清除。'):''
  const overview=t?'<section class="journey-summary"><span>剩余 '+left.length+' 站</span><b>'+esc(left.length?'下一站 · '+this.name(left[0]):'本段预览已结束')+'</b>'+
    (t.deadline?'<p>可用时间 '+minutesLeft(t)+' 分钟'+(t.exit?' · 预留返回'+this.name(t.exit):'')+'</p>':'')+
    '<p>'+this.names(left.slice(0,5))+(left.length>5?' 等':'')+'</p>'+
    pair(action('resumeTour',s.arrived?'查看进度':'继续游程'),action('adjustTour','重排行程','',true))+'</section>':
    '<section class="journey-summary"><b>从这里出发</b><p>选一条路线，随时加入想去的点，临时离开也能回来继续。</p>'+
    pair(action('custom','旅行推荐'),action('myGuide','我的路线','',true))+'</section>'
  const tools='<div class="journey-tools">'+[
    ['scanSpot','scan','扫码定位'],['nearby','pin','附近服务'],['photoSpots','aperture','拍照机位'],
    ['shareTrip','share','同行分享'],['memory','voice','导游记忆'],['backGate','door','提前离园']
  ].map(([a,i,n])=>button(a,icon(i)+n,'','visit-tool')).join('')+'</div>'
  const log=this.visited.length?'<h3>已自行确认的景点</h3>'+fine(this.names(this.visited)):''
  const hist=this.skipped.length?'<h3>暂时略过</h3>'+group(this.skipped.map(id=>chip('detour','加回 '+esc(this.name(id)),id))):''
  const lan=this.g.guest?'':row('connectPhone','实景与现场联动','在手机上接续路线、扫码和听讲解')
  this.g.panel('journey','行程管家',info,overview+meta+tools+lan+log+hist+
    (t?row('myGuide','我的路线','查看和编辑站点顺序'):'')+
    group([chip('askPark','问导游',id),...(validPoint(this.p,this.confirmed)?[chip('clearSpot','清除位置')]:[]),
    ...(t||this.confirmed||this.visited.length||this.skipped.length?[chip('resetTrip','清空旅程记录')]:[])]),
    left.length?pair(action('skipStop','跳过下一站','',true),action('scanSpot','确认所在点位')):'')
 }
 resume(){
  const v=this.v
  if(v.trip){
    if(v.preview){v.preview=false;v.arrived=false;this.record()}
    if(this.g.routing==='visitorLeg'&&!v.arrived&&!v.fieldMode&&v.w.nav){this.g.lead();return}
    v.tripCard();return
  }
  const s=this.last,t=s?.trip
  if(!t){this.open();return}
  const r=validRoute(this.p,t.origin,t.stops,t.mode)
  if(!r){this.adjust();return}
  v.trip=t;v.station=s.station;v.arrived=s.arrived;v.preview=false
  this.g.style=t.mode;this.g.start=nodeOf(this.p,this.origin());this.g.selected=t.stops[s.station]
  if(s.progress&&!s.arrived&&!v.fieldMode){v.lead(s.station,s.progress);return}
  if(!s.arrived&&s.station>0){
    const pending=validRoute(this.p,this.origin(),this.remaining(),t.mode)
    this.g.setRoute(pending||r,'visitor')
  }else this.g.setRoute(r,'visitor')
  if(s.arrived)v.detail(t.stops[s.station],true)
  else v.tripCard()
 }
 confirmSpot(id){
  if(!validPoint(this.p,id))return this.g.notice('请核对园区点位码。')
  this.pause()
  const v=this.v,t=this.state()?.trip
  const left=this.remaining().filter(k=>k!==id)
  this.confirmed=id
  if(publicStop(this.p,id))this.visited=[...new Set([...this.visited,id])].slice(-8)
  this.skipped=this.skipped.filter(k=>k!==id)
  this.g.start=nodeOf(this.p,id)
  this.g.selected=id
  if(v.trip||v.w.route)this.g.setRoute(null,null,false)
  if(t&&left.length){
    this.last={trip:{...t,origin:id,stops:left,rows:[]},station:0,arrived:false}
    const update=this.compute(id,left,t.mode,t)
    if(update)this.install(t,update,false)
    else{
      v.trip=this.last.trip;v.station=0;v.arrived=false;v.preview=false;this.record()
    }
  }else this.record(true)
  this.g.selected=id
  if(!v.fieldMode&&publicStop(this.p,id))v.w.focus(id)
  const main=left.length?action('resumeTour','继续剩余 '+left.length+' 站'):
    t?.exit&&id!==t.exit?action('backGate','返回'+this.name(t.exit),t.exit):action('custom','推荐接下来的行程')
  const story=publicStop(this.p,id)?group([chip('voice','听本站讲解',id),chip('askPark','问导游',id),chip('spot','景点详情',id)]):''
  this.g.panel('confirmed',this.name(id),'已自行确认 · 非 GPS 定位',
    (photos[id]?'<div class="reference"><img class="scene-photo" alt="园区航拍参考" src="/field/source/'+photos[id]+'.jpg"><span>园区实拍参考</span></div>':'')+
    (stories[id]?'<p class="reading">'+esc(stories[id])+'</p>':'')+story+
    (this.g.guest&&publicStop(this.p,id)?group([chip('sendPoint','发送本站编号到电脑',id)])+fine('仅发送编号，供电脑端查看本站实景。两分钟内有效。'):'')+
    (left.length?'<h3>从本站接着走</h3><p>'+this.names(left)+'</p>'+this.nextLegSummary(id,left[0],t.mode):fine('此位置将作为附近服务和游览建议的起点。'))+
    group([chip('nearby','查找附近',id),chip('photoSpots','附近拍照',id),chip('journey','行程管家')]),main)
 }
 nextLegSummary(from,id,mode){
  const leg=validRoute(this.p,from,[id],mode)
  return leg?fine('到'+esc(this.name(id))+'约 '+meters(leg.meters)+' · 步行约 '+leg.walkMin+' 分钟'):fine('下一站暂时无法通行，请在行程管家里重新安排。')
 }
 compute(origin,ids,mode,t=this.state()?.trip){
  return remainingPlan(this.p,t,origin,ids,mode,time())
 }
 install(t,input,show=true){
  this.skipped=this.skipped.filter(k=>!input.stops.includes(k))
  this.v.plan({gate:t?.gate||this.v.itinerary.values.gate,voice:t?.voice??true,title:'接下来的行程',...input,ongoing:true},show)
 }
 skip(){
  const t=this.state()?.trip,[first,...left]=this.remaining()
  if(!first)return this.g.notice('当前没有待游站点。')
  const from=this.origin(),update=left.length?this.compute(from,left,t.mode):null
  if(left.length&&!update)return this.g.notice('剩余路段暂时无法通行，请尝试重排。')
  this.skipped=[...new Set([...this.skipped,first])].slice(-8)
  if(update)this.install(t,update)
  else{
    this.g.setRoute(null,null,false)
    this.record(true)
    if(t.exit)this.back()
    else this.open()
  }
 }
 detour(id,target){
  if(!publicStop(this.p,id))return this.g.notice('请先选择公开的游览点。')
  const t=this.state()?.trip,ids=[id,...this.remaining().filter(k=>k!==id)]
  if(ids.length>8)return this.g.notice('最多八站，请先跳过一站再加入。')
  const from=validPoint(this.p,target?.dataset.from)?target.dataset.from:this.origin()
  const mode=Object.hasOwn(options,target?.dataset.mode)?target.dataset.mode:t?.mode||this.g.style
  const update=this.compute(from,ids,mode)
  if(!update)return this.g.notice('暂时无法从该位置顺路到达。')
  this.install(t,update)
  this.g.notice('已将'+this.name(id)+'排在下一站，保留其余行程。')
 }
 adjust(){
  this.pause()
  const ids=this.remaining(),t=this.state()?.trip
  if(!ids.length){this.open();return}
  const from=this.origin()
  const pick=ids.map(id=>'<label class="choice"><input type="checkbox" name="keep" checked value="'+esc(id)+'">'+esc(this.name(id))+'</label>').join('')
  const next=ids.map(id=>'<option value="'+esc(id)+'">'+esc(this.name(id))+'</option>').join('')
  this.g.panel('adjustTour','重排剩余行程','从'+this.name(from)+'出发',
    '<form id="replan"><div class="pair"><label>还剩多少分钟<input type="number" name="minutes" min="5" max="720" required value="'+Math.max(5,Math.min(720,minutesLeft(t)??120))+'"></label>'+
    '<label>留出休息时间<select name="rest"><option value="0">不休息</option><option value="10">10 分钟</option><option value="20">20 分钟</option><option value="30">30 分钟</option></select></label></div>'+
    '<label>优先前往<select name="first"><option value="">根据路程安排</option>'+next+'</select></label>'+
    '<label>预留离园步行时间<select name="exit"><option value="">暂不安排</option><option value="GATE_NORTH">北门</option><option value="GATE_WEST">西门</option></select></label>'+
    '<h3>希望保留的站点</h3><div class="keep-list">'+pick+'</div></form>'+
    fine('按路网、各站建议停留时间和休息时间，优先安排更多站点。同样站数时优先短路线。'),
    pair(action('journey','返回','',true),action('tryFit','预览新行程')))
  $('replan').elements.exit.value=t.exit||''
  $('replan').elements.rest.value=String(t.rest||0)
  $('replan').onsubmit=e=>{e.preventDefault();this.fit()}
 }
 fit(){
  const form=$('replan')
  if(!form.reportValidity())return
  const data=new FormData(form),t=this.state().trip
  const out=fitTrip(this.p,{from:this.origin(),stops:data.getAll('keep'),minutes:+data.get('minutes'),rest:+data.get('rest'),
    exit:data.get('exit')||null,first:data.get('first')||null,mode:t.mode,start:time()})
  if(!out?.stops.length)return this.g.notice('时间或通行条件不足，请多留时间、减少休息或改选优先站。')
  this.pending=out
  out.omitted=this.remaining().filter(id=>!out.stops.includes(id))
  this.g.panel('fit','新的游览安排',this.name(out.from)+'出发 · '+out.time+' 分钟',
    '<p>'+this.names(out.stops)+'</p>'+fine('预计 '+out.finish+' 结束，含休息 '+out.rest+' 分钟。')+
    (out.exit?fine('已留出步行到'+this.name(out.exit)+'的 '+out.back.walkMin+' 分钟。'):'')+
    (out.omitted.length?'<h3>本次略过</h3>'+fine(this.names(out.omitted)):''),
    pair(action('adjustTour','再调整','',true),action('applyFit','采用新行程')))
 }
 apply(){
  const q=this.pending
  if(!q)return
  this.skipped=[...new Set([...this.skipped,...q.omitted])].slice(-8)
  this.install(this.state()?.trip,{origin:q.from,mode:q.mode,stops:q.stops,rows:q.rows,elapsed:q.time,minutes:q.minutes,deadline:Date.now()+q.minutes*60000,finish:q.finish,exit:q.exit,rest:q.rest})
  this.pending=null
 }
 back(id){
  this.pause()
  const from=this.origin(),mode=this.state()?.trip?.mode||this.g.style
  const choices=entrances.map(gate=>[gate,validRoute(this.p,from,[gate],mode)]).filter(([,r])=>r).sort((a,b)=>a[1].meters-b[1].meters)
  if(id&&choices.some(([gate])=>gate===id)){
    this.g.start=nodeOf(this.p,from);this.g.style=mode;this.g.navigate(id);return
  }
  this.g.panel('backGate','返回入口','从'+this.name(from)+'出发',
     choices.map(([gate,r])=>row('backGate',this.name(gate),meters(r.meters)+' · 约 '+r.walkMin+' 分钟',gate)).join('')+
     fine('按园区路网估算。现场出入口和临时管制请以工作人员指引为准。已保存行程进度。'),action('journey','回到行程管家','',true))
 }
 finish(){
  const exit=this.v.trip?.exit,from=this.v.trip?.stops.at(-1)||this.origin()
  this.g.setRoute(null,null,false)
  this.record(true)
  this.g.close()
  if(exit){this.g.start=nodeOf(this.p,from);this.g.navigate(exit)}
  else this.g.notice('本次导览已完成。')
 }
 action(act,id,target){
  switch(act){
    case 'journey':this.open();break
    case 'resumeTour':this.resume();break
    case 'adjustTour':this.adjust();break
    case 'tryFit':this.fit();break
    case 'applyFit':this.apply();break
    case 'skipStop':this.skip();break
    case 'detour':this.detour(id,target);break
    case 'backGate':this.back(id);break
    case 'clearSpot':
      if(this.g.selected===this.confirmed)this.g.selected=null
      if(!this.state()?.trip)this.g.start='GATE_NORTH'
      this.confirmed=null
      if(!this.v.trip&&this.last?.trip){
        this.last.confirmed=null
        try{localStorage.setItem(key,JSON.stringify(this.last))}catch{}
      }else this.record(!this.v.trip)
      this.open();break
    case 'resetTrip':this.g.panel('resetTrip','清空旅程记录','仅影响当前浏览器',fine('将清除游览进度、已自行确认的位置和略过的站点。保留我的路线和导游偏好。'),pair(action('journey','返回','',true),action('clearTrip','确认清空')));break
    case 'clearTrip':
      this.g.setRoute(null,null,false);this.visited=[];this.skipped=[];this.confirmed=null
      this.g.selected=null;this.g.start='GATE_NORTH'
      this.record(true);this.open();break
    default:return false
  }
  return true
 }
}

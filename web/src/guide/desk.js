import {$,esc,btn,row,note,strong,dist,picture} from './ui.js'
import {cards,cardVersion,fromDocument,parseRequest,suggest,resolveCard,profileMenu,interests,exitOptions,shorter} from './itinerary.mjs'
import {modes,minutesLeft,timing} from './core.mjs'
const select=(name,id,items,current)=>'<label>'+name+'<select id="yl-'+id+'">'+Object.entries(items).map(([v,s])=>'<option value="'+esc(v)+'" '+(v===current?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>'
const num=(name,id,min,max,value)=>'<label>'+name+'<input id="yl-'+id+'" required type="number" min="'+min+'" max="'+max+'" value="'+Number(value)+'"></label>'
const time=minutes=>minutes>=60?Math.floor(minutes/60)+' 小时'+(minutes%60?' '+minutes%60+' 分钟':''):minutes+' 分钟'
export class TripDesk{
 constructor(g){this.g=g}
 plan(text='',a={}){
  const {g}=this
  const req=this.req=parseRequest(g.paths,g.state,text,g.guide.memo.profile)
  const ids=(a.ids||[]).filter(id=>g.paths.pois[id]?.is_public&&!req.omit.includes(id))
  if(a.type==='plan'&&ids.length&&!req.pins.length)req.pins=ids
  if(text)this.calculate()
  else this.form()
 }
 form(error=''){
  const {g,req:d}=this
  const start=Object.fromEntries([...new Set([g.state.start,d.from,'GATE_NORTH','GATE_WEST'])].map(k=>[k,g.name(k)]))
  const fields=select('从这里出发','from',start,d.from)+select('结束地点','exit',exitOptions,d.exit)+
   num('游览时长（分钟）','minutes',15,720,d.minutes)+num(d.countKnown?'同行人数':'同行人数（请核对）','people',1,10000,d.people)+
   select('同行组合','profile',profileMenu,d.profile)+select('步行偏好','pace',modes,d.mode)
  g.panel('planning','安排行程','按路况规划 · 确认后采用',
   (error?'<p class="yl-warn" role="alert">'+esc(error)+'</p>':'')+
   '<form id="yl-demand"><label for="yl-prompt">想怎么逛？</label><textarea id="yl-prompt" rows="2" maxlength="400" placeholder="例如，2 大 2 小，45 分钟，推车看动物，最后回北门">'+esc(d.prompt)+'</textarea>'+
   row(btn('readPlan','按这句话填写','link')+btn('studies','选研学路线','link'))+
   '<div class="yl-form">'+fields+'</div><h3>喜欢什么</h3><div class="yl-prefs">'+Object.entries(interests).map(([k,v])=>'<label><input name="yl-theme" value="'+k+'" type="checkbox" '+(d.interests.includes(k)?'checked':'')+'>'+v+'</label>').join('')+'</div>'+
   '<label class="yl-tick"><input type="checkbox" id="yl-rain" '+(d.rain?'checked':'')+'>雨天，只选已核实的可入室模型</label>'+
   (d.pins.length?note('指定顺序　'+d.pins.map(id=>g.name(id)).join(' → ')):'')+
   note('指定出口时预留 5 分钟。基于园区路网估算，不含排队、预约与末段寻路。')+'</form>',
   btn('trip','返回行程')+strong('calculate','推荐路线','path'))
  $('yl-demand').onsubmit=e=>{e.preventDefault();this.calculate(true)}
 }
 read(){
  this.req=parseRequest(this.g.paths,this.g.state,$('yl-prompt').value,this.g.guide.memo.profile)
  this.form()
 }
 calculate(fromForm=false){
  const {g}=this
  if(fromForm){
   if(!$('yl-demand').reportValidity())return
   const text=$('yl-prompt').value
   if(text!==this.req.prompt){
    const updated=parseRequest(g.paths,g.state,text,g.guide.memo.profile)
    this.req=updated
    this.form('已按新描述填写，请核对人数、时长和兴趣后再推荐。')
    return
   }
   const val=id=>$('yl-'+id).value
   Object.assign(this.req,{people:Number(val('people')),countKnown:true,minutes:Number(val('minutes')),mode:val('pace'),
    from:val('from'),exit:val('exit'),profile:val('profile'),rain:$('yl-rain').checked,
    interests:Array.from(g.sheet.querySelectorAll('[name=yl-theme]:checked'),x=>x.value)})
  }
  try{this.plans=suggest(g.paths,g.state,this.req)}
  catch(e){return this.form(e.message)}
  this.preview(0)
 }
 preview(i){
  const {g,req:d}=this
  const {proposed:s,summary:r,slack,rows,missed}=this.plans[i]
  this.index=i;this.chosen=s
  g.focus=null;g.surfaceMode('map')
  const choices=this.plans.length>1?'<div class="yl-modes">'+this.plans.map((x,n)=>btn('option:'+n,n?'少走一点':'按兴趣','','','aria-pressed="'+(i===n)+'"')).join('')+'</div>':''
  const detail=r.visits.map(({id,walk,stay,wait},k)=>'<div class="yl-itin"><i>'+(k+1)+'</i><div><b>'+g.name(id)+'</b><small>'+
    (wait?'先休息 '+wait+' 分钟 · ':'')+'步行 '+walk+' 分钟'+(stay?' · 停留 '+stay+' 分钟':'')+'</small><p>'+esc(rows[k]?.activity||'在这里结束行程。')+'</p></div></div>').join('')
  g.panel('proposals','从'+g.name(s.start)+'出发',(d.countKnown?d.people+' 人':'按 '+d.people+' 人估算')+' · '+profileMenu[d.profile]+' · 可用 '+time(d.minutes),
   choices+'<div class="yl-time"><b>'+dist(r.route.meters)+'</b>　约 '+time(r.elapsed)+'</div>'+
   (slack>=0?note(modes[s.mode]+' · 余 '+slack+' 分钟'+(s.exit?' · 已含返程和 5 分钟缓冲':'')):
     '<p class="yl-warn">超出 '+(-slack)+' 分钟。保留指定站点，请先延长时长或减少站数。</p>')+
   (d.rain?note('仅选模型可入室点，室外步行段无法保证避雨。'):'')+detail+
   (missed.length?note('本次未排入　'+missed.join('、')):'')+
   (g.state.stops.length||g.state.exit?note('采用后将替换当前行程。'):'')+
   note('停留、遮阴和步行时间均为估计。场次、预约与开放情况请向现场确认。'),
   btn('planForm','修改条件')+(slack>=0?strong('adopt','采用路线','path'):strong('planForm','调整时长')))
  g.atlas.draw({state:s,route:r.route,focus:null,filter:'all',fit:'route'})
 }
 adopt(){
  if(this.plans[this.index].slack<0)return this.form('此次行程超时。')
  const s=this.chosen
  this.g.setTrip(s.stops,{...s,visits:s.visits,deadline:Date.now()+this.req.minutes*60000})
 }
 studies(){
  const {g}=this
  g.panel('studies','研学路线','选自研学策划项目 · 浏览样例',
   note('可按课程顺序游览。场次与时段仅供参考，不能代替预约。遇到区域名称时，请选定具体的游览落点。')+
   cards.map((c,i)=>btn('study:'+i,'<b>'+esc(c.name)+'</b><small>'+c.visits.length+' 站</small>','place-row')).join('')+
   note('资料版本　'+esc(cardVersion)), '<label class="yl-file">导入方案 JSON<input type="file" id="yl-import-file" accept=".json,application/json"></label>'+strong('plan','自由规划'))
  const input=$('yl-import-file')
  input.onchange=async()=>{
   const f=input.files[0]
   if(!f)return
   try{
    if(f.size>1024*1024)throw Error('方案文件超过 1 MB，请仅导出行程信息。')
    const parsed=JSON.parse((await f.text()).replace(/^\uFEFF/,''))
    if(input.isConnected)this.study(fromDocument(parsed,g.book))
   }catch(e){g.toast(e instanceof SyntaxError?'请选择有效的方案 JSON。':e.message)}
   finally{input.value=''}
  }
 }
 study(card){
  const {g}=this
  this.card=card
  const unresolved=card.visits.filter(v=>!v.id&&!v.options.length)
  const items=card.visits.map((v,i)=>'<div class="yl-study"><b>'+(i+1)+'　'+esc(v.location)+'</b>'+
   (v.id?'<small>'+g.name(v.id)+(v.id==='SUNSHINE_LAWN_N'?' · 集合位置需向领队确认':'')+'</small>':
    v.options.length?select('确认落点','visit-'+i,{'':'请选择',...Object.fromEntries(v.options.map(id=>[id,g.name(id)]))},''):
    '<p class="yl-warn">无已核对地点，暂时不能纳入导航。</p>')+
    '<small>'+esc(v.window)+(v.stay?' · '+v.stay+' 分钟':'')+'</small></div>').join('')
  g.panel('study',card.name,'固定顺序 · '+card.visits.length+' 次到访',items+
   note('原定时段仅供参考。系统另算路上时间，不修改课程表。同一地点的不同活动会分别保留。'),
   btn('studies','返回选择')+(unresolved.length?'':strong('verifyStudy','核对路线')))
 }
 verifyStudy(){
  const {g,card}=this
  try{
    const picks=card.visits.map((_,i)=>$('yl-visit-'+i)?.value)
    const {proposed:s,summary:r}=resolveCard(card,picks,g.paths,g.state)
    this.selected=s
    g.surfaceMode('map')
    g.panel('studyPreview',card.name,'逐站核对 · '+r.visits.length+' 站',
     note('从'+g.name(s.start)+'前往各站，路网约 '+dist(r.route.meters)+'，计入停留共约 '+time(r.elapsed)+'。')+
     r.visits.map(v=>'<div class="yl-study"><b>'+(v.index+1)+'　'+g.name(v.id)+'</b><small>步行 '+v.walk+' 分钟 · 停留 '+v.stay+' 分钟'+(v.window?' · 原时段 '+v.window:'')+'</small></div>').join('')+
     note('导入会替换原路线。实际活动时间请听从领队安排。'),btn('studies','返回选择')+strong('adoptStudy','保留顺序导入'))
    g.atlas.draw({state:s,route:r.route,focus:null,filter:'all',fit:'route'})
  }catch(e){g.toast(e.message)}
 }
 acceptStudy(){this.g.setTrip(this.selected.stops,this.selected)}
 saveTime(){
  const g=this.g,t=$('yl-limit').value
  if(!$('yl-limit').reportValidity())return
  const selected=$('yl-return').value||null
  const exit=!g.state.stops.length&&selected===g.state.start?null:selected
  return g.setTrip(g.state.stops,{...g.state,exit,buffer:exit?5:0,deadline:t?Date.now()+Number(t)*60000:0})
 }
 clock(){
  const g=this.g,s=g.state
  if(s.fixed)return g.toast('固定研学方案请与领队核对时间。')
  g.panel('clock','留出返程时间','剩余时间从保存时起算',
    '<label>还有多少分钟？<input type="number" id="yl-limit" min="1" max="720" placeholder="不限时" value="'+(minutesLeft(s)??'')+'"></label>'+
    select('结束地点','return',exitOptions,s.exit||'')+note('指定出口时加算返程步行和 5 分钟缓冲。留空表示不限时。'),
    btn('trip','取消')+strong('saveTime','重新计算'))
 }
 trim(){
  const {g}=this
  this.trimmed=shorter(g.paths,g.state)
  if(!this.trimmed)return g.toast('暂时无法缩短，请更换出口或修改时长。')
  const {state:s,summary:r,i}=this.trimmed
  g.surfaceMode('map')
  g.panel('shorter','少去 '+g.name(g.state.stops[i]),'保留其余站点顺序',
   note('调整后共约 '+time(r.elapsed)+(r.late?'，仍超出 '+r.late+' 分钟。':'，可在剩余时间内完成。'))+g.rows(s.stops),
   btn('trip','保留原线')+strong('trimAccept','按此调整'))
  g.atlas.draw({state:s,route:r.route,focus:null,filter:'all',fit:'route'})
 }
}

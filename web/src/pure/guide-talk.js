import {esc,chip,action,htmlButton as button,group,pair,fine} from './content.js'
import {icon} from './icons.js'
import {stories,publicStop,legalStops,options} from '../tour.mjs'
import {readDemand} from '../trip-planner.mjs'
import {GuideMemory,describe,originName,audiences,themes,travelModes,cleanText,localGuide,filterSuggestions} from './memory.mjs'

const $=id=>document.getElementById(id)
const preset=['这里有什么看点？','讲给小朋友听','附近还有什么值得逛？','按我的偏好推荐下一站']
const choose=(labels,current)=>Object.entries(labels).map(([id,label])=>
  '<option value="'+esc(id)+'"'+(id===current?' selected':'')+'>'+esc(label)+'</option>').join('')
// A question can propose a memory. Only the separate Save action persists it.
export function preferenceDraft(park,text,profile={}){
  const d=readDemand(park,text,{profile:profile.profile||'visitor',interests:[],mode:profile.mode||'balanced'})
  const next={...profile}
  if(d.profile!=='visitor'||/朋友|自由行/.test(text))next.profile=d.profile
  if(/推车|婴儿车|轮椅|少坡|无障碍|林荫|遮阳|避晒|避暑|不晒|阴凉/.test(text))next.mode=d.mode
  if(d.interests.length)next.interests=d.interests
  if(d.omit.length)next.omit=[...new Set([...(profile.omit||[]),...d.omit])].slice(0,8)
  return next
}
const checkbox=(key,label,on)=>'<label class="choice"><input type="checkbox" name="'+key+'"'+(on?' checked':'')+'>'+label+'</label>'
export class GuideTalk{
 constructor(visitor){
   this.v=visitor
   this.g=visitor.g
   this.p=visitor.p
   this.catalog=Object.fromEntries(Object.keys(stories).filter(id=>publicStop(this.p,id))
     .map(id=>[id,{name:this.p.pois[id]?.name||visitor.name(id),story:stories[id]}]))
   this.memory=new GuideMemory(id=>Object.hasOwn(this.catalog,id))
   this.available=null
   fetch('/api/guide/status').then(r=>r.json()).then(x=>{
     this.available=!!x.configured
     this.status()
   }).catch(()=>{this.available=false;this.status()})
 }
 preferences(){
   return structuredClone(this.memory.profile)
 }
 context(){
   return this.memory.context(this.v.journey?.context?.())
 }
 status(){
   const state=$('talk-state')
   if(state)state.textContent=this.memory.local?'仅本机回答，提问不发给在线服务。':this.available===false?
     '本地导览 · 当前未连接在线向导':'提问时会把问题、景点、行程、偏好与最近两轮摘要发给 DeepSeek。'
 }
 stop(){
   this.controller?.abort()
   this.controller=null
   if(this.speaking){window.speechSynthesis?.cancel();this.speaking=null}
 }
 record(turn){
   const v=this.v
   return '<li><small>'+esc(v.name(turn.focus))+' · '+(turn.offline?'本地讲解':'DeepSeek')+'</small>'+
     '<p>'+esc(turn.question)+'</p><p>'+esc(turn.reply)+'</p></li>'
 }
 memoryCard(){
   const {profile,turns,keep}=this.memory
   const label=describe(profile,id=>this.v.name(id))
   const {journey:j}=this.context()
   const state=[originName(j.origin,id=>this.v.name(id)),j.visited.length?'已游 '+j.visited.length+' 站':'',
     j.minutes!=null?'余约 '+j.minutes+' 分钟':''].filter(Boolean).join(' · ')
   return button('memory','<span><strong>导游记忆</strong><small>'+turns.length+' 轮 · '+(keep?'本机保存':'本页有效')+'</small></span>'+icon('next'),'','memory-line','aria-label="查看与管理导游记忆"')+
     (label?'<small class="memory-summary">'+esc(label)+'</small>':'')+
     (state?'<small class="memory-summary">行程参考　'+esc(state)+'</small>':'')
 }
 manage(draft=false){
   this.stop()
   const {profile,turns,keep,local}=this.memory
   const p=draft&&turns.length?preferenceDraft(this.p,turns.at(-1).question,profile):profile
   this.omit=new Set(p.omit||[])
   this.focus ||= this.v.current
   const topics=Object.entries(themes).map(([id,label])=>'<label><input type="checkbox" name="interest" value="'+id+'"'+
     (p.interests?.includes(id)?' checked':'')+'><span>'+label+'</span></label>').join('')
   const spots=Object.fromEntries(Object.keys(this.catalog).map(id=>[id,this.v.name(id)]))
   const select=(name,label,options)=>'<label>'+label+'<select name="'+name+'">'+choose({'':'不指定',...options},p[name])+'</select></label>'
   this.g.panel('memory','导游记忆','仅此浏览器 · 可随时清除',
     (draft?fine('从上一问提取了可能的偏好。请核对，保存后才会生效。'):'')+
     '<form id="guide-memory" class="preferences">'+
     pair(select('profile','和谁同行',audiences),select('mode','路线偏好',travelModes))+
     '<h3>感兴趣的主题</h3><div class="interests">'+topics+'</div>'+
     '<h3>建议路线避开这些点</h3><div class="avoid-line"><select id="avoid-stop" aria-label="要避开的景点">'+
     choose(spots,this.focus)+'</select>'+button('avoidStop','添加')+'</div><div id="avoided" class="group"></div>'+
     checkbox('keep','在这台设备保存最近四轮问答',keep)+
     checkbox('local','仅使用本机讲解',local)+'</form>'+
     fine('保存后，本机导游会优先考虑这些偏好。同伴分享链接不含问答和偏好。')+
     fine('在线提问会发送本次问题、行程、偏好和最近两轮摘要。请勿填写个人信息。')+
     '<h3>最近问答 · '+turns.length+' 轮</h3>'+
     (turns.length?'<ol class="memory-history">'+turns.slice().reverse().map(t=>this.record(t)).join('')+'</ol>':fine('问过导游后，可以在这里回看。'))+
     button('forgetGuide','清除导游偏好和问答','','link memory-forget'),
     pair(action('backTalk','返回导游','',true),action('saveGuide','保存偏好')))
   $('guide-memory').onsubmit=e=>{e.preventDefault();this.save()}
   this.drawAvoid()
 }
 drawAvoid(){
   $('avoided').innerHTML=[...this.omit].map(id=>chip('allowStop',esc(this.v.name(id))+' ×',id,true)).join('')
 }
 save(){
   const f=new FormData($('guide-memory'))
   const saved=this.memory.update({profile:f.get('profile'),mode:f.get('mode'),interests:f.getAll('interest'),omit:[...this.omit]},
     {keep:f.has('keep'),local:f.has('local')})
   this.open(this.focus)
   this.g.notice(saved?'已更新本机导游偏好':'浏览器存储不可用，本次设置只在当前页面生效。')
 }
 action(act,id){
   switch(act){
     case 'memory':this.manage();break
     case 'draftGuide':this.manage(true);break
     case 'saveGuide':this.save();break
     case 'backTalk':this.open(this.focus);break
     case 'avoidStop':
       if(this.omit.size>=8)this.g.notice('最多避开 8 个点，请先移除一项。')
       else{this.omit.add($('avoid-stop').value);this.drawAvoid()}
       break
     case 'allowStop':this.omit.delete(id);this.drawAvoid();break
     case 'forgetGuide':{
       const cleared=this.memory.forget()
       this.omit.clear()
       this.v.itinerary?.clearPreferences?.()
       this.open(this.focus)
       this.g.notice(cleared?'已清除导游记忆，保留游览进度。':'本页记忆已清除，浏览器未能删除存储。')
       break
     }
     default:return false
   }
   return true
 }
 open(id){
   this.stop()
   const v=this.v
   this.focus=publicStop(this.p,id)?id:'F03'
   const name=v.name(this.focus)
   const current=this.focus
   const answer=this.memory.turns.at(-1)
   this.g.panel('askPark','AI 导游',name+'　/　随身讲解',
     '<div id="guide-summary">'+this.memoryCard()+'</div>'+
     '<section class="talk-focus"><strong>'+esc(name)+'</strong>'+button('voice',icon('play')+'听讲解',current,'sound')+'</section>'+
     '<p class="reading">'+esc(stories[current])+'</p>'+
     group([chip('spot','看景点',current),chip('navigate','导航前往',current),chip('collect',v.list.includes(current)?'移出路线':'加入路线',current)])+
     '<h3>问问导游</h3>'+group(preset.map((q,i)=>chip('question',q,i)))+
     '<div id="talk-reply" aria-live="polite"></div>',
     '<form id="question-form"><input aria-label="向导游提问" autocomplete="off" id="question" maxlength="320" placeholder="想了解哪段故事？" required>'+
     action('submitQuestion','发送')+'</form><small id="talk-state"></small>')
   $('question-form').onsubmit=e=>{e.preventDefault();this.ask()}
   this.status()
   if(answer?.focus===current)this.answer(answer,false)
   v.audioState()
 }
 async ask(text){
   const field=$('question')
   if(!field||this.controller)return
   const raw=(text||field.value).trim()
   if(!raw){field.focus();return}
   const value=cleanText(raw)
   if(!value){this.g.notice('请去掉疑似密钥或凭据后再提问。');return}
   this.stop()
   const id=this.focus
   const task=this.controller=new AbortController()
   const timer=setTimeout(()=>task.abort(),30000)
   const output=$('talk-reply')
   const submit=$('question-form').querySelector('button')
   submit.disabled=true
   this.v.audio.pause()
   output.textContent='正在查阅园区资料…'
   output.scrollIntoView({block:'nearest'})
   const memory=this.context()
   const stops=memory.journey.remaining.length?memory.journey.remaining:this.v.trip?.stops??this.v.list
   const input={text:value,focus:id,context:stops,memory}
   const local=()=>localGuide(input,this.catalog,'local',this.p)
   let result
   try{
     if(this.memory.local||this.available===false)result=local()
     else{
       const response=await fetch('/api/guide/ask',{method:'POST',headers:{'Content-Type':'application/json','X-Park-Guide':'1'},
         body:JSON.stringify({text:value,focus:id,stops,memory,fallback:true}),signal:task.signal})
       if(!response.ok)throw Error('offline')
       result=await response.json()
       if(typeof result.reply!=='string'||!result.reply.trim())throw Error('offline')
     }
   }catch{
     try{result=local()}catch{result={reply:stories[id],offline:true}}
   }finally{clearTimeout(timer)}
   if(this.controller!==task||!output.isConnected)return
   this.controller=null
   submit.disabled=false
   field.value=''
   const saved={question:value,reply:cleanText(result.reply,360)||stories[id],focus:id,offline:!!result.offline,
     stops:filterSuggestions(legalStops(this.p,result.stops),input,this.catalog).filter(s=>!this.p.unavailable.has(s)),
     mode:Object.hasOwn(options,result.mode)?result.mode:'balanced'}
   if(!this.memory.add(saved))this.g.notice('本次对话未能保存到浏览器。')
   $('guide-summary').innerHTML=this.memoryCard()
   this.answer(saved,true)
 }
 answer(data,scroll){
   const out=$('talk-reply')
   const ids=this.suggestions(data)
   const extra=ids.length?group(ids.map(id=>chip('spot',esc(this.v.name(id)),id)))+
     action('suggestedTour',ids.length===1?'前往这个景点':'把建议变成路线','',true):''
   out.innerHTML='<p class="asked">'+esc(data.question)+'</p><article>'+
     '<b>'+(data.offline?'本地讲解':'DeepSeek 导游')+'</b>'+
     '<p>'+esc(data.reply)+'</p>'+
     (window.speechSynthesis?button('readReply',icon('play')+'朗读回答','','sound'):'')+
     extra+'</article>'+
     (/记住|偏好|同行|喜欢|推车|轮椅|不想去|避开|带娃|长辈|林荫/.test(data.question)?button('draftGuide','从这一问提取偏好','','link'):'')+
     fine('路线和时间为估算，开放情况以现场为准。')
   if(scroll)out.scrollIntoView({block:'start',behavior:'smooth'})
 }
 suggestions(data){
   return filterSuggestions(data.stops,{text:data.question,memory:this.context()},this.catalog)
     .filter(id=>!this.p.unavailable.has(id))
 }
 read(){
   const text=this.memory.turns.at(-1)?.reply
   if(!text||!window.speechSynthesis)return
   const btn=document.querySelector('[data-act="readReply"]')
   const reset=()=>{this.speaking=null;btn.innerHTML=icon('play')+'朗读回答'}
   if(this.speaking){this.stop();reset();return}
   this.v.audio.pause()
   const u=this.speaking=new SpeechSynthesisUtterance(text)
   u.lang='zh-CN'
   u.onend=reset
   u.onerror=e=>{reset();if(!['canceled','interrupted'].includes(e.error))this.g.notice('当前设备无法朗读，可阅读文字或听景点讲解。')}
   btn.innerHTML=icon('pause')+'停止朗读'
   window.speechSynthesis.speak(u)
 }
 apply(){
   const suggestion=this.memory.turns.at(-1)
   if(!suggestion)return
   const stops=this.suggestions(suggestion)
   if(!stops.length)return this.g.notice('行程已变化，请重新询问导游。')
   this.v.plan({stops,mode:suggestion.mode,gate:this.v.itinerary.values.gate,title:'导游推荐',voice:true})
 }
}

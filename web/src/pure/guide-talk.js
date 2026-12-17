import {esc,chip,action,htmlButton as button,group,pair,fine} from './content.js'
import {icon} from './icons.js'
import {stories,publicStop,legalStops,options} from '../tour.mjs'

const $=id=>document.getElementById(id)
const preset=['这里有什么看点？','讲给小朋友听','附近还有什么值得逛？']
export class GuideTalk{
 constructor(visitor){
   this.v=visitor
   this.g=visitor.g
   this.p=visitor.p
   this.history=new Map()
   this.available=null
   fetch('/api/guide/status').then(r=>r.json()).then(x=>{
     this.available=!!x.configured
     this.status()
   }).catch(()=>{this.available=false;this.status()})
 }
 status(){
   const state=$('talk-state')
   if(state)state.textContent=this.available===null?'正在连接向导…':this.available?'DeepSeek · 提问时发送问题、当前景点和路线':'本地导览 · 当前未连接在线向导'
 }
 stop(){
   this.controller?.abort()
   this.controller=null
   if(this.speaking){window.speechSynthesis?.cancel();this.speaking=null}
 }
 open(id){
   this.stop()
   const v=this.v
   this.focus=publicStop(this.p,id)?id:'F03'
   const name=v.name(this.focus)
   const current=this.focus
   const answer=this.history.get(current)
   this.g.panel('askPark','AI 导游',name+'　/　随身讲解',
     '<section class="talk-focus"><strong>'+esc(name)+'</strong>'+button('voice',icon('play')+'听讲解',current,'sound')+'</section>'+
     '<p class="reading">'+esc(stories[current])+'</p>'+
     group([chip('spot','看景点',current),chip('navigate','导航前往',current),chip('collect',v.list.includes(current)?'移出路线':'加入路线',current)])+
     '<h3>问问导游</h3>'+group(preset.map((q,i)=>chip('question',q,i)))+
     '<div id="talk-reply" aria-live="polite"></div>',
     '<form id="question-form"><input aria-label="向导游提问" autocomplete="off" id="question" maxlength="320" placeholder="想了解哪段故事？" required>'+
     action('submitQuestion','发送')+'</form><small id="talk-state"></small>')
   $('question-form').onsubmit=e=>{e.preventDefault();this.ask()}
   this.status()
   if(answer)this.answer(answer,false)
   v.audioState()
 }
 async ask(text){
   const field=$('question')
   if(!field||this.controller)return
   const value=(text||field.value).trim()
   if(!value){field.focus();return}
   const id=this.focus
   const task=this.controller=new AbortController()
   const timer=setTimeout(()=>task.abort(),30000)
   const output=$('talk-reply')
   const submit=$('question-form').querySelector('button')
   submit.disabled=true
   this.v.audio.pause()
   output.textContent='正在查阅园区资料…'
   output.scrollIntoView({block:'nearest'})
   let result
   try{
     const response=await fetch('/api/guide/ask',{method:'POST',headers:{'Content-Type':'application/json','X-Park-Guide':'1'},
       body:JSON.stringify({text:value,focus:id,stops:this.v.trip?.stops??this.v.list,fallback:true,local:this.available===false}),signal:task.signal})
     if(!response.ok)throw Error('offline')
     result=await response.json()
     if(typeof result.reply!=='string'||!result.reply.trim())throw Error('offline')
   }catch{
     result={reply:stories[id],offline:true,reason:'unavailable'}
   }finally{clearTimeout(timer)}
   if(this.controller!==task||!output.isConnected)return
   this.controller=null
   submit.disabled=false
   field.value=''
   const saved={question:value,reply:result.reply,offline:!!result.offline,
     stops:legalStops(this.p,result.stops).filter(s=>!this.p.unavailable.has(s)),
     mode:Object.hasOwn(options,result.mode)?result.mode:'balanced'}
   this.history.set(id,saved)
   this.answer(saved,true)
 }
 answer(data,scroll){
   const out=$('talk-reply')
   const extra=data.stops.length?group(data.stops.map(id=>chip('spot',esc(this.v.name(id)),id)))+
     action('suggestedTour',data.stops.length===1?'前往这个景点':'把建议变成路线','',true):''
   out.innerHTML='<p class="asked">'+esc(data.question)+'</p><article>'+
     '<b>'+(data.offline?'本地讲解 · 在线回答暂不可用':'DeepSeek 导游')+'</b>'+
     '<p>'+esc(data.reply)+'</p>'+
     (window.speechSynthesis?button('readReply',icon('play')+'朗读回答','','sound'):'')+
     extra+'</article>'+fine('路线和时间为估算，开放情况以现场为准。')
   if(scroll)out.scrollIntoView({block:'start',behavior:'smooth'})
 }
 read(){
   const text=this.history.get(this.focus)?.reply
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
   const suggestion=this.history.get(this.focus)
   if(!suggestion?.stops.length)return
   this.v.plan({...suggestion,gate:this.v.itinerary.values.gate,title:'导游推荐',voice:true})
 }
}

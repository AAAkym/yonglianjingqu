import {merchants} from '../merchants.mjs'
import {publicStop,stories,save,saved,pier} from '../tour.mjs'
import {icon} from './icons.js'
import {action,chip,esc,fine,group,htmlButton as button,meters,pair} from './content.js'
import {itineraries,photos,validateTrip} from './trails.mjs'
import {DOORS} from './park.mjs'
import {ItineraryPanel} from './itinerary-panel.js'
import {Journey} from './journey.js'
import {validPoint,validRoute,timeline,minutesLeft} from './journey-core.mjs'
import {nodeOf} from '../tour.mjs'
import {FieldLink} from './field-link.js'
import {Explore} from './explore.js'
import {connect,sendPoint} from './connect.js'
import {GuideTalk} from './guide-talk.js'

const $=id=>document.getElementById(id)
const photo=key=>'<img class="scene-photo" src="./field/source/'+key+'.jpg" alt="">'
const curtains=()=>document.body.classList
const order=n=>String(n+1).padStart(2,'0')

export class Visitor{
 constructor(guide){
   this.g=guide
   this.w=guide.world
   this.p=guide.park
   this.fieldMode=!!guide.fieldMode
   this.journey=new Journey(this)
   this.explore=new Explore(this)
   this.fieldLink=new FieldLink(this)
   this.talk=new GuideTalk(this)
   this.itinerary=new ItineraryPanel(this)
   this.filter='全部'
   this.audio=this.track()
   if(this.fieldMode){
     this.refresh()
     document.addEventListener('visibilitychange',()=>{if(document.hidden){this.audio.pause();if(this.talk.speaking)this.talk.stop()}})
     return
   }
   this.resize=new ResizeObserver(()=>this.reframe())
   this.resize.observe($('panel'))
   this.resize.observe($('scene'))
   document.addEventListener('visibilitychange',()=>{if(document.hidden)this.audio.pause()})
   window.addEventListener('pagehide',()=>{
     this.stop()
     this.talk.stop()
     this.w.dispose()
     this.w.renderer.forceContextLoss()
   },{once:true})
   window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()})
   $('scene').addEventListener('pointerdown',()=>{if(this.sequence)this.stop()})
   this.refresh()
 }
 reframe(){
   // Shift the optical centre into the uncovered part of the viewport. The
   // labels and route use this same projection, so their world anchors stay put.
   if(this.fieldMode)return
   const w=this.w,cam=w.camera,box=$('panel').getBoundingClientRect()
   const aiming=!w.room&&!w.renderer.xr.isPresenting&&['poi','shops','askPark','photoSpots','confirmed'].includes(this.g.active)
   if(aiming&&box.height>0){
     const bottomSheet=innerWidth<=560&&innerHeight>530
     const dx=bottomSheet?0:-Math.min(box.width*.48,innerWidth*.22)
     const dy=bottomSheet?Math.min(box.height/2,innerHeight*.275):0
     cam.setViewOffset(innerWidth,innerHeight,dx,dy,innerWidth,innerHeight)
   }else if(cam.view?.enabled)cam.clearViewOffset()
   w.staticFrame=false
   this.g.layoutPins=true
 }
 track(){
   const track=new Audio()
   track.preload='auto'
   track.addEventListener('ended',()=>{
      if(this.audio!==track)return
      this.audioState()
      if(this.sequence)this.forward(1)
   })
   for(const type of ['play','pause'])track.addEventListener(type,()=>this.audioState())
   track.addEventListener('error',()=>{if(this.audio===track)this.g.notice('暂时无法播放，可以先阅读这站的讲解。')})
   return track
 }
 preload(id){
   if(!publicStop(this.p,id)||this.nextAudio?.dataset.id===id)return
   const track=this.nextAudio=this.track()
   track.dataset.id=id
   track.src='./field/audio/'+encodeURIComponent(id)+'.mp3'
   track.load()
 }
 get current(){
   return this.sequence?.ids[this.sequence.index]||this.g.selected||this.trip?.stops[this.station]||['F03','A04',pier,'S01','F06','W03','P08','A04','P29','G12','F03',pier][this.viewIndex]||'F03'
 }
 get list(){return saved(this.p)}
 name(id){return id===pier?'西门游船码头路口':this.p.name(id)}
 refresh(){
   $('bagSize').textContent=this.list.length||''
   this.g.layoutPins=true
   document.body.classList.toggle('can-resume',!!this.journey.last?.trip)
 }
 init(){
   const q=new URLSearchParams(location.search),id=q.get('spot'),tab=q.get('tab')
   if(this.fieldLink.init(q))return
   const pages={journey:'journey',nearby:'nearby',photos:'photoSpots',memory:'memory',connect:'connectPhone'}
   if(Object.hasOwn(pages,tab)){this.action(pages[tab],id);return}
   if(q.has('tour')){
      this.plan({stops:q.get('tour').split(','),gate:q.get('gate')||'GATE_NORTH',mode:q.get('mode')||'balanced',voice:q.get('voice')!=='0'})
      if(this.trip){
        const url=new URL(location.href)
        for(const k of ['tour','mode','voice','gate'])url.searchParams.delete(k)
        history.replaceState(history.state,'',url)
      }
   }else if(publicStop(this.p,id))this.detail(id)
   if(tab==='planner')this.itinerary.form()
   if(tab==='route')this.itinerary.saved()
   if(tab==='agent')this.talk.open(this.current)
   if(tab==='shops')this.shops()
   if(tab==='discover')this.discover()
   if(!tab&&!id&&!q.has('tour')&&this.fieldMode)this.journey.open()
 }
 stop(){
   this.audio.pause()
   this.sequence=null
   $('story-player').hidden=true
   curtains().remove('listening')
   this.g.layoutPins=true
 }
 audioState(){
   for(const b of document.querySelectorAll('[data-act=voice]')){
     const playing=this.spoken===b.dataset.id&&!this.audio.paused
     b.innerHTML=playing?icon('pause')+'暂停':icon('play')+(this.audio.currentTime>0&&this.spoken===b.dataset.id&&!this.audio.ended?'继续听':'听讲解')
     b.setAttribute('aria-pressed',String(playing))
   }
 }
 listen(id,force=false){
   if(!publicStop(this.p,id))return
   if(this.talk.speaking)this.talk.stop()
   if(this.spoken!==id){
     this.audio.pause()
     this.spoken=id
     this.preload(id)
     this.audio=this.nextAudio
     this.nextAudio=null
   }else if(!this.audio.paused&&!force){this.audio.pause();return}
   if(force)this.audio.currentTime=0
   this.audio.play().catch(e=>{
     if(e.name!=='AbortError')this.g.notice('点一下「听讲解」即可播放。')
   })
 }
 toggle(id){
   if(!publicStop(this.p,id))return
   const list=this.list,removing=list.includes(id)
   if(list.length===8&&!removing)return this.g.notice('最多八站，请先到我的路线里调整。')
   save(this.p,removing?list.filter(v=>v!==id):[...list,id])
   this.refresh()
   this.detail(id,false)
   this.g.notice(removing?'已移出我的路线':'已加入我的路线 · 第 '+(list.length+1)+' 站')
 }
 detail(id,move=true){
   const g=this.g
   if(!publicStop(this.p,id)||this.w.busy||this.w.room)return
   if(this.spoken!==id||this.sequence)this.stop()
   g.selected=id
   if(move)this.w.focus(id)
   const p=this.p.pois[id],shop=merchants[id],room=!!DOORS[id]
   const open=!this.p.unavailable.has(id),saved=this.list.includes(id)
   const title=this.name(id)
   const subtitle=shop?shop.kind+'　/　'+shop.hint:(p?.group||'西门水岸')+'　/　'+(p?id:'码头')
   const story='<div class="reading">'+esc(stories[id])+'</div>'
   const audio=button('voice',icon('play')+'听讲解',id,'sound')
   const links=group([audio,chip('askPark','问 AI 导游',id),...(this.fieldMode?[]:[chip('land','在此落地',id)])])
   const extra=(room&&!this.fieldMode?group([chip('enter','走进工坊',id),...(this.w.street.has('p00')?[chip('street','街口实景','p00')]:[])])+
     fine('室内为建模复原。'+(id==='S02'?'酒坊门头尚待核实，街景使用共享街口。':'')):'')+
     (shop?fine('按园区导览资料标注。营业、体验安排和收费请以现场为准。'):'')
   const nearby=group([chip('spotCode','点位码',id),chip('scanSpot','扫码定位'),...(this.journey.target()&&this.journey.target()!==id?[chip('detour','插到下一站',id)]:[])])+this.nearby(id)
   const pic=photos[id]?'<div class="reference">'+photo(photos[id])+'<span>园区实拍参考</span></div>':''
   const foot=open?pair(action('collect',saved?'移出路线':'＋ 加入路线',id,true),action('navigate','导航前往',id)):
      fine('运营演示中此处已暂停接待。')
   const atStop=this.trip&&this.trip.stops[this.station]===id&&this.arrived
   g.panel('poi',title,subtitle,pic+story+links+(open?extra:'')+nearby,
     atStop?this.nextButton()+action('trip','查看全程','',true):foot)
   this.audioState()
 }
 nearby(id){return this.explore.nearby(id)}
 shopRow(id){
   const item=merchants[id]
   return button('spot','<span class="type-seal">'+item.kind+'</span><span><strong>'+esc(this.name(id))+'</strong><small>'+
     (this.p.unavailable.has(id)?'暂停接待 · 演示':item.hint)+'</small></span>'+icon('next'),id,'shop-row')
 }
 shops(kind='全部'){
   this.filter=kind
   this.w.interrupt()
   const list=Object.keys(merchants).filter(id=>publicStop(this.p,id)&&(kind==='全部'||merchants[id].kind===kind))
   const tabs=['全部',...new Set(Object.values(merchants).map(m=>m.kind))]
   this.g.panel('shops','逛店与手作','园区名录　/　'+list.length+' 处',
     group(tabs.map(k=>chip('shops',k,k,kind===k)))+list.map(id=>this.shopRow(id)).join('')+group([this.fieldMode?chip('nearby','附近服务'):chip('workshops','非遗工坊导览'),chip('custom','定制旅行')]),
     fine('选择店名，在实景里找到它。开放时间和价格请向现场确认。'))
   if(list.length){this.g.selected=list[0];this.w.focus(list[0])}
 }
 discover(){
   const cards=itineraries.map((r,i)=>{
     const route=this.p.itinerary('GATE_NORTH',r.ids)
     const line=r.ids.map(id=>this.name(id)).join(' · ')
     return '<article class="excursion"><button class="excursion-photo" data-act="trail" data-id="'+i+'">'+photo(r.cover)+
       '<span><small>'+r.kind+'　/　'+r.ids.length+' 站</small><b>'+r.title+'</b></span></button>'+
       '<p>'+esc(line)+'</p><div class="excursion-actions"><small>'+(route?'北门起约 '+meters(route.meters):'当前无法通行')+'</small>'+
       (this.fieldMode?'':button('listenTrail',icon('play')+'听一圈',i,'link'))+button('trail','看路线 →',i,'link')+'</div></article>'
   }).join('')
   this.g.panel('discover','实景推荐','三条散步路线　/　沿途讲解',cards+group(this.fieldMode?[chip('photoSpots','拍照机位'),chip('nearby','附近服务')]:[chip('views','航拍机位'),chip('yanxue','研学主题'),chip('comfort','少坡林荫')]),
     action('custom','按人群和时间定制行程'))
 }
 forward(delta){
   const s=this.sequence
   if(!s)return
   const next=s.index+delta
   if(next<0)return
   if(next>=s.ids.length){
     this.stop()
     this.g.notice('听览结束，可以从我的路线继续游览。')
     return
   }
   this.narrate(s.ids,next)
 }
 narrate(ids,index=0){
   const id=ids[index]
   if(!publicStop(this.p,id))return
   this.g.close()
   this.w.interrupt()
   this.sequence={ids,index}
   this.g.selected=id
   this.w.focus(id)
   const player=$('story-player')
   curtains().add('listening')
   player.hidden=false
   player.innerHTML='<div class="story-head"><small>'+order(index)+' / '+String(ids.length).padStart(2,'0')+'</small><strong>'+esc(this.name(id))+'</strong>'+
     button('stopStory',icon('close'),'','read-close','aria-label="结束听览"')+'</div><p>'+esc(stories[id])+'</p><div class="story-controls">'+
     button('previousStory',icon('prev'),'','read-prev','aria-label="上一站" '+(index?'':'disabled'))+
     button('voice',icon('play')+'听讲解',id,'sound')+
     button('nextStory',index+1<ids.length?'下一站 '+icon('next'):'完成听览','','read-next')+
     button('spot','看详情',id,'read-detail')+'</div>'
   this.listen(id,true)
   this.preload(ids[index+1])
   this.g.layoutPins=true
 }
 plan(input,show=true){
   const data=validateTrip(this.p,input)
   const origin=validPoint(this.p,input.origin)?input.origin:this.journey.confirmed||data?.gate
   const route=data&&validRoute(this.p,origin,data.stops,data.mode)
   if(!route||route.stops.length!==data.stops.length||route.stops.some((v,i)=>v!==data.stops[i]))return this.g.notice('有站点暂停或路线不通，请到行程推荐里调整。')
   this.stop()
   if(origin!==data.gate&&!input.ongoing){
     const d=new Date(),schedule=timeline(this.p,origin,data.stops,data.mode,d.getHours()*60+d.getMinutes())
     if(schedule){data.rows=schedule.rows;input={...input,elapsed:schedule.elapsed,finish:schedule.finish}}
   }
   this.trip={...data,origin,exit:input.exit,rest:input.rest,deadline:input.deadline,minutes:input.minutes,title:input.title,reason:input.reason,elapsed:input.elapsed,finish:input.finish,option:input.option}
   this.station=0
   this.preview=false
   this.arrived=false
   this.g.start=nodeOf(this.p,origin)
   this.g.style=data.mode
   this.g.selected=data.stops[0]
   if(data.voice)this.preload(data.stops[0])
   save(this.p,data.stops)
   this.journey.begin(input)
   this.refresh()
   this.g.setRoute(route,'visitor')
   if(show)this.tripCard()
 }
 tripCard(){
   if(!this.trip)return
   const {stops,mode,gate,rows}=this.trip
   const origin=this.trip.origin||gate
   const total=validRoute(this.p,origin,stops,mode)
   const list=stops.map((id,i)=>button('spot','<span class="order">'+order(i)+'</span><span><strong>'+esc(this.name(id))+'</strong><small>'+
     (rows[i]?esc(rows[i].arrive+' – '+rows[i].until):esc(merchants[id]?.hint||this.p.pois[id]?.group||'码头'))+'</small></span>'+icon('next'),id,'shop-row')).join('')
   const time=this.trip.elapsed?'<div class="time-summary"><b>约 '+this.trip.elapsed+' 分钟</b><span>预计 '+esc(this.trip.finish)+' 结束</span></div>':''
   const over=this.trip.deadline?this.trip.elapsed-minutesLeft(this.trip):0
   const alt=this.itinerary.options?.length>1&&Number.isInteger(this.trip.option)
   this.g.panel('trip',this.trip.title||'我的实景游程',this.name(origin)+'出发　/　'+stops.length+' 站'+(total?'　约 '+meters(total.meters):''),
     group([chip('journey','行程管家'),chip('shareTrip','同行分享'),chip('adjustTour','重排剩余')])+
     time+(over>0?'<p class="warn">预计超出剩余时间 '+over+' 分钟，可重排行程或提前离园。</p>':'')+
     (this.trip.rest?fine('已留出 '+this.trip.rest+' 分钟休息时间。'):'')+
     (this.trip.exit?fine('游览后返回'+esc(this.name(this.trip.exit))+'，已计入步行时间。'):'')+
     (this.trip.reason?fine(esc(this.trip.reason)):'')+list+
     group([chip('custom','调整行程'),chip('myGuide','编辑站点'),...(alt?[chip('alternate',this.trip.option?'查看首选':'换一条短线')]:[])])+
     fine('按园区路网分段领航，停留和步行时间均为预估。'),
     this.fieldMode?pair(action('journey','行程管家','',true),action('startLeg','查看下一站')):this.arrived?this.nextButton():pair(action('listenTrip','随导游听览','',true),action('startLeg',this.station?'继续领航':'开始领航')))
 }
 lead(index=this.station,progress=0){
   const t=this.trip
   if(!t)return
   if(index>=t.stops.length){
      return this.journey.finish()
   }
   const id=t.stops[index],prev=t.stops[index-1]
   const start=nodeOf(this.p,index?prev:t.origin||t.gate)
   const r=this.p.itinerary(start,[id],t.mode)
   if(!r||r.stops[0]!==id)return this.g.notice('这段路线暂时不通，请调整行程。')
   this.stop()
   this.station=index
   this.preview=false
   this.arrived=false
   this.g.selected=id
   this.g.start=start
   this.journey.record()
   if(this.fieldMode){this.g.navigate(id);return}
   if(t.voice)this.preload(id)
   const track=this.g.setRoute(r,'visitorLeg',false)
   if(!track?.length){this.onArrival();return}
   if(progress>0&&progress<track.length){this.w.nav.s=progress;this.w.layers.progress(progress)}
   this.g.lead()
 }
 nextButton(){
   const id=this.trip.stops[this.station+1]
   return action('nextLeg',id?'下一站 · '+esc(this.name(id))+' →':'完成本次游览')
 }
 onArrival(preview=false){
   this.preview=preview
   const id=this.trip.stops[this.station]
   this.arrived=true
   this.journey.record()
   this.detail(id,false)
   if(this.preview)this.g.navbar()
   if(this.trip.voice)this.listen(id,true)
 }
 action(act,id,target){
   if(act!=='readReply'&&act!=='question'&&act!=='submitQuestion'&&this.g.active==='askPark')this.talk.stop()
   if(this.sequence&&!['previousStory','nextStory','voice'].includes(act))this.stop()
   if(!this.sequence&&!['voice','collect','full','pins','in','out','hud','enter','station'].includes(act))this.audio.pause()
   if(['journey','photoSpots','nearby','scanSpot','spotCode','shareTrip','connectPhone','memory','adjustTour'].includes(act))this.journey.pause()
   if(this.journey.action(act,id,target)||this.fieldLink.action(act,id)||this.explore.action(act,id)||this.talk.action(act,id))return true
   switch(act){
     case 'sendPoint':sendPoint(this,id);break
     case 'connectPhone':connect(this);break
     case 'enablePhone':connect(this,'open');break
     case 'disablePhone':connect(this,'close');break
     case 'voice':this.listen(id);break
     case 'spot':this.detail(id);break
     case 'collect':this.toggle(id);break
     case 'shops':this.shops(id||'全部');break
     case 'discover':this.discover();break
     case 'custom':this.itinerary.form(id==='include');break
     case 'generate':this.itinerary.generate();break
     case 'alternate':this.itinerary.use(1-this.trip.option);break
     case 'myGuide':this.itinerary.saved();break
     case 'earlier':case 'later':case 'remove':this.itinerary.edit(id,act);break
     case 'useSaved':this.itinerary.openSaved();break
     case 'askPark':this.talk.open(id||this.g.selected||this.journey.confirmed||this.journey.target()||this.current);break
     case 'submitQuestion':this.talk.ask();break
     case 'question':this.talk.ask(document.querySelector('[data-act="question"][data-id="'+id+'"]').textContent);break
     case 'readReply':this.talk.read();break
     case 'suggestedTour':this.talk.apply();break
     case 'trail':{
       const t=itineraries[id]
       if(t)this.plan({title:t.title,stops:t.ids,voice:this.itinerary.values.voice!==false})
       break
     }
     case 'listenTrail':if(itineraries[id])this.narrate(itineraries[id].ids);break
     case 'listenTrip':if(this.trip)this.narrate(this.trip.stops,this.station);break
     case 'startLeg':this.lead();break
     case 'nextLeg':this.lead(this.station+1);break
     case 'seeStop':
       if(this.trip){
         this.w.interrupt()
         const id=this.trip.stops[this.station]
         this.w.focus(id)
         this.onArrival(true)
         this.g.notice('仅预览本站，实际到达请以现场为准。')
       }
       break
     case 'trip':this.tripCard();break
     case 'guided':this.narrate(this.trip?.stops||itineraries[0].ids,this.trip?this.station:0);break
     case 'previousStory':this.forward(-1);break
     case 'nextStory':this.forward(1);break
     case 'stopStory':this.stop();break
     default:return false
   }
   return true
 }
}

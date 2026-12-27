import {Visitor} from './visitor.js'
import {merchants} from '../merchants.mjs'
import {publicStop} from '../tour.mjs'
import {World} from './world.js'
import {Campaign,ARCH,TIMBER,INGRESS,DOORS,MARK,dispatchTeams,heat} from './park.mjs'
import {icon,drawIcons} from './icons.js'
import {vistas,examples,modes,htmlButton as btn,action,chip,group,pair,esc,metric,row,fine,note,notes,section,
  nameOf,amount,meters,stageNo,poiRow,startSelect,planner,routeInfo,legend,leadActions,workshops,compare,
  priceList,planResult,operations,facilities,funnel} from './content.js'
import {
  YANXUE_LIVE_URL,
  buildStudyRoute,
  findActiveStop,
  parseImportedYanxuePayload,
  loadCustomRoutes,
  saveCustomRoutes,
  mergeRouteLibraries,
  encodeRouteForUrl,
  decodeRouteFromUrl,
  parseSyncResponse,
} from '../yanxue.js'

const $=id=>document.getElementById(id)
const body=document.body
const flag=(name,v)=>body.classList.toggle(name,!!v)
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const within=(v,min,max)=>v>=min&&v<=max
const fail=e=>{
  $('loading').className='fail'
  $('progress').textContent=e.message||String(e)
  $('retry').hidden=false
}
function getStorage(){
  try{localStorage.setItem('yl.pure.test','1');localStorage.removeItem('yl.pure.test');return localStorage}
  catch{
    const map=new Map()
    return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),key:i=>[...map.keys()][i],get length(){return map.size}}
  }
}
function journey(){
  try{
    const key='yl.pure.journey'
    if(!sessionStorage.getItem(key))sessionStorage.setItem(key,crypto.randomUUID())
    return sessionStorage.getItem(key)
  }catch{return String(Math.random())}
}

class Guide {
  constructor(){
    this.campaign=new Campaign(getStorage(),journey())
    this.start=INGRESS
    this.request=examples[0]
    this.config={}
    this.index=0
    this.pins=true
    this.marks=new Map()
    this.ops=false
    this.before=false
    this.active=''
    this.log=[]
    this.style='balanced'
    this.studyBaseRoutes=[]
    this.studyZones=[]
    this.studyCustomRoutes=loadCustomRoutes(getStorage())
    this.studyBuilt=null
    this.studyActive=null
    this.studyStopIndex=0
    this.studyStartOffset=0
    this.studyLastAnnounced=-1
    this.studySyncUrl=YANXUE_LIVE_URL
    this.world=new World($('scene'),{
      stage:s=>{$('progress').textContent=s},
      data:(park,spec)=>{this.park=park;this.spec=spec;this.sync(false)},
      paint:()=>this.reveal(),
      ready:()=>{this.visitor=new Visitor(this);this.bindPins();this.loadYanxueLibrary();this.reveal()},
      notice:s=>this.notice(s),
      metrics:v=>this.metrics(v),
      labels:()=>this.labels(),
      busy:s=>{$('busy').textContent=s;$('busy').hidden=!s},
      veil:on=>$('veil').classList.toggle('on',on),
      fade:()=>delay(this.world.reduced?5:440),
      room:room=>this.indoor(room),
      entered:id=>{
        this.campaign.record(id,'entry')
        this.log.push({event:'enter',id})
      },
      exited:(id,walk,mode)=>{
        this.log.push({event:'exit',id,walk,mode})
        this.notice(mode==='street'?(id==='S01'?'已回到豆腐坊门前':'已回到作坊街公共入口'):
          walk?'已回到工坊街口':'街口地面支撑不足，已回到工坊外的航拍机位')
      },
      select:id=>this.detail(id,false),
      inspect:(p,s)=>this.notice('重建表面高度 '+p.y.toFixed(2)+' m'+(s?.crown?' · 上方覆盖高 '+s.crown.toFixed(1)+' m':'')),
      landed:id=>{this.start=this.world.nearest();this.notice((id?this.park.name(id)+' · ':'')+'WASD 行走，拖动环顾，Shift 快步')},
      paused:n=>{this.navbar();this.log.push({event:'manual',s:n.s})},
      navigation:n=>{this.stopTour();this.navbar();this.log.push({event:'lead',kind:n.kind})},
      arrived:n=>this.arrive(n),
      reroute:()=>this.replan(),
      xr:on=>this.notice(on?'手柄摇杆移动，扳机点选工坊':'已退出立体漫游'),
      error:fail,
    })
    this.bind()
    this.postcard()
    if(this.world.sceneOnly){
      body.classList.add('clean')
      $('restore').hidden=false
      $('restore').title='打开游客导览 · H'
      window.addEventListener('pagehide',()=>{
        if(this.world.sceneOnly){this.world.dispose();this.world.renderer.forceContextLoss()}
      },{once:true})
      window.addEventListener('pageshow',e=>{if(e.persisted&&this.world.sceneOnly)location.reload()})
    }
    this.world.init().catch(fail)
  }
  reveal(){
    if(!this.world.live&&!this.world.sceneOnly){$('progress').textContent='建立地表与碰撞索引';return}
    if(!this.world.firstDraw){$('progress').textContent='正在绘制首个实景机位';return}
    if(this.world.quality!=='overview'&&!this.world.field.stats.complete){
      this.preparingAt??=performance.now()
      if(performance.now()-this.preparingAt<2800){
        $('progress').textContent='正在预载首个机位的实景细节'
        clearTimeout(this.warmTimer)
        this.warmTimer=setTimeout(()=>this.reveal(),100)
        return
      }
    }
    if(!$('loading').classList.contains('fail'))$('loading').classList.add('done')
    if(!this.ready&&this.visitor){
      this.ready=true
      this.visitor.init()
    }
  }
  bind(){
    document.addEventListener('click',e=>{
      const target=e.target.closest('button[data-act]')
      if(!target||target.disabled)return
      const {act,id}=target.dataset
      this.act(act,id,target).catch(error=>{console.error(error.message);this.notice(error.message)})
    })
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape')this.visitor?.talk.stop()
      if(e.key==='Escape'){
        if(this.visitor?.sequence){this.visitor.stop();return}
        this.visitor?.audio.pause()
        if(body.classList.contains('clean'))this.clean()
        else if(this.active)this.close()
        else if(this.world.room)this.world.exit()
        else this.world.interrupt()
      }
      if(e.target.closest?.('input,textarea,select,[contenteditable]'))return
      if(e.code==='KeyH')this.clean()
      if(e.code==='KeyV'&&!this.ops)this.world.lift()
      if(e.code==='Space'&&e.target===body&&this.world.nav&&!this.world.room){
        e.preventDefault()
        if(this.world.nav.active)this.world.interrupt()
        else this.lead()
      }
      if(this.touring)this.stopTour()
    })
    $('scene').addEventListener('pointerdown',()=>this.stopTour())
    $('scene').addEventListener('wheel',()=>this.stopTour(),{passive:true})
    $('panel').addEventListener('input',e=>{
      if(e.target.id==='poiSearch')this.searchList(e.target.value)
      if(e.target.id==='wish')this.request=e.target.value
    })
    $('panel').addEventListener('change',e=>{
      if(e.target.id==='origin'){
        this.start=e.target.value
        if(this.active==='route')this.navigate(this.destination,false)
        else if(this.active==='comfort')this.comfort(this.variant)
      }
    })
    $('panel').addEventListener('keydown',e=>{
      if(e.target.id==='wish'&&e.key==='Enter'&&!e.isComposing&&!e.shiftKey){
        e.preventDefault()
        this.solve().catch(e=>this.notice(e.message))
      }
    })
    for(const b of $('joystick').querySelectorAll('[data-key]')){
      b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);this.world.key(b.dataset.key,true)})
      for(const k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,()=>this.world.key(b.dataset.key,false))
    }
    window.addEventListener('storage',e=>{
      if(e.key===this.campaign.key)this.sync(true)
      else if(e.key?.startsWith(this.campaign.prefix+'visit.')&&this.active==='funnel')this.opsPanel('funnel',true)
    })
  }
  notice(s){
    clearTimeout(this.notifyTimer)
    $('snack').hidden=false
    $('snack').textContent=s
    this.notifyTimer=setTimeout(()=>{$('snack').hidden=true},3700)
  }
  clean(){
    if(this.world.sceneOnly){
      if(this.openingGuide||!this.world.firstDraw)return
      this.openingGuide=true
      $('busy').textContent='正在载入园内导览…'
      $('busy').hidden=false
      this.world.enableNavigation().then(()=>{
        const url=new URL(location.href)
        url.searchParams.delete('view')
        history.replaceState(history.state,'',url)
        body.classList.remove('clean')
        $('restore').hidden=true
      }).catch(fail).finally(()=>{$('busy').hidden=true;this.openingGuide=false})
      return
    }
    const on=body.classList.toggle('clean')
    $('restore').hidden=!on
  }
  panel(key,title,kicker,html,footer='',maintain=false){
    const el=$('panel')
    const old=el.querySelector('.scroller')?.scrollTop??0
    const changed=key!==this.active
    if(changed&&this.active==='askPark')this.visitor?.talk.stop()
    if(changed)$('snack').hidden=true
    this.active=key
    el.dataset.view=key
    if(this.visitor)this.visitor.reframe()
    el.innerHTML='<header class="split"><div><div class="eyebrow '+(this.ops?'sim':'')+'">'+esc(kicker)+'</div><h2>'+esc(title)+'</h2></div>'+
      btn('close',icon('close'),'','close','aria-label="关闭面板"')+'</header><div class="scroller">'+html+'</div><footer>'+footer+'</footer>'
    el.hidden=false
    if(maintain)el.querySelector('.scroller').scrollTop=old
    el.classList.toggle('fresh',changed)
    flag('panel',true)
    for(const b of $('dock').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.act===key||(key==='result'&&b.dataset.act==='plan')||(key==='yanxue-detail'&&b.dataset.act==='yanxue')))
    this.layoutPins=true
  }
  close(){
    if(this.active==='askPark')this.visitor?.talk.stop()
    this.active=''
    $('panel').hidden=true
    $('panel').replaceChildren()
    this.visitor?.reframe()
    flag('panel',false)
    for(const b of $('dock').querySelectorAll('button'))b.setAttribute('aria-pressed','false')
    this.layoutPins=true
  }
  search(){
    this.panel('search','找景点','园内索引 · '+this.park.data.pois.filter(p=>p.is_public).length+' 处',
      '<input id="poiSearch" type="search" placeholder="输入名称、编号或区域" aria-label="搜索景点">'+
      group(['全部','作坊区','游乐区','萌宠','餐厅'].map(t=>chip('filter',t,t==='全部'?'':t)))+
      '<div id="matches"></div>')
    this.searchList('')
    if(innerWidth>750)$('poiSearch').focus({preventScroll:true})
  }
  searchList(s){
    const list=this.park.search(s).filter(p=>this.ops||p.is_public)
    const anchor=['S01','S02','A04','F03','P08','W04','F01']
    const rank=p=>anchor.includes(p.id)?anchor.indexOf(p.id):99
    list.sort((a,b)=>rank(a)-rank(b))
    $('matches').innerHTML=fine('找到 '+list.length+' 处'+(this.ops?'':'开放参观点 · 不含园务区域'))+list.map(p=>poiRow(this.park,p)).join('')
  }
  detail(id,move=true,fromOffer=false){
    if(!this.ops&&this.visitor&&publicStop(this.park,id)&&!fromOffer)return this.visitor.detail(id,move)
    const w=this.world,p=this.park.pois[id]
    if(!p||w.room||w.busy)return
    if(this.ops){this.facilityView(id);return}
    this.selected=id
    const isRoom=!!DOORS[id],available=this.park.status(id)==='开放'
    if(move)w.focus(id)
    if(isRoom){
      this.campaign.record(id,'exposure')
      this.campaign.record(id,'detail')
    }
    const info=fine('建议停留 '+p.stay_min+' 分钟 · '+(p.shaded_or_indoor?'可休整':'户外')+' · 位置依航拍与导览图配准')
    const room=this.park.rooms[id]
    const hot=id==='A04'||p.group.includes('萌宠')
    const rec=hot?this.park.referral(p.nearest_nav_node,this.campaign.state.preferred):null
    this.ref=fromOffer?this.offer:null
    if(rec){
      this.offer=rec
      this.campaign.record(rec.id,'exposure')
    }
    const bonus=rec?'<div class="offer"><small>跨桥优享 · '+MARK+'</small><strong>'+nameOf(this.park,rec.id)+'</strong>'+
      fine('沿途约 '+rec.route.walkMin+' 分钟，可免费步入参观')+action('offer','看看作坊 '+icon('arrow'),rec.id)+'</div>':''
    const street=isRoom&&this.world.street.has('p00')
    const desc=isRoom?'<p>'+esc(id==='S01'?'从石磨制浆到青砖灶台，再看木榨压制豆腐。':'走进酒坊，看陶缸发酵、木甑蒸酿与酒坛封泥。')+'</p>'+
      (street?action('street',id==='S01'?'看豆腐坊门前实景':'看作坊街公共入口','p00',true)+
        (id==='S02'?fine('酒坊门头尚未核验，进出共用豆腐坊前的街景机位。'):''):'')+
      '<h3>透明价目</h3>'+priceList(this.park,id)+
      (fromOffer?note('跨桥优享 · '+MARK+'<br>从'+nameOf(this.park,this.start)+'出发，约 '+this.offer.route.walkMin+' 分钟。'):''):
      '<p>'+esc(p.price_note||p.note||'项目以园区现场开放情况为准。')+'</p>'+bonus
    const footer=available?(isRoom?action('enter',icon('door')+'推门步入工坊',id):'')+
      pair(action('navigate','导航前往',id,isRoom),action('land','立即前往',id,true)):
      notes(['当前暂停接待 · '+MARK])
    this.panel('poi',this.park.name(id),p.group+' · '+id,info+desc+(isRoom?fine('室内为 4K 烘焙复原，室外仍为实拍 3DGS。'):'')+
      (!isRoom?fine('费用为 2024–2026 年资料参考，以现场为准。'):''),footer)
  }
  workshops(){
    const park=this.park,rec=park.referral('FERRIS_PLAZA',this.campaign.state.preferred)
    this.offer=rec
    if(rec)this.campaign.record(rec.id,'exposure')
    this.panel('workshops','东南作坊街','非遗体验 · 顺路游',workshops(park,rec))
    this.world.capture(1500)
  }
  setRoute(route,source,frame=true){
    const w=this.world
    if(this.visitor&&!['visitor','visitorLeg'].includes(source)){
      this.visitor.journey.record()
      this.visitor.trip=null
    }
    this.routing=source
    const track=w.setRoute(route)
    if(['yanxue','visitor','visitorLeg'].includes(source)&&route?.nodes?.length){
      const pts=[]
      let last=null
      for(const id of route.nodes){
        const p=this.park.nodes[id]?.three
        if(!p)continue
        if(last){
          const dx=p[0]-last[0],dz=p[2]-last[2],len=Math.hypot(dx,dz)
          const steps=Math.max(1,Math.floor(len/15))
          for(let k=1;k<=steps;k++)pts.push(last[0]+dx*k/steps,last[2]+dz*k/steps)
        }else pts.push(p[0],p[2])
        last=p
      }
      w.field?.setCorridor?.(pts,true)
    }else w.field?.setCorridor?.([],false)
    flag('guiding',!!track)
    this.navbar()
    if(route&&frame)w.frameRoute(route)
    this.log.push({event:'route',source,nodes:route?.nodes??[],bridges:route?.bridges??[]})
    return track
  }
  navigate(id,frame=true){
    this.destination=id
    this.selected=id
    const s=this.start
    const prefer=this.ref?.id===id&&this.ref?.route.start===s?this.park.referral(s,id,this.style):null
    const r=prefer?.id===id?prefer.route:this.park.itinerary(s,[id],this.style,this.foot(s))
    const track=this.setRoute(r,'direct',frame)
    const mode=group(Object.entries(modes).map(([k,n])=>chip('routeStyle',n,k,k===this.style)))
    if(DOORS[id]&&r)this.campaign.record(id,'navigation')
    const here=this.world.foot?this.world.nearest():null
    const extra=prefer?.via?note('顺路经过'+nameOf(this.park,prefer.via)+'，比直达多 '+prefer.extra+' 米。'):''
    let footer=track?.length?leadActions(id):''
    if(DOORS[id]&&r)footer+=action('enter',icon('door')+'推门步入工坊',id,true)
    this.panel('route',this.park.name(id),'路线预览 · 空间估计',startSelect(this.park,s,here)+mode+
      routeInfo(this.park,r)+extra+legend(track),footer)
  }
  planner(){
    const here=this.world.foot?this.world.nearest():null
    this.panel('plan','今天怎么玩','本地预算估算',planner(this.park,this.start,here,this.request,this.config),
      action('solve',icon('spark')+'规划游园路线'))
  }
  foot(from){
    return this.world.foot&&from===this.world.nearest()?this.world.foot.clone():undefined
  }
  async solve(){
    const text=$('wish')?.value.trim()??this.request
    if(!text){this.notice('请填写人数、预算或想去的景点');return}
    this.request=text
    const waiting=$('panel').querySelector('[data-act="solve"]')
    if(waiting){waiting.disabled=true;waiting.textContent='正在核对路线与预算'}
    const revision=this.campaign.state.revision
    const current=this.active
    const plan=await this.park.suggest(text,this.start,this.config,this.foot(this.start))
    if(this.active!==current||this.ops)return
    if(this.campaign.state.revision!==revision)return this.solve()
    this.plan=plan
    const track=this.setRoute(plan.route,'plan')
    this.panel('result',plan.route?'你的游园路线':'需要调整条件','预计开支 · 仅供参考',planResult(this.park,plan,track),
      plan.route?leadActions():action('plan','重新规划'))
  }
  comfort(i=1){
    const routes=this.park.compare(this.start,['F03','S01'])
    this.variant=i
    const track=this.setRoute(routes[i],'comfort')
    this.panel('comfort','哪条路更舒服','同一出发点 · 三种走法',
      compare(this.park,routes,i,track)+startSelect(this.park,this.start,this.world.foot?this.world.nearest():null),track?.length?leadActions():'')
  }
  lead(fast=false){
    const w=this.world
    if(!w.nav)return
    if(w.nav.arrived){w.nav.s=0;w.nav.arrived=false}
    this.close()
    this.stopTour()
    w.lead(fast?6:1)
  }
  arrive(n){
    this.start=n.route.nodes.at(-1)
    const id=n.route.stops.at(-1)
    this.navbar()
    if(this.routing==='visitorLeg'&&this.visitor.trip)this.visitor.onArrival()
    else if(publicStop(this.park,id)){
      this.detail(id,false)
      if(!this.ops&&this.visitor&&this.routing==='direct')this.visitor.listen(id,true)
    }
    this.notice((n.kind==='walk'?'步行到达':'空中预览结束')+' · '+this.park.name(id))
  }
  navbar(){
    const el=$('navstrip'),n=this.world.nav
    el.hidden=!n||this.ops||this.world.room!=null
    if(el.hidden)return
    if(this.routing==='visitor'||this.routing==='visitorLeg'){
      const t=this.visitor.trip,i=this.visitor.station
      if(t){
        const preview=this.routing==='visitor'
        const name=preview?'实景游程 · '+t.stops.length+' 站':(i+1)+' / '+t.stops.length+'　'+this.visitor.name(t.stops[i])
        const time=!preview&&t.rows[i]?t.rows[i].arrive+'　':''
        const state=this.visitor.preview?'预览本站':n.arrived?'本站已到达':n.active?(n.kind==='walk'?'第一视角':'低空领航'):n.paused?'已暂停':'领航就绪'
        el.innerHTML='<div><b>'+esc(name)+'</b><small>'+esc(time+state+' · '+meters(Math.max(0,n.track.length-n.s)))+'</small>'+
          '<progress value="'+n.s+'" max="'+Math.max(1,n.track.length)+'"></progress></div>'+
          btn('trip',icon('route'),'','','aria-label="查看游程"')+
          (preview?btn('startLeg','开始领航'):n.arrived||this.visitor.preview?btn('nextLeg',i+1<t.stops.length?'下一站':'完成'):
            btn(n.active?'pause':'resume',n.active?'暂停':'继续')+btn('seeStop','看本站'))+
          btn('cancel',icon('close'),'','','aria-label="结束导航"')
        return
      }
    }
    const active=n.active
    const remaining=meters(Math.max(0,n.track.length-n.s))
    const title=n.arrived?'已抵达终点':active?n.kind==='walk'?'第一视角步行':'沿线低空浏览':n.paused?'手动接管':'路线已就绪'
    const label=n.arrived?'重播':active?'暂停':n.paused?'继续':'出发'
    if(this.routing==='yanxue'&&this.studyActive){
      const walked=Math.min(this.studyActive.route.meters,(this.studyStartOffset||0)+n.s)
      const {current,index}=findActiveStop(this.studyActive,walked)
      this.studyStopIndex=index
      if(active&&index!==this.studyLastAnnounced){
        this.studyLastAnnounced=index
        if(current)this.notice('第 '+(index+1)+' 站 · '+current.location+'：'+current.activityName)
      }
      const total=this.studyActive.resolvedStops.length
      const roomId=DOORS[current?.targetId]?current.targetId:null
      el.innerHTML='<div><b>'+esc(this.studyActive.studyRoute.name)+' · 第 '+(index+1)+'/'+total+' 站</b>'+
        '<small>'+title+' · '+esc(current?.location||'')+' · 剩余 '+remaining+' · 走廊LOD2预取</small>'+
        '<span class="yx-sub">'+esc(current?.activityName||'')+(current?.task?' — '+esc(current.task):'')+'</span>'+
        '<progress value="'+walked+'" max="'+Math.max(1,this.studyActive.route.meters)+'"></progress></div>'+
        btn('yxPrev',icon('prev'),'','','aria-label="上一站"')+
        btn(active?'pause':'resume',icon(active?'pause':'play')+label,'','','aria-label="'+label+'研学漫游"')+
        btn('yxNext',icon('next'),'','','aria-label="下一站"')+
        (roomId?btn('enter',icon('door')+'进坊',roomId,'','aria-label="步入工坊"'):'')+
        btn('yxDetail',icon('route'),'','','aria-label="研学分站清单"')+
        btn('cancel',icon('close'),'','','aria-label="结束研学导航"')
      return
    }
    const next=this.park.name(n.route.stops.at(-1))
    el.innerHTML='<div><b>'+title+' · '+esc(next)+'</b><small>'+remaining+' · '+(active?'WASD 随时接管':'路线仍保留')+
      '</small><progress value="'+n.s+'" max="'+n.track.length+'"></progress></div>'+
      btn(active?'pause':'resume',icon(active?'pause':'play')+label,'','','aria-label="'+label+'领航"')+
      btn('cancel',icon('close'),'','','aria-label="结束导航"')
  }
  indoor(room){
    flag('inside',room)
    this.close()
    $('interior').hidden=!room
    this.navbar()
    if(!room)return
    $('workshopTitle').textContent=this.park.name(room.id)
    $('stations').innerHTML=room.stops.map(([name],i)=>btn('station','<span>0'+(i+1)+'</span>'+esc(name),i,'','aria-pressed="'+(i===0)+'"')).join('')
  }
  sync(refresh){
    if(!this.park)return
    const prev=this.state
    const state=this.state=this.campaign.state
    const key=items=>items.slice().sort().join(',')
    const changed=!prev||key(prev.closed)!==key(state.closed)
    const closed=new Set(state.closed)
    if(changed)for(const k of [...Object.keys(this.park.bridges),...this.park.data.pois.filter(p=>p.is_public).map(p=>p.id)])
      this.park.facility(k,closed.has(k))
    $('condition').hidden=!closed.size||this.ops
    $('condition').textContent=closed.size+' 处暂停 · '+MARK
    if(!refresh||!this.ready)return
    if(this.ops){this.opsPanel(this.active||'dispatch',true);return}
    if(this.world.room){
      if(closed.has(this.world.room.id))this.notice('工坊暂停接待，可由原门离开 · '+MARK)
      return
    }
    if(changed&&this.world.route)this.replan()
    if(this.active==='workshops')this.workshops()
    else if(this.active==='poi'&&this.selected)this.detail(this.selected,false)
    const promo=prev&&state.preferred!==prev.preferred
    if(promo)this.notice('跨桥优享已更新 · '+this.park.name(state.preferred)+' · '+MARK)
  }
  replan(){
    const w=this.world,r=w.route
    if(!r||this.ops)return
    const active=w.nav?.active
    const kind=w.nav?.kind,speed=w.nav?.speed
    if(w.foot&&kind==='walk')this.start=w.nearest()
    if(this.routing==='visitor'||this.routing==='visitorLeg'){
      const next=this.park.itinerary(r.start,r.stops,r.mode)
      this.setRoute(next,this.routing,false)
      if(!next){this.close();this.notice('沿途设施调整，请重新规划路线。');return}
    }else if(this.routing==='direct'){
      this.ref=null
      this.navigate(this.destination,false)
    }else if(this.routing==='comfort')this.comfort(this.variant)
    else if(this.routing==='plan'){
      const updated=this.plan=this.park.plan(this.request,this.start,[],this.foot(this.start))
      const track=this.setRoute(updated.route,'plan',false)
      this.panel('result','已重算游园路线','设施调整 · '+MARK,planResult(this.park,updated,track),track?.length?leadActions():'')
    }else if(this.routing==='yanxue'&&this.studyActive){
      const updated=buildStudyRoute(this.studyActive.studyRoute,this.park,this.style,this.studyZones)
      if(updated){
        this.studyActive=updated;this.studyBuilt=updated
        this.setRoute(updated.route,'yanxue',false)
      }
    }else this.setRoute(this.park.itinerary(this.start,r.stops,r.mode,this.foot(this.start)),'direct',false)
    this.log.push({event:'reroute',blocked:[...this.park.closed],route:w.route?.bridges})
    if(active&&w.nav)this.lead(speed>2)
    this.notice((w.route?'设施状态有变，已重算路线':'目的地暂不可达，领航已停止')+' · '+MARK)
  }
  publish(fields){
    this.campaign.publish(fields)
    this.sync(true)
  }
  toggle(id){
    const closed=new Set(this.campaign.state.closed)
    if(closed.has(id))closed.delete(id)
    else closed.add(id)
    this.before=false
    this.publish({closed:[...closed],stagger:true})
  }
  mode(ops){
    if(this.world.room||this.world.busy)return
    const w=this.world
    if(ops===this.ops){if(ops)this.opsPanel();else this.close();return}
    this.stopTour()
    this.ops=ops
    flag('ops',ops)
    $('simulation').hidden=!ops
    document.querySelector('[data-act=ops]').setAttribute('aria-pressed',String(ops))
    document.querySelector('[data-act=guest]').setAttribute('aria-pressed',String(!ops))
    this.sync(false)
    if(ops){
      this.before=false
      this.guest={
        source:this.routing,route:w.route,view:w.snapshot(),mode:w.mode,
        closed:this.state.closed.slice(),s:w.nav?.s,paused:w.nav?.active||w.nav?.paused,
      }
      w.interrupt()
      w.nav=null
      w.route=null
      this.navbar()
      w.mode='air'
      this.opsPanel()
      w.capture(1325,1200)
    }else{
      w.layers.clear()
      this.close()
      const prev=this.guest
      if(prev?.route){
        this.routing=prev.source
        w.setRoute(prev.route)
        const changed=JSON.stringify(prev.closed)!==JSON.stringify(this.state.closed)
        if(changed)this.replan()
        else if(w.nav){
          w.nav.s=prev.s??0
          w.nav.paused=prev.paused
          w.layers.progress(w.nav.s)
          this.navbar()
        }
      }
      w.mode=prev?.mode||'air'
      if(prev?.view)w.fly(prev.view,1220)
    }
    this.postcard()
  }
  opsPanel(key='dispatch',keep=false){
    const s=this.campaign.state
    const park=this.park
    const result=this.dispatch=dispatchTeams(park,s)
    const rows=this.before?result.before:result.after
    this.world.layers.simulate(rows,park)
    this.loads=heat(rows)
    const tabs=group([['dispatch','分流推演'],['facilities','设施开关'],['funnel','跨桥引流']].map(([k,n])=>chip('opTab',n,k,k===key)))
    const title=key==='facilities'?'设施状态':key==='funnel'?'作坊转化':'研学团调度'
    const html=key==='facilities'?facilities(park):key==='funnel'?funnel(park,this.campaign):operations(park,s,result,this.before)
    const footer=key==='dispatch'?action('showTeams',icon('route')+'查看分流全线',null,true):
      key==='funnel'?fine('当前优享版本 '+s.revision+' · '+MARK):action('opTab','返回分流推演','dispatch',true)
    this.panel(key,title,MARK+' · 非实时数据',tabs+'<hr>'+html,footer,keep)
  }
  facilityView(id){
    if(!this.park.pois[id]?.is_public)return
    this.opsPanel('facilities')
    this.world.focus(id)
    this.notice(this.park.name(id)+' · '+this.park.status(id)+' · '+MARK)
  }
  drawTeam(team){
    const row=(this.before?this.dispatch.before:this.dispatch.after).find(t=>t.team===team)
    if(!row)return
    this.world.layers.simulate([row],this.park)
    this.world.frameRoute(row.route)
    this.notice(team+' 班 · '+meters(row.route.meters)+' · '+MARK)
  }
  views(){
    const street=Array.from(this.world.street.values(),({id,title})=>
      btn('street','<span>'+esc(title)+'<small>地面实拍 · 4K 机位</small></span>'+icon('next'),id,'row')).join('')
    this.panel('views','沿航线看永联','实拍重建 · 自由机位',
      vistas.map(([id,name,spot],i)=>btn('capture',stageNo(i)+'<span>'+name+'<small>'+spot+' · '+
        (id>=1500?'高清航拍':'原始航线')+'</small></span>'+icon('next'),i,'row')).join('')+street,
      action('tour',icon('play')+'自动巡览'))
  }
  info(){
    const s=this.spec,d=this.park.data.survey,f=this.park.data.freshness_verified_policy
    const lines=[
      '拖动环绕，右键平移，滚轮向指针拉近。点击标注或实景表面了解景点。',
      '按 V 原地升降，WASD 或方向键移动，Shift 快步。空中用 Q、E 调整高度。',
      '自动领航时可随时用移动键接管，空格暂停或恢复。H 收起工具，Esc 返回。',
      '头显内用摇杆移动。用扳机选中工坊进入，再次按下可出门。',
    ]
    const control=section('操作提示','<ul>'+lines.map(s=>'<li>'+s+'</li>').join('')+'</ul>')
    const facts=metric([['有效高斯',(s.gaussians/1e4).toFixed(1)+' 万'],['优化步数',s.steps.toLocaleString()],['实拍机位',this.world.views.length]])+
      '<p>室外由实拍训练的 3D 高斯绘制。工坊为独立室内复原。低空、背立面和水面可能缺失。</p>'+
      fine('来源为 DJI_0720 与原生航拍照片'+(this.world.views.some(v=>v.kind==='supplement')?'，含补拍影像':'')+
       '。高程来自多视角期望深度融合。'+d.measured_nodes+' / '+d.nodes+
       ' 个节点有地面重建支撑，'+d.canopy_nodes+' 个节点有树冠分析。')+
      fine(esc(d.source_note)+' 游览须以现场标志和工作人员指引为准。')+
      section('票务与运营依据',fine('票价与免票口径参考园区资料 '+esc(f.audit_period)+'。'+esc(f.main_ticket.free_policy))+
       fine('客流与设施开关只用于演示模拟。真实运营状态待园方票务与物联网接口接入。'))+
      section('图形性能',fine(esc(this.world.gpu))+'<p id="perf"></p>'+
       group([['lite','实景优先'],['auto','全园按需'],['full','全精度'],['overview','仅总览']].map(([k,n])=>chip('quality',n,k,this.world.quality===k))))+
       '<p><a href="/vr/clarity/compare.html">同机位清晰度对照</a></p>'+group([chip('hud','隐藏界面'),chip('shops','逛店与手作'),chip('yanxue','研学路线'),chip('plan','估算游览开支')])+
       fine(this.world.afterWorkshop?'离开工坊后，近处优先保留精细层，远处使用中等精度。点击按需加载可重载全园。':'实景优先会随镜头调入原始精细分块。仅总览适合内存不足时使用。全园按需和全精度需要更多内存。切换时可能重新载入页面。')
    this.panel('info','实景漫游','关于与操作',control+facts,
       pair(action('xr',icon('xr')+'立体 VR','',true),action('hud',icon('eye')+'隐藏工具','',true)))
    this.metrics(this.world.metrics)
  }
  postcard(){
    const [,name,spot]=vistas[this.index]
    $('pageIndex').textContent=String(this.index+1).padStart(2,'0')
    $('pageCount').textContent=String(vistas.length).padStart(2,'0')
    $('viewTitle').textContent=name
    $('pageSection').textContent=spot
    $('tour').innerHTML=this.ops?icon('chart')+'调度面板':this.touring?icon('pause')+'暂停巡览':icon('aperture')+'自动巡览'
    $('source').textContent=this.ops?'模拟班级热力 · 演示模拟态':'航拍实景'
  }
  stopTour(){
    clearTimeout(this.tourId)
    if(this.touring){this.touring=false;this.postcard()}
  }
  go(i,ms){
    if(this.world.room||this.world.busy)return
    this.index=(i+vistas.length)%vistas.length
    this.selected=null
    this.visitor.viewIndex=this.index
    this.postcard()
    return this.world.capture(vistas[this.index][0],ms)
  }
  async tour(){
    if(this.ops)return this.opsPanel()
    if(this.touring)return this.stopTour()
    this.close()
    this.touring=true
    this.postcard()
    const run=async()=>{
      const done=await this.go(this.index+1,2900)
      if(!done||!this.touring)return this.stopTour()
      this.tourId=setTimeout(run,4700)
    }
    await run()
  }
  metrics(v){
    const w=this.world
    const walking=w.mode==='walk',street=w.mode==='street'
    flag('walking',walking)
    $('liftText').textContent=walking||street?'升空':'落地'
    $('joystick').hidden=!matchMedia('(pointer:coarse)').matches||w.mode==='air'||street
    const glyph=document.querySelector('[data-act=lift] [data-icon]')
    const symbol=walking||street?'rise':'walk'
    if(glyph.dataset.icon!==symbol){glyph.dataset.icon=symbol;glyph.innerHTML=icon(symbol)}
    $('needle').style.transform='rotate('+(-v.heading)+'deg)'
    $('altitude').textContent=street?'街景 · '+w.anchor.title:walking?'步行 · 视高 1.65 m':'高度 '+w.camera.position.y.toFixed(1)+' m'
    if($('perf'))$('perf').textContent=w.canvas.width+' × '+w.canvas.height+' · '+(v.idle?'静止节能':v.fps.toFixed(1)+' FPS')+' · 绘制 '+((v.draw||0)/1e4).toFixed(1)+' 万点'+(w.field.stats.levels[2]?' · 精细层已加载':w.quality==='overview'?' · 总览层':' · 正在加载细节')
    if(w.nav?.active){
      this.navbar()
      if(this.routing==='visitorLeg'&&performance.now()-(this.lastSaved||0)>4000){
        this.lastSaved=performance.now()
        this.visitor.journey.record()
      }
    }
    if(walking&&w.foot&&!w.nav?.active&&!w.tween){
      const here=w.nearest()
      if(here!==this.lastNode){
        this.lastNode=here
        if(!this.active)this.start=here
      }
    }
  }
  bindPins(){
    const park=this.park
    const list=park.data.pois.filter(p=>p.is_public).map(p=>({id:p.id,name:park.name(p.id),p:p.three_pos}))
    for(const k of [ARCH,TIMBER]){
      const b=park.bridges[k]
      list.push({id:k,name:k===ARCH?'白拱桥':'木栈桥',
        p:[(b.p1_three[0]+b.p2_three[0])/2,b.crown_y_m,(b.p1_three[2]+b.p2_three[2])/2]})
    }
    for(const item of list){
      const el=document.createElement('button')
      el.type='button'
      el.dataset.act=park.bridges[item.id]?'bridge':'hit'
      el.dataset.id=item.id
      const shop=merchants[item.id]
      el.className=shop?'shop':''
      el.innerHTML=(shop?'<em>'+shop.kind+'</em>':'')+'<span>'+esc(item.name)+'</span>'
      el.hidden=true
      $('pins').append(el)
      this.marks.set(item.id,{...item,el,width:item.name.length*14+(shop?70:32)})
    }
    this.layoutPins=true
  }
  labels(){
    const w=this.world
    if(!this.ready||w.room||!this.pins||body.classList.contains('clean'))return
    if(!this.layoutPins&&this.labelPose===w.field.revision&&this.labelKey===this.active)return
    this.layoutPins=false
    this.labelPose=w.field.revision;this.labelKey=this.active
    const width=innerWidth,height=innerHeight
    const small=width<=800
    const blocked=[]
    if(this.active)blocked.push($('panel').getBoundingClientRect())
    if(!$('navstrip').hidden)blocked.push($('navstrip').getBoundingClientRect())
    for(const name of ['postcard','dock','story-player','flags','stamp']){
      const el=$(name)
      if(el.offsetWidth)blocked.push(el.getBoundingClientRect())
    }
    const shops=Object.keys(merchants).filter(id=>this.visitor.filter==='全部'||merchants[id].kind===this.visitor.filter)
    const priority=this.active==='shops'?shops:this.ops?[ARCH,TIMBER,'S01','A04','W04']:this.active==='workshops'?['S01','S02','S09']:
      [this.selected,...(w.route?.stops??[]),'A04',ARCH,'S01','F03',TIMBER,'W04','S02','P08','S09','F01','P15',...Object.keys(merchants)]
    const candidates=[]
    const hard=new Set(priority)
    for(const item of this.marks.values()){
      const {id,p}=item
      if(this.active==='shops'&&!shops.includes(id))continue
      const hit=w.projected([p[0],p[1]+(id==='A04'?14:this.park.bridges[id]?0:1.4),p[2]])
      if(!hit||hit.distance>495)continue
      if(!hard.has(id)&&hit.distance>(small?67:115))continue
      const {x,y,distance}=hit
      const rank=priority.indexOf(id)
      const score=(rank<0?26:rank)+distance*.012
      const l=item.width/2+4
      const rect={left:x-l,right:x+l,top:y-64,bottom:y+13}
      if(!within(rect.left,8,width-15)||rect.right>width-65||rect.top<96||rect.bottom>height-(small?150:128))continue
      candidates.push({item,hit,score,rect})
    }
    candidates.sort((a,b)=>a.score-b.score)
    const chosen=new Set()
    for(const {item,hit,rect} of candidates){
      if(blocked.some(b=>b.left<rect.right+15&&b.right>rect.left-15&&b.top<rect.bottom&&b.bottom>rect.top))continue
      const {el,id,name}=item
      const stat=this.ops&&this.dispatch?.bridges.find(b=>b.id===id)
      const load=stat?(this.before?stat.before:stat.after):null
      const label=stat?name+' · '+(stat.closed&&!this.before?'封闭':load+'人'):name
      if(el.lastElementChild.textContent!==label)el.lastElementChild.textContent=label
      el.classList.toggle('focused',id===this.selected)
      el.classList.toggle('hot',!!stat&&(stat.closed||load>stat.threshold))
      el.style.transform='translate3d('+Math.round(hit.x)+'px,'+Math.round(hit.y-24)+'px,0) translate(-50%,-100%)'
      chosen.add(id);blocked.push(rect)
      if(chosen.size>=(small?3:this.active==='shops'?8:this.ops?5:6))break
    }
    for(const {id,el} of this.marks.values())el.hidden=!chosen.has(id)
  }
  bridge(id){
    if(this.ops){this.opsPanel();return}
    const b=this.park.bridges[id]
    this.panel('bridge',b.name,'步行提示 · '+this.park.status(id),
      '<p>'+esc(b.desc)+'</p>'+metric([['桥长约',meters(b.span_m)],['桥宽约',b.width_m+' m'],['通行',b.has_steps?'有石阶':'平缓']])+
      fine('桥型和通行条件来自航拍与导览资料，现场以园区标志为准。'),
      action('comfort',icon('leaf')+'比较平坡与林荫路线'))
  }
  async loadYanxueLibrary(){
    try{
      const r=await fetch('/vr/yanxue_routes.json')
      if(!r.ok)return
      const data=await r.json()
      this.studyBaseRoutes=Array.isArray(data.routes)?data.routes:[]
      this.studyZones=Array.isArray(data.parkZones)?data.parkZones:[]
      this.applyYanxueQueryParams()
    }catch{}
  }
  getYanxueRoutes(){
    return mergeRouteLibraries(this.studyBaseRoutes,this.studyCustomRoutes)
  }
  applyYanxueQueryParams(){
    const params=new URLSearchParams(location.search)
    const encoded=params.get('yanxueData')
    let targetId=params.get('yanxue')||params.get('studyRoute')
    if(encoded){
      const decoded=decodeRouteFromUrl(encoded)
      if(decoded){
        decoded.id=String(decoded.id||'shared-'+Date.now())
        this.studyCustomRoutes=[decoded,...this.studyCustomRoutes.filter(r=>r.id!==decoded.id)]
        saveCustomRoutes(getStorage(),this.studyCustomRoutes)
        targetId=decoded.id
      }
    }
    if(!targetId)return
    const route=this.getYanxueRoutes().find(r=>r.id===targetId)
    if(!route)return
    const m=params.get('mode')||route.recommendedMode
    if(m&&modes[m])this.style=m
    if(params.get('fp')==='1'||params.get('autoplay')==='1')this.startYanxueTour(route.id,0,false)
    else this.openYanxue(route.id,true)
  }
  yanxue(){
    const routes=this.getYanxueRoutes()
    const cards=routes.map(r=>{
      const built=buildStudyRoute(r,this.park,r.recommendedMode||'balanced',this.studyZones)
      const dist=built?meters(built.route.meters)+' · 约 '+built.route.walkMin+' 分钟':''
      return '<button type="button" class="yx-card" data-act="yxOpen" data-id="'+esc(r.id)+'">'+
        '<strong>'+esc(r.name)+'</strong>'+
        '<small>'+esc(r.subtitle||r.highlights||'')+'</small>'+
        '<div class="yx-tags"><span class="yx-tag">'+(r.stops?.length||0)+' 站</span>'+
        (dist?'<span class="yx-tag">'+esc(dist)+'</span>':'')+
        '<span class="yx-tag'+(r.isCustom?' warn':'')+'">'+(r.isCustom?'自定义导入':'yanxue-pricing-lab')+'</span></div></button>'
    }).join('')
    const importer='<details><summary>＋ 导入 / 同步 yanxue-pricing-lab 自定义路线</summary>'+
      fine('粘贴方案 JSON、路线模板 JSON、点位数组，或输入中文路线（如：北门 → 阳光草坪 → 豆腐坊 → 萌宠乐园）。')+
      '<textarea id="yxImportText" placeholder="粘贴 yanxue-pricing-lab 路线 JSON，或中文站点序列"></textarea>'+
      pair(action('yxImport','解析并导入'),'<label class="yx-file">读取 JSON 文件<input id="yxFileInput" type="file" accept=".json,application/json,text/plain" hidden></label>')+
      '<input id="yxSyncEndpoint" value="'+esc(this.studySyncUrl)+'" placeholder="yanxue-pricing-lab 地址（如 https://yanxue-pricing-lab.pages.dev）">'+
      action('yxSync','从研学平台同步最新路线','',true)+'</details>'
    this.panel('yanxue','研学路线','yanxue-pricing-lab · '+routes.length+' 条实景动线',
      fine('已将研学平台 17 个园区标注分区与真实研学路线配准至 3DGS 高斯泼溅坐标系，点击路线即可第一视角步行漫游。')+
      importer+'<h3>已导入路线</h3>'+cards)
    const fileInput=$('yxFileInput')
    if(fileInput)fileInput.onchange=async()=>{
      const f=fileInput.files?.[0]
      if(!f)return
      const txt=await f.text()
      if($('yxImportText'))$('yxImportText').value=txt
      this.handleYanxueImport(txt)
    }
  }
  openYanxue(id,frame=true){
    const r=this.getYanxueRoutes().find(x=>x.id===id)
    if(!r){this.notice('未找到该研学路线');return null}
    if(this.studyBuilt?.studyRoute?.id!==id&&r.recommendedMode&&modes[r.recommendedMode])this.style=r.recommendedMode
    const built=buildStudyRoute(r,this.park,this.style,this.studyZones)
    if(!built){this.notice('该研学路线暂无可通行站点');return null}
    this.studyBuilt=built
    this.studyActive=built
    this.studyStartOffset=0
    this.studyStopIndex=0
    this.studyLastAnnounced=-1
    const track=this.setRoute(built.route,'yanxue',frame)
    const modeChips=group(Object.entries(modes).map(([k,n])=>chip('yxStyle',n,k,k===this.style)))
    const stops=built.resolvedStops.map((s,idx)=>{
      const on=this.studyStopIndex===idx
      const door=DOORS[s.targetId]?' · 可进室内':''
      return '<button type="button" class="yx-stop'+(on?' on':'')+'" data-act="yxStop" data-id="'+idx+'">'+
        '<span class="yx-badge">'+(idx+1)+'</span><div>'+
        '<b>'+esc(s.location)+' <small>'+esc(s.timeRange||'')+' · 对应 '+esc(s.resolvedName)+door+'</small></b>'+
        '<p>'+esc(s.activityName)+(s.task?' — '+esc(s.task):'')+'</p></div></button>'
    }).join('')
    const summary=metric([['全程距离',meters(built.route.meters)],['步行约',built.route.walkMin+' 分钟'],['最大坡度',built.route.maxSlope+'°']])+
      fine([r.audience,r.duration,r.priceHint].filter(Boolean).join(' · '))+
      (built.warnings.length?notes(built.warnings):'')+
      legend(track)+
      '<h3>通行偏好</h3>'+modeChips+
      '<h3>分站研学时间轴（点击落地第一视角）</h3>'+stops+
      '<div class="pair" style="margin-top:12px">'+
      action('yxOpen3D','按站点听讲解',r.id,true)+
      action('yxShare','复制直达链接',r.id,true)+'</div>'+
      (r.isCustom?action('yxDelete','删除此自定义路线',r.id,true):'')+
      action('yanxue','← 返回全部研学路线','',true)
    const footer=track?.length?pair(action('yxFast',icon('play')+'低空实景伴飞',r.id),action('yxLead',icon('walk')+'1.65m 贴地步行',r.id,true)):''
    this.panel('yanxue-detail',r.name,r.sourceLabel||'yanxue-pricing-lab',summary,footer)
    return built
  }
  async startYanxueTour(id,startIndex=0,fast=false){
    const r=this.getYanxueRoutes().find(x=>x.id===id)
    if(!r)return false
    const built=buildStudyRoute(r,this.park,this.style,this.studyZones)
    if(!built||!built.resolvedStops.length)return false
    this.studyBuilt=built
    this.studyActive=built
    const idx=Math.max(0,Math.min(built.resolvedStops.length-1,startIndex))
    this.studyStopIndex=idx
    this.studyStartOffset=built.resolvedStops[idx]?.atMeters||0
    this.studyLastAnnounced=-1
    const subData={...r,stops:r.stops.slice(idx)}
    const subBuilt=idx>0?buildStudyRoute(subData,this.park,this.style,this.studyZones):built
    const track=this.setRoute((subBuilt||built).route,'yanxue',false)
    if(!track?.length){
      this.close()
      await this.world.land(built.resolvedStops[idx].targetId)
      return true
    }
    if(fast){this.close();this.stopTour();this.world.lead(2.4)}
    else this.lead(false)
    return true
  }
  async jumpYanxueStop(index){
    const target=this.studyActive||this.studyBuilt
    if(!target)return false
    const idx=Math.max(0,Math.min(target.resolvedStops.length-1,index))
    const stop=target.resolvedStops[idx]
    if(idx===target.resolvedStops.length-1){
      this.studyStopIndex=idx
      this.studyStartOffset=stop.atMeters
      this.close()
      const landed=await this.world.land(stop.targetId)
      if(landed)this.notice('已抵达终点第 '+(idx+1)+' 站 · '+stop.location)
      return landed
    }
    return this.startYanxueTour(target.studyRoute.id,idx,this.world.nav?.speed>2)
  }
  importYanxuePayload(raw){
    const imported=parseImportedYanxuePayload(raw,this.studyZones).map(r=>({
      ...r,id:String(r.id||'custom-'+Date.now()),isCustom:true
    }))
    const ids=new Set(imported.map(r=>r.id))
    this.studyCustomRoutes=[...imported,...this.studyCustomRoutes.filter(r=>!ids.has(r.id))]
    saveCustomRoutes(getStorage(),this.studyCustomRoutes)
    return imported
  }
  handleYanxueImport(explicit){
    const raw=explicit??$('yxImportText')?.value??''
    try{
      const imported=this.importYanxuePayload(raw)
      this.notice('已导入 '+imported.length+' 条研学路线：'+imported[0].name)
      this.openYanxue(imported[0].id,true)
    }catch(e){this.notice(e.message||'路线格式解析失败')}
  }
  async syncYanxueFromPlatform(){
    const endpoint=($('yxSyncEndpoint')?.value||this.studySyncUrl||YANXUE_LIVE_URL).trim()
    this.studySyncUrl=endpoint
    this.notice('正在从研学平台同步最新路线…')
    try{
      const res=await fetch('/vr/yanxue-sync?base='+encodeURIComponent(endpoint))
      const data=await res.json()
      if(!res.ok||!data.ok){
        this.notice(data.message||'研学平台需登录后访问，可直接复制路线 JSON 在上方导入')
        return
      }
      if(Array.isArray(data.parkMap?.zones)&&data.parkMap.zones.length)this.studyZones=data.parkMap.zones
      const {routes}=parseSyncResponse(data,this.studyZones)
      if(!routes.length){
        this.notice(data.authRequired?'研学平台已开启登录隔离（401），已保留本地 8 条路线；可粘贴方案 JSON 导入':'已连接研学平台，暂无新增公开模板')
        return
      }
      const ids=new Set(routes.map(r=>r.id))
      this.studyCustomRoutes=[...routes,...this.studyCustomRoutes.filter(r=>!ids.has(r.id))]
      saveCustomRoutes(getStorage(),this.studyCustomRoutes)
      this.notice('已同步 '+routes.length+' 条最新研学路线')
      this.openYanxue(routes[0].id,true)
    }catch{this.notice('同步失败，请检查网络或直接粘贴路线 JSON 导入')}
  }
  openIn3DMap(id){
    const r=this.getYanxueRoutes().find(x=>x.id===id)
    if(!r)return
    const plan=buildStudyRoute(r,this.park,this.style,this.studyZones)
    const ids=[...new Set((plan?.resolvedStops||[]).map(s=>s.targetId).filter(i=>publicStop(this.park,i)))]
    if(!ids.length)return this.notice('当前路线暂时没有可讲解的公开点位。')
    this.visitor.narrate(ids)
  }
  copyYanxueShareUrl(id){
    const r=this.getYanxueRoutes().find(x=>x.id===id)
    if(!r)return
    const u=new URL(location.href)
    u.search=''
    if(r.isCustom)u.searchParams.set('yanxueData',encodeRouteForUrl(r))
    else u.searchParams.set('yanxue',r.id)
    u.searchParams.set('mode',this.style)
    u.searchParams.set('fp','1')
    navigator.clipboard?.writeText?.(u.href).then(
      ()=>this.notice('已复制实景高斯VR研学直达链接'),
      ()=>this.notice('链接参数：'+u.search),
    )
  }
  async act(act,id,target){
    const w=this.world
    if(act==='reload')return location.reload()
    if(w.sceneOnly&&act==='hud')return this.clean()
    if(!this.ready||w.busy)return
    if(!['next','prev','tour'].includes(act))this.stopTour()
    if(!this.ops&&this.visitor?.action(act,id,target))return
    if(act==='close'){this.close();return}
    if(act==='hud'){this.clean();return}
    if(act==='info'){this.info();return}
    if(act==='guest'||act==='ops'){this.mode(act==='ops');return}
    if(act==='xr'){await w.enableXR();return}
    if(act==='full'){
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      return
    }
    if(act==='home'){this.close();await this.go(0);return}
    if(act==='in'||act==='out'){w.interrupt();w.zoom(act==='in'?-.22:.22,0,0);return}
    if(act==='pins'){this.pins=!this.pins;$('pins').hidden=!this.pins;target.setAttribute('aria-pressed',String(this.pins));return}
    if(act==='lift'){if(this.ops)this.mode(false);await w.lift();return}
    if(act==='quality'){
      if(!['overview','lite','auto','full'].includes(id))return
      if((w.quality!==id&&(w.lite||id==='lite'||id==='overview'))||w.afterWorkshop){
        const url=new URL(location.href);url.searchParams.set('quality',id);location.assign(url);return
      }
      w.quality=id;w.resize();this.info();$('perf').parentElement.open=true;return}
    if(act==='prev'||act==='next'){this.stopTour();await this.go(this.index+(act==='prev'?-1:1));return}
    if(act==='capture'){this.close();await this.go(Number(id));return}
    if(act==='street'){
      this.stopTour()
      this.close()
      if(await w.toStreet(id))this.notice(w.anchor.title+' · 拖动查看，按 V 升空')
      return
    }
    if(act==='tour'){await this.tour();return}
    if(act==='views'){this.views();return}
    if(act==='search'){this.search();return}
    if(act==='yanxue'){this.yanxue();return}
    if(act==='yxOpen'){this.openYanxue(id,true);return}
    if(act==='yxDetail'){if(this.studyActive)this.openYanxue(this.studyActive.studyRoute.id,false);else this.yanxue();return}
    if(act==='yxStyle'){this.style=id;if(this.studyBuilt)this.openYanxue(this.studyBuilt.studyRoute.id,true);return}
    if(act==='yxLead'||act==='yxFast'){await this.startYanxueTour(id||this.studyBuilt?.studyRoute?.id,0,act==='yxFast');return}
    if(act==='yxStop'){await this.jumpYanxueStop(Number(id));return}
    if(act==='yxPrev'){await this.jumpYanxueStop((this.studyStopIndex||0)-1);return}
    if(act==='yxNext'){await this.jumpYanxueStop((this.studyStopIndex||0)+1);return}
    if(act==='yxImport'){this.handleYanxueImport();return}
    if(act==='yxSync'){await this.syncYanxueFromPlatform();return}
    if(act==='yxDelete'){
      this.studyCustomRoutes=this.studyCustomRoutes.filter(r=>r.id!==id)
      saveCustomRoutes(getStorage(),this.studyCustomRoutes)
      if(this.studyActive?.studyRoute?.id===id){this.studyActive=null;this.setRoute(null,null,false)}
      this.notice('已删除自定义研学路线');this.yanxue();return
    }
    if(act==='yxOpen3D'){this.openIn3DMap(id||this.studyBuilt?.studyRoute?.id);return}
    if(act==='yxShare'){this.copyYanxueShareUrl(id||this.studyBuilt?.studyRoute?.id);return}
    if(act==='filter'){$('poiSearch').value=id;this.searchList(id);return}
    if(act==='poi'||act==='hit'){this.ref=null;this.detail(id,act==='poi');return}
    if(act==='bridge'){this.bridge(id);return}
    if(act==='plan'){this.planner();return}
    if(act==='example'){this.request=examples[Number(id)];$('wish').value=this.request;return}
    if(act==='offline'){this.config={};this.planner();return}
    if(act==='solve'){await this.solve();return}
    if(act==='workshops'){this.workshops();return}
    if(act==='offer'){
      this.start=this.offer.route.start
      this.style=this.offer.route.mode
      this.detail(id,true,true)
      return
    }
    if(act==='comfort'||act==='variant'){this.comfort(act==='variant'?Number(id):1);return}
    if(act==='navigate'){
      if(this.visitor?.journey.confirmed)this.start=this.park.pois[this.visitor.journey.confirmed]?.nearest_nav_node||this.visitor.journey.confirmed
      this.navigate(id);return
    }
    if(act==='routeStyle'){this.style=id;this.navigate(this.destination);return}
    if(act==='lead'||act==='fast'||act==='resume'){this.lead(act==='fast'||(act==='resume'&&w.nav?.speed>2));return}
    if(act==='pause'){w.interrupt();return}
    if(act==='cancel'){
      const reset=w.nav?.active||w.nav?.paused
      this.studyActive=null;this.setRoute(null,null,false);this.close()
      if(reset&&!this.ops)await this.go(this.index,850)
      return
    }
    if(act==='land'){this.close();await w.land(id);return}
    if(act==='enter'){
      this.close()
      await w.enter(id)
      return
    }
    if(act==='exit'){await w.exit();return}
    if(act==='station'){
      for(const b of $('stations').children)b.setAttribute('aria-pressed',String(b===target))
      await w.station(Number(id));return
    }
    if(act==='bill'){
      this.panel('bill','体验价目',this.park.name(w.room.id),priceList(this.park,w.room.id),
        action('exit',icon('door')+'出门回街口'))
      return
    }
    if(!this.ops)return
    if(act==='opTab'){this.opsPanel(id);return}
    if(act==='team'){this.drawTeam(Number(id));return}
    if(act==='showTeams'){
      const nodes=[...new Set((this.before?this.dispatch.before:this.dispatch.after).flatMap(r=>r.route.nodes))]
      if(nodes.length)w.frameRoute({nodes})
      return
    }
    if(act==='before'||act==='after'){this.before=act==='before';this.opsPanel('dispatch',true);return}
    this.before=false
    if(act==='congest'){
      this.publish({congested:!this.state.congested,stagger:true})
      w.capture(1325,840);return
    }
    if(act==='stagger'){this.publish({stagger:!this.state.stagger});return}
    if(act==='closure'){this.toggle(id);return}
    if(act==='publish'){
      if(this.park.status(id)!=='开放')return this.notice('暂停接待的工坊不能引流')
      this.publish({preferred:id});return
    }
    if(act==='reset'){this.publish({closed:[],stagger:false,congested:false,preferred:'S01'});return}
  }
}

drawIcons()
try{
  const guide=new Guide()
  // Test observability is opt-in. Production has no remote telemetry.
  if(new URLSearchParams(location.search).get('check')==='1')window.pure=guide
}catch(e){fail(e)}

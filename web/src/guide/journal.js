import {card as programCard,noticeEditor,prepareNotice} from './programs.js'
import {craftMoment,moments} from './craft.js'
import {cards} from './itinerary.mjs'
import {TripDesk} from './desk.js'
import {Companion} from './companion.js'
import {Atlas,icon,category,filters} from './atlas.js'
import {Paths,placeBook,decodeEntry,workshop,arrive,load,store,fresh,key,modes,minutesLeft,timing} from './core.mjs'
import {lookAtPlace,projectLabels,bindBuildings,walkAt} from './workshops.js'
import {readImage,saveSign} from '../pure/field-image.js'
import {Connections} from './connections.js'
import {$,esc,btn,note,row,strong,dist,picture,showGallery} from './ui.js'
import {nearby,topics,shots,keywords} from './places.mjs'
const brand='<span class="yl-brand"><span>永<br>联</span><b>江南农耕文化园</b></span>'
const views={theatre:'S09',water:'W07'}
const closeButton=btn('close','','bare','close','aria-label="收起"')
export class Journal {
  constructor(data,loadScene){
    this.data=data
    this.book=placeBook(data)
    this.paths=new Paths(data,this.book)
    this.loadScene=loadScene
    this.state=fresh(this.book,load(key))
    this.surface='map'
    this.connections=new Connections(this)
    this.guide=new Companion(this)
    this.desk=new TripDesk(this)
    this.filter='all'
    this.focus=null
    this.current=null
    this.playing=null
    this.player=new Audio()
    this.player.preload='none'
    this.player.onended=()=>this.stopSound()
    this.player.onerror=()=>{this.stopSound();this.toast('录音暂时无法播放，可以阅读讲解文字。')}
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.stopSound()})
  }
  async start(){
    const root=$('journal'),q=new URLSearchParams(location.search)
    this.intent=0;this.roomStep=0
    this.params=q
    document.body.classList.add('yl-live')
    root.innerHTML='<div class="yl-top">'+brand+'<div class="yl-switch">'+btn('map','地图','','map')+btn('mesh','3D 游园','','cube')+'</div>'+btn('search','找地点','yl-find','search')+'</div>'+
    '<aside id="yl-invitation"><small>作坊街漫游　/　三站</small><h2>从豆腐坊走到戏楼</h2>'+
    '<div class="yl-routepic"><img src="/field/source/tofu.jpg" alt="豆腐坊门前的实景"><span>豆腐坊实景</span></div>'+
    '<p>先看石磨如何制浆，再循着酒香找木甑。沿街走到广场，抬头就是戏楼的飞檐。</p>'+
    row(btn('intro','看看三站','','cube')+strong('street','安排路线','path'))+'</aside>'+
    '<div id="yl-streetlink">'+btn('intro','逛作坊街 · 九处看点','', 'cube')+'</div>'+
    '<div class="yl-filters" id="yl-filters"></div><div id="yl-tools"></div>'+
    '<section id="yl-moment" aria-label="作坊街看点" aria-live="polite" hidden></section>'+
    '<section id="yl-sheet" hidden aria-label="随行导览"></section>'+
    '<div class="yl-rail"><div id="yl-leg" hidden></div><nav aria-label="游客工具">'+this.navigation()+'</nav></div>'+
    '<div id="yl-msg" hidden role="status"></div><div id="yl-load" hidden><span id="yl-loading"></span>'+btn('map','先看地图')+'</div>'
    this.sheet=$('yl-sheet')
    this.favs=new Set((Array.isArray(load('yl.favorites'))?load('yl.favorites'):[]).filter(id=>this.book.has(id)))
    this.filters()
    root.hidden=true
    $('loading').hidden=true
    root.addEventListener('click',e=>{
      const el=e.target.closest('[data-go]')
      if(!el||el.disabled)return
      const [act,id]=el.dataset.go.split(':')
      e.preventDefault()
      Promise.resolve(this.go(act,id,el)).catch(err=>{console.error(err);this.toast('未能完成操作，请再试一次。')})
    })
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!$('yl-gallery')?.open)this.moment?this.endMoment():this.sheet.hidden?this.clean():this.close()
    })
    root.hidden=false
    const entry=decodeEntry(this.book,location.href)
    this.surfaceMode('map')
    await this.connections.start()
    if(q.get('manage')==='1')return this.connections.roads()
    if(entry){
      this.incoming(entry)
      return
    }
    if(location.pathname==='/map'||q.has('onsite')||innerWidth<740&&!q.has('scene')){
      this.mapUpdate(this.state.stops.length?'route':'all')
      if(q.get('tab')==='scan')this.scan()
      return
    }
    await this.mesh(views[q.get('scene')]||null)
    if(q.get('scene')==='plaza')this.app?.sceneView('plaza',true)
  }
  filters(){
    $('yl-filters').innerHTML=Object.entries(filters).map(([id,t])=>btn('filter:'+id,t,'',id==='all'?'':id,'aria-pressed="'+(id===this.filter)+'"')).join('')
  }
  navigation(){
    return btn('trip','行程','','path')+btn('scan','扫码','','scan')+btn('near','附近','','near')+btn('shots','拍照','','shot')+btn('talk','讲解','','talk')
  }
  name(id){return this.book.get(id)?.name||''}
  save(){if(!store(key,this.state))this.toast('浏览器未能保存进度，仅本次页面有效。')}
  toast(text){
    const el=$('yl-msg');el.textContent=text;el.hidden=false
    clearTimeout(this.timer);this.timer=setTimeout(()=>el.hidden=true,3800)
  }
  panel(view,title,sub,body,actions=''){
    this.endMoment()
    if(this.current==='confirm'&&view!=='confirm'&&decodeEntry(this.book,location.href)?.type==='point')history.replaceState(null,'','/?onsite=1')
    this.current=view
    if(view!=='place'&&view!=='confirm'&&$('yl-msg').textContent.startsWith('已确认 · '))$('yl-msg').hidden=true
    const el=this.sheet;el.dataset.view=view
    el.innerHTML='<div class="yl-title"><div><small>'+esc(sub)+'</small><h2>'+esc(title)+'</h2></div>'+closeButton+'</div>'+
      '<div class="yl-article">'+body+'</div>'+(actions?'<div class="yl-actions">'+actions+'</div>':'')
    el.hidden=false;document.body.classList.add('yl-open')
    this.highlight()
    this.syncSound()
    if(this.surface==='map')this.mapUpdate(view==='trip'?'route':(view==='place'||view==='confirm')&&this.focus?'place':undefined)
  }
  close(){
    if(this.current==='confirm'&&decodeEntry(this.book,location.href)?.type==='point')history.replaceState(null,'','/?onsite=1')
    this.current=null
    this.sheet.hidden=true
    this.sheet.innerHTML=''
    document.body.classList.remove('yl-open')
    this.highlight();this.refresh()
  }
  highlight(){
    for(const b of document.querySelectorAll('#journal nav button,#journal .yl-switch button')){
      b.setAttribute('aria-pressed',String(b.dataset.go===this.current||b.dataset.go===this.surface))
    }
  }
  clean(){
    if(this.surface!=='mesh'||!this.app)return
    this.app.setClean(!this.app.clean)
    document.body.classList.toggle('yl-clean',this.app.clean)
    $('yl-restore')?.remove()
    if(this.app.clean){
      const el=document.createElement('button');el.id='yl-restore';el.textContent='返回导览';el.onclick=()=>this.clean()
      document.body.append(el)
    }
  }
  refresh(fit){
    const leg=$('yl-leg'),s=this.state,r=this.paths.review(s)
    const id=s.stops[0]||(s.start!==s.exit&&s.exit)
    leg.hidden=!id
    if(id)leg.innerHTML=btn('trip','<span><small>'+(s.confirmed?'从':'参考起点 · ')+this.name(s.start)+'</small><b>下一站　'+this.name(id)+'</b></span>','bare')+
      (r?btn('route','约 '+r.visits[0].walk+' 分钟','leg-go','arrow'):btn('trip','查看变更','leg-go'))
    this.mapUpdate(fit)
    if(id&&this.previewEnd===id&&this.surface==='mesh'&&r){
      leg.innerHTML=btn('detail:'+id,'<span><small>3D 试走结束</small><b>'+this.name(id)+' · 详情</b></span>','bare')+
        btn('scan','到站扫码','leg-go','scan')
    }
    if(!id&&!this.focus&&this.surface==='mesh'){
      leg.hidden=false
      leg.innerHTML=btn('intro','<span><small>作坊街 · 三站漫游</small><b>从一块豆腐看江南手艺</b></span>','bare')+btn('intro','去看看','leg-go','arrow')
    }
    if(this.app&&this.surface==='mesh'&&!this.app.walk.mission){
      this.app.layers.clear()
      if(r?.route.edges.length)this.app.drawPreview(r.route)
    }
  }
  mapUpdate(fit){
    if(this.surface!=='map'||!this.atlas)return
    this.atlas.draw({state:this.state,route:this.paths.review(this.state)?.route,focus:this.focus,filter:this.filter,fit})
  }
  surfaceMode(surface){
    this.endMoment()
    if(surface==='map'&&this.app?.walk.mission){this.app.walk.stop();this.previewWalk=null}
    this.surface=surface;const map=surface==='map'
    document.body.dataset.surface=surface
    $('atlas').hidden=!map
    if(map){
      if(this.app?.audio.on)this.app.audio.toggle().catch(()=>{})
      if(!this.atlas)this.atlas=new Atlas($('atlas'),this.paths,id=>this.detail(id))
      this.atlas.map.invalidateSize()
    }
    $('yl-tools').innerHTML=map?
      btn('zoomIn','＋','','','aria-label="放大地图"')+btn('zoomOut','−','','','aria-label="缩小地图"')+btn('all','全园')+btn('layer',this.atlas.layer==='printed'?'步行图':'原图'):
      btn('all','俯瞰','','map')+btn('walk','步行','','walk')+btn('weather','光影','','sun')+btn('ambience',this.app?.audio.on?'静音':'声景')+btn('clean','净屏')
    this.highlight()
    this.refresh()
  }
  async mesh(id,action='preview',step=0){
    if(this.graphicsLost){this.toast('图形资源正在恢复。先看地图，稍后再试。');return false}
    this.roomStep=step
    const token=++this.intent
    if(!this.app){
      $('yl-load').hidden=false
      const update=()=>{$('yl-loading').textContent=$('progress').textContent}
      update();const timer=setInterval(update,260)
      try{this.pending??=this.loadScene();await this.pending}
      catch(e){this.pending=null;console.warn('3D 不可用',e);this.toast('当前设备未能载入三维场景。地图和讲解仍可用。');return false}
      finally{clearInterval(timer);$('yl-load').hidden=true}
    }
    if(token!==this.intent)return false
    this.surfaceMode('mesh');this.close()
    if(id&&this.book.has(id)){
      this.focus=id
      this.refresh()
      if(action==='inside')this.app.enter(id)
      else lookAtPlace(this.app,this.book.get(id),true)
      this.contextChip(id)
    }
    return true
  }
  attach(app){
    this.app=app;app.journal=this
    const existing=new Set(app.labels.map(x=>x.p.id))
    for(const o of this.book.values()){
      if(existing.has(o.id))continue
      const b=document.createElement('button')
      b.className='pin';b.innerHTML='<span></span><em></em>';b.hidden=true;b.dataset.action='poi:'+o.id
      $('pins').append(b)
      app.labels.push({b,p:{id:o.id},point:app.engine.camera.position.clone()})
    }
    bindBuildings(this)
    this.meshSync()
  }
  meshSync(){
    if(!this.app)return
    for(const id of Object.keys(this.paths.bridges))this.app.park.setClosed(id,this.paths.closed.has(id))
    this.app.park.barriers=new Set(this.paths.barriers)
    this.app.park.trees.clear()
  }
  contextChip(id){
    document.getElementById('yl-attached')?.remove()
    if(!id)return
    const el=document.createElement('div');el.id='yl-attached'
    el.innerHTML=btn('detail:'+id,this.name(id)+' · 详情','', 'info')+(moments[id]?btn('lesson:'+id,id==='S09'?'看建筑':'看工序','solid'):'')
    $('journal').append(el)
  }
  contextLost(){
    ++this.intent;this.graphicsLost=true
    $('yl-load').hidden=true
    if(this.app?.clean)this.clean()
    this.surfaceMode('map')
    this.mapUpdate(this.state.stops.length?'route':this.focus?'place':'all')
    this.toast('已切换为轻量地图，游览进度仍然保留。')
  }
  inRoom(id){
    if(this.surface!=='mesh'||id!==this.focus||this.current)return
    this.contextChip(id)
    if(moments[id])craftMoment(this,id,this.roomStep)
  }
  endMoment(){
    if(!this.moment)return
    this.moment=null
    $('yl-moment').hidden=true
    $('yl-moment').innerHTML=''
  }
  async lesson(id,step=0){
    if(!moments[id]?.[step])return
    if(this.playing&&this.playing!==id)this.stopSound()
    if(this.surface==='mesh'&&this.focus===id&&this.app.walk.still&&!this.current)return craftMoment(this,id,step)
    if(this.book.get(id).indoor)return this.mesh(id,'inside',step)
    if(await this.mesh(id))craftMoment(this,id,step)
  }
  intro(){
    this.panel('intro','作坊街，慢慢看','三站漫游 · 9 处看点',picture(this.book.get('S01'))+
      '<p class="yl-story">豆浆从哪儿流出来？跟着磨盘看豆腐成形，到酒坊找接酒的陶瓮，再从戏楼廊下看飞檐。</p>'+
      this.rows(workshop,'lesson')+note('三维漫游不会变更现场位置。到达后可扫门牌确认。'),
      btn('street','安排路线','', 'path')+strong('lesson:S01','从石磨开始','cube'))
  }
  reached(node){
    const id=this.state.stops.find(i=>this.book.get(i).node===node)
    if(id){
      this.contextChip(id)
      this.previewEnd=id
    }
  }
  showWalk(w){
    if(!w.mission){
      if(this.previewWalk){this.previewWalk=null;this.refresh()}
      return
    }
    const id=this.state.stops[0]||this.state.exit
    const key=id+' '+w.autowalk
    const leg=$('yl-leg')
    leg.hidden=false
    if(this.previewWalk!==key||!$('yl-left')){
      this.previewWalk=key
      leg.innerHTML='<span><small id="yl-left"></small><b>'+this.name(id)+'</b></span>'+row(btn(w.autowalk?'pauseWalk':'resumeWalk',w.autowalk?'暂停':'继续')+btn('endWalk','结束'))
    }
    $('yl-left').textContent='3D 试走 · 余 '+dist(Math.ceil(w.mission.remaining))
  }
  pins(){projectLabels(this)}
  stopSound(){this.player.pause();this.playing=null;this.syncSound()}
  syncSound(){
    for(const b of $('journal').querySelectorAll('[data-go^="sound:"]'))b.innerHTML=icon('voice')+(b.dataset.go==='sound:'+this.playing?'暂停讲解':'听讲解')
  }
  async listen(id){
    if(this.playing===id){this.stopSound();return}
    if(!this.book.get(id)?.audio)return
    const src='/field/audio/'+id+'.mp3'
    if(this.player.getAttribute('src')!==src)this.player.src=src
    this.playing=id;this.syncSound()
    try{await this.player.play()}catch{this.stopSound();this.toast('请再点一次播放，或查看讲解文字。')}
  }
  detail(id){
    const o=this.book.get(id)
    if(!o)return
    this.focus=id
    this.mapUpdate('place')
    const here=this.state.confirmed&&id===this.state.start
    const info=picture(o)+'<p class="yl-story">'+esc(o.story)+'</p>'+row(
      (o.audio?btn('sound:'+id,'听讲解','','voice'):'')+btn('view:'+id,'看 3D','','cube')+
      (o.indoor?btn('inside:'+id,'进屋看'):id==='S09'?btn('lesson:'+id,'看飞檐'):''))+
      programCard(this.paths,id,true)+this.tourLink(o)+this.photoTip(id)+
      row(btn('check:'+id,here?'已确认在这里':'以此为起点','link')+btn('sign:'+id,'点位码','link')+btn('fav:'+id,this.favs.has(id)?'已收藏':'收藏','link'))+this.connections.phoneAction(id)
    this.panel('place',o.name,id+'　'+o.group+' · '+o.kind,info,
      this.paths.unavailable.has(id)?strong('near','查看其他去处'):here?strong('near','看看附近','near'):btn('add:'+id,'加入行程','','plus')+strong('to:'+id,'去这里','path'))
  }
  incoming(entry){
    if(entry?.type==='join')return this.connections.join(entry.token)
    if(entry?.type==='trip')return this.offer(entry)
    const o=this.book.get(entry?.id)
    if(!o)return this.panel('invalid','暂时无法识别','原路线已保留',note('请核对导览牌编号，或输入公开点位的短码。'),strong('scan','重新识别'))
    if(entry.type==='view'){
      this.detail(o.id)
      return this.mesh(o.id)
    }
    this.focus=o.id;this.mapUpdate('place')
    this.panel('confirm',o.name,'核对位置　'+o.id,picture(o)+
      '<p class="yl-story">请对照眼前的导览牌。确认后，会从这里继续行程。</p>'+note('由你确认位置，不会开启 GPS。'),
      btn('detail:'+o.id,'只看看')+strong('confirm:'+o.id,'我在这里','near'))
  }
  confirm(id){
    if(!this.book.has(id))return
    if(this.paths.unavailable.has(id))return this.toast('该地点暂停开放，请先更正起点。')
    this.previewEnd=null
    this.state=arrive(this.state,id)
    this.app?.walk.stop();this.previewWalk=null
    this.save();this.refresh('route');this.detail(id)
    history.replaceState(null,'','/?onsite=1')
    this.toast('已确认 · '+this.name(id))
  }
  scan(){
    this.panel('scan','找到面前的门牌','确认后从这里继续',
      '<form id="yl-code"><label for="yl-id">门牌短码或同行链接</label>'+row('<input id="yl-id" maxlength="2048" placeholder="例如 S01 或 N" required autocomplete="off"><button class="solid">识别</button>')+'</form>'+
      row('<label class="yl-file">'+icon('scan')+'拍照识码<input type="file" accept="image/*" capture="environment"></label><label class="yl-file">从相册选择<input type="file" accept="image/*"></label>')+note('图片只在此设备识别。N 是北门，W 是西门。')+
      row(btn('pair','手机与电脑联动','link')+btn('roads','查看路况','link'))+'<h3>试走作坊街</h3>'+this.rows(workshop,'check'))
    $('yl-code').onsubmit=e=>{e.preventDefault();this.resolve($('yl-id').value)}
    for(const input of this.sheet.querySelectorAll('input[type=file]'))input.onchange=async()=>{
      if(!input.files?.length)return
      try{const text=await readImage(input.files[0]);if(input.isConnected)this.resolve(text)}
      catch(err){this.toast(err.message)}
    }
  }
  resolve(text){
    const item=decodeEntry(this.book,text.trim())
    if(!item||item.type==='invalid')return this.toast('请检查点位码或使用门牌短码。')
    this.incoming(item)
  }
  rows(ids,action='detail'){
    return ids.filter(id=>this.book.has(id)).map(id=>btn(action+':'+id,'<b>'+this.name(id)+'</b><small>'+id+'</small>'+icon('arrow'),'place-row')).join('')
  }
  search(){
    this.panel('search','想去哪里？','园区索引','<input type="search" id="yl-search" placeholder="输入地点或编号" aria-label="找地点"><div id="yl-results"></div>')
    const input=$('yl-search')
    const update=()=>{const q=input.value.trim().toUpperCase()
      const list=[...this.book].filter(([id,o])=>keywords(o).toUpperCase().includes(q)).map(([id])=>id)
      list.sort((a,b)=>Number(b===q)-Number(a===q)||Number(this.book.get(b).featured)-Number(this.book.get(a).featured))
      $('yl-results').innerHTML=this.rows(list)||note('未找到匹配的公开点位。')}
    input.oninput=update;update();input.focus()
  }
  tourLink(o){
    const r=this.paths.trace(this.state.start,[o.id],this.state.mode)
    if(!r)return note('此处暂时无法导航。请查看通行提示。')
    const to=o.near?this.paths.nodes[o.node].label:''
    return (o.id===this.state.start?'':note('从'+this.name(this.state.start)+'出发，'+(r.meters?'步行约 '+dist(r.meters)+' · '+r.walkMin+' 分钟':'共用同一个导览路口')))+
      (to?note('导航至'+esc(to)+'。图标离路口直线约 '+o.gap+' 米，虚线表示方位，请按现场标识走完最后一段。'):'')
  }
  photoTip(id){
    const shot=shots[id]
    if(!shot)return ''
    return '<div class="yl-take"><b>'+icon('shot')+shot.title+'</b><p>'+shot.tip+shot.light+'</p></div>'
  }
  near(tab='',mode=this.current==='near'?this.nearMode:this.state.mode){
    this.nearTab=tab;this.nearMode=mode
    const from=this.state.start,next=this.state.stops[0]
    const list=tab?topics[tab]:Object.values(topics).flat()
    const result=nearby(this.paths,{...this.state,mode},list).slice(0,tab?12:7)
    const h='<div class="yl-chips">'+['',...Object.keys(topics)].map(t=>btn('near:'+t,t||'推荐','','','aria-pressed="'+(t===tab)+'"')).join('')+'</div>'
    this.panel('near','附近服务',(this.state.confirmed?'已确认 · ':'参考起点 · ')+this.name(from),h+
      note('按'+modes[mode]+'估算到附近路口的步行距离。'+(next?'绕行距离相对原路去'+this.name(next)+'计算。':''))+
      (result.length?result.map(o=>
        '<div class="yl-place">'+btn('detail:'+o.id,'<span><b>'+o.place.name+'</b><small>'+
          (o.id===from?'当前起点':o.meters?dist(o.meters)+' · '+o.walk+' 分钟':'同一路口')+
          (o.place.near?' · 另距路口约 '+o.gap+' 米':'')+
          (o.detour!==null&&o.id!==next?' · '+(o.detour<2?'顺路':'绕行约 '+dist(o.detour)):'')+'</small></span>','bare')+
        (o.id!==from?btn((next&&next!==o.id?'first:':'to:')+o.id,next&&next!==o.id?'顺道去':'去这里'):'')+'</div>').join(''):note('当前步行偏好下没有可达的服务点。'))+
      row(btn('scan','更正起点','link')+btn('favorites','我的收藏','link')),
      strong('street','作坊街 · 三站','path')+btn('shots','拍照机位','','shot'))
  }
  shots(preferred){
    const ids=nearby(this.paths,this.state,Object.keys(shots))
    if(preferred)ids.sort((a,b)=>Number(b.id===preferred)-Number(a.id===preferred))
    this.panel('shots','找个好角度','从'+this.name(this.state.start)+'出发 · 取景建议',
      note('选择公共步道和广场边缘取景。开放区域和光线以现场为准。')+
      ids.map(({id,place,meters,detour})=>
        '<div class="yl-photo">'+picture(place)+'<h3>'+shots[id].title+'</h3>'+
        '<small>'+place.name+' · '+(meters?'约 '+dist(meters)+' 到参考路口':'当前路口')+
        (detour!==null&&this.state.stops[0]!==id?' · '+(detour<2?'顺路':'额外约 '+dist(detour)):'')+'</small>'+
        '<p>'+shots[id].tip+shots[id].light+'</p>'+
        row(btn('detail:'+id,'看位置','','map')+btn('view:'+id,'3D 预览','','cube')+btn('fav:'+id,this.favs.has(id)?'已收藏':'收藏')+
           (this.state.stops.length&&this.state.stops[0]!==id&&this.state.start!==id&&!this.state.fixed?btn('first:'+id,'顺路去拍','link'):''))+'</div>').join(''),
      btn('favorites','我的收藏')+strong('photoTrip','选近处三站','path'))
  }
  favorites(){
    this.panel('favorites','收藏的去处','仅保存在本机',this.rows([...this.favs])||note('在景点详情或拍照机位中点收藏，就能在这里找回来。'),
      btn('shots','选机位','','shot')+(this.favs.size?strong('favTrip','加入行程'):strong('search','找地点')))
  }
  favorite(id,b){
    if(!this.book.has(id))return
    if(this.favs.has(id))this.favs.delete(id);else this.favs.add(id)
    if(!store('yl.favorites',[...this.favs]))this.toast('本次收藏只在当前页面生效。')
    b.textContent=this.favs.has(id)?'已收藏':'收藏'
  }
  change(patch,fit='route'){
    this.previewEnd=null
    this.state=fresh(this.book,{...this.state,...patch})
    this.app?.walk.stop();this.save();this.refresh(fit)
  }
  replaceTrip(ids,mode=this.state.mode){
    const s=this.state
    if(!ids.length)return this.toast('没有合适的新站点。')
    if(s.stops.length||s.exit){
      if(!s.fixed&&ids.length===s.stops.length&&ids.every((id,i)=>id===s.stops[i])&&mode===s.mode)return this.trip()
      return this.offer({ids,mode,from:s.start},'更换路线')
    }
    this.setTrip(ids,{mode})
  }
  appendFavorites(){
    const s=this.state
    if(s.fixed)return this.toast('研学顺序已保留，可以在结束课程后加入收藏。')
    const additions=[...this.favs].filter(id=>id!==s.start&&!s.stops.includes(id))
    if(!additions.length)return this.toast('已在路线中，或与当前起点相同。')
    const added=timing(this.book,additions).map((v,i)=>({...v,visitId:'fav-'+Date.now()+'-'+i}))
    return this.setTrip([...s.stops,...additions],{...s,visits:[...s.visits,...added]})
  }
  setTrip(stops,patch={}){
    if(stops.length>24)return this.toast('一条行程最多 24 站，可以先收藏剩下的地点。')
    if(!patch.visits)patch={fixed:false,deadline:0,pace:null,exit:null,buffer:0,...patch,visits:timing(this.book,stops)}
    const next={...this.state,...patch,stops}
    const r=this.paths.review(next)
    if(!r){this.toast('当前偏好下无法到达，请换一站或调整步行偏好。');return}
    this.cleared=null;this.focus=null;this.contextChip(null)
    this.change({...patch,stops});this.surfaceMode('map');this.mapUpdate('route');this.trip()
  }
  trip(){
    const s=this.state,r=this.paths.review(s)
    const active=s.stops.length||s.exit
    const title=s.fixed?'研学行程':active?'今天的路线':'从这里出发'
    const late=r?.late>0
    const about=r?note('含停留约 '+r.elapsed+' 分钟'+(s.exit?' · 含返程与 '+s.buffer+' 分钟缓冲':'')+' · 遮阴估计 '+r.route.shade+'%')+
      (r.left!==null?'<p class="'+(late?'yl-warn':'yl-note')+'">剩余 '+r.left+' 分钟'+(late?'，预计超时 '+r.late+' 分钟':'')+'</p>':'')+
      (s.mode==='stroller'?note('避开已标注台阶和不适合推车的路段，末段请看现场路况。'):'')+
      (s.fixed?note('保留课程顺序。原时段仅供参考，请和领队核对。'):''):''
    const adjust=active&&!s.fixed?row(btn('clock','时长与出口','link')+(s.stops.length>1||s.exit&&s.stops.length?btn('shorter','少走一站','link'):'')+btn('editOrder','调整顺序','link')):''
    const route=r?'<div class="yl-time"><b>'+dist(r.route.meters)+'</b>　步行约 '+r.walk+' 分钟</div>'+about+r.visits.map(({index,id,walk,stay,wait,window})=>
      '<div class="yl-stop">'+btn('detail:'+id,'<i>'+(index+1)+'</i><b>'+this.name(id)+'</b><small>走 '+walk+' 分'+(stay?' · 停留 '+stay+' 分':'')+(wait?' · 休 '+wait+' 分':'')+(window?' · '+window:'')+'</small>','bare')+(index<s.stops.length&&!s.fixed?btn('drop:'+index,'','bare','close','aria-label="删除第 '+(index+1)+' 站"'):'')+'</div>').join(''):note('现有路线暂时不通，请调整。原站序已保留。')+
      [...s.stops,...(s.exit?[s.exit]:[])].map((id,i)=>'<div class="yl-stop">'+btn('detail:'+id,'<i>'+(i+1)+'</i><b>'+this.name(id)+'</b><small>'+(this.paths.unavailable.has(id)?'暂停通行':'')+'</small>','bare')+
      (i<s.stops.length&&!s.fixed?btn('drop:'+i,'移除','link'):'')+'</div>').join('')
    this.panel('trip',title,(s.confirmed?'已确认 · ':'参考起点 · ')+this.name(s.start),
      this.modeBar()+(active?[...new Set(s.stops)].map(id=>programCard(this.paths,id)).join('')+route+adjust+row(btn('scan','更正起点','link')+btn('clear','清空行程','link')):picture(this.book.get('S01'))+note('从豆腐坊到酒坊，最后看看戏楼的飞檐。')+row(strong('street','作坊街 · 三站','path')))+this.tripExtras(active&&r),
      active&&r?(s.stops.length?btn('share','分享','','share'):'')+strong('route','看路线','map'):strong('search','添加地点'))
  }
  tripExtras(addLink){
    return (!this.state.stops.length&&!this.state.exit&&this.cleared?row(btn('restoreTrip','撤销清空','link')):'')+
      row(strong('plan','安排行程','path')+btn('studies','研学路线'))+
      row(btn('favorites','我的收藏','link')+(addLink?btn('search','添加地点','link'):'')+btn('roads','查看路况','link'))+
      (this.connections.last?.until>Date.now()?row(btn('revoke','撤销最近一次邀请','link')):'')
  }
  plan(text,a){return this.desk.plan(text,a)}
  reorder(){
    const s=this.state
    if(s.fixed)return this.toast('课程顺序已固定。')
    const html=s.stops.map((id,i)=>'<div class="yl-place"><b>'+(i+1)+'　'+this.name(id)+'</b>'+row((i?btn('up:'+i,'上移'):'')+(i<s.stops.length-1?btn('down:'+i,'下移'):'')+btn('remove:'+i,'删除'))+'</div>').join('')
    this.panel('order','调整顺序','修改后立即重算',html||note('当前没有待游览的地点。'),strong('trip','查看路线'))
  }
  move(i,n){
    const s=this.state
    if(s.fixed||!s.stops[i])return
    const reorder=a=>{const copy=a.slice(),[item]=copy.splice(i,1);if(n!==null)copy.splice(i+n,0,item);return copy}
    this.change({stops:reorder(s.stops),visits:reorder(s.visits)})
    this.reorder()
  }
  insert(id,first=false){
    const s=this.state
    if(s.fixed)return this.toast('已保留研学顺序，可先收藏这个地点。')
    const existing=s.stops.indexOf(id)
    if(existing!==-1&&(!first||!existing))return this.toast('已经在行程中，可以在行程里调整顺序。')
    const stops=first?[id,...s.stops]:[...s.stops,id]
    if(existing>0)stops.splice(existing+1,1)
    const v=existing>0?s.visits[existing]:{id,visitId:'add-'+Date.now()}
    return this.setTrip(stops,{...s,mode:this.current==='near'?this.nearMode:s.mode,visits:first?[v,...s.visits.filter((_,i)=>i!==existing)]:[...s.visits,v]})
  }
  modeBar(){return '<div class="yl-modes">'+Object.entries(modes).map(([id,t])=>btn('mode:'+id,t,'','','aria-pressed="'+(id===this.state.mode)+'"')).join('')+'</div>'}
  async navigate(){
    const r=this.paths.review(this.state)
    const id=this.state.stops[0]||this.state.exit
    if(!id||!r)return this.toast('没有可通行的路段。')
    if(!r.visits[0]?.meters)return this.detail(id)
    if(!await this.mesh())return
    const w=this.app.walk,route=this.paths.trace(this.state.start,[id],this.state.mode)
    if(!route||!w.teleport(route.start)||!w.follow(route,true,false))return this.toast('未找到三维落点，请使用地图。')
    this.contextChip(id);this.previewEnd=null;this.showWalk(w)
  }
  offer(entry,source='同行路线'){
    const next={...entry,confirmed:this.state.confirmed,stops:entry.ids,start:this.state.confirmed?this.state.start:entry.from}
    const r=this.paths.review(next)
    if(!r)return this.incoming({type:'invalid'})
    this.invite=next
    this.surfaceMode('map')
    this.panel('invite',source==='同行路线'?'和朋友一起逛':'去'+this.name(next.stops[0]),source+' · 先预览再决定',
      note('从'+this.name(next.start)+'出发，预计步行 '+dist(r.route.meters)+' · '+r.walk+' 分钟。导入后替换当前路线。')+this.rows(next.stops)+(next.exit?note('结束地点 · '+this.name(next.exit)):'')+note(entry.until?'邀请有效至 '+new Date(entry.until).toLocaleTimeString('zh-CN'):'请对照现场标识。'),
      btn('close','保留原路线')+strong('import',source==='更换路线'?'确认更换':'导入路线'))
    this.atlas.draw({state:next,route:r.route,focus:null,filter:'all',fit:'route'})
  }
  accept(entry){
    if(!entry)return
    history.replaceState(null,'','/?onsite=1')
    return this.setTrip(entry.stops,{start:entry.start,mode:entry.mode,deadline:0,exit:entry.exit||null})
  }
  async go(a,id,b){
    switch(a){
      case 'gallery':return showGallery(this,id)
      case 'dismissPicture':return $('yl-gallery')?.close()
      case 'frame':return showGallery(this,$('yl-gallery').dataset.point,+id)
      case 'galleryView':$('yl-gallery').close();return this.mesh(id)
      case 'intro':return this.intro()
      case 'lesson':return this.lesson(id)
      case 'moment':if(this.moment&&moments[this.moment.id][+id])craftMoment(this,this.moment.id,+id);return
      case 'nextCraft':{
        const next=workshop[workshop.indexOf(id)+1]
        this.endMoment()
        return next?this.lesson(next):this.intro()
      }
      case 'endMoment':this.endMoment();return
      case 'plan':return this.plan()
      case 'readPlan':return this.desk.read()
      case 'calculate':return this.desk.calculate(true)
      case 'planForm':return this.desk.form()
      case 'option':return this.desk.preview(+id)
      case 'adopt':return this.desk.adopt()
      case 'studies':return this.desk.studies()
      case 'study':return this.desk.study(cards[+id])
      case 'verifyStudy':return this.desk.verifyStudy()
      case 'adoptStudy':return this.desk.acceptStudy()
      case 'clock':return this.desk.clock()
      case 'saveTime':return this.desk.saveTime()
      case 'shorter':return this.desk.trim()
      case 'trimAccept':return this.setTrip(this.desk.trimmed.state.stops,this.desk.trimmed.state)
      case 'editOrder':return this.reorder()
      case 'up':return this.move(+id,-1)
      case 'down':return this.move(+id,1)
      case 'remove':return this.move(+id,null)
      case 'talk':return this.guide.talk()
      case 'connection':return this.guide.connection()
      case 'online':if(this.guide.available)this.guide.online=true;return this.guide.talk()
      case 'preferences':return this.guide.preferences()
      case 'savePrefs':return this.guide.save()
      case 'forgetAll':return this.guide.forget(true)
      case 'forget':return this.guide.forget()
      case 'ask':return this.guide.ask(this.guide.suggestions[+id])
      case 'execute':return this.guide.execute(+id)
      case 'cancelAsk':this.guide.cancel();return this.guide.talk()
      case 'filter':{
        this.filter=id;this.filters();this.focus=null;this.contextChip(null);this.close()
        if(this.surface==='map')this.mapUpdate('all')
        else this.app.click('home')
        break
      }
      case 'map':this.intent++;$('yl-load').hidden=true;this.surfaceMode('map');this.close();this.mapUpdate(this.focus?'place':this.state.stops.length?'route':'all');break
      case 'mesh':return this.mesh(this.focus)
      case 'all':this.focus=null;this.close();this.contextChip(null);if(this.surface==='map')this.atlas.showAll();else this.app.click('home');break
      case 'layer':this.atlas.toggle();b.textContent=this.atlas.layer==='printed'?'步行图':'原图';break
      case 'zoomIn':this.atlas.map.zoomIn(.6);break
      case 'zoomOut':this.atlas.map.zoomOut(.6);break
      case 'clean':this.clean();break
      case 'walk':return walkAt(this)
      case 'ambience':{
        const on=await this.app.audio.toggle()
        b.setAttribute('aria-pressed',String(on));b.textContent=on?'静音':'声景'
        return this.toast(on?'已开启模拟风声、水声与鸟鸣。':'环境声已关闭。')
      }
      case 'weather':this.app.click('weather');break
      case 'view':return this.mesh(id)
      case 'inside':return this.mesh(id,'inside')
      case 'close':this.close();break
      case 'detail':this.detail(id);break
      case 'check':this.incoming({type:'point',id});break
      case 'confirm':this.confirm(id);break
      case 'sound':return this.listen(id)
      case 'scan':return this.scan()
      case 'search':return this.search()
      case 'near':return this.near(id)
      case 'shots':return this.shots()
      case 'favorites':return this.favorites()
      case 'fav':return this.favorite(id,b)
      case 'first':return this.insert(id,true)
      case 'favTrip':return this.appendFavorites()
      case 'photoTrip':return this.replaceTrip(nearby(this.paths,this.state,Object.keys(shots),false).slice(0,3).map(x=>x.id))
      case 'trip':return this.trip()
      case 'street':return this.replaceTrip(workshop.filter(i=>i!==this.state.start))
      case 'to':return this.replaceTrip([id],this.current==='near'?this.nearMode:this.state.mode)
      case 'add':return this.insert(id)
      case 'mode':this.change({mode:id});return this.trip()
      case 'drop':this.move(+id,null);return this.trip()
      case 'clear':this.cleared={...this.state};this.change({stops:[],visits:[],fixed:false,pace:null,buffer:0,exit:null,deadline:0});return this.trip()
      case 'restoreTrip':{
        const prev=this.cleared
        if(prev&&this.paths.review(prev)){delete this.cleared;this.setTrip(prev.stops,{...prev,start:this.state.start,confirmed:this.state.confirmed,visited:this.state.visited,lastCheck:this.state.lastCheck})}
        else this.toast('原路线当前无法通行。请重新规划。')
        break
      }
      case 'route':this.close();this.surfaceMode('map');this.mapUpdate('route');$('yl-leg').innerHTML=btn('trip','行程')+strong('lead','3D 试走','walk')+btn('scan','到站扫码');break
      case 'lead':return this.navigate()
      case 'pauseWalk':this.app.walk.autowalk=false;this.showWalk(this.app.walk);break
      case 'resumeWalk':this.app.walk.autowalk=true;this.showWalk(this.app.walk);break
      case 'endWalk':this.app.walk.stop();this.previewWalk=null;this.refresh();break
      case 'notice':return noticeEditor(this.connections)
      case 'prepareEvent':return prepareNotice(this.connections)
      case 'withdraw':return prepareNotice(this.connections,id)
      case 'roads':return this.connections.roads()
      case 'retryRoads':await this.connections.poll();return this.connections.roads()
      case 'roadKind':this.connections.roadKind=id;return this.connections.roads()
      case 'roadToggle':return this.connections.checkRoad(id)
      case 'commitRoad':return this.connections.publish()
      case 'pair':delete this.connections.pendingCode;return this.connections.pair()
      case 'pairCode':this.connections.pendingCode={id:this.card.point,scene:this.card.scene,include:this.card.include};return this.connections.pair()
      case 'activate':return this.connections.activate(id)
      case 'deactivate':return this.connections.closePair()
      case 'sendPoint':return this.connections.send(id)
      case 'receive':return this.connections.receive()
      case 'sign':return this.connections.code(id)
      case 'sceneCode':return this.connections.code(id,false,true)
      case 'share':return this.connections.code()
      case 'copy':return this.connections.copy()
      case 'revoke':return this.connections.revoke()
      case 'toggleOrigin':return this.connections.revoke(true)
      case 'sendShare':return this.connections.systemShare()
      case 'preview':return this.resolve(this.card.url)
      case 'download':return saveSign(this.card)
      case 'import':return this.invite.token?this.connections.join(this.invite.token,true):this.accept(this.invite)
    }
  }
}

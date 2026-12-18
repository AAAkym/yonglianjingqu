import {listNotices} from './programs.js'
import {$,esc,row,btn,note,strong} from './ui.js'
import {qrPattern} from '../pure/field-code.mjs'
import {roadList,syncRoads,closures} from './roads.mjs'
const when=ms=>new Date(ms).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
async function api(path,body,headers={}){
 const r=await fetch('/api/'+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json','x-park-guide':'1',...headers},
   body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(5500)})
 const data=await r.json()
 if(!r.ok)throw Error(data.error||'failed')
 return data
}
const visit=(key,headers)=>api('visit/'+key,{}, {'x-park-visit':'1',...headers})
export class Connections{
 constructor(g){
  this.g=g
  this.books={bridges:new Map(g.data.bridges.map(x=>[x.id,x.name.replace('（航拍起飞锚点）','')])),roads:roadList(g.paths),
    places:new Map([...g.book.values()].map(x=>[x.id,x.name+' · '+x.id]))}
  this.roadKind='bridges'
  try{this.last=JSON.parse(sessionStorage.getItem('yl.share.owner'))}catch{}
 }
 async start(){
  const g=this.g
  await Promise.all([this.poll(true),this.network()])
  this.timer=setInterval(()=>{
    if(document.hidden)return
    this.expireNotices()
    this.poll()
    if(this.info?.expiresAt&&Date.now()>=this.info.expiresAt)this.network()
    if(g.current==='code'&&g.card?.until&&Date.now()>=g.card.until)this.expired()
    if(g.state.deadline&&g.current==='trip'&&Math.ceil((g.state.deadline-Date.now())/60000)!==this.displayed){
     this.displayed=Math.ceil((g.state.deadline-Date.now())/60000);g.trip()
    }
  },4000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.poll()})
 }
 expireNotices(){
   const s=this.snapshot
   if(!s?.notices?.some(n=>n.until<=Date.now()))return
   this.sync({...s,notices:s.notices.filter(n=>n.until>Date.now())})
 }
 async poll(initial=false){
  if(this.updating)return
  try{
    const data=await api('park/access')
    this.offline=false
    if(this.updating)return
    this.sync(data,initial)
  }catch{this.offline=true}
 }
 sync(data,initial=false){
  const eventChange=JSON.stringify(this.snapshot?.notices)!==JSON.stringify(data.notices)
  if(!eventChange&&this.snapshot?.version===data.version&&this.snapshot?.updated===data.updated)return
  const g=this.g,old=g.paths.review(g.state),walking=g.app?.walk?.mission
  this.snapshot=data
  syncRoads(g.paths,data)
  g.meshSync()
  const next=g.paths.review(g.state)
  const changed=old?.route.nodes.join('/')!==next?.route.nodes.join('/')
  if(walking&&changed){g.app.walk.stop();g.previewWalk=null}
  if(g.app&&changed)g.app.layers.clear()
  g.refresh(changed?'route':undefined)
  if(initial)return
  if(g.current==='trip')g.trip()
  else if(g.current==='near')g.near(g.nearTab)
  else if(g.current==='place')g.detail(g.focus)
  else if(g.current==='roads')this.roads()
  else if(['proposals','shorter','studyPreview','invite'].includes(g.current)){
    g.trip();return g.toast('路况有更新，请重新预览。原行程已保留。')
  }
  if(eventChange&&!changed&&[g.state.start,...g.state.stops,g.focus].some(id=>Object.hasOwn({S01:1,S02:1,S09:1},id)))g.toast('作坊街活动提示有更新，请在地点详情查看。')
  if(changed)g.toast(!next?'通行条件改变，当前路线中断。请调整行程。':
    (walking?'三维试走已暂停，':'')+'已按新路况重新规划。')
 }
 roads(){
  const g=this.g
  if(!this.snapshot)return g.panel('roads','通行信息暂不可用','保留上一次路线',note('请以现场标牌和工作人员的提示为准。'),strong('retryRoads','重新加载'))
  const s=this.snapshot,names=closures(g.paths,s)
  const time=s.updated?'本机更新 · '+new Date(s.updated).toLocaleString('zh-CN'):'尚未发布变更'
  const top=note(this.offline?'连接中断，以下为上次可用记录。':'本机维护的通行记录，未接入园方实时系统。')+
    (names.length?'<div class="yl-warn"><b>临时不通</b><p>'+esc(names.join('、'))+'</p></div>':note('暂无临时关闭记录。请留意现场公告。'))
  const can=s.editor&&g.params.get('manage')==='1'
  const manage=can?'<h3>维护通行状态</h3><div class="yl-modes">'+Object.entries({bridges:'桥梁',roads:'路段',places:'场所'}).map(([k,v])=>btn('roadKind:'+k,v,'','','aria-pressed="'+(k===this.roadKind)+'"')).join('')+
   '</div><input type="search" id="yl-road-find" placeholder="名称或编号" aria-label="查找道路场所"><div id="yl-road-list"></div>':''
  g.panel('roads','路况与开放提示',time,top+listNotices(g,can)+(can?row(btn('notice','登记现场活动','','info')):'')+manage,btn('trip','我的路线')+strong('map','查看地图'))
  if(!can)return
  const input=$('yl-road-find'),kind=this.roadKind
  const update=()=>{
    const items=[...this.books[kind]].filter(([id,name])=>(id+name).toUpperCase().includes(input.value.trim().toUpperCase()))
    items.sort(([a],[b])=>Number(s[kind].includes(b))-Number(s[kind].includes(a)))
    $('yl-road-list').innerHTML=items.map(([id,name])=>'<div class="yl-place"><span><b>'+esc(name)+'</b><small>'+esc(id)+'</small></span>'+
      btn('roadToggle:'+id,s[kind].includes(id)?'恢复':'暂停')+'</div>').join('')||note('没有匹配到结果。')
  }
  input.oninput=update;update()
 }
 checkRoad(id){
  const kind=this.roadKind,s=this.snapshot
  if(!s?.editor||!this.books[kind].has(id))return
  const closed=!s[kind].includes(id)
  this.pending={kind,id,version:s.version,closed}
  this.g.panel('changeRoad',closed?'暂停通行？':'恢复通行？','会同步至连接的游客设备',
    '<h3>'+esc(this.books[kind].get(id))+'</h3>'+note('修改会保存在本机。已选路线将重新计算，如无法通行会提示调整。'),
    btn('roads','取消')+strong('commitRoad','确认更新'))
 }
 async publish(){
  if(this.updating)return
  this.updating=true
  try{
    const s=await api('park/access',this.pending)
    this.sync(s);this.roads()
  }catch(e){this.g.toast(e.message==='changed'?'已有更新，已重新加载。请核对后再操作。':'更新失败，原记录未更改。')}
  finally{this.updating=false;await this.poll();if(this.g.current==='changeRoad')this.roads()}
 }
 async network(){
  try{this.info=await api('visit/access')}catch{this.info=null}
  return this.info
 }
 phoneAction(id){
  if(!this.info?.guest)return ''
  return row(btn('sendPoint:'+id,'在电脑上预览此处','link'))
 }
 async pair(){
  const g=this.g,info=await this.network()
  if(!info)return g.toast('手机入口不可用，请确认导览服务已启动。')
  const live=info.publicBase&&info.expiresAt>Date.now()
  const devices=(info.networks||[]).map(({name,address})=>btn('activate:'+address,'<b>'+esc(name)+'</b><small>'+esc(address)+'</small>','place-row')).join('')
  if(live){
    const url=new URL(info.publicBase);url.searchParams.set('onsite','1')
    const qr=qrPattern(url.href)
    g.panel('pair',info.guest?'已连接本机导览':'手机接续游览','有效至 '+when(info.expiresAt)+' · 同一局域网',
      qr.svg+note('仅把二维码给同行人。手机可以查看园内地图、听讲解、用本机向导，在点位详情主动把地点发回电脑。请使用可信 Wi-Fi。')+
      (!info.guest?row(btn('receive','接收手机地点')+btn('deactivate','关闭手机入口','link')):''),
      btn('scan','扫码')+strong('trip','查看行程'))
  }else{
    g.panel('pair','在手机上继续','电脑与手机连接同一 Wi-Fi',
     note('选择电脑所在的内网地址后，将开启两小时的本地手机入口，凭邀请二维码访问。仅在可信局域网使用，不开放管理和在线模型权限。')+
     (devices||note('未检测到可用的局域网地址，请先连接 Wi-Fi。')),btn('scan','返回扫码'))
  }
 }
 async activate(address){
  try{
   this.info=await visit('open',{'x-park-address':address})
   if(this.pendingCode!==undefined){const {id,scene,include}=this.pendingCode;delete this.pendingCode;return this.code(id,include,scene)}
   return this.pair()
  }catch{this.g.toast('无法开启手机入口，请检查局域网地址或端口占用。')}
 }
 async closePair(){await visit('close');await this.network();this.g.scan();this.g.toast('已关闭手机入口，原邀请码失效。')}
 async send(id){
  if(!this.info?.guest||!this.g.book.has(id))return
  await visit('point',{'x-park-point':id})
  this.g.toast('地点已发送。请在电脑端两分钟内点“接收手机地点”。')
 }
 async receive(){
  const {point}=await api('visit/point')
  if(!point||!this.g.book.has(point))return this.g.toast('暂时没有手机发来的地点。')
  this.g.panel('receive',this.g.name(point),'手机发来的预览位置',note('预览只移动镜头。你当前的游览位置和行程不变。'),btn('pair','返回')+strong('view:'+point,'在三维中查看','cube'))
 }
 async code(id,include=false,scene=false){
  const g=this.g
  if(this.busy)return
  this.busy=true
  try{
   const info=await this.network(),linked=!!(info?.publicBase&&info.expiresAt>Date.now())
   const url=new URL(linked?info.publicBase:location.origin+'/')
   let until=linked?info.expiresAt:0
   const point=!!id
   if(point){
    if(!g.book.has(id))return
    if(linked)url.searchParams.set(scene?'poi':'checkin',id)
    else url.pathname=(scene?'/view/':'/p/')+id
   }else{
    const s=g.state
    if(!s.stops.length||!g.paths.review(s))return g.toast('请先选择一条可通行路线。')
    const args={ids:s.stops,mode:s.mode,exit:s.exit}
    if(include)args.from=s.start
    const issued=await api('park/share',args)
    this.last=issued
    try{sessionStorage.setItem('yl.share.owner',JSON.stringify(issued))}catch{}
    until=until?Math.min(issued.until,until):issued.until
    url.searchParams.set('join',issued.key)
   }
   const title=id?g.name(id):'同行路线'
   const limit=linked?'同一局域网 · 有效至 '+when(until):'仅供本机试扫'
   g.card={title,qr:qrPattern(url.href),sub:id?(id+(scene?' · 3D 场景':' · 门牌确认')):'路线邀请',limit,linked,url:url.href,until,point:id,include,scene}
   const privacy=id?'<div class="yl-modes">'+btn('sign:'+id,'门牌定位','','','aria-pressed="'+!scene+'"')+btn('sceneCode:'+id,'直达 3D','','','aria-pressed="'+scene+'"')+'</div>'+
    note(scene?'扫码直接预览此处的 3D 场景，不会更改现场位置。':'扫码核对位置后，可以听讲解或进入三维预览。'):
    note('分享停靠顺序、步行偏好和出口。'+(include?'包含起点 '+esc(g.name(g.state.start))+'。':'不含起点、对话、游览记录或课程时段。')+'收件人按自己的位置重新算路。')
   g.panel('code',title,limit,g.card.qr.svg+privacy+
     (!linked?row(strong('pairCode','开启同网手机扫码')):note('请只向同行人展示。手机入口关闭或到期后，带邀请码的链接会失效。'))+
     (id?'':row(btn('toggleOrigin',include?'移除起点':'附上起点','link')+btn('revoke','撤销这条邀请','link')))+
     row(btn('copy','复制链接')+btn('preview','试扫')),
     btn('download','保存码图')+(navigator.share?strong('sendShare','系统分享','share'):strong('close','完成')))
  }catch{g.toast('生成失败，请检查本机服务或路线是否可达。')}
  finally{this.busy=false}
 }
 async copy(){
  const {g}=this
  try{await navigator.clipboard.writeText(g.card.url);g.toast('已复制导览链接。')}
  catch{
   g.panel('copy','长按复制链接',g.card.limit,'<textarea aria-label="导览链接" id="yl-copy" readonly rows="4">'+esc(g.card.url)+'</textarea>',strong('close','完成'))
   $('yl-copy').select()
  }
 }
 async systemShare(){
  const {title,url}=this.g.card
  try{await navigator.share({title,url})}catch(e){if(e.name!=='AbortError')return this.copy()}
 }
 async revoke(again=false){
  const g=this.g
  if(!this.last)return
  try{
   await api('park/share/'+this.last.key,{owner:this.last.owner})
   this.last=null;try{sessionStorage.removeItem('yl.share.owner')}catch{}
   if(again)return await this.code(undefined,!g.card.include)
   g.trip();g.toast('已撤销这条邀请，已导入的副本保留。')
  }catch{g.toast('链接已过期或无法撤销。')}
 }
 expired(){this.g.panel('invalid','邀请已失效','原行程已保留',note('可能已经过期、被撤销，或本机导览服务已重启。请让同行人重新分享。'),strong('trip','返回我的行程'))}
 async join(key,adopt=false){
  if(!/^[\w-]{24}$/.test(key))return this.expired()
  try{
   const data=await api('park/share/'+key)
   const g=this.g
   if(adopt){
    const from=g.state.confirmed?g.state.start:data.from
    return g.accept({...data,start:from,stops:data.ids,token:key})
   }
   return g.offer({...data,token:key})
  }catch{return this.expired()}
 }
}

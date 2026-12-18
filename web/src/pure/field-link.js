import {action,chip,esc,fine,group,meters,pair,modes} from './content.js'
import {entrances,pier,publicStop} from '../tour.mjs'
import {decodeFieldInput,decodeFieldLink,encodeFieldLink,fieldKeys,pointAllowed,
  previewRoute,qrPattern,shareSnapshot,signCode} from './field-code.mjs'

const $=id=>document.getElementById(id)
const names={GATE_WEST:'西门',GATE_NORTH:'北门游客中心',WEST_PIER_HUB:'西门游船码头路口'}
const timeLabel=t=>new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})
const steps=html=>'<div class="fl-steps">'+html+'</div>'
const locator='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5M2 12h20"/></svg>'

export class FieldLink{
  constructor(visitor){
    this.v=visitor
    this.g=visitor.g
    this.p=visitor.p
  }
  name(id){return names[id]||this.p.name(id)}
  init(q){
    const item=decodeFieldLink(this.p,q)
    if(item){this.preview(item,true);return true}
    if(q.get('tab')==='scan'){this.scan();return true}
    if(q.get('tab')==='sign'){this.sign(q.get('spot'));return true}
    if(q.get('tab')==='share'){this.share();return true}
    return false
  }
  // Remove inbound parameters once acted on. A later refresh should not import
  // the same route twice or ask the visitor to confirm the same spot again.
  clearIncoming(){
    if(!this.incoming)return
    this.incoming=false
    const u=new URL(location.href)
    for(const k of [...fieldKeys,'pair','tab','spot'])u.searchParams.delete(k)
    history.replaceState(history.state,'',u)
  }
  scan(){
    this.clearIncoming()
    this.pending=null
    const picker=(camera)=>'<label class="fl-picker">'+(camera?locator:'')+
      (camera?'拍摄点位码':'从相册识码')+'<input type="file" accept="image/*" '+(camera?'capture="environment"':'')+
      ' aria-label="'+(camera?'拍照识码':'选择二维码图片')+'"></label>'
    this.g.panel('scanSpot','扫码定位','实景与现场',
      '<div id="fl-scan">'+
      '<p>找到园内导览牌上的点位码，拍照或选取图片。</p>'+
      '<div class="fl-pickers">'+picker(true)+picker(false)+'</div>'+
      fine('图片只在当前设备识别。也可使用手机相机扫一扫，打开后再确认位置。')+
      '<h3>输入点位短码</h3>'+
      '<form id="fl-form"><input id="fl-input" placeholder="如 S01 或 N，可粘贴同行链接" aria-label="点位短码或同行链接" maxlength="2048" autocomplete="off" autocapitalize="characters" spellcheck="false">'+
      action('flResolve','识别')+'</form>'+
      '<p id="fl-status" role="status" aria-live="polite"></p>'+
      fine('短码 N 为北门，W 为西门。位置由你确认，不会调用 GPS。')+'</div>',
      pair(action('spotCode','查看点位码','',true),action('shareTrip','分享路线','',true)))
    $('fl-form').onsubmit=e=>{e.preventDefault();this.resolve()}
    for(const pick of $('fl-scan').querySelectorAll('input[type=file]')){
      pick.onchange=async()=>{
        const file=pick.files[0],status=$('fl-status')
        if(!file||!status)return
        pick.value=''
        status.textContent='正在本机识别图片…'
        const job=this.readJob=Symbol()
        try{
          const {readImage}=await import('./field-image.js')
          const data=await readImage(file)
          if(this.readJob===job&&status.isConnected)this.resolve(data)
        }catch(e){
          if(this.readJob===job&&status.isConnected)status.textContent=e?.message||'图片无法读取，请改用短码。'
        }
      }
    }
  }
  resolve(text){
    const item=decodeFieldInput(this.p,text??$('fl-input')?.value)
    if(!item||item.type==='invalid'){
      $('fl-status').textContent='未找到可用的永联点位或路线，请核对短码或重拍。'
      return
    }
    this.preview(item)
  }
  itinerary(t){
    return '<div class="fl-caption">'+esc(this.name(t.origin||t.gate))+'出发 · '+esc(modes[t.mode])+'</div>'+
      steps(t.stops.map((id,i)=>'<span><b>'+(i+1)+'</b>'+esc(this.name(id))+'</span>').join(''))
  }
  preview(item,incoming=false){
    this.pending=null
    this.incoming=incoming
    if(item.type==='point'&&pointAllowed(this.p,item.id)){
      this.pending=item
      const id=item.id
      this.g.panel('scanSpot','确认当前位置','点位识别',
        '<div class="fl-place"><span>'+esc(signCode(id))+'</span><strong>'+esc(this.name(id))+'</strong></div>'+
        '<p>请对照面前的导览牌。确认后将从这里接续行程。</p>'+
        fine('这是手动确认的位置，不会自动记录到访。预览二维码时请取消。'),
        pair(action('flDismiss','取消','',true),action('flConfirm','我在这里')))
      return
    }
    const route=item.type==='trip'&&previewRoute(this.p,item.trip)
    if(route){
      this.pending=item
      this.g.panel('shareTrip','同行路线邀请','先看一看，再决定是否使用',
        '<div class="fl-caption"><b>'+item.trip.stops.length+' 站</b>　约 '+meters(route.meters)+' · 步行约 '+route.walkMin+' 分钟</div>'+
        this.itinerary(item.trip)+fine('确认后会用这条路线替换当前游程。不会导入同行人的聊天、偏好或游览记录。'),
        pair(action('flDismiss','保留原路线','',true),action('flConfirm','导入路线')))
      return
    }
    this.g.panel('scanSpot','暂时无法使用','点位或行程未通过核对',
      '<p>链接内容不完整，或点位、路段当前不可用。你的原有行程已保留。</p>',
      pair(action('flDismiss','关闭','',true),action('scanSpot','重新识别')))
  }
  confirm(){
    const item=this.pending
    if(!item)return
    this.pending=null
    this.clearIncoming()
    if(item.type==='point'&&pointAllowed(this.p,item.id))this.v.journey.confirmSpot(item.id)
    else if(item.type==='trip'&&shareSnapshot(this.p,item.trip)&&previewRoute(this.p,item.trip))this.v.journey.importShared(item.trip)
    else this.preview({type:'invalid'})
  }
  share(){
    const trip=shareSnapshot(this.p,this.v.journey.shareable())
    if(!trip||!previewRoute(this.p,trip)){
      this.g.panel('shareTrip','同行路线分享','和朋友一起游园',
        '<p>请先选一条可通行的路线，再发送给同行人。</p>',
        action('custom','选择旅行推荐'))
      return
    }
    this.issue({type:'trip',trip})
  }
  sign(id){
    const list=[...entrances,...Object.keys(this.p.pois).filter(k=>publicStop(this.p,k)),pier].filter(i=>pointAllowed(this.p,i))
    const place=[id,this.v.current,this.v.journey.origin(),list[0]].find(k=>list.includes(k))
    if(!place)return this.g.notice('暂时没有可用的公开点位。')
    this.issue({type:'point',id:place},list)
  }
  async issue(item,list){
    this.clearIncoming()
    this.pending=null
    this.card=null
    const point=item.type==='point'
    const selector=point?'<label class="fl-selector">选择点位<select id="fl-point">'+list.map(id=>
      '<option value="'+esc(id)+'"'+(id===item.id?' selected':'')+'>'+esc(signCode(id)+' · '+this.name(id))+'</option>').join('')+'</select></label>':''
    this.g.panel(point?'spotCode':'shareTrip',point?'现场点位码':'同行路线分享',point?'核对位置后再展示或打印':'邀请同行人导入路线',
      selector+'<div id="fl-code" aria-live="polite">正在生成二维码…</div>'+
      (point?'':this.itinerary(item.trip)+fine('只分享路线、起点和导览选项，不包含对话、记忆或到访记录。')),
      '<div id="fl-buttons"></div>')
    const body=$('fl-code'),footer=$('fl-buttons')
    if(point)$('fl-point').onchange=e=>this.sign(e.target.value)
    let access
    try{
      const response=await fetch('/api/visit/access',{cache:'no-store',signal:AbortSignal.timeout(3500)})
      if(response.ok)access=await response.json()
    }catch{/* The local preview still works offline. */}
    if(!body.isConnected)return
    const expiresAt=Number(access?.expiresAt)||0
    const linked=!!access?.publicBase&&(!expiresAt||expiresAt>Date.now())
    const base=linked?access.publicBase:location.origin+location.pathname
    try{
      const url=encodeFieldLink(this.p,base,item)
      const qr=qrPattern(url)
      const title=point?this.name(item.id):'同行路线 · '+item.trip.stops.length+' 站'
      const sub=point?'点位短码 '+signCode(item.id):this.name(item.trip.origin||item.trip.gate)+'出发'
      const limit=linked?(expiresAt?'邀请至 '+timeLabel(expiresAt)+' 有效':'请在同一局域网内打开'):'仅本机演练'
      this.card={item,url,qr,title,sub,limit,linked,expiresAt:linked?expiresAt:0}
      body.innerHTML='<div class="fl-card"><strong>'+esc(title)+'</strong><span>'+esc(sub)+'</span>'+qr.svg+
        '<small>'+esc(limit)+'</small></div>'+
        (linked?fine('请使用同一局域网扫码。链接含临时访问邀请，仅发给同行人。'+(point?'邀请到期后需重新打印，短码仍可手动输入。':'')):
          '<div class="fl-local">仅本机预览。请在电脑上开启手机联动，再让同行人扫码。'+chip('connectPhone','手机联动')+'</div>')+
        group([...(point?[chip('flPreview','预览确认页')]:[]),chip('flDownload','保存码图'),...(typeof print==='function'?[chip('flPrint','打印')]:[])])+
        '<div id="fl-copy-box" hidden><input aria-label="长按复制链接" readonly><small>长按或全选复制上方链接。</small></div>'
      const send=linked&&typeof navigator.share==='function'
      footer.innerHTML=pair(action(point?'scanSpot':'flPreview',point?'识别点位码':'预览邀请','',true),action('flCopy',linked?'复制链接':'复制本机链接'))+
        (send?action('flSend','发送给同行人'):'')
    }catch(e){
      body.textContent='暂时无法生成二维码。请检查地址或重新选择路线。'
      footer.innerHTML=action('scanSpot','输入短码')
    }
  }
  async useCard(type){
    const c=this.card
    if(!c||!$('fl-code'))return
    if(c.expiresAt&&c.expiresAt<=Date.now()){
      this.g.notice('邀请已到期，请重新开启手机联动。')
      return
    }
    if(type==='flPreview'){this.preview(c.item);return}
    if(type==='flSend'){
      try{await navigator.share({title:c.title,url:c.url});return}
      catch(e){if(e?.name==='AbortError')return}
    }
    if(type==='flCopy'||type==='flSend'){
      try{
        await navigator.clipboard.writeText(c.url)
        this.g.notice(c.linked?'邀请链接已复制，请只发给同行人。':'已复制本机预览链接。')
      }catch{
        const box=$('fl-copy-box')
        if(!box)return
        box.hidden=false
        const field=box.querySelector('input')
        field.value=c.url
        field.focus()
        field.select()
        if(document.execCommand?.('copy')){box.hidden=true;this.g.notice('链接已复制。')}
      }
      return
    }
    const {saveSign,printSign}=await import('./field-image.js')
    if(type==='flPrint')printSign(c)
    else saveSign(c)
  }
  action(act,id){
    if(act==='close'&&this.incoming){this.clearIncoming();this.pending=null}
    switch(act){
      case 'scanSpot':this.scan();break
      case 'shareTrip':this.share();break
      case 'spotCode':this.sign(id);break
      case 'flResolve':this.resolve();break
      case 'flDismiss':this.clearIncoming();this.pending=null;this.g.close();break
      case 'flConfirm':this.confirm();break
      case 'flPreview':case 'flCopy':case 'flSend':case 'flPrint':case 'flDownload':
        this.useCard(act).catch(()=>this.g.notice('操作未完成，请重试或改用短码。'));break
      default:return false
    }
    return true
  }
}

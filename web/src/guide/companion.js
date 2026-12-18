import {icon} from './atlas.js'
import {$,btn,strong,row,note,esc,dist} from './ui.js'
import {GuideMemory,cleanText,describe,themes,audiences} from '../pure/memory.mjs'
import {intent,localAction} from './intent.mjs'
import {topics} from './places.mjs'
import {validMode,minutesLeft,modes} from './core.mjs'
const actionTitles={craft:'看细节',locate:'在图上找',preview:'看三维外观',inside:'进屋看',route:'预览路线',nearby:'查看附近',photos:'看机位',speak:'播放讲解',plan:'试排行程',share:'分享行程',scan:'去扫码'}
const prompts=['去豆腐坊看看','找附近的卫生间','带我去戏楼','推婴儿车，45 分钟怎么逛？','哪里适合拍照？']
const message={busy:'请求较多',network:'网络暂时不可用',auth:'联网授权未通过',balance:'接口余额不足',timeout:'等待超时',bad_response:'模型回复未通过校验',invalid:'接口参数不适用',model:'模型暂不可用',offline:'未配置在线服务',controlled:'已按园内规则核对',verified_rule:'依据园内说明'}
export class Companion{
 constructor(g){
  this.g=g
  this.memo=new GuideMemory(id=>g.book.has(id))
  this.online=false;this.requestId=0
  this.items=this.memo.turns.map(t=>({...t,history:true}))
  this.ready=fetch('/api/guide/status').then(r=>r.ok?r.json():{}).then(r=>this.available=!!r.configured).catch(()=>false)
 }
 talk(){
  const g=this.g,place=g.name(g.focus||g.state.start)
  const intro=describe(this.memo.profile,id=>g.name(id))
  const previous=this.items.map((x,i)=>{
    const active=i===this.items.length-1&&!x.history
    const status=x.history?'上次对话':(x.provider||'本地导览')+(message[x.reason]?' · '+message[x.reason]:'')
    const a=x.action
    const first=a&&a.type!=='answer'&&actionTitles[a.type]?strong('execute:'+i,actionTitles[a.type],a.type==='speak'?'voice':'arrow'):''
    const refs=x.sources?.map(r=>g.book.has(r.id)?btn('detail:'+r.id,esc(r.title),'link'):'<small>'+esc(r.title)+'</small>').join('')||''
    const candidates=active&&a?.type==='answer'&&a.ids?.length>1?a.ids.filter(id=>g.book.has(id)).map(id=>btn('detail:'+id,g.book.get(id).group+' · '+g.name(id),'place-row')).join(''):''
    const more=active&&a?.id&&g.book.has(a.id)&&!candidates?btn('detail:'+a.id,g.name(a.id),'','info'):''
    return '<div class="yl-pair"><p class="yl-question">'+esc(x.question)+'</p><p>'+esc(x.reply)+'</p>'+
      '<small>'+esc(status)+(x.method?' · '+esc(x.method):'')+'</small>'+
      (active&&refs?'<div class="yl-refs">依据 '+refs+'</div>':'')+candidates+
      (active&&(first||more)?row(more+first):'')+'</div>'
  }).join('')
  const origin=(g.state.confirmed?'从':'参考起点 · ')+g.name(g.state.start)
  const waiting=this.waiting?'<p class="yl-pending" role="status">正在查园内资料和路线…</p>':''
  const suggestions=(this.items.length?['还有什么好玩的？','附近哪里能歇脚？','帮我规划行程']:prompts)
   .map((q,i)=>btn('ask:'+i,esc(q))).join('')
  this.suggestions=this.items.length?['还有什么好玩的？','附近哪里能歇脚？','帮我规划行程']:prompts
  g.panel('talk','随行讲解',origin+' · '+(this.online?'已开启 DeepSeek':'本机检索'),
   row(btn('preferences','导览偏好','link')+btn('connection',this.online?'切回本机':'联网讲解','link')+btn('forget','清除对话','link'))+
   (intro?note(esc(intro)):'')+(previous||'<p class="yl-story">想了解'+esc(place)+'，还是想从这里找个顺路的去处？</p>')+
   waiting+'<div class="yl-chips">'+suggestions+'</div>',
   '<form id="yl-ask"><input id="yl-question" name="question" type="text" required autocomplete="off" maxlength="300" aria-label="向随行讲解提问" placeholder="想去哪儿，或想听什么？" '+(this.waiting?'disabled':'')+'>'+
   (this.waiting?btn('cancelAsk','取消'):'<button type="submit" class="solid" aria-label="发送">'+icon('send')+'</button>')+'</form>')
  const form=$('yl-ask')
  form.onsubmit=e=>{e.preventDefault();this.ask($('yl-question').value)}
  const body=g.sheet.querySelector('.yl-article')
  body.scrollTop=body.scrollHeight
 }
 async connection(){
  const g=this.g
  if(this.online){this.online=false;this.talk();return}
  await this.ready
  if(g.current!=='talk')return
  if(!this.available)return g.panel('connect','本机检索可用','向导连接',note('此入口未启用在线讲解。你仍可以查地点、听录音、规划行程和跳转三维。手机联动默认使用本机资料。'),strong('talk','继续使用'))
  g.panel('connect','开启在线讲解？','仅本次页面有效',
    note('开启后，会将本次提问、正在看的地点、已选偏好、近期行程及最多两轮精简对话发送给 DeepSeek。请勿输入姓名、电话、身份证号或其他隐私。')+
    note('可随时切回本机检索。地图、路线计算和讲解录音使用本地资料。'),
    btn('talk','留在本机')+strong('online','同意并开启'))
 }
 preferences(){
  const {g,memo}=this,p=memo.profile
  const options=(dict,value)=>Object.entries(dict).map(([id,s])=>'<option value="'+id+'" '+(id===value?'selected':'')+'>'+s+'</option>').join('')
  g.panel('preferences','按你的喜好逛','随行讲解 · 自主选择',
   '<div class="yl-form"><label>和谁出行<select id="yl-group">'+options({'':'随时问我',...audiences},p.profile)+'</select></label>'+
   '<label>步行偏好<select id="yl-mode">'+options({'':'跟随当前行程',...modes},p.mode)+'</select></label></div>'+
   '<h3>更感兴趣</h3><div class="yl-prefs">'+Object.entries(themes).map(([t,v])=>'<label><input type="checkbox" name="interest" value="'+t+'" '+(p.interests?.includes(t)?'checked':'')+'>'+v+'</label>').join('')+'</div>'+
   '<label class="yl-tick"><input id="yl-keep" type="checkbox" '+(memo.keep?'checked':'')+'>在这台设备保留最近四轮对话</label>'+
   note('保存的偏好留在当前浏览器。未勾选时，对话在刷新后清除。清除偏好和对话不会删除行程。'),
   btn('forgetAll','全部忘记')+strong('savePrefs','保存偏好'))
 }
 save(){
  const interests=Array.from(this.g.sheet.querySelectorAll('[name=interest]:checked'),e=>e.value)
  const saved=this.memo.update({profile:$('yl-group').value,mode:$('yl-mode').value,interests},{keep:$('yl-keep').checked,local:!this.online})
  this.talk();this.g.toast(saved?'已保存导览偏好':'仅本次页面有效')
 }
 cancel(){
  this.requestId++;this.controller?.abort();this.waiting=false
 }
 forget(all=false){
  this.cancel();this.items=[]
  if(all){this.memo.forget();this.online=false}
  else{this.memo.turns=[];this.memo.persist()}
  this.talk()
  this.g.toast(all?'本机导览偏好与对话已清除':'本机讲解对话已清除')
 }
 async ask(raw){
  const g=this.g
  if(this.waiting)return
  const text=cleanText(raw,300)
  if(!text)return g.toast('请检查问题，别把密钥或个人信息发给导游。')
  const s=g.state
  const memory=this.memo.context({origin:s.start,remaining:s.stops,visited:s.visited,minutes:minutesLeft(s)})
  memory.profile.mode??=s.mode
  const focus=g.focus||memory.turns.at(-1)?.focus||s.start
  const input={text,focus,memory,local:!this.online}
  const token=++this.requestId,controller=this.controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),29000)
  this.waiting=true;this.talk()
  const view=g.sheet.querySelector('#yl-ask')
  let result
  try{
   const r=await fetch('/api/guide/act',{method:'POST',headers:{'Content-Type':'application/json','x-park-guide':'1'},body:JSON.stringify(input),signal:controller.signal})
   if(r.ok)result=await r.json()
  }catch{}finally{clearTimeout(timer)}
  if(token!==this.requestId)return
  this.waiting=false
  if(!result?.action||!result.reply){
   result={...localAction(input,g.paths,intent(input,g.book)),provider:'设备内导览',offline:true,method:'地点索引'}
  }
  const a=result.action
  if(a.id&&!g.book.has(a.id)||!validMode(a.mode)||!Array.isArray(a.ids)||a.ids.some(id=>!g.book.has(id))){
    this.talk();return g.toast('没有找到可核对的公开地点。')
  }
  const turn={...result,question:text,focus:a.id||focus,stops:a.ids,mode:a.mode}
  this.memo.add(turn);this.items=[...this.items,turn].slice(-4)
  if(!view.isConnected||g.current!=='talk')return
  this.talk()
  if(a.auto)await this.execute(this.items.length-1,true)
 }
 async execute(i,automatic=false){
  const g=this.g,turn=this.items[i],a=turn?.action
  if(!a)return
  if(a.id&&g.paths.unavailable.has(a.id))return g.toast('通行状态已经改变，请重新查询。')
  const id=a.id
  if(a.type==='preview'||a.type==='inside'){
    if(!id)return
    return g.mesh(id,a.type==='inside'&&g.book.get(id)?.indoor?'inside':'preview')
  }
  if(a.type==='craft')return g.lesson(id,a.step)
  if(a.type==='nearby')return g.near(Object.hasOwn(topics,a.topic)?a.topic:'',a.mode)
  if(a.type==='photos')return g.shots(id)
  if(a.type==='plan')return g.plan(turn.question,a)
  if(a.type==='scan')return g.scan()
  if(a.type==='share')return g.trip()
  if(!id)return
  if(a.type==='speak'){g.detail(id);return g.listen(id)}
  if(a.type==='route'){
    g.surfaceMode('map')
    return g.offer({ids:[id],from:g.state.start,mode:a.mode},'导游推荐')
  }
  if(a.type==='locate'){
    g.surfaceMode('map');g.detail(id)
  }
 }
}

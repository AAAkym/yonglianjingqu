import {currentNotice,events,origins,changes,normalizeNotice,summary,provenance} from './notice.mjs'
import {btn,note,row,strong,esc,$} from './ui.js'
const options=items=>Object.entries(items).map(([k,v])=>'<option value="'+esc(k)+'">'+esc(v)+'</option>').join('')
export function card(paths,id,showEmpty=false){
 const n=currentNotice(paths,id)
 if(!n)return showEmpty&&Object.hasOwn(events,id)?note(events[id]+' · 暂无已核实场次，时间请看现场公告。'):''
 return '<div class="yl-bulletin"><b>'+esc(summary(n))+'</b><small>'+esc(provenance(n))+'</small></div>'
}
export function listNotices(g,edit=false){
 return Object.keys(events).map(id=>{
  const html=card(g.paths,id)
  if(!html)return ''
  return html+row(btn('detail:'+id,'查看地点','link')+(edit?btn('withdraw:'+id,'撤下','link'):''))
 }).join('')
}
export function noticeEditor(c){
 const {g,snapshot:s}=c
 if(!s?.editor||g.params.get('manage')!=='1')return
 c.editVersion=s.version
 g.panel('notice','现场活动','手动登记 · 使用北京时间',
  '<form id="yl-event"><label>活动<select id="yl-event-id">'+options(events)+'</select></label>'+
  '<label>变化<select id="yl-event-status">'+options(changes)+'</select></label>'+
  '<label id="yl-at-label">该场开始时间<input id="yl-event-at" required type="datetime-local"></label>'+
  '<label id="yl-ttl-label" hidden>提示有效期<select id="yl-event-ttl">'+options({30:'30 分钟',60:'1 小时',120:'2 小时',240:'4 小时'})+'</select></label>'+
  '<label>核实来源<select id="yl-event-source" required><option value="">请按实际来源选择</option>'+options(origins)+'</select></label></form>'+
  note('录入未来 24 小时内的场次，到开始时间自动撤下。暂停活动不会封闭建筑或道路。每个地点只保留一条当前提示。'),
  btn('roads','返回')+strong('prepareEvent','核对内容'))
 $('yl-event-status').onchange=()=>{
   const paused=$('yl-event-status').value==='pause'
   $('yl-at-label').hidden=paused;$('yl-event-at').disabled=paused
   $('yl-ttl-label').hidden=!paused
 }
 $('yl-event').onsubmit=e=>{e.preventDefault();prepareNotice(c)}
}
export function prepareNotice(c,withdraw){
 const {g,snapshot:s}=c
 if(!s?.editor||g.params.get('manage')!=='1')return
 if(!withdraw&&!$('yl-event').reportValidity())return
 const id=withdraw||$('yl-event-id').value
 const payload=withdraw?null:{status:$('yl-event-status').value,source:$('yl-event-source').value,
   at:Date.parse($('yl-event-at').value+'+08:00'),duration:Number($('yl-event-ttl').value)}
 const n=withdraw?currentNotice(g.paths,id):normalizeNotice(id,payload,Date.now())
 if(!n)return g.toast('请核对来源和时间，仅支持未来 24 小时内的场次。')
 c.pending={kind:'notice',id,notice:payload,version:withdraw?s.version:c.editVersion}
 g.panel('changeRoad',withdraw?'撤下活动提示？':'发布活动提示？','本机与已连接的设备可见',
  '<h3>'+esc(summary(n))+'</h3>'+note(esc(provenance(n)))+note('本操作不会修改场地的通行状态。'),
  btn('roads','取消')+strong('commitRoad',withdraw?'确认撤下':'确认发布'))
}

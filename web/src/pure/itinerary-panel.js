import {icon} from './icons.js'
import {action,chip,esc,fine,group,htmlButton as button,meters,pair} from './content.js'
import {recommend,profiles,interests,gates,modes} from './recommend.mjs'
import {save,publicStop} from '../tour.mjs'

const pick=(obj,value)=>Object.entries(obj).map(([k,n])=>
  '<option value="'+esc(k)+'"'+(k===value?' selected':'')+'>'+esc(n)+'</option>').join('')
const pref='park-recommend-v1'
const opts={profile:'family',interests:['nature','craft'],gate:'GATE_NORTH',mode:'balanced',minutes:120,start:'09:00',people:3,text:'',voice:true}
const control=(label,id,html)=>'<label>'+label+'<select name="'+id+'">'+html+'</select></label>'

export class ItineraryPanel{
 constructor(visitor){
   this.v=visitor
   this.g=visitor.g
   this.p=visitor.p
   try{this.values={...opts,...JSON.parse(localStorage.getItem(pref))}}catch{this.values={...opts}}
 }
 clearPreferences(){
   const {gate,minutes,voice,start}=this.values
   this.values={...opts,gate,minutes,voice,start}
   this.options=[]
   try{localStorage.setItem(pref,JSON.stringify({gate,minutes,voice,start}))}catch{}
 }
 form(pin=false){
   const remembered=this.v.talk.preferences()
   const d={...this.values,...remembered}
   const list=this.v.list
   const choices=Object.entries(interests).map(([id,n])=>
     '<label><input type="checkbox" name="interest" value="'+esc(id)+'"'+(d.interests.includes(id)?' checked':'')+'><span>'+esc(n)+'</span></label>').join('')
   const sel=(name,txt,checked)=>'<label class="choice"><input type="checkbox" name="'+name+'"'+(checked?' checked':'')+'>'+esc(txt)+'</label>'
   const html=(Object.keys(remembered).length?group([chip('memory','已参考导游记忆 · 修改')]):'')+'<form id="travel" class="preferences">'+
     pair(control('和谁同行','profile',pick(profiles,d.profile)),control('游玩时间','minutes',pick({60:'1 小时',90:'1.5 小时',120:'2 小时',180:'3 小时',240:'4 小时',360:'6 小时'},String(d.minutes))))+
     '<h3>想体验什么</h3><div class="interests">'+choices+'</div>'+
     pair(control('从哪儿出发','gate',pick(gates,d.gate)),control('偏好路线','mode',pick(modes,d.mode)))+
     pair('<label>出发时间<input type="time" name="start" value="'+esc(d.start)+'" required></label>',
      '<label>人数<input name="people" type="number" min="1" max="100" value="'+Number(d.people)+'" required></label>')+
     '<label>其他想法<input maxlength="100" name="text" placeholder="比如，想看看小动物，中途歇一歇" value="'+esc(d.text)+'"></label>'+
     (list.length?sel('include','尽量安排已选的 '+list.length+' 个点',pin):'')+
     sel('voice','到站自动讲解',d.voice!==false)+'</form>'+
     group([chip('discover','精选散步路线'),...(this.v.fieldMode?[chip('nearby','附近服务'),chip('photoSpots','拍照机位')]:[chip('yanxue','研学路线'),chip('plan','游玩预算')])])
   this.g.panel('custom','旅行推荐','按你的节奏逛永联',html,action('generate','生成推荐路线'))
   document.getElementById('travel').onsubmit=e=>{e.preventDefault();this.generate()}
 }
 generate(){
   const form=document.getElementById('travel')
   if(!form.reportValidity())return
   const data=new FormData(form)
   const {profile,gate,mode,minutes,people,start,text}=Object.fromEntries(data)
   const d=this.values={profile,gate,mode,minutes:+minutes,people:+people,start,text:text.trim(),interests:data.getAll('interest'),voice:data.has('voice')}
   // Do not copy guide preferences or free text into a second persistent store.
   try{localStorage.setItem(pref,JSON.stringify({gate,minutes:d.minutes,voice:d.voice,start}))}catch{}
   try{
     const itinerary=recommend(this.p,{...d,omit:this.v.talk.preferences()?.omit,pins:data.has('include')?this.v.list:[]})
     if(!itinerary?.stops?.length)throw Error('请多留一点游玩时间，或减少必到点。')
     this.options=[itinerary,itinerary.alternative].filter(r=>r?.stops?.length)
     this.use(0)
   }catch(e){this.g.notice(e.message)}
 }
 use(index){
   this.v.plan({...this.options[index],voice:this.values.voice,option:index})
 }
 saved(){
   const ids=this.v.list,trip=this.v.trip
   const current=trip&&ids.join()===trip.stops.join()
   const rows=ids.map((id,i)=>'<div class="saved-row">'+
     button('spot',esc(this.v.name(id)),id,'row-name')+
     button('earlier',icon('up'),id,'sort','aria-label="上移" '+(i?'':'disabled'))+
     button('later',icon('down'),id,'sort','aria-label="下移" '+(i+1<ids.length?'':'disabled'))+
     button('remove',icon('close'),id,'sort','aria-label="移除"')+'</div>').join('')
   const body=ids.length?rows+fine('最多选八站，可调整顺序。路线保存在本机浏览器。')+
     pair(control('出发点','gate',pick(gates,this.values.gate)),control('路线偏好','mode',pick(modes,this.values.mode)))+
     '<label class="choice"><input type="checkbox" name="saved-voice" '+(this.values.voice?'checked':'')+'>到站自动讲解</label>':
     '<p>从实景中点选喜欢的店铺、工坊或景点，按「加入路线」就能存到这里。</p>'
   this.g.panel('myGuide','我的路线',ids.length+' 站',body+
     group([chip('journey','行程管家'),chip('shareTrip','同行分享'),chip('shops','选商户'),chip('search','选景点'),chip('custom','旅行推荐','include')]),
     ids.length?pair(action('custom','帮我安排', 'include',true), action('useSaved','查看路线'))+
     (current?action('trip','回到当前游程','',true):''):action('discover','看看精选路线'))
 }
 edit(id,act){
   const list=this.v.list,i=list.indexOf(id)
   if(i===-1)return
   const at=i+(act==='earlier'?-1:1)
   if(act==='remove')list.splice(i,1)
   else if(at>=0&&at<list.length)[list[i],list[at]]=[list[at],list[i]]
   save(this.p,list)
   this.v.refresh()
   this.saved()
 }
 openSaved(){
   const read=key=>document.querySelector('#panel [name="'+key+'"]')
   const settings={gate:read('gate').value,mode:read('mode').value,voice:read('saved-voice').checked}
   Object.assign(this.values,settings)
   this.v.plan({...settings,stops:this.v.list.filter(id=>publicStop(this.p,id))})
 }
}

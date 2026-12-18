import {PurePark,INGRESS} from './park.mjs'
import {Visitor} from './visitor.js'
import {drawIcons,icon} from './icons.js'
import {esc,action,chip,fine,pair,group,routeInfo,htmlButton as button} from './content.js'
import {publicStop,nodeOf} from '../tour.mjs'
import {validPoint} from './journey-core.mjs'
const $=id=>document.getElementById(id)
function routeMap(park,r){
  const points=r.nodes.map(k=>park.nodes[k].three)
  if(points.length<2)return ''
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[2])
  const minX=Math.min(...xs),minZ=Math.min(...zs)
  const w=Math.max(...xs)-minX,h=Math.max(...zs)-minZ
  const scale=Math.min(290/Math.max(w,1),134/Math.max(h,1))
  const xy=p=>[(160+(p[0]-minX-w/2)*scale).toFixed(1),(86+(p[2]-minZ-h/2)*scale).toFixed(1)]
  const line=points.map(xy).join(' ')
  const roads=park.data.nav_graph.edges.map(e=>{
    const a=park.nodes[e.from],b=park.nodes[e.to]
    if(!a||!b||a.indoor||b.indoor)return ''
    return 'M'+xy(a.three)+'L'+xy(b.three)
  }).join('')
  const mark=(p,c)=>{const [x,y]=xy(p);return '<circle cx="'+x+'" cy="'+y+'" r="6" fill="'+c+'" stroke="white" stroke-width="2"/>'}
  return '<svg class="leg-map" role="img" aria-label="园内路线示意，蓝点为出发点，橙点为目的地" viewBox="0 0 320 170">'+
    '<g fill="none" stroke-linejoin="round"><path d="'+roads+'" stroke="#c7d7cb" stroke-width="2"/>'+
    '<polyline points="'+line+'" stroke="white" stroke-width="8"/><polyline points="'+line+'" stroke="#13795e" stroke-width="4"/></g>'+
    mark(points[0],'#196bd1')+mark(points.at(-1),'#be601c')+'</svg>'
}
class Companion{
 constructor(park,guest){
   this.guest=guest
   this.fieldMode=true
   this.park=park;this.style='balanced';this.start=INGRESS
   this.world={street:new Map(),focus:id=>{this.selected=id},interrupt(){}}
   this.visitor=new Visitor(this)
   document.addEventListener('click',e=>{
     const target=e.target.closest('button[data-act]')
     if(!target||target.disabled)return
     e.preventDefault()
     const {act,id}=target.dataset
     try{this.act(act,id,target)}catch(error){this.notice(error.message)}
   })
   this.visitor.init()
   if(!this.active)this.visitor.journey.open()
 }
 panel(key,title,kicker,html,footer=''){
   if(this.active==='askPark'&&key!==this.active)this.visitor.talk.stop()
   this.active=key
   const el=$('panel')
   el.dataset.view=key
   el.innerHTML='<header class="split"><div><div class="eyebrow">'+esc(kicker)+'</div><h2>'+esc(title)+'</h2></div>'+
     (key==='journey'?'':button('close',icon('close'),'','close','aria-label="回到行程"'))+
     '</header><div class="scroller">'+html+'</div><footer>'+footer+'</footer>'
   for(const b of $('dock').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.act===key))
 }
 close(){this.active='';this.visitor.journey.open()}
 stopTour(){}
 navbar(){}
 setRoute(route,source){
   this.world.route=route
   this.routing=source
   if(!route)this.visitor.trip=null
 }
 notice(text){
   clearTimeout(this.timer)
   $('snack').hidden=false;$('snack').textContent=text
   this.timer=setTimeout(()=>$('snack').hidden=true,3200)
 }
 navigate(id){
   if(!validPoint(this.park,id))return this.notice('请选择公开点位。')
   const v=this.visitor
   const start=this.start
   const r=this.park.itinerary(start,[id],this.style)
   if(!r||r.stops[0]!==id)return this.notice('无法到达这个地点，请换一条路线。')
   const from=v.journey.origin()
   const info=esc(nodeOf(this.park,from)===start?v.name(from):this.park.name(start))+' → '+esc(v.name(id))
   this.panel('onsiteLeg',v.name(id),'步行指引 · 园区路网估算',
     '<p>'+info+'</p>'+routeMap(this.park,r)+fine('路线示意 · 蓝色起点，橙色终点。请遵循园内标识。')+
     routeInfo(this.park,r)+fine('地面、坡度和林荫均为估算。在下一站扫描点位码后可接续行程。')+
     group([chip('nearby','附近服务',from),chip('scanSpot','更正起点'),...(publicStop(this.park,id)?[chip('askPark','问导游',id)]:[])]),
     pair(action('journey','行程管家','',true),action('scanSpot','到站扫码')))
 }
 act(act,id,target){
   const v=this.visitor
   if(act==='navigate'){this.start=nodeOf(this.park,v.journey.origin());this.navigate(id);return}
   if(['views','guided','listenTrail','capture','comfort','yanxue','workshops','plan','search'].includes(act)){
     if(act==='workshops'){v.shops('手作');return}
     if(act==='views'||act==='capture'){v.explore.action('photoSpots');return}
     if(act==='listenTrail'){v.action('trail',id);return}
     if(act==='comfort'||act==='plan'||act==='yanxue'){v.itinerary.form();return}
     return this.find()
   }
   if(v.action(act,id,target))return
   if(act==='close')return this.close()
   if(act==='find'){this.find();return}
   this.notice('请在实景页面查看此功能。')
 }
 find(){
   this.panel('search','找景点','园内公开点位','<input type="search" id="field-find" placeholder="景点或编号"><div id="field-list"></div>')
   const draw=()=>{const term=$('field-find').value.trim().toLowerCase()
    $('field-list').innerHTML=Object.keys(this.park.pois).filter(id=>publicStop(this.park,id)&&(id+this.park.name(id)).toLowerCase().includes(term))
      .map(id=>button('spot',esc(this.park.name(id)),id,'visit-row')).join('')||fine('没有匹配的景点。')}
   $('field-find').oninput=draw;draw()
 }
}
drawIcons()
Promise.all([
 fetch('/vr/site.json').then(r=>{if(!r.ok)throw Error('连接已到期，请重新扫码');return r.json()}),
 fetch('/api/visit/access').then(r=>r.json()).then(x=>x.guest===true).catch(()=>false)
]).then(([data,guest])=>{
 const app=new Companion(new PurePark(data),guest)
 if(new URLSearchParams(location.search).get('check')==='1')window.pure=app
}).catch(e=>{$('panel').textContent='暂时无法打开现场导览，请检查连接或重新扫码。';console.error(e.message)})

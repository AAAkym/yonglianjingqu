import {action,chip,esc,fine,group,pair} from './content.js'
import {publicStop} from '../tour.mjs'
import {qrPattern} from './field-code.mjs'

export async function sendPoint(v,id){
 if(!v.g.guest||!publicStop(v.p,id)||id!==v.journey.confirmed)return
 try{
   const res=await fetch('/api/visit/point',{method:'POST',headers:{'X-Park-Visit':'1','X-Park-Point':id}})
   if(!res.ok)throw Error()
   v.g.notice('已发送景点编号，请在电脑的手机联动中查看。')
 }catch{v.g.notice('发送失败，请检查同一网络或重新扫码。')}
}

async function watchPoint(v){
 const box=document.getElementById('received-spot')
 if(!box?.isConnected)return
 try{
   const r=await fetch('/api/visit/point',{cache:'no-store',signal:AbortSignal.timeout(4000)})
   if(!r.ok)throw Error()
   const {active,point}=await r.json()
   if(!box.isConnected)return
   if(!active){connect(v);return}
   if(box.dataset.current!==String(point)){
     box.dataset.current=String(point)
     box.innerHTML=publicStop(v.p,point)?
       action('spot','手机分享 · 查看'+esc(v.name(point)),point)+fine('仅打开实景详情，不更改电脑的路线和到访记录。'):
       fine('手机确认景点后可主动发回编号。这里显示两分钟内最近收到的一个景点。')
   }
 }catch{box.dataset.current='';box.textContent='连接暂时中断，正在重试。'}
 if(box.isConnected)setTimeout(()=>{if(box.isConnected)watchPoint(v)},2000)
}

export async function connect(v,op='access'){
 const g=v.g
 if(op==='access')g.panel('connectPhone','手机联动','实景与现场',fine('正在读取本机连接状态…'))
 const address=document.getElementById('access-ip')?.value
 const target=document.querySelector('[data-act="enablePhone"]')
 if(target)target.disabled=true
 try{
   const res=await fetch('/api/visit/'+op,op==='access'?{}:{method:'POST',headers:{'X-Park-Visit':'1','X-Park-Address':address||''}})
   const data=await res.json()
   if(!res.ok)throw Error(data.error)
   if(g.active!=='connectPhone')return
   const help=group([chip('scanSpot','扫码或输入点位码'),chip('spotCode','制作点位码'),chip('shareTrip','分享当前路线')])
   if(data.guest){
     g.panel('connectPhone','现场导览','已连接局域网',fine('可用手机相机扫描本次点位码，也能直接输入短码。')+help)
   }else if(data.publicBase){
     const until=new Date(data.expiresAt).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})
     g.panel('connectPhone','用手机继续游览','同一局域网 · '+until+' 失效',
       '<div class="visit-access">'+qrPattern(data.publicBase).svg+'<b>扫描进入轻量现场页</b></div>'+
       '<div id="received-spot" aria-live="polite"></div>'+
       fine('要接续当前行程，请点「分享当前路线」再扫码。请勿在公开群传播邀请。')+help,
       pair(action('disablePhone','关闭联动','',true),action('shareTrip','分享当前路线')))
     watchPoint(v)
   }else{
     const nets=data.networks||[]
     const select=nets.length?'<label>电脑连接的网络<select id="access-ip">'+nets.map(x=>'<option value="'+esc(x.address)+'">'+esc(x.name)+' · '+esc(x.address)+'</option>').join('')+'</select></label>':
       fine('未检测到可用的局域网地址，请先连接可信 Wi-Fi。')
     const local='<p><a href="/?onsite=1" target="_blank" rel="noopener">在本机预览手机现场页 ↗</a></p>'
     g.panel('connectPhone','连接手机','仅在可信的局域网中开启',
       '<p>手机与电脑连接同一 Wi-Fi，扫码接续路线，到景点再扫点位码听讲解。</p>'+select+
       fine('开启后，持有邀请链接的同网段设备可访问现场页 2 小时。普通 HTTP 连接未加密，请勿用于敏感信息。手机只使用本地导游，不开放在线密钥、运营和发布功能。')+
       fine('测试邀请临时有效，长期使用请部署固定地址并核对点位。')+local+help,
       nets.length?action('enablePhone','开启 2 小时联动'):action('connectPhone','重新检查网络'))
   }
 }catch(e){g.notice(e.message||'无法读取连接，请检查本地服务。')}
 finally{if(target)target.disabled=false}
}

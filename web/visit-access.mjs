import {stories} from './src/tour.mjs'
import {networkInterfaces} from 'node:os'
import {randomBytes} from 'node:crypto'

const ipNum=ip=>ip.split('.').reduce((n,b)=>(n<<8)+Number(b),0)>>>0
const privateIP=ip=>/^(?:10\.|172\.(?:1[6-9]|2\d|3[01])\.|192\.168\.)/.test(ip)
const life=2*60*60*1000
const token=()=>randomBytes(20).toString('base64url')
export function localNetworks(interfaces=networkInterfaces()){
  return Object.entries(interfaces).flatMap(([name,list])=>(list||[]).filter(n=>
    n.family==='IPv4'&&!n.internal&&privateIP(n.address)&&n.netmask&&
    !/vEthernet|virtual|VMware|docker|Tailscale|loopback|WSL|tun\d*$/i.test(name)
  ).map(n=>({name,address:n.address,netmask:n.netmask}))).sort((a,b)=>Number(/wlan|wi-fi/i.test(b.name))-Number(/wlan|wi-fi/i.test(a.name)))
}
function json(res,status,value){
  res.writeHead(status,{'Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8','Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff'})
  res.end(JSON.stringify(value))
}
const denied=res=>{json(res,403,{error:'请通过当前电脑显示的有效二维码连接。'});return false}
export function permitGuest(req,res,url,guest){
  const {address,netmask}=guest
  const peer=req.socket.remoteAddress
  if(guest.expiresAt<=Date.now()||req.headers.host!==address+':'+req.socket.localPort||!peer||
     ((ipNum(peer)^ipNum(address))&ipNum(netmask))!==0)return denied(res)
  const file=decodeURIComponent(url.pathname)
  if(url.searchParams.has('pair')){
    if(req.method!=='GET'||file!=='/'||url.searchParams.get('pair')!==guest.invite)return denied(res)
    url.searchParams.delete('pair')
    res.writeHead(303,{'Location':'/'+url.search,'Set-Cookie':'yl_visit='+guest.ticket+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+Math.floor((guest.expiresAt-Date.now())/1000),
      'Referrer-Policy':'no-referrer','Cache-Control':'no-store'})
    res.end()
    return false
  }
  if(!req.headers.cookie?.split(/;\s*/).includes('yl_visit='+guest.ticket))return denied(res)
  if(file==='/api/visit/access'){
    json(res,200,{publicBase:guest.publicBase,expiresAt:guest.expiresAt,guest:true})
    return false
  }
  // No tracking or visitor identifier. A manual send replaces a single short-lived point.
  if(file==='/api/visit/point'){
    const id=req.headers['x-park-point']
    if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||
       req.headers['x-park-visit']!=='1'||typeof id!=='string'||!(guest.mesh?guest.publicIds?.has(id):Object.hasOwn(stories,id)))return denied(res)
    guest.point={id,until:Date.now()+120000}
    json(res,200,{sent:true})
    return false
  }
  if(guest.mesh){
    if(file==='/api/park/access'&&req.method!=='GET')return denied(res)
    const safe=/^\/(?:map|guide|index\.html|favicon\.ico|app\.js|styles\.css|(?:p|view)\/[\w-]+|data\/park_spatial_contract\.json|vr\/jsQR\.js|draco\/[\w.-]+|guide\/(?:models\/park_[a-z_]+\.glb|[\w.-]+\.(?:webp|css|jpg))|assets\/(?:catalog\.json|(?:textures|lightmaps)\/[\w.-]+\.webp)|api\/(?:guide\/(?:act|status)|park\/(?:access|share(?:\/[\w-]{24})?)))$/
    if(file!=='/'&&!safe.test(file)&&!file.startsWith('/field/'))return denied(res)
    if(url.searchParams.has('studio')||url.searchParams.has('classic')||url.searchParams.has('manage')||url.searchParams.get('quality')==='full')return denied(res)
    return true
  }
  const known=/^\/vr\/(?:onsite\.(?:html|js|css)|site\.json|style\.css|visitor\.css|journey\.css|guide-memory\.css|field-link\.css|explore\.css|jsQR\.js)$/
  if(file!=='/'&&!known.test(file)&&!file.startsWith('/field/')&&file!=='/favicon.ico'&&!['/api/guide/ask','/api/guide/status'].includes(file))return denied(res)
  return true
}

// The desktop has the only on/off control. The invitation lives in memory and
// never contains details of the visitor or the DeepSeek configuration.
export function visitAccess(createGuest,{networks=localNetworks,port=8773}={}){
  let guest=null,server=null,timer,opening=false
  const close=()=>{
    clearTimeout(timer)
    if(guest)guest.expiresAt=0
    server?.close();server?.closeAllConnections()
    server=null;guest=null
  }
  const state=()=>({publicBase:guest?.publicBase||null,expiresAt:guest?.expiresAt||null,guest:false,
    networks:networks().map(({address,name})=>({address,name}))})
  async function handle(req,res,path){
    const host=req.headers.host
    if(!['127.0.0.1','localhost'].some(x=>host===x+':'+req.socket.localPort)||
        req.headers.origin&&req.headers.origin!=='http://'+host||
        !['same-origin','none',undefined].includes(req.headers['sec-fetch-site']))return denied(res)
    if(path==='/api/visit/access'&&req.method==='GET')return json(res,200,state())
    if(path==='/api/visit/point'&&req.method==='GET'){
      if(guest?.point&&guest.point.until<=Date.now())guest.point=null
      return json(res,200,{active:!!guest,point:guest?.point?.id||null})
    }
    if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['x-park-visit']!=='1')return denied(res)
    if(opening)return json(res,409,{error:'正在准备邀请，请稍候。'})
    if(path==='/api/visit/close'){close();return json(res,200,state())}
    if(path!=='/api/visit/open')return denied(res)
    const choice=networks().find(x=>x.address===req.headers['x-park-address'])
    if(!choice)return json(res,400,{error:'没有匹配的本机局域网地址，请检查 Wi-Fi。'})
    if(guest)return json(res,200,state())
    opening=true
    try{
      const info={...choice,invite:token(),ticket:token(),expiresAt:Date.now()+life}
      const remote=createGuest(info)
      await new Promise((ok,fail)=>{
        remote.once('error',fail)
        remote.listen(port,choice.address,ok)
      })
      server=remote
      info.publicBase='http://'+choice.address+':'+server.address().port+'/?pair='+info.invite
      guest=info;timer=setTimeout(close,life);timer.unref()
      return json(res,200,state())
    }catch{return json(res,503,{error:'手机入口启动失败，请确认网络连接和端口可用。'})}
    finally{opening=false}
  }
  return {handle,close}
}

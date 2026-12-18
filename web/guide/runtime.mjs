import {normalizeNotice,events} from '../src/guide/notice.mjs'
import {randomBytes} from 'node:crypto'
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import {dirname} from 'node:path'
import {roadList,syncRoads} from '../src/guide/roads.mjs'
import {validMode,gates} from '../src/guide/core.mjs'

const token=()=>randomBytes(18).toString('base64url')
function respond(res,status,data){
 res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Referrer-Policy':'no-referrer'})
 res.end(JSON.stringify(data))
}
function allowedRequest(req,guest){
 const host=req.headers.host,origin=req.headers.origin
 const hosts=guest?[guest.address]:['localhost','127.0.0.1']
 return hosts.some(ip=>host===ip+':'+req.socket.localPort)&&(!origin||origin==='http://'+host)&&
  ['same-origin','none',undefined].includes(req.headers['sec-fetch-site'])
}
async function payload(req){
 if(req.headers.origin!=='http://'+req.headers.host||req.headers['x-park-guide']!=='1'||!/^application\/json(;|$)/i.test(req.headers['content-type']||''))throw Error('origin')
 const chunks=[];let size=0
 for await(const chunk of req){size+=chunk.length;if(size>6144)throw Error('oversize');chunks.push(chunk)}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}
export function runtime(paths,{file,now=Date.now}={}){
 const shares=new Map(),book=paths.book,roads=roadList(paths)
 const lists={bridges:new Set(Object.keys(paths.bridges)),places:new Set(book.keys()),roads:new Set(roads.keys())}
 let snapshot={version:0,updated:0,bridges:[],roads:[],places:[],notices:[]}
 function valid(x){
   return x&&Number.isSafeInteger(x.version)&&Number.isSafeInteger(x.updated)&&
    Object.entries(lists).every(([k,v])=>Array.isArray(x[k])&&x[k].every(id=>v.has(id)))
 }
 if(file)try{
  const json=JSON.parse(readFileSync(file,'utf8'))
  if(!valid(json))throw Error('通行记录格式无效')
  snapshot=json
 }catch(e){if(e.code!=='ENOENT')throw e}
 syncRoads(paths,snapshot)
 return async function handle(req,res,url,guest){
  const path=url.pathname
  if(!allowedRequest(req,guest))return respond(res,403,{error:'origin'})
  const deny=(status=400,error='invalid')=>respond(res,status,{error})
  const time=now()
  const notices=snapshot.notices.filter(n=>n.until>time)
  if(req.method==='GET'&&path==='/api/park/access')
   return respond(res,200,{...snapshot,notices,editor:!guest})
  for(const [id,value] of shares)if(value.until<=time)shares.delete(id)
  const link=path.match(/^\/api\/park\/share\/([\w-]{24})$/)
  if(link&&req.method==='GET'){
    const x=shares.get(link[1])
    if(!x)return deny(410,'expired')
    return respond(res,200,{...x.route,until:x.until})
  }
  if(req.method!=='POST')return deny(405)
  let v
  try{v=await payload(req)}catch{return deny(403,'request')}
  if(!v||typeof v!=='object')return deny()
  if(path==='/api/park/access'){
   if(guest)return deny(403,'readonly')
   if(v.version!==snapshot.version)return deny(409,'changed')
   const next={...snapshot,notices,version:snapshot.version+1,updated:time}
   if(v.kind==='notice'){
    if(typeof v.id!=='string'||!Object.hasOwn(events,v.id))return deny()
    const item=normalizeNotice(v.id,v.notice,time)
    if(!item&&v.notice!==null)return deny()
    next.notices=notices.filter(n=>n.id!==v.id)
    if(item)next.notices.push(item)
   }else{
    if(!Object.hasOwn(lists,v.kind)||!lists[v.kind].has(v.id)||typeof v.closed!=='boolean')return deny()
    const ids=new Set(snapshot[v.kind])
    if(v.closed)ids.add(v.id);else ids.delete(v.id)
    next[v.kind]=[...ids]
   }
   if(file)try{
    mkdirSync(dirname(file),{recursive:true})
    const temp=file+'.'+process.pid+'.tmp'
    writeFileSync(temp,JSON.stringify(next))
    renameSync(temp,file)
   }catch{return deny(503,'write')}
   snapshot=next;syncRoads(paths,next)
   return respond(res,200,{...snapshot,editor:true})
  }
  if(path==='/api/park/share'){
   const {ids,mode}=v
   const from=v.from||'GATE_NORTH'
   if(!Array.isArray(ids)||ids.length<1||ids.length>24||!ids.every(id=>book.has(id)&&!paths.unavailable.has(id))||
      !book.has(from)||!validMode(mode)||v.exit&&!gates.includes(v.exit))return deny()
   if(!paths.trace(from,[...ids,...(v.exit?[v.exit]:[])],mode))return deny(409,'unreachable')
   if(shares.size>=384)return deny(429,'limit')
   // The allowlist excludes device history, chat memory, names, price and contact data.
   const key=token(),owner=token(),until=Math.min(time+2*60*60*1000,guest?.expiresAt||Infinity)
   const route={ids,mode,from,includesOrigin:!!v.from,exit:v.exit||null}
   shares.set(key,{owner,until,route})
   return respond(res,201,{key,owner,until})
  }
  if(link){
   const prev=shares.get(link[1])
   if(!prev||v.owner!==prev.owner)return deny(403,'owner')
   shares.delete(link[1]);return respond(res,200,{revoked:true})
  }
  return deny(404)
 }
}

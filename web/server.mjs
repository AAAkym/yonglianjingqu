import { createServer } from 'node:http'
import { freemem } from 'node:os'
import { createReadStream, realpathSync, existsSync } from 'node:fs'
import { stat, readdir, realpath, readFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import {agent} from './guide/assistant.mjs'
import {guideHandler} from './tour-agent.mjs'
import {visitAccess,permitGuest} from './visit-access.mjs'
import {runtime} from './guide/runtime.mjs'
import {index,paths,data,book} from './guide/retrieval.mjs'
import { createPureServer } from './pure-server.mjs'

// Share the phone guide and its access controls. No Gaussian assets are part of the mesh site.
// Windows directory junctions may give argv[1] and import.meta.url different paths.
const launched=!!process.argv[1]&&existsSync(process.argv[1])&&realpathSync.native(process.argv[1])===realpathSync.native(fileURLToPath(import.meta.url))
const api=runtime(paths,{file:launched?fileURLToPath(new URL('./.state/passages.json',import.meta.url)):null})
const phoneData=JSON.stringify({
  park_name:data.park_name,version:data.version,coordinate_system:data.coordinate_system,bridges:data.bridges,
  walkin_interiors:data.walkin_interiors,nav_graph:data.nav_graph,benchmark_cameras:[],aerial_cameras:[],
  pois:data.pois.filter(p=>p.is_public).map(({price_note,price_max,price_min,included_in_ticket,note,...publicFields})=>publicFields)
})
const companionFile = /^\/vr\/(?:onsite\.(?:html|js|css)|site\.json|style\.css|visitor\.css|journey\.css|field-link\.css|guide-memory\.css|explore\.css|jsQR\.js|yanxue-sync|yanxue_routes\.json)$/
const root = fileURLToPath(new URL('./public/', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.glb': 'model/gltf-binary',
  '.webp': 'image/webp',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.hdr': 'image/vnd.radiance',
}
export function createMeshServer({guest=null,visitOptions={port:8791}}={}){
 const companion=createPureServer()
 const guide=guideHandler({guestOnly:!!guest,agent})
 const access=guest?null:visitAccess(info=>{
   info.mesh=true;info.publicIds=new Set(book.keys())
   return createMeshServer({guest:info})
 },visitOptions)
 const instance=createServer(async (req, res) => {
  try {
    const input = new URL(req.url, 'http://localhost')
    let url = decodeURIComponent(input.pathname)
    if(guest&&!permitGuest(req,res,input,guest))return
    if(url.startsWith('/api/park/'))return await api(req,res,input,guest)
    if(url.startsWith('/api/guide/'))return await guide(req,res,url)
    if(url.startsWith('/api/visit/')&&access)return await access.handle(req,res,url)
    if(guest&&url==='/data/park_spatial_contract.json'){
      res.writeHead(200,{'Content-Type':types['.json'],'Cache-Control':'private, no-store','X-Park-Texture-Budget':'compact','X-Park-Guest':'1'})
      return res.end(req.method==='HEAD'?'':phoneData)
    }
    if(/^\/(?:p|view)\/[\w-]+\/?$/.test(url))url='/'
    if(url==='/guide' || url==='/map')url='/'
    if ((url === '/' && input.searchParams.get('onsite') === '1' && input.searchParams.get('classic')==='1') ||
        url.startsWith('/api/') || url.startsWith('/field/') || companionFile.test(url)) {
      companion.emit('request', req, res)
      return
    }
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
    if (url === '/favicon.ico') return res.writeHead(204).end()
    if (!['/', '/index.html', '/app.js', '/styles.css'].includes(url) &&
        !/^\/guide\/models\/park_[a-z_]+\.glb$/.test(url) &&
        !/^\/guide\/[A-Za-z0-9_.-]+\.(?:css|webp|js|json|jpg)$/.test(url) &&
        !/^\/(?:assets\/(?:models|textures|probes|lightmaps)\/|data\/|draco\/|assets\/catalog\.json$)/.test(url))
      return res.writeHead(404).end()
    if (url.includes('..') || url.includes('\\')) return res.writeHead(404).end()
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Yonglian-Scene', 'mesh')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (url === '/data/park_spatial_contract.json' && freemem() < 5 * 1024 ** 3)
      res.setHeader('X-Park-Texture-Budget', 'compact')
    if (url === '/assets/catalog.json') {
      res.setHeader('Content-Type', types['.json'])
      return res.end(
        JSON.stringify({
          models: (await readdir(root + 'assets/models').catch(() => [])).sort(),
          textures: (await readdir(root + 'assets/textures')).sort(),
          probes: (await readdir(root + 'assets/probes').catch(() => [])).sort(),
          lightmaps: (await readdir(root + 'assets/lightmaps').catch(() => [])).sort(),
        }),
      )
    }
    const path = await realpath(resolve(root, '.' + (url === '/' ? '/index.html' : url)))
    if (!path.startsWith(resolve(root) + sep)) throw Error()
    const file = await stat(path)
    if (!file.isFile()) throw Error()
    res.writeHead(200, {
      'Content-Type': types[extname(path)] || 'application/octet-stream',
      'Content-Length': file.size,
    })
    if (req.method === 'HEAD') return res.end()
    createReadStream(path)
      .on('error', () => res.destroy())
      .pipe(res)
  } catch {
    res.writeHead(404).end()
  }
})
 instance.on('close',()=>{access?.close();if(!guest)index.close();companion.emit('close')})
 return instance
}
export const server=createMeshServer()
if (launched) {
  const args = process.argv.slice(2)
  const port = Number(
    (args.includes('--port') ? args[args.indexOf('--port') + 1] : args.find(a=>/^\d+$/.test(a))) ??
      process.env.PORT ?? 8790
  )
  const host='127.0.0.1'
  const started=await new Promise((ok,fail)=>{
    server.once('error',e=>e.code==='EADDRINUSE'?ok(false):fail(e))
    server.listen(port,host,()=>ok(true))
  })
  const url='http://'+host+':'+(started?server.address().port:port)+'/'
  if(!started){
    const get=path=>fetch(url+path,{signal:AbortSignal.timeout(5000),redirect:'error'})
    const r=await get('app.js')
    const same=r.ok&&r.headers.get('x-yonglian-scene')==='mesh'&&
      Buffer.from(await r.arrayBuffer()).equals(await readFile(root+'app.js'))
    if(!same||!(await get('api/park/access')).ok)throw Error('端口 '+port+' 已被其他服务占用，请指定可用端口。')
  }
  console.log(started?'永联智导已启动　'+url:'正在复用永联智导　'+url)
  if(args.includes('--open')){
    const cmd=process.platform==='win32'?'explorer.exe':process.platform==='darwin'?'open':'xdg-open'
    spawn(cmd,[url],{stdio:'ignore',windowsHide:true}).on('error',()=>console.log('请打开 '+url)).unref()
  }
}

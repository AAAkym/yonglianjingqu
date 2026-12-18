// Loopback host for the VR distribution, public narration and the guide API.
// A separate data root is available to the QA harness.
import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { realpath, stat } from 'node:fs/promises'
import { dirname, extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { createGzip, constants as zlibConstants } from 'node:zlib'
import { visitAccess, permitGuest } from './visit-access.mjs'
import { guideHandler } from './tour-agent.mjs'
import { handleYanxueSync } from './scripts/yanxue-sync.mjs'

const here=dirname(fileURLToPath(import.meta.url))
const root=resolve(here,'public')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8',
  '.glb':'model/gltf-binary','.bvh':'application/octet-stream','.wasm':'application/wasm','.hdr':'image/vnd.radiance',
  '.mp3':'audio/mpeg','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'}
const compressible=new Set(['.html','.js','.json','.css','.svg'])
function fieldResource(path) {
  return path==='/field/stories.json' || /^\/field\/audio\/[A-Z0-9_]+\.mp3$/.test(path)
    || /^\/field\/source\/[a-z]+\.jpg$/.test(path)
}
function byteRange(value,size) {
  const match=/^bytes=(\d*)-(\d*)$/.exec(value)
  if(!match||!(match[1]||match[2]))return null
  const start=match[1]?Number(match[1]):Math.max(size-Number(match[2]),0)
  const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1
  return start<=end&&start>=0?{start,end}:null
}
export function createPureServer({dataDir,guide,guest,visitOptions}={}) {
  const agent=guideHandler(guest?{guestOnly:true}:guide)
  const access=guest?null:visitAccess(info=>createPureServer({guest:info}),visitOptions)
  const server=createServer(async (req,res)=>{
    try {
      const url=new URL(req.url,'http://127.0.0.1')
      const file=decodeURIComponent(url.pathname)
      if(guest&&!permitGuest(req,res,url,guest))return
      if(access&&file.startsWith('/api/visit/'))return await access.handle(req,res,file)
      if(file.startsWith('/api/guide/'))return await agent(req,res,file)
      if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end()
      if(file==='/vr/yanxue-sync')return await handleYanxueSync(url,res)
      if(file==='/favicon.ico')return res.writeHead(204).end()
      let target=file==='/'?(guest||url.searchParams.get('onsite')==='1'?'/vr/onsite.html':'/pure.html'):file
      if(target!=='/pure.html'&&!fieldResource(target)&&!/^\/(vr|draco)\//.test(target))throw Error('private')
      if(target.includes('..')||target.includes('\\'))throw Error('invalid path')
      const testData=dataDir&&/^\/vr\/(?:tiles\/|(?:stream|cameras|surface|site)\.json$|park_gs_collider\.(?:glb|bvh)$|(?:bridges|park)\.dem\.gz$)/.test(target)
      const dir=testData?resolve(dataDir):root
      const path=await realpath(resolve(dir,'.'+(testData?target.slice(3):target)))
      if(!path.startsWith((await realpath(dir))+sep))throw Error('outside distribution')
      const info=await stat(path)
      if(!info.isFile())throw Error('not file')
      const ext=extname(path)
      const hasBvh=target==='/vr/site.json'&&await stat(resolve(dirname(path),'park_gs_collider.bvh')).then(s=>s.isFile(),()=>false)
      const cacheControl=target.includes('/tiles/')&&url.searchParams.has('v')?'private, max-age=604800, immutable':'no-cache'
      const etag=`W/"${info.size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}${hasBvh?'-b':''}"`
      if(req.headers['if-none-match']===etag){
        const h={'ETag':etag,'Cache-Control':cacheControl,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
        if(hasBvh)h['X-Collider-BVH']='1'
        return res.writeHead(304,h).end()
      }
      const useGzip=req.method==='GET'&&info.size>1024&&compressible.has(ext)&&/\bgzip\b/i.test(req.headers['accept-encoding']||'')
      const headers={'Content-Type':types[ext]||'application/octet-stream','ETag':etag,
        'Cache-Control':cacheControl,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
      if(hasBvh)headers['X-Collider-BVH']='1'
      let range
      if(ext==='.mp3') {
        headers['Accept-Ranges']='bytes'
        if(req.method==='GET'&&req.headers.range) {
          range=byteRange(req.headers.range,info.size)
          if(!range)return res.writeHead(416,{'Content-Range':'bytes */'+info.size}).end()
          headers['Content-Range']=`bytes ${range.start}-${range.end}/${info.size}`
        }
      }
      if(useGzip){headers['Content-Encoding']='gzip';headers['Vary']='Accept-Encoding'}
      else headers['Content-Length']=range?range.end-range.start+1:info.size
      res.writeHead(range?206:200,headers)
      if(req.method==='HEAD')return res.end()
      const stream=createReadStream(path,{highWaterMark:262144,...range})
      res.on('close',()=>stream.destroy())
      if(useGzip){
        const gz=createGzip({level:zlibConstants.Z_BEST_SPEED})
        stream.on('error',()=>res.destroy()).pipe(gz).on('error',()=>res.destroy()).pipe(res)
      }else stream.on('error',()=>res.destroy()).pipe(res)
    }catch{res.writeHead(404).end()}
  })
  if(access)server.on('close',access.close)
  return server
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2)
  const port=Number(process.env.PORT??(args.includes('--port')?args[args.indexOf('--port')+1]:8782))
  const server=createPureServer()
  server.on('error',err=>{
    if(err.code==='EADDRINUSE'&&!args.includes('--port')&&!process.env.PORT)return server.listen(0,'127.0.0.1')
    console.error(err.message);process.exitCode=1
  })
  server.on('listening',()=>{
    const url='http://127.0.0.1:'+server.address().port+'/'
    console.log('永联农耕园 · 实景导览  '+url)
    if(args.includes('--open'))spawn(process.platform==='win32'?'explorer.exe':process.platform==='darwin'?'open':'xdg-open',
      [url],{stdio:'ignore'}).on('error',()=>console.log(url))
  })
  server.listen(port,'127.0.0.1')
}

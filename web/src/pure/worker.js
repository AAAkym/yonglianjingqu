import {Radix,ticket,boxDistance,corridorDistance,centres,centresInto} from './sort.mjs'
import {WasmRadix} from './wasm-sort.mjs'
import kernel from './radix.wasm'

let base, spec, radix, camera, busy=0, dirty=false, scheduled=false, overview=false, sortedOnce=false
let revision=0, received=0, corridor=null
const failures=new Map()
function cache(data,offset) {
  if(radix.uploadRaw)return radix.uploadRaw(data,offset,centresInto)
  const chunk={offset,points:centres(data)}
  return radix.upload?radix.upload(chunk):chunk
}
async function read(name,count) {
  const url=base+'tiles/'+name+'.gsz?v='+spec.sha256.slice(0,14)
  const r=await fetch(url)
  if(!r.ok)throw Error(name+' HTTP '+r.status)
  const stream=r.body.pipeThrough(new DecompressionStream('gzip'))
  const b=await new Response(stream).arrayBuffer()
  if(b.byteLength!==count*spec.bytes) throw Error('invalid Gaussian stream '+name)
  received+=count
  return new Uint32Array(b)
}

function transfer(data,offset) {
  postMessage({type:'records',data,offset,received},[data.buffer])
}

async function request(tile,lod) {
  const key=tile.id+'.'+lod
  busy++
  tile.fetching=true
  try {
    const data=await read(key,tile.count[lod])
    tile.cache[lod]=cache(data,tile.offset[lod])
    transfer(data,tile.offset[lod])
    dirty=true
  }catch(error){
    failures.set(key,(failures.get(key)??0)+1)
    if(failures.get(key)>=3)postMessage({type:'error',message:error.message})
  }finally{
    busy--
    tile.fetching=false
    pump()
  }
}

function emitSort(){
  dirty=false
  const chunks=[], levels=[0,0,0]
  let complete=true
  for(const t of spec.tiles){
    if(t.demand<0)continue
    let lod=t.demand
    if(lod===1 && !t.cache[1] && t.cache[2])lod=2
    while(!t.cache[lod])lod--
    if(lod<t.demand)complete=false
    chunks.push(t.cache[lod])
    levels[lod]+=t.count[lod]
  }
  const start=performance.now(),ids=radix.sort(chunks,camera)
  sortedOnce=true
  postMessage({type:'sorted',ids,levels,complete,revision,ms:performance.now()-start,
    backend:radix.upload?'wasm16':'js16'},[ids.buffer])
}

function pump() {
  if(!camera || !overview)return
  const view=corridor?.length?{...camera,corridor}:camera
  const queue=[], prefetch=[]
  let ready=true
  for(const tile of spec.tiles){
    const level=Math.min(tile.maxLod??2,ticket(tile,view))
    tile.demand=level
    if(level>0&&!tile.cache[level]&&!tile.cache[2]){
      ready=false
      if(!tile.fetching&&(failures.get(tile.id+'.'+level)??0)<3)
        queue.push({tile,level,distance:boxDistance(tile.box,camera)})
    }else if(tile.maxLod!==1&&corridor?.length&&camera.quality!=='overview'&&level<2&&!tile.cache[2]&&!tile.fetching){
      const d=boxDistance(tile.box,camera)
      if(d<155&&corridorDistance(tile.box,corridor)<=24&&(failures.get(tile.id+'.2')??0)<3)
        prefetch.push({tile,level:2,distance:d})
    }
  }
  if(!sortedOnce&&dirty)emitSort()
  queue.sort((a,b)=>a.distance-b.distance)
  let slots=Math.max(0,6-busy)
  for(const item of queue.slice(0,slots)){request(item.tile,item.level);slots--}
  if(slots>0&&prefetch.length){
    prefetch.sort((a,b)=>a.distance-b.distance)
    for(const item of prefetch.slice(0,Math.min(slots,3)))request(item.tile,item.level)
  }
  if(!dirty||scheduled)return
  scheduled=true
  // Coalesce arrivals. Keep sorting independent of the render loop and fetches.
  setTimeout(()=>{
    scheduled=false
    if(!dirty)return
    emitSort()
    pump()
  }, ready?0:18)
}

self.onmessage=async ({data})=>{
  try {
    if(data.type==='init'){
      spec=data.spec;base=data.base
      try{radix=new WasmRadix(spec,kernel)}catch{radix=new Radix(spec.gaussians)}
      const bytes=await read('overview',spec.count[0])
      for(const tile of spec.tiles){
        const a=tile.offset[0]*12
        tile.cache=[cache(bytes.subarray(a,a+tile.count[0]*12),tile.offset[0])]
      }
      transfer(bytes,0)
      overview=true
    }else if(data.type==='pose'){
      camera=data.camera
      revision=data.revision
    }else if(data.type==='corridor'){
      corridor=data.points?.length?new Float32Array(data.points):null
    }
    dirty=true
    pump()
  }catch(ex){postMessage({type:'error',message:String(ex)})}
}

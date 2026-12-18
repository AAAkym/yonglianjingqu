import {Radix,ticket,boxDistance,corridorDistance,centres,centresInto} from './sort.mjs'
import {WasmRadix} from './wasm-sort.mjs'
import {DetailWindow} from './detail.mjs'
import kernel from './radix.wasm'

let base, spec, radix, camera, busy=0, dirty=false, scheduled=false, overview=false, sortedOnce=false
let pages,selectedCamera
let revision=0, received=0, corridor=null
const failures=new Map()
function cache(data,offset) {
  if(radix.uploadRaw)return radix.uploadRaw(data,offset,centresInto)
  const chunk={offset,points:centres(data)}
  return radix.upload?radix.upload(chunk):chunk
}
async function streamFor(name) {
  const url=base+'tiles/'+name+'.gsz?v='+spec.sha256.slice(0,14)
  const r=await fetch(url)
  if(!r.ok)throw Error(name+' HTTP '+r.status)
  return r.body.pipeThrough(new DecompressionStream('gzip'))
}
async function read(name,count) {
  const b=await new Response(await streamFor(name)).arrayBuffer()
  if(b.byteLength!==count*spec.bytes) throw Error('invalid Gaussian stream '+name)
  received+=count
  return new Uint32Array(b)
}

// Decode groups of complete overview tiles directly into transferable blocks.
// Avoid collecting the entire decompressed overview twice on low-memory devices.
async function loadOverview(){
  const stream=await streamFor('overview'),reader=stream.getReader()
  let part,src=0,next=0
  while(next<spec.tiles.length){
    const first=next,baseIndex=spec.tiles[first].offset[0]
    let count=0
    do{
      const tile=spec.tiles[next++]
      if(tile.offset[0]!==baseIndex+count)throw Error('invalid overview tile offset')
      count+=tile.count[0]
    }while(count<32768&&next<spec.tiles.length)
    const bytes=new Uint8Array(count*spec.bytes)
    for(let dst=0;dst<bytes.length;){
      if(!part||src===part.length){
        const frame=await reader.read()
        if(frame.done)throw Error('overview stream truncated')
        part=frame.value
        src=0
      }
      const n=Math.min(bytes.length-dst,part.length-src)
      bytes.set(part.subarray(src,src+n),dst)
      src+=n;dst+=n
    }
    const data=new Uint32Array(bytes.buffer)
    for(let i=first;i<next;i++){
      const t=spec.tiles[i],a=(t.offset[0]-baseIndex)*12
      t.cache=[cache(data.subarray(a,a+t.count[0]*12),t.offset[0])]
    }
    received+=count
    transfer(data,baseIndex)
  }
  if(received!==spec.count[0]||src!==part?.length||!(await reader.read()).done)
    throw Error('invalid Gaussian overview size')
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
    const offset=pages?pages.take(tile):tile.offset[lod]
    if(offset===null)return
    tile.cache[lod]=cache(data,offset)
    transfer(data,offset)
    dirty=true
  }catch(error){
    failures.set(key,(failures.get(key)??0)+1)
    if(failures.get(key)>=3){
      if(pages){tile.noDetail=true;dirty=true}
      else postMessage({type:'error',message:error.message})
    }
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
  if(pages&&camera!==selectedCamera){pages.select(camera);selectedCamera=camera}
  const queue=[], prefetch=[]
  let ready=true
  for(const tile of spec.tiles){
    const level=pages?(tile.noDetail?Math.min(0,tile.demand):tile.demand):Math.min(tile.maxLod??2,ticket(tile,view))
    tile.demand=level
    if(level>0&&!tile.cache[level]&&!tile.cache[2]){
      ready=false
      if(!tile.fetching&&(failures.get(tile.id+'.'+level)??0)<3)
        queue.push({tile,level,distance:pages?tile.priority:boxDistance(tile.box,camera)})
    }else if(!pages&&tile.maxLod!==1&&corridor?.length&&camera.quality!=='overview'&&level<2&&!tile.cache[2]&&!tile.fetching){
      const d=boxDistance(tile.box,camera)
      if(d<155&&corridorDistance(tile.box,corridor)<=24&&(failures.get(tile.id+'.2')??0)<3)
        prefetch.push({tile,level:2,distance:d})
    }
  }
  if(!sortedOnce&&dirty)emitSort()
  queue.sort((a,b)=>a.distance-b.distance)
  let slots=Math.max(0,(pages?3:6)-busy)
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
      if(spec.pages)pages=new DetailWindow(spec)
      try{radix=new WasmRadix(spec,kernel)}catch{radix=new Radix(spec.gaussians)}
      await loadOverview()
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

import {MeshBVH,CENTER} from 'three-mesh-bvh'
import {colliderData,makeGeometry,decodeBvhSidecar} from './volume.mjs'

const DB_NAME='yl-pure-bvh-v1'
const STORE='bvh'

function openDb(){
  if(typeof indexedDB==='undefined')return Promise.resolve(null)
  return new Promise(resolve=>{
    try{
      const req=indexedDB.open(DB_NAME,1)
      req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)}
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>resolve(null)
    }catch{resolve(null)}
  })
}

async function readCache(hash){
  const db=await openDb()
  if(!db)return null
  return new Promise(resolve=>{
    try{
      const tx=db.transaction(STORE,'readonly')
      const req=tx.objectStore(STORE).get(hash)
      req.onsuccess=()=>{db.close();resolve(req.result||null)}
      req.onerror=()=>{db.close();resolve(null)}
    }catch{db.close();resolve(null)}
  })
}

async function writeCache(hash,bvh){
  const db=await openDb()
  if(!db)return
  await new Promise(resolve=>{
    try{
      const tx=db.transaction(STORE,'readwrite')
      tx.objectStore(STORE).put({version:bvh.version,roots:bvh.roots,index:null,indirectBuffer:bvh.indirectBuffer},hash)
      tx.oncomplete=()=>{db.close();resolve()}
      tx.onerror=()=>{db.close();resolve()}
    }catch{db.close();resolve()}
  })
}

self.onmessage=async({data})=>{
  try {
    const glbPromise=fetch(data.url).then(r=>{
      if(!r.ok)throw Error('缺少实景物理碰撞壳')
      return r.arrayBuffer()
    })
    const sidecarPromise=data.bvhUrl
      ? fetch(data.bvhUrl).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
      : Promise.resolve(null)
    const cachePromise=data.bvhUrl?Promise.resolve(null):readCache(data.hash)
    const [bytes,sidecarBuf,cachedBvh]=await Promise.all([glbPromise,sidecarPromise,cachePromise])
    const digest=await crypto.subtle.digest('SHA-256',bytes)
    if(Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')!==data.hash)
      throw Error('碰撞壳与路径标定记录不匹配')
    const {position,index}=colliderData(bytes)
    const triCount=index.length/3
    let bvh=decodeBvhSidecar(sidecarBuf,data.hash,triCount)
    if(!bvh&&cachedBvh?.version===1&&cachedBvh.roots?.length&&cachedBvh.indirectBuffer?.length===triCount){
      bvh=cachedBvh
    }
    if(!bvh){
      const volume=makeGeometry({position,index})
      const tree=new MeshBVH(volume,{strategy:CENTER,targetLeafSize:24,indirect:true})
      bvh=MeshBVH.serialize(tree,{cloneBuffers:false})
      bvh.index=null
      // Persist for warm reloads when no sidecar is present before worker termination
      if(!data.bvhUrl)await writeCache(data.hash,{version:bvh.version,roots:bvh.roots,indirectBuffer:bvh.indirectBuffer})
    }
    const transfer=[...new Set([position.buffer,index.buffer,...bvh.roots,...(bvh.indirectBuffer?[bvh.indirectBuffer.buffer]:[])])]
    postMessage({position,index,bvh},transfer)
  }catch(e){postMessage({error:e.message})}
}

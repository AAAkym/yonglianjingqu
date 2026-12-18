// Use the actual shipped worker and local park bundle, without creating a second GPU context.
import {Worker} from 'node:worker_threads'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera} from 'three'
import assert from 'node:assert/strict'
import {cameraData,setCapture} from '../src/pure/field.js'
import {detailAtlas,detailBudget} from '../src/pure/detail.mjs'

const vr=new URL('../public/vr/',import.meta.url)
const json=name=>JSON.parse(readFileSync(new URL(name+'.json',vr)))
const views=json('cameras'),catalog=json('stream')
const cpu=process.argv.includes('--software')
const spec=detailAtlas(catalog,detailBudget('lite',960,cpu?'SwiftShader':'hardware'))
const capture=i=>cameraData(setCapture(new PerspectiveCamera(),views[i],960/610),610,'lite')
const worker=new Worker(`
 const {parentPort,workerData}=require('node:worker_threads')
 const {createReadStream}=require('node:fs')
 const {Readable}=require('node:stream')
 globalThis.self=globalThis
 globalThis.postMessage=(msg,transfers)=>parentPort.postMessage(msg,transfers)
 globalThis.fetch=async target=>{
   const url=new URL(target)
   if(url.protocol!=='file:'||!url.href.startsWith(workerData+'tiles/'))throw Error('Only park tiles are allowed')
   return new Response(Readable.toWeb(createReadStream(url)))
 }
 import(workerData+'sort-worker.js').then(()=>parentPort.on('message',data=>self.onmessage({data})))
`,{eval:true,workerData:vr.href})
let revision=0,uploads=0
const uploaded=new Map()
const timeout=setTimeout(()=>{worker.terminate();throw Error('worker timeout')},30000)
try{
  worker.postMessage({type:'init',base:vr.href,spec})
  for(const camera of [1325,1500,143,1325]){
    const info=await new Promise((done,fail)=>{
      const onMessage=msg=>{
        if(msg.type==='error')return fail(new Error(msg.message))
        if(msg.type==='records'){
          const count=msg.data.length/12
          if(msg.offset>=spec.count[0])uploads++
          if(msg.offset+count>spec.total)return fail(new Error('GPU page out of range'))
          uploaded.set(msg.offset,count)
        }
        if(msg.type==='sorted'&&msg.revision===revision&&msg.complete){
          worker.off('message',onMessage)
          done(msg)
        }
      }
      worker.on('message',onMessage)
      worker.postMessage({type:'pose',revision:++revision,camera:capture(camera)})
    })
    assert.ok(info.levels[2]>0)
    assert.ok(info.ids.length<=spec.gaussians)
    const cap=spec.count[0]
    let fine=0,coarse=0
    for(const id of info.ids){
      if(id<cap){coarse++;continue}
      const offset=cap+Math.floor((id-cap)/spec.stride)*spec.stride
      if(id>=offset+(uploaded.get(offset)||0))throw Error('sort refers to an empty page')
      fine++
    }
    assert.ok(fine>0)
    console.log({camera,coarse,fine,draw:info.ids.length,uploads,capacity:spec.total})
  }
  assert.ok(uploads>spec.pages)
}finally{
  clearTimeout(timeout)
  await worker.terminate()
}

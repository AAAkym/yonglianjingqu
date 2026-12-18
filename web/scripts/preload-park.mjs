// Sequential local reads fill the OS file cache without keeping a second copy of
// the park in the Node heap. The browser separately decodes the current camera.
import {createReadStream} from 'node:fs'
import {readFile,readdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve,relative} from 'node:path'
import {boxDistance} from '../src/pure/sort.mjs'
const base=new URL('../public/',import.meta.url)
export async function warmPark(all=false){
  const begin=performance.now()
  const json=async path=>JSON.parse(await readFile(new URL(path,base),'utf8'))
  const spec=await json('vr/stream.json'),camera=(await json('vr/cameras.json'))[1325]
  const files=['vr/onsite.html','vr/onsite.js','vr/onsite.css','vr/journey.css','vr/field-link.css',
    'vr/explore.css','vr/guide-memory.css','vr/jsQR.js','pure.html','vr/guide.js','vr/sort-worker.js','vr/volume-worker.js','vr/site.json',
    'vr/tiles/overview.gsz','vr/park_gs_collider.bvh','vr/park_gs_collider.glb','vr/park.dem.gz','vr/bridges.dem.gz',
    'field/source/island.jpg','field/source/canal.jpg','field/source/lake.jpg','field/audio/F03.mp3','field/audio/A04.mp3']
  const pos=camera.center
  for(const t of spec.tiles){
    if(all||boxDistance(t.box,{pos})<=105)files.push('vr/tiles/'+t.id+'.2.gsz')
    if(all)files.push('vr/tiles/'+t.id+'.1.gsz')
  }
  if(all){
    files.push('vr/rooms/workshops.glb','vr/visitor.css','vr/style.css','vr/yanxue_routes.json','field/stories.json')
    for(const id of Object.keys(await json('field/stories.json')))files.push('field/audio/'+id+'.mp3')
  }
  if(all){
    for(const dir of ['vr','field/source','draco']){
      for(const f of await readdir(new URL(dir+'/',base),{recursive:true,withFileTypes:true})){
        if(f.isFile())files.push(relative(fileURLToPath(base),resolve(f.parentPath,f.name)).replaceAll('\\','/'))
      }
    }
  }
  const unique=new Set(files)
  let bytes=0
  for(const name of unique){
    for await(const chunk of createReadStream(new URL(name,base),{highWaterMark:262144}))bytes+=chunk.length
  }
  return {files:unique.size,bytes,elapsedMs:Math.round(performance.now()-begin)}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
  console.log(await warmPark(process.argv.includes('--all')))

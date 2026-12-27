import { build } from 'esbuild'
import { mkdir, copyFile, readFile, writeFile, rename } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { MeshBVH, CENTER } from 'three-mesh-bvh'
import { colliderData, makeGeometry, encodeBvhSidecar, decodeBvhSidecar } from '../src/pure/volume.mjs'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
await mkdir('public/vr',{recursive:true})
await mkdir('public/draco',{recursive:true})
for(const file of ['draco_decoder.wasm','draco_wasm_wrapper.js','draco_decoder.js'])
  await copyFile('node_modules/three/examples/jsm/libs/draco/'+file,'public/draco/'+file)
await copyFile('public/data/yanxue_routes.json','public/vr/yanxue_routes.json').catch(()=>{})
const entryPoints={'sort-worker':'src/pure/worker.js','volume-worker':'src/pure/volume-worker.js'}
if(!process.argv.includes('--field-only')){
  entryPoints.guide='src/pure/app.js'
  entryPoints.onsite='src/pure/onsite.js'
}
await build({absWorkingDir:process.cwd(),entryPoints,bundle:true,minify:true,format:'esm',target:'es2022',outdir:'public/vr',legalComments:'eof',loader:{'.wasm':'binary'}})

// Pre-bake SHA-256-bound indirect MeshBVH sidecar so cold starts skip the ~3.5s
// in-browser BVH build while retaining strict cryptographic verification.
const glbPath='public/vr/park_gs_collider.glb'
const bvhPath='public/vr/park_gs_collider.bvh'
if(existsSync(glbPath)&&process.env.SKIP_BVH_BAKE!=='1'){
  const glbBuf=await readFile(glbPath)
  const hash=createHash('sha256').update(glbBuf).digest('hex')
  const ab=glbBuf.buffer.slice(glbBuf.byteOffset,glbBuf.byteOffset+glbBuf.byteLength)
  const {position,index}=colliderData(ab)
  let upToDate=false
  if(existsSync(bvhPath)){
    const existing=await readFile(bvhPath)
    const eab=existing.buffer.slice(existing.byteOffset,existing.byteOffset+existing.byteLength)
    upToDate=Boolean(decodeBvhSidecar(eab,hash,index.length/3))
  }
  if(!upToDate){
    const t0=performance.now()
    const tree=new MeshBVH(makeGeometry({position,index}),{strategy:CENTER,targetLeafSize:24,indirect:true})
    const ser=MeshBVH.serialize(tree,{cloneBuffers:false})
    const out=encodeBvhSidecar(ser,hash)
    const tmp=bvhPath+'.tmp'
    await writeFile(tmp,out)
    await rename(tmp,bvhPath)
    console.log(`[build-pure] Baked ${bvhPath} (${(out.byteLength/1048576).toFixed(1)} MB) in ${Math.round(performance.now()-t0)} ms`)
  }
}

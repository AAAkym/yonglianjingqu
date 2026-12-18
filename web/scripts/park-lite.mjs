// Offline derivative of our five Blender exports. Original meshes remain available
// for the studio. Keep pedestrian surfaces and transforms byte-for-byte intact.
import fs from 'node:fs/promises'
import path from 'node:path'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {simplifyPrimitive, draco, prune} from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'
import {MeshoptSimplifier} from 'meshoptimizer'

const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
 'draco3d.decoder':await draco3d.createDecoderModule(),
 'draco3d.encoder':await draco3d.createEncoderModule(),
})
await MeshoptSimplifier.ready
const dst='public/guide/models',src='public/assets/models'
await fs.mkdir(dst,{recursive:true})
const manifest=[]
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const thumbnails=new Map()
const remap=list=>{
 const indices=new Map(),out=[]
 return {out,pick(i){if(i===undefined)return
  if(!indices.has(i)){indices.set(i,out.length);out.push(list[i])}
  return indices.get(i)}}
}
function strip(json){
 const meshes=remap(json.meshes),acc=remap(json.accessors),views=remap(json.bufferViews)
 for(const n of json.nodes){
  const name=n.name||''
  if(n.mesh==null)continue
  const detail=/^S0[12]_Inscription_.*(?:元|票|券)/.test(name)||/Flying_corners_and_drip_tiles|Exposed_eave_rafters|Granite_sills_and_joinery|Garden_wall_fretwork|Jiangnan_Relief|Steps_Mooring_Chi_Spout|Granite_Curb_160mm|Timber_Walers_And_Anchors|Driven_Log_Revetment|West_Miaofeng_Avenue_Zebra|Carved_Balustrade/i.test(name)
  const plant=/(?:Camphor_Tree|Weeping_Willow|Dawn_Redwood|Plum_Blossom_Tree|Osmanthus_Shrub|Wildflower|Clover)_(\d+)$/.exec(name)
  if((detail&&!/^S09_/.test(name))||plant&&Number(plant[1])%3)delete n.mesh
  else n.mesh=meshes.pick(n.mesh)
 }
 json.meshes=meshes.out
 for(const mesh of json.meshes)for(const p of mesh.primitives){
  p.indices=acc.pick(p.indices)
  for(const k of Object.keys(p.attributes))p.attributes[k]=acc.pick(p.attributes[k])
  const ext=p.extensions?.KHR_draco_mesh_compression
  if(ext)ext.bufferView=views.pick(ext.bufferView)
  for(const target of p.targets||[])for(const k of Object.keys(target))target[k]=acc.pick(target[k])
 }
 for(const a of json.animations||[])for(const s of a.samplers){
  s.input=acc.pick(s.input);s.output=acc.pick(s.output)
 }
 json.accessors=acc.out
 for(const a of json.accessors){
  if(a.bufferView!==undefined)a.bufferView=views.pick(a.bufferView)
  if(a.sparse)for(const v of [a.sparse.indices,a.sparse.values])v.bufferView=views.pick(v.bufferView)
 }
 for(const i of json.images)i.bufferView=views.pick(i.bufferView)
 json.bufferViews=views.out
}
function pack(j,bytes){
 const js=Buffer.from(JSON.stringify(j)),size=(js.length+3)&~3
 const out=Buffer.alloc(28+size+bytes.length)
 out.write('glTF',0);out.writeUInt32LE(2,4);out.writeUInt32LE(out.length,8)
 out.writeUInt32LE(size,12);out.write('JSON',16);out.fill(' ',20,20+size);js.copy(out,20)
 out.writeUInt32LE(bytes.length,20+size);out.write('BIN\0',24+size);bytes.copy(out,28+size)
 return out
}
async function bundle(file){
 const source=await fs.readFile(path.join(src,file))
 const size=source.readUInt32LE(12),j=JSON.parse(source.subarray(20,size+20).toString('utf8'))
 const bin=source.subarray(28+size)
 const original=j.meshes.length
 strip(j)
 const chunks=[]
 let cursor=0
 for(const [i,v] of j.bufferViews.entries()){
  let data=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)
  const image=j.images.find(x=>x.bufferView===i)
  if(image){
   const id=hash(data)
   if(!thumbnails.has(id))thumbnails.set(id,await sharp(data).resize({width:384,withoutEnlargement:true}).webp({quality:78}).toBuffer())
   data=thumbnails.get(id)
   image.extras={...image.extras,imageDigest:hash(data)}
  }
  v.byteOffset=cursor;v.byteLength=data.length
  chunks.push(data)
  cursor+=data.length
  const pad=(-cursor)&3
  if(pad)chunks.push(Buffer.alloc(pad))
  cursor+=pad
 }
 j.buffers[0].byteLength=cursor
 let result=pack(j,Buffer.concat(chunks))
 if(file.includes('foliage')){
  const doc=await io.readBinary(result)
  const done=new Set()
  for(const n of doc.getRoot().listNodes()){
   const mesh=n.getMesh()
   if(!mesh||done.has(mesh)||!/Crown_Foliage|Reed_Clump|Rice_Ears|Clover|Wildflower/.test(n.getName()))continue
   done.add(mesh)
   for(const p of mesh.listPrimitives()){
    if(p.getAttribute('POSITION')?.getCount()<300)continue
    simplifyPrimitive(p,{simplifier:{simplify:(ind,xyz,stride,n,err)=>{
      const simplified=MeshoptSimplifier.simplifySloppy(ind,xyz,stride,null,n,err)
      return simplified[0].length>48?simplified:[ind,0]
    }},ratio:.095,error:.082})
   }
  }
  await doc.transform(prune({keepLeaves:true}),draco({quantizePosition:16,quantizeTexcoord:14}))
  result=Buffer.from(await io.writeBinary(doc))
 }
 await fs.writeFile(path.join(dst,file),result)
 manifest.push({file,source:hash(source),sha256:hash(result),size:result.length,originalBytes:source.length,originalMeshes:original,kept:j.meshes.length})
 console.log(file,source.length,'->',result.length,'bytes')
}
for(const file of (await fs.readdir(src)).filter(n=>n.endsWith('.glb')))await bundle(file)
await fs.writeFile(path.join(dst,'sources.json'),JSON.stringify(manifest,null,2)+'\n')

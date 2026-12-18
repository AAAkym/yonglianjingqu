// Bind a serialized indirect BVH to a standalone copy of the measured GLB.
import {readFile,writeFile,rename} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {MeshBVH,CENTER} from 'three-mesh-bvh'
import {Vector3,Ray,DoubleSide} from 'three'
import {strict as assert} from 'node:assert'
import {colliderData,makeGeometry,encodeBvhSidecar,decodeBvhSidecar} from '../src/pure/volume.mjs'

const folder=resolve(process.argv[2])
const glb=await readFile(resolve(folder,'park_gs_collider.glb'))
const hash=createHash('sha256').update(glb).digest('hex')
const mesh=JSON.parse(await readFile(resolve(folder,'surface.json'),'utf8'))
const site=JSON.parse(await readFile(resolve(folder,'site.json'),'utf8'))
assert.equal(hash,mesh.glb_sha256)
assert.equal(hash,site.survey.surface_sha256)
const {position,index}=colliderData(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength))
assert.equal(index.length/3,mesh.triangles)
const tree=new MeshBVH(makeGeometry({position,index}),{strategy:CENTER,targetLeafSize:24,indirect:true})
const packed=encodeBvhSidecar(MeshBVH.serialize(tree,{cloneBuffers:false}),hash)
const unpacked=decodeBvhSidecar(packed.buffer.slice(packed.byteOffset,packed.byteOffset+packed.byteLength),hash,index.length/3)
assert.ok(unpacked)
const other=MeshBVH.deserialize(unpacked,makeGeometry({position,index}),{setIndex:false})
let hits=0
for(const n of Object.values(site.nav_graph.nodes)){
  const [x,,z]=n.three
  const ray=new Ray(new Vector3(x,70,z),new Vector3(0,-1,0))
  const a=tree.raycastFirst(ray,DoubleSide)
  const b=other.raycastFirst(ray,DoubleSide)
  assert.equal(a?.distance,b?.distance)
  assert.equal(a?.faceIndex,b?.faceIndex)
  if(a)hits++
}
assert.ok(hits>60)
const file=resolve(folder,'park_gs_collider.bvh')
await writeFile(file+'.tmp',packed)
await rename(file+'.tmp',file)
console.log('Verified',mesh.triangles,'triangles',hits,'intersections',packed.byteLength,'bytes',hash)

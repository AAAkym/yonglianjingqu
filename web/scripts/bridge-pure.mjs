// Offline audit of the actual GLB, signed DEM, navigation and capsule. No
// simulated ground plane or exception for the section under test.
import {Vector3} from 'three'
import {readFile,writeFile} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {Collider,capsuleHits} from '../src/pure/physics.mjs'
import {colliderData,makeGeometry,Elevations} from '../src/pure/volume.mjs'
import {PurePark,ARCH,TIMBER} from '../src/pure/park.mjs'

const dir=resolve(process.argv[2]||'web/public/vr')
const file=async p=>readFile(resolve(dir,p))
const toArray=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
const hash=b=>createHash('sha256').update(b).digest('hex')
const site=JSON.parse(await file('site.json'))
const park=new PurePark(site)
const grids=[]
for(const spec of Object.values(site.survey.grids).sort((a,b)=>a.voxel_m-b.voxel_m)){
  const raw=await file(spec.url)
  assert.equal(hash(raw),spec.sha256)
  grids.push(new Elevations(spec,toArray(gunzipSync(raw))))
}
const raw=await file('park_gs_collider.glb')
assert.equal(hash(raw),site.survey.surface_sha256)
const collider=new Collider(makeGeometry(colliderData(toArray(raw))),park,grids)
const report={sha256:site.survey.surface_sha256,triangles:collider.mesh.geometry.index.count/3,bridges:[]}
assert.equal(collider.mesh.visible,false)
for (const b of park.spans.filter(v=>[ARCH,TIMBER].includes(v.id))){
  const rows=[]
  const dir=new Vector3(b.dir.x,0,b.dir.z)
  const lateral=new Vector3(-dir.z,0,dir.x)
  const origin=new Vector3().fromArray(b.p1_three)
  const n=Math.ceil((b.length-1)/.12)
  const step=(b.length-1)/n
  const heights=b.observations.heights_m
  for(let lane=-8;lane<=8;lane++){
    const offset=lane*(b.width_m/2-.32)/8
    const path=[],blocks={}
    let current=null,best=0,run=0
    for(let i=0;i<=n;i++){
      const t=(.5+i*step)/b.length
      const p=origin.clone().addScaledVector(dir,t*b.length).addScaledVector(lateral,offset)
      p.y=heights[Math.round(t*(heights.length-1))]??p.y
      let grounded=null
      if(current){
        const res=collider.step(current,dir.clone().multiplyScalar(step))
        if(res.blocked)blocks[res.blocked]=(blocks[res.blocked]||0)+1
        else grounded=res.point
      }
      if(!grounded){
        run=0
        const q=collider.ground(p.x,p.z,p.y,.5,.62)
        if(q&&!capsuleHits(collider.bvh,q))grounded=q
      }else run+=step
      current=grounded
      path.push(grounded?+grounded.y.toFixed(3):null)
      best=Math.max(best,run)
    }
    rows.push({offset,continuousM:+best.toFixed(3),coverage:+(path.filter(v=>v!=null).length/path.length).toFixed(3),blocks,path})
  }
  const best=rows.slice().sort((a,b)=>b.continuousM-a.continuousM)[0]
  // Exercise the complete centre line without a respawn or lateral offset.
  const traversals=[]
  for(const sign of [1,-1]){
    const count=Math.ceil(b.length/.107)
    const start=origin.clone().addScaledVector(dir,sign===1?0:b.length)
    const initial=sign===1?heights[0]:heights.at(-1)
    let foot=collider.ground(start.x,start.z,initial??start.y,.63,.84)
    let reason=!foot?'no landing':capsuleHits(collider.bvh,foot)?'initial obstruction':null
    let i=0
    const delta=dir.clone().multiplyScalar(sign*b.length/count)
    while(!reason&&i<count){
      const step=collider.step(foot,delta)
      if(step.blocked){reason=step.blocked;break}
      foot=step.point;i++
    }
    traversals.push({sign,metres:+(i*b.length/count).toFixed(3),reason,complete:i===count})
  }
  const mid=origin.clone().addScaledVector(dir,b.length/2)
  const rail=collider.blocked(mid,mid.clone().addScaledVector(lateral,b.width_m/2))
  park.setClosed(b.id,true)
  const closed=collider.blocked(origin,mid)
  park.setClosed(b.id,false)
  const record={id:b.id,length:b.length,rail,closed,rise:b.observations.rise_m,slope:b.observations.slope_deg,
    bestLane:best.offset,longestM:best.continuousM,coverage:best.coverage,traversals}
  console.log(record)
  assert.equal(rail,'rail')
  assert.equal(closed,'closed')
  report.bridges.push({...record,rows})
}
if(process.argv[3])await writeFile(process.argv[3],JSON.stringify(report,null,2)+'\n')
assert.equal(report.bridges.length,2)
for(const b of report.bridges){
  assert.ok(b.traversals.every(t=>t.complete),b.id+' must allow a complete walk in both directions')
  assert.equal(b.rows[8].coverage,1,b.id+' centre line')
}

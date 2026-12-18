import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Vector3,PlaneGeometry,BoxGeometry,Ray,Matrix4,PerspectiveCamera} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {PurePark,Campaign,ARCH,TIMBER,INGRESS,DOORS,dispatchTeams,heat,aggregate,MARK} from '../src/pure/park.mjs'
import {Collider,Track} from '../src/pure/physics.mjs'
import {Elevations,colliderData,encodeBvhSidecar,decodeBvhSidecar} from '../src/pure/volume.mjs'
import {Radix,ticket,inView,centres,centresInto} from '../src/pure/sort.mjs'
import {WasmRadix} from '../src/pure/wasm-sort.mjs'
import {cameraData,setCapture} from '../src/pure/field.js'
import {Envelope} from '../src/pure/flight.mjs'
import {cameraCrop,verifiedStreet,workshopCamera} from '../src/pure/street.mjs'
import {parseIntent} from '../src/spatial.mjs'
import {bridgePeaks} from '../src/services.js'

const read=(f)=>JSON.parse(readFileSync(new URL(f,import.meta.url)))
const data=read('../../pipeline_2026/puregs/control/site.json')
const cameras=read('../../evidence/validation/puregs/views.json')
const park=()=>new PurePark(data)
const vec=(x,y,z)=>new Vector3(x,y,z)
const close=(a,b,t=.0001)=>assert.ok(Math.abs(a-b)<t, a+' ≠ '+b)
const flat=(width=12,height=0,x=0)=>new PlaneGeometry(width,8).rotateX(-Math.PI/2).translate(x,height,0)
const sampleCamera={pos:[0,0,0],forward:[0,0,-1],right:[1,0,0],up:[0,1,0],tx:1,ty:1,focal:1000}

test('a street photograph can never change the free flight envelope or aerial search',()=>{
 const base=new Envelope(cameras)
 const supplementary={...cameras[0],kind:'supplement',center:[790,520,200]}
 const phone={...cameras[1325],kind:'street',name:'street/p00.jpg',center:[113.83,1.56,-30.85]}
 const mixed=new Envelope([...cameras,supplementary,phone])
 assert.deepEqual(mixed.min,base.min)
 assert.deepEqual(mixed.max,base.max)
 assert.equal(mixed.frusta.length,cameras.length)
 assert.deepEqual(mixed.forPoint([113,1,-20]),base.forPoint([113,1,-20]))
 assert.equal(mixed.streetPose('p09'),null)
 const a=mixed.streetPose('p00'),b=mixed.streetPose('p00')
 a.p.set(0,0,0)
 assert.notDeepEqual(a.p,b.p)
 assert.equal(base.streetPose('p00'),null)
})

const streetSample=()=>{
  const pose={...cameras[0],kind:'street',name:'street/p00.jpg',width:4096,height:2304,fx:1941}
  const envelope=new Envelope([cameras[0],pose])
  const sha256='2'.repeat(64)
  const item={index:1,title:'传统豆腐坊门前',webgl_db:28.5,cuda_db:29.4}
  const spec={sha256,test:false,steps:30000}
  const site={survey:{field_sha256:sha256},street_captures:{sha256,audit_sha256:'a'.repeat(64),views:{p00:item}}}
  return {envelope,spec,item,site,verified:()=>verifiedStreet(site,spec,envelope)}
}
test('street captures require matching camera, field and both native image scores',()=>{
  const s=streetSample()
  assert.equal(s.verified().size,1)
  for(const [key,bad] of [['cuda_db',28.49],['webgl_db',NaN],['index',0],['title',null]]){
    const init=s.item[key]
    s.item[key]=bad
    assert.equal(s.verified().size,0)
    s.item[key]=init
  }
  s.spec.test=true
  assert.equal(s.verified().size,0)
  s.spec.test=false
  s.spec.sha256='1'.repeat(64)
  assert.equal(s.verified().size,0)
})
test('shared workshop approach never substitutes another unverified shopfront',()=>{
  const checked=streetSample().verified()
  assert.equal(workshopCamera(checked,'S01').id,'p00')
  assert.equal(workshopCamera(checked,'S02').id,'p00')
  assert.equal(workshopCamera(checked,'S03'),null)
  checked.delete('p00')
  assert.equal(workshopCamera(checked,'S01'),null)
})
test('street camera panning and zoom remain inside the observed sensor on every device',()=>{
  const anchor=streetSample().verified().get('p00')
  const hy=Math.tan(anchor.pose.fov*Math.PI/360)
  for(const aspect of [.41,1,16/9,2.8]){
    const proposal=cameraCrop(anchor,aspect)
    proposal.q.setFromAxisAngle(vec(0,1,0),2.5)
    proposal.p.set(1000,1000,1000)
    for(const fov of [2,32,140]){
      const frame=cameraCrop(anchor,aspect,{...proposal,fov})
      assert.deepEqual(frame.p,anchor.pose.p)
      const y=Math.tan(frame.fov*Math.PI/360)
      for(const i of [-1,1])for(const j of [-1,1]){
        const ray=vec(i*aspect*y,j*y,-1).applyQuaternion(frame.q).applyQuaternion(anchor.pose.q.clone().invert())
        assert.ok(ray.z<0&&Math.abs(ray.x/ray.z)<=hy*anchor.aspect+1e-6&&Math.abs(ray.y/ray.z)<=hy+1e-6)
      }
    }
  }
})
test('flight frame preserves all 106 POIs and the registered road graph',()=>{
 const p=park()
 assert.equal(Object.keys(p.pois).length,106)
 assert.equal(Object.keys(p.nodes).length,131)
 assert.equal(p.data.nav_graph.edges.length,280)
 assert.ok(p.data.pois.every(q=>p.nodes[q.nearest_nav_node]))
})
test('each public stop is routable from the main gate with bridges open',()=>{
 const p=park()
 assert.deepEqual(p.data.pois.filter(q=>q.is_public&&!p.route(INGRESS,[q.id])).map(q=>q.id),[])
})
test('staff and logistics sites are excluded from visitor routes',()=>{
 const p=park()
 for(const id of ['P20','C06','S07'])assert.equal(p.route(INGRESS,[id]),null)
 assert.ok(!p.plan('物流出入口').stops.includes('S07'))
})
test('both rooms route to their own doorstep, no walk through a wall',()=>{
 const p=park()
 for(const [id,door] of Object.entries(DOORS)){
   assert.equal(p.route(INGRESS,[id]).nodes.at(-1),door)
   assert.ok(p.pois[id].indoorNode.endsWith('INDOOR'))
 }
})
test('hot zone referral is a real walk across the timber bridge',()=>{
 const p=park(), offer=p.referral('FERRIS_PLAZA')
 assert.equal(offer.id,'S01')
 assert.ok(offer.route.bridges.includes(TIMBER))
 assert.equal(offer.route.nodes.at(-1),DOORS.S01)
 assert.ok(offer.extra<offer.route.meters*.15)
})
test('closing tofu switches offer and prevents a stale direct route',()=>{
 const p=park()
 p.facility('S01',true)
 assert.equal(p.referral('FERRIS_PLAZA').id,'S02')
 assert.equal(p.route(INGRESS,['S01']),null)
 assert.ok(!p.plan('想去豆腐坊').stops.includes('S01'))
 p.facility('S02',true)
 assert.equal(p.referral('FERRIS_PLAZA'),null)
})
test('spoken child heights keep centimetres and the 120 cm boundary',()=>{
 for(const height of ['1米1','一米一','1米05','一米零五','120厘米','1.2米','1米2']){
  const i=parseIntent('两大一小，孩子'+height)
  assert.deepEqual([i.adults,i.freeChildren],[2,1],height)
 }
 assert.equal(parseIntent('两大一小，孩子1米25').paidChildren,1)
})
test('height and age are independent, mixed children remain itemized',()=>{
 const a=parseIntent('两大一小，孩子5岁')
 assert.equal(a.unknownChildren,1)
 const b=parseIntent('两大两小，孩子1米1、1米4')
 assert.deepEqual([b.freeChildren,b.paidChildren],[1,1])
})
test('time and budget hard bounds incl. party gate fares',()=>{
 const p=park()
 const a=p.plan('两大一小，孩子1米1，预算150元，还有3小时，不想走太多回头路')
 assert.equal(a.gateMax,120)
 assert.ok(a.route&&a.costMax<=150&&a.time<=180)
 assert.equal(a.costMax,a.gateMax+a.items.reduce((s,v)=>s+v.max,0))
 assert.ok(a.solverMs<100)
})
test('unknown fare eligibility is flagged, never promised as half fare',()=>{
 const a=park().plan('两大一小，1米3，预算150元')
 assert.deepEqual([a.gateMin,a.gateMax,a.conditional],[150,180,true])
 assert.match(a.warnings.join(''),/优惠资格/)
})
test('very low budget or time produces no misleading navigation',()=>{
 const p=park()
 assert.equal(p.plan('两大一小，预算50元').route,null)
 assert.equal(p.plan('我已入园，还有1分钟').route,null)
})
test('optional tofu experience is billed once and cannot silently exceed budget',()=>{
 const p=park(),a=p.plan('已入园，豆腐DIY，预算40元')
 assert.equal(a.gateMax,0);assert.equal(a.costMax,38)
 assert.equal(a.experiences[0].id,'S01')
 assert.equal(p.plan('已入园，豆腐DIY，预算35元').route,null)
})
test('offline solver is deterministic without a model endpoint',async()=>{
 const p=park(),q='已入园，带娃想避暑，预算80元，两个半小时'
 const a=await p.suggest(q,INGRESS),b=p.plan(q)
 assert.deepEqual(a.stops,b.stops)
 assert.equal(a.intent.minutes,150)
 assert.equal(a.route.mode,'shade')
})
test('stroller option reaches a shore without inventing an island crossing',()=>{
 const p=park(),[normal,flat]=p.compare()
 assert.ok(normal.bridges.includes(ARCH))
 assert.ok(!flat.bridges.includes(ARCH))
 assert.ok(flat.bridges.includes(TIMBER))
 assert.ok(flat.nodes.includes('COW_OVERLOOK'))
 assert.ok(!flat.nodes.includes('COW_CENTER'))
 assert.ok(flat.edges.every(e=>e.stroller_ok))
 assert.match(flat.warnings.join(''),/对岸/)
})
test('cool route weighs canopy and sheltered corridors',()=>{
 const p=park()
 const direct=p.route(INGRESS,['A04','S01']),cool=p.route(INGRESS,['A04','S01'],'shade')
 assert.ok(cool.shade>=direct.shade)
 assert.ok(cool.edges.some(e=>e.rain_sheltered))
})
test('closing and reopening bridge invalidates the route cache',()=>{
 const p=park()
 assert.ok(p.route(INGRESS,['F03']))
 p.setClosed(ARCH,true)
 assert.equal(p.route(INGRESS,['F03']),null)
 const detour=p.itinerary(INGRESS,['F03','S02'])
 assert.ok(detour&&!detour.bridges.includes(ARCH))
 p.setClosed(ARCH,false)
 assert.ok(p.route(INGRESS,['F03']).bridges.includes(ARCH))
})
test('simulated dispatch counts adjacent halves as one class',()=>{
 const p=park(),route=p.route(INGRESS,['F03'])
 assert.equal(bridgePeaks([{route,delay:0}]).get(ARCH),50)
 const a=dispatchTeams(p,{stagger:false})
 assert.equal(a.mark,MARK)
 assert.equal(a.feasible,false)
 assert.equal(a.bridges.find(b=>b.id===ARCH).after,300)
 assert.ok(heat(a.after).some(n=>n.people===300))
})
test('congestion distributes six cohorts and closure leaves no crossing',()=>{
 const p=park()
 const a=dispatchTeams(p,{congested:true})
 assert.equal(a.after.length,6);assert.ok(a.feasible)
 assert.equal(a.bridges.find(b=>b.id===ARCH).after,50)
 p.setClosed(ARCH,true)
 const next=dispatchTeams(p,{congested:true})
 assert.ok(next.after.every(r=>!r.route.bridges.includes(ARCH)))
 assert.ok(next.feasible)
 assert.equal(next.bridges.find(b=>b.id===ARCH).after,0)
})
test('no executable schedule when all receiving facilities are closed',()=>{
 const p=park()
 for(const id of ['S01','S02','S08'])p.facility(id,true)
 assert.equal(dispatchTeams(p).feasible,false)
})
test('only ordered unique visitor events convert to virtual entry',()=>{
 const rows=['exposure','exposure','detail','navigation','entry','entry'].map((stage,i)=>({stage,offer:'t',at:i,journey:'abc'}))
 rows.push({stage:'entry',offer:'t',at:14,journey:'missing'},{stage:'exposure',offer:'w',at:15,journey:'missing'})
 assert.deepEqual(aggregate(rows,'t'),{counts:[1,1,1,1],rate:100})
 assert.equal(aggregate([],'x').rate,null)
})
test('campaign revision isolates conversions across two visitor sessions',()=>{
 const db=new Map()
 const store={get length(){return db.size},key:i=>Array.from(db.keys())[i],getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 const a=new Campaign(store,'a'),b=new Campaign(store,'b')
 a.record('S01','exposure');b.record('S01','exposure')
 assert.equal(a.record('S01','exposure'),false)
 for(const stage of ['detail','navigation','entry'])a.record('S01',stage)
 assert.deepEqual(b.report('S01'),{counts:[2,1,1,1],rate:50})
 a.publish({preferred:'S02'})
 assert.equal(b.state.preferred,'S02')
 assert.deepEqual(b.report('S02').counts,[0,0,0,0])
})
test('OpenCV w2c is converted to the same Three.js optical axis including roll',()=>{
 for(const d of cameras.filter(x=>x.benchmark||x.time===null)){
  const c=setCapture(new PerspectiveCamera(),d)
  const a=cameraData(c,d.height,'full')
  close(a.focal,d.fx)
  for(let i=0;i<3;i++){
   close(a.pos[i],d.center[i]);close(a.forward[i],d.w2c[2][i])
   close(a.right[i],d.w2c[0][i]);close(a.up[i],-d.w2c[1][i])
  }
 }
})
test('worker WASM and JS fallback agree exactly over varying poses, holes and ties',()=>{
 const kernel=readFileSync(new URL('../src/pure/radix.wasm',import.meta.url))
 const wasm=new WasmRadix({gaussians:9019,tiles:[{},{}],total:10070},kernel)
 const js=new Radix(9019)
 const tile=(n,offset)=>{
    const points=new Float32Array(n*4)
    for(let i=0;i<n;i++)points.set([50*Math.sin(i),20*Math.cos(i/10),i%4===3?1:-1-(i%73),.55],4*i)
    return {points,offset}
 }
 const chunks=[tile(4100,100),tile(4919,5151)],uploaded=chunks.map(t=>wasm.upload(t))
 for(const pos of [[0,0,0],[12.6,2.3,4.3],[.1,-1.5,6.2]]){
   const camera={...sampleCamera,pos}
   assert.deepEqual(wasm.sort(uploaded,camera),js.sort(chunks,camera))
 }
 assert.throws(()=>wasm.upload(tile(7,10069)))
 const allVisible={...sampleCamera,pos:[0,0,130]}
 assert.throws(()=>wasm.sort([uploaded[1],uploaded[1]],allVisible),/capacity/)
 assert.equal(wasm.sort([],sampleCamera).length,0)
})
test('16-bit radix order is stable across chunks, culls behind and lateral points',()=>{
 const s=new Radix(7)
 const chunks=[{points:new Float32Array([0,0,-2,0,0,0,-10,0,12,0,-1,0,0,0,1,0]),offset:0},
   {points:new Float32Array([0,0,-10,0,0,0,-20,0,0,0,-.04,0]),offset:31}]
 assert.deepEqual(Array.from(s.sort(chunks,sampleCamera)),[32,1,31,0])
})
test('near field and distant overview choose distinct spatial LOD',()=>{
 const c=sampleCamera,near=[-2,-2,-20,2,2,-10],far=[-10,-20,-990,10,20,-970]
 assert.equal(ticket({box:near,padded:near},c),2)
 assert.equal(ticket({box:far,padded:far},c),0)
 assert.equal(inView([3,3,4,6,9,20],c),false)
 assert.equal(inView([5,1,-4,18,4,-3],c),false)
})
test('TSDF mesh is invisible, the occlusion proxy never writes colour',()=>{
 const c=new Collider(flat(),park())
 assert.equal(c.mesh.visible,false)
 assert.equal(c.occluder.material.colorWrite,false)
 assert.equal(c.occluder.material.depthWrite,true)
 close(c.pick(new Ray(vec(1,3,2),vec(0,-1,0))).point.y,0)
})
test('capsule follows measured uphill triangles',()=>{
 const surface=flat().rotateZ(.18)
 const c=new Collider(surface,park())
 const r=c.step(vec(0,0,0),vec(2,0,0))
 assert.equal(r.blocked,null);close(r.point.y,2*Math.tan(.18))
})
test('capsule steps up a low tread and rejects a high riser',()=>{
 const make=h=>new Collider(mergeGeometries([flat(2,0,-1),flat(2,h,1)]),park())
 const low=make(.22).step(vec(-.63,0,0),vec(1,0,0))
 assert.equal(low.blocked,null);close(low.point.y,.22)
 const high=make(.63).step(vec(-.63,0,0),vec(1,0,0))
 assert.ok(high.blocked)
})
test('fast movement cannot tunnel through a thin wall',()=>{
 const obstacle=new BoxGeometry(.06,2,2).translate(1,1,0)
 const c=new Collider(mergeGeometries([flat(),obstacle]),park())
 const r=c.step(vec(0,0,0),vec(4,0,0))
 assert.equal(r.blocked,'obstacle');assert.ok(r.point.x<.8)
})
test('no walking on water or across an unmapped hole',()=>{
 const p=park(), c=new Collider(flat(2),p)
 assert.equal(c.step(vec(0,0,0),vec(3,0,0)).blocked,'unobserved')
 assert.equal(new Collider(flat(8,-1.14),p).ground(0,0,-1.14),null)
})
test('bridge edge and closures constrain walking, including retreat',()=>{
 const p=park(),c=new Collider(flat(),p),b=p.spans.find(x=>x.id===ARCH)
 const pos=(t,d=0)=>vec(b.p1_three[0]+b.dir.x*b.length*t-b.dir.z*d,0,b.p1_three[2]+b.dir.z*b.length*t+b.dir.x*d)
 assert.equal(c.blocked(pos(.46),pos(.46,b.width_m/2)),'rail')
 p.setClosed(ARCH,true)
 assert.equal(c.blocked(pos(.27),pos(.28)),'closed')
 assert.equal(c.blocked(pos(.27),pos(.26)),null)
})
test('sparse DEM addresses negative coordinates and preserves unknown heights',()=>{
 const bytes=new ArrayBuffer(14)
 new Int16Array(bytes,0,6).set([0,-32768,175,480,-32768,480])
 new Uint8Array(bytes,12,2).set([9,0])
 const grid=new Elevations({shape_zx:[1,2],origin_voxel_xz:[-1,0],voxel_m:.5,nodata:-32768},bytes)
 assert.deepEqual(grid.at(-.25,.25),{floor:0,top:1.75,crown:null,views:9})
 assert.equal(grid.at(.25,.25).floor,null)
 assert.equal(grid.at(.54,.4),null)
})
test('navigation interpolation preserves gaps in the observation mask',()=>{
 const path=new Track([{point:vec(0,0,0),s:0,measured:true},{point:vec(2,1,0),s:2,measured:false}],2,1)
 close(path.at(1).point.y,.5)
 assert.equal(path.at(1).measured,false);assert.equal(path.percent,50)
})
test('malformed collider is rejected before physics initialization',()=>{
 assert.throws(()=>colliderData(new ArrayBuffer(64)))
})
test('BVH sidecar binds SHA-256 and triangle count and rejects tampering',async()=>{
 const {MeshBVH,CENTER}=await import('three-mesh-bvh')
 const g=flat(10,0,0)
 const hash='a'.repeat(64)
 const tree=new MeshBVH(g,{strategy:CENTER,targetLeafSize:12,indirect:true})
 const ser=MeshBVH.serialize(tree,{cloneBuffers:false})
 const raw=encodeBvhSidecar(ser,hash)
 const ab=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)
 const triCount=g.index.count/3
 const ok=decodeBvhSidecar(ab,hash,triCount)
 assert.ok(ok&&ok.version===1&&ok.roots.length===1&&ok.indirectBuffer.length===triCount)
 assert.equal(decodeBvhSidecar(ab,'b'.repeat(64),triCount),null)
 assert.equal(decodeBvhSidecar(ab,hash,triCount+1),null)
 assert.equal(decodeBvhSidecar(ab.slice(0,40),hash,triCount),null)
 const c=new Collider(g,park(),[],ok)
 close(c.pick(new Ray(vec(1,3,1),vec(0,-1,0))).point.y,0)
})
test('WasmRadix.uploadRaw matches centres() + upload() bit-for-bit',()=>{
 const kernel=readFileSync(new URL('../src/pure/radix.wasm',import.meta.url))
 const raw=new Uint32Array(24)
 const f=new Float32Array(raw.buffer)
 f[0]=1;f[1]=2;f[2]=-5;f[12]=-3;f[13]=0.5;f[14]=-9
 const h=new Uint16Array(raw.buffer)
 h[6]=0x3c00;h[7]=0x3800;h[8]=0x3c00;h[30]=0x4000;h[31]=0x3c00;h[32]=0x3c00
 const a=new WasmRadix({gaussians:16,tiles:[{}],total:16},kernel)
 const b=new WasmRadix({gaussians:16,tiles:[{}],total:16},kernel)
 const ca=a.upload({points:centres(raw),offset:4})
 const cb=b.uploadRaw(raw,4,centresInto)
 assert.deepEqual(ca,cb)
 assert.deepEqual(a.sort([ca],sampleCamera),b.sort([cb],sampleCamera))
})

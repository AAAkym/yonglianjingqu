import {Box3,Line3,Ray,Mesh,MeshBasicMaterial,DoubleSide,Scene,Vector3} from 'three'
import {MeshBVH} from 'three-mesh-bvh'
import {makeGeometry,Elevations} from './volume.mjs'

const DOWN=new Vector3(0,-1,0)
const radius=.235, maxStep=.355, maxDrop=.49
const point=(x,y,z)=>new Vector3(x,y,z)
export function capsuleHits(bvh,foot,r=radius,height=1.72){
  const seg=new Line3(point(foot.x,foot.y+r+maxStep,foot.z),point(foot.x,foot.y+height-r,foot.z))
  const bounds=new Box3().setFromPoints([seg.start,seg.end]).expandByScalar(r)
  const a=new Vector3(),b=new Vector3()
  return bvh.shapecast({
    intersectsBounds:box=>box.intersectsBox(bounds),
    intersectsTriangle:tri=>tri.closestPointToSegment(seg,a,b)<r-1.e-4,
  })
}

export class Collider {
  constructor(geometry,park,grids=[],serialized){
    this.park=park;this.grids=grids
    this.bvh=serialized?MeshBVH.deserialize(serialized,geometry,{setIndex:false}):new MeshBVH(geometry)
    geometry.boundsTree=this.bvh
    this.mesh=new Mesh(geometry,new MeshBasicMaterial({side:DoubleSide,colorWrite:false,depthWrite:false}))
    this.mesh.name='park_gs_collider'
    this.mesh.visible=false
    // The colour bit is disabled. This separate draw is skipped entirely if
    // there is no 3D overlay. Neither object can paint the outdoor scene.
    this.depthScene=new Scene()
    this.occluder=new Mesh(geometry,new MeshBasicMaterial({colorWrite:false,side:DoubleSide,depthWrite:true}))
    this.occluder.name='tsdf_depth_only'
    this.depthScene.add(this.occluder)
    this.water=park.data.coordinate_system.water_level_y_m
  }
  static async load(base,park,hasBvh=false){
    const {grids,surface_sha256}=park.data.survey
    const loading=new Promise((ok,fail)=>{
      const worker=new Worker(new URL('volume-worker.js',import.meta.url),{type:'module'})
      worker.onmessage=({data})=>{
        worker.terminate()
        if(data.error)fail(Error(data.error));else ok(data)
      }
      worker.onerror=(e)=>{worker.terminate();fail(Error(e.message))}
      worker.postMessage({url:base+'park_gs_collider.glb',bvhUrl:hasBvh?base+'park_gs_collider.bvh':null,hash:surface_sha256})
    })
    const [{position,index,bvh},maps]=await Promise.all([loading,
      Promise.all(Object.values(grids).sort((a,b)=>a.voxel_m-b.voxel_m).map(s=>Elevations.load(base,s)))])
    return new Collider(makeGeometry({position,index:bvh.index??index}),park,maps,bvh)
  }
  at(x,z){
    let partial
    for(const grid of this.grids){
      const sample=grid.at(x,z)
      if(sample?.floor!=null)return sample
      if(sample?.top!=null&&!partial)partial=sample
    }
    return partial??null
  }
  pick(ray,far=1700){return this.bvh.raycastFirst(ray,DoubleSide,.04,far)??null}
  ground(x,z,expected=.5,up=.9,down=1.25){
    const ray=new Ray(point(x,expected+up,z),DOWN)
    const hits=this.bvh.raycast(ray,DoubleSide,0,up+down)
    let best=null,diff=Infinity
    for(const hit of hits){
      const y=hit.point.y
      if(y<=this.water+.47||Math.abs(hit.face.normal.y)<.55)continue
      if(Math.abs(y-expected)<diff){best=hit.point;diff=Math.abs(y-expected)}
    }
    return best
  }
  blocked(pos,next){
    for(const b of this.park.spans){
      const t=b.projection(next.x,next.z)
      if(!b.onDeck(t))continue
      const lateral=b.lateral(next.x,next.z)
      if(lateral>b.width_m/2+.65)continue
      if(lateral>b.width_m/2-radius)return 'rail'
      if(this.park.closed.has(b.id)){
        const prev=b.projection(pos.x,pos.z)
        if(!b.onDeck(prev)||b.lateral(pos.x,pos.z)>b.width_m/2||Math.abs(t-.5)<Math.abs(prev-.5))
          return 'closed'
      }
    }
    return null
  }
  step(from,delta){
    const current=from.clone()
    const n=Math.max(1,Math.ceil(Math.hypot(delta.x,delta.z)/.13))
    for(let j=0;j<n;j++){
      const dest=point(current.x+delta.x/n,current.y,current.z+delta.z/n)
      const blocked=this.blocked(current,dest)
      if(blocked)return {point:current,blocked}
      const hit=this.ground(dest.x,dest.z,current.y,maxStep,maxDrop)
      if(!hit)return {point:current,blocked:'unobserved'}
      if(capsuleHits(this.bvh,hit))return {point:current,blocked:'obstacle'}
      current.copy(hit)
    }
    return {point:current,blocked:null}
  }
  landing(target,limit=4){
    const [x,y,z]=target
    for(let n=0;n<=limit*8;n++){
      const r=n/8
      for(let j=0;j<(n?12:1);j++){
        const u=x+Math.cos(j*Math.PI/6)*r,v=z+Math.sin(j*Math.PI/6)*r
        const sample=this.at(u,v)
        const predicted=sample?.floor!=null&&Math.abs(y-sample.floor)<1.2?sample.floor:y
        const hit=this.ground(u,v,predicted)
        if(!hit||this.blocked(point(x,y,z),hit)||capsuleHits(this.bvh,hit))continue
        if([[-.32,0],[.32,0],[0,.32],[0,-.32]].every(([dx,dz])=>this.ground(u+dx,v+dz,hit.y,maxStep,maxDrop)))return hit
      }
    }
    return null
  }
  project(route){
    const path=[],nodes=this.park.nodes
    let length=0,observed=0
    for(const edge of route.edges){
      const a=edge.fromXYZ??nodes[edge.from].three,b=nodes[edge.to].three
      const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.46))
      const h=edge.observation?.heights_m
      const reverse=edge.bridge_id&&edge.from.endsWith('_B')||edge.bridge_id&&edge.to.endsWith('_A')
      for(let k=path.length?1:0;k<=n;k++){
        const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t
        const obs=h?.length&&!edge.retreat?h[Math.round((reverse?1-t:t)*(h.length-1))]:null
        const predicted=obs??(a[1]+(b[1]-a[1])*t)
        const hit=this.ground(x,z,predicted,.74,.8)
        const pos=hit??point(x,predicted,z)
        if(path.length)length+=Math.hypot(pos.x-path.at(-1).point.x,pos.z-path.at(-1).point.z)
        if(hit)observed++
        path.push({point:pos,measured:!!hit,s:length,to:edge.to})
      }
    }
    return new Track(path,length,observed)
  }
}

export class Track {
  constructor(path,length,observed){
    this.path=path;this.length=length;this.observed=observed
    this.percent=path.length?Math.round(100*observed/path.length):0
  }
  at(s){
    const p=this.path
    if(!p.length)return null
    if(s<=0)return {...p[0],point:p[0].point.clone()}
    if(s>=this.length)return {...p.at(-1),point:p.at(-1).point.clone()}
    let i=0,j=p.length-1
    while(j-i>1){
      const k=(i+j)>>1
      if(p[k].s<s)i=k;else j=k
    }
    const a=p[i],b=p[j],t=(s-a.s)/Math.max(.0001,b.s-a.s)
    return {s,point:a.point.clone().lerp(b.point,t),measured:a.measured&&b.measured,to:b.to}
  }
}

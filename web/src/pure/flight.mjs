import {Vector3, Quaternion, PerspectiveCamera, MathUtils, Matrix4, Euler} from 'three'
import {setCapture} from './field.js'

const {clamp,degToRad}=MathUtils
export const UP=new Vector3(0,1,0)
const asVector=v=>v.isVector3?v.clone():new Vector3().fromArray(v)
const look=(o,to)=>new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(o,to,UP))
const forward=q=>new Vector3(0,0,-1).applyQuaternion(q)
const neutral=[0,0,0,0,0,0]
export const smooth=x=>x*x*(3-2*x)
export const ease=x=>x*x*x*(x*(x*6-15)+10)
export const eye=1.65
export const pose=(from,to,fov=52,exp=neutral)=>{
  const p=asVector(from)
  return {p,q:look(p,asVector(to)),fov,exp}
}
export const poseOf=(cam,exp)=>({p:cam.position.clone(),q:cam.quaternion.clone(),fov:cam.fov,exp:[...exp]})
export const interpolate=(a,b,t,arc=0)=>{
  const p=a.p.clone().lerp(b.p,t)
  p.y+=4*t*(1-t)*arc
  return {p,q:a.q.clone().slerp(b.q,t),fov:a.fov+(b.fov-a.fov)*t,
    exp:a.exp.map((x,i)=>x+(b.exp[i]-x)*t)}
}
export function applyPose(camera,frame){
  camera.position.copy(frame.p)
  camera.quaternion.copy(frame.q)
  if(camera.fov!==frame.fov){camera.fov=frame.fov;camera.updateProjectionMatrix()}
  camera.updateMatrixWorld(true)
}
export function capturePose(view){
  return poseOf(setCapture(new PerspectiveCamera(),view),view.exposure??neutral)
}

// A pose in an unobserved direction receives no invented counterpart. Use
// the closest source cone covering the requested point, strongly preferring
// cameras for which the target is central and the sampled ground is close.
export class Envelope {
  constructor(views){
    this.views=views
    this.poses=views.map(v=>capturePose(v))
    // The original drone orbit defines free flight. A phone held at eye
    // height must never win an aerial camera search or change its bounds.
    this.street=new Map()
    for(const [i,v] of views.entries()){
      if(v.kind==='street')this.street.set(v.name.split('/').at(-1).split('.')[0],i)
    }
    this.frusta=this.poses.map(({p,q},i)=>({
      p,forward:forward(q),right:new Vector3(1,0,0).applyQuaternion(q),
      up:UP.clone().applyQuaternion(q),tx:views[i].width/(2*views[i].fx),
      ty:views[i].height/(2*views[i].fx),id:i,
    })).filter(f=>!['street','supplement'].includes(views[f.id].kind))
    if(!this.frusta.length)throw Error('缺少航拍机位')
    this.min=new Vector3(Infinity,Infinity,Infinity)
    this.max=new Vector3(-Infinity,-Infinity,-Infinity)
    for(const {p} of this.frusta){this.min.min(p);this.max.max(p)}
    this.min.add(new Vector3(-22,0,-25))
    this.max.add(new Vector3(78,96,23))
    this.min.y=10
  }
  streetPose(name){
    const src=this.poses[this.street.get(name)]
    if(!src)return null
    return {p:src.p.clone(),q:src.q.clone(),fov:src.fov,exp:[...src.exp]}
  }
  forPoint(xyz,preferred=115){
    const v=asVector(xyz)
    let cost=Infinity,index=0
    const d=new Vector3()
    for(const f of this.frusta){
      d.subVectors(v,f.p)
      const z=d.dot(f.forward)
      if(z<8)continue
      const norm=(d.dot(f.right)/f.tx)**2+(d.dot(f.up)/f.ty)**2
      const residual=Math.sqrt(norm)/z
      const score=residual*1.8+Math.abs(Math.log(z/preferred))*.65+
        Math.max(0,residual-.8)*4-(this.views[f.id].benchmark||this.views[f.id].weight===4?.31:0)
      if(score<cost){cost=score;index=f.id}
    }
    return {index,cost}
  }
  focus(xyz,preferred=115){
    const v=asVector(xyz)
    const {index}=this.forPoint(v,preferred)
    const src=this.poses[index]
    const target=pose(src.p,v,clamp(src.fov,37,55),src.exp)
    // Zoom optically. Moving the eye far off the recorded trajectory reveals
    // the unseen rear of roofs and trees even with a well supported target.
    const dist=target.p.distanceTo(v)
    // Retain more of the calibrated capture on approach. Manual zoom is independent.
    const scale=clamp(preferred/dist,this.views[index].height<=1080 ? .90:.85,1)
    target.fov=2*Math.atan(Math.tan(degToRad(src.fov/2))*scale)*180/Math.PI
    target.source=index
    return target
  }
  // Free exploration remains within the flight extent with a soft pull
  // towards the nearest recorded corridor before the hard safety limit.
  guard(frame){
    const {p,q}=frame
    p.clamp(this.min,this.max)
    const near=new Vector3()
    let best=Infinity
    for(let i=0;i<this.frusta.length;i+=i<1499?5:1){
      const pos=this.frusta[i].p
      const score=(pos.x-p.x)**2+(pos.z-p.z)**2+.09*(pos.y-p.y)**2
      if(score<best){best=score;near.copy(pos)}
    }
    const r=Math.sqrt(best)
    if(r>64){
      const factor=Math.min(.18,(r-64)*.0012)
      p.x+=(near.x-p.x)*factor
      p.z+=(near.z-p.z)*factor
    }
    const e=new Euler().setFromQuaternion(q,'YXZ')
    e.x=clamp(e.x,-1.54,-.036)
    q.setFromEuler(e)
    return frame
  }
  frameTrack(points,aspect){
    if(!points?.length||!(aspect>0))throw Error('缺少有效的线路或视口')
    const vertices=points.map(asVector)
    if(vertices.length===1)return this.focus(vertices[0])
    const at=new Vector3(),right=new Vector3(),up=new Vector3(),dir=new Vector3()
    const desktop=aspect>1.15
    let best=Infinity,choice
    // Search actual centres. Fit the angular extent to each lens with a
    // small off-axis margin for the left rail. Avoid positions above the
    // recorded flight ceiling, and favour directions seen during training.
    for(const f of this.frusta){
      let loX=Infinity,loY=Infinity,hiX=-Infinity,hiY=-Infinity
      let seen=0,bad=false
      for(const v of vertices){
        at.subVectors(v,f.p)
        const z=at.dot(f.forward)
        if(z<10){bad=true;break}
        const x=at.dot(f.right)/z,y=at.dot(f.up)/z
        if(Math.max(Math.abs(x)/f.tx,Math.abs(y)/f.ty)<1.08)seen++
        loX=Math.min(loX,x);hiX=Math.max(hiX,x)
        loY=Math.min(loY,y);hiY=Math.max(hiY,y)
      }
      if(bad)continue
      const midX=Math.tan((Math.atan(loX)+Math.atan(hiX))/2)
      const midY=Math.tan((Math.atan(loY)+Math.atan(hiY))/2)
      const shift=desktop?.135*Math.min(f.tx,(hiX-loX)*.7):0
      dir.copy(f.forward).addScaledVector(f.right,midX-shift).addScaledVector(f.up,midY).normalize()
      right.crossVectors(dir,UP).normalize()
      up.crossVectors(right,dir)
      let ty=.16
      for(const v of vertices){
        at.subVectors(v,f.p)
        const z=at.dot(dir),x=at.dot(right)
        if(z<8){bad=true;break}
        const sx=desktop&&x<0?.51:.85
        ty=Math.max(ty,Math.abs(x)/(aspect*sx*z),Math.abs(at.dot(up))/(.75*z))
      }
      if(bad)continue
      const baseline=Math.min(f.ty,f.tx/aspect)
      const quality=this.views[f.id].benchmark||this.views[f.id].weight===4
      const penalty=2.9*Math.max(0,ty-.52)+1.18*Math.max(0,ty-baseline)+
        1.5*dir.angleTo(f.forward)+.34*(1-seen/vertices.length)+
        .27*Math.max(0,baseline-ty)+(quality?0:.22)
      if(penalty>=best)continue
      best=penalty
      const fov=clamp(2*Math.atan(Math.max(ty,.78*baseline))*180/Math.PI,21,68)
      choice=pose(f.p,at.copy(f.p).add(dir),fov,this.poses[f.id].exp)
      choice.source=f.id
    }
    return choice??this.focus(vertices.at(-1),165)
  }
}

export function groundPose(foot,bearing,tilt=-.065){
  const p=foot.clone().addScaledVector(UP,eye)
  const ahead=asVector(bearing).setY(0)
  if(ahead.lengthSq()<1e-6)ahead.set(0,0,-1)
  return pose(p,p.clone().add(ahead.normalize().setY(tilt)),69)
}

export function rotateFrame(frame,dx,dy,ground=false){
  const angles=new Euler().setFromQuaternion(frame.q,'YXZ')
  angles.y-=dx
  angles.x=clamp(angles.x-dy,ground?-1.28:-1.53,ground?1.15:-.036)
  angles.z*=.84
  frame.q.setFromEuler(angles)
  return frame
}

export function orbit(frame,anchor,dx,dy){
  const delta=frame.p.clone().sub(anchor)
  const r=delta.length()
  const theta=Math.atan2(delta.x,delta.z)-dx
  const elevation=clamp(Math.asin(clamp(delta.y/r,-1,1))+dy,.10,1.475)
  const shifted=new Vector3(Math.sin(theta)*Math.cos(elevation),Math.sin(elevation),Math.cos(theta)*Math.cos(elevation))
  frame.p.copy(anchor).addScaledVector(shifted,r)
  frame.q.copy(look(frame.p,anchor))
  return frame
}

export function heading(cam){
  const dir=cam.getWorldDirection(new Vector3())
  return (Math.atan2(dir.x,-dir.z)*180/Math.PI+360)%360
}

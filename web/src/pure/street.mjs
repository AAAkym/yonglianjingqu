import {MathUtils,Vector3} from 'three'

const digest=/^[0-9a-f]{64}$/

// The presence of a phone in a training set is not sufficient evidence for
// a public viewpoint. Require the CUDA and full-resolution WebGL audits of
// the same field, plus an exact match to its registered camera index.
export function verifiedStreet(site,spec,envelope){
  const result=new Map(),audit=site.street_captures
  if(!audit||spec.test||spec.steps!==30000||!digest.test(audit.audit_sha256)||
    !digest.test(spec.sha256)||audit.sha256!==spec.sha256||
    site.survey?.field_sha256!==spec.sha256)return result
  for(const [id,item] of Object.entries(audit.views||{})){
    if(!/^p\d{2}$/.test(id)||!item||!Number.isInteger(item.index)||
       envelope.street.get(id)!==item.index||typeof item.title!=='string'||!item.title||
       ![item.webgl_db,item.cuda_db].every(n=>Number.isFinite(n)&&n>=28.5))continue
    const d=envelope.views[item.index]
    if(d?.kind!=='street'||d.width!==4096||d.height!==2304||!(d.fx>0))continue
    result.set(id,{id,title:item.title,pose:envelope.streetPose(id),aspect:d.width/d.height})
  }
  return result
}

export function workshopCamera(captures,workshop){
  // Only the tofu workshop sign has been independently identified. The
  // other room uses the shared street approach, never a claimed wine facade.
  if(workshop==='S01'||workshop==='S02')return captures.get('p00')??null
  return null
}

// Every corner of the cropped viewport must remain within the calibrated
// sensor, even after panning on a narrow phone or a very wide display.
export function cameraCrop(anchor,aspect,proposal){
  const {pose,aspect:sourceAspect}=anchor
  const hy=Math.tan(MathUtils.degToRad(pose.fov)/2),hx=hy*sourceAspect
  const max=2*MathUtils.radToDeg(Math.atan(Math.min(hy,hx/aspect)))
  const fov=MathUtils.clamp(proposal?.fov??.93*max,.48*max,max)
  const y=Math.tan(MathUtils.degToRad(fov)/2),x=y*aspect
  const q=pose.q.clone()
  if(proposal){
    const ray=new Vector3(),inv=pose.q.clone().invert()
    const fits=t=>{
      q.copy(pose.q).slerp(proposal.q,t)
      for(const sx of [-x,x])for(const sy of [-y,y]){
        ray.set(sx,sy,-1).applyQuaternion(q).applyQuaternion(inv)
        if(ray.z>=0||Math.abs(ray.x)>-hx*ray.z+1e-7||Math.abs(ray.y)>-hy*ray.z+1e-7)return false
      }
      return true
    }
    if(!fits(1)){
      let lo=0,hi=1
      for(let i=0;i<12;i++){const m=(lo+hi)/2;if(fits(m))lo=m;else hi=m}
      q.copy(pose.q).slerp(proposal.q,lo)
    }
  }
  return {p:pose.p.clone(),q,fov,exp:[...pose.exp]}
}

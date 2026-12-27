import * as T from 'three'
import {Field} from './field.js'
import {detailAtlas,detailBudget,displayRatio} from './detail.mjs'
import {exitAtlas} from './sort.mjs'
import {Collider} from './physics.mjs'
import {Workshops} from './rooms.js'
import {Layers} from './overlays.js'
import {PurePark,DOORS,INGRESS} from './park.mjs'
import {Envelope,UP,pose,poseOf,applyPose,interpolate,smooth,ease,groundPose,eye,orbit,rotateFrame,heading} from './flight.mjs'
import {verifiedStreet,workshopCamera,cameraCrop} from './street.mjs'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const {clamp,degToRad}=T.MathUtils
const keyMap={KeyW:'forward',KeyS:'back',KeyA:'left',KeyD:'right',KeyQ:'down',KeyE:'up',
  ArrowUp:'forward',ArrowDown:'back',ArrowLeft:'left',ArrowRight:'right',ShiftLeft:'fast',ShiftRight:'fast'}
const groundWarning={rail:'桥边护栏',closed:'桥梁临时封闭',obstacle:'前方有障碍物',unobserved:'前方缺少连续可行走地面'}
const read=async url=>{
  const r=await fetch(url)
  if(!r.ok)throw Error('缺少实景数据 '+url.slice(url.lastIndexOf('/')+1))
  return r.json()
}
const xyz=p=>new T.Vector3().fromArray(p)
const direction=(a,b)=>b.clone().sub(a).setY(0).normalize()
const idle=()=>{}
const at=t=>performance.now()-t
const nextPaint=()=>new Promise(resolve=>requestAnimationFrame(resolve))

export class World {
  constructor(canvas,events={}){
    this.events=events
    this.canvas=canvas
    this.base=new URL('/vr/',location.href).href
    const renderer=this.renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,
      powerPreference:'high-performance',preserveDrawingBuffer:false,stencil:false})
    renderer.outputColorSpace=T.SRGBColorSpace
    renderer.autoClear=false
    renderer.info.autoReset=false
    const gl=renderer.getContext()
    this.gpu=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)
    const params=new URLSearchParams(location.search),level=params.get('quality')
    this.sceneOnly=params.get('view')==='scene'&&!['tab','tour','spot','checkin','shared'].some(k=>params.has(k))
    this.small=innerWidth<700||/SwiftShader|llvmpipe/i.test(this.gpu)
    this.quality=['overview','full','auto','lite'].includes(level)?level:'lite'
    this.lite=['overview','lite'].includes(this.quality)
    this.camera=new T.PerspectiveCamera(48,1,.12,2400)
    this.camera.rotation.order='YXZ'
    this.resize()
    this.keys=new Set()
    this.velocity=V()
    this.cursor=new T.Vector2()
    this.ray=new T.Raycaster()
    this.mode='air'
    this.route=null
    this.nav=null
    this.room=null
    this.foot=null
    this.home=1325
    this.frameCount=0
    this.drawnFrames=0
    this.previousWorld=new T.Matrix4()
    this.previousProjection=new T.Matrix4()
    this.staticFrame=false
    this.lastFrame=0
    this.frames=[]
    this.metrics={fps:0}
    this.xrGroup=new T.Group()
    this.xrCam=new T.PerspectiveCamera(65,1,.12,2400)
    this.xrGroup.add(this.xrCam)
    this.live=false
    this.muted=false
    this.exp=[0,0,0,0,0,0]
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    this.controls()
  }
  emit(event,...args){return (this.events[event]??idle)(...args)}
  createField(spec){
    // The v2 bundle begins with one contiguous, complete overview stream.
    const pages=detailBudget(this.quality,innerWidth,this.gpu)
    const data=this.lite?detailAtlas(spec,pages):spec
    return new Field(this.renderer,data,this.base,e=>this.emit('error',e))
  }
  async resumeOutside(){
    this.staticFrame=false
    if(this.field.disposed){
      const {corridor}=this.field
      this.afterWorkshop=!this.lite
      this.field=this.createField(this.lite?this.spec:exitAtlas(this.spec,this.camera.position.toArray()))
      if(corridor)this.field.setCorridor(corridor.points,corridor.active)
    }
    this.field.expose(this.exp)
    this.field.update(this.camera,this.quality,true)
    // Keep the door transition over the blank canvas until the first tile is visible.
    const start=performance.now()
    while(!this.field.stats.draw&&at(start)<4500&&!this.field.disposed)await nextPaint()
  }
  async init(){
    this.emit('stage','读取相机与导览图')
    const fetchJson=async name=>{
      const r=await fetch(this.base+name+'.json')
      if(!r.ok)throw Error('缺少实景数据 '+name+'.json')
      return {data:await r.json(),headers:r.headers}
    }
    const streamP=fetchJson('stream')
    const viewsP=fetchJson('cameras')
    const siteP=fetchJson('site')
    let earlyField=null,earlyCollider=null
    const fieldStart=streamP.then(({data:spec})=>{
      if(!spec.test&&(spec.steps!==30000||spec.gaussians<4000000||spec.gaussians>8000000))throw Error('训练验收未完成')
      if(spec.test&&new URLSearchParams(location.search).get('check')!=='1')throw Error('测试数据不能用于正式导览')
      earlyField=this.createField(spec)
      return spec
    })
    const colliderStart=siteP.then(({data:site,headers})=>{
      const park=new PurePark(site)
      const hasBvh=headers.get('X-Collider-BVH')==='1'
      this.loadCollider=()=>Collider.load(this.base,park,hasBvh)
      if(!this.sceneOnly)earlyCollider=this.loadCollider()
      return {site,park}
    })
    let spec,views,site,park
    try{
      const [s,v,sp]=await Promise.all([fieldStart,viewsP,colliderStart])
      spec=s;views=v.data;site=sp.site;park=sp.park
      if(spec.test!==site.survey.test||(!spec.test&&spec.sha256!==site.survey.field_sha256))
        throw Error('高斯与地形数据版本不匹配，请刷新后再试')
    }catch(err){
      earlyField?.dispose()
      earlyCollider?.catch(()=>{})
      throw err
    }
    this.park=park
    this.spec=spec
    this.views=views
    this.envelope=new Envelope(views)
    this.street=verifiedStreet(site,spec,this.envelope)
    this.field=earlyField
    this.workshops=new Workshops(this.base,this.park,this.quality==='overview'||this.small)
    this.place(this.envelope.poses[this.home])
    this.emit('stage','解码实拍高斯')
    this.renderer.setAnimationLoop(t=>this.frame(t))
    this.emit('data',this.park,spec)
    if(!this.sceneOnly)await this.enableNavigation(earlyCollider)
  }
  async enableNavigation(pending){
    if(this.live)return
    this.collider=await (pending||this.loadCollider())
    this.sceneOnly=false
    this.layers=new Layers(this.collider)
    this.live=true
    this.emit('ready',this.park)
  }
  resize(){
    if(this.renderer.xr.isPresenting)return
    this.staticFrame=false
    const w=Math.max(1,this.canvas.clientWidth),h=Math.max(1,this.canvas.clientHeight)
    const ratio=displayRatio(w,h,window.devicePixelRatio,this.quality)
    this.renderer.setDrawingBufferSize(w,h,ratio)
    this.camera.aspect=w/h
    this.camera.updateProjectionMatrix()
    if(this.mode==='street'&&!this.tween)this.place(cameraCrop(this.anchor,w/h,this.snapshot()))
  }
  place(frame){
    applyPose(this.camera,frame)
    if(!this.room){
      this.exp=frame.exp
      this.field.expose(frame.exp)
    }
  }
  snapshot(){return poseOf(this.camera,this.exp)}
  cancelTween(){
    const current=this.tween
    this.tween=null
    current?.resolve(false)
  }
  fly(goal,ms=1450,arc=0,update){
    this.cancelTween()
    const initial=this.snapshot()
    this.velocity.setScalar(0)
    if(!ms){this.place(goal);update?.(1);return Promise.resolve(true)}
    return new Promise(resolve=>{
      this.tween={start:performance.now(),initial,goal,duration:this.reduced?Math.min(ms,280):ms,arc,update,resolve}
    })
  }
  tickTween(t){
    const {start,initial,goal,arc,duration,resolve,update}=this.tween
    const u=clamp((t-start)/duration,0,1)
    this.place(interpolate(initial,goal,ease(u),arc))
    update?.(u)
    if(u>=1){this.tween=null;resolve(true)}
  }
  async capture(i=this.home,ms=1600){
    if(this.room||this.busy||!this.views[i])return false
    if(this.views[i].kind==='street'){
      for(const id of this.street.keys())if(this.envelope.street.get(id)===i)return this.toStreet(id,ms)
      return false
    }
    this.interrupt()
    this.mode='air'
    this.originCapture=i
    return this.fly(this.envelope.poses[i],ms,ms?5:0)
  }
  async toStreet(id,ms=1760){
    const anchor=this.street.get(id)
    if(!anchor||!this.live||this.room||this.busy)return false
    this.interrupt()
    this.keys.clear()
    this.mode='air'
    this.foot=null
    this.savedFoot=null
    const goal=cameraCrop(anchor,this.camera.aspect)
    if(!await this.fly(goal,ms,ms?4:0))return false
    this.anchor=anchor
    this.mode='street'
    this.staticFrame=false
    this.place(cameraCrop(anchor,this.camera.aspect,goal))
    return true
  }
  streetFoot(anchor){
    const pos=anchor.pose.p.clone().addScaledVector(UP,-eye)
    const foot=this.collider.landing(pos.toArray(),.36)
    return foot&&Math.abs(foot.y-pos.y)<.22?foot:null
  }
  focus(id){
    if(this.room||this.busy)return
    this.interrupt()
    const p=this.park.pois[id]?.three_pos??this.park.nodes[id]?.three
    if(!p)return
    this.mode='air'
    return this.fly(this.envelope.focus(p,DOORS[id]?88:103),1800,6)
  }
  frameRoute(route=this.route){
    if(!route?.nodes.length||this.room||this.busy)return
    this.interrupt()
    this.mode='air'
    const nodes=route.nodes.map(id=>this.park.nodes[id].three)
    return this.fly(this.envelope.frameTrack(nodes,this.camera.aspect),1340,9)
  }
  interrupt(){
    if(this.busy)return
    this.cancelTween()
    this.inFlight=null
    if(this.nav?.active){
      this.nav.active=false
      this.nav.paused=true
      this.emit('paused',this.nav)
    }
  }
  nearest(){
    const here=this.mode==='street'?this.anchor.pose.p:this.foot
    if(!here)return INGRESS
    const ground=Object.values(this.park.nodes).filter(p=>!p.indoor)
    return this.park.nearest(here.toArray(),ground).id
  }
  findLanding(id){
    const node=this.park.nodes[this.park.pois[id]?.nearest_nav_node??id]
    if(!node)return null
    return this.collider.landing(node.three,DOORS[id]?3.6:5)
  }
  async land(id=null,keepHeading=false,ms=1790){
    if(!this.live||this.room||this.busy)return false
    this.interrupt()
    const saved=id?null:this.savedFoot
    let foot=saved?.p
    if(!foot&&id)foot=this.findLanding(id)
    const aim=this.centerHit()
    if(!foot&&!id&&aim)foot=this.collider.landing(aim.toArray(),2.25)
    if(!foot&&!id&&!aim)foot=this.findLanding(this.nearest())
    if(!foot){
      this.emit('notice','这里没有可核验的落脚面，可从航拍视角继续浏览')
      if(id)this.focus(id)
      return false
    }
    let bearing=this.camera.getWorldDirection(V())
    const target=this.park.pois[id]?.three_pos
    if(target&&!keepHeading)bearing=direction(foot,xyz(target))
    const goal=groundPose(foot,bearing)
    if(saved)goal.q.copy(saved.q)
    const done=await this.fly(goal,ms,1.4)
    if(done){
      this.foot=foot.clone()
      this.savedFoot=null
      this.mode='walk'
      this.emit('landed',id)
    }
    return done
  }
  lift(){
    if(!this.live||this.room||this.busy)return
    if(this.mode==='street'){
      this.interrupt()
      this.mode='air'
      return this.fly(this.envelope.focus(this.anchor.pose.p,80),1630,6)
    }
    if(this.mode!=='walk')return this.land()
    this.interrupt()
    const pos=this.foot.clone(),q=this.camera.quaternion.clone()
    this.savedFoot={p:pos,q}
    const dir=this.camera.getWorldDirection(V()).setY(0).normalize()
    const lookAt=pos.clone().addScaledVector(dir,6)
    this.mode='air'
    return this.fly(pose(pos.clone().addScaledVector(dir,-43).addScaledVector(UP,48),lookAt,50),1800)
  }
  rayAt(x,y){
    this.cursor.set(x,y)
    this.ray.setFromCamera(this.cursor,this.camera)
    return this.ray.ray
  }
  groundPoint(ray){
    const hit=this.collider?.pick(ray)
    if(hit)return hit.point
    if(ray.direction.y<-.025)return ray.at(Math.min(600,Math.max(1,-ray.origin.y/ray.direction.y)),V())
    return null
  }
  centerHit(){return this.groundPoint(this.rayAt(0,0))}
  pick(ray){
    if(!this.live||this.busy||this.room)return
    const item=this.collider.pick(ray)
    if(!item){this.emit('notice','这里没有重建表面');return null}
    const poi=this.park.nearestStop(item.point.toArray(),25)
    if(poi)this.emit('select',poi.id,item.point)
    else this.emit('inspect',item.point,this.collider.at(item.point.x,item.point.z))
    return poi?.id
  }
  projected(v){
    const p=xyz(v)
    const delta=p.clone().sub(this.camera.position)
    const distance=delta.length()
    if(delta.dot(this.camera.getWorldDirection(V()))<=0)return null
    p.project(this.camera)
    if(Math.abs(p.x)>1.03||Math.abs(p.y)>1.03||p.z>1)return null
    return {x:(1+p.x)*.5*this.canvas.clientWidth,y:(1-p.y)*.5*this.canvas.clientHeight,distance}
  }
  setRoute(route){
    this.interrupt()
    const track=this.layers.show(route)
    this.route=route
    this.nav=route&&track?.length?{route,track,s:0,active:false,paused:false,kind:'preview',speed:1}:null
    return track
  }
  async lead(speed=1){
    const n=this.nav
    if(!n||this.room||this.busy)return
    this.interrupt()
    n.speed=speed
    n.active=true
    n.paused=false
    const start=n.track.at(n.s)
    const ahead=n.track.at(n.s+4)
    const landing=this.collider.landing(start.point.toArray(),1.1)
    const walk=landing&&start.measured&&speed<=2
    n.kind=walk?'walk':'escort'
    this.mode='air'
    const goal=walk?groundPose(landing,direction(start.point,ahead.point)):this.escortFrame(n)
    this.emit('navigation',n)
    const done=await this.fly(goal,1960,4)
    if(!done||this.nav!==n)return
    if(walk){this.foot=landing;this.mode='walk'}
  }
  escortFrame(n){
    const p=n.track.at(n.s).point
    const a=n.track.at(n.s-5).point,b=n.track.at(n.s+10).point
    const delta=direction(a,b)
    if(delta.lengthSq()<.08)delta.copy(this.camera.getWorldDirection(V())).setY(0).normalize()
    const eye=p.clone().addScaledVector(delta,-17).addScaledVector(UP,23)
    return pose(eye,p.clone().addScaledVector(delta,7),58)
  }
  moveLead(dt){
    const n=this.nav
    if(!n?.active)return
    const ds=(n.kind==='walk'?1.46:4.4)*n.speed*dt
    const at=Math.min(n.track.length,n.s+ds)
    const sample=n.track.at(at)
    if(n.kind==='walk'){
      const delta=sample.point.clone().sub(this.foot).setY(0)
      delta.clampLength(0,ds*1.35)
      const trial=this.collider.step(this.foot,delta)
      if(trial.blocked||!sample.measured){
        if(trial.blocked==='closed'){
          this.interrupt()
          this.emit('reroute',n)
          return
        }
        // No continuation is represented as a successful physical step.
        // Move to an explicitly identified aerial preview across the gap.
        n.kind='escort'
        this.mode='air'
        this.emit('notice','连续地面不足，已切换为沿线空中预览')
        this.emit('navigation',n)
        this.fly(this.escortFrame(n),1350)
        return
      }
      this.foot=trial.point
      const forward=direction(this.foot,n.track.at(at+3.5).point)
      const frame=groundPose(this.foot,forward)
      this.camera.quaternion.slerp(frame.q,1-Math.exp(-4.4*dt))
      this.head(this.foot,dt)
    }else{
      this.place(interpolate(this.snapshot(),this.escortFrame(n),1-Math.exp(-3.4*dt)))
    }
    n.s=at
    this.layers.progress(at)
    if(at>=n.track.length){
      n.active=false
      n.arrived=true
      this.emit('arrived',n)
    }
  }
  head(p,dt){
    const y=this.camera.position.y
    this.camera.position.copy(p)
    this.camera.position.y=T.MathUtils.damp(y,p.y+eye,13,dt)
  }
  controls(){
    window.addEventListener('resize',()=>this.resize())
    this.canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault()
      this.emit('error','显存不足或图形上下文丢失，请关闭其他 3D 页面后重载')
    })
    window.addEventListener('blur',()=>{this.keys.clear();this.velocity.setScalar(0)})
    window.addEventListener('keydown',e=>{
      if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return
      if(!keyMap[e.code]||this.busy)return
      e.preventDefault()
      this.key(keyMap[e.code],true)
    })
    window.addEventListener('keyup',e=>this.key(keyMap[e.code],false))
    const pointers=new Map(),el=this.canvas
    let anchor,down,priorDistance
    const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
    el.addEventListener('contextmenu',e=>e.preventDefault())
    el.addEventListener('pointerdown',e=>{
      if(!this.field||this.busy)return
      el.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
      down={x:e.clientX,y:e.clientY,moved:pointers.size>1,button:e.button}
      if(pointers.size===2)priorDistance=distance()
      anchor=this.centerHit()
    })
    el.addEventListener('pointermove',e=>{
      if(!pointers.has(e.pointerId)||this.busy||!down)return
      const prev=pointers.get(e.pointerId),dx=e.clientX-prev.x,dy=e.clientY-prev.y
      prev.x=e.clientX;prev.y=e.clientY
      if(!down.moved&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<3)return
      down.moved=true
      this.interrupt()
      if(pointers.size===2){
        const r=distance()
        this.zoom(2*Math.log((priorDistance+1)/(r+1)),0,0)
        priorDistance=r
        return
      }
      const frame=this.snapshot(),k=2.7/Math.max(500,el.clientHeight)
      if(this.mode==='air'&&anchor){
        if(down.button===2||e.shiftKey){
          const right=V(1,0,0).applyQuaternion(frame.q).setY(0).normalize()
          const up=UP.clone().applyQuaternion(frame.q).setY(0).normalize()
          const scale=2*frame.p.distanceTo(anchor)*Math.tan(degToRad(frame.fov/2))/el.clientHeight
          const shift=right.multiplyScalar(-dx*scale).addScaledVector(up,dy*scale)
          frame.p.add(shift);anchor.add(shift)
        }else orbit(frame,anchor,dx*k,dy*k)
        this.envelope.guard(frame)
      }else rotateFrame(frame,dx*k,dy*k,this.mode!=='air')
      this.place(this.mode==='street'?cameraCrop(this.anchor,this.camera.aspect,frame):frame)
    })
    const end=e=>{
      if(!pointers.delete(e.pointerId))return
      if(!down?.moved&&e.type==='pointerup'&&e.button===0&&!this.busy&&down){
        const b=el.getBoundingClientRect()
        this.pick(this.rayAt(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height))
      }
      if(!pointers.size)down=null
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,end)
    el.addEventListener('wheel',e=>{
      if(!this.field||this.busy)return
      e.preventDefault()
      const rect=el.getBoundingClientRect()
      this.interrupt()
      this.zoom(clamp(e.deltaY*.0012,-.45,.45),2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height)
    },{passive:false})
  }
  key(name,on){
    if(!name)return
    if(!on){this.keys.delete(name);return}
    if((!this.live&&!this.sceneOnly)||this.busy)return
    this.interrupt()
    this.keys.add(name)
  }
  zoom(delta,x,y){
    const frame=this.snapshot()
    const target=this.mode==='air'&&this.groundPoint(this.rayAt(x,y))
    if(target){
      frame.p.sub(target).multiplyScalar(Math.exp(clamp(delta,-.45,.45))).add(target)
      this.envelope.guard(frame)
    }else frame.fov=clamp(frame.fov+delta*25,1,80)
    if(this.mode!=='street')frame.fov=Math.max(28,frame.fov)
    this.place(this.mode==='street'?cameraCrop(this.anchor,this.camera.aspect,frame):frame)
  }
  step(dt){
    if((!this.live&&!this.sceneOnly)||this.busy)return
    const axis=(a,b)=>Number(this.keys.has(a))-Number(this.keys.has(b))
    const speed=(this.keys.has('fast')?2.25:1)*(this.mode==='air'?Math.max(7,this.camera.position.y*.43):1.65)
    const input=V(axis('right','left'),this.mode==='air'?axis('up','down'):0,axis('forward','back'))
    if(this.renderer.xr.isPresenting){
      for(const s of this.renderer.xr.getSession().inputSources){
        const a=s.gamepad?.axes
        if(a?.length>=4){if(Math.abs(a[2])>.15)input.x+=a[2];if(Math.abs(a[3])>.15)input.z-=a[3]}
      }
      if(input.lengthSq()>.01&&this.nav?.active)this.interrupt()
    }
    if(this.mode==='street'){
      if(input.lengthSq()<.01)return
      const foot=this.streetFoot(this.anchor)
      if(!foot){
        if(performance.now()-(this.streetWarning??-4000)>3500){
          this.streetWarning=performance.now()
          this.emit('notice','街景机位附近缺少连续地面，可拖动查看或按 V 升空')
        }
        return
      }
      this.foot=foot
      this.mode='walk'
    }
    input.clampLength(0,1).multiplyScalar(speed)
    this.velocity.lerp(input,1-Math.exp(-13*dt))
    if(this.velocity.lengthSq()<.0002)return
    const forward=(this.renderer.xr.isPresenting?this.renderer.xr.getCamera():this.camera).getWorldDirection(V()).setY(0).normalize()
    const delta=forward.clone().multiplyScalar(this.velocity.z).addScaledVector(forward.cross(UP),this.velocity.x)
    delta.y=this.velocity.y
    delta.multiplyScalar(dt)
    if(this.room){
      const result=this.room.walk(this.camera.position,delta)
      if(result.exit){this.exit();return}
      this.camera.position.copy(result.point)
    }else if(this.mode==='walk'&&this.foot){
      const result=this.collider.step(this.foot,delta)
      if(result.blocked){
        const attempt=(x,z)=>this.collider.step(this.foot,V(x,0,z))
        const side=Math.abs(delta.x)>Math.abs(delta.z)?[attempt(delta.x,0),attempt(0,delta.z)]:
          [attempt(0,delta.z),attempt(delta.x,0)]
        const free=side.find(it=>!it.blocked&&it.point.distanceToSquared(this.foot)>.000001)
        if(free)result.point.copy(free.point)
        else if(!this.blockedAt||at(this.blockedAt)>2200){
          this.blockedAt=performance.now()
          this.emit('notice',groundWarning[result.blocked])
        }
      }
      this.foot=result.point
      this.head(this.foot,dt)
    }else{
      const frame=this.snapshot()
      frame.p.add(delta)
      this.place(this.envelope.guard(frame))
    }
  }
  async enter(id){
    if(this.room||this.busy||!DOORS[id]||this.park.status(id)!=='开放')return false
    this.interrupt()
    this.keys.clear()
    this.busy=true
    this.emit('busy','正在准备'+this.park.name(id))
    const original=this.snapshot(),originalMode=this.mode
    const originalFoot=this.foot?.clone()??null
    try{
      const anchor=workshopCamera(this.street,id)
      const atDoor=anchor&&this.mode==='street'&&this.anchor===anchor
      const landing=anchor?null:this.findLanding(id)
      const goal=xyz(this.park.pois[id].three_pos)
      const outside=anchor?(atDoor?original:cameraCrop(anchor,this.camera.aspect)):
        landing?groundPose(landing,direction(landing,goal)):
        this.envelope.focus(goal,69)
      if(!atDoor)await this.fly(outside,1810,4)
      // Leave the last outdoor frame on the canvas while decoding the room.
      // Release both the sort worker and its GPU atlas before starting Draco.
      this.field.dispose()
      this.renderer.renderLists.dispose()
      const room=await this.workshops.get(id)
      if(this.park.status(id)!=='开放')throw Error('工坊已暂停接待')
      this.returnPoint={outside,foot:landing,anchor,mode:anchor?'street':landing?'walk':'air'}
      this.foot=landing
      this.savedFoot=null
      this.emit('veil',true)
      await this.emit('fade')
      this.room=room
      this.mode='room'
      this.beginRoom(room)
      await nextPaint()
      this.emit('room',room)
      this.emit('busy','')
      this.emit('veil',false)
      await this.fly(this.roomPose(0),2380,0,t=>{
        room.door(smooth(clamp(t/.48,0,1))*(1-smooth(clamp((t-.72)/.28,0,1))))
      })
      room.door(0)
      this.emit('entered',id)
      return true
    }catch(e){
      this.cancelTween()
      this.room=null
      this.mode=originalMode
      this.foot=originalFoot
      this.workshops.dispose()
      this.place(original)
      await this.resumeOutside()
      this.emit('veil',false)
      this.emit('notice','无法进入工坊 · '+e.message)
      this.emit('room',null)
      console.warn(e)
      return false
    }finally{this.busy=false;this.emit('busy','')}
  }
  beginRoom(room){
    room.door(0)
    this.place(pose([0,1.58,room.depth/2+2.69],[0,1.46,-1],59))
  }
  roomPose(i){
    const [,pos,aim]=this.room.stops[i]
    return pose(pos,aim,61)
  }
  station(i){
    if(!this.room||this.busy||!this.room.stops[i])return
    this.keys.clear()
    return this.fly(this.roomPose(i),1100)
  }
  async exit(){
    if(!this.room||this.busy)return
    this.interrupt()
    this.busy=true
    this.keys.clear()
    this.velocity.setScalar(0)
    const {outside,foot,mode,anchor}=this.returnPoint
    const room=this.room
    try{
      await this.fly(pose([0,1.56,room.depth/2-1.25],[0,1.53,room.depth/2+2.7],64),930,
        0,t=>room.door(smooth(clamp((t-.60)/.4,0,1))))
      this.emit('veil',true)
      await this.emit('fade')
      this.room=null
      this.workshops.dispose()
      this.renderer.renderLists.dispose()
      // Let the room disposal promises release their textures, then present a
      // cleared frame behind the curtain before allocating the outdoor atlas.
      await Promise.resolve()
      this.renderer.clear()
      this.renderer.getContext().flush()
      await nextPaint()
      await nextPaint()
      this.foot=foot
      this.mode=mode
      this.anchor=anchor
      this.place(anchor?cameraCrop(anchor,this.camera.aspect,outside):outside)
      await this.resumeOutside()
      this.emit('room',null)
      await nextPaint()
      this.emit('veil',false)
      this.emit('exited',room.id,!!foot,mode)
    }finally{this.busy=false}
  }
  async enableXR(){
    if(!navigator.xr||!(await navigator.xr.isSessionSupported('immersive-vr')))throw Error('当前设备没有可用的 WebXR 头显')
    if(this.renderer.xr.isPresenting)return this.renderer.xr.getSession().end()
    const session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']})
    const xr=this.renderer.xr
    xr.enabled=true
    xr.setReferenceSpaceType(session.enabledFeatures?.includes('local-floor')?'local-floor':'local')
    this.usesFloor=session.enabledFeatures?.includes('local-floor')
    session.addEventListener('end',()=>{
      xr.enabled=false
      this.resize()
      this.field.previous=null
      this.emit('xr',false)
    })
    session.addEventListener('select',e=>{
      if(this.room){this.exit();return}
      const pose=e.frame.getPose(e.inputSource.targetRaySpace,xr.getReferenceSpace())
      if(!pose)return
      const m=this.xrGroup.matrixWorld.clone().multiply(new T.Matrix4().fromArray(pose.transform.matrix))
      const ray=new T.Ray(V().setFromMatrixPosition(m),V(0,0,-1).transformDirection(m))
      const id=this.pick(ray)
      if(DOORS[id])this.enter(id)
    })
    await xr.setSession(session)
    this.emit('xr',true)
  }
  eyes(){
    const xr=this.renderer.xr
    if(!xr.isPresenting)return this.camera
    const rig=this.xrGroup
    rig.position.copy(this.camera.position)
    if(this.usesFloor)rig.position.y-=eye
    rig.quaternion.copy(this.camera.quaternion)
    rig.updateMatrixWorld(true)
    xr.updateCamera(this.xrCam)
    return this.xrCam
  }
  frame(t){
    if(!this.field||this.muted||(!this.room&&this.field.disposed))return
    const dt=clamp((t-this.lastFrame)*.001,0,.065)
    if(this.lastFrame&&t>this.lastFrame)this.frames.push(t-this.lastFrame)
    this.lastFrame=t
    if(this.tween)this.tickTween(t)
    else if(!this.busy){
      if(this.nav?.active)this.moveLead(dt)
      this.step(dt)
    }
    this.camera.updateMatrixWorld(true)
    this.renderer.info.reset()
    const cam=this.eyes(),xr=this.renderer.xr
    let drew=true
    if(this.room){
      this.staticFrame=false
      this.renderer.setClearColor(0xd8d5bf)
      this.renderer.clear(true,true,true)
      this.renderer.render(this.room.scene,cam)
    }else{
      this.field.setStreetCapture(this.mode==='street'&&!xr.isPresenting)
      const revision=this.field.update(xr.isPresenting?xr.getCamera():cam,this.quality)
      // Keep the last composited canvas when nothing has changed. An idle tab
      // should not continuously rasterise millions of identical ellipsoids.
      const stationary=!xr.isPresenting&&!this.busy&&!this.tween&&!this.nav?.active&&
        !this.layers?.scene.children.length&&!this.field.pending&&this.field.stats.complete&&
        this.field.stats.revision===revision
      drew=!stationary||!this.staticFrame||!cam.matrixWorld.equals(this.previousWorld)||
        !cam.projectionMatrix.equals(this.previousProjection)
      if(drew){
        this.field.draw(cam)
        this.layers?.render(this.renderer,cam,t*.001,this.mode==='air'&&!xr.isPresenting)
        this.previousWorld.copy(cam.matrixWorld)
        this.previousProjection.copy(cam.projectionMatrix)
      }
      this.staticFrame=stationary
      if(!this.firstDraw&&this.field.stats.draw>0){
        this.firstDraw=true
        this.emit('paint')
      }
    }
    if(drew)this.drawnFrames++
    this.frameCount++
    if(!this.statsAt||t-this.statsAt>570){
      const span=this.frames.reduce((a,b)=>a+b,0)
      this.metrics={fps:span?1000*this.drawnFrames/span:0,frames:this.frameCount,idle:this.staticFrame&&!drew,
        heading:heading(this.camera),draw:this.field.stats.draw,ms:this.field.stats.ms,
        calls:this.renderer.info.render.calls,mode:this.mode}
      this.statsAt=t
      this.frames.length=0
      this.drawnFrames=0
      this.emit('metrics',this.metrics)
    }
    if(!this.overlayAt||t-this.overlayAt>45){this.overlayAt=t;this.emit('labels')}
    this.emit('frame',t)
  }
  dispose(){
    this.renderer.setAnimationLoop(null)
    this.field?.dispose()
    this.workshops?.dispose()
    this.renderer.dispose()
  }
}

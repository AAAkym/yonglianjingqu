import * as T from 'three'
import {matches} from './places.mjs'
import {merchants} from '../merchants.mjs'

// Read the actual transforms before meshes are batched. Each sign sits on the outer
// face of its own plaque, with the original building, doors and collisions intact.
export function attachPlaques(engine,root){
  const seats=new Map()
  root.updateMatrixWorld(true)
  engine.pickTargets=[]
  root.traverse(mesh=>{
    if(!mesh.isMesh)return
    const name=(mesh.parent?.name||'')+' '+mesh.name
    const id=name.match(/(?:^| )([ASWCFGP]\d\d)_/)?.[1]
    if(!id||!engine.park.pois[id]?.is_public)return
    const b=mesh.geometry.boundingBox?.clone()?.applyMatrix4(mesh.matrixWorld)
    if(!b||b.max.y<1||b.getSize(new T.Vector3()).length()>79)return
    mesh.userData.pickId=id
  })
  const trim=new T.MeshStandardMaterial({color:0xa6793b,roughness:.54,metalness:.32})
  const wood=new T.MeshStandardMaterial({color:0x311f17,roughness:.81})
  const box=new T.BoxGeometry(1,1,1)
  function bar(group,name,mat,w,h,d,x,y,z){
    const part=new T.Mesh(box,mat)
    part.name=name;part.position.set(x,y,z);part.scale.set(w,h,d)
    part.receiveShadow=true;group.add(part)
  }
  for(const id of Object.keys(merchants)){
    const plaque=root.getObjectByName(id+'_Gilt_Plaque_'+id)
    if(!plaque)continue
    const local=plaque.matrixWorld.clone().invert(),bounds=new T.Box3()
    plaque.traverse(part=>{
      if(!part.isMesh)return
      if(!part.geometry.boundingBox)part.geometry.computeBoundingBox()
      bounds.union(part.geometry.boundingBox.clone().applyMatrix4(local.clone().multiply(part.matrixWorld)))
    })
    if(bounds.isEmpty())continue
    const scale=plaque.getWorldScale(new T.Vector3())
    const dims=bounds.getSize(new T.Vector3()).multiply(scale)
    const g=new T.Group(),w=dims.x-.12,h=dims.y-.1
    g.name='游园门匾 · '+id
    plaque.getWorldPosition(g.position);plaque.getWorldQuaternion(g.quaternion)
    const normal=new T.Vector3(0,0,1).applyQuaternion(g.quaternion)
    seats.set(id,{center:g.position.clone(),normal})
    g.translateZ(bounds.max.z*scale.z+.012)
    bar(g,'榫接匾框',wood,w+.065,h+.065,.055,0,0,0)
    for(const side of [-1,1]){
      bar(g,'铜压条',trim,w+.02,.014,.014,0,side*(h*.5+.005),.04)
      bar(g,'铜封边',trim,.018,h,.014,side*(w*.5+.006),0,.04)
    }
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=288
    const ctx=canvas.getContext('2d'),name=engine.park.pois[id].name
    const base=ctx.createLinearGradient(0,0,0,288)
    base.addColorStop(0,'#251911');base.addColorStop(.4,'#34241e');base.addColorStop(1,'#201918')
    ctx.fillStyle=base;ctx.fillRect(0,0,768,288)
    for(let i=0;i<160;i++){
      ctx.strokeStyle='rgba(177,124,73,'+(.02+.042*Math.sin(i*4)**2)+')'
      ctx.beginPath();ctx.moveTo(0,i*1.85)
      ctx.bezierCurveTo(205,i*1.85+Math.cos(i*.04)*21,462,i*1.85-12,768,i*1.85);ctx.stroke()
    }
    ctx.strokeStyle='#af844e';ctx.lineWidth=2;ctx.strokeRect(13,13,742,262)
    for(const dx of [22,699]){
      for(let y=24;y<246;y+=43)ctx.strokeRect(dx,y,44,36)
      ctx.strokeRect(dx+5,20,34,248)
    }
    ctx.font='600 '+Math.min(157,Math.floor(555/name.length))+'px KaiTi, STKaiti, SimSun, serif'
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillStyle='#6f4220';ctx.fillText(name,386,150,574)
    const gold=ctx.createLinearGradient(0,60,0,226)
    gold.addColorStop(0,'#ffedac');gold.addColorStop(.5,'#e7bf71');gold.addColorStop(1,'#c08e4c')
    ctx.fillStyle=gold;ctx.fillText(name,384,145,574)
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
    face.position.z=.033;g.add(face);g.userData.noCollision=true
    g.traverse(o=>{if(o.isMesh){o.userData.pickId=id;engine.pickTargets.push(o)}})
    engine.scene.add(g)
  }
  engine.plaques=seats
}
export function lookAtPlace(app,item,instant=false){
  const {walk,engine}=app
  const seat=engine.plaques?.get(item.id)
  const aim=seat?seat.center.clone():new T.Vector3(...item.anchor)
  const offset=seat?seat.normal.clone().multiplyScalar(item.id==='S09'?25:14):new T.Vector3(-24,0,32)
  if(!seat&&!item.shop)offset.multiplyScalar(1.65)
  aim.y=seat?Math.max(2.9,aim.y-.7):aim.y+1
  offset.y=seat?2.6:item.shop?23:44
  if(item.id==='S02'&&seat){
    offset.copy(seat.normal).multiplyScalar(8.05)
    offset.addScaledVector(new T.Vector3(seat.normal.z,0,-seat.normal.x),1.6)
    offset.y=-1.11
  }
  if(item.id==='S08'&&seat)offset.multiplyScalar(1.28)
  if(engine.camera.aspect<.86)offset.multiplyScalar(item.id==='S02'?1.09:1.28)
  const eye=aim.clone().add(offset)
  walk.stop();walk.demo=0;app.select=item.id
  if(item.id==='W07'||item.id==='S09')return app.sceneView(item.id==='W07'?'water':'theatre',instant)
  walk.fly(eye,aim,seat?53:49,instant||matchMedia('(prefers-reduced-motion: reduce)').matches?0:1.16)
}
export function projectLabels(g){
  const {engine,walk,labels}=g.app,cam=engine.camera,fp=walk.mode==='fp'
  const now=performance.now()
  if(now-(g.lastPins||0)<38)return
  g.lastPins=now
  const sheet=g.sheet.hidden?null:g.sheet.getBoundingClientRect()
  const list=[],shown=new Set(),taken=[]
  const eye=cam.position,ray=new T.Ray(),v=new T.Vector3()
  if(!walk.still&&!walk.ops)for(const item of labels){
    const id=item.p.id,place=g.book.get(id)
    if(!place||g.paths.unavailable.has(id)||id!==g.focus&&!g.state.stops.includes(id)&&!matches(place,g.filter))continue
    const priority=id===g.focus?0:g.state.stops.includes(id)?1:place.shop?2:place.featured?3:4
    const pos=item.point.fromArray(place.anchor)
    pos.y+=place.shop ? .65 : place.service ? 1.3 : 5.1
    const d=eye.distanceTo(pos)
    if(fp&&(!place.shop&&priority>1&&g.filter==='all'||d>48||d<2)||d>240&&priority>3&&g.filter==='all')continue
    if(!fp&&d>330&&priority===2&&!place.featured&&g.filter==='all')continue
    const p=v.copy(pos).project(cam)
    const x=Math.round((p.x+1)*innerWidth*.5),y=Math.round((1-p.y)*innerHeight*.5)
    if(x>innerWidth-165&&y>innerHeight*.4-120&&y<innerHeight*.4+195)continue
    if(Math.abs(p.z)>1||x<75||x>innerWidth-78||y<150||y>innerHeight-100)continue
    if(y<185&&g.filter!=='all'||sheet&&x>sheet.left-85&&x<sheet.right+85&&y>=sheet.top-12&&y<sheet.bottom+66)continue
    if(fp||d<58&&priority>0||place.shop&&d<52){
      const seat=engine.plaques.get(id)
      if(seat&&v.copy(eye).sub(pos).dot(seat.normal)<0)continue
      ray.origin.copy(eye);ray.direction.copy(pos).sub(eye).normalize()
      if(engine.ground.bvh.raycastFirst(ray,T.DoubleSide,.22,d-1.15))continue
    }
    list.push({item,x,y,priority,r:priority*1000+d,place})
  }
  for(const {item,x,y,priority,place} of list.sort((a,b)=>a.r-b.r)){
    if(taken.some(([a,b])=>Math.abs(a-x)<162&&Math.abs(b-y)<85))continue
    const b=item.b;b.style.transform='translate3d('+x+'px,'+y+'px,0)'
    b.classList.toggle('focus',priority<2)
    if(!b.dataset.guide){
      b.dataset.guide=place.kind;b.firstElementChild.textContent=place.name
      if(place.shop||place.service){const kind=document.createElement('small');kind.textContent=place.service?'图示':place.kind;b.firstElementChild.prepend(kind)}
    }
    b.hidden=false;shown.add(b);taken.push([x,y])
    if(shown.size>=(innerWidth<700?3:fp?4:8))break
  }
  for(const {b} of labels)if(!shown.has(b))b.hidden=true
}

// Use original named model bounds captured before draw-call batching. A short tap
// is distinct from an orbit drag. Never infer the visitor's position from a pick.
export function bindBuildings(g){
  const {engine,walk}=g.app,canvas=engine.renderer.domElement
  const ray=new T.Raycaster()
  ray.layers.enableAll()
  engine.root.traverse(o=>{if(o.isMesh&&o.userData.pickId)engine.pickTargets.push(o)})
  let start
  canvas.addEventListener('pointerdown',e=>{
    start=e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY,t:performance.now()}:null
  })
  canvas.addEventListener('pointercancel',()=>start=null)
  canvas.addEventListener('pointerup',e=>{
    if(!start||document.pointerLockElement||walk.still||!e.isPrimary||g.app.clean||g.surface!=='mesh'||performance.now()-start.t>500||Math.hypot(e.clientX-start.x,e.clientY-start.y)>6)return
    start=null
    const rect=canvas.getBoundingClientRect()
    ray.setFromCamera({x:(e.clientX-rect.left)*2/rect.width-1,y:1-(e.clientY-rect.top)*2/rect.height},engine.camera)
    const hit=ray.intersectObjects(engine.pickTargets,false).find(x=>x.object.visible&&x.distance>.35)
    if(!hit)return
    const pick=hit.object.userData.pickId
    if(!g.book.has(pick)||!matches(g.book.get(pick),g.filter))return
    if(!engine.ground.bvh.raycastFirst(ray.ray,T.DoubleSide,.24,hit.distance-.4))g.detail(pick)
  })
}
export function walkAt(g){
 const {walk,engine}=g.app
 if(walk.mode==='fp'&&!walk.still){walk.setView('god');return}
 const id=g.focus||g.state.start,place=g.book.get(id)
 if(!place||g.paths.unavailable.has(id))return g.toast('请先选一个可达的地点。')
 const indoor=walk.still&&place.indoor
 const node=indoor?g.app.park.pois[id].nearest_nav_node:place.node
 if(!walk.teleport(node))return g.toast('此处暂无合适的步行落点，请用俯瞰视角。')
 const dir=new T.Vector3(...place.anchor).sub(walk.pos)
 if(indoor){
   const door=engine.park.nodes[place.node].three
   dir.copy(walk.pos).sub(new T.Vector3(...door))
 }
 if(Math.hypot(dir.x,dir.z)>1){
  walk.yaw=Math.atan2(-dir.x,-dir.z)
  walk.pitch=place.indoor&&!indoor ? .08 : -.035
 }
 g.toast('步行预览 · '+engine.park.nodes[node].label+'，拖动环顾')
}

// In the export the last bay of the art gallery intersects the wine entrance.
// Shorten the arcade around the far post, then turn it slightly into the yard.
// Apply exactly the same transform to roof, frame, posts and their colliders.
export function fitGallery(root){
  let count=0
  root.traverse(o=>{
    const label=o.userData.name||o.name
    if(!/^S08_(?:Courtyard_colonnade\.?001|(?:Flying_corners_and_drip_tiles|Exposed_eave_rafters|Pan_and_roll_tiles)\.?005)$/.test(label))return
    if(Math.abs(o.position.x-149.75)>.01||Math.abs(o.position.z+24.1)>.02)return
    o.translateX(-8.625)
    o.rotateY(.157)
    o.scale.x*=.68
    o.translateX(8.625*.68)
    count++
  })
  return count
}

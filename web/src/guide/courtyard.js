import * as T from 'three'

// Thin dressing for the gaps between the old paving and shopfronts. Existing
// paving at y=.50 and the actual walkable collision surfaces are preserved.
function slateTexture(){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=512
 const c=canvas.getContext('2d')
 let state=78
 const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 c.fillStyle='#686956';c.fillRect(0,0,512,512)
 for(let r=0;r<9;r++)for(let k=-1;k<4;k++){
  const x=k*128+(r%2)*64,y=r*64
  c.fillStyle=['#aaa999','#aba794','#a2a290','#a0a08f','#aaa795'][Math.floor(random()*5)]
  c.fillRect(x+1,y+1,126,62)
  c.fillStyle='#fafae361';c.fillRect(x+2,y+1,124,1);c.fillRect(x+1,y+2,1,59)
  c.fillStyle='#25352840';c.fillRect(x+126,y+3,1,58);c.fillRect(x+1,y+62,124,1)
 }
 for(let k=0;k<35500;k++){
  c.fillStyle=k%2?'#f4f4ec30':'#26382e24'
  c.fillRect(Math.floor(random()*512),Math.floor(random()*512),1+(k%3),1)
 }
 for(const x of [0,486]){
  c.fillStyle='#646556';c.fillRect(x,0,26,512)
  for(let i=0;i<4;i++){c.fillStyle='#8f9181';c.fillRect(x+1,i*128+1,24,126)}
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.wrapT=T.RepeatWrapping;map.anisotropy=4
 return map
}
function ribbon(park,edge,y,material){
 const points=[park.nodes[edge.from].three,...(edge.via||[]),park.nodes[edge.to].three].map(a=>new T.Vector3(a[0],y,a[2]))
 const xyz=[],uv=[],index=[]
 let d=0
 for(let i=0;i<points.length;i++){
  const here=points[i],prev=points[i-1],next=points[i+1]
  const a=prev?here.clone().sub(prev).normalize():null
  const b=next?next.clone().sub(here).normalize():null
  const axis=a&&b?a.clone().add(b).normalize():a||b
  const w=1.06/Math.max(.7,axis.dot(b||a))
  if(prev)d+=here.distanceTo(prev)
  for(const s of [-1,1]){
    xyz.push(here.x-axis.z*w*s,y,here.z+axis.x*w*s)
    uv.push((s+1)/2,d/2.12)
  }
  if(i){const k=i*2;index.push(k-2,k-1,k,k,k-1,k+1)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
 const path=new T.Mesh(g,material)
 path.name='作坊巷 · 青石接路';path.receiveShadow=true
 return path
}
function signFace(id,title,left){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=176
 const c=canvas.getContext('2d')
 c.fillStyle='#4a2b1b';c.fillRect(0,0,768,176)
 c.strokeStyle='#bc9457';c.lineWidth=4;c.strokeRect(10,10,748,156)
 c.fillStyle='#fae7b1';c.textAlign='center';c.textBaseline='middle'
 c.font='600 95px KaiTi,STKaiti,SimSun,serif'
 c.fillText(title,384,91,420)
 c.save()
 if(!left){c.translate(768,0);c.scale(-1,1)}
 c.strokeStyle='#f8dfaa';c.lineWidth=9;c.lineJoin='round';c.lineCap='round'
 c.beginPath();c.moveTo(102,53);c.lineTo(59,88);c.lineTo(102,123);c.moveTo(60,88);c.lineTo(171,88);c.stroke()
 c.restore()
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const face=new T.Mesh(new T.PlaneGeometry(1.94,.448),new T.MeshBasicMaterial({map,toneMapped:false}))
 face.userData.pickId=id;face.position.z=.066
 return face
}
export function courtyard(engine){
 const {park,scene}=engine
 const layer=new T.Group()
 layer.name='作坊街导视'
 const stone=new T.MeshLambertMaterial({map:slateTexture(),side:T.DoubleSide})
 const edges=park.adj.WORKSHOP_TOFU_DOOR.filter(e=>e.via||e.to==='WORKSHOP_OPERA')
 for(const [i,e] of edges.entries())layer.add(ribbon(park,e,.463+i*.004,stone))
 const marker=new T.Group()
 marker.position.set(118.75,.45,-33.68);marker.rotation.y=-.48
 const wood=new T.MeshLambertMaterial({color:0x55331d})
 const post=new T.Mesh(new T.BoxGeometry(.135,2.8,.135),wood)
 post.position.set(0,1.4,-.1)
 post.castShadow=true
 marker.add(post)
 for(const [id,name,left,y] of [['S09','戏楼广场',true,2.38],['S02','酒 坊',false,1.88]]){
   const timber=new T.Mesh(new T.BoxGeometry(2,.492,.12),wood)
   timber.position.y=y;timber.castShadow=true
   const face=signFace(id,name,left)
   face.position.y=y
   engine.pickTargets.push(face)
   marker.add(timber,face)
 }
 layer.add(marker)
 scene.add(layer)
}

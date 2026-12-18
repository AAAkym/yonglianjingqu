import * as T from 'three'
import {btn,esc} from './ui.js'
export {moments} from './exhibits.mjs'
import {moments} from './exhibits.mjs'

export function craftBoards(engine,root){
 const stands=[]
 root.traverse(o=>{
  const label=o.userData.name||o.name
  if(/^S0[12]_Timber_menu(?:\.?001)?$/.test(label)&&o.position.length()>20)stands.push(o)
  if(/^S0[12]_Inscription_.*(?:元|票|券)/.test(label))o.visible=false
 })
 const tex=new Map()
 for(const stand of stands){
   const id=stand.name.slice(0,3)
   if(!tex.has(id)){
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=544
    const c=canvas.getContext('2d')
    c.fillStyle='#f6e8c9';c.fillRect(0,0,512,544)
    c.fillStyle='#762d19';c.fillRect(0,0,512,116)
    c.fillStyle='#f5dfad';c.font='bold 62px KaiTi,STKaiti,serif';c.textAlign='center'
    c.fillText(id==='S01'?'石磨豆腐':'花露酿造',256,81)
    c.strokeStyle='#96653f';c.lineWidth=4
    c.strokeRect(10,10,492,524)
    for(const [i,title] of (id==='S01'?['石磨制浆','柴火煮浆','包布压制']:['灶上木甑','凝露入瓮','红绸封坛']).entries()){
      c.textAlign='left';c.fillStyle='#803820';c.font='40px SimSun,serif';c.fillText(['壹','贰','叁'][i],66,203+i*94)
      c.fillStyle='#312117';c.font='bold 56px KaiTi,STKaiti,serif';c.fillText(title,166,208+i*94)
    }
    c.fillStyle='#194535';c.textAlign='center';c.font='bold 41px SimSun,serif';c.fillText('导览门牌  '+id,256,485)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    tex.set(id,new T.MeshBasicMaterial({map,toneMapped:false}))
   }
   const o=new T.Mesh(new T.PlaneGeometry(1.14,1.205),tex.get(id))
   o.position.set(0,1.636,.102);o.userData.noCollision=true;o.userData.pickId=id
   stand.add(o)
 }
 root.updateMatrixWorld(true)
 engine.craftBoards=stands.length
}
export function craftMoment(g,id,step=0){
 const {app}=g,{walk,engine}=app
 const [title,description,target]=moments[id][step]
 const box=document.getElementById('yl-moment')
 if(!box)return
 box.hidden=false
 g.moment={id,step}
 box.innerHTML='<div class="yl-storyhead"><small>'+esc(g.name(id))+' · '+(step+1)+' / 3</small>'+
  btn('endMoment','','bare','close','aria-label="结束看点"')+'</div>'+
  '<b>'+title+'</b><p>'+esc(description)+'</p><div class="yl-chips">'+moments[id].map(([t],n)=>
    btn('moment:'+n,t,'','','aria-pressed="'+(n===step)+'"')).join('')+'</div>'+
  '<div class="yl-row">'+btn('sound:'+id,g.playing===id?'暂停讲解':'听讲解','','voice')+
  (step<2?btn('moment:'+(step+1),'下一处','solid','arrow'):btn('nextCraft:'+id,id==='S09'?'回看三站':'下一站','solid','arrow'))+'</div>'
 const aim=new T.Vector3(...target)
 const room=engine.park.rooms[id]
 let eye
 if(room){
   const center=new T.Vector3(...room.three_pos)
   const door=new T.Vector3(...engine.park.nodes[g.book.get(id).node].three)
   const dir=center.clone().sub(door).setY(0).normalize()
   eye=center.addScaledVector(dir,-.85)
   eye.y+=walk.fpHeight+.26
 }else{
   const seat=engine.plaques.get(id)
   if(!seat)return
   eye=seat.center.clone().addScaledVector(seat.normal,step===0?24:step===1?17:21)
   eye.y=step===2?8:3.3
 }
 const fov=(innerWidth<700?66:52)+(step===0?5:0)
 const finish=()=>walk.pose(eye.toArray(),aim.toArray(),fov)
 walk.stop();walk.demo='preview'
 walk.fly(eye,aim,fov,matchMedia('(prefers-reduced-motion: reduce)').matches?0:.84,finish)
}

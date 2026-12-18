import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { MeshBVH, StaticGeometryGenerator } from 'three-mesh-bvh'
import { capsuleHits } from './physics.mjs'

const Y=new T.Vector3(0,1,0)
const clamp=T.MathUtils.clamp
// Locations are in the baked room's own metre frame. They never substitute for
// a flight-registered doorway in the outdoor navigation graph.
const stops={
 S01:[
  ['石磨制浆',[-.14,1.49,3.52],[-1.45,.96,-.56]],
  ['青砖柴灶',[1.20,1.59,-.48],[-.10,1.08,-4.18]],
  ['木榨成形',[1.04,1.49,-1.45],[2.86,1.1,-4.08]],
  ['现磨豆花',[1.07,1.48,2.82],[3.65,.88,.98]]],
 S02:[
  ['封泥酒坛',[-.55,1.58,3.92],[-4.26,1.23,-4.62]],
  ['木甑蒸酿',[-1.36,1.57,.96],[-2.43,1.3,-2.66]],
  ['陶缸发酵',[-2.55,1.37,2.26],[-5.1,.99,-.21]],
  ['品鉴长案',[1.32,1.58,2.72],[3.46,1.12,-2.1]]],
}

// The original S01 shell left a rear opening for a cut-through to the next
// shop. These rooms have independent origins. Finish that opening inside
// the tofu scene so it never looks out into the clear colour.
function paperScreen(space,width,depth){
  const group=new T.Group()
  group.name='S01_rear_screen'
  group.position.set(-width/2+1.44,0,-depth/2+.115)
  const block=new T.BoxGeometry(1,1,1)
  const paper=new T.MeshStandardMaterial({color:0xe4cb9b,roughness:.97,emissive:0x483318})
  const wood=new T.MeshStandardMaterial({color:0x553321,roughness:.68})
  const panels=[],frames=[]
  for(const side of [-1,1]){
    const x=.57*side
    panels.push([x,1.75,0,1.14,2.19,.032])
    frames.push([x,.33,.004,1.14,.66,.052],[x,.34,.033,.91,.43,.024])
    for(const dx of [-.54,.54])frames.push([x+dx,1.42,.033,.061,2.84,.075])
    for(const y of [.10,.61,.74,2.61,2.79])frames.push([x,y,.043,1.08,.063,.057])
    for(let j=-2;j<=2;j++)frames.push([x+j*.167,1.68,.039,.021,1.84,.041])
    for(const y of [.96,1.06,1.68,2.30,2.40])frames.push([x,y,.039,1.04,.022,.041])
  }
  for(const [rows,mat] of [[panels,paper],[frames,wood]]){
    const mesh=new T.InstancedMesh(block,mat,rows.length)
    rows.forEach(([x,y,z,w,h,d],i)=>mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)))
    group.add(mesh)
  }
  space.add(group)
}

const slugs={S01:'tofu',S02:'wine'}

export class Workshops {
  constructor(base,park,lite=false){
    this.lite=lite
    this.base=base+'rooms/'
    this.park=park
    this.rooms=new Map()
    this.textures=new Map()
    this.probes=new Map()
    this.maps=new T.TextureLoader()
  }
  async library(id){
    const draco=new DRACOLoader().setDecoderPath('/draco/').setWorkerLimit(1)
    draco.preload()
    try{
      // Both workshops share the same file. Filter before loading resources so
      // that Three never decodes geometry or materials for the other building.
      const loader=new GLTFLoader().setDRACOLoader(draco).register(parser=>({
        name:'ActiveWorkshop',
        beforeRoot:()=>{
          const doc=parser.json
          for(const scene of doc.scenes){
            scene.nodes=scene.nodes.filter(i=>doc.nodes[i].name?.startsWith(id+'_'))
          }
          parser.textureLoader.setOptions?.({
            premultiplyAlpha:'none',resizeWidth:this.lite?512:1024,resizeQuality:'high'
          })
        }
      }))
      const [meta,gltf]=await Promise.all([
        fetch(this.base+'rooms.json').then(r=>r.json()),
        loader.loadAsync(this.base+'workshops.glb')
      ])
      return {meta,scene:gltf.scene}
    }finally{draco.dispose()}
  }
  dispose(){
    for(const task of this.rooms.values())task.then(room=>{
      const textures=new Set(),materials=new Set(),geometry=new Set()
      room.scene.traverse(obj=>{
        if(!obj.isMesh)return
        geometry.add(obj.geometry)
        if(obj.isInstancedMesh)obj.dispose()
        for(const material of [].concat(obj.material))materials.add(material)
      })
      for(const geo of geometry)geo.dispose()
      for(const mat of materials){
        for(const val of Object.values(mat))if(val?.isTexture)textures.add(val)
        mat.dispose()
      }
      for(const tex of textures)tex.dispose()
      for(const image of new Set([...textures].map(tex=>tex.image)))image?.close?.()
      room.bvh.geometry.dispose()
      room.scene.clear()
    },()=>{})
    for(const task of this.probes.values())task.then(probe=>probe.dispose(),()=>{})
    this.rooms.clear()
    this.textures.clear()
    this.probes.clear()
  }
  probe(slug){
    if(!this.probes.has(slug))this.probes.set(slug,new HDRLoader().loadAsync(this.base+'probe_'+slug+'_workshop.hdr').catch(e=>{
      this.probes.delete(slug);throw e
    }))
    return this.probes.get(slug)
  }
  async texture(name){
    if(!this.textures.has(name)){
      const load=typeof createImageBitmap==='function'
        ? fetch(this.base+name).then(r=>{if(!r.ok)throw Error('Room texture '+name);return r.blob()})
            .then(b=>createImageBitmap(b,{colorSpaceConversion:'none',resizeWidth:this.lite?1024:2048,resizeQuality:'high'}))
            .then(bmp=>{const map=new T.Texture(bmp);map.needsUpdate=true;return map})
        : this.maps.loadAsync(this.base+name)
      this.textures.set(name,load.then(map=>{
        map.name=name;map.channel=1;map.flipY=false;map.anisotropy=4
        map.colorSpace=name.startsWith('lm_')?T.SRGBColorSpace:T.NoColorSpace
        return map
      }))
    }
    return this.textures.get(name)
  }
  get(id){
    if(!stops[id])throw Error('此作坊暂无室内复原')
    if(!this.rooms.has(id))this.rooms.set(id,this.load(id).catch(e=>{this.rooms.delete(id);throw e}))
    return this.rooms.get(id)
  }
  async load(id){
    const slug=slugs[id]
    // Bake data is loaded only once the decoder has released its WASM heap.
    const {meta,scene:catalog}=await this.library(id)
    const probeP=slug?this.probe(slug):null
    const record=meta.rooms[id]
    const scene=new T.Scene(),space=new T.Group(),root=new T.Group()
    scene.add(space)
    space.add(root)
    const q=new T.Quaternion().fromArray(record.rotation)
    root.quaternion.copy(q).invert()
    root.position.fromArray(record.center).negate().applyQuaternion(root.quaternion)
    root.add(...catalog.children)
    const leaves=[],materials=new Map(),jobs=[]
    let baked=0
    root.traverse(obj=>{
      if(obj.name.startsWith(id+'_Open_leaf_105_')&&obj.userData.opening_degrees)
        leaves.push({obj,side:obj.name.endsWith('_L')?-1:1,open:obj.quaternion.clone()})
      if(!obj.isMesh)return
      const lm=obj.userData.lightMap??obj.parent?.userData.lightMap
      const ao=obj.userData.aoMap??obj.parent?.userData.aoMap
      const has=lm&&ao&&obj.geometry.attributes.uv1
      const original=obj.material
      const key=original.uuid+'_'+(has?lm:'')
      if(!materials.has(key)){
        const material=original.clone()
        if(has)jobs.push(Promise.all([this.texture(lm),this.texture(ao)]).then(([light,contact])=>{
          material.lightMap=light;material.aoMap=contact
          material.lightMapIntensity=lm.includes('indoor')?1.94:.93
          material.aoMapIntensity=.78
          material.needsUpdate=true
        }))
        materials.set(key,material)
      }
      if(has&&lm.includes('indoor'))baked++
      obj.material=materials.get(key)
    })
    const probe=await (probeP??this.probe(record.slug))
    await Promise.all(jobs)
    if(!baked||leaves.length!==2)throw Error('工坊门扇或 UV2 图层缺失')
    probe.mapping=T.EquirectangularReflectionMapping
    scene.environment=probe
    scene.environmentIntensity=.59
    scene.environmentRotation.y=-2*Math.atan2(q.y,q.w)
    scene.background=new T.Color(0xe4ddd0)
    scene.add(new T.HemisphereLight(0xffe7bf,0xb1a58f,.67))
    const entrance=new T.DirectionalLight(0xffe6bd,1.28)
    entrance.position.set(1,4,6)
    scene.add(entrance)
    for(const [x,y,z,w] of [[-2.3,3.12,1.25,12],[2.7,3.11,-1.86,16],[.1,2.87,4.3,9]]){
      const lamp=new T.PointLight(0xffc17c,w,7,2)
      lamp.position.set(x,y,z);scene.add(lamp)
    }
    const [w,d]=this.park.rooms[id].size_m
    if(id==='S01')paperScreen(space,w,d)
    scene.updateMatrixWorld(true)
    const generator=new StaticGeometryGenerator(root)
    generator.attributes=['position'];generator.useGroups=false
    const collision=generator.generate()
    const bvh=new MeshBVH(collision,{targetLeafSize:20})
    const door=progress=>{
      for(const leaf of leaves)leaf.obj.quaternion.copy(q).multiply(
        new T.Quaternion().setFromAxisAngle(Y,-leaf.side*progress*105*Math.PI/180))
    }
    const walk=(from,delta)=>{
      const foot=from.clone();foot.y=.055
      const n=Math.ceil(Math.max(.01,delta.length())/.13)
      for(let i=0;i<n;i++){
        const target=foot.clone().addScaledVector(delta,1/n)
        target.y=.055
        if(target.z>=d/2-.18&&Math.abs(target.x)<1.29)return {exit:true,point:from}
        if(Math.abs(target.x)>w/2-.43 || Math.abs(target.z)>d/2-.38)return {point:from,blocked:true}
        if(capsuleHits(bvh,target,.205,1.66))return {point:from,blocked:true}
        foot.copy(target)
      }
      foot.y=clamp(from.y,1.35,1.71)
      return {point:foot}
    }
    return {id,scene,root,probe,baked,leaves,door,walk,depth:d,stops:stops[id],bvh}
  }
}

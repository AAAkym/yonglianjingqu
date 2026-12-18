import * as T from 'three'
import { heat } from './park.mjs'

const colours=['#2ae1ce','#f5bc55','#9bc5ff','#e88ecd','#bcd958','#ec7950']
const attribute=(data,n)=>new T.Float32BufferAttribute(data,n)
const rgb=hex=>new T.Color(hex).convertLinearToSRGB()

// The ground track remains a layer of guidance, never the visual surface of a
// road. Only verified TSDF samples form a continuous strip. Gaps are dashes.
function ribbon(track,colour,clock,group=0) {
  const geometry=new T.BufferGeometry()
  const pos=[],along=[],side=[],support=[],normal=[],indices=[]
  const samples=track.path
  const delta=new T.Vector3()
  for(let i=0;i<samples.length;i++){
    const a=samples[Math.max(0,i-1)],b=samples[Math.min(samples.length-1,i+1)]
    delta.subVectors(b.point,a.point)
    if(delta.lengthSq()<1e-7)delta.subVectors(b.point,samples[i].point)
    delta.y=0
    delta.normalize()
    const {point:p,s,measured}=samples[i]
    for(const sign of [-1,1]){
      pos.push(p.x,p.y+.105,p.z)
      normal.push(-delta.z,0,delta.x)
      along.push(s)
      side.push(sign)
      support.push(Number(measured))
    }
    if(i){
      const at=2*i
      indices.push(at-2,at-1,at,at,at-1,at+1)
    }
  }
  geometry.setAttribute('position',attribute(pos,3))
  geometry.setAttribute('lateral',attribute(normal,3))
  geometry.setAttribute('sideSign',attribute(side,1))
  geometry.setAttribute('metres',attribute(along,1))
  geometry.setAttribute('observed',attribute(support,1))
  geometry.setIndex(indices)
  const material=new T.ShaderMaterial({
    depthWrite:false,depthTest:true,transparent:true,side:T.DoubleSide,toneMapped:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    uniforms:{clock,tint:{value:rgb(colour)},lane:{value:group}},
    vertexShader:`
      attribute vec3 lateral;
      attribute float sideSign;
      attribute float metres;
      attribute float observed;
      uniform float lane;
      varying vec3 coord;
      void main() {
        float dist=distance(cameraPosition, position);
        float halfWidth=clamp(.18+dist*.0065,.18,3.0);
        vec3 p=position+lateral*(sideSign*halfWidth+lane*min(halfWidth,.29));
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        coord=vec3(metres,sideSign,observed);
      }`,
    fragmentShader:`
      uniform float clock;
      uniform vec3 tint;
      varying vec3 coord;
      void main(){
        float s=coord.x;
        float edge=abs(coord.y);
        float a=1.-smoothstep(.66,1.,edge);
        float peak=pow(max(0.,1.-fract(s/6.-clock*.42)),5.);
        float isSolid=step(.999,coord.z);
        float pulse=smoothstep(.0,.03,fract(s/2.6))*(1.-smoothstep(.57,.63,fract(s/2.6)));
        vec3 color=mix(tint,vec3(1.),peak*.76+.15*(1.-edge));
        color=mix(color,vec3(.025,.18,.22),smoothstep(.36,.77,edge));
        gl_FragColor=vec4(color,a*mix(pulse*.84,.92,isSolid));
      }`,
  })
  material.forceSinglePass=true
  const mesh=new T.Mesh(geometry,material)
  mesh.name='导航 · 深度遮挡'
  mesh.renderOrder=4
  return mesh
}

function thermal(load,park,clock){
  const geo=new T.BufferGeometry()
  const pos=[],weight=[]
  for(const {id,people} of load){
    const [x,y,z]=park.nodes[id].three
    pos.push(x,y+1.3,z)
    weight.push(people/300)
  }
  geo.setAttribute('position',attribute(pos,3))
  geo.setAttribute('load',attribute(weight,1))
  const mat=new T.ShaderMaterial({
    uniforms:{clock},depthWrite:false,transparent:true,toneMapped:false,
    vertexShader:`
      attribute float load;
      varying float level;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp((11000.+15000.*load)/max(.1,-p.z),18.,300.);
        gl_Position=projectionMatrix*p;
        level=load;
      }`,
    fragmentShader:`
      varying float level;
      uniform float clock;
      void main(){
        float dist=length(gl_PointCoord-.5)*2.;
        float a=1.-smoothstep(.0,1.,dist);
        vec3 c=mix(vec3(.06,.87,.74),vec3(1.,.8,.22),smoothstep(.14,.5,level));
        c=mix(c,vec3(1.,.2,.09),smoothstep(.45,.95,level));
        float ring=abs(dist-fract(clock*.42));
        float alert=step(.64,level)*(1.-smoothstep(.006,.038,ring))*(1.-dist);
        gl_FragColor=vec4(c,a*a*.88+.46*alert);
      }`,
  })
  const mesh=new T.Points(geo,mat)
  mesh.name='演示模拟态 · 班级途经人数'
  return mesh
}

function marker(colour){
  const geometry=new T.RingGeometry(.58,.89,48)
  geometry.rotateX(-Math.PI/2)
  const mat=new T.MeshBasicMaterial({color:colour,transparent:true,opacity:.97,depthWrite:false,
    side:T.DoubleSide,toneMapped:false})
  const ring=new T.Mesh(geometry,mat)
  ring.renderOrder=5
  return ring
}

export class Layers {
  constructor(collider){
    this.collider=collider
    this.scene=new T.Scene()
    this.clock={value:0}
    this.routes=[]
    this.moving=[]
    this.cache=new WeakMap()
  }
  clear(){
    for(const item of this.scene.children){
      item.geometry.dispose()
      item.material.dispose()
    }
    this.scene.clear()
    this.moving=[]
    this.routes=[]
    this.pin=null
    this.track=null
    this.teams=null
  }
  path(route){
    let track=this.cache.get(route)
    if(!track){
      track=this.collider.project(route)
      this.cache.set(route,track)
    }
    return track
  }
  show(route){
    this.clear()
    if(!route)return
    const track=this.track=this.path(route)
    if(!track.length)return track
    this.routes.push(route)
    this.scene.add(ribbon(track,'#3defc2',this.clock))
    this.pin=marker(0xfaf5de)
    this.scene.add(this.pin)
    const end=marker(0xffb863)
    end.position.copy(track.at(track.length).point)
    end.position.y+=.23
    end.scale.setScalar(1.5)
    this.scene.add(end)
    this.progress(0)
    return track
  }
  progress(s){
    if(!this.track?.length)return
    this.pin.position.copy(this.track.at(s).point)
    this.pin.position.y+=.17
  }
  simulate(rows,park){
    this.clear()
    this.teams=rows
    this.scene.add(thermal(heat(rows),park,this.clock))
    const seen=new Map()
    rows.forEach(({route,team,delay},i)=>{
      const key=route.nodes.join('|')
      const track=seen.get(key)??this.path(route)
      if(!track.length)return
      const colour=colours[(team-1)%colours.length]
      if(!seen.has(key)){
        this.routes.push(route)
        this.scene.add(ribbon(track,colour,this.clock,i-.5*(rows.length-1)))
        seen.set(key,track)
      }
      const pin=marker(colour)
      this.scene.add(pin)
      this.moving.push({pin,delay,track})
    })
    this.begin=this.clock.value
  }
  render(renderer,cam,t,aerial=false){
    this.clock.value=t
    if(!this.scene.children.length)return
    const simulatedMinutes=((t-this.begin)*.8)%40
    for(const {pin,delay,track} of this.moving){
      const meters=(simulatedMinutes-delay)*65
      pin.visible=meters>=0
      pin.position.copy(track.at(meters).point)
      pin.position.y+=.42
      pin.scale.setScalar(2.65)
    }
    if(this.pin)this.pin.scale.setScalar(1+.22*Math.sin(t*3))
    renderer.clearDepth()
    // In aerial views the itinerary is a map overlay. On foot surfaces occlude it.
    if(!aerial||!this.track)renderer.render(this.collider.depthScene,cam)
    renderer.render(this.scene,cam)
  }
}

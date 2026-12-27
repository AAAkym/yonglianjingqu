import {PageUploads} from './detail.mjs'
import {
  Color, Data3DTexture, DataArrayTexture, DynamicDrawUsage, Float32BufferAttribute, GLSL3,
  BufferGeometry, WebGLRenderTarget, HalfFloatType, NearestFilter,
  InstancedBufferAttribute, InstancedBufferGeometry, IntType, Matrix4, Mesh,
  RawShaderMaterial, RGBAIntegerFormat, Scene, SRGBColorSpace, UnsignedIntType,
  Vector2, Vector3, Vector4,
} from 'three'

const vertexShader=`precision highp float;
precision highp int;
precision highp usampler2DArray;
uniform usampler2DArray atlas;
uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform vec3 cameraPosition;
uniform vec2 viewport;
uniform vec3 gain;
uniform vec3 bias;
uniform float minPixel;
uniform float corridorMode;
uniform bool calibratedStreet;
in vec3 position;
in uint splatId;
flat out vec4 tint;
out vec2 local;

vec3 decodeSH(uint k) {
  return (vec3(uvec3(k,k>>8u,k>>16u)&255u)-128.)/127.;
}
mat3 rotation(vec4 q) {
  float w=q.x,x=q.y,y=q.z,z=q.w;
  return mat3(
      1.-2.*(y*y+z*z),2.*(x*y+w*z),2.*(x*z-w*y),
      2.*(x*y-w*z),1.-2.*(x*x+z*z),2.*(y*z+w*x),
      2.*(x*z+w*y),2.*(y*z-w*x),1.-2.*(x*x+y*y));
}
void main() {
  gl_Position=vec4(0.,0.,2.,1.);
  ivec3 coord=ivec3((splatId&511u)*3u,(splatId>>9u)&127u,splatId>>16u);
  uvec4 a=texelFetch(atlas,coord,0);
  vec3 center=uintBitsToFloat(a.xyz);
  vec3 p=(viewMatrix*vec4(center,1.)).xyz;
  float z=-p.z;
  if(z<=.12) return;
  uvec4 b=texelFetch(atlas,coord+ivec3(1,0,0),0);
  vec2 za=unpackHalf2x16(b.x);
  vec3 scale=vec3(unpackHalf2x16(a.w),za.x);
  vec4 q=normalize(vec4(unpackSnorm2x16(b.y),unpackSnorm2x16(b.z)));
  mat3 basis=mat3(viewMatrix)*rotation(q);
  vec2 f=.5*viewport*vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  // Project R diag(sigma)^2 transpose(R) with the pinhole Jacobian. The
  // original EWA energy is preserved when the 0.3 px^2 image filter is added.
  vec2 ray=clamp(p.xy/z,-.65*viewport/f,.65*viewport/f);
  vec3 X=(vec3(1.,0.,ray.x)*basis)*scale*(f.x/z);
  vec3 Y=(vec3(0.,1.,ray.y)*basis)*scale*(f.y/z);
  float xx=dot(X,X),yy=dot(Y,Y),xy=dot(X,Y);
  float det=max(0.,xx*yy-xy*xy);
  xx+=.3; yy+=.3;
  float det2=max(.00001,xx*yy-xy*xy);
  float opacity=za.y*sqrt(det/det2);
  if(opacity<1./255.)return;
  float middle=.5*(xx+yy);
  float d=length(vec2(.5*(xx-yy),xy));
  float major=middle+d,minor=max(.3,det2/major);
  if(major<minPixel*minPixel)return;
  // Below the flight envelope, an under-constrained ellipsoid can engulf
  // the lens. Fade only near-field outliers exceeding a large screen angle.
  // A registered ground capture has measured foreground detail close to the
  // lens. Use the training projection there, including near-field opacity.
  float floorMix=calibratedStreet?0.:1.-smoothstep(5.,15.,cameraPosition.y);
  float screenRatio=sqrt(major)/viewport.y;
  float outlier=smoothstep(mix(.046,.032,corridorMode),mix(.22,.135,corridorMode),screenRatio)*(1.-smoothstep(2.,mix(9.,11.5,corridorMode),z));
  opacity*=mix(1.,smoothstep(mix(.18,.26,corridorMode),mix(1.24,1.65,corridorMode),z)*(1.-outlier),floorMix);
  if(opacity<1./255.)return;
  vec2 u=(abs(xy)>1e-7)?normalize(vec2(xy,major-xx)):(xx>yy?vec2(1.,0.):vec2(0.,1.));
  vec2 v=vec2(-u.y,u.x);
  float radius=min(3.4,sqrt(max(0.,2.*log(255.*opacity))));
  local=position.xy*radius;
  vec2 px=local.x*u*sqrt(major)+local.y*v*sqrt(minor);
  vec4 clip=projectionMatrix*vec4(p,1.);
  gl_Position=clip+vec4(2.*px/viewport*clip.w,0.,0.);
  uvec4 c=texelFetch(atlas,coord+ivec3(2,0,0),0);
  vec2 bm=unpackHalf2x16(c.x);
  vec3 dc=vec3(unpackHalf2x16(b.w),bm.x);
  vec3 dir=normalize(center-cameraPosition);
  vec3 sh=mat3(decodeSH(c.y),decodeSH(c.z),decodeSH(c.w))*vec3(-dir.y,dir.z,-dir.x);
  vec3 rgb=max(dc+.4886025119029199*bm.y*sh,vec3(0.));
  tint=vec4(rgb*gain+bias,min(.999,opacity));
}`

const fragmentShader=`precision highp float;
flat in vec4 tint;
in vec2 local;
out vec4 color;
void main() {
  float a=tint.a*exp(-.5*dot(local,local));
  if(a<1./255.)discard;
  color=vec4(tint.rgb,a);
}`

// Training uses display-referred RGB. Preserve signed appearance corrections
// and values above one until the final pixel, instead of clipping each splat
// or rounding every blended layer into the 8-bit drawing buffer.
function linearAccumulator(){
  const target=new WebGLRenderTarget(1,1,{type:HalfFloatType,depthBuffer:false,
    minFilter:NearestFilter,magFilter:NearestFilter,generateMipmaps:false})
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0],3))
  const mat=new RawShaderMaterial({glslVersion:GLSL3,depthTest:false,depthWrite:false,
    uniforms:{source:{value:target.texture}},toneMapped:false,
    vertexShader:`precision highp float;
      in vec3 position;
      void main(){gl_Position=vec4(position,1.);}`,
    fragmentShader:`precision highp float;
      uniform highp sampler2D source;
      out vec4 pixel;
      void main(){pixel=vec4(texelFetch(source,ivec2(gl_FragCoord.xy),0).rgb,1.);}`})
  const quad=new Mesh(geo,mat),scene=new Scene()
  quad.frustumCulled=false
  scene.add(quad)
  return {target,scene,dispose(){geo.dispose();mat.dispose();target.dispose()}}
}

export function setCapture(camera,view,aspect=view.width/view.height){
  const m=new Matrix4().set(...view.w2c.flat())
  m.premultiply(new Matrix4().makeScale(1,-1,-1)).invert()
  camera.position.setFromMatrixPosition(m)
  camera.quaternion.setFromRotationMatrix(m)
  camera.aspect=aspect
  camera.fov=360/Math.PI*Math.atan(view.height/(2*view.fx))
  camera.near=.12
  camera.far=2400
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
  return camera
}

export function cameraData(c,height,quality){
  c.updateMatrixWorld(true)
  const m=c.matrixWorld.elements,p=c.projectionMatrix.elements
  return {pos:m.slice(12,15),right:m.slice(0,3),up:m.slice(4,7),forward:[-m[8],-m[9],-m[10]],
          tx:(1+Math.abs(p[8]))/p[0],ty:(1+Math.abs(p[9]))/p[5],focal:p[5]*height*.5,quality,near:.12}
}

// Each record occupies three RGBA32UI texels. Upload the intersecting
// rectangular spans directly from a transferred tile. Keeping a second
// 12,014,368-record atlas on the CPU would cost another 550 MiB.
function uploadTile(renderer,atlas,records,offset){
  const slice=new Data3DTexture(),target=new Vector3()
  let first=0
  const count=records.length/12
  while(first<count){
    const i=offset+first,x=i&511,y=(i>>>9)&127,z=i>>>16
    const left=count-first
    let w=1,h=1,d=1
    if(x||left<512)w=Math.min(left,512-x)
    else if(y||left<65536){w=512;h=Math.min(128-y,left>>>9)}
    else{w=512;h=128;d=left>>>16}
    const end=first+w*h*d
    slice.image={data:records.subarray(first*12,end*12),width:w*3,height:h,depth:d}
    renderer.copyTextureToTexture(slice,atlas,null,target.set(x*3,y,z))
    first=end
  }
}

export class Field {
  constructor(renderer,spec,base,onError) {
    if(spec.version!==2 || spec.bytes!==48 || spec.source!=='gsplat')throw Error('不支持的高斯格式')
    const gl=renderer.getContext()
    const depth=Math.ceil(spec.total/65536)
    if(gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS)<depth)throw Error('设备纹理容量不足')
    this.spec=spec
    this.uploads=spec.pages?new PageUploads():null
    this.renderer=renderer
    this.scene=new Scene()
    this.error=onError
    const atlas=this.atlas=new DataArrayTexture(null,1536,128,depth)
    atlas.type=UnsignedIntType
    atlas.format=RGBAIntegerFormat
    atlas.internalFormat='RGBA32UI'
    atlas.source.dataReady=false
    atlas.needsUpdate=true
    const geo=this.geo=new InstancedBufferGeometry()
    geo.setAttribute('position',new Float32BufferAttribute([-1,-1,0, 1,-1,0, -1,1,0, 1,1,0],3))
    geo.setIndex([0,1,2,2,1,3])
    const order=this.order=new InstancedBufferAttribute(new Uint32Array(spec.gaussians),1)
    order.setUsage(DynamicDrawUsage)
    order.gpuType=IntType
    geo.setAttribute('splatId',order)
    geo.instanceCount=0
    const uniforms=this.uniforms={atlas:{value:atlas},viewport:{value:new Vector2()},minPixel:{value:0},
      corridorMode:{value:0},calibratedStreet:{value:false},gain:{value:new Vector3(1,1,1)},bias:{value:new Vector3()}}
    const mat=new RawShaderMaterial({uniforms,vertexShader,fragmentShader,glslVersion:GLSL3,
      transparent:true,depthWrite:false,depthTest:false,toneMapped:false})
    const mesh=this.mesh=new Mesh(geo,mat)
    mesh.frustumCulled=false
    const vp=new Vector4()
    mesh.onBeforeRender=(r,_s,c)=>{
      if(c.viewport)vp.copy(c.viewport)
      else r.getCurrentViewport(vp)
      uniforms.viewport.value.set(vp.z,vp.w)
    }
    this.scene.add(mesh)
    this.revision=0
    this.stats={ready:false,received:0,draw:0,levels:[0,0,0],complete:false,ms:0,revision:0}
    this.clear=new Color()
    this.clearFloat=new Color()
    this.hdr=gl.getExtension('EXT_color_buffer_float')?linearAccumulator():null
    this.expose()
    this.worker=new Worker(new URL('sort-worker.js',import.meta.url),{type:'module'})
    this.worker.onerror=(e)=>onError(e.message||'高斯排序失败')
    this.worker.onmessage=({data})=>{
      if(data.type==='records'){
        if(this.uploads&&data.offset>=spec.count[0])this.uploads.stage(data.offset,data.data)
        else uploadTile(renderer,atlas,data.data,data.offset)
        this.stats.received=data.received
      }else if(data.type==='sorted'){
        // Defer buffer upload until an actual draw. Several input events may
        // arrive while an XR compositor or another frame is still in flight.
        this.uploads?.commit()
        this.pending=data
      }else if(data.type==='error')onError(data.message)
    }
    this.worker.postMessage({type:'init',base,spec})
  }
  expose(affine=[0,0,0,0,0,0]){
    const gain=this.uniforms.gain.value.set(...affine.slice(0,3).map(Math.exp))
    const bias=this.uniforms.bias.value.set(...affine.slice(3))
    this.clearFloat.setRGB(.715*gain.x+bias.x,.79*gain.y+bias.y,.85*gain.z+bias.z)
    this.clear.setRGB(.715*gain.x+bias.x,.79*gain.y+bias.y,.85*gain.z+bias.z,SRGBColorSpace)
  }
  setStreetCapture(enabled){
    this.uniforms.calibratedStreet.value=Boolean(enabled)
  }
  setCorridor(points=[],active=false){
    this.uniforms.corridorMode.value=active?1:0
    this.corridorCount=points.length>>>1
    this.corridor={points,active}
    if(!this.disposed)this.worker.postMessage({type:'corridor',points})
  }
  update(camera,quality='auto',force=false){
    if(this.spec.overviewOnly)quality='overview'
    const view=cameraData(camera,this.renderer.domElement.height,quality), p=this.previous
    if(!force && p && p.quality===quality && p.tx===view.tx && p.ty===view.ty && p.focal===view.focal &&
      view.pos.every((a,i)=>Math.abs(a-p.pos[i])<.075) &&
      view.forward.every((a,i)=>Math.abs(a-p.forward[i])<.0016) &&
      view.up.every((a,i)=>Math.abs(a-p.up[i])<.0016))return this.revision
    this.previous=view
    this.worker.postMessage({type:'pose',camera:view,revision:++this.revision})
    return this.revision
  }
  draw(camera){
    const r=this.renderer
    if(this.pending){
      const {ids,levels,complete,revision,ms,backend}=this.pending
      this.pending=null
      this.uploads?.flush((data,offset)=>uploadTile(r,this.atlas,data,offset))
      this.order.array.set(ids)
      this.order.clearUpdateRanges()
      if(ids.length)this.order.addUpdateRange(0,ids.length)
      this.order.needsUpdate=true
      this.geo.instanceCount=ids.length
      Object.assign(this.stats,{ready:true,draw:ids.length,ms,levels,complete,revision,backend})
    }
    // WebXR owns its stereo framebuffer and per-eye viewport.
    const hdr=this.hdr&&!r.xr.isPresenting&&!r.getRenderTarget()?this.hdr:null
    if(hdr){
      hdr.target.setSize(r.domElement.width,r.domElement.height)
      r.setRenderTarget(hdr.target)
    }
    this.stats.blend=hdr?'rgba16f':'direct'
    r.setClearColor(hdr?this.clearFloat:this.clear)
    r.clear(true,true,true)
    if(this.geo.instanceCount)r.render(this.scene,camera)
    if(hdr){
      r.setRenderTarget(null)
      r.clearDepth()
      r.render(hdr.scene,camera)
    }
  }
  dispose(){
    if(this.disposed)return
    this.disposed=true
    this.worker.onmessage=null
    this.worker.onerror=null
    this.worker.terminate()
    this.uploads?.clear()
    this.pending=null
    this.hdr?.dispose()
    this.atlas.dispose()
    this.geo.dispose()
    this.geo.deleteAttribute('splatId')
    this.order=null
    this.mesh.material.dispose()
  }
}

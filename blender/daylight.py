"""Fast shaded preview in Blender's own GPU module.
The display mesh is built directly from scene meshes. It is transient and never exported.
Only Cycles renders are used for the plates and animation.
"""
import bpy,gpu,numpy as np,time
from gpu_extras.batch import batch_for_shader
from mathutils import Vector as V, Matrix
from math import sin,cos,pi
VERT="""
void main(){
 vec3 wp=position;
 vP=wp;vC=tint;
 if(eye.w>0.5){
   gl_Position=vec4((wp.xy+wp.z*vec2(0.231,0.972))/vec2(371.0,442.0),0.82-0.027*wp.z,1.0);
 }else{
   gl_Position=VP*vec4(wp,1.0);
 }
}
"""
FRAG="""
float hash21(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise2(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(hash21(a),hash21(a+vec2(1,0)),b.x),mix(hash21(a+vec2(0,1)),hash21(a+vec2(1,1)),b.x),b.y);
}
float shadow(vec3 p,float ndl){
 vec2 tc=.5+.5*(p.xy+p.z*vec2(.231,.972))/vec2(371.,442.);
 if(max(abs(tc.x-.5),abs(tc.y-.5))>.499)return 1.;
 vec2 cc=tc*size_px-.5;
 ivec2 q=ivec2(floor(cc));vec2 f=fract(cc);
 const float shift=0.136;
 float h=p.z+shift+.163*(1.-ndl);
 float a=step(texelFetch(sunmap,q,0).r,h);
 float b=step(texelFetch(sunmap,q+ivec2(1,0),0).r,h);
 float c=step(texelFetch(sunmap,q+ivec2(0,1),0).r,h);
 float d=step(texelFetch(sunmap,q+ivec2(1,1),0).r,h);
 return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}
vec3 sky(vec3 dir){
 float h=pow(clamp(dir.z,0.,1.),.61);
 vec3 v=mix(vec3(.69,.773,.88),vec3(.074,.313,.68),h);
 float glint=pow(max(0.,dot(dir,normalize(vec3(-.231,-.972,1.)))),23.);
 return v+vec3(.187,.158,.135)*glint;
}
void main(){
 if(eye.w>.5){fragColor=vec4(vP.z,0.,0.,1.);return;}
 vec3 ray=vP-eye.xyz;
 float dst=max(.01,length(ray));ray/=dst;
 int mat=int(floor(vC.w+.5));
 if(eye.w<-.5&&(mat==8||mat==9||vP.z<-.45))discard;
 vec3 N=normalize(cross(dFdx(vP),dFdy(vP)));
 if(dot(N,ray)>0.)N=-N;
 vec3 sun=normalize(vec3(-.231,-.972,1.));
 float nl=clamp(dot(N,sun),0.,1.);
 float sha=shadow(vP,nl);
 float direct=sha*nl;
 vec3 tone=vC.rgb;
 vec2 uv=abs(N.z)>.6?vP.xy:(abs(N.x)>abs(N.y)?vP.yz:vP.xz);
 if(mat==1){
  vec3 base=texture(grassTex,fract(uv*.173)).rgb;
  float n=noise2(uv*.17)*.17+noise2(uv*.64)*.152;
  float dry=smoothstep(.18,.74,noise2(uv*.066));
  tone=mix(tone,base*vec3(.42,.695,.47),.63)*(.697+n)*mix(vec3(.69,.82,.66),vec3(1.22,1.02,.73),dry);
 }else if(mat==2){
  vec3 pave=texture(stoneTex,fract(uv*.311)).rgb;
  tone=mix(tone,pave*1.387,.67)*(.79+.26*noise2(.37*uv));
 }else if(mat==3){
  vec3 planks=texture(woodTex,fract(uv*.303)).rgb;
  tone=mix(tone,planks*vec3(1.056,.741,.546),.61);
 }else if(mat==4){
  vec3 tiles=texture(roofTex,fract(uv*.317)).rgb;
  tone=mix(tone,tiles*vec3(.344,.368,.39),.63);
 }else if(mat==5){
  tone=mix(tone,texture(wallTex,fract(uv*.261)).rgb*1.76,.52);
 }else if(mat==6){
  vec2 vc=vP.xy+vec2(vP.z*.569,vP.z*1.077);
  float a=noise2(vc*4.63)*.71+noise2(uv*16.4)*.46;
  float rim=abs(dot(ray,N));
  if(a+.32*rim<.327)discard;
  float vein=noise2(vc*10.37+uv*5.61);
  tone=tone*(.094+a*.776+.169*noise2(vP.xy*.74))*(.41+1.11*vein);
  tone=mix(tone,texture(grassTex,fract(uv*.6)).rgb*vec3(.25,.51,.293),.12);
  direct=direct*.64+.149*sha;
 }else if(mat==7){
  vec3 env=sky(reflect(ray,N));
  tone=mix(tone,env,.19+.43*pow(1.-abs(dot(N,ray)),3.));
 }
 vec3 env=vec3(.305,.356,.436)*(.715+.286*N.z);
 vec3 diffuse=tone*(env+vec3(1.413,1.298,1.168)*direct);
 if(mat==8||mat==9){
  vec2 uvw=vP.xy*vec2(.4,2.91);
  float waves=.06*(noise2(uvw)-.5)+.033*(noise2(uvw*2.17)-.5);
  vec3 normal=normalize(vec3(waves*.326,waves,1.));
  vec3 ref=reflect(ray,normal);float fres=pow(clamp(1.+dot(normal,ray),0.,1.),3.);
  float hl=pow(max(0.,dot(ref,sun)),146.)*sha;
  vec3 water=mat==9?vec3(.037,.407,.60):vec3(.018,.053,.043);
  vec3 refl=sky(ref)*(.217+.707*max(0.,ref.z));
  vec3 mirrored=texture(mirrorTex,clamp(gl_FragCoord.xy/screenSize+vec2(.093*waves,.288*waves),vec2(.002),vec2(.998))).rgb;
  if(!(mirrored.g>=0.))mirrored=vec3(.062,.105,.089);
  refl=mix(refl,clamp(mirrored,vec3(.014,.024,.013),vec3(1.75)),.822);
  diffuse=max(vec3(.028,.047,.042),mix(water*(.68+.32*sha+waves),refl,.257+.655*fres)+hl*.777);
 }
 if(eye.w>=0.&&visitor.w>.5&&abs(vP.z-visitor.z)<.248){
  vec2 f=vP.xy-visitor.xy;
  float t=clamp(dot(f,vec2(.231,.972)),0.,1.61);
  float gap=length(f-t*vec2(.231,.972));
  diffuse*=1.-.405*(1.-smoothstep(.097,.288,gap));
 }
 float fog=1.-exp(-.000331*max(0.,dst-48.)*clamp(260./max(10.,eye.z),.134,1.0));
 vec3 haze=mix(vec3(.602,.724,.844),vec3(.63,.718,.775),clamp(eye.z*.002,0.,1.));
 diffuse=mix(diffuse,haze,fog);
 if(eye.w<-.5){fragColor=vec4(diffuse,1.);return;}
 vec3 mapped=diffuse/(diffuse+.78);
 fragColor=vec4(clamp(mapped*1.087-.016,0.,1.),1.);
}
"""
SKY_VERT="""
void main(){gl_Position=vec4(pos.xy,.999998,1.);vec4 pt=invVP*vec4(pos.xy,.5,1.);vDir=pt.xyz/pt.w-eye;}
"""
SKY_FRAG="""
void main(){
 vec3 dir=normalize(vDir);
 vec3 v=mix(vec3(.792,.845,.919),vec3(.063,.396,.741),pow(clamp(dir.z,0.,1.),.564));
 float glint=pow(max(0.,dot(dir,normalize(vec3(-.231,-.972,1.)))),23.);
 fragColor=vec4(pow(v+vec3(.294,.267,.249)*glint,vec3(2.015)),1.);
}
"""
AA_VERT="""
void main(){gl_Position=vec4(pos,0.0,1.0);}
"""
AA_FRAG="""
vec3 getSample(vec2 uv){return texture(rgbTex,clamp(uv,vec2(.00001),vec2(.99999))).rgb;}
float lum(vec3 v){return dot(v,vec3(.299,.587,.114));}
void main(){
 vec2 uv=gl_FragCoord.xy*screenInv;
 vec2 pixel=1.0/vec2(textureSize(rgbTex,0));
 vec3 rgb=getSample(uv);
 vec3 a=getSample(uv+pixel*vec2(-.68,-.68)),b=getSample(uv+pixel*vec2(.68,-.68));
 vec3 c=getSample(uv+pixel*vec2(-.68,.68)),d=getSample(uv+pixel*vec2(.68,.68));
 vec3 avg=(a+b+c+d)*.25;
 float e=lum(rgb),l0=lum(a),l1=lum(b),l2=lum(c),l3=lum(d);
 float span=max(e,max(max(l0,l1),max(l2,l3)))-min(e,min(min(l0,l1),min(l2,l3)));
 vec2 dir=vec2(-(l0+l1-l2-l3),l0+l2-l1-l3);
 dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+.035+.061*lum(avg)),vec2(-3.43),vec2(3.43))*pixel;
 vec3 edge=.5*(getSample(uv-dir*.296)+getSample(uv+dir*.296));
 vec3 aa=mix(rgb,.28*rgb+.455*edge+.265*avg,smoothstep(.024,.153,span));
 fragColor=vec4(clamp((aa-.157)*1.036+.157,vec3(.003),vec3(1.0)),1.);
}
"""
def make_aa():
 from gpu.types import GPUShaderCreateInfo as Shader
 p=Shader();p.vertex_in(0,'VEC2','pos');p.fragment_out(0,'VEC4','fragColor')
 p.push_constant('VEC2','screenInv');p.sampler(0,'FLOAT_2D','rgbTex')
 p.vertex_source(AA_VERT);p.fragment_source(AA_FRAG)
 return gpu.shader.create_from_info(p)
names=['grassTex','stoneTex','woodTex','roofTex','wallTex']
files=['leafy_grass','concrete_pavers','dark_wood','roof_tiles_14','grey_plaster']
def shaders():
 from gpu.types import GPUStageInterfaceInfo as Interface, GPUShaderCreateInfo as Shader
 iface=Interface('yl_flight')
 iface.smooth('VEC3','vP');iface.smooth('VEC4','vC')
 s=Shader()
 s.vertex_in(0,'VEC3','position');s.vertex_in(1,'VEC4','tint')
 s.vertex_out(iface);s.fragment_out(0,'VEC4','fragColor')
 s.push_constant('MAT4','VP');s.push_constant('VEC4','eye');s.push_constant('FLOAT','size_px')
 s.push_constant('VEC2','screenSize');s.push_constant('VEC4','visitor')
 for i,name in enumerate(['sunmap','mirrorTex']+names):s.sampler(i,'FLOAT_2D',name)
 s.vertex_source(VERT);s.fragment_source(FRAG)
 main=gpu.shader.create_from_info(s)
 iface=Interface('yl_sky')
 iface.smooth('VEC3','vDir')
 sky=Shader();sky.vertex_in(0,'VEC2','pos');sky.vertex_out(iface)
 sky.push_constant('MAT4','invVP');sky.push_constant('VEC3','eye');sky.fragment_out(0,'VEC4','fragColor')
 sky.vertex_source(SKY_VERT);sky.fragment_source(SKY_FRAG)
 return main,gpu.shader.create_from_info(sky)
tags={'沿岸草地':1,'牧场草坪':1,'林下腐殖土':1,'坊间铺地':2,'江南青石板':2,'桥面石':2,'栈道木':3,'檐柱':3,'乌木':3,'树皮':3,'深色瓦垄':4,'蓝灰瓦':4,'粉墙':5,'石灰白麻':5,'旧砖驳岸':2,'幕墙':7,'蓝玻':7,'窗玻':7,'湖水':8,'泳池':9}
def colors(mat,plant):
 rgb=np.array(mat.diffuse_color[:3],dtype=np.float32)
 scale=.84 if plant else .751
 return (*np.clip(rgb*scale,.004,1.),6 if plant and mat.name!='树皮' else tags.get(mat.name,0))
def geom(o):
 mesh=o.data
 n=len(mesh.vertices);p=np.empty((n,3),dtype=np.float32);mesh.vertices.foreach_get('co',p.ravel())
 mat=np.array([colors(a,'快速预览' in o.name) for a in mesh.materials],dtype=np.float32)
 if len(mat)==0:mat=np.array([[.45,.41,.35,0]],dtype=np.float32)
 inds=np.empty((len(mesh.loop_triangles),3),dtype=np.int32)
 mesh.loop_triangles.foreach_get('vertices',inds.ravel())
 if len(mat)==1:tint=np.repeat(mat,n,axis=0)
 else:
  ix=np.empty(len(mesh.polygons),dtype=np.int32);mesh.polygons.foreach_get('material_index',ix)
  loop=np.empty(len(mesh.loops),dtype=np.int32);mesh.loops.foreach_get('vertex_index',loop)
  first=np.empty(len(ix),dtype=np.int32);mesh.polygons.foreach_get('loop_start',first)
  index=np.zeros(n,dtype=np.int32)
  index[loop]=np.repeat(ix,np.diff(first,append=len(loop)))
  tint=mat[index]
 return p,inds,tint
def batches(scene,shader):
 points=[];triangles=[];tones=[];count=0;cache={};out=[];stats=[0,0]
 high=bpy.data.collections.get('09 · 绿化景观')
 ignore=set(o.as_pointer() for o in high.all_objects) if high else set()
 def flush():
  if not points:return
  out.append(batch_for_shader(shader,'TRIS',{'position':np.concatenate(points),'tint':np.concatenate(tones)},indices=np.concatenate(triangles)))
  points.clear();triangles.clear();tones.clear()
 for obj in scene.objects:
  if obj.type!='MESH' or obj.as_pointer() in ignore or obj.name.startswith(('T · ','紫藤.','稻苗')):continue
  mesh=obj.data
  if mesh.name in cache:p,t,color=cache[mesh.name]
  else:
   p,t,color=geom(obj)
   if mesh.users>1:cache[mesh.name]=(p,t,color)
  if not len(t):continue
  transform=np.array(obj.matrix_world,dtype=np.float32)
  points.append(np.ascontiguousarray(p@transform[:3,:3].T+transform[None,:3,3]))
  triangles.append(t+count);tones.append(color);count+=len(p);stats[0]+=len(t);stats[1]+=1
  if count>180000:flush();count=0
 flush()
 print('YLP preview vertices',stats,len(out),flush=True)
 return out
class Display:
 def __init__(self,view):
  self.view=view;self.prepared=False;self.active=False;self.res=4096;self.shadow=None
  self.failed=False;self.screen=None;self.aa=None
 def prepare(self):
  started=time.perf_counter()
  self.main,self.sky=shaders()
  self.aa=make_aa()
  self.aaGeom=batch_for_shader(self.aa,'TRIS',{'pos':[(-1.,-1.),(3.,-1.),(-1.,3.)]})
  self.skyGeom=batch_for_shader(self.sky,'TRIS',{'pos':[(-1.,-1.),(3.,-1.),(-1.,3.)]})
  self.geometry=batches(self.view.p.scene,self.main)
  self.textures=[gpu.texture.from_image(bpy.data.images[n+'.jpg']) for n in files]
  self.reflect=gpu.types.GPUOffScreen(928,522,format='RGBA16F')
  self.shadow=gpu.types.GPUOffScreen(self.res,self.res,format='RGBA16F')
  with self.shadow.bind():
   gpu.state.active_framebuffer_get().clear(color=(-8,0.,0.,1.),depth=1.)
   self.world(Matrix.Identity(4),V((0,0,0)),True)
  self.prepared=True
  print('YLP gpu preview compiled',time.perf_counter()-started,flush=True)
 def world(self,vp,eye,shadow,mirror=False):
  gpu.state.blend_set('NONE');gpu.state.depth_mask_set(True);gpu.state.depth_test_set('LESS_EQUAL')
  sh=self.main;sh.bind()
  sh.uniform_float('VP',vp);sh.uniform_float('eye',(*eye,-1. if mirror else float(shadow)));sh.uniform_float('size_px',float(self.res))
  sh.uniform_float('screenSize',self.screen_size)
  sh.uniform_float('visitor',(*self.view.p.position,float(self.view.p.mode==2)))
  sh.uniform_sampler('mirrorTex',self.textures[2] if shadow or mirror else self.reflect.texture_color)
  sh.uniform_sampler('sunmap',self.textures[0] if shadow else self.shadow.texture_color)
  for key,tex in zip(names,self.textures):sh.uniform_sampler(key,tex)
  for b in self.geometry:b.draw(sh)
 def draw(self,region):
  self.screen_size=(float(region.width),float(region.height))
  if not self.prepared:self.prepare()
  camera=self.view.camera;eye=V(camera.location)
  v=camera.rotation_euler.to_quaternion().inverted().to_matrix().to_4x4()@Matrix.Translation(-eye)
  aspect=region.width/region.height
  near=max(.052,min(6.4,eye.z*.014));far=6210.
  ax=camera.data.lens/18.
  if aspect>16/9:ax*=(16/9)/aspect
  proj=Matrix(((ax,0,0,0),(0,ax*aspect,0,0),(0,0,-(far+near)/(far-near),-2*far*near/(far-near)),(0,0,-1,0)))
  vp=proj@v
  frame=gpu.state.viewport_get()
  with self.reflect.bind():
   gpu.state.active_framebuffer_get().clear(color=(.392,.546,.726,1.),depth=1.)
   mirror=Matrix.Diagonal(V((1.,1.,-1.,1.)));mirror[2][3]=-1.08
   self.world(vp@mirror,mirror@eye,False,True)
  # Supersample the final geometry before the native controls and text overlays are drawn.
  w,h=region.width,region.height
  scale=min(1.381,3072/w,1812/h)
  res=round(w*scale),round(h*scale)
  if not self.screen or self.screen_dims!=res:
   if self.screen:self.screen.free()
   self.screen=gpu.types.GPUOffScreen(*res,format='RGBA16F');self.screen_dims=res
  with self.screen.bind():
   self.screen_size=tuple(map(float,res))
   self.paint(eye,v,proj,vp)
  gpu.state.viewport_set(*frame)
  gpu.state.depth_mask_set(False);gpu.state.depth_test_set('NONE');gpu.state.blend_set('NONE')
  self.aa.bind()
  self.aa.uniform_float('screenInv',(1./w,1./h));self.aa.uniform_sampler('rgbTex',self.screen.texture_color)
  self.aaGeom.draw(self.aa)
 def paint(self,eye,v,proj,vp):
  gpu.state.depth_mask_set(True)
  gpu.state.active_framebuffer_get().clear(depth=1.)
  gpu.state.depth_mask_set(False);gpu.state.depth_test_set('NONE');gpu.state.blend_set('NONE')
  self.sky.bind();self.sky.uniform_float('eye',eye)
  # Remove the world-space translation for precision in the sky.
  self.sky.uniform_float('invVP',vp.inverted())
  self.skyGeom.draw(self.sky)
  self.world(vp,eye,False)
  if self.view.rig.shown:
   with gpu.matrix.push_pop(),gpu.matrix.push_pop_projection():
    gpu.matrix.load_matrix(v);gpu.matrix.load_projection_matrix(proj)
    self.view.rig.draw(linear=True)
  gpu.state.depth_mask_set(False);gpu.state.depth_test_set('NONE')
 def close(self):
  if self.screen:self.screen.free();self.screen=None
  if self.shadow:self.shadow.free();self.shadow=None
  if hasattr(self,'reflect') and self.reflect:self.reflect.free();self.reflect=None
  self.geometry=[];self.textures=[];self.prepared=False

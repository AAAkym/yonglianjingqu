"""Blender material library, environment illumination and atmospherics."""
from meshlib import *
def shader(key,code,rough=.7,metal=0.0,coat=0,emission=0,sub=0):
 m=bpy.data.materials.new(key)
 m.diffuse_color=rgb(code);m.use_nodes=True
 MATERIALS[key]=m
 nodes=m.node_tree.nodes;bs=nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=rgb(code);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
 if coat:bs.inputs['Coat Weight'].default_value=coat;bs.inputs['Coat Roughness'].default_value=.145
 if emission:
  bs.inputs['Emission Color'].default_value=rgb(code);bs.inputs['Emission Strength'].default_value=emission
 if sub:bs.inputs['Subsurface Weight'].default_value=sub
 return m,bs,nodes,m.node_tree.links.new
def node(nodes,kind,x,y=0):
 n=nodes.new(kind);n.location=(x,y);return n
def noise(nodes,connect,uv,scale,detail=4,loc=(-630,-210)):
 n=node(nodes,'ShaderNodeTexNoise',*loc);n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail
 n.inputs['Roughness'].default_value=.61
 connect(uv,n.inputs['Vector']);return n.outputs['Fac']
def ramp(nodes,connect,fac,c1,c2,lo=.25,hi=.75,loc=(-365,-185)):
 r=node(nodes,'ShaderNodeValToRGB',*loc);connect(fac,r.inputs[0])
 a,b=r.color_ramp.elements;a.position=lo;b.position=hi;a.color=rgb(c1);b.color=rgb(c2)
 return r.outputs[0]
def mixnode(nodes,connect,a,b,fac=1,blend='MULTIPLY',loc=(-85,-165)):
 nn=node(nodes,'ShaderNodeMixRGB',*loc);nn.blend_type=blend
 for socket,val in zip(nn.inputs,[fac,a,b]):
  if isinstance(val,bpy.types.NodeSocket):connect(val,socket)
  else:socket.default_value=val
 return nn.outputs[0]
def textured(key,code,file,span,tint=(1,1,1),rough=.8,bump=.02,variation=.26,sat=1,metal=0):
 m,b,n,L=shader(key,code,rough,metal)
 obj=node(n,'ShaderNodeTexCoord',-1235,365).outputs['Object']
 coord=node(n,'ShaderNodeVectorMath',-1005,395);coord.operation='SCALE';coord.inputs['Scale'].default_value=1/span
 L(obj,coord.inputs[0])
 t=node(n,'ShaderNodeTexImage',-791,410)
 t.projection='BOX';t.projection_blend=.13
 t.image=bpy.data.images.load(str(BASE/'assets/textures'/(file+'.jpg')),check_existing=True)
 L(coord.outputs[0],t.inputs[0]);out=t.outputs['Color']
 if sat!=1:
  s=node(n,'ShaderNodeHueSaturation',-510,408);s.inputs['Saturation'].default_value=sat;L(out,s.inputs['Color']);out=s.outputs[0]
 out=mixnode(n,L,out,(*tint,1),1,'MULTIPLY',(-235,405))
 if variation:
  ns=noise(n,L,obj,.095 if '草' in key else .55,5)
  variation=ramp(n,L,ns,(1-variation,)*3,(1+variation,)*3,.255,.72)
  out=mixnode(n,L,out,variation,1,'MULTIPLY',(-30,310))
 L(out,b.inputs['Base Color'])
 if bump:
  bm=node(n,'ShaderNodeBump',-50,-450)
  bm.inputs['Strength'].default_value=.64;bm.inputs['Distance'].default_value=bump
  L(t.outputs['Color'],bm.inputs['Height']);L(bm.outputs[0],b.inputs['Normal'])
 return m
def water(key,c1,c2,pool=False):
 m,b,n,L=shader(key,'49b0bc' if pool else '2a443e',.132 if pool else .169,.063)
 b.inputs['IOR'].default_value=1.338;b.inputs['Specular IOR Level'].default_value=.74
 co=node(n,'ShaderNodeTexCoord',-1300,270).outputs['Object']
 v=node(n,'ShaderNodeVectorMath',-1090,220);v.operation='MULTIPLY';v.inputs[1].default_value=(.6,1.6,.7);L(co,v.inputs[0])
 nn=noise(n,L,v.outputs[0],3.1 if pool else 2.75,3,(-846,215))
 micro=noise(n,L,v.outputs[0],13,2,(-850,-70))
 r=noise(n,L,co,.11,3,(-852,-384))
 L(ramp(n,L,r,c1,c2,.15,.86,(-553,-350)),b.inputs['Base Color'])
 bump=node(n,'ShaderNodeBump',-70,182)
 L(mixnode(n,L,nn,micro,.15,'ADD',(-488,206)),bump.inputs['Height'])
 bump.inputs['Strength'].default_value=.285;bump.inputs['Distance'].default_value=.029 if pool else .036
 L(bump.outputs[0],b.inputs['Normal'])
 return m
def leaf(key,c1,c2,f=.19):
 m,b,n,L=shader(key,c2,.59)
 co=node(n,'ShaderNodeObjectInfo',-681,-195)
 out=ramp(n,L,co.outputs['Random'],c1,c2,.05,.95,(-422,42))
 L(out,b.inputs['Base Color'])
 t=node(n,'ShaderNodeBsdfTranslucent',41,-416);L(out,t.inputs[0])
 o=n.get('Material Output');o.location=(720,220)
 mix=node(n,'ShaderNodeMixShader',452,91);mix.inputs[0].default_value=f
 L(b.outputs[0],mix.inputs[1]);L(t.outputs[0],mix.inputs[2]);L(mix.outputs[0],o.inputs['Surface'])
def init_materials():
 textured('沿岸草地','798244','leafy_grass',3.7,(.41,.71,.48),.89,.027,.26,.94)
 textured('牧场草坪','858756','aerial_grass_rock',9.6,(.86,1.15,.86),.95,.025,.34,.85)
 textured('林下腐殖土','585738','forest_ground_04',3.1,(.86,.93,.84),.93,.025,.41)
 textured('江南青石板','8e908a','slate_floor',3.65,(1.68,1.84,1.9),.7,.048,.28,.58)
 textured('坊间铺地','aca9a3','concrete_pavers',3.12,(1.36,1.4,1.41),.81,.043,.38,.64)
 textured('旧砖驳岸','7d786d','rock_wall_03',2.35,(.77,.73,.65),.85,.118,.3,.73)
 textured('粉墙','e5e3da','grey_plaster',3.95,(1.56,1.56,1.54),.86,.014,.12,.45)
 textured('石灰白麻','d0d0c5','grey_plaster',1.67,(1.52,1.55,1.51),.73,.021,.23,.31)
 textured('桥面石','bdb6ad','concrete_pavers',2.65,(1.7,1.74,1.82),.79,.033,.19,.4)
 textured('深色瓦垄','41433f','roof_tiles_14',3.22,(.39,.42,.47),.72,.052,.28,.24)
 textured('乌木','543c2d','dark_wood',2.4,(.69,.6,.5),.62,.026,.28,.77)
 textured('檐柱','5a3b2c','wood_table_001',2.7,(.47,.295,.25),.58,.013,.24,.82)
 textured('栈道木','77523b','dark_wood',2.72,(1.27,1.05,.86),.67,.038,.43,.79)
 textured('树皮','554635','dark_wood',1.35,(.62,.56,.48),.88,.081,.6,.56)
 textured('外环车道','515454','asphalt_02',6.5,(.63,.65,.69),.86,.034,.26,.61)
 textured('田埂','928262','grass_path_2',5.6,(.95,.85,.7),.83,.036,.43,.69)
 textured('场地砂土','b5a279','coast_sand_rocks_02',8.3,(1.2,1.1,.95),.91,.039,.27,.48)
 water('湖水','1e281a','3b442c')
 water('泳池','1689a6','43c9da',True)
 for key,code,r,m,c in [('白漆','f3f4ef',.28,.14,.26),('暖金','c29b52',.29,.63,.21),('镀锌','adb5b5',.31,.65,.18),('暗钢','404749',.42,.42,.16),('蓝玻','476374',.13,.48,.42),('窗玻','263a40',.145,.55,.5),('屋脊','46464b',.7,.02,.05),('蓝灰瓦','585959',.61,.1,.13),('招牌漆','44291d',.55,.18,.09),('深蓝布','254d55',.81,0,.0),('青砖','595a57',.77,.03,0),('朱漆','bc3922',.4,.1,.17),('釉陶','805947',.45,.15,.26),('砌石','b5aea1',.67,.09,.02),('幕墙','253946',.21,.49,.36)]:
  shader(key,code,r,m,c)
 for n,col in enumerate(['dc659e','e8b341','3e99ce','36b891']):
  shader('轿厢'+str(n),col,.26,.24,.5)
 shader('灯芯','ffce80',.45,.05,0,1.0)
 shader('灯笼','d5391d',.55,0,.09,.13)
 shader('轮架','f5f5f5',.33,.13,.19,.05)
 leaf('香樟浓叶','152b17','344424');leaf('香樟向阳','34512a','5c7037')
 leaf('杨树浓叶','273c1a','505825');leaf('杨树向阳','526134','8c8647')
 leaf('梧桐浓叶','4e5022','86552e');leaf('梧桐向阳','987743','b67f41')
 leaf('松针浓叶','14251b','233622');leaf('松针向阳','2e482c','445c34')
 leaf('柳树浓叶','334324','575631');leaf('柳树向阳','64723d','8b8c54')
 leaf('灌丛近叶','25401d','627838')
 leaf('路边草','456729','8b8e47')
 leaf('芦苇','827844','a19861')
def world_lighting(scene):
 w=bpy.data.worlds.new('晴日 · 暖阳与大气散射');scene.world=w;w.use_nodes=True
 n=w.node_tree.nodes;L=w.node_tree.links.new
 coord=node(n,'ShaderNodeTexCoord',-1112,100)
 rot=node(n,'ShaderNodeMapping',-864,245)
 rot.inputs['Rotation'].default_value=(0,0,.74)
 L(coord.outputs['Generated'],rot.inputs[0])
 t=node(n,'ShaderNodeTexEnvironment',-624,260);L(rot.outputs[0],t.inputs[0])
 t.image=bpy.data.images.load(str(BASE/'assets/sky.hdr'),check_existing=True)
 clamp=node(n,'ShaderNodeVectorMath',-340,275);clamp.operation='MINIMUM';clamp.inputs[1].default_value=(2.8,2.92,3.17);L(t.outputs[0],clamp.inputs[0])
 light=node(n,'ShaderNodeLightPath',-638,-160)
 b=n.get('Background');b.location=(310,360)
 strength=node(n,'ShaderNodeMath',-46,-74);strength.operation='MULTIPLY_ADD';strength.inputs[1].default_value=-.40;strength.inputs[2].default_value=1.376
 L(light.outputs['Is Camera Ray'],strength.inputs[0]);L(strength.outputs[0],b.inputs[1]);sat=node(n,'ShaderNodeHueSaturation',34,410);sat.inputs['Saturation'].default_value=1.23;L(clamp.outputs[0],sat.inputs['Color']);L(sat.outputs[0],b.inputs[0])
 n.get('World Output').location=(590,340)
 sun=bpy.data.lights.new('日光 · 西南向','SUN');sun.energy=3.55;sun.angle=radians(1.7);sun.color=(1,.928,.818)
 so=put(bpy.data.objects.new(sun.name,sun),'00 · 光照与镜头')
 so.location=(-127,-549,562);so.rotation_euler=(-so.location).to_track_quat('-Z','Y').to_euler()
 scene.view_settings.exposure=.46
 w.mist_settings.start=78;w.mist_settings.depth=1680;w.mist_settings.falloff='LINEAR'
 scene.view_layers[0].use_pass_mist=True;scene.view_layers[0].use_pass_z=True
 scene.use_nodes=True;tree=scene.node_tree;tree.nodes.clear()
 r=node(tree.nodes,'CompositorNodeRLayers',-535,390)
 grade=node(tree.nodes,'CompositorNodeMixRGB',-20,400);grade.blend_type='MIX'
 grade.inputs[2].default_value=(.543,.662,.82,1)
 amt=node(tree.nodes,'CompositorNodeMath',-262,232);amt.operation='MULTIPLY';amt.inputs[1].default_value=.47;amt.name='空气透视强度'
 L=tree.links.new;L(r.outputs['Mist'],amt.inputs[0])
 mask=node(tree.nodes,'CompositorNodeMath',-262,50);mask.operation='LESS_THAN';mask.inputs[1].default_value=5800
 L(r.outputs['Depth'],mask.inputs[0])
 fm=node(tree.nodes,'CompositorNodeMath',-8,120);fm.operation='MULTIPLY'
 L(mask.outputs[0],fm.inputs[0]);L(amt.outputs[0],fm.inputs[1]);L(fm.outputs[0],grade.inputs[0]);L(r.outputs['Image'],grade.inputs[1])
 final=node(tree.nodes,'CompositorNodeComposite',274,400);L(grade.outputs[0],final.inputs[0])

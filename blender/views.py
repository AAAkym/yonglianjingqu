"""Match the reference frame with a rectilinear lens. Numbers are fitted, not GPS."""
from meshlib import *
def camera(name,eye,aim,fovy=46,aspect=16/9):
 dat=bpy.data.cameras.new(name)
 obj=put(bpy.data.objects.new(name,dat),'00 · 光照与镜头/固定取景')
 obj.location=eye;obj.rotation_euler=(vec(aim)-vec(eye)).to_track_quat('-Z','Y').to_euler()
 dat.lens=dat.sensor_width/(2*aspect*tan(radians(fovy*.5)))
 dat.clip_end=6200;dat.clip_start=.052 if eye[2]<9 else .37;dat.display_size=3
 return obj
def aerial(name,params):
 x,y,z,a,b,c,fov=params
 return camera(name,pt(x,z,y),pt(a,c,b),fov)
def create_cameras(scene):
 cams={}
 for i,(label,x,v,tx,tv,shot) in enumerate(SPOTS):
  cams['A%02d'%i]=aerial('A%02d · '%i+label,shot)
  cams['F%02d'%i]=camera('F%02d · '%i+label,pt(x,v,1.68),pt(tx,tv,19.25 if i==2 else 2.31 if i==1 else 5.01 if i in (4,5) else 3.55 if i==9 else 1.73 if i in (3,6,7,11) else 1.46),50)
  direction=(pt(tx,tv)-pt(x,v)).normalized()
  D,H,F={2:(7.54,3.715,60),4:(5.55,2.144,54),5:(6.823,2.966,55),9:(6.517,2.733,55)}.get(i,(4.36,1.37,47))
  cams['T%02d'%i]=camera('T%02d · '%i+label,pt(x,v,2.45)-direction*D,pt(x,v,H)+direction*.84,F)
 for key,label,params in [
  ('G00','全园 · 正北总览',(819,1040,1270,819,0,936,49)),
  ('G01','全园 · 西南鸟瞰',(131,865,2108,794,0,962,48)),
  ('B00','牛岛与单孔石拱桥',(758,13.7,756,652,2.85,610,29.3)),
  ('B01','05分05秒 · 牛岛与游乐区',(823,55,816,522,2,539,39)),
  ('B02','岛上看摩天轮',(613,1.95,650,463,15,491,42)),
  ('B03','临水作坊街外景',(832,23,1171,1008,5,934,31)),
  ('B04','02分45秒 · 北门文体馆',(578,48,703,795,7,396,38)),
  ('B05','低机位临湖看白桥',(755,4.3,680,665,2.3,613,29)),
  ('B06','水岸游船码头',(633,45,891,448,5,632,43)),
  ('B07','作坊临水院落',(826,20,1041,965,3,950,29)),
  ('B08','街巷檐下的牌匾',(1025,1.733,963,1013,2.235,956,42)),
  ('B09','游船码头的临水步道',(397,3.8,682,462,1.123,654,31)),
  ('B10','北侧田野与文体馆',(684,23,597,757,3.8,427,32)),
  ('B11','西南角临水外墙',(804,29.5,1172,903,2.4,1043,31)),
  ('B12','航拍观测 · 牛岛侧面',(462,40,440,643,1,697,35)),
  ('B13','粉色水寨与漂流河',(1020,22.83,621,952,2.48,535,33.4)),
  ('B14','大喇叭与高架平台',(1082,18.82,425,1136,8,478,39.4)),
  ('B15','西岛紫藤长廊',(435,1.63,1024,482,1.952,983,52.4)),
  ('B16','百鸟园与林梢',(549,22.5,1298,492,6.51,1232,33.9)),
  ('B17','水边的六角亭',(813,9.87,756,743,2.012,804,26.9)),
  ('B18','岛上观光小火车',(676,3.56,1132,705,1.37,1151,34.9)),
  ('B19','林下的梅花鹿围场',(760,3.49,1319,746,1.08,1304,31.7)),
  ('B20','营地木屋与步道',(850,3.78,1510,819,1.66,1465,34.6)),
  ('G02','场地对角全貌',(2011,662,2130,757,0,963,43))]:
  cams[key]=aerial(key+' · '+label,params)
 # Reference planes for designers, off by default. They never enter the Cycles ray scene.
 for key,source in [('A00','assets/scene.jpg'),('B01','305'),('B04','165'),('B11','200'),('B12','065'),('A03','285'),('A07','240'),('A09','270'),('A05','290')]:
  path=BASE/(source if source.endswith('.jpg') else 'evidence/flight/frames/'+source+'.jpg')
  if not path.is_file():continue
  data=cams[key].data;ref=data.background_images.new()
  ref.image=bpy.data.images.load(str(path),check_existing=True);ref.alpha=.54;ref.display_depth='FRONT'
  ref.frame_method='FIT';data.show_background_images=False
  cams[key]['对照']='同一景物，视点近似。打开相机属性中的背景图像可叠看。'
 scene.camera=cams['A00']
 return cams
def setup_view(scene,cams):
 for screen in bpy.data.screens:
  for area in screen.areas:
   if area.type!='VIEW_3D':continue
   space=area.spaces.active
   space.clip_start=.12;space.clip_end=6120
   space.shading.type='SOLID';space.shading.color_type='MATERIAL'
   space.shading.light='STUDIO';space.shading.show_cavity=False
   space.shading.show_object_outline=False;space.shading.show_shadows=False;space.shading.studio_light='outdoor.sl'
   space.overlay.show_overlays=False;space.region_3d.view_perspective='CAMERA'
   space.camera=cams['A00'];space.region_3d.view_camera_zoom=8
   space.region_3d.view_distance=254;space.region_3d.view_location=pt(576,529,12)

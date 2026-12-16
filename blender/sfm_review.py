"""Two *independent*, unscaled sparse survey trials. Requires PLY, camera JSON and lossless extracted PNG frames."""
from pathlib import Path
import json,sys,bpy,numpy as np
from mathutils import Matrix,Vector
root=Path(__file__).resolve().parents[1]
out=root/'evidence/sfm'
def read(p):return json.loads(p.read_text('utf8'))
def folder(parent,name):
 c=bpy.data.collections.new(name);parent.children.link(c);return c
def add(parent,n,mesh):
 o=bpy.data.objects.new(n,mesh);parent.objects.link(o);return o
def points(verts,faces,colors,group,n):
 me=bpy.data.meshes.new(n)
 me.from_pydata(verts.tolist(),[],faces)
 c=me.color_attributes.new('航拍采样色','BYTE_COLOR','POINT')
 rgba=np.hstack((colors/255.,np.ones((len(colors),1))))
 rgba[:,:3]=np.where(rgba[:,:3]<=.04045,rgba[:,:3]/12.92,((rgba[:,:3]+.055)/1.055)**2.4)
 c.data.foreach_set('color',rgba.astype('f').ravel());me.update()
 return add(group,n,me)
bpy.ops.wm.read_factory_settings(use_empty=True)
scenes=[];checks={}
for idx,(area,sub,ref,label) in enumerate([('wheel',0,'s038','01 · 摩天轮航段'),('workshop',1,'s195','02 · 作坊航段')]):
 s=bpy.context.scene if idx==0 else bpy.data.scenes.new(label)
 s.name=label+' · 独立坐标';scenes.append(s)
 d=out/area;info=read(d/'result.json');m=next(r for r in info['models'] if r['id']==sub)
 transform=read(d/f'poses-{sub}.json')
 f,cx,cy,k=m['cameras'][0]
 raw=np.loadtxt(d/f'points-{sub}.ply',skiprows=11)
 assert len(raw)==m['points'] and len(transform)==m['registered']
 xyz,colors=raw[:,:3],raw[:,3:]
 rawmesh=points(xyz,[],colors,folder(s.collection,label+' · 原始数据'),'原始点 · '+str(len(raw)))
 rawmesh.hide_viewport=True;rawmesh.hide_render=True
 rawmesh['说明']='原 PLY 顶点及 RGB 颜色。编辑模式查看。无控制点，无米制尺度。'
 # An indexed octahedral proxy at each measured sample, so it can be examined in solid viewport shading.
 origin=np.asarray(transform[ref][0])
 distance=np.linalg.norm(xyz-origin,axis=1)
 radius=np.clip(distance*.00235,.005,.049)
 unit=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])
 verts=(xyz[:,None,:]+unit[None,:,:]*radius[:,None,None]).reshape((-1,3))
 faces=np.array([[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]])
 faces=(faces[None,:,:]+np.arange(len(xyz))[:,None,None]*6).reshape((-1,3))
 g=folder(s.collection,label+' · 彩色点显示')
 proxy=points(verts,faces.tolist(),np.repeat(colors,6,axis=0),g,'可见点 · 每点一个小八面体 '+area)
 proxy['用途']='八面体半径只为便于观察，中心即稀疏点原始位置，不是实际体积。'
 s.world=bpy.data.worlds.new('暗底 '+area);s.world.color=(.009,.014,.018)
 s.render.engine='BLENDER_WORKBENCH';s.display.shading.light='FLAT';s.display.shading.color_type='VERTEX'
 s.display.shading.show_object_outline=False;s.display.shading.background_type='WORLD'
 s.render.resolution_x=960;s.render.resolution_y=544;s.render.resolution_percentage=100
 s.render.fps=23;s.view_settings.view_transform='Standard'
 s.frame_start=min(int(t[1:]) for t in transform)*23+1;s.frame_end=max(int(t[1:]) for t in transform)*23+1
 s['坐标系']='当前模型保留独立的 COLMAP 坐标与比例，不对齐地图、真北或另一航段。'
 s['源视频']='evidence/flight/原片.mp4';s['COLMAP 模型']=area+' / '+str(sub)
 s['重投影均差 px']=m['mean_error_px'];s['径向畸变 k1']=k
 cameras=folder(s.collection,label+' · 航拍机位')
 deviations=[];poses={}
 for code,(center,Rt) in sorted(transform.items()):
  t=int(code[1:]);caption=('%02d分%02d秒'%(t//60,t%60))+' · '+code
  camera=bpy.data.cameras.new(caption);cam=add(cameras,caption,camera)
  camera.sensor_fit='HORIZONTAL';camera.sensor_width=36;camera.lens=36*f/960
  camera.clip_start=.001;camera.clip_end=1800;camera.display_size=.145
  camera.passepartout_alpha=.87;camera.show_background_images=True
  R=np.array(Rt)[:,:3];tr=np.array(Rt)[:,3]
  assert np.linalg.norm(R@np.asarray(center)+tr)<1e-6
  rotation=Matrix((R.T@np.diag([1,-1,-1])).tolist())
  cam.location=center;cam.rotation_mode='QUATERNION';cam.rotation_quaternion=rotation.to_quaternion()
  # Endpoint projection test independent of Blender camera direction convention.
  axis=cam.rotation_quaternion@Vector((0,0,-1))
  deviations.append(float(np.linalg.norm(np.asarray(axis)-R[2,:])))
  cam['影像秒数']=t;cam['焦距 px']=f;cam['原径向畸变 k1']=k
  path=root/'.research-venv'/'sfm'/area/'images'/(code+'.png')
  if not path.exists():raise FileNotFoundError('Run tools/reconstruct.py --video evidence/flight/原片.mp4 --area '+area)
  im=bpy.data.images.load(str(path),check_existing=True);assert list(im.size)==[960,544]
  bg=camera.background_images.new();bg.image=im;bg.alpha=.26;bg.display_depth='BACK'
  bg.frame_method='FIT'
  mark=s.timeline_markers.new(code,frame=t*23+1);mark.camera=cam;poses[code]=cam
 s.camera=poses[ref];s.frame_set(int(ref[1:])*23+1)
 assert max(deviations)<1e-5
 checks[area]={'model':sub,'sparse_points':len(xyz),'poses':len(poses),'ref':ref,'max_axis_difference':max(deviations),'k1':k,'focal_px':f}
 print('YQA sfm',area,checks[area],flush=True)
bpy.context.window.scene=scenes[0]
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type!='VIEW_3D':continue
  sp=area.spaces.active
  sp.shading.type='SOLID';sp.shading.color_type='VERTEX';sp.shading.light='FLAT';sp.shading.show_object_outline=False
  sp.shading.background_type='WORLD';sp.overlay.show_overlays=False
  sp.use_local_camera=False;sp.camera=scenes[0].camera
  sp.clip_start=.001;sp.clip_end=1800
  sp.region_3d.view_location=(0,-3.1,1.2);sp.region_3d.view_distance=9.72
  sp.region_3d.view_perspective='CAMERA';sp.region_3d.view_camera_zoom=11
bpy.data.texts.new('阅读说明.txt').write('''永联农耕园 · 航拍稀疏点云
从右上角切换摩天轮和作坊两个场景。摄像机背景为实拍帧，前景彩色点为重建样本。
移动时间轴到命名标记可切换有解的相机。s038 表示 00:38，s195 表示 03:15。按小键盘 0 退出相机，再拖动中键观察点云。
两段时间轴只在解算成功的帧放置标记，中间帧沿用上一镜头。没有对飞行轨迹做插值。背景只供目视参考，F12 输出仅显示彩色点。
原始点对象默认隐藏，显示副本使用小八面体，中心与原始点一致。背景按简单针孔镜头展示，未在 Blender 内实现 SIMPLE_RADIAL 径向畸变校正。
各场景均未作空间配准、尺度恢复、坐标轴校准及深度补全。原始点含误匹配、移动物体和远景，不能作为测绘成果使用。两个解算结果不能直接拼接。
本文件供技术校核使用。漫游、材质、全景和影片请回到项目根目录。
''')
bpy.ops.file.pack_all()
assert sum(1 for im in bpy.data.images if im.packed_files)==108
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'航拍稀疏点云.blend'),compress=True,relative_remap=True)
(root/'evidence/validation/sfm.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2),'utf8')
print('YQA sfm packed',flush=True)

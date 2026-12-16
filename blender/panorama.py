"""Generate true equirectangular views with a Cycles panoramic camera at the 12 walkable landings."""
import sys,json,bpy,time,math,argparse
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'blender'))
from devices import cycles
from navigation import Map
from motion import unit
p=argparse.ArgumentParser()
p.add_argument('--width',default=4096,type=int)
p.add_argument('--samples',default=26,type=int)
p.add_argument('--ids',default=','.join(map(str,range(12))))
p.add_argument('--folder',default='renders/panorama')
a=p.parse_args(sys.argv[sys.argv.index('--')+1:])
out=root/a.folder;out.mkdir(exist_ok=True,parents=True)
s=bpy.context.scene;m=Map.from_file()
device=cycles(s,a.samples);s.view_settings.exposure=.46
s.render.resolution_x=a.width;s.render.resolution_y=a.width//2
s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95
s.render.image_settings.color_mode='RGB'
cam=bpy.data.cameras.new('等距柱状 · 360 度')
cam.type='PANO'
cam.panorama_type='EQUIRECTANGULAR'
cam.clip_start=.052;cam.clip_end=6200.
obj=bpy.data.objects.new('全景 · 游客相机',cam)
s.collection.objects.link(obj);s.camera=obj
for who in s.objects:
 if who.name.startswith('T · '):who.hide_render=True
for key in a.ids.split(','):
 i=int(key);name='P%02d'%i
 file=out/(name+'.jpg')
 if file.exists() and (out/(name+'.json')).exists():continue
 x,y,z,yaw=m.land(i)
 obj.location=(x,y,z+1.662)
 obj.rotation_euler=unit(yaw).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(file);t=time.monotonic()
 bpy.ops.render.render(write_still=True)
 meta=dict(type='EQUIRECTANGULAR',resolution=[a.width,a.width//2],location=list(obj.location),yaw_radians=yaw,
  id=i,name=m.spots[i][0],backend=device,samples=a.samples,seconds=round(time.monotonic()-t,3))
 (out/(name+'.json')).write_text(json.dumps(meta,ensure_ascii=False,indent=2),'utf8')
 print('YLP panorama',name,device,meta['seconds'],flush=True)


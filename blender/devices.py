"""Only configure the current Blender process and scene; no user preferences are saved."""
import bpy
def cycles(scene,samples=32,backend=None):
 scene.render.engine='CYCLES'
 prefs=bpy.context.preferences.addons['cycles'].preferences
 target='CPU'
 if backend!='CPU':
  for kind in ['OPTIX','CUDA','HIP','METAL','ONEAPI']:
   try:
    prefs.compute_device_type=kind;prefs.refresh_devices()
    found=[d for d in prefs.devices if d.type==kind]
    if not found:continue
    for d in prefs.devices:d.use=d.type==kind
    target=kind
    print('Renderer device:',target,[d.name for d in found],flush=True)
    break
   except (TypeError,RuntimeError):continue
 scene.cycles.device='CPU' if target=='CPU' else 'GPU'
 c=scene.cycles
 c.samples=samples;c.preview_samples=8;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE'
 if hasattr(c,'denoising_use_gpu'):c.denoising_use_gpu=target=='OPTIX'
 if hasattr(c,'preview_denoising_use_gpu'):c.preview_denoising_use_gpu=target=='OPTIX'
 c.use_adaptive_sampling=True;c.adaptive_threshold=.016 if samples>45 else .028
 c.adaptive_min_samples=min(12,max(3,int(samples/4)))
 c.max_bounces=7;c.diffuse_bounces=3;c.glossy_bounces=3;c.transmission_bounces=4;c.transparent_max_bounces=6
 c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=4.0
 scene.render.resolution_percentage=100
 scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB'
 scene.render.resolution_x=1920;scene.render.resolution_y=1080
 scene.render.film_transparent=False
 scene.render.use_file_extension=True
 scene.render.use_persistent_data=True
 scene.view_settings.view_transform='AgX'
 scene.view_settings.look='AgX - Medium High Contrast'
 scene.view_settings.exposure=0
 return target
if __name__=='__main__':
 scene=bpy.context.scene
 print('Chosen:',cycles(scene,8))
 scene.render.resolution_x=320;scene.render.resolution_y=180
 bpy.ops.render.render()

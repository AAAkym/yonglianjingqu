"""Build a private Blender preferences file for the viewer. Never update the user's profile."""
import os,bpy
from pathlib import Path
root=Path(__file__).resolve().parents[1]
target=(root/'.runtime'/'profile').resolve()
if Path(os.environ.get('BLENDER_USER_CONFIG','')).resolve()!=target:raise ValueError('Set BLENDER_USER_CONFIG to .runtime/profile first')
target.mkdir(exist_ok=True,parents=True)
assert Path(bpy.utils.user_resource('CONFIG')).resolve()==target
pref=bpy.context.preferences
pref.view.show_splash=False
pref.view.show_navigate_ui=False
pref.view.language='zh_HANS'
pref.view.use_translate_interface=True
pref.view.use_translate_tooltips=True
pref.view.use_translate_new_dataname=False
pref.filepaths.save_version=1
pref.filepaths.use_auto_save_temporary_files=False
bpy.ops.wm.save_userpref()
print('Config',target)


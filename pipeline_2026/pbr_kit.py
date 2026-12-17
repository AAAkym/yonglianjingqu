"""
Shared Blender 5.3 High-Precision PBR Material & Metric UV/Bevel Geometry Kit for Yonglian Park 2026.
Every module in pipeline_2026 imports this kit so coordinates, 2K WebP PBR textures, Clearcoat/Emission,
metric UV projection (UVMap) and secondary lightmap UV (UVMap_GI) are 100% unified.
"""
import json, math, os
from pathlib import Path
import bpy, bmesh
from mathutils import Vector, Matrix

ROOT = Path(os.environ.get("YONGLIAN_ROOT", "/mnt/work/AI/AI-Workspace/yonglianjingqu"))
TEX_DIR = ROOT / "assets/textures_pbr"
AI3D_DIR = ROOT / "assets/ai3d_models"
CONTRACT = json.loads((ROOT / "pipeline_2026/spatial_contract.json").read_text(encoding="utf-8"))

S = 0.54
U0, V0 = 800.0, 900.0
WATER_Z = -0.38
GROUND_Z = 0.45

def bl_xy(u: float, v: float):
    return ((u - U0) * S, (V0 - v) * S)

def bl_xyz(u: float, v: float, z: float = GROUND_Z):
    return ((u - U0) * S, (V0 - v) * S, z)

def ensure_collection(name: str, parent=None):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col

def _load_image_cached(filename: str, is_data: bool = False):
    p = TEX_DIR / filename
    if not p.exists():
        p_png = p.with_suffix(".png")
        p = p_png if p_png.exists() else p
    key = p.name
    if key in bpy.data.images:
        img = bpy.data.images[key]
    else:
        img = bpy.data.images.load(str(p), check_existing=True)
        img.name = key
    img.colorspace_settings.name = 'Non-Color' if is_data else 'sRGB'
    return img

def get_pbr_material(
    mat_name: str,
    tex_set: str = None,
    tint=(1.0, 1.0, 1.0),
    uv_scale: float = 1.0,
    roughness_mult: float = 1.0,
    metallic_override: float = None,
    normal_strength: float = 1.0,
    clearcoat: float = 0.0,
    clearcoat_roughness: float = 0.15,
    emission_color=None,
    emission_strength: float = 0.0,
    alpha: float = 1.0,
    base_color=(0.75, 0.75, 0.75),
    roughness: float = 0.55,
    metallic: float = 0.0,
):
    """Create or retrieve a glTF-2.0 compliant Blender 5.3 Principled BSDF material with 2K PBR maps."""
    if mat_name in bpy.data.materials:
        return bpy.data.materials[mat_name]

    mat = bpy.data.materials.new(name=mat_name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (620, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (260, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # Blender 5.x Principled BSDF socket names
    def set_in(sock_names, val):
        for sn in (sock_names if isinstance(sock_names, (list, tuple)) else [sock_names]):
            if sn in bsdf.inputs:
                bsdf.inputs[sn].default_value = val
                return bsdf.inputs[sn]
        return None

    set_in("Base Color", (*base_color, 1.0))
    set_in("Roughness", roughness)
    set_in("Metallic", metallic if metallic_override is None else metallic_override)
    set_in(["Coat Weight", "Clearcoat"], clearcoat)
    set_in(["Coat Roughness", "Clearcoat Roughness"], clearcoat_roughness)
    if alpha < 0.999:
        set_in("Alpha", alpha)
        if hasattr(mat, "blend_method"):
            mat.blend_method = 'BLEND'

    if emission_color is not None and emission_strength > 0.0:
        set_in(["Emission Color", "Emission"], (*emission_color, 1.0))
        set_in("Emission Strength", emission_strength)

    if tex_set is not None:
        uv_node = nt.nodes.new("ShaderNodeUVMap")
        uv_node.uv_map = "UVMap"
        uv_node.location = (-860, 0)

        mapping = nt.nodes.new("ShaderNodeMapping")
        mapping.location = (-660, 0)
        mapping.inputs["Scale"].default_value = (uv_scale, uv_scale, uv_scale)
        nt.links.new(uv_node.outputs["UV"], mapping.inputs["Vector"])

        alb_node = nt.nodes.new("ShaderNodeTexImage")
        alb_node.location = (-380, 260)
        alb_node.image = _load_image_cached(f"{tex_set}_albedo.webp", is_data=False)
        nt.links.new(mapping.outputs["Vector"], alb_node.inputs["Vector"])

        if tint != (1.0, 1.0, 1.0):
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = 'RGBA'
            mix.blend_type = 'MULTIPLY'
            mix.location = (-80, 260)
            mix.inputs["Factor"].default_value = 1.0
            mix.inputs[6].default_value = (*tint, 1.0)
            nt.links.new(alb_node.outputs["Color"], mix.inputs[6])
            mix.inputs[7].default_value = (*tint, 1.0)
            nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
        else:
            nt.links.new(alb_node.outputs["Color"], bsdf.inputs["Base Color"])

        # Packed ORM (R=AO, G=Roughness, B=Metallic) — glTF exporter natively recognizes SeparateColor -> Roughness/Metallic + Occlusion!
        orm_path = TEX_DIR / f"{tex_set}_orm.webp"
        if orm_path.exists() or orm_path.with_suffix(".png").exists():
            orm_node = nt.nodes.new("ShaderNodeTexImage")
            orm_node.location = (-380, -20)
            orm_node.image = _load_image_cached(f"{tex_set}_orm.webp", is_data=True)
            nt.links.new(mapping.outputs["Vector"], orm_node.inputs["Vector"])

            sep = nt.nodes.new("ShaderNodeSeparateColor")
            sep.location = (-120, -20)
            nt.links.new(orm_node.outputs["Color"], sep.inputs["Color"])

            if abs(roughness_mult - 1.0) > 1e-3:
                rmul = nt.nodes.new("ShaderNodeMath")
                rmul.operation = 'MULTIPLY'
                rmul.use_clamp = True
                rmul.location = (60, -20)
                rmul.inputs[1].default_value = roughness_mult
                nt.links.new(sep.outputs["Green"], rmul.inputs[0])
                nt.links.new(rmul.outputs["Value"], bsdf.inputs["Roughness"])
            else:
                nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])

            if metallic_override is None:
                nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

            # Connect glTF Occlusion custom node group so exported GLB embeds real AO channel!
            if "glTF Material Output" not in bpy.data.node_groups:
                ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
                ng.interface.new_socket(name="Occlusion", in_out='INPUT', socket_type='NodeSocketFloat')
            gltf_out = nt.nodes.new("ShaderNodeGroup")
            gltf_out.node_tree = bpy.data.node_groups["glTF Material Output"]
            gltf_out.location = (260, -280)
            nt.links.new(sep.outputs["Red"], gltf_out.inputs["Occlusion"])

        # OpenGL Tangent Normal Map
        nrm_path = TEX_DIR / f"{tex_set}_normal.webp"
        if nrm_path.exists() or nrm_path.with_suffix(".png").exists():
            nrm_tex = nt.nodes.new("ShaderNodeTexImage")
            nrm_tex.location = (-380, -300)
            nrm_tex.image = _load_image_cached(f"{tex_set}_normal.webp", is_data=True)
            nt.links.new(mapping.outputs["Vector"], nrm_tex.inputs["Vector"])

            nrm_map = nt.nodes.new("ShaderNodeNormalMap")
            nrm_map.location = (-80, -300)
            nrm_map.uv_map = "UVMap"
            nrm_map.inputs["Strength"].default_value = normal_strength
            nt.links.new(nrm_tex.outputs["Color"], nrm_map.inputs["Color"])
            nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    return mat

def apply_box_uv(mesh: bpy.types.Mesh, meters_per_tile: float = 2.0):
    """Apply clean metric world/local cubic UV projection so NO face ever has zero/stretched UVs."""
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    inv_s = 1.0 / max(0.05, meters_per_tile)
    for f in bm.faces:
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in f.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * inv_s, co.y * inv_s
            elif ax >= ay:
                u, v = co.y * inv_s, co.z * inv_s
            else:
                u, v = co.x * inv_s, co.z * inv_s
            loop[uv_layer].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()

def finalize_object(
    obj: bpy.types.Object,
    collection: bpy.types.Collection,
    material: bpy.types.Material = None,
    meters_per_tile: float = 2.0,
    bevel_width: float = 0.0,
    bevel_segments: int = 2,
    auto_uv: bool = True,
    shade_smooth: bool = False,
):
    if obj.name not in collection.objects:
        collection.objects.link(obj)
    for c in list(obj.users_collection):
        if c != collection:
            c.objects.unlink(obj)
    if obj.type == 'MESH' and obj.data is not None:
        if material is not None:
            if len(obj.data.materials) == 0:
                obj.data.materials.append(material)
            else:
                obj.data.materials[0] = material
        if bevel_width > 0.0:
            bev = obj.modifiers.new(name="Bevel", type='BEVEL')
            bev.width = bevel_width
            bev.segments = bevel_segments
            bev.limit_method = 'ANGLE'
            bev.angle_limit = math.radians(32.0)
            bev.harden_normals = False
        if auto_uv:
            apply_box_uv(obj.data, meters_per_tile=meters_per_tile)
        if shade_smooth:
            for poly in obj.data.polygons:
                poly.use_smooth = True
    return obj

def import_ai3d_glb(glb_stem: str, target_collection: bpy.types.Collection, instance_name: str, location=(0,0,0), rotation_z=0.0, target_height_m=1.8):
    """Import a Colab TripoSR refined GLB mesh, scale to exact metric height, and place in collection."""
    glb_path = AI3D_DIR / f"{glb_stem}.glb"
    if not glb_path.exists():
        return None
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    imported = [o for o in bpy.data.objects if o not in before and o.type == 'MESH']
    if not imported:
        return None
    mesh_obj = imported[0]
    mesh_obj.name = instance_name
    # Remove any extra empties created by glTF import
    for o in [x for x in bpy.data.objects if x not in before and x != mesh_obj]:
        bpy.data.objects.remove(o, do_unlink=True)
    # Measure current Z span and normalize base to 0
    zs = [v.co.z for v in mesh_obj.data.vertices]
    ys = [v.co.y for v in mesh_obj.data.vertices]
    xs = [v.co.x for v in mesh_obj.data.vertices]
    z_span = max(1e-4, max(zs) - min(zs))
    s = target_height_m / z_span
    cx, cy, min_z = 0.5*(min(xs)+max(xs)), 0.5*(min(ys)+max(ys)), min(zs)
    for v in mesh_obj.data.vertices:
        v.co.x = (v.co.x - cx) * s
        v.co.y = (v.co.y - cy) * s
        v.co.z = (v.co.z - min_z) * s
    mesh_obj.data.update()
    mesh_obj.location = location
    mesh_obj.rotation_euler = (0.0, 0.0, rotation_z)
    mesh_obj.scale = (1.0, 1.0, 1.0)
    # Ensure vertex-color Principled BSDF material if none exists
    vc_layer = mesh_obj.data.color_attributes[0].name if len(mesh_obj.data.color_attributes) > 0 else None
    if vc_layer:
        mname = f"Mat_{glb_stem}_VC"
        if mname not in bpy.data.materials:
            m = bpy.data.materials.new(mname)
            m.use_nodes = True
            nt = m.node_tree
            bsdf = nt.nodes.get("Principled BSDF")
            attr = nt.nodes.new("ShaderNodeVertexColor")
            attr.layer_name = vc_layer
            attr.location = (-300, 200)
            nt.links.new(attr.outputs["Color"], bsdf.inputs["Base Color"])
            bsdf.inputs["Roughness"].default_value = 0.42 if "ox_plow" in glb_stem else 0.72
            bsdf.inputs["Metallic"].default_value = 0.78 if "ox_plow" in glb_stem else 0.0
        mesh_obj.data.materials.clear()
        mesh_obj.data.materials.append(bpy.data.materials[mname])
    finalize_object(mesh_obj, target_collection, auto_uv=False, shade_smooth=True)
    return mesh_obj

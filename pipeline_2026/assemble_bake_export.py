"""
Blender assembly and Cycles UV2 (TEXCOORD_1) indirect GI and contact AO baker,
4K Zone GI & 5x 360° HDR Probe Baker, 8-Camera + 6-HD-Aerial Benchmark Renderer, Master .blend Saver & GLB Exporter.
"""
import argparse, json, math, os, sys, time, shutil
from collections import deque
from pathlib import Path
import bpy, bmesh
import numpy as np
from mathutils import Vector

ROOT = Path(os.environ.get("YONGLIAN_ROOT", "/mnt/work/AI/AI-Workspace/yonglianjingqu"))
PIPE_DIR = ROOT / "pipeline_2026"
if str(PIPE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPE_DIR))

import pbr_kit
from uv_atlas import aligned_chart, shelf_pack, nearest_valid, smooth_padded
from pbr_kit import CONTRACT, GROUND_Z, WATER_Z, bl_xyz, ensure_collection, import_ai3d_glb

def parse_cli_args():
    argv = sys.argv
    argv = argv[argv.index("--") + 1:] if "--" in argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--pack-uv2", action="store_true", help="Deterministically pack UVMap_GI (TEXCOORD_1) atlases on hero architecture & interiors")
    ap.add_argument("--bake-uv2", action="store_true", help="Bake Cycles Ray-Traced Indirect Lightmaps & Multi-Bounce AO on UVMap_GI")
    ap.add_argument("--uv2-groups", type=str, default="all", help="Comma-separated UV2 group indices (0,1,2,3) or 'all'")
    ap.add_argument("--bake-probes", action="store_true", help="Bake 5x 2K 360 Radiance HDR reflection probes via Cycles GPU")
    ap.add_argument("--bake-gi", action="store_true", help="Bake high-sample 4K Cycles GI/AO maps for the 4 core zones")
    ap.add_argument("--gi-zones", type=str, default="all", help="Comma-separated zone indices (0,1,2,3) or 'all'")
    ap.add_argument("--render-benchmarks", action="store_true", help="Render 8 calibrated Cycles views")
    ap.add_argument("--export-glbs", action="store_true", help="Export 5 modular GLB chunks")
    ap.add_argument("--chunks", type=str, default="all", help="Comma-separated GLB chunk stems or 'all'")
    ap.add_argument("--save-blend", action="store_true", help="Save master .blend files")
    return ap.parse_args(argv)

def setup_clean_scene_and_optix():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1.0

    scene.render.engine = 'CYCLES'
    cycles = scene.cycles
    cycles.samples = 64
    cycles.use_denoising = True
    cycles.max_bounces = 6
    cycles.diffuse_bounces = 3
    cycles.glossy_bounces = 3
    cycles.transmission_bounces = 4

    used_gpu = "CPU"
    try:
        prefs = bpy.context.preferences.addons['cycles'].preferences
        for dev_type in ('OPTIX', 'CUDA'):
            try:
                prefs.compute_device_type = dev_type
                prefs.get_devices()
                gpus = [d for d in prefs.devices if d.type == dev_type]
                if gpus:
                    for d in prefs.devices:
                        d.use = (d.type == dev_type)
                    cycles.device = 'GPU'
                    used_gpu = f"{dev_type}:{gpus[0].name}"
                    break
            except Exception:
                continue
    except Exception as exc:
        print("[WARN] GPU setup fallback:", exc)
    print(f"[Cycles] Active compute device -> {used_gpu}")
    return scene, used_gpu

def setup_world_and_lighting(scene):
    col = ensure_collection("00_Verification_Cameras_And_Lighting")

    world = bpy.data.worlds.new("Yonglian_Jiangnan_World")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    out.location = (420, 0)
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.location = (180, 0)
    bg.inputs["Strength"].default_value = 1.28
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.location = (-160, 0)
    # Prefer Colab 32-bit Radiance HDR physical sky if present, fallback to 4K WebP
    sky_hdr = ROOT / "assets/textures_pbr/jiangnan_sky_day_4k.hdr"
    sky_p = sky_hdr if sky_hdr.exists() else (ROOT / "assets/textures_pbr/jiangnan_sky_4k.webp")
    if not sky_p.exists():
        sky_p = sky_p.with_suffix(".png")
    if sky_p.exists():
        env.image = bpy.data.images.load(str(sky_p), check_existing=True)
        nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    else:
        bg.inputs["Color"].default_value = (0.62, 0.76, 0.92, 1.0)
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    sun_data = bpy.data.lights.new("Jiangnan_Sun", type='SUN')
    sun_data.energy = 4.2
    sun_data.color = (1.0, 0.955, 0.88)
    sun_data.angle = math.radians(1.3)
    sun_obj = bpy.data.objects.new("Jiangnan_Sun", sun_data)
    sun_obj.location = (0, 0, 120)
    # Match the day sky and the real-time solar vector in Z-up Blender coordinates.
    sun_obj.rotation_euler = Vector((-.59,-.39,.74)).to_track_quat('Z','Y').to_euler()
    col.objects.link(sun_obj)

    for wi in CONTRACT["walkin_interiors"]:
        cx, cy, cz = wi["bl_pos"]
        for idx, (ox, oy, oz, energy, col_rgb) in enumerate([
            (0.0, 0.0, 3.35, 440.0, (1.0, 0.83, 0.58)),
            (-3.2, 1.4, 2.75, 280.0, (1.0, 0.77, 0.49)),
            (3.2, -1.2, 2.75, 280.0, (1.0, 0.79, 0.52)),
        ]):
            ld = bpy.data.lights.new(f"Light_{wi['id']}_{idx}", type='POINT')
            ld.energy = energy
            ld.color = col_rgb
            ld.shadow_soft_size = 0.75
            lo = bpy.data.objects.new(f"Light_{wi['id']}_{idx}", ld)
            lo.location = (cx + ox, cy + oy, cz + oz)
            col.objects.link(lo)

    for cam_spec in CONTRACT["benchmark_cameras"]:
        cd = bpy.data.cameras.new(cam_spec["id"])
        cd.sensor_fit = 'VERTICAL'
        cd.lens_unit = 'FOV'
        cd.angle = math.radians(cam_spec["fov_deg"])
        cd.clip_start = 0.15
        cd.clip_end = 2500.0
        co = bpy.data.objects.new(cam_spec["id"], cd)
        tx, ty, tz = cam_spec["three_eye"]
        lx, ly, lz = cam_spec["three_look"]
        eye_bl = Vector((tx, -tz, ty))
        look_bl = Vector((lx, -lz, ly))
        co.location = eye_bl
        direction = (look_bl - eye_bl).normalized()
        co.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
        col.objects.link(co)
    if "CAM_01_COW_SLUICE_WHEEL" in bpy.data.objects:
        scene.camera = bpy.data.objects["CAM_01_COW_SLUICE_WHEEL"]

def ensure_colab_ai3d_placements():
    placements = [
        ("ColabAI_cow_statue", "07_CowIsland_Hero", "ColabAI_CowIsland_DairyCow", bl_xyz(569.5, 625.0, GROUND_Z + 0.08), math.radians(35.0), 1.55),
        ("ColabAI_ox_plow", "08_Gates_And_SportsHall", "ColabAI_NorthAvenue_OxPlow", bl_xyz(744.0, 402.0, GROUND_Z + 0.32), math.radians(-50.0), 1.95),
        ("ColabAI_stone_mill", "05_WalkIn_Interiors_Hero", "ColabAI_TofuWorkshop_StoneMill", bl_xyz(1018.2, 856.6, GROUND_Z + 0.10), math.radians(20.0), 1.25),
        ("ColabAI_alpaca", "09_WaterPark_And_PetPark", "ColabAI_PetPark_Alpaca_01", bl_xyz(436.5, 982.5, GROUND_Z + 0.06), math.radians(65.0), 1.38),
        ("ColabAI_capybara", "09_WaterPark_And_PetPark", "ColabAI_PetPark_Capybara_01", bl_xyz(589.5, 969.0, GROUND_Z + 0.06), math.radians(-25.0), 0.76),
    ]
    existing_names = {o.name.lower() for o in bpy.data.objects}
    placed = []
    for stem, col_name, inst_name, loc, rot_z, h_m in placements:
        if any(stem.lower() in n for n in existing_names) or inst_name.lower() in existing_names:
            continue
        col = ensure_collection(col_name)
        obj = import_ai3d_glb(stem, col, inst_name, location=loc, rotation_z=rot_z, target_height_m=h_m)
        if obj is not None:
            placed.append(inst_name)
    print(f"[ColabAI 3D] Verified/placed AI meshes: {placed}")

# ==============================================================================
# TRUE UV2 (TEXCOORD_1) CONNECTED-PLANAR-ISLAND PACKER & CYCLES GI/AO BAKER
# ==============================================================================
UV2_GROUPS = [
    ("tofu_indoor", 2048, 72, "05_WalkIn_Interiors_Hero", "S01"),
    ("wine_indoor", 2048, 72, "05_WalkIn_Interiors_Hero", "S02"),
    ("workshop_courtyards", 4096, 56, "04_Jiangnan_Workshops_Exterior", None),
    ("bridges_gates_hero", 4096, 56, ["03_Bridges_Hero", "07_CowIsland_Hero", "08_Gates_And_SportsHall"], None),
]

def _collect_uv2_group_objects(col_spec, room_id=None):
    cols = [col_spec] if isinstance(col_spec, str) else col_spec
    room_center = None
    if room_id:
        wi = next(x for x in CONTRACT["walkin_interiors"] if x["id"] == room_id)
        room_center = Vector(wi["bl_pos"])
    candidates = []
    for cname in cols:
        col = bpy.data.collections.get(cname)
        if not col:
            continue
        for obj in sorted(col.all_objects, key=lambda o: o.name):
            if obj.type != 'MESH' or obj.data is None:
                continue
            # Skip multi-user linked instances (e.g. 90 urns) or animated rotors or ultra-dense corrugated roofs
            if obj.data.users > 1:
                continue
            if any(k in obj.name.lower() for k in ("rotor", "gondola", "blades", "tile", "roof_tiles", "stream", "droplet", "lifebuoy")):
                continue
            n_polys = len(obj.data.polygons)
            if n_polys == 0 or n_polys > 22000:
                continue
            if room_center is not None:
                world_c = obj.matrix_world.translation
                if (world_c - room_center).xy.length > 16.5:
                    continue
            candidates.append(obj)
    return candidates

def pack_uv2_hero_atlases():
    """
    Deterministically unwrap & shelf-pack non-overlapping UVMap_GI (exported as glTF TEXCOORD_1 = uv1)
    across all 4 hero architectural & walk-in interior groups, assigning userData lightMap & aoMap filenames.
    Each atlas has an explicit, pixel-aligned gutter. Pack on the same geometry used for export.
    """
    t0 = time.time()
    summary = {}
    for gname, res, _, col_spec, room_id in UV2_GROUPS:
        objs = _collect_uv2_group_objects(col_spec, room_id)
        if not objs:
            summary[gname] = 0
            continue

        # Extract connected co-planar/smooth islands across all objects in this group
        islands = []  # (obj_idx, face_indices, local_2d_loops, width_m, height_m)
        bms = []
        original_area = aligned_area = 0.
        for oi, obj in enumerate(objs):
            bm = bmesh.new()
            bm.from_mesh(obj.data)
            bm.faces.ensure_lookup_table()
            bms.append(bm)
            mw3 = obj.matrix_world.to_3x3().inverted_safe().transposed()
            visited = [False] * len(bm.faces)
            cos_thresh = math.cos(math.radians(44.0))

            for fi, f0 in enumerate(bm.faces):
                if visited[fi]:
                    continue
                visited[fi] = True
                seed_n = (mw3 @ f0.normal).normalized() if f0.normal.length > 1e-6 else Vector((0, 0, 1))
                patch_faces = [f0]
                q = deque([f0])
                while q:
                    cf = q.popleft()
                    for e in cf.edges:
                        for nf in e.link_faces:
                            nfi = nf.index
                            if not visited[nfi]:
                                nn = (mw3 @ nf.normal).normalized() if nf.normal.length > 1e-6 else seed_n
                                if seed_n.dot(nn) >= cos_thresh:
                                    visited[nfi] = True
                                    patch_faces.append(nf)
                                    q.append(nf)

                # Orthonormal 2D basis in world meters for zero distortion
                up_ref = Vector((0, 0, 1)) if abs(seed_n.z) < 0.92 else Vector((1, 0, 0))
                tu = up_ref.cross(seed_n).normalized()
                tv = seed_n.cross(tu).normalized()

                face_uvs = []
                mw = obj.matrix_world
                for pf in patch_faces:
                    luvs = []
                    for loop in pf.loops:
                        wco = mw @ loop.vert.co
                        u = wco.dot(tu)
                        v = wco.dot(tv)
                        luvs.append((u, v))
                    face_uvs.append((pf.index, luvs))

                chart, w, h, before, after = aligned_chart(face_uvs)
                islands.append((oi, chart, w, h))
                original_area += before
                aligned_area += after

        # Gutter width is independent of the geometric scale of the scene.
        padding = 2 if len(islands) < res*res/48 else 1
        placements, texel_density = shelf_pack(islands, res, padding)
        uv_layers = []
        for bm in bms:
            if "UVMap" not in bm.loops.layers.uv:
                bm.loops.layers.uv.new("UVMap")
            uv2 = bm.loops.layers.uv.get("UVMap_GI") or bm.loops.layers.uv.new("UVMap_GI")
            uv_layers.append(uv2)

        for (oi, norm_faces, w, h), (ox, oy, nw, nh) in zip(islands, placements, strict=True):
            sx, sy = (nw-.08)/w, (nh-.08)/h
            bm = bms[oi]
            uv2 = uv_layers[oi]
            for pfi, luvs in norm_faces:
                pf = bm.faces[pfi]
                for loop, (lu, lv) in zip(pf.loops, luvs):
                    loop[uv2].uv = ((ox + .04 + lu*sx) / res, (oy + .04 + lv*sy) / res)

        for oi, obj in enumerate(objs):
            bms[oi].to_mesh(obj.data)
            bms[oi].free()
            if "UVMap" in obj.data.uv_layers:
                obj.data.uv_layers.active = obj.data.uv_layers["UVMap"]
                obj.data.uv_layers["UVMap"].active_render = True
            obj["lightMap"] = f"lm_{gname}.webp"
            obj["aoMap"] = f"ao_{gname}.webp"
            obj.data.update()

        summary[gname] = {"objects": len(objs), "islands": len(islands), "resolution": res,
                          "packed": len(placements), "gutter_px": padding, "texels_per_m": round(texel_density,3),
                          "bounds_area_saved_pct": round(100*(1-aligned_area/original_area),2),
                          "chart_coverage_pct": round(100*sum(w*h for x,y,w,h in placements)/(res*res),2)}
        print(f"[UV2 Packer] {gname}: {summary[gname]}", flush=True)
    print(f"[UV2 Packer] Completed all 4 hero UV2 atlases in {time.time()-t0:.2f}s")
    return summary

def _contact_material(distance_m, samples):
    mat = bpy.data.materials.new("__Contact_AO_Proxy__")
    mat.use_nodes = True
    tree = mat.node_tree
    tree.nodes.clear()
    ao = tree.nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples, ao.inside, ao.only_local = samples, False, False
    ao.inputs["Distance"].default_value = distance_m
    # Store coverage explicitly. Zero occlusion is also a valid foreground sample.
    channels = tree.nodes.new("ShaderNodeCombineColor")
    channels.mode = 'RGB'
    channels.inputs[1].default_value = 1.
    tree.links.new(ao.outputs["AO"], channels.inputs[0])
    emission = tree.nodes.new("ShaderNodeEmission")
    tree.links.new(channels.outputs[0], emission.inputs["Color"])
    tree.links.new(emission.outputs[0], tree.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])
    return mat


def _write_atlas(rgb, name, paths):
    h,w = rgb.shape[:2]
    image = bpy.data.images.new(name, width=w, height=h, alpha=False, is_data=True)
    try:
        # Values are already encoded for their consumers (sRGB for indirect, linear for AO).
        image.colorspace_settings.name = "Non-Color"
        rgba = np.ones((h,w,4), np.float32)
        rgba[:,:,:3] = rgb
        image.pixels.foreach_set(rgba.ravel())
        image.file_format = 'WEBP'
        output = paths[0]
        staging = output.with_name("." + output.stem + ".baking.webp")
        image.filepath_raw = str(staging)
        image.save(quality=96)
        staging.replace(output)
        for copy in paths[1:]:
            shutil.copyfile(output, copy)
    finally:
        bpy.data.images.remove(image)


def _read_texture(image, res):
    buf = np.empty(res*res*4, np.float32)
    image.pixels.foreach_get(buf)
    return buf.reshape((res,res,4))


def _ao_profile(values):
    return {"mean": round(float(values.mean()),5), "std": round(float(values.std()),5),
            "below_0.18_pct": round(float((values<.18).mean())*100,4),
            "above_0.90_pct": round(float((values>.90).mean())*100,4),
            "p01_p05_p25_p50_p75_p95_p99": np.percentile(values,[1,5,25,50,75,95,99]).round(4).tolist()}


def _bake_proxy(scene, proxy_obj, bake_img, objs, gname, res, samples, indoors, lm_dir, tex_dir):
    proxy_me = proxy_obj.data
    slots = list(proxy_me.materials)
    view_layer = scene.view_layers[0]
    distance_m = 1.15 if indoors else 2.8
    contact = _contact_material(distance_m,16)
    info = {"distance_m": distance_m, "ao_node_samples": 16, "resolution": res,
            "ao_bake_samples": 8, "indirect_samples": samples}
    original_selection = list(bpy.context.selected_objects)
    original_active = view_layer.objects.active
    prev_denoise, prev_samples = scene.cycles.use_denoising, scene.cycles.samples
    prev_hide = [(obj, obj.hide_render) for obj in objs]
    targets = []
    def make_target(mat):
        nt = mat.node_tree
        active = nt.nodes.active
        selected = [n for n in nt.nodes if n.select]
        for n in selected:
            n.select = False
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = bake_img
        node.select = True
        nt.nodes.active = node
        targets.append((nt,node,active,selected))

    try:
        for obj,_ in prev_hide:
            obj.hide_render = True
        scene.cycles.use_denoising = False
        bpy.ops.object.select_all(action='DESELECT')
        proxy_obj.select_set(True)
        view_layer.objects.active = proxy_obj
        # UV0 remains the material input. Name UV2 explicitly as the output in both passes.
        proxy_me.uv_layers["UVMap"].active_render = True
        params = dict(uv_layer="UVMap_GI", margin=0, use_clear=True, use_selected_to_active=False)
        for slot in range(len(slots)):
            proxy_me.materials[slot] = contact
        make_target(contact)
        scene.cycles.samples = info["ao_bake_samples"]
        view_layer.update()
        if 'FINISHED' not in bpy.ops.object.bake(type='EMIT', **params):
            raise RuntimeError(f"Contact AO bake failed for {gname}")
        data = _read_texture(bake_img,res)
        valid = data[:,:,1] > .5
        if not .005 < valid.mean() < .999:
            raise RuntimeError(f"Bad AO coverage for {gname}: {valid.mean()}")
        nearest = nearest_valid(valid)
        # Retain ambient fill on the darkest seams. Flat surfaces remain white.
        ao = smooth_padded(np.clip(data[:,:,:1],0.,1.), nearest, .63)
        ao = .205 + .795*np.power(ao,1.08)
        info["coverage"] = round(float(valid.mean()),6)
        info["ao_on_surfaces"] = _ao_profile(ao[:,:,0][valid])
        info["ao_padded"] = _ao_profile(ao)
        print(f"[Contact AO] {gname}: {info}",flush=True)
        _write_atlas(ao, gname+"_ao", [d/f"ao_{gname}.webp" for d in (lm_dir,tex_dir)])
        del ao,data

        for i,mat in enumerate(slots):
            proxy_me.materials[i] = mat
        for mat in dict.fromkeys(slots):
            if mat is None or not mat.use_nodes:
                raise RuntimeError(f"Unshaded bake slot in {gname}")
            make_target(mat)
        scene.cycles.samples = samples
        view_layer.update()
        if 'FINISHED' not in bpy.ops.object.bake(type='DIFFUSE', pass_filter={'INDIRECT'}, **params):
            raise RuntimeError(f"Diffuse indirect bake failed for {gname}")
        data = _read_texture(bake_img,res)
        lm = np.maximum(data[:,:,:3],0.)
        lm /= 1.+lm*.85
        p96 = float(np.percentile(lm[valid],96))
        if not np.isfinite(p96) or p96 < 1e-6:
            raise RuntimeError(f"Empty indirect light field: {gname}")
        info["indirect_p96"] = round(p96,5)
        # AO is applied by the PBR shader exactly once. The light map stores bounce irradiance.
        lm *= (.53 if indoors else .34) / max(.25,p96)
        lm = smooth_padded(np.minimum(lm,.78), nearest,.92)
        srgb = np.where(lm<=.0031308,12.92*lm,1.055*lm**(1/2.4)-.055)
        _write_atlas(srgb, gname+"_indirect", [d/f"lm_{gname}.webp" for d in (lm_dir,tex_dir)])
        return info
    finally:
        for i,mat in enumerate(slots):
            proxy_me.materials[i] = mat
        for nt,node,active,selected in targets:
            nt.nodes.remove(node)
            for n in selected:
                n.select = True
            nt.nodes.active = active
        bpy.data.materials.remove(contact)
        for obj,hidden in prev_hide:
            obj.hide_render = hidden
        scene.cycles.use_denoising, scene.cycles.samples = prev_denoise, prev_samples
        for obj in original_selection:
            obj.select_set(True)
        view_layer.objects.active = original_active
        bpy.data.objects.remove(proxy_obj, do_unlink=True)
        bpy.data.meshes.remove(proxy_me)
        bpy.data.images.remove(bake_img)


def bake_uv2_hero_lightmaps(scene, groups_filter="all"):
    """Bake contact AO and multi-bounce indirect lighting on the exported chart layout."""
    lm_dir = ROOT / "web/public/assets/lightmaps"
    tex_dir = ROOT / "web/public/assets/textures"
    lm_dir.mkdir(parents=True, exist_ok=True)
    tex_dir.mkdir(parents=True, exist_ok=True)

    selected = set(range(len(UV2_GROUPS))) if groups_filter == "all" else {int(x) for x in groups_filter.split(",") if x.strip() != ""}
    reports = {}

    for idx, (gname, res, samples, col_spec, room_id) in enumerate(UV2_GROUPS):
        if idx not in selected:
            continue
        objs = [o for o in _collect_uv2_group_objects(col_spec, room_id) if "UVMap_GI" in o.data.uv_layers]
        if not objs:
            raise RuntimeError(f"No packed objects for {gname}")

        t0 = time.time()
        bake_img = bpy.data.images.new(f"BakeTmp_{gname}", width=res, height=res, alpha=True, float_buffer=True, is_data=True)

        # Build ONE temporary merged world-space proxy mesh so Cycles launches 1 single GPU BVH bake instead of 400 sequential per-object bakes!
        proxy_me = bpy.data.meshes.new(f"__ProxyMesh_{gname}__")
        proxy_bm = bmesh.new()
        p_uv0 = proxy_bm.loops.layers.uv.new("UVMap")
        p_uv1 = proxy_bm.loops.layers.uv.new("UVMap_GI")
        mat_list = []
        mat_to_slot = {}

        for obj in objs:
            src_bm = bmesh.new()
            src_bm.from_mesh(obj.data)
            src_uv0 = src_bm.loops.layers.uv.get("UVMap")
            src_uv1 = src_bm.loops.layers.uv.get("UVMap_GI")
            mw = obj.matrix_world
            vmap = {}
            for v in src_bm.verts:
                nv = proxy_bm.verts.new(mw @ v.co)
                vmap[v.index] = nv
            for f in src_bm.faces:
                slot_mat = obj.material_slots[f.material_index].material if f.material_index < len(obj.material_slots) else None
                if slot_mat not in mat_to_slot:
                    mat_to_slot[slot_mat] = len(mat_list)
                    mat_list.append(slot_mat)
                try:
                    nf = proxy_bm.faces.new([vmap[v.index] for v in f.verts])
                except ValueError:
                    continue
                nf.material_index = mat_to_slot[slot_mat]
                nf.smooth = f.smooth
                for nl, sl in zip(nf.loops, f.loops):
                    if src_uv0:
                        nl[p_uv0].uv = sl[src_uv0].uv
                    if src_uv1:
                        nl[p_uv1].uv = sl[src_uv1].uv
            src_bm.free()

        proxy_bm.normal_update()
        proxy_bm.to_mesh(proxy_me)
        proxy_bm.free()

        if not mat_list:
            mat_list = [bpy.data.materials.new("__FallbackBakeMat__")]
        for m in mat_list:
            proxy_me.materials.append(m if m is not None else bpy.data.materials[0])
        proxy_me.uv_layers.active = proxy_me.uv_layers["UVMap_GI"]

        proxy_obj = bpy.data.objects.new(f"__ProxyObj_{gname}__", proxy_me)
        scene.collection.objects.link(proxy_obj)

        reports[gname] = _bake_proxy(scene, proxy_obj, bake_img, objs, gname, res, samples,
                                      bool(room_id), lm_dir, tex_dir)
        reports[gname]["seconds"] = round(time.time()-t0,2)
        print(f"[Cycles UV2 Lightmap+AO Baked] {gname} ({res}x{res}, {len(objs)} meshes) in {time.time()-t0:.1f}s",flush=True)
    return reports

def bake_equirectangular_probes(scene):
    probe_dir = ROOT / "web/public/assets/probes"
    probe_dir.mkdir(parents=True, exist_ok=True)
    probes = [
        ("probe_tofu_workshop", bl_xyz(1019.2, 857.2, GROUND_Z + 1.72)),
        ("probe_wine_workshop", bl_xyz(1090.4, 868.2, GROUND_Z + 1.72)),
        ("probe_outdoor_canal", bl_xyz(852.5, 930.0, GROUND_Z + 4.80)),
        ("probe_cow_bridge", bl_xyz(675.0, 635.0, GROUND_Z + 5.20)),
        ("probe_ferris_plaza", bl_xyz(532.0, 510.0, GROUND_Z + 5.20)),
    ]
    cd = bpy.data.cameras.new("Probe_Equirect_Cam")
    cd.type = 'PANO'
    if hasattr(cd, "panorama_type"):
        cd.panorama_type = 'EQUIRECTANGULAR'
    elif hasattr(cd, "cycles") and hasattr(cd.cycles, "panorama_type"):
        cd.cycles.panorama_type = 'EQUIRECTANGULAR'
    co = bpy.data.objects.new("Probe_Equirect_Cam", cd)
    bpy.context.scene.collection.objects.link(co)

    prev_cam = scene.camera
    scene.camera = co
    scene.render.resolution_x = 2048
    scene.render.resolution_y = 1024
    scene.render.resolution_percentage = 100
    scene.cycles.samples = 64

    for pname, loc in probes:
        co.location = loc
        co.rotation_euler = (math.radians(90.0), 0.0, 0.0)
        scene.render.image_settings.file_format = 'HDR'
        hdr_out = probe_dir / f"{pname}.hdr"
        scene.render.filepath = str(hdr_out)
        bpy.ops.render.render(write_still=True)
        scene.render.image_settings.file_format = 'WEBP'
        scene.render.image_settings.quality = 90
        scene.render.filepath = str(probe_dir / f"{pname}.webp")
        bpy.data.images["Render Result"].save_render(scene.render.filepath, scene=scene)
        print(f"[Probe Baked] {pname}.hdr ({round(hdr_out.stat().st_size/1024, 1)} KB)")

    scene.camera = prev_cam
    bpy.data.objects.remove(co, do_unlink=True)
    bpy.data.cameras.remove(cd)

GI_ZONES = [
    ("ColabGI_north_sports", "北门游客中心与永联文体馆", 675.0, 915.0, 280.0, 560.0),
    ("ColabGI_bridge_cow", "牛岛风车与白拱桥木栈桥区", 500.0, 720.0, 490.0, 690.0),
    ("ColabGI_ferris_plaza", "摩天轮空间桁架与游乐广场", 320.0, 620.0, 220.0, 560.0),
    ("ColabGI_workshop_street", "东南临水作坊街与步入式非遗工坊", 875.0, 1145.0, 725.0, 1075.0),
    ("ColabGI_yonglian_town", "永联小镇全景与金手指广场", -903.7, 281.5, -248.1, 937.0),
]

def bake_4k_zone_gi_maps(scene, zone_filter="all"):
    gi_dir = ROOT / "web/public/assets/lightmaps"
    gi_dir.mkdir(parents=True, exist_ok=True)
    selected = set(range(len(GI_ZONES))) if zone_filter == "all" else {int(x) for x in zone_filter.split(",") if x.strip() != ""}

    cd = bpy.data.cameras.new("Cycles_GI_OrthoCam")
    cd.type = 'ORTHO'
    cd.clip_start = 0.5
    cd.clip_end = 400.0
    co = bpy.data.objects.new("Cycles_GI_OrthoCam", cd)
    bpy.context.scene.collection.objects.link(co)

    prev_cam = scene.camera
    scene.camera = co
    scene.render.resolution_x = 4096
    scene.render.resolution_y = 4096
    scene.render.resolution_percentage = 100
    scene.cycles.samples = 48
    vl = scene.view_layers[0]
    vl.use_pass_ambient_occlusion = True
    vl.use_pass_diffuse_indirect = True
    vl.use_pass_diffuse_color = True

    manifest_path = gi_dir / "gi_manifest.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {"zones": {}}

    for idx, (z_id, z_title, u_min, u_max, v_min, v_max) in enumerate(GI_ZONES):
        if idx not in selected:
            continue
        x_min, y_max = pbr_kit.bl_xy(u_min, v_min)
        x_max, y_min = pbr_kit.bl_xy(u_max, v_max)
        cx = 0.5 * (x_min + x_max)
        cy = 0.5 * (y_min + y_max)
        span = max(x_max - x_min, y_max - y_min)
        cd.ortho_scale = span
        co.location = (cx, cy, 120.0)
        co.rotation_euler = (0.0, 0.0, 0.0)

        tmp_png = Path(f"/tmp/{z_id}_raw.png")
        scene.render.image_settings.file_format = 'PNG'
        scene.render.filepath = str(tmp_png)
        t0 = time.time()
        bpy.ops.render.render(write_still=True)

        raw_im = bpy.data.images.load(str(tmp_png), check_existing=False)
        px = np.empty(4096 * 4096 * 4, dtype=np.float32)
        raw_im.pixels.foreach_get(px)
        rgba = px.reshape((4096, 4096, 4))
        rgb = np.clip(rgba[:, :, :3], 0.0, 1.0)
        lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
        ao_curve = np.clip(lum / (np.percentile(lum, 85) + 1e-5), 0.0, 1.0) ** 1.32
        gi_rgb = np.clip(rgb * (0.25 * ao_curve[:, :, None]), 0.0, 0.32)
        rgba[:, :, :3] = gi_rgb
        rgba[:, :, 3] = 1.0
        raw_im.pixels.foreach_set(rgba.ravel())
        out_p = gi_dir / f"{z_id}_4k.webp"
        raw_im.filepath_raw = str(out_p)
        raw_im.file_format = 'WEBP'
        raw_im.save()
        bpy.data.images.remove(raw_im)
        if tmp_png.exists():
            tmp_png.unlink()

        manifest["zones"][z_id] = {
            "title": z_title,
            "file": f"{z_id}_4k.webp",
            "resolution": [4096, 4096],
            "three_center_xz": [round(cx, 3), round(-cy, 3)],
            "ortho_span_m": round(span, 3),
            "three_bounds_xz": [round(cx - span*0.5, 3), round(cx + span*0.5, 3), round(-cy - span*0.5, 3), round(-cy + span*0.5, 3)],
            "bake_sec": round(time.time() - t0, 2)
        }
        print(f"[Cycles 4K GI Baked] {z_id}_4k.webp in {manifest['zones'][z_id]['bake_sec']}s")

    scene.camera = prev_cam
    bpy.data.objects.remove(co, do_unlink=True)
    bpy.data.cameras.remove(cd)
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False))

def render_8_benchmark_views(scene):
    out_dir = ROOT / "renders/2026_cycles"
    out_dir.mkdir(parents=True, exist_ok=True)
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.cycles.samples = 64
    scene.render.image_settings.file_format = 'PNG'

    for cam_spec in CONTRACT["benchmark_cameras"]:
        cid = cam_spec["id"]
        if cid not in bpy.data.objects:
            continue
        scene.camera = bpy.data.objects[cid]
        out_p = out_dir / f"{cid}.png"
        scene.render.filepath = str(out_p)
        bpy.ops.render.render(write_still=True)
        print(f"[Cycles Benchmark Render] {cid}.png saved.")

def export_modular_glbs(scene, chunk_filter="all"):
    raw_dir = PIPE_DIR / "raw_glbs"
    raw_dir.mkdir(parents=True, exist_ok=True)

    chunks = [
        ("park_terrain_water_bridges.glb", ["01_Terrain_And_Paving", "02_Water_And_Riparian", "03_Bridges_Hero"]),
        ("park_workshops_indoors.glb", ["04_Jiangnan_Workshops_Exterior", "05_WalkIn_Interiors_Hero"]),
        ("park_landmarks_rides.glb", ["06_FerrisWheel_And_Rides", "07_CowIsland_Hero", "08_Gates_And_SportsHall"]),
        ("park_zones_foliage_skyline.glb", ["09_WaterPark_And_PetPark", "10_Agriculture_And_Camp", "11_Foliage_And_Trees", "12_Surrounding_Skyline"]),
        ("park_yonglian_town.glb", ["13_Yonglian_Town_Hero", "14_Yonglian_Town_Districts", "15_Yonglian_Horizon_And_Industry"]),
    ]
    wanted = None if chunk_filter == "all" else {c.strip() for c in chunk_filter.split(",") if c.strip()}

    for fn, col_names in chunks:
        if wanted is not None and fn.replace(".glb", "") not in wanted and fn not in wanted:
            continue
        bpy.ops.object.select_all(action='DESELECT')
        count = 0
        for cname in col_names:
            col = bpy.data.collections.get(cname)
            if not col:
                continue
            for obj in col.all_objects:
                if obj.type in ('MESH', 'EMPTY'):
                    if obj.type == 'MESH' and "UVMap" in obj.data.uv_layers:
                        obj.data.uv_layers.active = obj.data.uv_layers["UVMap"]
                    obj.select_set(True)
                    count += 1
        if count == 0:
            print(f"[WARN] Skipping {fn}: 0 objects in {col_names}")
            continue
        out_path = raw_dir / fn
        bpy.ops.export_scene.gltf(
            filepath=str(out_path),
            use_selection=True,
            export_format='GLB',
            export_yup=True,
            export_apply=True,
            export_texcoords=True,
            export_normals=True,
            export_tangents=False,
            export_materials='EXPORT',
            export_image_format='WEBP',
            export_image_quality=90,
            export_attributes=True,
            export_extras=True,
        )
        mb = round(out_path.stat().st_size / (1024 * 1024), 2)
        print(f"[GLB Exported] {fn}: {count} objects -> {mb} MB")

def main():
    t0 = time.time()
    args = parse_cli_args()
    scene, used_gpu = setup_clean_scene_and_optix()

    import gen_terrain_water_bridges
    import gen_jiangnan_workshops_indoors
    import gen_landmarks_rides_gates
    import gen_zones_foliage_skyline
    import gen_yonglian_town

    stats = {"gpu": used_gpu, "modules": {}}
    stats["modules"]["squad1_terrain_water_bridges"] = gen_terrain_water_bridges.build_terrain_water_bridges()
    stats["modules"]["squad2_workshops_indoors"] = gen_jiangnan_workshops_indoors.build_jiangnan_workshops_and_indoors()
    stats["modules"]["squad3_landmarks_rides_gates"] = gen_landmarks_rides_gates.build_landmarks_rides_and_gates()
    stats["modules"]["squad4_zones_foliage_skyline"] = gen_zones_foliage_skyline.build_zones_foliage_and_skyline()
    stats["modules"]["squad5_yonglian_town"] = gen_yonglian_town.build_yonglian_town()

    ensure_colab_ai3d_placements()
    setup_world_and_lighting(scene)

    if args.pack_uv2 or args.bake_uv2 or args.save_blend or args.export_glbs:
        stats["uv2_atlases"] = pack_uv2_hero_atlases()

    dg = bpy.context.evaluated_depsgraph_get()
    total_meshes = 0
    total_tris = 0
    missing_uv = 0
    uv2_meshes = 0
    for obj in dg.objects:
        if obj.type == 'MESH':
            total_meshes += 1
            me = obj.data
            me.calc_loop_triangles()
            total_tris += len(me.loop_triangles)
            if len(me.uv_layers) == 0:
                missing_uv += 1
            if "UVMap_GI" in me.uv_layers:
                uv2_meshes += 1
    stats["scene_audit"] = {
        "mesh_objects": total_meshes,
        "unique_meshes": len(bpy.data.meshes),
        "uv2_lightmapped_objects": uv2_meshes,
        "materials": len(bpy.data.materials),
        "images": len(bpy.data.images),
        "evaluated_triangles": total_tris,
        "missing_uv_objects": missing_uv,
    }
    print("=== MASTER SCENE AUDIT ===", json.dumps(stats["scene_audit"], indent=2))

    if missing_uv:
        raise RuntimeError(f"Missing material coordinates on {missing_uv} meshes")
    if args.bake_uv2:
        stats["bake_summary"] = bake_uv2_hero_lightmaps(scene, groups_filter=args.uv2_groups)

    if args.save_blend:
        for bname in ("永联农耕园.blend", "永联农耕园·成片工程.blend"):
            bp = ROOT / bname
            staging = bp.with_name("." + bp.stem + ".staging.blend")
            bpy.ops.wm.save_as_mainfile(filepath=str(staging), compress=True, copy=True)
            if not staging.is_file() or staging.stat().st_size < 1000000:
                raise IOError(f"Incomplete Blender file: {staging}")
            staging.replace(bp)
            print(f"[Blend Saved] {bname} ({round(bp.stat().st_size/(1024*1024), 2)} MB)")

    if args.export_glbs:
        export_modular_glbs(scene, chunk_filter=args.chunks)

    if args.bake_probes:
        bake_equirectangular_probes(scene)

    if args.bake_gi:
        bake_4k_zone_gi_maps(scene, zone_filter=args.gi_zones)

    if args.render_benchmarks:
        render_8_benchmark_views(scene)

    stats["elapsed_sec"] = round(time.time() - t0, 2)
    out_stat = ROOT / "evidence/validation/master_2026_build.json"
    out_stat.parent.mkdir(parents=True, exist_ok=True)
    out_stat.write_text(json.dumps(stats, indent=2, ensure_ascii=False))
    print("ALL REQUESTED BLENDER PIPELINE STEPS COMPLETED IN", stats["elapsed_sec"], "s")

if __name__ == "__main__":
    main()

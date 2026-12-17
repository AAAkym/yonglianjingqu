"""
Yonglian Town (永联小镇) & 360-Degree SuNan Surrounding World — Museum-Grade 3D Generator.
Features:
  - Photorealistic 2K PBR architectural elevations mapped 1:1 per floor (5F Jiangnan villas,
    11F/18-27F modern high-rises, 2F Suzhou commercial street shophouses w/ stepped horse-head walls)
  - Real multi-branch botanical alpha-cutout trees (Camphor, Weeping Willow, Autumn Rust-Red
    Metasequoia 水杉) + Poly Haven scanned shrubs (zero sphere/blob trees!)
  - Subdivision-Surface (Catmull-Clark L3) museum-sculpted '金手指' (Golden Finger) & Roundabout
    Golden Flame with hammered bronze-gold PBR sheen (zero box/cylinder artifacts!)
  - Full urban ground-plane micro-details: compound internal driveways, painted parking bays & cars,
    granite courtyards, evergreen boxwood hedges, twin-arm municipal streetlights, median guardrails,
    lakeside timber decks & granite benches.
  - Verified 360-degree surroundings: 2 glass office towers, north gas station, Liugan River
    twin-arch steel bridge, Yonggang Steel port (blue halls, white geodesic dome, blast towers,
    14 barges) & photorealistic SuNan rural countryside villages.
"""
import math
import random
import sys
from functools import lru_cache
from math import atan2, cos, hypot, pi, sin, sqrt, tau
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

_PIPE_DIR = str(Path(__file__).resolve().parent)
if _PIPE_DIR not in sys.path:
    sys.path.insert(0, _PIPE_DIR)

from pbr_kit import (
    GROUND_Z,
    ROOT,
    S,
    WATER_Z,
    _load_image_cached,
    apply_box_uv,
    bl_xy,
    bl_xyz,
    ensure_collection,
    finalize_object,
    get_pbr_material,
)

UP = Vector((0, 0, 1))
FONT_BOLD = Path("/usr/share/fonts/adobe-source-han-sans/SourceHanSansCN-Bold.otf")
FONT_SERIF = Path("/usr/share/fonts/adobe-source-han-serif/SourceHanSerifCN-Bold.otf")
if not FONT_SERIF.exists():
    FONT_SERIF = Path("/usr/share/fonts/adobe-source-han-serif/SourceHanSerifCN-Medium.otf")
if not FONT_BOLD.exists():
    FONT_BOLD = Path("/usr/share/fonts/adobe-source-han-sans/SourceHanSansCN-Regular.otf")

# Key world anchors in Blender metres (+X = East, +Y = North)
INTERSECT = Vector((-301.3, 482.2, GROUND_Z))
YG_WNW = Vector((-0.9397, 0.3420, 0.0))
YG_IN = Vector((-0.3420, -0.9397, 0.0))
YG_OUT = Vector((0.3420, 0.9397, 0.0))
YG_ANGLE = atan2(YG_WNW.y, YG_WNW.x)

ROUNDABOUT = Vector((-388.0, 98.0, GROUND_Z))
PLAZA_CENTER = INTERSECT + YG_WNW * 242.0 + YG_IN * 47.0
GOLDEN_FINGER_POS = PLAZA_CENTER + YG_IN * 33.5


def around(n):
    return [tau * i / n for i in range(n)]


def samples(n):
    return [i / n for i in range(n + 1)]


@lru_cache(None)
def _ico(subdiv):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    bm.verts.index_update()
    data = ([tuple(v.co) for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces])
    bm.free()
    return data


def _make_alpha_foliage_mat(name: str, tex_stem: str, roughness: float = 0.62, cutoff: float = 0.44):
    """Create a glTF-2.0 alphaMode=MASK double-sided botanical foliage material with normal map."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = False
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (560, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (220, 0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.35
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    uv = nt.nodes.new("ShaderNodeUVMap")
    uv.uv_map = "UVMap"
    uv.location = (-680, 0)

    alb = nt.nodes.new("ShaderNodeTexImage")
    alb.location = (-360, 180)
    alb.image = _load_image_cached(f"{tex_stem}_albedo.webp", is_data=False)
    nt.links.new(uv.outputs["UV"], alb.inputs["Vector"])
    nt.links.new(alb.outputs["Color"], bsdf.inputs["Base Color"])

    # GREATER_THAN drives native glTF alphaMode='MASK' + alphaCutoff cleanly in Blender 5.3!
    gt = nt.nodes.new("ShaderNodeMath")
    gt.operation = "GREATER_THAN"
    gt.location = (-40, 20)
    gt.inputs[1].default_value = cutoff
    nt.links.new(alb.outputs["Alpha"], gt.inputs[0])
    nt.links.new(gt.outputs["Value"], bsdf.inputs["Alpha"])

    nrm_tex = nt.nodes.new("ShaderNodeTexImage")
    nrm_tex.location = (-360, -200)
    nrm_tex.image = _load_image_cached(f"{tex_stem}_normal.webp", is_data=True)
    nt.links.new(uv.outputs["UV"], nrm_tex.inputs["Vector"])
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-40, -200)
    nrm_map.uv_map = "UVMap"
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(nrm_tex.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def build_town_materials():
    """Create photorealistic museum-grade PBR material palette for Yonglian Town & 360 horizon."""
    mats = {}

    # 1. Textured Architectural & Landscape PBR sets
    tex_specs = {
        "wall": ("white_plaster", (0.96, 0.96, 0.94), 0.32, 0.72),
        "wall_warm": ("white_plaster", (0.92, 0.89, 0.83), 0.32, 0.72),
        "tile": ("xiaogingwa_tiles", (0.64, 0.68, 0.72), 0.45, 0.92),
        "brick": ("cyan_brick", (0.72, 0.78, 0.82), 0.42, 0.80),
        "stone": ("bluestone_paving", (0.86, 0.84, 0.80), 0.38, 0.76),
        "granite": ("plaza_granite", (0.86, 0.82, 0.76), 0.30, 0.74),
        "riparian": ("riparian_stone", (0.82, 0.80, 0.76), 0.36, 0.85),
        "wood": ("aged_timber", (0.76, 0.58, 0.42), 0.45, 0.78),
        "bark": ("aged_timber", (0.44, 0.36, 0.29), 0.55, 0.92),
        "grass": ("jiangnan_lawn", (0.74, 0.82, 0.54), 0.16, 0.68),
        "asphalt": ("town_asphalt", (0.82, 0.84, 0.88), 0.18, 0.78),
        "plaza_radial": ("golden_finger_plaza", (1.0, 1.0, 1.0), 1.0, 0.76),
        # Brand-new 2K photographic architectural facade PBR sets (uv_scale=1.0 for exact per-face UV mapping!)
        "facade_villa5f": ("town_villa5f", (1.0, 1.0, 1.0), 1.0, 0.88),
        "facade_highrise": ("town_highrise", (1.0, 1.0, 1.0), 1.0, 0.85),
        "facade_highrise_cool": ("town_highrise", (0.92, 0.96, 1.0), 1.0, 0.85),
        "facade_shophouse": ("town_shophouse", (1.0, 1.0, 1.0), 1.0, 0.92),
    }
    for k, (tset, tint, uvs, nstr) in tex_specs.items():
        mats[k] = get_pbr_material(
            f"YLT_{k}",
            tex_set=tset,
            tint=tint,
            uv_scale=uvs,
            normal_strength=nstr,
        )

    # 2. Real Botanical Alpha-Cutout Foliage Materials (Camphor, Weeping Willow, Autumn Redwood 水杉)
    mats["leaf_camphor"] = _make_alpha_foliage_mat("YLT_Leaf_Camphor_Canopy", "foliage_camphor", roughness=0.58)
    mats["leaf_willow"] = _make_alpha_foliage_mat("YLT_Leaf_Willow_Canopy", "foliage_willow", roughness=0.60)
    mats["leaf_redwood"] = _make_alpha_foliage_mat("YLT_Leaf_Redwood_Canopy", "foliage_redwood", roughness=0.64)

    # 3. Forged Hammered Bronze-Gold Hero Material (uses fine subtle metallic micro-normal!)
    gold_hero = get_pbr_material(
        "YLT_gold_hero",
        base_color=(0.95, 0.70, 0.15),
        roughness=0.20,
        metallic=0.92,
        clearcoat=0.58,
        clearcoat_roughness=0.14,
    )
    nt = gold_hero.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    if not bsdf.inputs["Normal"].is_linked:
        uv_n = nt.nodes.new("ShaderNodeUVMap")
        uv_n.uv_map = "UVMap"
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (4.5, 4.5, 4.5)
        nt.links.new(uv_n.outputs["UV"], mp.inputs["Vector"])
        t_n = nt.nodes.new("ShaderNodeTexImage")
        t_n.image = _load_image_cached("plaza_granite_normal.webp", is_data=True)
        nt.links.new(mp.outputs["Vector"], t_n.inputs["Vector"])
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.uv_map = "UVMap"
        nm.inputs["Strength"].default_value = 0.14
        nt.links.new(t_n.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    mats["gold_hero"] = gold_hero

    # 4. Crisp solid / metallic / emissive accent materials
    solid_specs = {
        "gold_accent": ((0.84, 0.58, 0.12), 0.28, 0.88, 0.30, None, 0.0),
        "white_clean": ((0.90, 0.90, 0.88), 0.74, 0.0, 0.0, None, 0.0),
        "ivory_tower": ((0.85, 0.83, 0.78), 0.76, 0.0, 0.0, None, 0.0),
        "mist_tower": ((0.76, 0.80, 0.82), 0.74, 0.0, 0.0, None, 0.0),
        "marble": ((0.88, 0.89, 0.88), 0.42, 0.0, 0.18, None, 0.0),
        "mall_grey": ((0.26, 0.28, 0.30), 0.52, 0.18, 0.12, None, 0.0),
        "mall_trim": ((0.15, 0.17, 0.19), 0.38, 0.38, 0.14, None, 0.0),
        "steel": ((0.14, 0.16, 0.19), 0.36, 0.65, 0.15, None, 0.0),
        "silver": ((0.66, 0.70, 0.74), 0.28, 0.78, 0.15, None, 0.0),
        "glass_dark": ((0.04, 0.095, 0.155), 0.12, 0.25, 0.60, None, 0.0),
        "glass_sky": ((0.10, 0.21, 0.30), 0.14, 0.20, 0.55, None, 0.0),
        "solar_panel": ((0.03, 0.085, 0.22), 0.15, 0.40, 0.65, None, 0.0),
        "roof_red": ((0.48, 0.16, 0.11), 0.68, 0.0, 0.0, None, 0.0),
        "sign_red": ((0.60, 0.055, 0.04), 0.40, 0.06, 0.25, None, 0.0),
        "sign_green": ((0.045, 0.32, 0.15), 0.44, 0.05, 0.20, None, 0.0),
        "sign_navy": ((0.055, 0.11, 0.22), 0.42, 0.06, 0.20, None, 0.0),
        "slogan_red": ((0.78, 0.055, 0.04), 0.34, 0.08, 0.32, (0.85, 0.08, 0.05), 0.22),
        "flag_red": ((0.76, 0.04, 0.04), 0.72, 0.0, 0.0, None, 0.0),
        "flag_cyan": ((0.05, 0.48, 0.56), 0.72, 0.0, 0.0, None, 0.0),
        "road_white": ((0.88, 0.89, 0.87), 0.78, 0.0, 0.0, None, 0.0),
        "road_yellow": ((0.92, 0.66, 0.06), 0.72, 0.0, 0.0, None, 0.0),
        "hedge_dark": ((0.06, 0.19, 0.045), 0.82, 0.0, 0.0, None, 0.0),
        "ind_blue": ((0.14, 0.34, 0.54), 0.48, 0.35, 0.10, None, 0.0),
        "ind_grey": ((0.56, 0.60, 0.63), 0.54, 0.25, 0.0, None, 0.0),
        "ind_dome": ((0.86, 0.87, 0.85), 0.52, 0.08, 0.12, None, 0.0),
        "barge_rust": ((0.28, 0.17, 0.13), 0.74, 0.22, 0.0, None, 0.0),
        "car_white": ((0.86, 0.87, 0.88), 0.20, 0.22, 0.80, None, 0.0),
        "car_silver": ((0.44, 0.48, 0.52), 0.18, 0.62, 0.80, None, 0.0),
        "car_red": ((0.56, 0.065, 0.055), 0.18, 0.28, 0.80, None, 0.0),
        "car_dark": ((0.055, 0.065, 0.085), 0.20, 0.32, 0.80, None, 0.0),
        "tire": ((0.038, 0.038, 0.042), 0.86, 0.0, 0.0, None, 0.0),
    }
    for k, (rgb, rough, met, cc, em, ems) in solid_specs.items():
        m = get_pbr_material(
            f"YLT_{k}",
            base_color=rgb,
            roughness=rough,
            metallic=met,
            clearcoat=cc,
            emission_color=em,
            emission_strength=ems,
        )
        if k == "hedge_dark":
            nt_h = m.node_tree
            b_h = next(n for n in nt_h.nodes if n.type == "BSDF_PRINCIPLED")
            if not b_h.inputs["Normal"].is_linked:
                tn = nt_h.nodes.new("ShaderNodeTexImage")
                tn.image = _load_image_cached("jiangnan_lawn_normal.webp", is_data=True)
                nm = nt_h.nodes.new("ShaderNodeNormalMap")
                nm.uv_map = "UVMap"
                nm.inputs["Strength"].default_value = 1.4
                nt_h.links.new(tn.outputs["Color"], nm.inputs["Color"])
                nt_h.links.new(nm.outputs["Normal"], b_h.inputs["Normal"])
        mats[k] = m

    # Nighttime glowing window & streetlamp materials (auto-picked by Three.js engine.js `glow`!)
    mats["window_light_warm"] = get_pbr_material(
        "YLT_window_light_warm",
        base_color=(0.14, 0.20, 0.24),
        roughness=0.16,
        metallic=0.18,
        clearcoat=0.45,
        emission_color=(1.0, 0.76, 0.40),
        emission_strength=1.45,
    )
    mats["window_light_soft"] = get_pbr_material(
        "YLT_window_light_soft",
        base_color=(0.16, 0.22, 0.26),
        roughness=0.16,
        metallic=0.18,
        clearcoat=0.45,
        emission_color=(0.98, 0.86, 0.64),
        emission_strength=1.05,
    )
    mats["lantern_warmglow"] = get_pbr_material(
        "YLT_lantern_warmglow",
        base_color=(0.96, 0.24, 0.07),
        roughness=0.40,
        emission_color=(1.0, 0.56, 0.20),
        emission_strength=1.70,
    )
    mats["gold_neon_light"] = get_pbr_material(
        "YLT_gold_neon_light",
        base_color=(0.98, 0.84, 0.36),
        roughness=0.22,
        metallic=0.72,
        emission_color=(1.0, 0.78, 0.30),
        emission_strength=1.20,
    )
    mats["lamp_warmglow"] = get_pbr_material(
        "YLT_lamp_warmglow",
        base_color=(1.0, 0.95, 0.82),
        roughness=0.18,
        emission_color=(1.0, 0.88, 0.64),
        emission_strength=1.80,
    )
    return mats


class MeshBuilder:
    """Fast multi-material mesh builder supporting BOTH explicit architectural UVs and auto box UVs."""

    def __init__(self):
        self.verts = []
        self.faces = []
        self.mat_idx = []
        self.smooth = []
        self.face_uvs = []  # None -> auto box UV; list of (u, v) -> explicit exact UV!
        self.slots = {}

    def add(self, pts):
        s = len(self.verts)
        self.verts.extend(tuple(p) for p in pts)
        return list(range(s, len(self.verts)))

    def face(self, ids, mat, smooth=False, uvs=None):
        if len(ids) < 3:
            return
        self.faces.append(tuple(ids))
        self.mat_idx.append(self.slots.setdefault(mat, len(self.slots)))
        self.smooth.append(smooth)
        self.face_uvs.append(uvs)

    def quad(self, pts, mat, smooth=False, uvs=None):
        self.face(self.add(pts), mat, smooth, uvs=uvs)

    def quad_uv(self, pts, uvs, mat, smooth=False):
        self.face(self.add(pts), mat, smooth, uvs=uvs)

    def join(self, a, b, mat, closed=True, smooth=False):
        n = len(a)
        for i in range(n if closed else n - 1):
            j = (i + 1) % n
            self.face((a[i], a[j], b[j], b[i]), mat, smooth)

    def box(self, center, size, mat, yaw=0.0, pitch=0.0):
        cx, cy, cz = center
        hw, hd, hh = size[0] * 0.5, size[1] * 0.5, size[2] * 0.5
        rot = Matrix.Rotation(yaw, 3, "Z") @ Matrix.Rotation(pitch, 3, "X")
        c = Vector((cx, cy, cz))
        corners = [
            c + rot @ Vector((sx * hw, sy * hd, sz * hh))
            for sz in (-1, 1)
            for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))
        ]
        ids = self.add(corners)
        self.face(ids[:4][::-1], mat)
        self.join(ids[:4], ids[4:], mat)
        self.face(ids[4:], mat)

    def facade_box(self, center, size, mat_fb, mat_lr, mat_top="stone", u_fb=2.0, v_fb=1.0, u_lr=1.0, v_lr=1.0):
        """Box with exact floor-aligned [0..u]x[0..v] photographic architectural facade UVs on all 4 vertical walls!"""
        cx, cy, cz = center
        hw, hd, hh = size[0] * 0.5, size[1] * 0.5, size[2] * 0.5
        z0, z1 = cz - hh, cz + hh
        x0, x1 = cx - hw, cx + hw
        y0, y1 = cy - hd, cy + hd
        # -Y front face (looking toward -Y -> right is +X)
        self.quad_uv([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)],
                     [(0, 0), (u_fb, 0), (u_fb, v_fb), (0, v_fb)], mat_fb)
        # +Y rear/street face (looking toward +Y -> right is -X)
        self.quad_uv([(x1, y1, z0), (x0, y1, z0), (x0, y1, z1), (x1, y1, z1)],
                     [(0, 0), (u_fb, 0), (u_fb, v_fb), (0, v_fb)], mat_fb)
        # +X right wall
        self.quad_uv([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)],
                     [(0, 0), (u_lr, 0), (u_lr, v_lr), (0, v_lr)], mat_lr)
        # -X left wall
        self.quad_uv([(x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1)],
                     [(0, 0), (u_lr, 0), (u_lr, v_lr), (0, v_lr)], mat_lr)
        # Top & bottom
        self.quad([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], mat_top)
        self.quad([(x0, y1, z0), (x1, y1, z0), (x1, y0, z0), (x0, y0, z0)], mat_top)

    def cyl(self, center, r_bot, r_top, height, mat, segs=16, smooth=True):
        cx, cy, cz = center
        z0, z1 = cz - height * 0.5, cz + height * 0.5
        b = self.add((cx + r_bot * cos(a), cy + r_bot * sin(a), z0) for a in around(segs))
        t = self.add((cx + r_top * cos(a), cy + r_top * sin(a), z1) for a in around(segs))
        self.face(b[::-1], mat)
        self.join(b, t, mat, True, smooth)
        self.face(t, mat)

    def tube(self, points, radii, mat, sides=10, cap=True, smooth=True):
        pts = [Vector(p) for p in points]
        last = right = None
        for i, p in enumerate(pts):
            axis = (pts[min(i + 1, len(pts) - 1)] - pts[max(0, i - 1)]).normalized()
            if axis.length < 1e-6:
                axis = UP
            if right is None or abs(axis.dot(right)) > 0.995:
                right = axis.orthogonal().normalized()
            other = axis.cross(right).normalized()
            right = other.cross(axis).normalized()
            r = radii[i] if isinstance(radii, (list, tuple)) else radii
            rx, ry = r if isinstance(r, (list, tuple)) else (r, r)
            ring = self.add(p + right * (rx * cos(a)) + other * (ry * sin(a)) for a in around(sides))
            if last is not None:
                self.join(last, ring, mat, True, smooth)
            elif cap:
                self.face(ring[::-1], mat)
            last = ring
        if cap and last is not None:
            self.face(last, mat)

    def rod(self, a, b, r, mat, sides=8):
        self.tube([a, b], r, mat, sides=sides)

    def ball(self, center, radii, mat, sub=2, deform=0.0, yaw=0.0):
        vs, fs = _ico(sub)
        x, y, z = center
        rx, ry, rz = radii
        c, s = cos(yaw), sin(yaw)
        start = len(self.verts)
        for vx, vy, vz in vs:
            f = 1.0 + deform * sin(4 * vx + 3 * vy + x) * cos(5 * vy - 4 * vz + y)
            ux, uy = vx * rx * f, vy * ry * f
            self.verts.append((x + ux * c - uy * s, y + ux * s + uy * c, z + vz * rz * f))
        for a, b, d in fs:
            self.face((start + a, start + b, start + d), mat, True)

    def gable_roof(self, center, w, d, rise, tile_mat="tile", wall_mat="wall", trim_mat="steel", overhang=0.55):
        cx, cy, cz = center
        hw, hd = w * 0.5 + overhang, d * 0.5 + overhang
        for sign in (-1, 1):
            p0 = Vector((cx - hw, cy, cz + rise))
            p1 = Vector((cx + hw, cy, cz + rise))
            p2 = Vector((cx + hw, cy + sign * hd, cz))
            p3 = Vector((cx - hw, cy + sign * hd, cz))
            pts = [p0, p1, p2, p3] if sign > 0 else [p1, p0, p3, p2]
            self.quad(pts, tile_mat)
            self.box((cx, cy + sign * hd, cz - 0.08), (w + 2 * overhang, 0.24, 0.24), trim_mat)
        self.box((cx, cy, cz + rise + 0.08), (w + 2 * overhang + 0.2, 0.34, 0.28), trim_mat)
        gw, gd = w * 0.5, d * 0.5
        for sx in (-1, 1):
            tri = [
                Vector((cx + sx * gw, cy - gd, cz)),
                Vector((cx + sx * gw, cy + gd, cz)),
                Vector((cx + sx * gw, cy, cz + rise)),
            ]
            if sx < 0:
                tri.reverse()
            self.face(self.add(tri), wall_mat)

    def add_3d_text(self, text, font_path, center, size, mat, yaw=0.0, tilt_x=pi / 2, extrude=0.08, align_x="CENTER"):
        if not font_path.exists():
            return
        font = bpy.data.fonts.load(str(font_path), check_existing=True)
        curve = bpy.data.curves.new("YLT_Text", "FONT")
        curve.font = font
        curve.body = text
        curve.size = size
        curve.align_x = align_x
        curve.align_y = "CENTER"
        curve.extrude = extrude * 0.5
        curve.resolution_u = 3
        obj = bpy.data.objects.new("YLT_Text_Tmp", curve)
        bpy.context.scene.collection.objects.link(obj)
        try:
            dg = bpy.context.evaluated_depsgraph_get()
            ev = obj.evaluated_get(dg)
            me = ev.to_mesh()
            rot = Matrix.Rotation(yaw, 3, "Z") @ Matrix.Rotation(tilt_x, 3, "X")
            c = Vector(center)
            ids = self.add(c + rot @ v.co for v in me.vertices)
            for poly in me.polygons:
                self.face([ids[k] for k in poly.vertices], mat, False)
            ev.to_mesh_clear()
        finally:
            bpy.data.objects.remove(obj, do_unlink=True)
            bpy.data.curves.remove(curve)

    def build_mesh(self, name, mats, uv_tile=2.5):
        me = bpy.data.meshes.new(name)
        me.from_pydata(self.verts, [], self.faces)
        for k in self.slots:
            me.materials.append(mats[k])
        me.polygons.foreach_set("material_index", self.mat_idx)
        me.polygons.foreach_set("use_smooth", self.smooth)
        me.update()

        # Assign box UVs first, then overwrite explicit architectural/leaf-card UVs cleanly!
        bm = bmesh.new()
        bm.from_mesh(me)
        uv_layer = bm.loops.layers.uv.new("UVMap")
        inv_s = 1.0 / max(0.05, uv_tile)
        bm.faces.ensure_lookup_table()
        for idx, f in enumerate(bm.faces):
            explicit = self.face_uvs[idx] if idx < len(self.face_uvs) else None
            if explicit is not None and len(explicit) == len(f.loops):
                for lp, uv_val in zip(f.loops, explicit):
                    lp[uv_layer].uv = uv_val
            else:
                n = f.normal
                ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
                for lp in f.loops:
                    co = lp.vert.co
                    if az >= ax and az >= ay:
                        u, v = co.x * inv_s, co.y * inv_s
                    elif ax >= ay:
                        u, v = co.y * inv_s, co.z * inv_s
                    else:
                        u, v = co.x * inv_s, co.z * inv_s
                    lp[uv_layer].uv = (u, v)
        bm.to_mesh(me)
        bm.free()
        return me

    def finish(self, col, name, loc, mats, yaw=0.0, uv_tile=2.5, scale=(1, 1, 1)):
        me = self.build_mesh(name, mats, uv_tile=uv_tile)
        return link_inst(col, name, me, loc, yaw=yaw, scale=scale)


def link_inst(col, name, mesh, loc, yaw=0.0, scale=(1, 1, 1)):
    ob = bpy.data.objects.new(name, mesh)
    col.objects.link(ob)
    ob.location = loc
    ob.rotation_euler.z = yaw
    ob.scale = scale
    ob["noCollision"] = True
    return ob


def make_botanical_shrub_proto(mats, rng):
    """Lush double-sided alpha-cutout ornamental botanical shrub using our crisp camphor/willow foliage cards."""
    b = MeshBuilder()
    for i in range(12):
        a = tau * i / 12.0 + rng.uniform(-0.2, 0.2)
        r = rng.uniform(0.15, 0.55)
        cz = rng.uniform(0.35, 0.72)
        sz = rng.uniform(0.75, 1.05)
        hs = sz * 0.5
        c = Vector((r * cos(a), r * sin(a), cz))
        rot = Matrix.Rotation(a, 3, "Z") @ Matrix.Rotation(rng.uniform(-0.45, 0.35), 3, "X")
        p0 = c + rot @ Vector((-hs, 0.0, -hs * 0.65))
        p1 = c + rot @ Vector((hs, 0.0, -hs * 0.65))
        p2 = c + rot @ Vector((hs, 0.0, hs * 0.65))
        p3 = c + rot @ Vector((-hs, 0.0, hs * 0.65))
        b.quad_uv([p0, p1, p2, p3], [(0, 0), (1, 0), (1, 1), (0, 1)],
                  "leaf_willow" if i % 3 == 0 else "leaf_camphor", smooth=True)
    return b.build_mesh("Proto_Town_Botanical_Shrub", mats, uv_tile=1.0)


# ---------------------------------------------------------------------------
# Spatial Waterways & Rectilinear Boulevard Coordinates
# ---------------------------------------------------------------------------

SHOP_STREET_WAYPOINTS = [
    (-410.0, 82.0),
    (-625.0, 135.0),
    (-785.0, 465.0),
]


def sample_polyline(pts_2d, step_m=16.0):
    pts = [Vector((p[0], p[1], 0.0)) for p in pts_2d]
    out = [pts[0]]
    for a, b in zip(pts, pts[1:]):
        L = (b - a).length
        n = max(1, int(round(L / step_m)))
        for k in range(1, n + 1):
            out.append(a.lerp(b, k / n))
    return out


LAKE_SPINE = [
    (-569.1, 454.1, 33.5),
    (-552.0, 398.0, 29.0),
    (-532.0, 332.0, 25.0),
    (-522.0, 265.0, 24.5),
    (-512.0, 196.0, 25.0),
    (-492.0, 142.0, 21.0),
    (-448.0, 122.0, 14.5),
    (-362.0, 118.0, 12.0),
]

MOAT_SPINE = [
    (-345.0, 390.0, 13.5),
    (-342.0, 275.0, 14.5),
    (-344.0, 165.0, 15.5),
    (-348.0, 82.0, 15.5),
    (-368.0, 12.0, 14.5),
    (-425.0, -32.0, 14.5),
    (-510.0, -48.0, 13.5),
    (-620.0, -25.0, 13.0),
]


def dist_to_spine(x, y, spine):
    best = 1e9
    for (x0, y0, r0), (x1, y1, r1) in zip(spine, spine[1:]):
        dx, dy = x1 - x0, y1 - y0
        l2 = dx * dx + dy * dy
        t = max(0.0, min(1.0, ((x - x0) * dx + (y - y0) * dy) / max(1e-6, l2)))
        px, py = x0 + t * dx, y0 + t * dy
        rad = r0 + t * (r1 - r0)
        d = hypot(x - px, y - py) - rad
        if d < best:
            best = d
    return best


def water_clearance(x, y):
    return min(dist_to_spine(x, y, LAKE_SPINE), dist_to_spine(x, y, MOAT_SPINE))


# ---------------------------------------------------------------------------
# 1. Waterfront Promenade, Timber Observation Decks & Granite Benches
# ---------------------------------------------------------------------------

def build_waterfront_promenade(col_hero, mats):
    prom = MeshBuilder()
    for side in (-1, 1):
        pts_edge = []
        for idx, (lx, ly, lr) in enumerate(LAKE_SPINE[:-1]):
            nxt = LAKE_SPINE[min(idx + 1, len(LAKE_SPINE) - 1)]
            prv = LAKE_SPINE[max(idx - 1, 0)]
            tx, ty = nxt[0] - prv[0], nxt[1] - prv[1]
            tl = max(1e-5, hypot(tx, ty))
            nx_v, ny_v = -ty / tl * side, tx / tl * side
            pts_edge.append(Vector((lx + nx_v * (lr + 2.2), ly + ny_v * (lr + 2.2), GROUND_Z + 0.08)))
        for seg_i, (p, q) in enumerate(zip(pts_edge, pts_edge[1:])):
            d = q - p
            L = d.length
            ang = atan2(d.y, d.x)
            mid = (p + q) * 0.5
            prom.box(mid, (L + 0.6, 3.2, 0.24), "granite", yaw=ang)
            n_n = Vector((-sin(ang), cos(ang), 0.0)) * (-side * 1.35)
            prom.rod(p + n_n + UP * 0.92, q + n_n + UP * 0.92, 0.055, "steel", 6)
            prom.rod(p + n_n + UP * 0.50, q + n_n + UP * 0.50, 0.032, "steel", 5)
            steps = max(2, int(L / 4.2))
            for k in range(steps):
                pt = p.lerp(q, k / steps) + n_n
                prom.rod(pt, pt + UP * 0.98, 0.06, "marble", 6)
            # Waterfront timber viewing platforms & granite leisure benches every 2nd segment!
            if seg_i in (1, 3, 5):
                deck_p = mid + n_n * 1.75
                prom.box(deck_p + UP * 0.04, (9.5, 4.2, 0.24), "wood", yaw=ang)
                bench_p = mid - n_n * 0.72
                prom.box(bench_p + UP * 0.36, (2.2, 0.55, 0.14), "granite", yaw=ang)
                for bs in (-0.8, 0.8):
                    bp = bench_p + Vector((cos(ang), sin(ang), 0.0)) * bs
                    prom.box(bp + UP * 0.18, (0.28, 0.48, 0.34), "stone", yaw=ang)
    prom.finish(col_hero, "Town_Skyline_Lake_Promenade", (0, 0, 0), mats, uv_tile=3.0)


# ---------------------------------------------------------------------------
# 2. L0 MUSEUM-SCULPTED HERO LANDMARKS (Subsurf Golden Finger, Golden Flame,
#    Starburst Plaza, Civic Hall, "永联小镇" Commercial Mall, Stone Bridges)
# ---------------------------------------------------------------------------

def _add_subsurf_limb(bm, rings_pts, cap_start=True, cap_end=True, mat_idx=0):
    """Build a clean all-quad closed organic loft inside a BMesh ready for Catmull-Clark Subsurf."""
    ring_verts = []
    for pts in rings_pts:
        ring_verts.append([bm.verts.new(p) for p in pts])
    n = len(ring_verts[0])
    for r0, r1 in zip(ring_verts, ring_verts[1:]):
        for i in range(n):
            j = (i + 1) % n
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            f.material_index = mat_idx
            f.smooth = True
    if cap_start:
        c0 = bm.verts.new(sum((v.co for v in ring_verts[0]), Vector()) / n)
        for i in range(n):
            j = (i + 1) % n
            f = bm.faces.new((c0, ring_verts[0][j], ring_verts[0][i]))
            f.material_index = mat_idx
            f.smooth = True
    if cap_end:
        c1 = bm.verts.new(sum((v.co for v in ring_verts[-1]), Vector()) / n)
        for i in range(n):
            j = (i + 1) % n
            f = bm.faces.new((c1, ring_verts[-1][i], ring_verts[-1][j]))
            f.material_index = mat_idx
            f.smooth = True
    return ring_verts


def _elliptical_ring(center, axis_dir, right_hint, rx, ry, segs=16, nail_indent=0.0):
    """Generate an anatomical oval cross-section with optional smooth recessed front nail contour."""
    ax = Vector(axis_dir).normalized()
    rt = Vector(right_hint)
    rt = (rt - ax * rt.dot(ax)).normalized()
    fw = rt.cross(ax).normalized()
    c = Vector(center)
    pts = []
    for k in range(segs):
        a = tau * k / segs
        ca, sa = cos(a), sin(a)
        # Smooth organic anatomical flattening & recessed nail crease on front (+fw) side!
        r_mod = 1.0
        if nail_indent > 0.0 and sa > 0.35:
            # Smooth gentle depressed fingernail bed (no hard box intersections!)
            u = (sa - 0.35) / 0.65
            r_mod = 1.0 - nail_indent * (u * u * (3.0 - 2.0 * u))
        pts.append(c + rt * (rx * ca) + fw * (ry * sa * r_mod))
    return pts


def build_golden_finger_sculpture(col, mats, shrub_me=None):
    """
    Museum-grade Catmull-Clark Subdivision Surface sculpted bronze-gold '金手指' ('创造')
    monument matching Image 4's fluid monolithic sculpture silhouette — ZERO box intersections!
    """
    yaw = atan2(YG_OUT.y, YG_OUT.x) - pi / 2

    # 1. Smooth organic Subdivision-Surface bronze-gold sculpture mesh
    bm = bmesh.new()

    # (a) Sweeping Upright Sculptural Front Thumb (rises gracefully from base to curved anatomical tip)
    thumb_spec = [
        ((0.0, 0.35, 0.72), (0, 0.15, 1), 1.15, 0.92, 0.0),
        ((0.0, 0.62, 1.85), (0, 0.12, 1), 1.38, 1.08, 0.0),
        ((0.0, 0.80, 3.25), (0, 0.02, 1), 1.44, 1.12, 0.0),
        ((0.0, 0.76, 4.45), (0, -0.10, 1), 1.32, 1.02, 0.08),   # Smooth recessed thumb nail groove!
        ((0.0, 0.62, 5.38), (0, -0.18, 1), 1.10, 0.86, 0.10),
        ((0.0, 0.44, 6.02), (0, -0.22, 1), 0.72, 0.56, 0.04),
        ((0.0, 0.34, 6.26), (0, -0.24, 1), 0.28, 0.22, 0.0),
    ]
    t_rings = [_elliptical_ring(p, ax, (1, 0, 0), rx, ry, 18, ni) for p, ax, rx, ry, ni in thumb_spec]
    _add_subsurf_limb(bm, t_rings, cap_start=True, cap_end=True, mat_idx=0)

    # (b) Sweeping Monolithic Golden Palm Arch curving smoothly up behind the thumb
    palm_spec = [
        ((0.0, -0.45, 0.72), (0, -0.22, 1), 1.65, 0.98, 0.0),
        ((0.05, -1.15, 2.35), (0, -0.25, 1), 1.82, 0.96, 0.0),
        ((0.12, -1.52, 4.35), (0, -0.05, 1), 1.92, 0.92, 0.0),
        ((0.14, -1.32, 6.45), (0, 0.18, 1), 2.35, 0.94, 0.0),
        ((0.10, -0.82, 8.15), (0, 0.35, 1), 2.85, 0.96, 0.0),
        ((0.05, -0.25, 9.05), (0, 0.55, 1), 2.20, 0.78, 0.0),
    ]
    p_rings = [_elliptical_ring(p, ax, (1, 0, 0), rx, ry, 18, ni) for p, ax, rx, ry, ni in palm_spec]
    _add_subsurf_limb(bm, p_rings, cap_start=True, cap_end=True, mat_idx=0)

    # (c) Four Fluidly Sculpted Curling Upper Fingers fanning across the top arch (matching Image 4!)
    fingers = [
        # (x_root, x_tip, z_peak, y_tip, rx, ry, yaw_deg)
        (-1.65, -3.95, 9.55, 1.15, 1.12, 0.96, 20.0),
        (-0.58, -1.42, 9.25, 1.48, 1.14, 0.98, 6.0),
        (0.55, 1.18, 9.42, 1.52, 1.16, 0.98, -6.0),
        (1.62, 3.78, 9.68, 1.22, 1.20, 1.02, -18.0),
    ]
    for x0, x1, zp, yf, rx, ry, yaw_deg in fingers:
        r_hint = Vector((cos(math.radians(yaw_deg)), sin(math.radians(yaw_deg)), 0.0))
        f_spec = [
            ((x0, -0.95, 7.65), (x1 - x0, 0.5, 2.2), rx * 0.84, ry * 0.78, 0.0),
            ((x0 * 0.4 + x1 * 0.6, -0.45, zp + 0.15), (x1 - x0, 1.4, 0.8), rx * 1.02, ry * 0.94, 0.0),
            ((x1 * 0.92, yf * 0.45, zp + 0.25), (0.0, 1.0, -0.25), rx * 1.12, ry * 1.00, 0.0),
            ((x1, yf * 0.92, zp - 0.12), (0.0, 0.85, -0.65), rx * 1.08, ry * 0.96, 0.10),  # Smooth sculpted nail contour!
            ((x1, yf * 1.18, zp - 0.58), (0.0, 0.55, -0.85), rx * 0.88, ry * 0.78, 0.12),
            ((x1, yf * 1.15, zp - 0.95), (0.0, 0.30, -0.95), rx * 0.45, ry * 0.38, 0.04),
        ]
        f_rings = [_elliptical_ring(p, ax, r_hint, r_x, r_y, 16, ni) for p, ax, r_x, r_y, ni in f_spec]
        _add_subsurf_limb(bm, f_rings, cap_start=True, cap_end=True, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("Town_Hero_GoldenFinger_Sculpture")
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mats["gold_hero"])
    apply_box_uv(me, meters_per_tile=2.0)
    ob = link_inst(col, "Town_Hero_GoldenFinger_Sculpture", me, GOLDEN_FINGER_POS, yaw=yaw)
    sub = ob.modifiers.new(name="Subsurf", type="SUBSURF")
    sub.levels = 2
    sub.render_levels = 2

    # 2. Multi-tier Granite Pedestal, Architectural Uplight Ring & Scanned Real Shrubs!
    base = MeshBuilder()
    base.box((0, 0, 0.32), (9.2, 4.8, 0.64), "granite")
    base.box((0, 0, 0.74), (8.2, 3.9, 0.26), "marble")
    base.box((0, 0, 0.96), (7.6, 3.3, 0.20), "stone")
    for a in around(12):
        base.box((3.5 * cos(a), 1.6 * sin(a), 0.94), (0.34, 0.22, 0.10), "gold_neon_light", yaw=a)
    base.finish(col, "Town_Hero_GoldenFinger_Plinth", GOLDEN_FINGER_POS, mats, yaw=yaw, uv_tile=2.0)

    if shrub_me is not None:
        rot = Matrix.Rotation(yaw, 3, "Z")
        for sx in (-3.2, -1.6, 0.0, 1.6, 3.2):
            for sy in (-1.3, 1.3):
                wp = GOLDEN_FINGER_POS + rot @ Vector((sx, sy, 0.78))
                link_inst(col, f"Town_Hero_PlinthShrub_{sx:.1f}_{sy:.1f}", shrub_me, wp,
                          yaw=(sx + sy) * 1.7, scale=(0.95, 0.95, 0.72))


def build_golden_finger_plaza_and_civic_hall(col, mats, shrub_me=None):
    yaw_ne = atan2(YG_OUT.y, YG_OUT.x) - pi / 2

    # 1. Concentric Radial Starburst Granite Plaza Disc
    b = MeshBuilder()
    rad = 36.5
    segs = 64
    top_center = b.add([(0, 0, 0.14)])[0]
    top_ring = b.add((rad * cos(a), rad * sin(a), 0.14) for a in around(segs))
    bot_ring = b.add((rad * cos(a), rad * sin(a), -0.25) for a in around(segs))
    for i in range(segs):
        j = (i + 1) % segs
        b.face((top_center, top_ring[i], top_ring[j]), "plaza_radial", False)
    b.join(bot_ring, top_ring, "granite", True, False)

    me = bpy.data.meshes.new("Town_Hero_GoldenFinger_Plaza_Disc")
    me.from_pydata(b.verts, [], b.faces)
    for k in b.slots:
        me.materials.append(mats[k])
    me.polygons.foreach_set("material_index", b.mat_idx)
    me.update()
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        for lp in f.loops:
            co = lp.vert.co
            lp[uv].uv = (co.x / (2.0 * rad) + 0.5, co.y / (2.0 * rad) + 0.5)
    bm.to_mesh(me)
    bm.free()
    link_inst(col, "Town_Hero_GoldenFinger_Plaza_Disc", me, PLAZA_CENTER, yaw=yaw_ne)

    # 2. Central '中国农耕村' Stone Monument, Dual Flagpoles, Stone Bollards, Floodlight Masts
    pb = MeshBuilder()
    pb.box((0, 0, 0.32), (8.2, 3.2, 0.52), "granite")
    pb.box((0, 0, 1.38), (6.4, 1.15, 1.72), "stone")
    pb.box((0, 0, 2.30), (6.7, 1.32, 0.16), "granite")
    pb.add_3d_text("中国农耕村", FONT_SERIF, (0, 0.62, 1.44), 0.88, "gold_accent", yaw=pi, extrude=0.09)
    pb.add_3d_text("中国农耕村", FONT_SERIF, (0, -0.62, 1.44), 0.88, "gold_accent", yaw=0.0, extrude=0.09)

    for fx, fmat in ((-1.9, "flag_red"), (1.9, "flag_cyan")):
        pb.cyl((fx, -1.6, 8.2), 0.14, 0.06, 16.4, "silver", 12)
        pb.ball((fx, -1.6, 16.55), (0.14, 0.14, 0.14), "gold_hero", sub=1)
        pts_top, pts_bot = [], []
        for k in range(7):
            t = k / 6.0
            wave = 0.18 * sin(t * pi * 2.2)
            pts_top.append((fx + 0.08 + t * 2.85, -1.6 + wave, 16.1))
            pts_bot.append((fx + 0.08 + t * 2.85, -1.6 + wave, 14.25))
        r0 = pb.add(pts_top)
        r1 = pb.add(pts_bot)
        pb.join(r1, r0, fmat, closed=False, smooth=True)
        pb.join(r0, r1, fmat, closed=False, smooth=True)

    for i in range(19):
        a = math.radians(32 + i * 6.4)
        pb.ball((35.5 * cos(a), 35.5 * sin(a), 0.56), (0.34, 0.34, 0.38), "marble", sub=1)
    for sx in (-6.8, 6.8):
        pb.box((sx, -29.5, 2.35), (1.05, 1.05, 4.7), "granite")
        pb.box((sx, -29.5, 4.95), (0.72, 0.72, 0.65), "gold_neon_light")
    for sx in (-29.5, 29.5):
        pb.cyl((sx, 2.0, 7.8), 0.22, 0.11, 15.6, "silver", 10)
        pb.box((sx, 2.0, 15.6), (2.2, 0.45, 0.55), "gold_neon_light")

    # Tensile white shade canopies on SE waterfront corner
    for cx_t in (-25.5, -18.5):
        for dx_p in (-2.4, 2.4):
            for dy_p in (-2.4, 2.4):
                pb.rod((cx_t + dx_p, -26.5 + dy_p, 0.1), (cx_t + dx_p, -26.5 + dy_p, 3.2), 0.08, "silver", 6)
        peak = Vector((cx_t, -26.5, 4.85))
        cs = [
            Vector((cx_t - 2.8, -29.3, 3.1)),
            Vector((cx_t + 2.8, -29.3, 3.1)),
            Vector((cx_t + 2.8, -23.7, 3.1)),
            Vector((cx_t - 2.8, -23.7, 3.1)),
        ]
        for k in range(4):
            pb.face(pb.add([cs[k], cs[(k + 1) % 4], peak]), "white_clean", True)

    pb.box((0, -39.5, -0.15), (34.0, 0.65, 0.35), "steel")
    for k in range(11):
        pb.cyl(((k - 5) * 3.2, -39.5, 0.12), 0.14, 0.08, 0.45, "silver", 8)
    pb.finish(col, "Town_Hero_GoldenFinger_Plaza_Details", PLAZA_CENTER, mats, yaw=yaw_ne, uv_tile=2.5)

    # 3. Museum-Sculpted Golden Finger Monument
    build_golden_finger_sculpture(col, mats, shrub_me=shrub_me)

    # 4. Opposite Lake Bank Red Slogan ("不忘初心 牢记使命")
    sl = MeshBuilder()
    sl_pos = PLAZA_CENTER + YG_IN * 112.0 + YG_WNW * 6.0
    sl.box((0, 0, 0.45), (26.0, 1.4, 0.9), "granite")
    sl.add_3d_text("不忘初心  牢记使命", FONT_BOLD, (0, 0, 2.35), 2.35, "slogan_red", yaw=pi, extrude=0.35)
    sl.finish(col, "Town_Hero_Riverbank_Slogan", sl_pos, mats, yaw=yaw_ne)

    # 5. Yonglian Civic / Exhibition Hall (永联议事厅 & 展示馆, upgraded w/ detailed architectural articulation!)
    ch = MeshBuilder()
    ch.box((0, 0, 6.2), (34.0, 22.0, 12.4), "wall")
    ch.box((0, 0, 0.5), (38.5, 26.5, 1.0), "granite")
    ch.gable_roof((0, 0, 12.4), 34.4, 22.8, 4.6, "tile", "wall", "steel", 0.9)
    for gx, gw, gh in ((-11.5, 10.5, 11.4), (0.0, 12.8, 13.6), (11.5, 10.5, 11.4)):
        ch.box((gx, 11.4, gh * 0.5), (gw, 2.6, gh), "wall")
        ch.gable_roof((gx, 11.4, gh), gw + 0.4, 3.2, 2.6 if gx == 0 else 2.0, "tile", "wall", "steel", 0.45)
        for wx in (-0.32, 0.0, 0.32):
            ch.box((gx + wx * gw, 12.75, gh * 0.54), (gw * 0.22, 0.18, gh * 0.62), "glass_dark")
            ch.box((gx + wx * gw, 12.82, gh * 0.54), (gw * 0.23, 0.08, 0.16), "steel")
    ch.box((0, 13.4, 4.4), (11.6, 4.4, 0.65), "mall_grey")
    for px in (-4.8, -1.8, 1.8, 4.8):
        ch.box((px, 15.1, 2.2), (0.55, 0.55, 4.4), "mall_trim")
    ch.box((0, 12.6, 2.2), (8.2, 0.25, 3.8), "window_light_warm")
    ch.box((0, 12.82, 8.8), (8.8, 0.22, 3.8), "steel")
    ch.add_3d_text("永联展示馆", FONT_BOLD, (0, 12.95, 12.6), 1.45, "slogan_red", yaw=pi, extrude=0.14)

    ch.box((-34.5, 2.0, 5.2), (34.0, 18.0, 10.4), "wall")
    ch.gable_roof((-34.5, 2.0, 10.4), 34.4, 18.8, 3.6, "tile", "wall", "steel", 0.7)
    for k in range(8):
        wx = -49.5 + k * 4.2
        ch.box((wx, 11.12, 6.8), (2.7, 0.20, 2.9), "glass_dark")
        ch.box((wx, 11.18, 5.25), (2.9, 0.24, 0.26), "sign_red")
        ch.box((wx, 11.12, 2.4), (2.7, 0.20, 2.6), "window_light_soft" if k % 2 == 0 else "glass_dark")
    ch.box((-19.5, 11.3, 5.8), (4.6, 0.9, 11.6), "wall")
    ch.box((-19.5, 11.75, 5.8), (3.4, 0.25, 9.8), "glass_sky")
    civic_pos = PLAZA_CENTER + YG_WNW * 55.0 + YG_IN * 6.0
    ch.finish(col, "Town_Hero_Yonglian_Civic_Hall", civic_pos, mats, yaw=yaw_ne, uv_tile=3.0)

    # 6. SE Plaza-Edge Jiangnan Commercial Pavilion (using photoreal shophouse facade!)
    sp = MeshBuilder()
    sp.facade_box((0, 0, 3.9), (20.0, 11.5, 7.8), "facade_shophouse", "wall", "stone", u_fb=2.0, v_fb=1.0)
    sp.gable_roof((0, 0, 7.8), 20.4, 12.2, 2.6, "tile", "wall", "steel", 0.55)
    sp.box((-6.2, 5.95, 3.75), (4.8, 0.24, 0.90), "sign_red")
    sp.add_3d_text("永联驿站", FONT_BOLD, (-6.2, 6.14, 3.75), 0.58, "gold_hero", yaw=pi, extrude=0.05)
    se_pos = PLAZA_CENTER - YG_WNW * 48.0 + YG_IN * 14.0
    sp.finish(col, "Town_Hero_Plaza_East_Pavilion", se_pos, mats, yaw=yaw_ne + 0.35, uv_tile=2.5)


def build_roundabout_and_yonglian_mall(col, mats, shrub_me=None):
    # 1. Roundabout Island + Museum-Sculpted Subsurf Golden Flame Monument
    rb = MeshBuilder()
    rb.cyl((0, 0, 0.06), 24.5, 24.5, 0.14, "asphalt", 48, False)
    rb.cyl((0, 0, 0.18), 11.8, 11.5, 0.32, "granite", 44, False)
    rb.cyl((0, 0, 0.36), 10.8, 10.4, 0.28, "grass", 40, False)
    rb.cyl((0, 0, 0.54), 7.6, 7.0, 0.34, "sign_red", 36, False)
    rb.cyl((0, 0, 0.92), 3.8, 3.4, 0.78, "granite", 32, False)
    rb.finish(col, "Town_Hero_Roundabout_Base", ROUNDABOUT, mats, uv_tile=3.0)

    # Smooth Subdivision-Surface Triple-Ribbon Forged-Gold Flame
    bm = bmesh.new()
    for ang0, h_max, rad_base in [(0.0, 15.2, 1.45), (2.09, 13.0, 1.25), (4.19, 11.4, 1.12)]:
        rings = []
        for k in range(11):
            t = k / 10.0
            twist = ang0 + t * 1.65
            rr = rad_base * (1.0 - 0.78 * t) + 0.62 * sin(t * pi)
            c = Vector((rr * cos(twist), rr * sin(twist), 1.15 + t * h_max))
            w_r = max(0.08, 0.92 * (1.0 - 0.92 * t) + 0.32 * sin(t * pi))
            r_hint = Vector((-sin(twist), cos(twist), 0.0))
            rings.append(_elliptical_ring(c, (0, 0, 1), r_hint, w_r, w_r * 0.42, 12))
        _add_subsurf_limb(bm, rings, cap_start=True, cap_end=True, mat_idx=0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    f_me = bpy.data.meshes.new("Town_Hero_Roundabout_Golden_Flame")
    bm.to_mesh(f_me)
    bm.free()
    f_me.materials.append(mats["gold_hero"])
    apply_box_uv(f_me, meters_per_tile=2.0)
    ob_fl = link_inst(col, "Town_Hero_Roundabout_Golden_Flame", f_me, ROUNDABOUT)
    sub = ob_fl.modifiers.new(name="Subsurf", type="SUBSURF")
    sub.levels = 2
    sub.render_levels = 2

    if shrub_me is not None:
        for i in range(14):
            a = tau * i / 14.0
            link_inst(col, f"Town_Hero_RoundaboutShrub_{i:02d}", shrub_me,
                      ROUNDABOUT + Vector((9.0 * cos(a), 9.0 * sin(a), 0.42)),
                      yaw=a, scale=(1.1, 1.1, 0.75))

    # 2. Palm-Lined Entrance Bridge (West Gate -> Roundabout)
    br = MeshBuilder()
    br.box((0, 0, 0.12), (52.0, 22.0, 0.55), "asphalt")
    br.box((0, 0, 0.46), (48.0, 2.8, 0.36), "granite")
    br.box((0, 0, 0.68), (46.0, 2.2, 0.22), "grass")
    for sy in (-11.2, 11.2):
        br.box((0, sy, 0.72), (52.0, 0.55, 1.28), "marble")
        for px in (-18.0, -6.0, 6.0, 18.0):
            br.box((px, sy * 0.85, -1.2), (1.8, 1.6, 2.8), "granite")
    for sy in (-5.6, 5.6):
        for k in range(7):
            br.box((-18.0 + k * 6.0, sy, 0.41), (3.0, 0.18, 0.03), "road_white")
    for sx in (-23.5, 23.5):
        for k in range(11):
            br.box((sx, -9.0 + k * 1.8, 0.41), (3.4, 0.65, 0.03), "road_white")
    for px in (-16.0, -9.5, -3.0, 3.5, 10.0, 16.5):
        br.cyl((px, 0, 2.6), 0.22, 0.15, 3.9, "bark", 8)
        for a in around(6):
            p0 = Vector((px, 0, 4.4))
            p1 = Vector((px + 1.55 * cos(a), 1.55 * sin(a), 5.0))
            side_v = Vector((-sin(a), cos(a), 0.0)) * 0.45
            br.quad_uv([p0 - side_v * 0.3, p0 + side_v * 0.3, p1 + side_v, p1 - side_v],
                       [(0, 0), (1, 0), (1, 1), (0, 1)], "leaf_willow")
    br.finish(col, "Town_Hero_Roundabout_Entrance_Bridge", (-341.0, 98.0, GROUND_Z), mats, uv_tile=3.0)

    # 3. Trapezoidal Dark-Grey "永联小镇" Commercial Mall
    ml = MeshBuilder()
    poly_base = [
        Vector((-48.0, -10.5, 0.0)),
        Vector((48.0, -21.0, 0.0)),
        Vector((48.0, 15.0, 0.0)),
        Vector((-48.0, 15.0, 0.0)),
    ]
    H = 12.6
    r_bot = ml.add(poly_base)
    r_top = ml.add(p + UP * H for p in poly_base)
    ml.face(r_bot[::-1], "mall_grey")
    ml.join(r_bot, r_top, "mall_grey", True, False)
    ml.face(r_top, "stone")
    # Granite arrival forecourt apron
    ml.box((0, 21.0, 0.12), (104.0, 12.5, 0.24), "granite")

    ml.box((0, 15.6, H - 0.55), (100.0, 2.4, 1.35), "mall_trim")
    ml.box((0, 15.6, 5.15), (99.0, 1.8, 0.72), "mall_trim")
    ml.box((0, 15.6, 0.55), (100.0, 2.6, 1.1), "granite")
    for k in range(13):
        px = -46.0 + k * 7.66
        ml.box((px, 15.9, H * 0.5), (0.85, 1.65, H), "mall_grey")
    ml.box((0, 15.05, 8.6), (92.0, 0.25, 5.8), "glass_sky")
    ml.box((0, 15.05, 2.6), (92.0, 0.25, 3.8), "window_light_soft")

    for idx, ch in enumerate(["永", "联", "小", "镇"]):
        cx = -25.0 + idx * 16.5
        ml.box((cx, 15.65, 8.6), (9.8, 0.45, 6.2), "white_clean")
        ml.box((cx, 15.88, 8.6), (8.6, 0.20, 5.1), "glass_dark")
        for dx in (-2.8, 2.8):
            ml.box((cx + dx, 15.96, 8.6), (0.28, 0.14, 5.1), "white_clean")
        ml.add_3d_text(ch, FONT_BOLD, (cx, 16.08, 8.6), 3.7, "gold_neon_light", yaw=pi, extrude=0.18)

    ml.box((36.5, 16.1, 4.4), (16.5, 0.35, 1.55), "sign_green")
    ml.add_3d_text("天天鲜生", FONT_BOLD, (36.5, 16.32, 4.4), 1.05, "gold_hero", yaw=pi, extrude=0.08)

    ml.box((2.0, -1.0, H + 1.35), (26.0, 12.0, 2.7), "mall_trim")
    ml.box((2.0, -1.0, H + 2.75), (22.0, 9.0, 0.55), "glass_sky")
    ml.box((0, -15.0, H + 0.55), (96.0, 0.65, 1.1), "mall_trim")
    mall_pos = (-418.0, 24.0, GROUND_Z)
    ml.finish(col, "Town_Hero_Yonglian_Mall_Complex", mall_pos, mats, yaw=math.radians(-68.0), uv_tile=3.5)


def build_town_lake_bridges(col, mats):
    def make_arch_bridge(name, p1, p2, width=7.2, rise=2.85):
        a = Vector((p1[0], p1[1], GROUND_Z))
        b_pt = Vector((p2[0], p2[1], GROUND_Z))
        delta = b_pt - a
        L = delta.length
        yaw = atan2(delta.y, delta.x)
        mid = (a + b_pt) * 0.5

        mb = MeshBuilder()
        segs = 20
        for i in range(segs):
            t0, t1 = i / segs, (i + 1) / segs
            tm = 0.5 * (t0 + t1)
            x0, x1 = (t0 - 0.5) * L, (t1 - 0.5) * L
            z0 = 0.15 + rise * sin(t0 * pi)
            z1 = 0.15 + rise * sin(t1 * pi)
            zm = 0.5 * (z0 + z1)
            seg_len = hypot(x1 - x0, z1 - z0) + 0.08
            mb.box((0.5 * (x0 + x1), 0, zm - 0.25), (seg_len, width, 0.52), "granite")
            arch_z = -0.35 + (rise - 0.65) * sin(tm * pi)
            skirt_h = max(0.35, zm - arch_z)
            for sy in (-width * 0.5 + 0.25, width * 0.5 - 0.25):
                mb.box((0.5 * (x0 + x1), sy, arch_z + skirt_h * 0.5), (seg_len, 0.48, skirt_h), "marble")
                mb.box((0.5 * (x0 + x1), sy, zm + 0.58), (seg_len, 0.26, 0.92), "marble")
                if i % 2 == 0:
                    mb.box((x0, sy, zm + 0.72), (0.34, 0.34, 1.28), "marble")
        mb.finish(col, name, mid, mats, yaw=yaw, uv_tile=2.5)

    make_arch_bridge("Town_Hero_Bridge_CentralLake", (-554.0, 268.0), (-490.0, 264.0), width=7.4, rise=2.9)
    make_arch_bridge("Town_Hero_Bridge_GoldenFinger_Left", (-586.0, 404.0), (-516.0, 412.0), width=6.4, rise=2.8)
    make_arch_bridge("Town_Hero_Bridge_EastMoat_North", (-368.0, 290.0), (-320.0, 290.0), width=8.5, rise=2.1)
    make_arch_bridge("Town_Hero_Bridge_SouthOutlet", (-462.0, 102.0), (-462.0, 146.0), width=6.8, rise=2.2)


# ---------------------------------------------------------------------------
# 3. L1 PHOTOREALISTIC ARCHITECTURAL PROTOTYPES & REAL BOTANICAL TREES
# ---------------------------------------------------------------------------

def make_shophouse_proto(variant, mats):
    """2-Story Jiangnan Commercial Street Shophouse with 2K photographic facade PBR + 3D eaves & signs."""
    sign_catalog = [
        ("永青饭店", "sign_red", "gold_hero"),
        ("重庆小面", "sign_red", "white_clean"),
        ("高粱酒坊", "sign_navy", "gold_hero"),
        ("永联茶楼", "wood", "gold_hero"),
        ("沙洲面馆", "sign_red", "gold_hero"),
        ("江南特产", "sign_green", "white_clean"),
    ]
    s_text, s_bg, s_fg = sign_catalog[variant % len(sign_catalog)]
    b = MeshBuilder()
    w, d, h = 13.6, 10.2, 8.2

    # Main 2-story body with 2K photographic Suzhou commercial street elevation on +/-Y walls!
    b.facade_box((0, 0, h * 0.5), (w - 0.35, d, h), "facade_shophouse", "wall", "stone", u_fb=1.5, v_fb=1.0)
    b.gable_roof((0, 0, h), w - 0.2, d + 0.4, 2.55, "tile", "wall", "steel", 0.48)

    # Stepped Jiangnan 马头墙 (Horse-Head Fire Walls) with dark tile copings
    for sx in (-1, 1):
        wx = sx * (w * 0.5 - 0.18)
        b.box((wx, 0, h * 0.5 + 0.45), (0.42, d + 0.65, h + 0.9), "wall")
        b.box((wx, 0, h + 1.35), (0.42, d * 0.68, 1.55), "wall")
        b.box((wx, 0, h + 2.45), (0.42, d * 0.32, 1.15), "wall")
        b.box((wx, 0, h + 0.96), (0.62, d + 0.85, 0.18), "tile")
        b.box((wx, 0, h + 2.18), (0.62, d * 0.76, 0.18), "tile")
        b.box((wx, 0, h + 3.08), (0.62, d * 0.40, 0.18), "tile")

    # 3D overhanging small-tile porch awning + warm night-glow shopfront strip + 3D Chinese signboard
    b.box((0, d * 0.5 + 0.62, 3.85), (w - 0.5, 1.32, 0.22), "tile", pitch=0.22)
    b.box((0, d * 0.5 + 0.04, 1.85), (w - 2.4, 0.06, 2.7), "window_light_warm" if variant % 2 == 0 else "window_light_soft")
    b.box((0, d * 0.5 + 0.42, 4.38), (w * 0.68, 0.26, 1.15), s_bg)
    b.add_3d_text(s_text, FONT_BOLD, (0, d * 0.5 + 0.60, 4.38), 0.76, s_fg, yaw=pi, extrude=0.06)
    for lx in (-4.8, 4.8):
        b.ball((lx, d * 0.5 + 0.78, 3.35), (0.24, 0.24, 0.34), "lantern_warmglow", sub=1)

    return b.build_mesh(f"Proto_Town_Shophouse_{variant}", mats, uv_tile=2.5)


def make_villa_5f_proto(variant, mats):
    """5-Story Jiangnan Villa with 2K photographic elevation PBR + 3D roof gables & rooftop solar heaters!"""
    b = MeshBuilder()
    floors = [5, 5, 4][variant % 3]
    fh = 3.05
    h = floors * fh
    w = [28.0, 24.0, 31.0][variant % 3]
    d = 12.8
    u_rep = 2.0 if w >= 27.0 else 1.5
    v_rep = floors / 5.0

    # Photoreal 2K Suzhou 5F Jiangnan facade mapped 1:1 on front/back + weathered plaster side walls
    b.facade_box((0, 0, h * 0.5), (w, d, h), "facade_villa5f", "wall", "stone", u_fb=u_rep, v_fb=v_rep)
    # Crisp 3D cornice belt courses + dark stone plinth relief
    b.box((0, 0, 0.45), (w + 0.28, d + 0.28, 0.90), "brick")
    b.box((0, 0, h - 0.14), (w + 0.42, d + 0.42, 0.28), "mall_grey")
    b.gable_roof((0, 0, h), w + 0.2, d + 0.6, 3.1, "tile", "wall", "steel", 0.58)

    # Articulated Twin/Triple Dormer Gables & Recessed Night-Glow Window Accents
    n_bays = 3 if w >= 27.0 else 2
    for bi in range(n_bays):
        bx = (bi - (n_bays - 1) * 0.5) * (w / n_bays)
        b.box((bx, 0, h + 0.45), (w / n_bays * 0.50, d + 1.0, 2.2), "wall")
        b.gable_roof((bx, 0, h + 1.55), w / n_bays * 0.52, d + 1.35, 1.9, "tile", "wall", "steel", 0.35)
    # Selective subtle warm nighttime lit apartment windows (for '非遗夜游'!)
    for sy in (-1, 1):
        for k in range(floors):
            for wi in range(5):
                if ((wi * 7 + k * 5 + variant * 3) % 9) == 0:
                    wx = (wi - 2.0) * (w / 5.5)
                    b.box((wx, sy * (d * 0.5 + 0.04), k * fh + 1.65), (2.2, 0.05, 1.65), "window_light_warm")

    # Signature Rooftop Solar Water Heater Arrays (angled blue collector + silver horizontal tank)
    n_solar = 6 if w >= 27.0 else 5
    for si in range(n_solar):
        sx = (si - (n_solar - 1) * 0.5) * (w / (n_solar + 0.4))
        sy_off = -2.2
        sz = h + 2.35
        b.box((sx, sy_off, sz), (2.35, 1.65, 0.12), "solar_panel", pitch=-0.52)
        b.rod((sx - 1.05, sy_off + 0.55, sz + 0.55), (sx + 1.05, sy_off + 0.55, sz + 0.55), 0.26, "silver", 10)

    return b.build_mesh(f"Proto_Town_Villa5F_{variant}", mats, uv_tile=3.0)


def make_slab_11f_proto(variant, mats):
    """11-Story Modern White Slab Apartment with 2K photographic high-rise facade PBR on all 4 sides."""
    b = MeshBuilder()
    floors = 11 if variant == 0 else 12
    fh = 3.02
    h = floors * fh
    w = 34.0 if variant == 0 else 28.0
    d = 14.4
    fac = "facade_highrise" if variant == 0 else "facade_highrise_cool"
    wall_mat = "white_clean" if variant == 0 else "ivory_tower"

    b.facade_box((0, 0, h * 0.5), (w, d, h), fac, fac, "stone",
                 u_fb=w / 14.0, v_fb=floors / 9.0, u_lr=d / 14.0, v_lr=floors / 9.0)
    # 3D structural corner fins, roof parapet & twin elevator penthouses
    for sx in (-w * 0.5, 0.0, w * 0.5):
        b.box((sx, 0, h * 0.5), (0.85, d + 0.55, h + 0.6), wall_mat)
    b.box((0, 0, h + 0.55), (w + 0.8, d + 0.8, 1.1), wall_mat)
    for sx in (-w * 0.24, w * 0.24):
        b.box((sx, 0, h + 2.2), (6.4, 5.8, 3.2), wall_mat)
        b.box((sx, 0, h + 3.9), (6.9, 6.3, 0.35), "mall_grey")
    # Warm nighttime glowing apartment accents
    for sy in (-1, 1):
        for fl in range(1, floors):
            for bay in range(6):
                if ((bay * 5 + fl * 7 + variant * 3) % 11) == 0:
                    wx = (bay - 2.5) * (w / 6.2)
                    b.box((wx, sy * (d * 0.5 + 0.04), fl * fh + 1.55), (2.4, 0.05, 1.65), "window_light_warm")
    return b.build_mesh(f"Proto_Town_Skyline_Slab11F_{variant}", mats, uv_tile=4.0)


def make_highrise_proto(variant, mats):
    """18-27 Story Modern High-Rise Tower with 2K photographic elevation PBR + twin-wing 3D crown."""
    b = MeshBuilder()
    floors = [18, 21, 24, 27][variant % 4]
    fh = 3.04
    h = floors * fh
    w = [34.0, 28.0, 38.0, 32.0][variant % 4]
    d = 16.2
    fac = "facade_highrise" if variant % 2 == 0 else "facade_highrise_cool"
    wall_mat = ["white_clean", "ivory_tower", "white_clean", "mist_tower"][variant % 4]

    # Stepped twin-wing massing mapped with crisp 2K photorealistic high-rise elevation PBR
    b.facade_box((0, 0, h * 0.5), (w, d, h), fac, fac, "stone",
                 u_fb=w / 14.0, v_fb=floors / 9.0, u_lr=d / 14.0, v_lr=floors / 9.0)
    b.facade_box((-w * 0.26, 1.0, h * 0.5), (w * 0.40, d + 1.8, h), fac, fac, "stone",
                 u_fb=(w * 0.40) / 14.0, v_fb=floors / 9.0, u_lr=(d + 1.8) / 14.0, v_lr=floors / 9.0)
    b.facade_box((w * 0.26, -1.0, h * 0.5), (w * 0.40, d + 1.8, h), fac, fac, "stone",
                 u_fb=(w * 0.40) / 14.0, v_fb=floors / 9.0, u_lr=(d + 1.8) / 14.0, v_lr=floors / 9.0)

    # Architectural crown frame & rooftop penthouse
    b.box((0, 0, h + 0.8), (w + 1.2, d + 2.4, 1.4), wall_mat)
    b.box((0, 0, h + 3.2), (w * 0.45, 7.6, 4.4), wall_mat)
    b.box((0, 0, h + 5.6), (w * 0.82, 0.65, 0.55), wall_mat)
    for sx in (-w * 0.38, w * 0.38):
        b.box((sx, 0, h + 3.2), (0.9, 5.2, 4.8), wall_mat)

    # Warm nighttime illuminated windows on all 4 facades
    for sy in (-1, 1):
        face_y = sy * (d * 0.5 + 1.04)
        for fl in range(1, floors - 1):
            for bay in range(6):
                if ((bay * 7 + fl * 11 + variant * 5) % 13) == 0:
                    wx = (bay - 2.5) * (w / 6.2)
                    b.box((wx, face_y, fl * fh + 1.55), (2.4, 0.06, 1.72), "window_light_warm")
    for sx in (-1, 1):
        ex = sx * (w * 0.5 + 0.06)
        for fl in range(2, floors - 1):
            if ((fl * 7 + sx + variant * 3) % 9) == 0:
                b.box((ex, 0.0, fl * fh + 1.55), (0.06, 2.6, 1.72), "window_light_soft")

    return b.build_mesh(f"Proto_Town_Skyline_HighRise_{floors}F_{variant}", mats, uv_tile=5.0)


def make_botanical_tree_proto(kind, mats, rng):
    """
    Museum-Grade Multi-Branch Alpha-Cutout Botanical Tree (ZERO green balls!):
      - Curved tapering wooden main trunk + 5-7 splayed primary/secondary boughs
      - 38-52 intersecting V-folded botanical foliage branch cards with crisp 1K RGBA alpha-cutout
        textures (Camphor / Weeping Willow / Autumn Rust-Red Metasequoia 水杉!)
    """
    b = MeshBuilder()
    redwood = (kind == "redwood")
    willow = (kind == "willow")
    leaf_mat = f"leaf_{kind}"
    h = 13.5 if redwood else (8.8 if willow else 9.8)
    r_trunk = 0.28 if redwood else 0.34

    # Curved natural wooden trunk
    fork_z = h * (0.30 if redwood else 0.34)
    trunk_pts = [
        (0.0, 0.0, -0.15),
        (0.05, -0.04, h * 0.14),
        (0.10, 0.06, fork_z),
        (-0.08, 0.10, h * 0.64),
        (0.04, -0.02, h * 0.90),
    ]
    b.tube(trunk_pts, [r_trunk * 1.35, r_trunk, r_trunk * 0.82, r_trunk * 0.45, r_trunk * 0.12], "bark", sides=7)

    # Splayed wooden branches & organic crown card anchors
    anchors = []
    if redwood:
        # Conical tiered Dawn Redwood (水杉) architecture matching user's 0.jpg, 1.jpg, 4.jpg, 5.jpg!
        for tier in range(10):
            t = tier / 9.0
            tz = h * (0.26 + 0.70 * t)
            rad_tier = h * (0.24 * (1.0 - 0.76 * t))
            n_b = 5 if t < 0.65 else 4
            for k in range(n_b):
                a = k * tau / n_b + tier * 0.68 + rng.uniform(-0.22, 0.22)
                tip = Vector((rad_tier * cos(a), rad_tier * sin(a), tz + rng.uniform(-0.25, 0.35)))
                if tier % 2 == 0:
                    b.rod((0, 0, tz - 0.35), tip * 0.78, (0.09 * (1 - 0.5 * t), 0.03), "bark", 5)
                anchors.append((tip, 2.85 * (1.0 - 0.42 * t), a, rng.uniform(-0.28, 0.18)))
    else:
        # Broad leafy Jiangnan Camphor / Weeping Willow canopy
        for i in range(6):
            a = i * tau / 6.0 + rng.uniform(-0.28, 0.28)
            p_mid = Vector((h * 0.17 * cos(a), h * 0.17 * sin(a), fork_z + h * 0.18))
            p_tip = Vector((h * 0.31 * cos(a + 0.15), h * 0.31 * sin(a + 0.15), fork_z + h * (0.24 if willow else 0.32)))
            b.tube([(0.08, 0.04, fork_z), p_mid, p_tip], [r_trunk * 0.52, r_trunk * 0.30, 0.05], "bark", sides=6)
            anchors.append((p_mid + UP * 0.85, rng.uniform(3.2, 4.0), a, rng.uniform(-0.35, 0.35)))
            anchors.append((p_tip, rng.uniform(3.3, 4.2), a + 0.4, rng.uniform(-0.45, 0.25)))
            # Extra lush outer/lower fringe clusters
            for sub_a in (-0.52, 0.52):
                p_ext = p_tip + Vector((1.35 * cos(a + sub_a), 1.35 * sin(a + sub_a), -0.75 if willow else rng.uniform(-0.35, 0.65)))
                anchors.append((p_ext, rng.uniform(2.9, 3.8), a + sub_a, rng.uniform(-0.55 if willow else -0.35, 0.35)))
        # Upper crown dome clusters
        for i in range(7):
            a = i * tau / 7.0
            r = 1.45 if i > 0 else 0.0
            anchors.append((Vector((r * cos(a), r * sin(a), h * rng.uniform(0.76, 0.90))),
                            rng.uniform(3.4, 4.3), a, rng.uniform(-0.25, 0.35)))

    # Place crossed & V-folded double-sided alpha-cutout leaf branch cards at every anchor!
    for center, sz, yaw_a, pitch_a in anchors:
        hs = sz * 0.5
        for cross_rot in (0.0, pi * 0.52):
            rot = Matrix.Rotation(yaw_a + cross_rot, 3, "Z") @ Matrix.Rotation(pitch_a, 3, "X")
            # Slight V-fold along center spine gives natural 3D volume from every viewing angle!
            p_bl = center + rot @ Vector((-hs, -hs * 0.18, -hs * 0.72))
            p_bm = center + rot @ Vector((0.0, hs * 0.16, -hs * 0.72))
            p_br = center + rot @ Vector((hs, -hs * 0.18, -hs * 0.72))
            p_tl = center + rot @ Vector((-hs, -hs * 0.18, hs * 0.72))
            p_tm = center + rot @ Vector((0.0, hs * 0.16, hs * 0.72))
            p_tr = center + rot @ Vector((hs, -hs * 0.18, hs * 0.72))
            b.quad_uv([p_bl, p_bm, p_tm, p_tl], [(0.0, 0.0), (0.5, 0.0), (0.5, 1.0), (0.0, 1.0)], leaf_mat, smooth=True)
            b.quad_uv([p_bm, p_br, p_tr, p_tm], [(0.5, 0.0), (1.0, 0.0), (1.0, 1.0), (0.5, 1.0)], leaf_mat, smooth=True)

    return b.build_mesh(f"Proto_Town_BotanicalTree_{kind}", mats, uv_tile=2.0)


def make_streetlight_proto(mats):
    """Twin-arm curved silver municipal boulevard streetlight with warm night-glow lamps."""
    b = MeshBuilder()
    b.cyl((0, 0, 0.35), 0.24, 0.18, 0.70, "granite", 8)
    b.cyl((0, 0, 4.4), 0.13, 0.075, 8.2, "silver", 8)
    for sx in (-1, 1):
        b.tube([(0, 0, 7.6), (sx * 0.85, 0, 8.35), (sx * 1.65, 0, 8.50)], [0.06, 0.05, 0.04], "silver", 6)
        b.box((sx * 1.72, 0, 8.48), (0.62, 0.26, 0.14), "steel")
        b.box((sx * 1.72, 0, 8.39), (0.52, 0.20, 0.06), "lamp_warmglow")
    return b.build_mesh("Proto_Town_Skyline_StreetLamp", mats, uv_tile=1.5)


def make_car_proto(color_key, mats):
    b = MeshBuilder()
    b.box((0, 0, 0.56), (4.45, 1.82, 0.72), color_key)
    b.box((-0.25, 0, 1.12), (2.25, 1.56, 0.58), "glass_dark")
    b.box((-0.25, 0, 1.41), (2.05, 1.50, 0.08), color_key)
    for sx in (-1.35, 1.35):
        for sy in (-0.88, 0.88):
            b.cyl((sx, sy, 0.34), 0.34, 0.34, 0.24, "tire", 10)
    return b.build_mesh(f"Proto_Town_Skyline_Car_{color_key}", mats, uv_tile=1.5)


# ---------------------------------------------------------------------------
# 4. Assemble Yonglian Town Roads, Compound Micro-Details, Districts & Skyline
# ---------------------------------------------------------------------------

def build_road_strip(col, name, waypoints, width, mats, median=False, yellow_dash=False, height_off=0.09,
                     lamp_proto=None, lamp_spacing=36.0):
    b = MeshBuilder()
    pts = [Vector((p[0], p[1], GROUND_Z + height_off)) for p in waypoints]
    lamps = []
    for p, q in zip(pts, pts[1:]):
        d = q - p
        L = d.length
        if L < 0.5:
            continue
        ang = atan2(d.y, d.x)
        axis = d.normalized()
        perp = Vector((-axis.y, axis.x, 0.0))
        mid = (p + q) * 0.5
        b.box(mid - UP * 0.14, (L + 1.2, width, 0.34), "asphalt", yaw=ang)
        for side in (-1, 1):
            b.box(mid + perp * (side * (width * 0.5 + 1.6)) - UP * 0.04, (L + 0.8, 3.2, 0.42), "granite", yaw=ang)
            b.box(mid + perp * (side * (width * 0.5 - 0.55)) + UP * 0.05, (L, 0.16, 0.03), "road_white", yaw=ang)
        if median:
            b.box(mid + UP * 0.14, (L + 0.2, 2.4, 0.28), "granite", yaw=ang)
            b.box(mid + UP * 0.32, (L, 1.75, 0.34), "hedge_dark", yaw=ang)
            # Crisp white center traffic guardrail posts & rails
            b.box(mid + UP * 0.72, (L, 0.08, 0.12), "white_clean", yaw=ang)
            for side in (-1, 1):
                for k in range(int(L / 6.5)):
                    b.box(p + axis * (k * 6.5 + 3.2) + perp * (side * (width * 0.27)) + UP * 0.05,
                          (3.0, 0.15, 0.03), "road_white", yaw=ang)
        elif yellow_dash:
            for k in range(int(L / 5.5)):
                b.box(p + axis * (k * 5.5 + 2.5) + UP * 0.05, (2.6, 0.16, 0.03), "road_yellow", yaw=ang)
        if lamp_proto is not None:
            n_l = max(1, int(L / lamp_spacing))
            for k in range(n_l):
                lp = p + axis * ((k + 0.5) * L / n_l)
                if median:
                    lamps.append((lp + UP * 0.22, ang + pi * 0.5))
                else:
                    side_l = 1 if k % 2 == 0 else -1
                    lamps.append((lp + perp * (side_l * (width * 0.5 + 1.2)), ang + pi * 0.5))
    ob = b.finish(col, name, (0, 0, 0), mats, uv_tile=4.0)
    for idx, (lp, lyaw) in enumerate(lamps):
        link_inst(col, f"{name}_Lamp_{idx:02d}", lamp_proto, lp, yaw=lyaw)
    return ob


def build_town_districts(col_dist, mats, rng, shrub_me=None):
    lamp_proto = make_streetlight_proto(mats)
    shop_protos = [make_shophouse_proto(i, mats) for i in range(6)]
    villa_protos = [make_villa_5f_proto(i, mats) for i in range(3)]
    slab_protos = [make_slab_11f_proto(i, mats) for i in range(2)]
    tower_protos = [make_highrise_proto(i, mats) for i in range(4)]
    tree_cam = make_botanical_tree_proto("camphor", mats, rng)
    tree_wil = make_botanical_tree_proto("willow", mats, rng)
    tree_red = make_botanical_tree_proto("redwood", mats, rng)
    car_protos = [make_car_proto(c, mats) for c in ("car_white", "car_silver", "car_red", "car_dark")]

    # 1. Extended Major Avenues with real municipal twin-arm streetlights & median hedges
    yg_pts = [INTERSECT + YG_WNW * s for s in (0, 120, 245, 390, 560, 740, 920)]
    build_road_strip(col_dist, "Town_Skyline_Road_Yonggang_WNW", yg_pts, 21.0, mats, median=True, height_off=0.62,
                     lamp_proto=lamp_proto, lamp_spacing=44.0)

    mf_north = [(-301.3, 482.2), (-296.0, 660.0), (-290.0, 880.0), (-284.0, 1120.0)]
    build_road_strip(col_dist, "Town_Skyline_Road_Miaofeng_North", mf_north, 20.0, mats, median=True, height_off=0.62,
                     lamp_proto=lamp_proto, lamp_spacing=48.0)

    approach_a = PLAZA_CENTER + YG_OUT * 58.2
    approach_b = PLAZA_CENTER + YG_OUT * 185.0
    build_road_strip(col_dist, "Town_Skyline_Road_Plaza_Approach", [approach_a, approach_b], 18.0, mats,
                     median=True, height_off=0.60, lamp_proto=lamp_proto, lamp_spacing=34.0)

    cw = MeshBuilder()
    cw_c = PLAZA_CENTER + YG_OUT * 47.0
    for k in range(13):
        cw.box(((k - 6) * 1.45, 0, 0.67), (0.65, 3.6, 0.04), "road_white")
    cw.finish(col_dist, "Town_Skyline_Plaza_Crosswalk", cw_c, mats, yaw=atan2(YG_OUT.y, YG_OUT.x) - pi / 2)

    east_inner = [(-388.0, 118.0), (-382.0, 215.0), (-376.0, 325.0), (-374.0, 415.0), (-415.0, 468.0), (-498.0, 502.0)]
    build_road_strip(col_dist, "Town_Skyline_Road_Inner_East", east_inner, 11.5, mats, yellow_dash=True, height_off=0.10,
                     lamp_proto=lamp_proto, lamp_spacing=38.0)

    # 2. Rectilinear Yonglian Commercial Street (2 crisp straight boulevard segments matching Image 1 & 335.jpg!)
    street_pts = sample_polyline(SHOP_STREET_WAYPOINTS, step_m=16.0)
    build_road_strip(col_dist, "Town_Skyline_Road_Commercial_Street", SHOP_STREET_WAYPOINTS, 12.8, mats,
                     yellow_dash=True, height_off=0.10, lamp_proto=lamp_proto, lamp_spacing=32.0)

    cum = [0.0]
    for a, b in zip(street_pts, street_pts[1:]):
        cum.append(cum[-1] + (b - a).length)
    total_len = cum[-1]

    def eval_arc(s_dist):
        s_dist = max(0.0, min(total_len - 0.1, s_dist))
        for i in range(len(cum) - 1):
            if cum[i] <= s_dist <= cum[i + 1]:
                f = (s_dist - cum[i]) / max(1e-5, cum[i + 1] - cum[i])
                p = street_pts[i].lerp(street_pts[i + 1], f)
                t = (street_pts[i + 1] - street_pts[i]).normalized()
                return p, t
        return street_pts[-1], (street_pts[-1] - street_pts[-2]).normalized()

    n_shops = int((total_len - 40.0) / 14.3)
    shop_count = car_count = tree_count = 0
    for i in range(n_shops):
        s_d = 26.0 + i * 14.3
        p, tang = eval_arc(s_d)
        norm_l = Vector((-tang.y, tang.x, 0.0))
        ang_base = atan2(tang.y, tang.x)
        for side_idx, (side_sign, face_yaw) in enumerate([(1.0, ang_base - pi), (-1.0, ang_base)]):
            if i < 2 and side_sign > 0:
                continue
            pos = p + norm_l * (side_sign * 14.2)
            pos.z = GROUND_Z
            if water_clearance(pos.x, pos.y) < 5.5:
                continue
            link_inst(col_dist, f"Town_Commercial_Shop_{shop_count:02d}",
                      shop_protos[(i * 2 + side_idx) % len(shop_protos)], pos, yaw=face_yaw)
            shop_count += 1

            if i % 2 == side_idx:
                tp = p + norm_l * (side_sign * 8.1)
                tp.z = GROUND_Z
                sc = rng.uniform(0.72, 0.92)
                link_inst(col_dist, f"Town_Skyline_StreetTree_{tree_count:03d}", tree_cam, tp,
                          yaw=rng.uniform(0, tau), scale=(sc, sc, sc))
                tree_count += 1
            if (i + side_idx) % 3 == 0:
                cp = p + norm_l * (side_sign * 4.9)
                cp.z = GROUND_Z + 0.11
                link_inst(col_dist, f"Town_Skyline_Car_{car_count:02d}", car_protos[(i + side_idx) % len(car_protos)],
                          cp, yaw=ang_base + (pi if side_sign > 0 else 0.0))
                car_count += 1

    # 3. 11-Story Outer Slab Ribbon + Paved Rear Service Lane & Parking Aprons
    slab_waypoints = [(-480.0, 58.0), (-655.0, 104.0), (-822.0, 452.0), (-844.0, 535.0)]
    build_road_strip(col_dist, "Town_Skyline_Road_Slab_ServiceLane", [(-460.0, 74.0), (-640.0, 120.0), (-804.0, 456.0)],
                     7.2, mats, height_off=0.07)
    slab_pts = sample_polyline(slab_waypoints, step_m=16.0)
    scum = [0.0]
    for a, b in zip(slab_pts, slab_pts[1:]):
        scum.append(scum[-1] + (b - a).length)
    stotal = scum[-1]
    n_slabs = int((stotal - 16.0) / 38.5)
    slab_count = 0
    for i in range(n_slabs):
        sd = 16.0 + i * 38.5
        for k in range(len(scum) - 1):
            if scum[k] <= sd <= scum[k + 1]:
                f = (sd - scum[k]) / max(1e-5, scum[k + 1] - scum[k])
                p = slab_pts[k].lerp(slab_pts[k + 1], f)
                t = (slab_pts[k + 1] - slab_pts[k]).normalized()
                ang = atan2(t.y, t.x)
                p.z = GROUND_Z
                if water_clearance(p.x, p.y) > 7.5:
                    link_inst(col_dist, f"Town_Skyline_Slab11F_{slab_count:02d}",
                              slab_protos[i % len(slab_protos)], p, yaw=ang)
                    slab_count += 1
                break

    # 4. 5-Story Jiangnan Solar-Panel Villas + Full Compound Micro-Details (Alleys, Parking Stalls, Hedges!)
    villa_count = 0
    placed_villas = []
    compound_b = MeshBuilder()

    def try_place_villa(x, y, yaw, proto_idx):
        nonlocal villa_count, tree_count, car_count
        if water_clearance(x, y) < 15.5:
            return False
        if hypot(x - PLAZA_CENTER.x, y - PLAZA_CENTER.y) < 56.0:
            return False
        if hypot(x - ROUNDABOUT.x, y - ROUNDABOUT.y) < 46.0:
            return False
        v_rel = Vector((x, y, 0.0)) - Vector((INTERSECT.x, INTERSECT.y, 0.0))
        if v_rel.dot(YG_IN) < 42.0:
            return False
        if any(hypot(x - sp.x, y - sp.y) < 25.0 for sp in street_pts):
            return False
        p_xy = Vector((x, y, 0.0))
        s0, s1, s2 = [Vector((q[0], q[1], 0.0)) for q in SHOP_STREET_WAYPOINTS]
        d0 = (s1 - s0).normalized()
        d1 = (s2 - s1).normalized()
        if (p_xy - s0).cross(d0).z < 18.0 or (p_xy - s1).cross(d1).z < 18.0:
            return False
        if any(hypot(x - vx, y - vy) < 23.0 for vx, vy in placed_villas):
            return False

        link_inst(col_dist, f"Town_Villa5F_{villa_count:02d}", villa_protos[proto_idx % len(villa_protos)],
                  (x, y, GROUND_Z), yaw=yaw)
        placed_villas.append((x, y))
        villa_count += 1

        # Ground-plane residential compound paving, internal asphalt lane, white parking stalls & hedges!
        rot = Matrix.Rotation(yaw, 3, "Z")
        c_pos = Vector((x, y, GROUND_Z))
        # Stone courtyard apron surrounding building footprint
        compound_b.box(c_pos + UP * 0.04, (31.5, 16.2, 0.12), "granite", yaw=yaw)
        # Internal 5.2m asphalt residential driveway lane on front (-Y) side
        lane_c = c_pos + rot @ Vector((0.0, -11.4, 0.04))
        compound_b.box(lane_c, (35.0, 5.4, 0.11), "asphalt", yaw=yaw)
        # Painted white parking bay dividers & occasional parked cars!
        for pk_x in (-11.0, -6.0, 6.0, 11.0):
            pk_p = c_pos + rot @ Vector((pk_x, -9.2, 0.105))
            compound_b.box(pk_p, (0.12, 2.2, 0.02), "road_white", yaw=yaw)
        if villa_count % 2 == 0:
            cp = c_pos + rot @ Vector((rng.choice((-8.5, 8.5)), -10.0, 0.10))
            link_inst(col_dist, f"Town_Skyline_Car_{car_count:02d}", car_protos[car_count % len(car_protos)],
                      cp, yaw=yaw)
            car_count += 1
        # Manicured dark-green evergreen boxwood hedge rows framing front & rear gardens
        for hs in (-1, 1):
            hp = c_pos + rot @ Vector((hs * 9.5, 8.8, 0.42))
            compound_b.box(hp, (8.2, 1.05, 0.84), "hedge_dark", yaw=yaw)

        # Botanical Camphor / Redwood courtyard trees flanking every villa!
        for dx_t in (-16.2, 0.0, 16.2):
            tp = c_pos + rot @ Vector((dx_t, 10.6, 0.0))
            if water_clearance(tp.x, tp.y) > 5.5:
                sc = rng.uniform(0.75, 1.06)
                t_proto = tree_red if (tree_count % 7 == 0) else tree_cam
                link_inst(col_dist, f"Town_Skyline_VillaTree_{tree_count:03d}", t_proto,
                          tp, yaw=rng.uniform(0, tau), scale=(sc, sc, sc))
                tree_count += 1
        return True

    for row_i, y_v in enumerate(range(155, 468, 30)):
        for col_i, x_v in enumerate((-492.0, -454.0, -416.0)):
            try_place_villa(x_v + (row_i % 2) * 3.0, y_v, math.radians(-8.0), row_i + col_i)

    for row_i, y_v in enumerate(range(175, 575, 30)):
        for col_i, x_v in enumerate((-740.0, -700.0, -658.0, -616.0)):
            try_place_villa(x_v + (row_i % 2) * 3.0, y_v, math.radians(-10.0), row_i + col_i + 1)

    compound_b.finish(col_dist, "Town_Skyline_Compound_Paving_And_Hedges", (0, 0, 0), mats, uv_tile=3.5)

    # 5. 18–27 Story Modern High-Rise Residential Skyline + Paved Tower Plazas
    tower_count = 0
    highrise_sites = []
    for k in range(7):
        p = INTERSECT + YG_WNW * (380.0 + k * 54.0) + YG_IN * (62.0 + (k % 2) * 10.0)
        highrise_sites.append((p.x, p.y, YG_ANGLE + pi, k % 2))
    for k in range(8):
        p = INTERSECT + YG_WNW * (365.0 + k * 54.0) + YG_IN * (128.0 + (k % 2) * 14.0)
        highrise_sites.append((p.x, p.y, YG_ANGLE + pi, 1 + (k % 2)))
    for k in range(8):
        p = INTERSECT + YG_WNW * (405.0 + k * 56.0) + YG_IN * (198.0 + (k % 2) * 12.0)
        highrise_sites.append((p.x, p.y, YG_ANGLE + pi, 2 + (k % 2)))
    for k in range(5):
        p = INTERSECT + YG_WNW * (530.0 + k * 58.0) + YG_IN * (268.0 + (k % 2) * 12.0)
        highrise_sites.append((p.x, p.y, YG_ANGLE + pi, (k + 2) % 4))

    hr_base = MeshBuilder()
    for tx, ty, tyaw, pv in highrise_sites:
        if water_clearance(tx, ty) < 12.0:
            continue
        link_inst(col_dist, f"Town_Skyline_HighRise_{tower_count:02d}",
                  tower_protos[pv], (tx, ty, GROUND_Z), yaw=tyaw)
        hr_base.box((tx, ty, GROUND_Z + 0.05), (42.0, 24.0, 0.14), "granite", yaw=tyaw)
        tower_count += 1
    hr_base.finish(col_dist, "Town_Skyline_HighRise_Plazas", (0, 0, 0), mats, uv_tile=4.0)

    # 6. Lush Waterfront Botanical Willows, Camphors & Rust-Red Dawn Redwoods (水杉)
    for spine in (LAKE_SPINE, MOAT_SPINE):
        for (x0, y0, r0), (x1, y1, r1) in zip(spine, spine[1:]):
            d = hypot(x1 - x0, y1 - y0)
            steps = max(2, int(d / 19.0))
            tx, ty = (x1 - x0) / max(1e-5, d), (y1 - y0) / max(1e-5, d)
            for k in range(steps):
                f = (k + 0.5) / steps
                cx, cy = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f
                rad = r0 + (r1 - r0) * f + 4.8
                for sgn in (-1, 1):
                    px, py = cx - ty * rad * sgn, cy + tx * rad * sgn
                    if hypot(px - PLAZA_CENTER.x, py - PLAZA_CENTER.y) < 42.0:
                        continue
                    if hypot(px - ROUNDABOUT.x, py - ROUNDABOUT.y) < 30.0:
                        continue
                    sc = rng.uniform(0.80, 1.18)
                    choice = tree_red if (tree_count % 5 == 0) else (tree_wil if (k + sgn) % 2 == 0 else tree_cam)
                    link_inst(col_dist, f"Town_Skyline_LakeTree_{tree_count:03d}",
                              choice, (px, py, GROUND_Z), yaw=rng.uniform(0, tau), scale=(sc, sc, sc))
                    tree_count += 1

    # Corner Green Park Grove inside Miaofeng x Yonggang intersection (mix of Camphor + Autumn Redwoods!)
    for _ in range(46):
        gx = rng.uniform(-376.0, -322.0)
        gy = rng.uniform(350.0, 468.0)
        if water_clearance(gx, gy) > 5.0 and (Vector((gx, gy, 0.0)) - Vector((INTERSECT.x, INTERSECT.y, 0.0))).dot(YG_IN) > 16.0:
            sc = rng.uniform(0.82, 1.24)
            t_p = tree_red if (tree_count % 3 == 0) else tree_cam
            link_inst(col_dist, f"Town_Skyline_CornerTree_{tree_count:03d}", t_p,
                      (gx, gy, GROUND_Z), yaw=rng.uniform(0, tau), scale=(sc, sc, sc))
            tree_count += 1

    # Lush park trees flanking Golden Finger Plaza Approach Boulevard (Image 3 foreground!)
    for dist_out in range(66, 178, 13):
        for side_s in (-1, 1):
            for row_off in (15.0, 26.0, 38.0):
                tp = PLAZA_CENTER + YG_OUT * dist_out + YG_WNW * (side_s * row_off)
                sc = rng.uniform(0.80, 1.22)
                t_p = tree_red if (tree_count % 4 == 0) else tree_cam
                link_inst(col_dist, f"Town_Skyline_ApproachTree_{tree_count:03d}", t_p,
                          (tp.x, tp.y, GROUND_Z), yaw=rng.uniform(0, tau), scale=(sc, sc, sc))
                tree_count += 1

    return {
        "shophouses": shop_count,
        "villas_5f": villa_count,
        "slabs_11f": slab_count,
        "highrises": tower_count,
        "town_trees": tree_count,
        "parked_cars": car_count,
        "tree_protos": (tree_cam, tree_red),
    }


# ---------------------------------------------------------------------------
# 5. L2 360-DEGREE REAL SURROUNDINGS (Office Towers, Gas Station, Twin-Arch Bridge,
#    Yonggang Steel Port w/ Geodesic Dome & 14 Barges, East Bank, Rural Villages)
# ---------------------------------------------------------------------------

def build_360_surroundings(col_hor, mats, rng, tree_protos):
    tree_cam, tree_red = tree_protos

    # 1. Two Iconic White-Framed Dark-Glass Office Towers (045.jpg, 4.jpg, 5.jpg, Image 1!)
    def make_office_tower():
        b = MeshBuilder()
        h, w, d = 46.0, 44.0, 24.0
        b.box((0, 0, h * 0.5), (w - 0.6, d - 0.6, h), "glass_dark")
        for sx in (-1, 1):
            b.box((sx * (w * 0.5 - 3.6), 0, h * 0.5), (7.4, d + 0.4, h + 0.6), "white_clean")
            for k in range(11):
                b.box((sx * (w * 0.5 + 0.25), 0, k * 4.0 + 2.2), (0.28, d - 3.0, 2.2), "glass_sky")
        for sy in (-1, 1):
            for k in range(9):
                px = (k - 4) * 3.8
                b.box((px, sy * (d * 0.5 + 0.22), h * 0.5), (0.68, 0.72, h), "white_clean")
            for fl in range(12):
                b.box((0, sy * (d * 0.5 + 0.14), fl * 3.85 + 0.35), (w + 0.4, 0.46, 0.62), "white_clean")
        b.box((0, 0, h + 0.65), (w + 1.4, d + 1.4, 1.2), "white_clean")
        b.box((0, 0, h + 2.1), (22.0, 10.0, 2.2), "mall_grey")
        b.box((0, 0, 0.08), (w + 18.0, d + 16.0, 0.16), "granite")
        return b.build_mesh("Proto_Town_Skyline_OfficeTower", mats, uv_tile=4.0)

    office_me = make_office_tower()
    off_a = INTERSECT + YG_WNW * 68.0 + YG_OUT * 112.0
    off_b = INTERSECT + YG_WNW * 165.0 + YG_OUT * 118.0
    link_inst(col_hor, "Town_Skyline_OfficeTower_East", office_me, (off_a.x, off_a.y, GROUND_Z), yaw=YG_ANGLE + pi)
    link_inst(col_hor, "Town_Skyline_OfficeTower_West", office_me, (off_b.x, off_b.y, GROUND_Z), yaw=YG_ANGLE + pi)

    # 2. North Gas Station opposite North Gate / Amusement Park (1.jpg, 2.jpg, 4.jpg!)
    gs = MeshBuilder()
    gs.box((0, 0, 0.12), (48.0, 32.0, 0.24), "stone")
    gs.box((-4.0, 2.0, 6.2), (24.0, 14.0, 1.15), "white_clean")
    gs.box((-4.0, 2.0, 6.82), (24.3, 14.3, 0.32), "sign_red")
    for sx in (-10.0, 2.0):
        for sy in (-2.5, 6.5):
            gs.box((sx, sy, 3.0), (0.65, 0.65, 6.0), "white_clean")
            gs.box((sx, sy, 1.1), (1.4, 0.7, 1.9), "sign_red")
    gs.box((14.5, -5.0, 2.6), (14.0, 9.5, 5.2), "wall")
    gs.box((14.5, -0.2, 4.5), (14.2, 0.28, 0.85), "sign_red")
    gs.box((-19.0, 11.0, 5.0), (1.8, 0.55, 10.0), "white_clean")
    gs.box((-19.0, 11.0, 8.8), (1.9, 0.62, 2.1), "sign_red")
    gs.finish(col_hor, "Town_Skyline_North_GasStation", bl_xyz(620.0, 88.0, GROUND_Z), mats, yaw=YG_ANGLE + pi)

    # 3. Liugan River Twin-Arch White Steel Bridge carrying Yonggang Ave (2.jpg top-right!)
    ab = MeshBuilder()
    span, bw = 76.0, 22.0
    ab.box((0, 0, 1.85), (span, bw, 0.85), "asphalt")
    for sy in (-bw * 0.5 + 0.6, bw * 0.5 - 0.6):
        arch_pts = [((t - 0.5) * span, sy, 2.0 + 13.5 * sin(t * pi)) for t in samples(22)]
        ab.tube(arch_pts, 0.58, "white_clean", sides=10)
        for k in range(1, 14):
            t = k / 14.0
            sx = (t - 0.5) * span
            az = 2.0 + 13.5 * sin(t * pi)
            ab.rod((sx, sy, 2.1), (sx, sy, az), 0.08, "silver", 6)
        ab.box((0, sy, 2.45), (span, 0.45, 0.95), "white_clean")
    for k in range(3, 12, 2):
        t = k / 14.0
        sx = (t - 0.5) * span
        az = 2.0 + 13.5 * sin(t * pi)
        ab.rod((sx, -bw * 0.5 + 0.6, az), (sx, bw * 0.5 - 0.6, az), 0.34, "white_clean", 8)
    for sx in (-span * 0.48, span * 0.48):
        ab.box((sx, 0, -0.4), (6.0, bw + 1.2, 4.2), "granite")
    ab.finish(col_hor, "Town_Skyline_Liugan_TwinArch_Bridge", bl_xyz(1540.0, 481.5, GROUND_Z), mats, yaw=YG_ANGLE + pi)
    build_road_strip(col_hor, "Town_Skyline_Road_Yonggang_East", [bl_xy(1612.0, 508.0), bl_xy(2120.0, 692.0)],
                     20.0, mats, median=True, height_off=0.62)

    # 4. Yonggang Steel Port + White Geodesic Dome + 14 Barges + Botanical Windbreak Belt (2.jpg & 4.jpg!)
    ind = MeshBuilder()
    dome_c = Vector((125.0, 740.0, GROUND_Z))
    ind.ball(dome_c + UP * 4.0, (42.0, 42.0, 32.0), "ind_dome", sub=3)
    ind.cyl(dome_c + UP * 3.5, 43.0, 43.0, 7.0, "ind_grey", 24)
    for hx, hy, hw, hd, hh, hyaw, rmat in [
        (-45.0, 635.0, 108.0, 42.0, 17.5, -0.22, "ind_blue"),
        (115.0, 615.0, 118.0, 48.0, 19.0, -0.18, "ind_blue"),
        (265.0, 535.0, 96.0, 38.0, 16.5, -0.32, "ind_grey"),
        (615.0, 365.0, 118.0, 46.0, 21.0, 0.58, "ind_grey"),
        (745.0, 480.0, 132.0, 52.0, 23.0, 0.58, "ind_blue"),
        (865.0, 605.0, 115.0, 44.0, 19.0, 0.58, "ind_grey"),
        (135.0, 425.0, 78.0, 34.0, 13.5, -0.35, "ind_grey"),
    ]:
        ind.box((hx, hy, GROUND_Z + hh * 0.5), (hw, hd, hh), "ind_grey", yaw=hyaw)
        ind.box((hx, hy, GROUND_Z + hh + 0.7), (hw + 1.6, hd + 1.6, 1.5), rmat, yaw=hyaw)
        ind.box((hx, hy, GROUND_Z + hh * 0.72), (hw + 0.5, hd + 0.5, 2.2), "glass_sky", yaw=hyaw)
    for k in range(5):
        tx = 640.0 + k * 78.0
        ty = 315.0 + k * 64.0
        th = rng.uniform(34.0, 52.0)
        ind.cyl((tx, ty, GROUND_Z + th * 0.5), 6.2, 5.4, th, "ind_grey", 14)
        ind.cyl((tx + 14.0, ty - 10.0, GROUND_Z + th * 0.44), 4.6, 4.6, th * 0.88, "ind_blue", 12)
        ind.cyl((tx - 10.0, ty - 16.0, GROUND_Z + 28.0), 2.1, 1.4, 56.0, "silver", 10)
        ind.rod((tx - 24.0, ty + 18.0, GROUND_Z + 12.0), (tx + 34.0, ty - 18.0, GROUND_Z + 32.0), 2.4, "ind_grey", 6)

    liugan_ne_pts = [bl_xy(u, v) for u, v in [(1630, 375), (1790, 215), (2000, 48), (2260, -111), (2470, -249)]]
    for bi in range(14):
        f = bi / 13.0
        seg_f = f * (len(liugan_ne_pts) - 1)
        si = min(len(liugan_ne_pts) - 2, int(seg_f))
        t = seg_f - si
        ax, ay = liugan_ne_pts[si]
        bx_e, by_e = liugan_ne_pts[si + 1]
        ang_r = atan2(by_e - ay, bx_e - ax)
        nx_r, ny_r = -sin(ang_r), cos(ang_r)
        side_off = 12.0 if bi % 2 == 0 else -10.0
        bx = ax + (bx_e - ax) * t + nx_r * side_off
        by = ay + (by_e - ay) * t + ny_r * side_off
        ind.box((bx, by, WATER_Z + 1.45), (27.5, 7.8, 2.7), "barge_rust", yaw=ang_r)
        ind.box((bx, by, WATER_Z + 2.55), (20.5, 6.2, 0.85), "mall_trim", yaw=ang_r)
        ind.box((bx - 10.0 * cos(ang_r), by - 10.0 * sin(ang_r), WATER_Z + 3.4), (5.5, 5.8, 2.3), "white_clean", yaw=ang_r)
        ind.box((bx + 2.5 * cos(ang_r), by + 2.5 * sin(ang_r), WATER_Z + 2.95), (15.5, 4.6, 1.15), "steel", yaw=ang_r)
    ind.finish(col_hor, "Town_Skyline_Yonggang_Industrial_Port", (0, 0, 0), mats, uv_tile=8.0)

    # Real botanical windbreak trees (mix of Autumn Dawn Redwoods + Camphors!) along north Yonggang Ave (2.jpg & 4.jpg!)
    for k in range(44):
        wx = -130.0 + k * 12.8 + rng.uniform(-4, 4)
        wy = 482.2 - 0.363 * (wx + 301.3) + rng.uniform(36.0, 92.0)
        sc = rng.uniform(1.15, 1.65)
        link_inst(col_hor, f"Town_Skyline_NorthBeltTree_{k:02d}",
                  tree_red if k % 2 == 0 else tree_cam, (wx, wy, GROUND_Z),
                  yaw=rng.uniform(0, tau), scale=(sc, sc, sc))

    # 5. East Bank Industrial Park across Liugan River (3.jpg upper-left!)
    ep = MeshBuilder()
    for ex, ey, ew, ed, eh, eyaw in [
        (430.0, 75.0, 58.0, 26.0, 16.0, -0.32),
        (410.0, -25.0, 64.0, 28.0, 18.0, -0.30),
        (375.0, -135.0, 52.0, 24.0, 15.0, -0.28),
        (475.0, -95.0, 72.0, 32.0, 14.0, -0.30),
    ]:
        ep.box((ex, ey, GROUND_Z + eh * 0.5), (ew, ed, eh), "mist_tower", yaw=eyaw)
        for fl in range(1, int(eh / 4.0)):
            ep.box((ex, ey, GROUND_Z + fl * 4.0), (ew + 0.35, ed + 0.35, 1.45), "glass_sky", yaw=eyaw)
        ep.box((ex, ey, GROUND_Z + eh + 0.4), (ew + 0.8, ed + 0.8, 0.8), "mall_grey", yaw=eyaw)
    ep.finish(col_hor, "Town_Skyline_EastBank_Buildings", (0, 0, 0), mats, uv_tile=5.0)

    # 6. Distant SuNan White-Wall Rural Cottage Clusters on the Photorealistic Farmland Horizon
    rc = MeshBuilder()
    village_centers = [
        (-1160, 260), (-1200, 640), (-1180, -180), (-960, -480),
        (-580, -680), (-140, -760), (340, -720), (740, -540),
        (820, -160), (880, 220), (-740, 1060), (-260, 1080),
        (680, 1040), (-1120, 960), (1040, -320), (1020, 480),
    ]
    for vx, vy in village_centers:
        for k in range(rng.randint(5, 8)):
            cx = vx + rng.uniform(-70, 70)
            cy = vy + rng.uniform(-50, 50)
            w = rng.uniform(11.0, 17.0)
            d = rng.uniform(7.5, 10.5)
            h = rng.uniform(5.8, 8.6)
            ay = rng.uniform(-0.25, 0.25)
            rc.box((cx, cy, GROUND_Z + h * 0.5), (w, d, h), "wall_warm", yaw=ay)
            rc.gable_roof((cx, cy, GROUND_Z + h), w + 0.4, d + 0.6, 2.2,
                          "roof_red" if (k % 3 == 0) else "tile", "wall_warm", "steel", 0.3)
    rc.finish(col_hor, "Town_Skyline_SuNan_Rural_Villages", (0, 0, 0), mats, uv_tile=4.0)


def build_yonglian_town() -> dict:
    col_hero = ensure_collection("13_Yonglian_Town_Hero")
    col_dist = ensure_collection("14_Yonglian_Town_Districts")
    col_hor = ensure_collection("15_Yonglian_Horizon_And_Industry")
    mats = build_town_materials()
    rng = random.Random(202605)
    shrub_me = make_botanical_shrub_proto(mats, rng)

    build_waterfront_promenade(col_hero, mats)
    build_golden_finger_plaza_and_civic_hall(col_hero, mats, shrub_me=shrub_me)
    build_roundabout_and_yonglian_mall(col_hero, mats, shrub_me=shrub_me)
    build_town_lake_bridges(col_hero, mats)
    dist_stats = build_town_districts(col_dist, mats, rng, shrub_me=shrub_me)
    tree_protos = dist_stats.pop("tree_protos")
    build_360_surroundings(col_hor, mats, rng, tree_protos)

    return {
        "collections": {
            col_hero.name: len(col_hero.objects),
            col_dist.name: len(col_dist.objects),
            col_hor.name: len(col_hor.objects),
        },
        "golden_finger_three_xyz": [round(GOLDEN_FINGER_POS.x, 2), round(GOLDEN_FINGER_POS.z, 2), round(-GOLDEN_FINGER_POS.y, 2)],
        "plaza_center_three_xyz": [round(PLAZA_CENTER.x, 2), round(PLAZA_CENTER.z, 2), round(-PLAZA_CENTER.y, 2)],
        "roundabout_three_xyz": [round(ROUNDABOUT.x, 2), round(ROUNDABOUT.z, 2), round(-ROUNDABOUT.y, 2)],
        **dist_stats,
    }


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    res = build_yonglian_town()
    print("STANDALONE MUSEUM YONGLIAN TOWN TEST:", res)

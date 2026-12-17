"""Yonglian landmarks. All dimensions are metres, +Z up, local -Y is the facade.

The meshes are batched by rigid body, not by primitive. For Blender animation
use local Y for the wheel, its self-levelling cabins (opposite angle), the
ship and the windmill. Local Z turns the carousels and flying chairs. No
timeline, scene settings or sibling collections are changed by this module.
"""
import json
from math import atan2, ceil, cos, pi, radians, sin, sqrt, tau
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

if __package__:
    from . import pbr_kit as kit
else:
    import pbr_kit as kit

POIS = {p["id"]: (p["u"], p["v"]) for p in kit.CONTRACT["pois"]}
ANCHORS = {p["id"]: (float(p["x"]), float(p["y"])) for p in kit.CONTRACT["anchors"]}
Z = Vector((0, 0, 1))
X = Vector((1, 0, 0))
Y = Vector((0, 1, 0))
SIDES = (-1, 1)
PASTELS = ("Rose", "Sky", "Mint", "Lemon", "Coral")
SAILS = ("Red", "Yellow", "Cobalt", "Emerald", "Orange", "Sky", "Coral", "White")


def site(uv, h=0):
    if isinstance(uv, str):
        uv = POIS[uv] if uv in POIS else ANCHORS[uv]
    return Vector(kit.bl_xyz(*uv, kit.GROUND_Z + h))


def polar(r, angle, z=0):
    return Vector((r * cos(angle), r * sin(angle), z))


def angles(n, offset=0):
    return (tau * i / n + offset for i in range(n))


def linear(rgb):
    return tuple((int(rgb[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))


def palette():
    mats = {}

    def paint(name, color, rough=.38, metal=0., coat=.18, **kwargs):
        mats[name] = kit.get_pbr_material(
            "YL_Landmark_" + name, base_color=linear(color), roughness=rough,
            metallic=metal, clearcoat=coat, **kwargs)
        mats[name].diffuse_color = (*linear(color), kwargs.get("alpha", 1.))

    for name, color in zip(PASTELS, ("ff98bf", "5fc7fa", "68deb3", "ffdb72", "ff6557")):
        paint(name, color, .24, .1, .85)
    for name, color in {
        "Red": "cc2037", "Yellow": "ffcb13", "Cobalt": "1557c8",
        "Emerald": "009768", "Orange": "ff8023", "Teal": "188c89",
        "Turquoise": "58b5a4", "Clay": "d86037", "Peach": "ff9b68",
        "White": "faf9f1", "Ivory": "fff0cb", "Castle": "e28a36",
        "Honey": "ffbd5c", "Garnet": "952433", "Saddle": "813a25",
        "Blush": "d9978a", "Navy": "134359", "Ebony": "202529",
        "Spruce": "30563f", "Leaf": "80a43c", "Jade": "408449",
        "Umber": "633d26", "Stone": "b2b4af", "Tile": "3c4147",
    }.items():
        paint(name, color)
    paint("RoofZinc", "b4b8b7", .48, .42)
    paint("Patina", "00ac83", .49, .15)
    paint("Terracotta", "c48160", .83)
    paint("Wheat", "d9ab65", .86)
    paint("Canopy", "446343", .93, 0, 0)
    paint("Shoots", "65824b", .92, 0, 0)
    paint("Roadway", "666967", .84, 0, 0)
    paint("CoachWindow", "243c4a", .19, .31, .55)
    paint("Enamel", "f3f7fa", .29, .22, .55)
    paint("Gold", "eab356", .24, .73, .35)
    paint("Bronze", "95724b", .35, .78)
    paint("Steel", "b0bfc9", .29, .8)
    paint("Iron", "343e48", .39, .64)
    paint("Glass", "26526a", .14, .38, .9, alpha=.84)
    paint("Curtain", "41647b", .13, .24, .92, alpha=.31)
    paint("Pool", "219cb6", .16, .15, .86)
    paint("LED", "ffffeb", emission_color=(1., .84, .59), emission_strength=2.5)
    paint("Bulb", "fff4d4", emission_color=(1., .53, .19), emission_strength=4.)
    for name, tex, tint in (
        ("Wall", "white_plaster", (1, 1, 1)),
        ("Brick", "cyan_brick", (.70, .77, .79)),
        ("Granite", "plaza_granite", (.96, .94, .89)),
        ("Paving", "bluestone_paving", (.85, .86, .87)),
        ("Timber", "aged_timber", (1.15, .93, .75)),
        ("Slate", "xiaogingwa_tiles", (.42, .46, .52)),
        ("Weave", "bamboo_weave", (1., .83, .57)),
    ):
        paint(name, "aaaaaa", .65, coat=0, tex_set=tex, tint=tint, normal_strength=.68)
    return mats


class Mesh:
    """Build closed profiles, beams and panels directly in rigid-body coordinates."""

    def __init__(self, group, mats):
        self.group, self.mats = group, mats
        self.verts, self.faces, self.indices, self.smooth = [], [], [], []
        self.slots = {}
        self.frame = Matrix.Identity(4)

    def local(self, pos=(0, 0, 0), yaw=0, tilt=0):
        self.frame = (Matrix.Translation(pos) @ Matrix.Rotation(yaw, 4, 'Z')
                      @ Matrix.Rotation(tilt, 4, 'Y'))

    def face(self, ids, m, smooth=False):
        self.faces.append(tuple(ids))
        self.indices.append(self.slots.setdefault(m, len(self.slots)))
        self.smooth.append(smooth)

    def loft(self, rings, m, smooth=False, caps=True):
        """CCW section seen from the last end. Connect successive rings."""
        base = len(self.verts)
        n = len(rings[0])
        for ring in rings:
            self.verts.extend(self.frame @ Vector(p) for p in ring)
        if caps:
            self.face(range(base + n - 1, base - 1, -1), m)
        for j in range(len(rings) - 1):
            for i in range(n):
                a, b = base + i, base + (i + 1) % n
                self.face((a, b, b + n, a + n), m, smooth)
            base += n
        if caps:
            self.face(range(base, base + n), m)

    def box(self, center, size, m, yaw=0):
        p = Vector(center)
        dx, dy, dz = size
        u = polar(dx * .5, yaw)
        v = polar(dy * .5, yaw + pi / 2)
        self.loft([[q-u-v, q+u-v, q+u+v, q-u+v]
                   for q in (p-Z*dz/2, p+Z*dz/2)], m)

    def beam(self, a, b, width, depth, m):
        a, b = Vector(a), Vector(b)
        axis = (b-a).normalized()
        u = (Z.cross(axis).normalized() if abs(axis.z) < .9999 else X)
        v = axis.cross(u) * (depth/2)
        u = u * (width/2)
        self.loft([[q-u-v, q+u-v, q+u+v, q-u+v] for q in (a, b)], m)

    def rod(self, a, b, r, m, n=8, end=None):
        a, b = Vector(a), Vector(b)
        axis = (b-a).normalized()
        u = (Z if abs(axis.z) < .99 else X).cross(axis).normalized()
        v = axis.cross(u)
        circle = [u*cos(t) + v*sin(t) for t in angles(n)]
        self.loft([[p+d*s for d in circle] for p, s in
                   ((a, r), (b, r if end is None else end))], m, n >= 7)

    def lathe(self, p, profile, m, n=24, aspect=1):
        """Turn a sequence of (height, radius) pairs around local Z."""
        x, y, z = p
        self.loft([[(x+r*cos(a), y+r*aspect*sin(a), z+h) for a in angles(n)]
                   for h, r in profile], m, True)

    def ball(self, center, radii, m, n=10, rows=6):
        rx, ry, rz = (radii,)*3 if isinstance(radii, (int, float)) else radii
        c = Vector(center)
        base = len(self.verts)
        self.verts.append(self.frame @ (c-Z*rz))
        for j in range(1, rows):
            t = pi * j / rows
            for a in angles(n):
                p = Vector((rx*sin(t)*cos(a), ry*sin(t)*sin(a), -rz*cos(t)))
                self.verts.append(self.frame @ (c+p))
        top = len(self.verts)
        self.verts.append(self.frame @ (c+Z*rz))
        for i in range(n):
            a, b = base+1+i, base+1+(i+1) % n
            self.face((base, b, a), m, True)
            for j in range(rows-2):
                self.face((a, b, b+n, a+n), m, True)
                a, b = a+n, b+n
            self.face((a, b, top), m, True)

    def ring(self, center, radius, tube, m, steps=48, upright=False, n=6):
        # Shared vertices around both seams. Upright rings lie in XZ.
        base = len(self.verts)
        for a in angles(steps):
            for t in angles(n):
                q = polar(radius + tube*cos(t), a, tube*sin(t))
                if upright:
                    q = Vector((q.x, -q.z, q.y))
                self.verts.append(self.frame @ (Vector(center)+q))
        for i in range(steps):
            for j in range(n):
                a, b = base+i*n, base+((i+1) % steps)*n
                k = (j+1) % n
                self.face((a+j, b+j, b+k, a+k), m, True)

    def finish(self, name, pos, yaw=0, bevel=0, axis=None, parent=None):
        data = bpy.data.meshes.new(name)
        data.from_pydata(self.verts, [], self.faces)
        for m in self.slots:
            data.materials.append(self.mats[m])
        data.polygons.foreach_set("material_index", self.indices)
        data.polygons.foreach_set("use_smooth", self.smooth)
        data.update()
        obj = bpy.data.objects.new(name, data)
        obj.parent = parent
        obj.location = pos
        obj.rotation_euler.z = yaw
        if axis:
            obj["axis"] = {"Y": "z", "Z": "y"}[axis]  # glTF Y-up
            obj["blender_axis"] = axis
        # Millimetre chamfers stay inexpensive after applying the modifier
        # for web export. Leave already rounded tubes and ribs alone.
        kit.finalize_object(obj, self.group, bevel_width=bevel, bevel_segments=1)
        if bevel:
            obj.modifiers["Bevel"].angle_limit = radians(74)
        return obj


def stairs(m, top, direction, width, count, run=.3):
    """Open steel stringers with nosings, newels and two handrails."""
    p = Vector(top)
    d = polar(1, direction)
    side = Z.cross(d)
    step = d*run - Z*(p.z/count)
    for i in range(count):
        q = p + step*i + d*run*.5
        m.box(q-Z*.055, (run+.022, width, .11), "Steel", direction)
        if i % 4 == 0 or i == count-1:
            for s in SIDES:
                r = q + s*side*(width/2-.05)
                m.rod(r, r+Z, .036, "Iron")
    for s in SIDES:
        q = p + s*side*(width/2-.05)
        m.beam(q-Z*.18, q+step*count, .115, .24, "Iron")
        for h in (.51, 1.):
            m.rod(q+Z*h, q+Z*h+step*count, .043, "Steel")


def rail(m, a, b, height=1.05, finish="Enamel", spacing=1.2):
    a, b = Vector(a), Vector(b)
    count = max(1, ceil((b-a).length/spacing))
    for j in range(count+1):
        q = a.lerp(b, j/count)
        m.rod(q, q+Z*height, .033, finish)
    for h in (.19, .55, 1.):
        m.rod(a+Z*height*h, b+Z*height*h, .04, finish)


def ferris_support(group, mats, pos, yaw):
    m = Mesh(group, mats)
    for s in SIDES:
        axle = Vector((0, 2.72*s, 25))
        knee = Vector((0, 3.58*s, 10.85))
        m.rod(knee, axle, .71, "Enamel", 20, .58)
        m.ball(knee, .75, "Enamel", 16)
        m.rod((0, 1.94*s, 25), (0, 3.27*s, 25), .96, "Enamel", 24)
        m.rod((0, 3.27*s, 25), (0, 3.4*s, 25), .62, "Steel", 24)
        for t in angles(12):
            p = Vector((.78*cos(t), 3.28*s, 25+.78*sin(t)))
            m.rod(p, p+Y*.072*s, .059, "Iron", 6)
        for j in SIDES:
            x, y = j*9.65, s*4.27
            foot = Vector((x, y, .94))
            m.box((x, y, .46), (2.2, 2.04, .93), "Granite")
            m.box(foot, (1.79, 1.68, .18), "Iron")
            for a in SIDES:
                for b in SIDES:
                    p = foot + X*(.72*a) + Y*(.67*b)
                    m.rod(p, p+Z*.22, .091, "Steel", 6)
            m.rod(foot, knee, .624, "Enamel", 20, .55)
            for t in (.08, .57, .92):
                m.rod(foot.lerp(knee, t), foot.lerp(knee, t+.014),
                      .665-.075*t, "Enamel", 18)
        m.rod((-4.6, 3.92*s, 6.1), (4.6, 3.92*s, 6.1), .18, "Enamel", 12)
    # Keep all through-ties below the swept volume of the wheel and cabins.
    for x in (-9.65, 9.65):
        m.rod((x, -4.27, .69), (x, 4.27, .69), .23, "Enamel", 12)
    m.rod((0, -3.45, 25), (0, 3.45, 25), .38, "Steel", 16)
    # The FERRIS_PLAZA approach passes under the west bay of the deck.
    m.box((0, 0, 4.49), (16.8, 6.6, .36), "Patina")
    for x in (-6.8,-4.7,-2.6,2.6,4.7,6.8):
        m.box((x,0,4.677),(.059,6.33,.014),"Ivory")
    for s in SIDES:
        for x in (-7.8, -.85, 7.8):
            m.box((x, s*2.8, 2.22), (.34, .34, 4.44), "Iron")
        m.box((0, s*2.85, 4.23), (16.72, .25, .37), "Steel")
        rail(m, (-8.34, s*3.14, 4.67), (8.34, s*3.14, 4.67))
        for a, b in ((-8.3, -1.1), (1.1, 8.3)):
            rail(m, (a, s*1.39, 4.67), (b, s*1.39, 4.67), spacing=.48)
        rail(m, (-1.08, s*1.39, 4.67), (1.08, s*1.39, 4.67), .91, "Gold", .24)
    stairs(m, (8.4, 0, 4.67), 0, 2.5, 27)
    rail(m, (-8.34, -3.13, 4.67), (-8.34, 3.13, 4.67))
    for s in SIDES:
        rail(m, (8.34, s*1.25, 4.67), (8.34, s*3.13, 4.67))
    # Orange battlements with pale capstones, inset courses and slit windows.
    def curtain(a, b, y):
        w, x = b-a, (a+b)/2
        m.box((x, y, 1.61), (w, .45, 3.22), "Castle")
        for h, dz, mat in ((.25, .5, "Brick"), (2.58, .12, "Honey"), (3.2, .17, "Ivory")):
            m.box((x, y, h), (w+.06, .55, dz), mat)
        count = max(2, round(w/1.07))
        for i in range(count):
            x = a + (i+.5)*w/count
            m.box((x, y, 3.51), (.57, .45, .52), "Honey")
            m.box((x, y, 3.79), (.64, .54, .09), "Ivory")
            if i % 2:
                m.box((x, y, 1.86), (.21, .46, .74), "Umber")
    for s in SIDES:
        curtain(-8.3, -7.11, s*3.47)
        curtain(-1.21, 8.3, s*3.47)
    m.local((-8.24, 0, 0), pi/2)
    curtain(-3.46, 3.46, 0)
    m.local((8.24, 0, 0), pi/2)
    for a, b in ((-3.46, -1.4), (1.4, 3.46)):
        curtain(a, b, 0)
    m.finish("FerrisWheel_Static_Support", pos, yaw)


def ferris(group, mats):
    pos, yaw = site("A04"), radians(38)
    brick_apron(group, mats, pos, 18.3, "A04")
    ferris_support(group, mats, pos, yaw)
    m = Mesh(group, mats)
    pin_radius, half = 17.5, 1.52

    def rim(i, r, side):
        t = tau*i/16
        return Vector((r*sin(t), half*side, r*cos(t)))

    m.rod((0, -1.86, 0), (0, 1.86, 0), .89, "Enamel", 32)
    for s in SIDES:
        for r, gauge in ((5.5, .075), (11, .089), (16.07, .07), (17.5, .115)):
            m.ring((0, half*s, 0), r, gauge, "Enamel", 96, True, 8)
        m.ring((0, (half+.115)*s, 0), 17.5, .034, "LED", 96, True)
        m.ring((0, half*s, 0), 1.26, .19, "Enamel", 32, True)
    for i in range(16):
        m.rod(rim(i, pin_radius, -1), rim(i, pin_radius, 1), .105, "Steel", 12)
        for s in SIDES:
            m.rod(rim(i, .55, s), rim(i, pin_radius, s), .079, "Enamel")
            for r, r2 in ((1.24, 5.5), (5.5, 11.), (11., 13.96)):
                m.rod(rim(i, r, s), rim(i, r2, -s), .046, "Enamel", 6)
                m.rod(rim(i, r, s), rim(i+s, r2, s), .031, "Steel", 6)
            m.rod(rim(i, 11, s), rim(i+.5, 16.07, s), .057, "Enamel")
            m.rod(rim(i+1, 11, s), rim(i+.5, 16.07, s), .057, "Enamel")
            # Transverse braces stay inboard of the cabin swing envelope.
            m.rod(rim(i, 13.96, s), rim(i+1, 13.96, -s), .046, "Enamel", 6)
            m.rod(rim(i, 16.07, s), rim(i+.5, pin_radius, s), .045, "Enamel", 6)
            m.rod(rim(i+1, 16.07, s), rim(i+.5, pin_radius, s), .045, "Enamel", 6)
            m.ball(rim(i, 11, s), .176, "Enamel", 8, 4)
    rotor = m.finish("FerrisWheel_Wheel_Rotor", pos+Z*25, yaw, axis="Y")
    for i in range(16):
        m = Mesh(group, mats)
        col = PASTELS[i % len(PASTELS)]
        origin = (0, 0, 0)
        m.lathe(origin, [(-2.42, .54), (-2.37, .67), (-2.20, .85),
                         (-1.95, .94), (-1.73, .95)], col)
        m.lathe(origin, [(-1.75, .93), (-1.35, .96), (-.84, .91), (-.68, .84)], "Glass")
        m.lathe(origin, [(-.70, .89), (-.60, .90), (-.42, .73),
                         (-.34, .45), (-.32, .26)], col)
        m.lathe(origin, [(-.32, .24), (-.22, .24), (-.21, .29), (-.17, .22)], "Steel", 16)
        for h, r, mat in ((-1.96, .94, "Ivory"), (-1.75, .94, col), (-.69, .89, col)):
            m.ring((0, 0, h), r, .028, mat, 24)
        for a in angles(10):
            m.rod(polar(.94, a, -1.75), polar(.96, a, -1.34), .035, col)
            m.rod(polar(.96, a, -1.34), polar(.855, a, -.68), .035, col)
        m.rod((0, -.72, 0), (0, .72, 0), .135, "Gold", 12)
        for s in SIDES:
            for j in SIDES:
                m.rod((0, .54*s, 0), (.38*j, .54*s, -.46), .052, "Enamel")
            m.rod((.28, .92*s, -1.42), (.28, .92*s, -1.15), .024, "Steel")
        obj = m.finish(f"FerrisWheel_Gondola_{i:02d}", rim(i, pin_radius, 0),
                       parent=rotor, axis="Y")
        obj["counter_rotation"] = -1.0


def horse(m, color, trim):
    """A prancing pony, raised foreleg, bent hocks, saddle and bridle."""
    m.ball((0, 0, 0), (.61, .213, .256), color)
    m.rod((.32, 0, .03), (.55, 0, .51), .217, color, 9, .135)
    m.ball((.56, 0, .49), (.205, .15, .177), color, 8, 5)
    m.rod((.6, 0, .49), (.828, 0, .339), .147, color, 8, .107)
    m.ball((.835, 0, .338), (.097, .112, .107), color, 7, 4)
    m.rod((.76, 0, .389), (.80, 0, .362), .121, "Gold")
    m.ball((-.05, 0, .172), (.265, .229, .133), trim, 8, 4)
    m.ball((-.073, 0, .246), (.213, .176, .09), "Saddle", 8, 4)
    for s in SIDES:
        m.rod((.52, .082*s, .605), (.477, .099*s, .773), .054, color, 5, .009)
        m.ball((.643, .132*s, .516), .029, "Ebony", 6, 3)
        m.rod((.765, .115*s, .37), (.11, .189*s, .262), .014, trim, 5)
        for j in SIDES:
            hip = (.36*j, .115*s, -.032)
            knee = (.46*j+.112*s, .141*s, -.324+.091*s*j)
            foot = (.418*j+.218*s, .145*s, -.65+.128*j*s)
            m.rod(hip, knee, .096, color, 7, .057)
            m.rod(knee, foot, .059, color, 7, .044)
            m.rod(foot, Vector(foot)-Z*.075, .061, "Gold", 6, .075)
    for j in range(4):
        m.ball((.218+.074*j, 0, .227+.108*j), (.106, .145, .128), trim, 7, 4)
    m.rod((-.43, 0, .079), (-.729, 0, -.097), .112, trim, 7, .086)
    m.rod((-.729, 0, -.097), (-.812, .043, -.49), .087, trim, 7, .025)


def canopy(m, z, r, colors, panels=16):
    """Scalloped valance below alternating, slightly bowed tent gores."""
    m.lathe((0, 0, z), [(-.53, r-.24), (-.49, r-.07), (-.09, r), (0, r)], colors[0], 48)
    for h, radius in ((-.5, r-.045), (-.11, r), (.02, r+.035)):
        m.ring((0, 0, z+h), radius, .063, "Gold")
    apex = z+r*.46
    for i, a in enumerate(angles(panels)):
        b = a+tau/panels
        strips = [(r+.06, z+.04), (.54*r, z+.19*r), (.44, apex)]
        for (u, h), (v, k) in zip(strips, strips[1:]):
            # Independent panels have a gold standing seam at each join.
            points = [polar(u, a, h), polar(u, b, h), polar(v, b, k), polar(v, a, k)]
            m.loft([[p-Z*.055 for p in points], points], colors[i % 2])
            m.rod(points[0], points[3], .044, "Gold", 6)
        m.local(polar(r-.05, (a+b)/2, z-.35), (a+b)/2)
        m.ball((0, 0, 0), (.13, .52, .33), "Gold", 9, 5)
        m.ball((.065, 0, 0), (.104, .433, .256), "Ivory", 9, 5)
        m.ball((.145, 0, 0), (.063, .14, .184), colors[0], 8, 4)
        for j in range(-2, 3):
            m.ball((.11, j*.29, -.413+.041*j*j), .068, "Bulb", 6, 3)
        m.local()
    m.lathe((0, 0, apex), [(-.088, .49), (.067, .49), (.21, .28), (.44, .19)], "Gold")
    m.ball((0, 0, apex+.44), .244, "Red", 12)
    return apex+.46


def carousel(group, mats, royal=False):
    label, uv = ("Royal", (538., 446.)) if royal else ("Main", "A15")
    yaw = radians(-59.44) if not royal else 0
    # A15 lies directly above AMUSE_NORTH_LOOP -> CAROUSEL_PLAZA.
    # Leave the fork open underneath, with stairs on the outer side.
    base, r, levels = (.23, 4.66, 1) if royal else (3.46, 5.52, 1)
    pos = site(uv)
    m = Mesh(group, mats)
    if royal:
        m.rod((0,0,-.29),(0,0,.089),5.83,"Timber",48)
        m.ring((0,0,.016),5.83,.093,"Steel")
        for a in angles(16):
            m.rod(polar(5.33,a,-2.48),polar(5.33,a,-.18),.189,"Stone")
    else:
        for x, y in ((-3.66, -3.68), (-3.45, 3.36), (.46, -4.45), (5.68, 3.5)):
            m.rod((x, y, 0), (x, y, base), .24, "Brick", 12)
            m.rod((x, y, 2.7), (x, y, base), .27, "Granite", 12, .72)
            m.rod((x, y, .04), (x, y, .419), .337, "Granite", 12)
        # A cantilever picks up the fourth column across the bridge path.
        m.beam((5.68, 3.5, 2.71), (3.43, 2.12, 3.22), .51, .44, "Steel")
        m.beam((5.68, 3.5, 3.29), (3.43, 2.12, 3.29), .89, .27, "Granite")
        m.box((-2.14, -4.35, base-.04), (1.52, 1.77, .362), "Granite")
        stairs(m, (-2.33, -4.35, base+.19), pi, 1.71, 21)
    m.rod((0, 0, max(0, base-.37)), (0, 0, base), r-.09, "Granite", 48)
    for a in angles(12, 0 if royal else .18):
        if not royal and abs(a-4.19) < .28:
            continue
        m.rod(polar(r-.26, a, base), polar(r-.26, a, base+3.55*levels), .087, "Gold")
        m.rod(polar(r-.26, a, base), polar(r-.26, a, base+.42), .156, "Teal")
    colors = ("Turquoise", "Ivory") if royal else ("Teal", "Turquoise")
    # The gallery balustrade leaves an open landing at the final stair.
    floor = base+3.55*(levels-1)
    m.ring((0, 0, floor-.11), r-.24, .062, "Gold")
    for a in angles(60):
        if abs(a-4.14) < .22:
            continue
        m.rod(polar(r-.24, a, floor+.13), polar(r-.24, a, floor+1.08), .033, "Ivory", 6)
        for h in (.15, 1.08):
            m.rod(polar(r-.24, a, floor+h), polar(r-.24, a+tau/60, floor+h), .051, "Gold", 6)
    peak = canopy(m, base+levels*3.55+.49, r, colors)
    if royal:
        for a in angles(8):
            p = polar(.67, a, peak+.5)
            m.rod((0, 0, peak), p, .052, "Gold")
            m.rod(p, (0, 0, peak+1.22), .052, "Gold")
            m.ball(p, .102, "Gold")
        m.ball((0, 0, peak+1.3), .18, "Gold")
    m.finish("Carousel_Pavilion_"+label, pos, yaw)
    m = Mesh(group, mats)
    for j in range(levels):
        h = j*3.55
        m.lathe((0, 0, h), [(0, r-.51), (.16, r-.51), (.2, r-.59)], "Timber", 48)
        m.ring((0, 0, h+.144), r-.51, .055, "Gold")
        m.lathe((0, 0, h), [(.17, 1.41), (.38, 1.4), (.67, .93),
                            (2.87, .93), (3.16, 1.49), (3.55, 1.49)], "Gold")
        for i, a in enumerate(angles(12, j*pi/12)):
            m.rod(polar(.914, a, h+.57), polar(.914, a, h+2.95), .116, colors[0])
            p = polar(r-1.62, a, h)
            m.rod(p, p+Z*3.55, .047, "Gold")
            m.local(p+Z*(1.24+.18*cos(a*4)), a+pi/2)
            horse(m, PASTELS[i % 5] if i % 2 else "Ivory", ("Garnet", "Teal", "Gold")[i % 3])
            m.local()
    m.finish("Carousel_Rotor_"+label, pos+base*Z, yaw, axis="Z")


def pirate_ship(group, mats):
    pos, yaw = site("A01"), radians(31)
    m = Mesh(group, mats)
    for s in SIDES:
        for j in SIDES:
            m.box((j*6, s*3.4, .35), (1.43, 1.32, .7), "Granite")
            m.rod((j*6, s*3.4, .62), (0, s*2.78, 13), .32, "Garnet", 12, .26)
        m.rod((-3.6, s*3.16, 5.52), (3.6, s*3.16, 5.52), .167, "Gold")
        m.rod((0, s*2.55, 13), (0, s*3.29, 13), .57, "Gold", 16)
        m.box((0, s*3.7, .96), (10, 2.48, 1.92), "Timber")
        rail(m, (-5, s*4.85, 1.92), (5, s*4.85, 1.92))
        stairs(m, (5, s*3.7, 1.92), 0, 1.72, 11)
    m.rod((0, -3.14, 13), (0, 3.14, 13), .32, "Iron", 12)
    m.finish("PirateShip_Gantry", pos, yaw)
    m = Mesh(group, mats)
    # Successive athwartship frames form a rising sheer and tapered keel.
    sections = []
    for i in range(-8, 9):
        t = i/8
        w, z = 2.04*(1-.91*t**4), -10.5 + 1.98*t**4
        sections.append([(7.75*t, a*w, z+b) for a, b in
                         ((-.92, .62), (-1, .21), (-.74, -.87), (0, -1.3),
                          (.74, -.87), (1, .21), (.92, .62))])
    m.loft(sections, "Timber")
    for s in SIDES:
        for i in range(16):
            for k in (0, 1):
                m.rod(sections[i][k if s < 0 else -1-k], sections[i+1][k if s < 0 else -1-k],
                      .094 if k == 0 else .046, "Gold" if k == 0 else "Red")
        for j in SIDES:
            m.rod((j*4.74, s*1.61, -9.65), (0, s*1.8, 0), .167, "Garnet", 10)
        for i in range(-4, 5):
            x = i*1.18
            t = x/7.75
            y = s*1.91*(1-.91*t**4)
            m.rod((x, y*.89, -10.74+1.98*t**4), (x, y, -10.74+1.98*t**4), .175, "Gold", 12)
    for i in range(-5, 6):
        x = i*1.06
        h = -9.84 + 1.98*(x/7.75)**4
        m.box((x, 0, h), (.63, 2.86, .28), "Garnet")
        m.box((x+(.33 if i >= 0 else -.33), 0, h+.22), (.14, 2.86, .66), "Saddle")
        m.rod((x, -1.54, h+.42), (x, 1.54, h+.42), .053, "Steel")
    for s in SIDES:
        m.ball((s*7.48, 0, -8.05), (.34, .378, .41), "Gold")
        m.rod((s*7.12, 0, -8.86), (s*7.48, 0, -7.43), .104, "Gold")
        m.box((s*6.89, 0, -7.82), (1.2, .051, .63), "Red")
    m.finish("PirateShip_Hull_Rotor", pos+13*Z, yaw, axis="Y")


def flying_chairs(group, mats):
    pos = site((425.5,365.4))
    brick_apron(group,mats,pos,13.2,"A06")
    m = Mesh(group,mats)
    # The low gallery follows the outer edge of the circular queue.
    for i in range(14):
        a = radians(122+8*i)
        for s in SIDES:
            if not i%2 or i==13:
                m.rod(polar(10+s*1.28,a,.09),polar(10+s*1.28,a,2.94),.099,"Timber")
            if i<13:
                b = a+radians(8)
                pts = [polar(10,a,3.79),polar(10+s*1.67,a,2.9),
                       polar(10+s*1.67,b,2.9),polar(10,b,3.79)]
                if s<0:
                    pts.reverse()
                m.loft([[p-Z*.147 for p in pts],pts],"Weave")
                m.rod(polar(10+s*1.64,a,2.86),polar(10+s*1.64,b,2.86),.086,"Timber")
    m.finish("A06_Arc_Queue",pos)
    m = Mesh(group, mats)
    m.rod((0, 0, 0), (0, 0, .24), 6.86, "Paving", 40)
    m.lathe((0, 0, 0), [(.2, 2.13), (1., 1.91), (2.28, .82),
                        (7.4, .62), (8.31, 1.24), (10.43, .61)], "Teal")
    for i in range(7):
        m.ring((0, 0, 2.38+.79*i), .826-.029*i, .067, "Gold", 24)
    m.finish("FlyingChairs_Mast", pos)
    m = Mesh(group, mats)
    lean = radians(8)
    m.local(tilt=lean)
    m.lathe((0, 0, 0), [(-.4, .77), (-.34, 4.78), (.023, 5.13),
                        (.5, 4.93), (1.42, 2.65), (1.72, .295)], "Clay", 40)
    m.ball((0, 0, 1.85), .39, "Gold")
    m.ring((0, 0, .065), 5.11, .128, "LED")
    for i, a in enumerate(angles(18)):
        m.local(tilt=lean)
        m.rod(polar(.22, a, 1.72), polar(2.65, a, 1.44), .065, "Ivory")
        m.rod(polar(2.65, a, 1.44), polar(5.07, a, .447), .065, "Ivory")
        m.ball(polar(5., a, .27), .184, "Gold")
        pivot = Matrix.Rotation(lean, 3, 'Y') @ polar(4.59, a, -.34)
        m.local(pivot, a)
        for s in SIDES:
            m.rod((0, .21*s, 0), (1.23, .271*s, -5.91), .022, "Steel", 6)
            m.rod((1.23, .271*s, -5.91), (1.23, -.26*s, -6.52), .023, "Steel", 6)
        m.box((1.23, 0, -6.51), (.69, .65, .146), PASTELS[i % 5])
        m.box((1.23, -.312, -6.22), (.69, .15, .64), PASTELS[i % 5])
        m.rod((.9, .22, -6.22), (1.56, .22, -6.22), .035, "Gold")
    m.finish("FlyingChairs_Rotor", pos+Z*10.43, axis="Z")


def coaster(group, mats):
    m = Mesh(group, mats)

    def track(a):
        return Vector((19*cos(a), 9.37*sin(2*a), 6.91+2.9*sin(a)+1.42*cos(3*a)))

    def section(a):
        p = track(a)
        tangent = (track(a+.001)-track(a-.001)).normalized()
        side = Z.cross(tangent).normalized()
        side.z = .29*cos(a*2)
        return p, side, tangent

    for i, a in enumerate(angles(96)):
        p, v, _ = section(a)
        q, w, _ = section(a+tau/96)
        for s in SIDES:
            m.rod(p+v*.51*s, q+w*.51*s, .09, "Orange")
        m.rod(p-Z*.46, q-Z*.46, .16, "Red")
        m.rod(p-v*.59, p+v*.59, .059, "Red", 6)
        m.rod(p-Z*.46, p, .052, "Red", 6)
        if i % 4 == 0 and i!=24:
            foot = Vector((p.x, p.y, .04))
            m.rod(foot, p-Z*.39, .172, "Teal")
            m.rod(foot, foot+Z*.52, .42, "Granite")
            if p.z > 5:
                m.rod(foot-v.xy.to_3d()*2.12, p-Z*1.23, .127, "Teal")
    for i in range(5):
        p, side, t = section(.42+i*.119)
        m.frame = Matrix.Translation(p+Z*.16) @ Matrix(
            (t, side.normalized(), t.cross(side).normalized())).transposed().to_4x4()
        color = ("Lemon", "Coral")[i % 2]
        m.box((0, 0, .12), (1.42, 1.22, .22), "Iron")
        m.ball((0, 0, .35), (.86, .69, .39), color)
        m.box((-.44, 0, .79), (.247, 1.01, .87), "Navy")
        m.rod((.25, -.55, .77), (.25, .55, .77), .043, "Steel")
        for s in SIDES:
            m.ball((.46, s*.47, .45), .12, "White", 7, 4)
    m.local()
    for s in SIDES:
        m.beam((18.9,0,5.36),(18.9,s*6.9,3.65),5.36,.205,"Weave")
        for y in (-6,-3,0,3,6):
            m.rod((18.9+s*2.29,y,0),(18.9+s*2.29,y,5.34-abs(y)*.25),.137,"Timber")
        m.rod((18.9+s*2.29,-6,.97),(18.9+s*2.29,6,.97),.072,"Timber")
    m.finish("A08_Jungle_Mouse_Coaster",site((365.9,265.5)),radians(-88))


def bumper_car(m, color):
    m.lathe((0, 0, 0), [(.08, .85), (.17, 1.03), (.38, 1.03), (.45, .94)],
            "Ebony", 12, .7)
    m.lathe((0, 0, 0), [(.42, .91), (.61, .88), (.73, .72)], color, 12, .69)
    m.box((-.45, 0, .83), (.22, .75, .66), "Navy")
    m.rod((.29, 0, .68), (.12, 0, .99), .04, "Steel")
    m.ring((.12, 0, .99), .175, .03, "Ebony", 10)
    for s in SIDES:
        m.ball((.79, .227*s, .584), (.078, .109, .069), "Bulb", 6, 4)


def bumper_hall(group, mats):
    m = Mesh(group, mats)
    m.box((0, 0, .12), (27, 17, .24), "Iron")
    for s in SIDES:
        m.box((0, s*8.29, .49), (26.94, .37, .52), "Red")
        m.box((s*13.31, 0, .49), (.37, 16.52, .52), "Lemon")
        m.beam((0, 0, 7.15), (0, s*9.29, 5.26), 35.7, .24, "RoofZinc")
        m.box((0, s*9.28, 5.14), (28.49, .254, .47), "Ivory")
        m.box((0, s*9.43, 5.13), (28.48, .06, .114), "LED")
        for i in range(-3, 4):
            x = i*4.32
            m.box((x, s*8.25, 2.86), (.21, .21, 5.72), "Steel")
            m.rod((x, s*8.25, 5.09), (x, 0, 5.09), .089, "Steel")
            m.rod((x, s*8.25, 5.39), (x, 0, 7.04), .101, "Iron")
            for j in range(4):
                m.rod((x, s*(j+1)*2, 5.09), (x, s*j*2, 7-.4*j), .051, "Steel", 6)
    for i in range(14):
        m.local(((i % 5-2)*4.19+sin(i), (i//5-1)*4.72+cos(i*3), .25), i*2.36)
        bumper_car(m, PASTELS[i % 5])
        m.rod((-.71, 0, .54), (-.78, 0, 4.76), .018, "Steel", 5)
    m.local()
    for s in SIDES:
        for i in range(-46,47):
            m.beam((i*.382,0,7.281),(i*.382,s*9.29,5.391),.046,.072,"Steel")
        for y in (-8.24,0,8.24):
            m.box((s*17.42,y,2.62),(.285,.285,5.24),"Steel")
        m.box((s*15.46,0,.085),(4.07,17,.17),"Paving")
    m.finish("A03_Bumper_Car_Arena",site((356,354.5)),radians(88))


def spinner(group, mats, shark):
    pos = site((418,432) if shark else "A13")
    m = Mesh(group, mats)
    m.rod((0, 0, 0), (0, 0, .3), 8.8, "Pool" if shark else "Granite", 48)
    m.ring((0, 0, .31), 8.82, .18, "Sky" if shark else "Coral")
    m.finish("A05_Lagoon" if shark else "A13_Apron", pos)
    m = Mesh(group, mats)
    if shark:
        m.lathe((0, 0, 0), [(.29, 3.56), (.59, 3.44), (1.4, 1.54), (2.14, 1.18)], "Yellow")
        m.ball((0, 0, 3.31), (1.55, 1.55, 2.18), "Sky", 16, 9)
        m.ball((0, -1., 2.99), (1.28, .71, 1.27), "White")
        m.ball((0, -1.48, 3.22), (1.03, .32, .59), "Garnet")
        for j in range(-3, 4):
            m.rod((.234*j, -1.711, 3.64-.03*j*j), (.234*j, -1.78, 3.37-.03*j*j),
                  .131, "Ivory", 5, .008)
        for s in SIDES:
            m.rod((1.27*s, 0, 3.38), (2.45*s, .43, 2.73), .5, "Sky", 7, .037)
            m.ball((.79*s, -1.02, 4.27), .275, "White")
            m.ball((.79*s, -1.23, 4.27), .127, "Ebony")
        m.rod((0, .48, 5.1), (0, 1.17, 6.41), .55, "Sky", 7, .015)
    else:
        m.lathe((0, 0, 0), [(.26, 1.6), (1., .96), (1.72, 1.21), (5.82, .97)], "Ivory")
        m.lathe((0, 0, 0), [(5.77, 1.04), (6.53, .81), (7.67, .045)], "Red")
        for a in angles(4):
            m.ball(polar(.98, a, 4.68), .43, "Glass")
            m.rod(polar(1.66, a, .3), polar(1., a, 2.81), .51, "Red", 8, .12)
    for i, a in enumerate(angles(8)):
        h = .94 if shark else 2.2+1.22*cos(a*3)
        col = PASTELS[i % 5]
        p = polar(6.45, a, h)
        for j in (0, .38):
            m.rod(polar(.93, a, 1.87+j), p+Z*j, .119, "Gold" if shark else "Steel")
        m.local(p, a+pi/2)
        m.ball((0, 0, .33), (1.57, .748, .64), col)
        m.ball((.14, 0, .72), (.72, .54, .49), "Glass")
        if shark:
            m.ring((0, 0, .13), .96, .158, "Yellow", 16)
            m.rod((.94, 0, .68), (1.69, 0, .97), .11, "Teal")
        else:
            m.box((0, 0, .32), (.74, 3.46, .14), col)
            m.box((-1.04, 0, .54), (.47, .178, 1.08), "Red")
            m.rod((1.56, 0, -.42), (1.56, 0, 1.1), .062, "Iron")
        m.local()
    m.finish("A05_SharkIsland_Rotor" if shark else "A13_Airplanes_Rotor", pos, axis="Z")


def train(group, mats, number):
    # The pet park's four mini rail cars occupy the centre of P17. Park
    # the sightseeing engine alongside them on the parallel boarding lane.
    pos, yaw = ((site((737, 545)), radians(58)) if number == 1
                else (site("P17")+polar(2.86, .69-pi/2), .69))
    m = Mesh(group, mats)
    for i, x in enumerate((4.22, 0., -4.22)):
        m.local((x, 0, 0))
        coat = ("Garnet", "Emerald", "Cobalt")[i]
        m.box((0, 0, .56), (3.98, 1.76, .33), coat)
        m.box((0, 0, .73), (3.89, 1.82, .064), "Gold")
        if i:
            m.rod((1.89, 0, .51), (2.29, 0, .51), .085, "Iron")
        for s in SIDES:
            for j in SIDES:
                p = Vector((j*1.18, s*.81, .389))
                m.rod(p-Y*.12*s, p+Y*.12*s, .389, "Ebony", 16)
                m.rod(p+Y*.12*s, p+Y*.164*s, .292, "Red", 16)
                m.rod(p+Y*.164*s, p+Y*.21*s, .127, "Gold", 12)
                m.ring(p+Y*.172*s, .298, .026, "Gold", 16, True)
            m.rod((-1.19, s*1.03, .39), (1.19, s*1.03, .39), .044, "Steel")
        if i == 0:
            m.rod((-.46, 0, 1.34), (1.79, 0, 1.34), .587, "Garnet", 20)
            for k in (-.33, .48, 1.34, 1.77):
                m.rod((k, 0, 1.34), (k+.079, 0, 1.34), .613, "Gold", 20)
            m.rod((1.87, 0, 1.34), (1.966, 0, 1.34), .517, "Iron", 20)
            m.rod((1.97, 0, 1.34), (2.01, 0, 1.34), .236, "Bulb", 16)
            m.lathe((1.25, 0, 1.82), [(0, .217), (.47, .171), (.72, .332), (.82, .332)], "Iron", 16)
            m.ball((.16, 0, 1.936), (.197, .197, .241), "Gold")
            m.box((-1.2, 0, 1.17), (1.59, 1.64, .84), "Garnet")
            m.box((-1.2, 0, 1.99), (1.51, 1.58, .86), "Glass")
            for j in range(-5, 6):
                m.rod((1.84, j*.153, .726), (2.29, j*.174, .16), .047, "Red", 6)
        else:
            for j in (-1.38, -.45, .45, 1.38):
                m.box((j, 0, 1.03), (.44, 1.51, .145), "Timber")
                m.box((j-.197, 0, 1.22), (.109, 1.51, .487), "Saddle")
            for s in SIDES:
                m.rod((-1.85, s*.82, 1.29), (1.85, s*.82, 1.29), .045, "Gold")
                m.box((0, s*.92, .51), (2.02, .29, .082), "Steel")
        left, right = -1.89, 1.89 if i else -.446
        for u in (left, right):
            for s in SIDES:
                m.rod((u, .79*s, .72), (u, .79*s, 2.41), .059, "Gold")
        for j in range(6):
            a, b = j*pi/6, (j+1)*pi/6
            m.beam(((left+right)/2, cos(a), 2.43+.284*sin(a)),
                   ((left+right)/2, cos(b), 2.43+.284*sin(b)),
                   right-left+.39, .091, coat if j % 2 else "Ivory")
    m.finish(f"Sightseeing_Train_{number:02d}", pos, yaw)


def family_rides(group, mats):
    """Compact attractions around the northern loop, keyed to the map legend."""
    for code, r, col, name in (("A07", 6., "Cobalt", "Thunder"),
                               ("A19", 7., "Garnet", "Disco")):
        m = Mesh(group, mats)
        m.rod((0, 0, 0), (0, 0, 1.49), 1.25, "Iron")
        m.local((0, 0, 1.43), tilt=.127)
        m.lathe((0, 0, 0), [(-.41, r-.74), (-.162, r), (.052, r)], col, 36)
        m.ring((0, 0, .38), r-.7, .334, "Ivory")
        m.ring((0, 0, .89), r-.41, .287, col)
        for a in angles(18):
            m.rod(polar(.27, a, .057), polar(r-.95, a, .057), .039, "LED", 6)
            m.rod(polar(r-.32, a, 0), polar(r-.32, a, 1.18), .063, "Gold")
        m.finish(code+"_"+name+"_Disc", site(code))

    for code, radius, name in (("A09", 6.28, "Mountain_Rafting"),
                               ("A14", 8.56, "Childrens_Boats")):
        m = Mesh(group, mats)
        m.rod((0, 0, 0), (0, 0, .34), radius, "Pool", 40)
        m.ring((0, 0, .34), radius, .21, "Stone")
        if code == "A09":
            for i, a in enumerate(angles(7)):
                p = polar(1.31, a, .24)
                m.rod(p, p+Z*(3.1+1.88*cos(i)), 1.74, "Stone", 7, .44)
                m.ball(p+Z*(3.1+1.88*cos(i)), (.82, .81, .54), "Jade", 7, 4)
        for i, a in enumerate(angles(6)):
            m.local(polar(radius-1.78, a, .33), a+pi/2)
            m.lathe((0, 0, 0), [(-.05, .76), (.28, 1.28), (.45, 1.34)], PASTELS[i % 5], 12, .52)
            m.box((0, 0, .49), (.71, .89, .11), "Ivory")
            if code == "A14":
                m.rod((.79, 0, .426), (1.03, 0, 1.23), .218, "Lemon")
                m.ball((1.13, 0, 1.26), .34, "Lemon")
                m.ball((1.45, 0, 1.2), (.21, .213, .09), "Orange", 7, 4)
        m.finish(code+"_"+name, site(code))
    m = Mesh(group, mats)
    for i, a in enumerate(angles(6)):
        m.local(polar(4.61, a, 0))
        m.lathe((0, 0, 0), [(0, .67), (.88, .43), (2.14, .71)], "Ivory", 12)
        m.lathe((0, 0, 0), [(2.04, 1.93), (2.57, 1.73), (3.18, .73), (3.28, .13)],
                PASTELS[i % 5], 16)
        for b in angles(6):
            m.ball(polar(1.42, b, 2.737), (.21, .21, .125), "White", 6, 4)
    m.finish("A11_Dream_Mushrooms", site("A11"))

    m = Mesh(group, mats)
    for a in angles(8):
        m.local(polar(4.45, a, 1.04), a+pi/2)
        horse(m, "Ivory" if a < pi else "Saddle", "Gold")
        m.rod((0, 0, -1.04), (0, 0, 0), .077, "Steel")
    m.local()
    for r in (3.31, 5.66):
        m.ring((0, 0, .215), r, .058, "Timber")
        for a in angles(16):
            m.rod(polar(r, a, 0), polar(r, a, .64), .067, "Timber")
    m.finish("A10_Pony_Ring", site("A10"))

    for code, r, h, name in (("A12", 8.23, 4.76, "Sky_Cycle"),
                             ("A18", 4.32, 3.96, "Mini_Shuttle")):
        m = Mesh(group, mats)
        for width in (-.29, .29):
            m.ring((0, 0, h), r+width, .087, "Red", 48)
        for i, a in enumerate(angles(12)):
            p = polar(r, a, h)
            if code != "A18" or p.y < -.66:
                m.rod(p-Z*h, p, .125, "Steel")
            elif i in (1, 5):
                # Span the footpath without placing a pier on either edge.
                m.rod((p.x, 5.69, 0), (p.x, 5.69, h-.18), .137, "Steel")
                m.beam((p.x, -2.16, h-.18), (p.x, 5.69, h-.18), .22, .301, "Gold")
            m.rod(polar(r-.41, a, h), polar(r+.41, a, h), .089, "Gold")
            if i % 3 == 0:
                m.local(p, a+pi/2)
                bumper_car(m, PASTELS[i % 5])
                m.local()
        m.finish(code+"_"+name, site(code), radians(-59.44))

    m = Mesh(group, mats)
    m.rod((0, 0, .02), (0, 0, .25), 6.79, "Granite", 36)
    m.rod((0, 0, .22), (0, 0, 3.34), .62, "Orange")
    for i, a in enumerate(angles(8)):
        m.rod(polar(.52, a, .71), polar(4.78, a, .71), .123, "Teal")
        m.local(polar(4.76, a, .27), a+pi)
        bumper_car(m, PASTELS[i % 5])
        m.local()
        m.ball(polar(.84, a, 3.28+.36*sin(3*a)), .49, PASTELS[i % 5])
    m.finish("A16_Ball_Cars", site("A16"))

    m = Mesh(group,mats)
    m.box((0,0,1.88),(6.07,5.11,3.76),"Honey")
    m.box((0,-2.57,1.48),(2.29,.199,2.96),"Ebony")
    for s in SIDES:
        for j in SIDES:
            p = Vector((s*2.64,j*2.25,0))
            m.rod(p,p+Z*5.18,.75,"Honey",8)
            m.rod(p+Z*5.13,p+Z*7.38,.96,"Red",8,.032)
            for a in angles(8):
                m.box(p+polar(.7,a,4.28),(.124,.253,.67),"Glass",a)
    m.finish("A17_Play_Fort",site("A17"),radians(-59.44))


def brick_apron(group,mats,pos,radius,label):
    m = Mesh(group,mats)
    for j,(r,mat) in enumerate(((1.,"Granite"),(.945,"Terracotta"),(.771,"Granite"),(.72,"Terracotta"))):
        m.rod((0,0,-.091),(0,0,.078+.007*j),radius*r,mat,80)
    for a in angles(32):
        m.beam(polar(radius*.72,a,.108),polar(radius*.948,a,.108),.081,.018,"Ivory")
    m.finish(label+"_Concentric_Brick_Piazza",pos)


def ghost_hall(group,mats):
    # Roof faces 828/830. Recess the lower east facade below the eave,
    # leaving a wider pavement at the AMUSE_WEST_PATH junction.
    m = Mesh(group,mats)
    m.box((0,.326,2.71),(41.4,14.42,5.42),"Brick")
    for s in SIDES:
        m.beam((0,0,7.87),(0,s*7.81,5.37),43.1,.221,"RoofZinc")
        for j in range(-56,57):
            x = .38*j
            m.beam((x,0,8.),(x,s*7.81,5.5),.057,.078,"Steel")
        m.box((0,s*7.81,5.27),(43.1,.257,.324),"Iron")
        m.loft([[(s*x,y,z) for y,z in ((-7.72,5.34),(7.72,5.34),(0,7.78))]
                for x in (20.61,20.82)],"Tile")
    for i in range(-5,6):
        x = i*3.96
        m.box((x,-7.03,2.71),(.341,.35,5.42),"Iron")
        if i%2==0:
            m.box((x+1.98,-6.98,2.16),(2.72,.22,4.32),"Ebony")
            m.box((x+1.98,-7.12,3.48),(2.33,.084,.274),"Garnet")
    pos,yaw = site((352.5,435)),radians(88)
    m.finish("A02_Ghost_Hall",pos,yaw,.012)
    inscription(group,mats["Ivory"],"A02_Sign","鬼城",pos,yaw,(1.98,-7.21,4.83),1.69)


def peninsula(group,mats):
    # Piled timber infill at the inlet, between the little carousel,
    # the pumpkin door and the covered queue on the north shore.
    m = Mesh(group,mats)
    m.rod((0,0,-.24),(0,0,.061),4.92,"Timber",40)
    for a in angles(14):
        m.rod(polar(4.46,a,-2.87),polar(4.46,a,.035),.164,"Timber",9)
    for a,b in (((0,0),(5.4,-10.8)),((0,0),(-6.3,11.7)),((0,0),(8.4,2.02))):
        m.beam((*a,-.07),(*b,-.07),2.54,.244,"Timber")
        for i in range(1,5):
            p=Vector((b[0]*i/5,b[1]*i/5,0))
            m.rod(p-Z*2.77,p,.177,"Timber")
    m.finish("Pumpkin_Cove_Landing",site((528,426)))
    m = Mesh(group,mats)
    for i,a in enumerate(angles(12)):
        m.ball(polar(1.66,a,2.235),(1.39,1.39,2.245),"Leaf" if i%2 else "Jade",13,10)
        m.ball(polar(1.11,a,4.109),(1.42,1.42,.343),"Spruce")
    m.rod((0,0,4.22),(.411,0,5.39),.35,"Timber",12,.174)
    m.box((0,-2.93,1.32),(1.61,.352,2.64),"Timber")
    m.ball((0,-3.138,1.99),(.518,.087,.506),"Glass")
    for s in SIDES:
        m.rod((s*1.94,-1.87,1.94),(s*2.22,-2.18,1.94),.611,"Ivory",20)
        m.rod((s*1.94,-1.87,1.94),(s*2.26,-2.22,1.94),.496,"Glass",20)
    m.finish("Pumpkin_Playhouse",site((528,426)))
    m = Mesh(group,mats)
    # Tensioned, scalloped hem. Each membrane panel has a top and soffit.
    def edge(i,side):
        t = (i-16)/16
        return Vector((11.6*t, 3.8*side*(1-.52*t*t)+3.6*t*t,
                       4.82+1.24*t*t-.92*abs(sin(i*pi/8))+.49*side))
    for i in range(33):
        for side in SIDES:
            p = edge(i,side)
            if i%8==0:
                m.rod((p.x,p.y,-.09),p,.093,"Iron")
                m.rod((p.x,p.y,-2.86),(p.x,p.y,.071),.172,"Timber",10)
            if i:
                m.rod(edge(i-1,side),p,.072,"Ivory")
        if i:
            pts = [edge(i-1,-1),edge(i,-1),edge(i,1),edge(i-1,1)]
            m.loft([[p-Z*.044 for p in pts],pts],"Turquoise",True)
    for i in range(32):
        pts = [Vector((q.x,q.y,.061)) for q in
               (edge(i,-1),edge(i+1,-1),edge(i+1,1),edge(i,1))]
        m.loft([[q-Z*.231 for q in pts],pts],"Timber")
    m.finish("Teal_Tensile_Wave",site((502,401)),radians(-12))
    m = Mesh(group,mats)
    m.rod((0,0,0),(0,0,7.19),.208,"Timber",12)
    for i,a in enumerate(angles(12)):
        b = a+pi/6
        rim = polar(11 if i%2==0 else 5.98,a,4.23 if i%2==0 else 4.92)
        nxt = polar(5.98 if i%2==0 else 11,b,4.92 if i%2==0 else 4.23)
        if not i%2:
            m.rod(polar(8,a),polar(8,a,5.04),.119,"Timber")
        m.rod(rim,Z*7.18,.065,"Iron")
        pts = [rim,nxt,Z*7.23]
        m.loft([[p-Z*.081 for p in pts],pts],"Jade" if i%2 else "Emerald")
    m.finish("Six_Point_Tensile_Garden",site((613,351)))


def stockyard(group,mats):
    """Paired roofs from seq 1307–1313. Feed side faces the island path."""
    m = Mesh(group,mats)
    for x,y,w,d,h in ((-5.17,-.74,13.14,4.81,3.06),(6.18,.31,9.55,7.98,3.92)):
        for s in SIDES:
            e = y+s*d/2
            m.beam((x,y,h+1.561),(x,e,h),w,.187,"Terracotta")
            for i in range(41):
                u = x+(i/40-.5)*(w-.089)
                m.beam((u,y,h+1.669),(u,e,h+.108),.045,.066,"Timber")
            m.rod((x-w/2,e,h-.11),(x+w/2,e,h-.11),.127,"Timber")
        m.rod((x-w/2,y,h+1.66),(x+w/2,y,h+1.66),.119,"Saddle")
        for j in range(4):
            u = x+(j/3-.5)*(w-.96)
            m.rod((u,y-d/2+.36,h-.28),(u,y+d/2-.36,h-.28),.121,"Timber")
            for s in SIDES:
                v = y+s*(d/2-.38)
                m.rod((u,v,0),(u,v,h+.05),.146,"Timber",10)
                m.rod((u,v,h-.98),(u,v-s*.79,h-.25),.088,"Timber")
        for i in range(int(h/.184)):
            z = .111+.184*i
            m.rod((x-w/2+.4,y+d/2-.38,z),(x+w/2-.4,y+d/2-.38,z),.106,"Timber")
            if x>0:
                for s in SIDES:
                    u = x+s*(w/2-.46)
                    m.rod((u,y-d/2+.3,z),(u,y+d/2-.3,z),.107,"Timber")
    for j in range(12):
        x = -11.42+j*1.92
        m.rod((x,-5.44,0),(x,-5.44,1.35),.111,"Timber")
        if j not in (6,11):
            for h in (.48,1.14):
                m.rod((x,-5.44,h),(x+1.92,-5.44,h),.083,"Timber")
    m.box((-4,-4.6,.297),(6.91,.492,.132),"Timber")
    for s in SIDES:
        m.beam((-4,-4.6+s*.241,.28),(-4,-4.6+s*.447,.78),6.89,.098,"Timber")
        m.box((-4+s*3.29,-4.6,.43),(.146,.847,.86),"Timber")
    for i in range(27):
        m.ball((-7.15+i*.24,-4.6,.683),(.257,.34,.163+.08*cos(i)),"Wheat",8,4)
    for j in range(3):
        for i in range(4-j):
            x,z = 4.5+(i+.5*j)*1.22,.63+j*1.059
            m.rod((x,-1.08,z),(x,-2.54,z),.609,"Weave",18)
            for y in (-1.32,-2.31):
                m.rod((x,y,z),(x,y-.045,z),.619,"Wheat",18)
    m.finish("CowIsland_Log_Barn_And_Feeding_Porch",site((631.,610.)),radians(-48))


def ranch_fence(group, mats):
    """Inset lake ring six by intersecting the adjacent parallel edge lines."""
    geom = json.loads((kit.ROOT / "evidence/map/geometry.json").read_text(encoding="utf-8"))
    shore = geom["layers"]["lake"]["features"][0]["rings"][6]
    pos = site("F03")
    pts = [site(p)-pos for p in shore]
    if (pts[0]-pts[-1]).length < .001:
        pts.pop()
    sense = 1 if sum(p.cross(pts[(i+1) % len(pts)]).z for i, p in enumerate(pts)) > 0 else -1
    normals = [sense*Z.cross((p-pts[i-1]).normalized()) for i, p in enumerate(pts)]
    curve = []
    for i, p in enumerate(pts):
        a, b = normals[i], normals[(i+1) % len(pts)]
        curve.append(p+(a+b)*(1.1/(1+a.dot(b))))
    curve.append(curve[0])
    distances = [0.]
    for a, b in zip(curve, curve[1:]):
        distances.append(distances[-1]+(b-a).length)
    perimeter = distances[-1]

    def point(d):
        d %= perimeter
        for j, end in enumerate(distances[1:]):
            if d <= end:
                return curve[j].lerp(curve[j+1], (d-distances[j])/(end-distances[j]))

    # Both mapped bridge endpoints are inside the lawn. Intersect the actual
    # deck edges with the inset curve, so even oblique approaches stay open.
    gates = []
    for spec in kit.CONTRACT["bridges"]:
        if spec["id"] not in ("BR_01_WHITE_ARCH", "BR_03_COW_NORTH_DECK"):
            continue
        start = site((spec["u1"], spec["v1"]))-pos
        direction = (site((spec["u2"], spec["v2"]))-pos-start).normalized()
        side = Z.cross(direction)
        jambs = []
        for s in SIDES:
            edge = start+side*s*(max(4.8, spec["width_m"])/2+.091)
            hits = []
            for j, (a, b) in enumerate(zip(curve, curve[1:])):
                da, db = (a-edge).dot(side), (b-edge).dot(side)
                if da*db <= 0 and abs(da-db) > 1e-7:
                    t = da/(da-db)
                    along = (a.lerp(b, t)-edge).dot(direction)
                    if along >= 0:
                        hits.append((along, distances[j]+t*(b-a).length))
            jambs.append(min(hits)[1])
        lo, hi = sorted(jambs)
        if hi-lo > perimeter*.5:
            lo, hi = hi-perimeter, lo
        gates.append((lo, hi))
    gates.sort()
    m = Mesh(group, mats)
    posts = 0
    for i, (_, start) in enumerate(gates):
        stop = gates[(i+1) % len(gates)][0] + (perimeter if i == len(gates)-1 else 0)
        count = round((stop-start)/2.4)
        for j in range(count+1):
            d = start+j*(stop-start)/count
            p = point(d)
            tangent = point(d+.12)-point(d-.12)
            yaw = atan2(tangent.y, tangent.x)
            m.box(p+Z*.59, (.12, .12, 1.18), "White", yaw)
            m.box(p+Z*1.196, (.146, .146, .042), "Enamel", yaw)
            if j:
                for h in (.268, .624, .988):
                    m.beam(last+Z*h, p+Z*h, .059, .122, "White")
            last = p
            posts += 1
    obj = m.finish("CowIsland_ThreeRail_RanchFence", pos, bevel=.007)
    obj["post_count"] = posts
    obj["gate_arcs_m"] = [b-a for a, b in gates]
    return posts


def windmill(group, mats):
    pos, yaw = site((577.5, 613.8)), radians(31)
    shaft = Vector((0, -1.367, 9.5))
    m = Mesh(group, mats)

    def leg(x, y, h):
        # Splay the feet toward the lawn and keep the shaft over F03. The
        # north deck walkway runs just east of the tower at ground level.
        return Vector((x*(1.24-.094*h)-1.07*(1-h/9.21), y*(1.47-.115*h), h))

    for i in SIDES:
        for j in SIDES:
            foot = leg(i, j, 0)
            m.box(foot+Z*.1, (.33, .33, .2), "Granite")
            m.beam(foot, leg(i, j, 9.21), .154, .154, "Enamel")
    for i in SIDES:
        for across in (False, True):
            def at(j, h):
                return leg(i, j, h) if across else leg(j, i, h)
            steps = (0, 3.46, 6.26, 8.12, 9.02)
            for low, high in zip(steps, steps[1:]):
                m.beam(at(-1, high), at(1, high), .087, .106, "Enamel")
                if low:
                    for s in SIDES:
                        m.rod(at(s, low), at(-s, high), .038, "White", 6)
    m.box((0, 0, 9.09), (1.21, 1.38, .176), "Steel")
    m.box((0, 0, 9.49), (.89, 1.23, .714), "Enamel")
    m.rod((0, .74, 9.5), shaft, .178, "Steel", 16)
    m.rod((0, .52, 9.5), (0, 2.56, 9.5), .071, "Enamel")
    m.box((0, 2.32, 9.5), (.088, .97, 1.01), "Red")
    m.finish("CowIsland_Windmill_Tower", pos, yaw, .009)
    m = Mesh(group, mats)
    for i, a in enumerate(angles(8, radians(16))):
        m.local(tilt=a)
        col = SAILS[i]
        for s in SIDES:
            m.beam((s*.06, 0, .13), (s*.234, 0, 3.57), .057, .057, col)
        for h in (.68, 1.14, 1.58, 2.07):
            w = .066+.051*h
            m.beam((-w, 0, h), (w, 0, h), .052, .044, col)
        m.beam((-.098, 0, .68), (.148, 0, 1.58), .049, .046, col)
        # Pitched timber sail with a tapered heel and visible brass fixings.
        m.loft([[(-w, -.13, h), (w, .02, h), (w, .095, h), (-w, -.055, h)]
                for h, w in ((1.96, .19), (3.58, .315))], col)
        for h in (2.15, 3.43):
            m.rod((0, -.1, h), (0, .07, h), .032, "Gold", 6)
    m.local()
    m.rod((0, -.23, 0), (0, .21, 0), .34, "Enamel", 20)
    m.ball((0, -.226, 0), (.23, .126, .23), "Gold", 12)
    hub = pos + Matrix.Rotation(yaw, 3, 'Z') @ shaft
    m.finish("CowIsland_Windmill_Blades", hub, yaw, axis="Y")


def inscription(group, mat, name, body, pos, yaw, offset, width):
    """Bake CJK outlines before export, so the viewer needs no installed font."""
    font_path = next((str(p) for p in (
        Path("/usr/share/fonts/adobe-source-han-sans/SourceHanSansCN-Bold.otf"),
        Path("/usr/share/fonts/noto-cjk/NotoSansCJK-Bold.ttc"),
        Path("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"),
        Path("C:/Windows/Fonts/msyhbd.ttc"),
    ) if p.is_file()), None)
    if not font_path:
        raise FileNotFoundError("A CJK font is required for "+body)
    curve = bpy.data.curves.new(name, 'FONT')
    curve.font = bpy.data.fonts.load(font_path, check_existing=True)
    curve.body, curve.align_x, curve.align_y = body, 'CENTER', 'CENTER'
    curve.resolution_u = 4
    curve.extrude, curve.bevel_depth, curve.bevel_resolution = .042, .006, 1
    source = bpy.data.objects.new(name+"_type", curve)
    group.objects.link(source)
    try:
        graph = bpy.context.evaluated_depsgraph_get()
        mesh = bpy.data.meshes.new_from_object(source.evaluated_get(graph))
    finally:
        bpy.data.objects.remove(source, do_unlink=True)
        bpy.data.curves.remove(curve)
    xs = [v.co.x for v in mesh.vertices]
    mesh.transform(Matrix.Scale(width/(max(xs)-min(xs)), 4))
    obj = bpy.data.objects.new(name, mesh)
    obj.location = pos+Matrix.Rotation(yaw, 3, 'Z') @ Vector(offset)
    obj.rotation_euler = (pi/2, 0, yaw)
    obj["inscription"] = body
    kit.finalize_object(obj, group, mat)


def planting(m, x, y, h):
    m.lathe((x, y, 0), [(0, .29), (.44, .383), (.455, .417), (.528, .417)], "Brick", 12)
    m.rod((x, y, .52), (x, y, .534), .39, "Umber", 12)
    m.rod((x, y, .54), (x, y, h), .079, "Timber", 9, .056)
    for i, a in enumerate(angles(16)):
        m.local((x, y, h), a)
        reach = .64+.263*cos(i*5)
        leaf = ("Jade", "Leaf", "Spruce")[i % 3]
        sections = []
        for j in range(9):
            t = j/8
            z = .405*sin(2.67*t)+(.32*sin(i*7)-.142)*t
            u = reach*t
            w = .009+(.128 if j%2 else .091)*sin(t*pi)
            sections.append([(u, -w, z), (u, 0, z-.017), (u, w, z), (u, 0, z+.009)])
        m.loft(sections, leaf, True)
    m.local()


def installations(group, mats):
    m = Mesh(group, mats)
    pos, yaw = site((554., 630.)), radians(53)
    for j in range(21):
        h = 2.47 + .084*cos(j*2.5)
        m.box(((j-10)*.224, 0, h/2), (.129, .103, h), "Yellow" if j % 3 else "Honey")
    for z in (.39, 1.69, 2.11):
        m.box((0, .094, z), (4.58, .094, .116), "Honey")
    for s in SIDES:
        m.box((s*2.12, .156, .77), (.141, .14, 1.54), "Yellow")
        m.beam((s*2.12, .156, 1.17), (s*2.12, .783, 0), .087, .096, "Honey")
        # Bench trestles, slatted seat and back.
        m.box((.97*s, -.761, .244), (.112, .46, .49), "White")
        m.box((.97*s, -.51, .692), (.1, .105, .686), "White")
        for j in range(6):
            x, h = s*(1.69+.109*j), 1.872-.084*j+.06*sin(j*1.93)
            for a in angles(5):
                m.ball((x+.081*cos(a), -.108, h+.081*sin(a)), .062,
                       ("Ivory", "Rose", "White")[j % 3], 6, 4)
            m.ball((x, -.164, h), .064, "Gold", 6, 4)
    for j in range(4):
        m.box((0, -.573-.129*j, .514), (2.44, .113, .071), "White")
    for j in range(3):
        m.box((0, -.541, .694+.139*j), (2.44, .063, .118), "Enamel")
    planting(m, 2.91, -.49, 2.42)
    planting(m, -2.78, -.46, 1.08)
    m.finish("CowIsland_Yellow_Picket_PhotoBench", pos, yaw, .008)
    inscription(group, mats["White"], "CowIsland_Hibiscus_Header", "木槿花下",
                pos, yaw, (0, -.128, 1.954), 3.17)
    m = Mesh(group, mats)
    for s in SIDES:
        m.box((1.712*s, 0, 1.26), (.137, .164, 2.52), "Enamel")
        m.box((1.712*s, 0, .093), (.275, .265, .186), "Granite")
        m.beam((1.712*s, 0, 2.23), (1.42*s, 0, 2.53), .08, .081, "White")
        for j in SIDES:
            x = .794*s+.354*j
            m.rod((x, 0, 2.37), (x, 0, 2.53), .043, "Steel")
            m.rod((x, 0, .65), (x, 0, 2.39), .013, "Iron", 6)
            for k in SIDES:
                m.rod((x, 0, .65), (x, k*.132, .47), .014, "Iron", 6)
        m.box((s*.794, 0, .459), (.824, .33, .067), "Timber")
    m.box((0, 0, 2.532), (3.6, .19, .158), "White")
    m.finish("CowIsland_Twin_Swings", site((566, 620)), radians(39), .009)


def fallback_ox(group, mats, pos, yaw, plow):
    m = Mesh(group, mats)
    coat, patch = ("Bronze", "Bronze") if plow else ("Ivory", "Ebony")
    if plow:
        m.local((.69, 0, 0))
    m.ball((-.099, 0, .954), (.919, .383, .482), coat, 16, 9)
    m.rod((.41, 0, .97), (.873, -.053, 1.18), .352, coat, 12, .225)
    m.ball((.962, -.104, 1.13), (.277, .249, .339), patch, 14)
    m.ball((1.151, -.119, .944), (.197, .197, .137), "Bronze" if plow else "Blush")
    for i in SIDES:
        for j in SIDES:
            hip = (.629*i-.086, .196*j, .841)
            knee = (.692*i+.075*j, .21*j, .423)
            toe = (.657*i+.078*j, .22*j, .098)
            m.rod(hip, knee, .144, coat, 9, .093)
            m.rod(knee, toe, .094, coat, 9, .064)
            m.rod(toe, Vector(toe)-Z*.098, .078, patch, 8, .106)
        m.ball((1.074, -.104+.217*i, 1.193), .052, "Ebony")
        m.ball((.849, -.104+.294*i, 1.283), (.099, .159, .063), patch)
        m.rod((.881, -.104+.142*i, 1.334), (.892, -.104+.351*i, 1.417), .074, "Gold", 8, .046)
        m.rod((.892, -.104+.351*i, 1.417), (.972, -.104+.445*i, 1.576), .047, "Gold", 8, .008)
        if not plow:
            m.ball((-.47, .227*i, 1.096), (.37, .146, .306), patch)
            m.ball((.188, .314*i, .938), (.233, .091, .198), patch)
        else:
            m.rod((.53, .61*i, 1.22), (-2.28, .156*i, .24), .046, coat)
            m.rod((-2.28, .156*i, .24), (-2.84, .288*i, 1.19), .054, coat)
    m.rod((-.926, 0, 1.19), (-1.017, .159, .477), .043, coat)
    m.ball((-1.017, .159, .456), (.063, .067, .118), patch)
    if plow:
        m.rod((.53, -.64, 1.22), (.53, .64, 1.22), .076, coat)
        m.beam((-2.18, 0, .36), (-2.55, 0, .06), .39, .075, coat)
    m.finish("FarmingForest_Bronze_OxPlow" if plow else "CowIsland_DairyCow", pos, yaw)


def sculpture(group, mats, plow):
    stem, name, uv, angle, height = (
        ("ColabAI_ox_plow", "ColabAI_NorthAvenue_OxPlow", (731, 414.6), -26, 1.95)
        if plow else ("ColabAI_cow_statue", "ColabAI_CowIsland_DairyCow", (569.5, 625), 35, 1.55))
    pos, yaw = site(uv), radians(angle)
    w, d, h = (5.01, 2.82, .49) if plow else (3.18, 1.85, .269)
    m = Mesh(group, mats)
    for lo, hi, edge, mat in ((0, .24, .26, "Paving"), (.24, .72, 0, "Brick"),
                              (.72, .81, .077, "Bronze"), (.81, 1, .18, "Granite")):
        m.box((0, 0, (lo+hi)*h/2), (w+edge, d+edge, h*(hi-lo)), mat)
    m.box((0, -d/2-.014, .48*h), (.74, .036, .39*h), "Bronze")
    m.finish("OxPlow_Stone_Plinth" if plow else "DairyCow_Stone_Plinth", pos, yaw, .015)
    obj = kit.import_ai3d_glb(stem, group, name, location=pos+Z*h,
                              rotation_z=yaw, target_height_m=height)
    if obj is None:
        fallback_ox(group, mats, pos+Z*h, yaw, plow)
        return "procedural"
    # The two survey reconstructions are X-up after Blender's glTF conversion.
    # Match the inspected vertex counts and axis ratios, leaving later upright
    # revisions alone. Re-centre from the actual hoof/base extents after turning.
    mesh = obj.data
    count, ratio = (8994, .520695) if plow else (7000, .819876)
    if len(mesh.vertices) == count and abs(obj.dimensions.x/obj.dimensions.z-ratio) < .0001:
        mesh.transform(Matrix.Rotation(radians(33 if plow else 5), 4, 'Z')
                       @ Matrix.Rotation(-pi/2, 4, 'Y'))
        low = Vector(min(v.co[i] for v in mesh.vertices) for i in range(3))
        high = Vector(max(v.co[i] for v in mesh.vertices) for i in range(3))
        foot = (low+high)/2
        foot.z = low.z
        mesh.transform(Matrix.Scale(height/(high.z-low.z), 4) @ Matrix.Translation(-foot))
        mesh.update()
    if not mesh.uv_layers:
        kit.apply_box_uv(mesh, 1.)
    return stem


def hipped_roof(m, center, length, span, rise, civic=False):
    """Four pitched tile planes with mitred hips, ridge and fascia."""
    c = Vector(center)
    x, y = length*.5, span*.5
    k = max(.38, x-.82*y)
    a, b, d, e = [c+Vector((i, j, 0)) for i, j in ((-x, -y), (x, -y), (x, y), (-x, y))]
    l, r = c-X*k+Z*rise, c+X*k+Z*rise
    thickness = .275 if civic else .13
    for pts in ((a, b, r, l), (b, d, r), (d, e, l, r), (e, a, l)):
        m.loft([[p-Z*thickness for p in pts], pts], "Slate")
        m.beam(pts[0]-Z*thickness, pts[1]-Z*thickness,
               .27 if civic else .18, .4 if civic else .18, "Iron" if civic else "Tile")
    for p, q in ((a, l), (b, r), (d, r), (e, l), (l, r)):
        m.rod(p, q, .13 if civic else .101, "Tile", 8)
    if civic:
        for s in SIDES:
            for i in range(-int(x/.91), int(x/.91)+1):
                u = i*.91
                f = min(1., (x-abs(u))/(x-k))
                m.rod(c+Vector((u, s*y, .016)), c+Vector((u, s*y*(1-f), .016+rise*f)),
                      .036, "Tile", 5)
    else:
        for s in SIDES:
            for i in range(-int(x/.234), int(x/.234)+1):
                u = i*.234
                f = min(1., (x-abs(u))/(x-k))
                m.rod(c+Vector((u, s*y, .02)), c+Vector((u, s*y*(1-f), rise*f+.02)),
                      .043, "Tile", 6)


def pavilion(group, mats, label, uv, yaw, length, span, text):
    pos = site(uv)
    m = Mesh(group, mats)
    m.box((0, 0, .154), (length+.48, span+.68, .308), "Granite")
    m.box((0, 0, 2.03), (length, span, 3.58), "Wall")
    m.box((0, 0, .59), (length+.08, span+.08, .69), "Brick")
    count = 5 if length > 10 else 3
    bay = length/count
    for side in SIDES:
        y = side*span/2
        for j in range(count):
            x = (j-count//2)*bay
            door = (j == count//2 and label == "N_INFO")
            h = 2.61 if door else 1.62
            m.box((x, y+side*.06, 2.94-h/2), (bay*.72, .12, h), "Iron")
            m.box((x, y+side*.124, 2.94-h/2), (bay*.65, .043, h-.17), "Glass")
            for n in (-1, 0, 1):
                m.box((x+n*bay*.158, y+side*.159, 2.94-h/2), (.046, .046, h), "Timber")
            m.box((x, y+side*.178, 2.91-h), (bay*.82, .45, .108), "Stone")
        m.box((0, y+side*.149, 3.424), (length*.64, .167, .576), "Timber")
        # Raised white firewalls extend just beyond the tiled eaves.
        for s in SIDES:
            m.box((s*(length/2-.08), side*span*.24, 4.13), (.24, span*.54, .94), "Wall")
            m.box((s*(length/2-.08), side*span*.24, 4.62), (.32, span*.55, .105), "Tile")
    hipped_roof(m, (0, 0, 4.09), length+1.12, span+1.44, 1.45)
    m.finish(label+"_Jiangnan_Pavilion", pos, yaw, .013)
    inscription(group, mats["Ivory"], label+"_Sign", text, pos, yaw,
                (0, -span/2-.263, 3.428), min(length*.54, len(text)*.448))


def north_forecourt(group,mats,pos,yaw):
    # Local +Y runs from the gate to the near carriageway of Yonggang Avenue.
    m = Mesh(group,mats)
    m.box((0,10.35,-.034),(58,6.4,.242),"Granite")
    m.box((0,22.21,-.125),(58,10.12,.42),"Roadway")
    for i in range(11):
        m.box((.64,17.629+i*.912,.095),(5.34,.456,.016),"White")
    for sign in SIDES:
        x = 24.55*sign
        m.beam((x,27.27,-.107),(x,53,.506),8.9,.397,"Roadway")
        for k in range(6):
            y=29.03+4.19*k
            z=.104+(y-27.27)*.0209
            m.box((x,y,z),(.107,2.39,.019),"White")
        for k in SIDES:
            xx = x+k*4.11
            m.beam((xx,27.27,.105),(xx,53,.718),.126,.021,"White")
        for k in range(3):
            m.box((sign*(7.6+k*5.77),24.41,.096),(3.1,.146,.02),"White")
        # Temporary coach lay-by, tinted paving and painted end hatching.
        bx=12.56 if sign>0 else -20.7
        m.box((bx,19.47,.091),(14.6,3.6,.01),"Teal")
        for t in SIDES:
            m.box((bx,19.47+t*1.8,.106),(14.72,.139,.018),"White")
            m.box((bx+t*7.3,19.47,.106),(.139,3.62,.018),"White")
        for k in range(4):
            m.box((sign*(3.77+k*.46),19.46,.105),(.146,3.4,.019),"Yellow",-.116*sign)
    for sign in SIDES:
        for xp,yp in [(sign*(7.4+i*6.56),11.77) for i in range(4) if sign>0 or i>1]:
            base=.09
            m.box((xp,yp,base),(1.95,1.95,.033),"Iron")
            for t in SIDES:
                for j in range(9):
                    m.box((xp+j*.2-.8,yp+t*.6,base+.021),(.086,.636,.039),"Steel")
                m.box((xp+t*.921,yp,base+.031),(.079,1.85,.052),"Stone")
            m.rod((xp,yp,.048),(xp,yp,2.825),.139,"Timber",10,.076)
            for j,a in enumerate(angles(9,xp+yp)):
                limb=Vector((xp,yp,3.44+.73*cos(j*2.65+yp)))+polar(1.05,a)
                m.rod((xp,yp,1.96),limb,.061,"Timber",8,.023)
                rings=[]
                for h in (-1,-.82,-.44,.05,.48,.74,.97):
                    rings.append([limb+polar((1.14+.16*cos(t*3+a))*sqrt(1-.96*h*h),t,h)
                                  for t in angles(12,a)])
                m.loft(rings,"Canopy" if j%3 else "Shoots",True)
    m.finish("North_Plaza_Zebra_Crossing_Dropoff_And_Grates",pos,yaw)
    for i,(x,y) in enumerate(((12.56,19.47),(-20.7,19.47))):
        m = Mesh(group,mats)
        m.local((x,y,.107),pi*i)
        body = "White" if i else "Ivory"
        stripe = "Emerald" if i else "Teal"
        m.box((0,0,1.69),(11.48,2.49,2.63),body)
        m.box((0,0,2.146),(11.55,2.541,1.329),"CoachWindow")
        m.box((0,0,3.018),(11.497,2.51,.285),body)
        m.box((-.61,0,3.235),(3.77,1.65,.174),"Stone")
        for t in SIDES:
            m.box((0,t*1.26,.922),(11.51,.072,.382),stripe)
            m.box((0,t*1.271,1.292),(11.51,.061,.066),"Mint")
            for j in range(9):
                m.box((j*1.28-5.12,t*1.28,2.163),(.073,.038,1.364),"Ebony")
            for xx in (-3.54,3.68):
                m.rod((xx,t*1.021,.506),(xx,t*1.318,.506),.506,"Ebony",20)
                m.rod((xx,t*1.32,.506),(xx,t*1.352,.506),.299,"Steel",18)
            m.box((5.775,t*.934,.653),(.07,.442,.165),"Ivory")
            m.box((-5.773,t*1.047,.833),(.082,.223,.436),"Red")
            m.rod((5.5,t*1.193,2.7),(5.97,t*1.573,2.7),.04,"Iron")
            m.box((5.97,t*1.573,2.487),(.142,.164,.39),"Iron")
        m.box((4.917,-1.304,1.603),(1.025,.059,2.406),"CoachWindow")
        m.box((4.917,-1.342,1.621),(.05,.025,2.37),"Stone")
        m.finish(f"North_Eco_Coach_{i+1}",pos,yaw,.062)

    # Cantilevered shade and an open bay beside the visitor centre.
    point = pos + Matrix.Rotation(yaw,3,"Z") @ Vector((-12.4,-20.5,0))
    m = Mesh(group,mats)
    for i in (-1,0,1):
        for t in SIDES:
            m.box((i*3.68,6.39+t*1.37,1.548),(.191,.191,3.096),"Timber")
            m.box((i*3.68,6.39+t*1.37,.218),(.276,.276,.434),"Granite")
    for t in SIDES:
        m.box((0,6.39+t*1.37,3.012),(8.49,.159,.217),"Timber")
        for dx in (-1,1):
            m.box((t*1.84+dx,5.69,.296),(.173,.599,.439),"Stone")
        for i in range(5):
            m.box((t*1.84,5.44+.119*i,.543),(2.63,.105,.071),"Timber")
    for j in range(27):
        m.box(((j-13)*.305,6.39,3.204),(.189,3.78,.155),"Timber")
    m.box((0,6.39,3.274),(8.52,3.68,.059),"Ivory")
    for t in SIDES:
        m.box((5.99+t*1.532,6.74,1.196),(.138,.149,2.392),"Timber")
    m.box((5.99,6.74,1.731),(3.41,.175,1.221),"Spruce")
    m.box((5.99,6.74,2.392),(3.725,.434,.121),"Timber")
    m.box((5.99,6.841,1.732),(3.13,.031,.019),"Gold")
    m.finish("N_INFO_Shaded_Study_Meeting_Point",point,yaw,.018)
    for j,body in enumerate(("婴儿车/轮椅免费租借","研学集结导视牌")):
        inscription(group,mats["Ivory"],f"N_INFO_Service_{j}",body,point,yaw+pi,
                    (-5.99,-6.847,2.018-j*.564),2.87 if not j else 2.19)


def north_gate(group, mats):
    # The gate canopy, the glass ticket wing and the sports hall use one
    # orthogonal survey grid. The north walking spine is at local X=17.5.
    pos, yaw = site((752, 330)), radians(-21.3)
    m = Mesh(group, mats)
    m.box((0, 0, -.068), (30, 20, .27), "Granite")
    for x in (-12, -6, 6, 12):
        for s in SIDES:
            y = s*6.21
            for dx in (-.26, .26):
                m.box((x+dx, y, 3.26), (.21, .46, 6.52), "Iron")
                m.beam((x+dx, y, 4.2), (x+dx, s*3.86, 7.52), .19, .24, "Iron")
            m.box((x, y, .34), (.98, .82, .68), "Brick")
            m.box((x, y, .714), (1.02, .86, .086), "Steel")
        for s in SIDES:
            m.beam((x, 0, 8.67), (x, s*9, 5.97), .46, .51, "Iron")
    for s in SIDES:
        for j in range(7):
            y = j*1.5
            if s>0 or j:
                m.box((0, s*y, 8.86-.3*y), (29., .155, .213), "Iron")
        for i in range(12):
            x = (i-5.5)*2.4
            m.beam((x, 0, 9.02), (x, s*9, 6.32), 2.38, .072, "Curtain")
        for i in range(81):
            x = (i-40)*.36
            m.beam((x, 0, 9.119), (x, s*9, 6.419), .084, .169, "Iron" if i%10 else "Steel")
        for j in range(4):
            v = j*2.91
            m.box((0,s*v,9.214-.3*v),(28.86,.122,.091),"Steel")
        m.box((0, s*9, 6.18), (29.24, .31, .71), "Iron")
        for x in (-11, -9, -7, 7, 9, 11):
            m.box((x, s*2.15, .59), (.278, 1.83, 1.18), "Steel")
            m.box((x, s*2.15, 1.21), (.298, 1.835, .076), "Iron")
            m.box((x, s*2.68, 1.255), (.17, .24, .018), "Mint")
        for x in (-9, 0, 9):
            m.box((x, s*5, 7.03), (4.981, .128, .094), "LED")
    m.finish("NorthGate_Steel_Glass_Lantern", pos, yaw, .012)
    inscription(group, mats["Ivory"], "NorthGate_Header", "永联农耕文化园",
                pos, yaw, (0, -9.185, 6.22), 4.27)
    for x, y, w, name, label in ((-22, 0, 14.6, "N_INFO", "游客中心"),
                                  (-5, 13.6, 17.6, "North_Ticket", "售票处")):
        m = Mesh(group, mats)
        point = pos + Matrix.Rotation(yaw, 3, 'Z') @ Vector((x,y,0))
        m.box((0, 0, .32), (w, 6.6, .64), "Brick")
        m.box((0, 0, 2.37), (w-.08, 6.41, 3.53), "Glass")
        for s in SIDES:
            for j in range(11):
                m.box((w*(j/10-.5), s*3.29, 2.16), (.138, .173, 4.32), "Iron")
            m.box((0, s*3.34, 3.78), (w, .24, .71), "Iron")
            m.beam((0, 0, 5.97), (0, s*4.24, 4.153), w+1.14, .301, "Tile")
            for i in range(-15, 16):
                u = i*w/30
                m.beam((u, 0, 6.141), (u, s*4.24, 4.324), .052, .069, "Iron")
        m.finish(name+"_Glazed_Wing", point, yaw, .012)
        inscription(group, mats["Ivory"], name+"_Sign", label, point, yaw,
                    (0, -3.487, 3.78), len(label)*.54)
    north_forecourt(group, mats, pos, yaw)


def west_road(group, mats, pos):
    """Miaofeng Road, looking outward along local +Y in the DJI 345 view."""
    m = Mesh(group, mats)
    m.box((0, 9.36, -.054), (95, 27.4, .254), "Granite")
    # The surrounding module supplies the divided through carriageways.
    # Join its near edge with a graded forecourt, without a second median.
    # Centreline from (230,565) to (222,1230), road top GROUND_Z + .724.
    axis = atan2(665,8)
    center = (326-230+(732-565)*8/665)*kit.S*sin(axis)
    edge = center-9.91
    grade = (.724-.073)/(edge-23.)
    m.beam((0,23.,-.084),(0,edge,.567),94.96,.314,"Roadway")
    for s in SIDES:
        m.box((s*30.7,21.18,.101),(37.3,3.61,.119),"Shoots")
        m.box((s*7.3,9.4,.082),(.56,27.36,.016),"Paving")
        for j in range(21):
            y = 23.49+j*.934
            m.box((3.3+s*10.7,y,.091+(y-23)*grade),(5.26,.456,.019),"White")
        for j in range(9):
            for side in SIDES:
                y = center+side*(1.884+j*.886)
                m.box((3.3+s*10.7,y,.752),(5.26,.432,.019),"White")
        for j in range(5):
            x = s*(19.2+j*6.23)
            for y in (30.68,36.61):
                m.box((x,y,.085+(y-23)*grade),(3.153,.127,.015),"White")
        for j in range(3):
            x = s*(19.3+j*23.26)
            m.rod((x,center,.56),(x,center,9.75),.129,"Steel",10,.071)
            for k in SIDES:
                m.beam((x,center,9.24),(x,center+k*1.61,9.84),.103,.111,"Steel")
                m.box((x,center+k*1.72,9.84),(.276,.69,.133),"White")
        for j in range(4):
            x = s * (16.2+j*9.5)
            m.lathe((x, 4.3, .077), [(0,1.44),(.17,1.44),(.19,1.32)], "Stone")
            m.rod((x,4.3,.26),(x,4.3,.28),1.23,"Shoots",24)
            m.rod((x,4.3,.28),(x,4.3,3.2),.171,"Timber",10,.095)
            for a in angles(7):
                p = Vector((x,4.3,3.86+.51*sin(3*a)))+polar(1.07,a)
                m.rod((x,4.3,2.273),p,.061,"Timber",7,.029)
                m.ball(p,(1.381,1.343,1.62),"Shoots" if cos(a)>.4 else "Canopy",12)
        for j in range(12):
            x = s*(13.6+j*2.84)
            m.box((x,16.76,.084),(.084,5.368,.016),"White")
            if j%4 == 0:
                continue
            x += s*1.42
            color = ("White","Iron","Ivory","Ebony","Steel")[j%5]
            m.box((x,16.68,.741),(1.849,4.561,.846),color)
            m.box((x,16.56,1.252),(1.739,2.72,.626),"CoachWindow")
            m.box((x,16.4,1.594),(1.66,2.27,.112),color)
            for k in SIDES:
                for t in SIDES:
                    m.rod((x,16.7+t*1.469,.421),(x+k*.978,16.7+t*1.469,.421),.34,"Ebony",14)
                m.box((x+k*.63,14.37,.794),(.46,.061,.226),"White")
    m.box((0,center+13.52,.608),(94.9,7.2,.22),"Granite")
    for i in range(18):
        m.box(((i-8.5)*.885,21.51,.095),(.405,2.94,.024),"White")
    m.finish("West_Miaofeng_Avenue_Zebra_Parking",pos,axis,.018)


def west_gate(group, mats):
    pos, yaw = site((326, 732)), radians(98.5)
    west_road(group, mats, pos)
    m = Mesh(group, mats)
    # W_IN marks the inner apron. Set the two staggered pairs on the
    # carriageway side, leaving the takeoff plaza on the opposite side.
    m.local((5.8, 5.44, 0))
    m.frame = m.frame @ Matrix.Diagonal((.72,.84,.8,1.))
    for x, y, w, h in ((-6.21, 1.28, 5.84, 7.55), (-4.53, 6.13, 4.32, 8.8),
                       (6.32, 1.12, 4.12, 6.5), (7.04, 5.74, 5.96, 8.21)):
        m.box((x, y, h/2), (w, .79, h), "Wall")
        m.box((x, y, h+.063), (w+.164, .942, .126), "Tile")
        m.box((x, y, .16), (w+.083, .856, .32), "Granite")
        # Short returns emphasize the interlocking, L-shaped blades in plan.
        u = x+(w/2-.395)*(1 if x > 0 else -1)
        s = 1 if y < 4 else -1
        m.box((u, y+1.12*s, h/2), (.79, 1.46, h), "Wall")
        m.box((u, y+1.12*s, h+.063), (.942, 1.46, .126), "Tile")
    for i in range(29):
        m.box(((i-14)*.32+.44,3.69,6.202),(.173,7.44,.41),"Timber")
    for y in (.96,3.19,5.97):
        m.box((.43,y,5.887),(9.164,.236,.264),"Iron")
    m.box((.91, .79, 5.57), (7.39, .532, .85), "Iron")
    for x in (-1.75, .96, 3.66):
        m.box((x, 3.34, 5.91), (.083, 3.73, .13), "Bulb")
    for s in SIDES:
        x = -10.42 if s < 0 else 10.06
        m.box((x, 1.04, .82), (3.39, .49, 1.64), "Brick")
        m.box((x, 1.04, 1.69), (3.53, .59, .134), "Tile")
        for j in range(16):
            m.box((x+s*(1.72+j*.156), 1.04, .927), (.044, .069, 1.854), "Iron")
        for z in (.21, 1.63):
            m.box((x+s*2.89, 1.04, z), (2.424, .072, .075), "Iron")
        for j in range(4):
            p = Vector((1+s*(4.28+1.73*j), -.04, 0))
            m.lathe(p, [(0, .229), (.16, .227), (.19, .168), (.71, .168), (.77, .132)], "Granite", 12)
            m.ring(p+Z*.593, .169, .02, "Steel", 12)
        for j in range(2):
            x = 1+s*(3.21+1.08*j)
            m.box((x, 3.72, .48), (.281, 1.32, .96), "Steel")
            m.box((x, 3.72, .993), (.292, 1.32, .088), "Iron")
            m.box((x, 3.22, 1.04), (.198, .178, .036), "Mint")
            for a in angles(3):
                m.rod((x, 3.64, .72), (x+s*.329, 3.64+.39*cos(a), .72+.39*sin(a)), .027, "Steel")
    m.finish("WestGate_Four_White_Blades", pos, yaw, .027)
    inscription(group, mats["Ivory"], "WestGate_Header", "永联农耕文化园",
                pos, yaw, (6.455, 5.856, 4.456), 3.12)
    pavilion(group, mats, "West_Ticket", (331, 751), yaw, 5.72, 4.08, "售票处")
    m = Mesh(group, mats)
    m.lathe((0, 0, 0), [(0, 1.79), (.18, 1.79), (.24, 1.41), (.38, 1.41),
                        (.47, .74), (1.25, .51), (1.47, .84)], "Granite", 32)
    m.local((0, 0, 1.56), pi/2, radians(42))
    m.rod((0, 0, -.124), (0, 0, .124), 1.18, "Stone", 48)
    m.ring((0, 0, .133), 1.051, .021, "Bronze")
    for i, a in enumerate(angles(48)):
        m.rod(polar(.737 if i % 4 == 0 else .91, a, .133), polar(1.033, a, .133),
              .023 if i % 4 == 0 else .011, "Bronze", 5)
    m.rod((0, 0, -.47), (0, 0, 1.23), .056, "Bronze", 9, .019)
    m.finish("W_SUN_Stone_Sundial", site("W_SUN"), bevel=.01)


def sports_hall(group, mats):
    pos, yaw = site((802., 453.)), radians(-111.3)
    m = Mesh(group, mats)
    # Ground-level glazed pavilions flank the diagonal public passage. In
    # ridge coordinates ENTRY=(17.46,-10.58), then X=21.16+.35*Y to WP.
    footprints = [
        [(-49.,-11.55), (7.,-11.55), (14.4,-7.6), (21.18,11.7), (-49.,11.7)],
        [(22.8,-8.1), (43.,-11.55), (49.,-11.55), (49.,11.7), (29.62,11.7)]]
    gallery = [(-49.8,-12.8), (49.8,-12.8), (49.8,12.8), (-49.8,12.8)]

    def slab(poly, low, high, material):
        m.loft([[(x, y, z) for x, y in poly] for z in (low, high)], material)

    def glazing(poly, low, high, ground):
        for i, (a, b) in enumerate(zip(poly, poly[1:]+poly[:1])):
            x, y = a
            dx, dy = b[0]-x, b[1]-y
            length = sqrt(dx*dx+dy*dy)
            m.local((x, y, low), atan2(dy, dx))
            h = high-low
            count = max(2, round(length/1.84))
            bay = length/count
            door = ground and i == 1
            if not door:
                m.box((length/2, 0, h/2), (length, .069, h), "Curtain")
            for k in range(count):
                u = k*bay
                m.box((u, -.022, h/2), (.094, .193, h), "Iron")
                if not k % 3:
                    m.box((u, -.114, h/2), (.047, .064, h), "Steel")
                if door:
                    m.box((u+bay/2, 0, h/2), (bay-.108, .085, h), "Curtain")
                    m.box((u+.268, -.111, 1.32), (.057, .101, .864), "Steel")
                if not ground and k % 2 == 0:
                    m.box((u+.33, -.264, h/2), (.081, .48, h), "Iron")
            for z in (.09, h*.5, h-.08):
                m.box((length/2, -.052, z), (length, .173, .085), "Iron")
            m.local()

    for footprint in footprints:
        slab(footprint, .01, .205, "Granite")
        for i, (a, b) in enumerate(zip(footprint, footprint[1:]+footprint[:1])):
            if i != 1:
                m.beam((*a, .461), (*b, .461), .43, .666, "Brick")
                m.beam((*a, .83), (*b, .83), .533, .101, "Granite")
        glazing(footprint, .199, 4.47, True)
    slab(gallery, 4.47, 4.88, "Iron")
    glazing(gallery, 4.88, 11.34, False)
    slab(gallery, 11.34, 11.56, "Tile")
    for i in range(-8, 9):
        x = i*5.89
        for y in (-10.8, 10.8):
            if abs(x-21.16-.35*y)>4.92 and not (y<0 and 6<x<42):
                m.box((x,y,5.704),(.483,.483,11.39),"Iron")
                m.box((x,y,.39),(.622,.622,.78),"Brick")
            m.beam((x,y,9.87),(x,y*1.29,11.53),.24,.32,"Iron")
            m.box((x,y,4.405),(4.55,.141,.122),"Bulb")
        m.box((x,0,11.104),(.262,25.65,.464),"Iron")
    for s in SIDES:
        m.box((s*40.2, 7.47, 5.74), (9.84, 4.34, 11.21), "Brick")
        m.box((0,s*13.22,4.603),(101.,1.21,.501),"Iron")
        m.box((0,s*13.852,4.767),(101.,.059,.052),"Steel")
        m.box((0,s*14.18,11.372),(103.81,.561,.354),"Iron")
    m.box((16,-14.828,4.37),(21.7,7.42,.37),"Iron")
    m.box((16,-18.578,4.616),(21.8,.24,.88),"Tile")
    for i in range(7):
        x = 7+i*3
        m.box((x,-14.91,4.15),(.106,6.91,.095),"Bulb")
        m.beam((x,-11.62,3.23),(x,-18.22,4.23),.24,.293,"Iron")
    hipped_roof(m,(0,0,11.68),104.,29.,1.95,True)
    # Secondary folded eaves turn the two end bays back into the main hip.
    for s in SIDES:
        m.box((s*42.5,0,11.35),(14,20.7,1.95),"Tile")
        hipped_roof(m,(s*42.5,0,12.25),18.56,23.,1.85,True)
    # Horizontal spandrel bands, rainwater heads and framed transoms.
    for s in SIDES:
        for z in (5.43,9.88,10.94):
            m.box((0,s*12.984,z),(99.61,.262,.136),"Iron")
        for i in range(-8,9):
            x = i*5.92
            m.box((x,s*13.106,8.099),(.241,.416,6.501),"Iron")
            m.box((x,s*13.299,8.099),(.056,.06,6.501),"Steel")
    m.finish("W04_Yonglian_Sports_Cultural_Hall",pos,yaw,.012)
    inscription(group,mats["Ivory"],"W04_Entrance_Sign","永联文体馆",
                pos,yaw,(16.,-18.735,4.61),3.65)
    # Thirteen pairs of freestanding portal frames, stopping before the
    # diagonal fork from N_PLAZA_S bends toward the glass entry canopy.
    m = Mesh(group,mats)
    # The swept 3.2 m setback includes the paving, even below ankle level.
    m.box((-30.86,-19.61,-.062),(35.08,4.83,.243),"Granite")
    for i in range(13):
        x = -47 + 2.69*i
        for y in (-17.62,-21.63):
            for s in SIDES:
                u = x+s*1.051
                m.box((u,y,2.15),(.181,.276,4.3),"Enamel")
                m.box((u,y,.192),(.31,.381,.384),"Granite")
                m.box((u,y,.402),(.225,.326,.057),"Steel")
            m.box((x,y,4.312),(2.283,.277,.208),"Enamel")
            m.box((x,y,4.195),(1.719,.101,.044),"LED")
    m.finish("F06_White_Portal_Colonnade",pos,yaw,.015)


def build_landmarks_rides_and_gates() -> dict:
    """Build the three independently exportable collections and report mesh counts."""
    rides, island, gates = [kit.ensure_collection(name) for name in (
        "06_FerrisWheel_And_Rides", "07_CowIsland_Hero", "08_Gates_And_SportsHall")]
    mats = palette()
    ferris(rides, mats)
    carousel(rides, mats)
    carousel(rides, mats, royal=True)
    pirate_ship(rides, mats)
    flying_chairs(rides, mats)
    coaster(rides, mats)
    bumper_hall(rides, mats)
    ghost_hall(rides,mats)
    peninsula(rides,mats)
    spinner(rides, mats, shark=True)
    spinner(rides, mats, shark=False)
    family_rides(rides, mats)
    train(rides, mats, 1)
    train(rides, mats, 2)

    posts = ranch_fence(island, mats)
    stockyard(island,mats)
    windmill(island, mats)
    installations(island, mats)
    cow = sculpture(island, mats, plow=False)
    ox = sculpture(island, mats, plow=True)

    north_gate(gates, mats)
    west_gate(gates, mats)
    sports_hall(gates, mats)
    bpy.context.view_layer.update()
    stats = {}
    for group in (rides, island, gates):
        meshes = [o.data for o in group.objects if o.type == 'MESH']
        stats[group.name] = {"meshes": len(meshes),
                             "triangles": sum(len(m.loop_triangles) for m in meshes)}
    return {"collections": stats, "fence_posts": posts, "cow": cow, "ox_plow": ox}


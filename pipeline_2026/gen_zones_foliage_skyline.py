"""Water park, Feimili islands, agriculture, planting and town backdrop.

Map features are in PDF coordinates. All geometry below the anchor level is
in metres, Z up. Groups of structural parts are batched by attraction. Only
movable parts and linked plant/architecture instances need separate origins.
"""
import json
import random
import sys
from functools import lru_cache
from math import atan2, cos, hypot, pi, sin, sqrt, tau
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

from pbr_kit import (CONTRACT, GROUND_Z, ROOT, S, WATER_Z, _load_image_cached, bl_xy, bl_xyz,
                     apply_box_uv, ensure_collection, finalize_object, get_pbr_material,
                     import_ai3d_glb)

POI = {p["id"]: p for p in CONTRACT["pois"]}
LAYERS = json.loads((ROOT / "evidence/map/geometry.json").read_text(
    encoding="utf-8"))["layers"]
UP = Vector((0, 0, 1))
RAINBOW = ("coral", "orange", "sun", "lime", "blue", "violet")
# The ground module adds up to 0.645 m of lawn relief between its control
# points. Keep the resort and highway tops continuous across those slopes.
RESORT_LEVEL = GROUND_Z + .685
POOL_SITES = {"W01","W02","W03","W05","W06","W07","W08","W09","W11","W12","W13","W14"}


def rings(layer, feature=0):
    return LAYERS[layer]["features"][feature]["rings"]


# Physical building centres measured against aerials 0, 2–5. Keep original
# contract markers (some point to ticket counters or water) immutable.
SITES = {
    "W01": (1035,405), "W02": (1035,405), "W06": (1245,462),
    "W10": (917.5,671.9), "G14": (697.2,839.3), "P28": (730.4,1231.5),
    # Outbuildings beside the new ring. Give the shop a west-facing
    # turnout and separate the two monkey pens on the north approach.
    "P16": (625-49/S,1295+5/S), "P22": (625+20/S,1295+27/S),
    "P31": (625-26/S,1295-47/S), "P32": (625-39/S,1295-44/S),
    "P29": (625,1295), "C01": (990.2,1142.9), "C02": (839.3,1451.0),
    "C04": (501.6,1589.5),
}


def pos(code, dz=0):
    p = POI[code]
    u,v = SITES.get(code,(p["u"],p["v"]))
    return bl_xyz(u, v, (RESORT_LEVEL if code in POOL_SITES else GROUND_Z) + dz)


def polar(r, a, h=0):
    return Vector((r*cos(a), r*sin(a), h))


def around(n):
    return [tau*i/n for i in range(n)]


def samples(n):
    return [i/n for i in range(n+1)]


def loop(points):
    return points + points[:1]


def palette():
    # Linear colours. Keep solid enamel and glass separate from mineral PBR.
    colors = {
        "white": (.90, .90, .85), "ivory": (.78, .74, .63), "shadow": (.22, .24, .25),
        "steel": (.068, .083, .092), "silver": (.49, .55, .58), "ink": (.013, .018, .021),
        "glass": (.036, .109, .165), "lightglass": (.115, .245, .32),
        "river": (.018, .13, .12), "pool": (.024, .60, .72), "surf": (.36, .93, .93),
        "coral": (.98, .086, .19), "sun": (1, .66, .023), "blue": (.046, .47, .96),
        "orange": (.98, .28, .036), "violet": (.36, .104, .61), "lime": (.40, .79, .065),
        "sand": (.86, .73, .49), "rose": (.99, .37, .54), "lilac": (.68, .36, .89),
        "deck": (.49,.69,.72), "mint": (.30,.76,.66), "seafoam": (.12,.49,.44),
        "azure": (.06,.46,.80), "foam": (.66,.90,.99), "wave": (.062,.255,.39),
        "petal": (1,.57,.67), "blossom": (.81,.119,.26), "umber": (.137,.029,.012),
        "laurel": (.021,.058,.023), "copper": (.39,.102,.031),
        "train": (.015,.105,.247), "dune": (.58,.425,.254), "track": (.48,.297,.148),
        "ochre": (.57,.377,.165), "shale": (.367,.238,.128), "slate": (.083,.099,.122),
        "red": (.43, .052, .024), "brass": (.70, .35, .065), "straw": (.59, .335, .092),
        "loam": (.24, .133, .046), "grain": (.97, .65, .108), "rice": (.54, .365, .047),
        "reed": (.31, .413, .06), "jade": (.14, .258, .037), "olive": (.19, .30, .057),
        "moss": (.075, .164, .022), "emerald": (.021, .126, .043), "fern": (.124, .236, .043),
        "sprout": (.30, .423, .08), "rust": (.244, .087, .041), "amber": (.32, .155, .068),
        "warmgrey": (.68,.615,.514), "mistgrey": (.509,.60,.613),
        "bronze": (.283, .098, .032), "fur": (.353, .158, .063), "cream": (.86, .73, .54),
        "asphalt": (.091, .103, .113), "meadow": (.105, .176, .054),
    }
    textures = {
        "plank": ("aged_timber", (.49,.346,.259)), "reeds": ("bamboo_weave", (.85,.69,.47)),
        "frieze": ("brick_relief", (.72,.79,.83)),
        "wood": ("aged_timber", (.84, .67, .5)), "bark": ("aged_timber", (.55, .49, .44)),
        "tile": ("xiaogingwa_tiles", (.70, .77, .81)), "wall": ("white_plaster", (1, 1, .97)),
        "brick": ("cyan_brick", (.75, .86, .90)), "stone": ("bluestone_paving", (.85, .81, .76)),
        "granite": ("plaza_granite", (.8, .8, .74)), "grass": ("jiangnan_lawn", (.84, .87, .60)),
    }
    mats = {}
    for key, rgb in colors.items():
        wet = key in ("wave","pool", "surf", "river", "glass", "lightglass")
        enamel = key in RAINBOW or key == "rose"
        metal = key in ("steel", "silver", "brass")
        rough = .19 if wet else .32 if metal or enamel else .76
        leaf = key in ("petal","blossom","umber","laurel","copper","moss","olive","emerald","fern","sprout","bronze","rust","amber")
        m = get_pbr_material("YL4_"+key, base_color=rgb, roughness=rough,
                             metallic=.56 if metal else .16 if wet else 0,
                             clearcoat=.31 if wet or enamel else 0)
        if leaf or key in ("river","pool","wave"):
            nt = m.node_tree
            shader = next(n for n in nt.nodes if n.type=="BSDF_PRINCIPLED")
            if not shader.inputs["Normal"].is_linked:
                tex = nt.nodes.new("ShaderNodeTexImage")
                tex.image = _load_image_cached("jiangnan_lawn_normal.webp" if leaf else
                                               "water_ripple_normal.webp",is_data=True)
                normal = nt.nodes.new("ShaderNodeNormalMap")
                normal.uv_map = "UVMap"
                normal.inputs["Strength"].default_value = 1.46 if leaf else .28
                nt.links.new(tex.outputs["Color"],normal.inputs["Color"])
                nt.links.new(normal.outputs["Normal"],shader.inputs["Normal"])
                if wet:
                    nt.links.new(normal.outputs["Normal"],shader.inputs["Coat Normal"])
        m.diffuse_color = (*rgb, 1)
        m.roughness = rough
        if leaf:
            m.specular_intensity = .09
        mats[key] = m
    for key, (tex, tint) in textures.items():
        m = get_pbr_material("YL4_"+key, tex_set=tex, tint=tint, normal_strength=.72)
        # UV0 is already metric. Eliminate identity mappings before the
        # exporter inspects the three separate outputs of the ORM texture.
        nt = m.node_tree
        for node in list(nt.nodes):
            if node.type=="MAPPING" and tuple(node.inputs["Scale"].default_value)==(1.,1.,1.):
                source = node.inputs["Vector"].links[0].from_socket
                for link in list(node.outputs["Vector"].links):
                    nt.links.new(source,link.to_socket)
                nt.nodes.remove(node)
        m.diffuse_color = (*({"bark": (.14, .085, .045), "wood": (.28, .14, .06),
                             "plank": (.107,.058,.034), "reeds": (.47,.31,.14),
                             "frieze": (.235,.24,.256), "tile": (.072, .086, .102), "brick": (.23, .27, .27),
                             "grass": (.14, .27, .032)}.get(key, tint)), 1)
        mats[key] = m
    return mats


@lru_cache(None)
def ico(subdiv):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1)
    bm.verts.index_update()
    template = ([tuple(v.co) for v in bm.verts],
                [tuple(v.index for v in f.verts) for f in bm.faces])
    bm.free()
    return template


def instance(col, name, mesh, xyz, yaw=0, scale=(1, 1, 1)):
    ob = bpy.data.objects.new(name, mesh)
    col.objects.link(ob)
    ob.location = xyz
    ob.rotation_euler.z = yaw
    ob.scale = scale
    return ob


class Parts:
    """One multi-material mesh built in a local frame, without bpy operators."""
    def __init__(self):
        self.verts, self.faces, self.indices, self.smooth = [], [], [], []
        self.slots = {}

    def face(self, ids, mat, smooth=False):
        self.faces.append(ids)
        self.indices.append(self.slots.setdefault(mat, len(self.slots)))
        self.smooth.append(smooth)

    def add(self, points):
        start = len(self.verts)
        self.verts.extend(map(tuple, points))
        return list(range(start, len(self.verts)))

    def append(self, part, shift, yaw):
        rot = Matrix.Rotation(yaw,3,"Z")
        offset = len(self.verts)
        self.add(shift+rot @ Vector(p) for p in part.verts)
        names = list(part.slots)
        for f,index,smooth in zip(part.faces,part.indices,part.smooth):
            self.face(tuple(offset+i for i in f),names[index],smooth)

    def panel(self, points, mat):
        self.face(self.add(points), mat)

    def join(self, a, b, mat, closed=True, smooth=False):
        for i in range(len(a) if closed else len(a)-1):
            j = (i+1) % len(a)
            self.face((a[i], a[j], b[j], b[i]), mat, smooth)

    def box(self, center, size, mat, yaw=0):
        x, y, z = center
        w, d, h = (v*.5 for v in size)
        c, s = cos(yaw), sin(yaw)
        ids = self.add((x+i*c-j*s, y+i*s+j*c, z+k)
                       for k in (-h, h) for i, j in ((-w,-d),(w,-d),(w,d),(-w,d)))
        self.face(ids[:4][::-1], mat)
        self.join(ids[:4], ids[4:], mat)
        self.face(ids[4:], mat)

    def path(self, points, radius, mat, sides=6, cap=True):
        """Parallel-transport circular cross sections along a polyline."""
        pts = [Vector(p) for p in points]
        last = right = None
        for i, p in enumerate(pts):
            axis = (pts[min(i+1, len(pts)-1)]-pts[max(0, i-1)]).normalized()
            if right is None or abs(axis.dot(right)) > .999:
                right = axis.orthogonal().normalized()
            other = axis.cross(right).normalized()
            right = other.cross(axis)
            r = radius[i] if isinstance(radius, (tuple, list)) else radius
            row = self.add(p+right*(r*cos(a))+other*(r*sin(a)) for a in around(sides))
            if last is not None:
                self.join(last, row, mat, smooth=sides >= 6)
            elif cap:
                self.face(row[::-1], mat)
            last = row
        if cap:
            self.face(last, mat)

    def rod(self, a, b, r, mat="wood", n=7):
        self.path([a, b], r, mat, n)

    def post(self, x, y, h, r, mat="wood", base=0, n=8):
        self.rod((x,y,base), (x,y,h), r, mat, n)

    def oval(self, center, rx, ry, h, mat, n=40):
        low, high = (self.add((center[0]+rx*cos(a), center[1]+ry*sin(a), z)
                              for a in around(n)) for z in (center[2]-h, center[2]))
        self.face(low[::-1], mat)
        self.join(low, high, mat, smooth=True)
        self.face(high, mat)

    def ball(self, center, radii, mat, sub=2, deform=0, yaw=0):
        vs, fs = ico(sub)
        x, y, z = center
        rx, ry, rz = radii
        c, s = cos(yaw), sin(yaw)
        start = len(self.verts)
        for i, j, k in vs:
            f = 1 + deform*sin(4*i+3*j+x)*cos(5*j-4*k+y)
            u, v = i*rx*f, j*ry*f
            self.verts.append((x+u*c-v*s, y+u*s+v*c, z+k*rz*f))
        for i, j, k in fs:
            self.face((start+i, start+j, start+k), mat, True)

    def finish(self, col, name, at, mats, yaw=0, bevel=0):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.verts, [], self.faces)
        for key in self.slots:
            mesh.materials.append(mats[key])
        mesh.polygons.foreach_set("material_index", self.indices)
        mesh.polygons.foreach_set("use_smooth", self.smooth)
        mesh.update()
        anchor = at if isinstance(at, str) else None
        ob = instance(col, name, mesh, pos(at) if anchor else at, yaw)
        if anchor:
            ob["poi_id"] = anchor
            ob["poi_name"] = POI[anchor]["name"]
        return finalize_object(ob, col, bevel_width=bevel)


def mapped_surface(b, ring, origin, level, mat, edge=None):
    """Preserve the sampled PDF shore including concave bays and coves."""
    pts = []
    for u, v in ring:
        x, y = bl_xy(u, v)
        p = Vector((x-origin[0], y-origin[1], level))
        if not pts or (p-pts[-1]).length > .025:
            pts.append(p)
    if (pts[-1]-pts[0]).length < .025:
        pts.pop()
    if sum(p.cross(q).z for p,q in zip(pts, loop(pts)[1:])) < 0:
        pts.reverse()
    b.panel(pts, mat)
    if edge:
        b.path(loop(pts), .165, edge, 7, False)


def gable(b, center, length, depth, rise, mat="tile", trim="wood"):
    x,y,z = center
    for sign in (-1, 1):
        start = Vector((x, y, z+rise))
        end = Vector((x, y+sign*depth/2, z))
        along = Vector((length/2, 0, 0))
        pts = [start-along, start+along, end+along, end-along]
        b.panel(pts[::sign], mat)
        b.box(end, (length, .18, .22), trim)
        for i in (-1, 1):
            b.rod(start+i*along, end+i*along, .117, trim)
    b.box((x, y, z+rise), (length+.35, .30, .23), trim)


NAV = CONTRACT["nav_graph"]
NODES = {k:bl_xy(n["u"],n["v"]) for k,n in NAV["nodes"].items()}
# Road edges are paired. Bridge halves occur only once and can run in
# either lexical direction, so canonicalise before removing duplicates.
EDGES = [(NODES[a],NODES[b]) for a,b in sorted({
    tuple(sorted((e["from"],e["to"]))) for e in NAV["edges"]})]


def route_gap(x,y):
    return min(segment_distance(x,y,a,b) for a,b in EDGES)


def footprint_gap(center,w,d,yaw):
    """Exact segment-to-oriented-rectangle distance, including through crossings."""
    c,s = cos(yaw),sin(yaw)
    def local(p):
        x,y = p[0]-center[0],p[1]-center[1]
        return (c*x+s*y,c*y-s*x)
    u,v = w/2,d/2
    corners = [(i*u,j*v) for i in (-1,1) for j in (-1,1)]
    best = float("inf")
    for p,q in EDGES:
        a,b = local(p),local(q)
        # Slab clipping catches segments with both endpoints outside the pen.
        enter,leave = 0.,1.
        for m,n,r in zip(a,b,(u,v)):
            if abs(m-n)<1e-9:
                if abs(m)>r:
                    leave = -1
            else:
                t0,t1 = (-r-m)/(n-m),(r-m)/(n-m)
                enter,leave = max(enter,min(t0,t1)),min(leave,max(t0,t1))
        if enter<=leave:
            return 0.
        for x,y in (a,b):
            best = min(best,hypot(max(0,abs(x)-u),max(0,abs(y)-v)))
        for x,y in corners:
            best = min(best,segment_distance(x,y,a,b))
    return best


def clear_site(obj,w,d,yaw):
    # Include the post radius. Try one 2.5 m move first, continuing only if
    # a second route or a centreline through the pen still interferes.
    origin = obj.location.copy()
    for step in range(9):
        candidates = [origin+polar(2.5*step,a) for a in around(16 if step else 1)]
        gap,point = max(((footprint_gap(p,w,d,yaw),p) for p in candidates), key=lambda r:r[0])
        if gap>=2.30:
            obj.location = point
            obj["nav_clearance_m"] = gap-.10
            return point-origin
    raise ValueError(f"No accessible site for {obj.name}")


def hall(col, mats, code, w, d, bays, yaw=0, gallery=False):
    b = Parts()
    if gallery:
        b.box((0,0,.04),(w+1,d+1,.08),"granite")
    else:
        b.box((0,0,.085),(w+1,d+1,.21),"granite")
    def near_lane(x,y,r):
        return route_gap(pos(code)[0]+x*cos(yaw)-y*sin(yaw),
                         pos(code)[1]+x*sin(yaw)+y*cos(yaw)) < r
    if not gallery:
        b.box((0,.71,1.92), (w-.48,d-1.8,3.54), "wall")
        b.box((0,.71,.48), (w-.40,d-1.72,.62), "brick")
    for i in range(bays+1):
        x = w*(i/bays-.5)
        for side in [-1,1]:
            y = side*d/2
            if gallery and near_lane(x,y,1.3):
                continue
            b.post(x,y,3.92,.145)
            b.post(x,y,.54,.22,"stone")
        b.box((x,0,3.62), (.21,d+.4,.24), "wood")
        if i == bays:
            continue
        cx = x+w/(2*bays)
        if gallery:
            if abs(i-bays//2)<=1 or near_lane(cx,d*.32,w/(2*bays)+1.25):
                continue
            b.box((cx,d*.42,1.95),(w/bays-.42,.13,1.95),"wood")
            b.box((cx,d*.42-.09,1.95),(w/bays-.59,.10,1.73),"sand")
            for k in range(5):
                b.box((cx-.64+k*.32,d*.42-.15,1.95),(.075,.024,1.15-.16*(k%3)),"red")
            b.box((cx, d*.22,.52), (w/bays-.34,.52,.17), "wood")
            for dx in (-.8,.8):
                b.post(cx+dx,d*.22,.53,.09)
        else:
            door = i == bays//2
            y = -d/2+1.56
            b.box((cx,y,1.65 if door else 1.89),(w/bays-.45,.15,2.89 if door else 1.88),"glass")
            for k in range(5):
                b.box((cx+(k/4-.5)*(w/bays-.44),y-.11,1.89),(.062,.07,2.08),"wood")
            b.box((cx,y-.1,2.54),(w/bays-.34,.09,.075),"wood")
        b.ball((cx,-d/2,3.03),(.245,.245,.36),"coral" if code[0]=="W" else "red")
        b.post(cx,-d/2,3.8,.04,"brass",2.55)
    for side in [-1,1]:
        b.box((0,side*d/2,3.46),(w+.46,.19,.32),"wood")
    gable(b,(0,0,3.8),w+1.7,d+1.6,d*.24)
    obj = b.finish(col, code+"_"+POI[code]["name"], code, mats, yaw, .018)
    if code in ("P34","P05","P16"):
        clear_site(obj,w+1,d+1,yaw)
    return obj


def tower(b, x, y, w, d, h, mat="silver"):
    # Cross-braced legs and alternating flights terminating on the upper deck.
    spans = max(2, round(h/2.65))
    for s in (-1,1):
        for t in (-1,1):
            b.post(x+s*w/2,y+t*d/2,h+.99,.129,mat)
        for i in range(spans):
            z, z1 = h*i/spans, h*(i+1)/spans
            b.rod((x+s*w/2,y-d/2,z),(x+s*w/2,y+d/2,z1),.062,mat)
            b.rod((x+s*w/2,y-d/2,z1),(x+s*w/2,y+d/2,z),.062,mat)
            b.box((x+s*(w/2-.52),y,z), (1.07,d,.16), mat)
    for i in range(spans):
        s = (-1)**i
        for k in range(13):
            b.box((x+s*(k/12-.5)*(w-1.7),y+s*d*.22,h*(i+(k+1)/13)/spans),
                  ((w-1.7)/12+.03, d*.42, .102), mat)
    b.box((x,y,h), (w+.52,d+.52,.25), mat)
    for z in (h+.53,h+1.02):
        for s in (-1,1):
            b.box((x,y+s*d/2,z),(w,.079,.079),mat)
            b.box((x+s*w/2,y,z),(.079,d,.079),mat)


def tornado(col, mats):
    b = Parts()
    # An open, twisted, segmented shell. Both the mouth and the outlet lie
    # in planes normal to the inclined axis, not in horizontal planes.
    mouth = Vector((-6.9, 1.6, 11.15))
    throat = Vector((12.25, 3.04, 2.12))
    axis = (throat-mouth).normalized()
    side = UP.cross(axis).normalized()
    vertical = axis.cross(side)

    def panel_point(t, a):
        r = 1.23 + 9.25*(1-t)**1.15
        return mouth.lerp(throat, t)+r*(side*cos(a+.44*t)+vertical*sin(a+.44*t))

    last = None
    for k,t in enumerate(samples(12)):
        ring = [panel_point(t,a) for a in around(72)]
        row = b.add(ring)
        if last:
            for i in range(72):
                j = (i+1)%72
                color = ("coral","sun","blue","sun","coral","orange")[i//4%6]
                b.face((last[i],last[j],row[j],row[i]), color, True)
        if k in (0,3,6,9,12):
            b.path(loop(ring), .14 if k==0 else .044, "ivory", 7, False)
        last = row
    for a in around(18):
        b.path([panel_point(t,a) for t in samples(12)],.043,"white",5)
    for t in (.02,.39,.72,.98):
        left,right = [panel_point(t,1.5*pi+s*.98-.44*t) for s in [-1,1]]
        for p,q in [(left,right),(right,left)]:
            foot = Vector((p.x,p.y,0))
            b.rod(foot,p,.14,"silver")
            b.rod(foot,Vector((q.x,q.y,max(.22,q.z*.32))),.075,"steel")
            b.box(foot,(.8,.8,.39),"stone")
    tower(b,-21,3,6.8,5.8,18.8)
    gable(b,(-21,3,21.4),7.65,6.6,1.16,"blue","white")
    for x in (-24.25,-17.75):
        for y in (.2,5.8):
            b.post(x,y,21.53,.095,"white",18.8)
    inlet = [(-18,2,19.25),(-16,-1.5,18.75),(-16,-5.2,17.62),
             (-14.1,-8,16.38),(-11,-8,15.6),(-9,-6.3,14.85),(-7.3,-4.67,14.2)]
    for i,(a,p) in enumerate(zip(inlet,inlet[1:])):
        b.rod(a,p,1.02,("sun","coral","orange")[i%3],20)
        b.ball(p,(1.024,)*3,("sun","coral","orange")[i%3])
    b.path([throat,(14,3.16,1.33),(16.18,3.25,1.1),(18.68,3.32,.98)],1.14,"sun",20,False)
    b.oval((22,3,.28),8.2,6.65,.31,"white")
    b.oval((22,3,.34),7.59,6.12,.07,"pool")
    for r in (1.1,1.8,2.6):
        b.path([Vector((19.6,3.35,.42))+polar(r,a) for a in around(26)],
               .057,"surf",6,False)
    # Turn the outlet parallel to the MID–NE promenade. The original map
    # marker falls on this walking line, just south of the actual footprint.
    ob = b.finish(col,"W09_Tornado_Funnel_大喇叭","W09",mats,.421)
    ob.location += Vector((-5.15,11.63,0))


def flumes(col, mats):
    b = Parts()
    tower(b,-1,1,5.7,5,14.9)
    for j, color in enumerate(("coral","blue","sun")):
        r = 6.9+1.86*j
        pts = []
        for i,t in enumerate(samples(100)):
            angle = tau*(1.85*t+j/3)
            point = polar(r,angle,14.73-12.94*t)
            pts.append(point)
            if i%13==4:
                b.post(point.x,point.y,point.z-.51,.125,"silver")
                b.box(point-UP*.61,(1.43,.34,.16),"white",angle)
        pts.insert(0,polar(2.31,tau*j/3,15.28))
        tangent = polar(1,angle+pi/2)
        end = pts[-1]
        pts.extend([end+tangent*3-UP*.53,end+tangent*6-UP*.86])
        b.path(pts,.766,color,14,False)
        for k in range(3,101,6):
            v = (pts[k+1]-pts[k-1]).normalized()*.085
            b.rod(pts[k]-v,pts[k]+v,.813,"white",14)
    b.oval((0,0,.245),14.63,13.5,.3,"ivory")
    b.oval((0,0,.29),14.2,13.1,.05,"pool")
    ob = b.finish(col,"W05_Helical_Flumes","W05",mats)
    ob.location += Vector((4.92,9.38,0))

    b = Parts()
    tower(b,0,0,11.7,4.8,17.6)
    # Local -Y runs down the long southeast edge of the resort.
    def profile(t):
        return 17.2*(1-t*t*(3-2*t))**2 + .53 + .82*sin(t*pi*3)**2
    for j,color in enumerate(RAINBOW):
        x = (j-2.5)*1.73
        last = None
        for t in samples(64):
            y, z = -2.4-77*t, profile(t)
            row = b.add((x+.81*cos(a), y, z+.65+.65*sin(a))
                        for a in [pi+pi*i/10 for i in range(11)])
            if last:
                b.join(row,last,color,False,True)
            last = row
        for s in (-1,1):
            b.path([(x+s*.81,-2.4-77*t,profile(t)+.65) for t in samples(64)],
                   .079,"white",6)
    for t in samples(11)[1:-1]:
        y, z = -2.4-77*t, profile(t)
        b.box((0,y,z-.18),(10.81,.29,.34),"silver")
        for x in [-4.65,0,4.65]:
            b.post(x,y,z-.28,.143,"silver")
    b.box((0,-86,.15),(13.83,16.45,.33),"white")
    b.box((0,-86,.23),(13.1,15.82,.14),"pool")
    b.finish(col,"W11_Rainbow_Mat_Racers","W11",mats,-.59)


def resort_ramp(col,mats,side,gate,terrace,cut):
    a,b = NODES[gate],NODES[terrace]
    dx,dy = b[0]-a[0],b[1]-a[1]
    length,yaw = hypot(dx,dy),atan2(dy,dx)
    rise = RESORT_LEVEL-GROUND_Z
    ramp = Parts()
    # Smoothstep has horizontal tangents at both landings.
    def grade(t):
        return rise*t*t*(3-2*t)
    for i,t in enumerate(samples(48)):
        x,h = length*t,grade(t)
        row = ramp.add([(x,-3.25,-.25),(x,3.25,-.25),(x,3.25,h),(x,-3.25,h)])
        if i:
            ramp.join(last,row,"granite")
        else:
            ramp.face(row[::-1],"granite")
        last = row
    ramp.face(last,"granite")
    for sign in (-1,1):
        y = sign*3.18
        for t in samples(14):
            t = .06+.88*t
            ramp.post(t*length,y,grade(t)+1.03,.055,"steel",grade(t)-.03)
        for h in (.61,1.04):
            ramp.path([(length*t,y,h+grade(t)) for t in (.06+.88*u for u in samples(42))],
                      .049,"wood",10)
    ob = ramp.finish(col,"Waterpark_Granite_Ramp_"+side,(*a,GROUND_Z),mats,yaw)
    ob["width_m"] = 6.5
    ob["max_slope_deg"] = atan2(1.5*rise,length)*180/pi
    assert ob["max_slope_deg"] < 4
    # Cut back the terrace wall to both outside edges of the ramp. These
    # coordinates are used directly in its concave survey polygon.
    def uv(x,y):
        return (NAV["nodes"][gate]["u"]+(dx*x-dy*y)/length/S,
                NAV["nodes"][gate]["v"]-(dy*x+dx*y)/length/S)
    return [uv(cut,3.25),uv(length,3.25),uv(length,-3.25),uv(cut,-3.25)]


def canopy(b, center, w, d, yaw=0., cloth="white", height=3.04):
    """Cable-edged membrane with four scalloped sides and a tension peak."""
    origin = Vector(center)
    x,y = polar(w*.5,yaw),polar(d*.5,yaw+pi/2)
    corners = [x+y,-x+y,-x-y,x-y]
    peak = origin+UP*(height+min(w,d)*.34)
    for a,c in zip(corners,loop(corners)[1:]):
        b.rod(origin+a,origin+a+UP*(height+.1),.063,"silver")
        b.rod(origin+a,origin+a+UP*.21,.105,"steel")
        edge = []
        for i,t in enumerate(samples(8)):
            q = a.lerp(c,t)*(1-.12*sin(pi*t))
            def seam(f):
                return (origin+q*f+UP*(height+(peak.z-origin.z-height)*(1-f)**2.4
                        -.425*sin(pi*t)*f**1.7))
            pts = [seam(.022+.978*f) for f in samples(7)]
            row = b.add(pts)
            if i:
                b.join(row,last,cloth,False,True)
            else:
                b.path(pts,.024,"ivory",5)
            last = row
            edge.append(pts[-1])
        b.path(edge,.042,"white",6)
    b.rod(peak-UP*.14,peak+UP*.19,(.125,.036),"ivory",10)


def wave_buildings(col,mats):
    # Continuous curved soffit, two concentric blue walls, glazed ticket
    # windows and a shallow white roof with raised standing seams.
    b,booths = Parts(),Parts()
    def arc(t,r,z):
        a = (t-.5)*1.16
        return Vector((r*sin(a),47-r*cos(a),z))
    for i,t in enumerate(samples(48)):
        cross = b.add([arc(t,r,h) for r,h in ((40,-1),(52,-1),(52,5.47),(40,5.47))])
        eave = b.add([arc(t,r,h) for r,h in ((38.8,5.38),(53.6,5.38),(53.6,5.74),
                                              (46,6.23),(38.8,5.74))])
        if i:
            b.join(last,cross,"azure")
            b.join(roof,eave,"white")
            if i%12 not in (0,1):
                for r in (52.04,39.96):
                    b.panel([arc(t-f/48,r,h) for f,h in ((1,3.66),(0,3.66),(0,4.9),(1,4.9))],
                            "lightglass" if i%3 else "glass")
        if i in (0,48):
            b.face(cross if i else cross[::-1],"azure")
            b.face(eave if i else eave[::-1],"ivory")
        if i%2==0:
            b.path([arc(t,38.8,5.79),arc(t,46,6.27),arc(t,53.6,5.79)],.038,"ivory")
        if i%4==0:
            p = arc(t,52.09,0)
            b.rod(p,p+UP*5.45,.106,"white")
        last,roof = cross,eave
    for r,h in ((53.62,5.47),(38.78,5.47),(52.08,3.53)):
        b.path([arc(t,r,h) for t in samples(72)],.117,"ivory")
    for i in range(10):
        t = (i+.5)/10
        yaw = (t-.5)*1.16
        door = i in (1,5,8)
        booths.box(arc(t,52.12,1.58 if door else 1.95),(3.65,.24,3.16 if door else 1.69),"glass",yaw)
        booths.box(arc(t,52.68,3.25),(4.61,1.53,.154),"white",yaw)
        if not door:
            booths.box(arc(t,52.35,1.07),(3.97,.66,.146),"ivory",yaw)
        for dx in (-1.83,0,1.83):
            booths.box(arc(t,52.27,1.71)+polar(dx,yaw),(.105,.13,3.13),"white",yaw)
    b.finish(col,"W02_Crescent_Changing_Hall","W02",mats,-.32)
    booths.finish(col,"W01_Crescent_Ticket_Counters","W01",mats,-.32)

    b = Parts()
    b.box((0,0,-.47),(35,18.8,1.18),"stone")
    b.box((0,0,4.68),(32.4,16.2,9.22),"seafoam")
    b.box((0,0,8.64),(34.2,17.4,3.85),"mint")
    b.box((0,0,10.56),(33.5,16.8,.22),"slate")
    for i in range(11):
        x = (i-5)*3.2
        b.box((x,-8.33,3.52),(.33,.65,6.86),"mint")
        if i==10:
            continue
        b.box((x+1.6,-8.18,1.11),(2.85,.24,1.87),"steel")
        for j in range(6):
            b.box((x+1.6,-8.36,.45+j*.258),(2.84,.109,.062),"silver")
    for x in (-10,10):
        b.box((x,3.46,11),(4.28,2.62,.87),"silver")
        for j in (-1,1):
            b.post(x+j,3.46,11.48,.84,"steel",11.4,18)
    b.finish(col,"W06_Mint_Wave_Generator","W06",mats,-.482,.025)
    # The north plant feeds a lower louvred outlet at the deep end.
    # Hydraulic connection underground, leaving the promenade unobstructed.
    b = Parts()
    mouth = rings("water_park",5)[0]
    mapped_surface(b,mouth,pos("W06"),.139,"azure")
    a,c = [Vector(bl_xyz(*uv,RESORT_LEVEL))-Vector(pos("W06")) for uv in mouth[1:3]]
    direction = (c-a).normalized()
    normal = UP.cross(direction)
    yaw = atan2(direction.y,direction.x)
    for i in range(8):
        p = a.lerp(c,(i+.5)/8)+normal*1.88
        b.box(p+UP*1.1,(4.67,3.71,1.96),"slate",yaw)
        b.box(p+UP*2.16,(4.71,4.15,.26),"azure",yaw)
        for k in range(5):
            b.box(p-normal*1.89+UP*(.42+.321*k),(4.46,.123,.073),"steel",yaw)
    for i in range(9):
        p = a.lerp(c,i/8)
        b.rod(p+UP*.13,p+UP*2.16,.137,"white")
    b.finish(col,"W06_Deep_End_Wave_Louvres","W06",mats)


def beach(col,mats):
    # Mask 15 is the inner band of the sand. Follow its concave centreline
    # at equal arc length so the two rows turn with the toe of the beach.
    origin = Vector(pos("W07"))
    ring = rings("water_park",15)[0]
    line = [Vector(bl_xyz(*p,origin.z))-origin for p in ring[26:81]]
    stations = [0.]
    for a,c in zip(line,line[1:]):
        stations.append(stations[-1]+(c-a).length)
    def sample(s):
        s = min(max(s,0),stations[-1])
        i = next(i for i,t in enumerate(stations[1:]) if t>=s)
        return line[i].lerp(line[i+1],(s-stations[i])/(stations[i+1]-stations[i]))
    b = Parts()
    # The lake-facing edge runs from survey vertex 22 back through 0,
    # wrapping to 89. Offset the scallops toward the dry beach only.
    shore = [Vector(bl_xyz(*q,origin.z+.325))-origin for q in ring[22::-1]+ring[-2:88:-1]]
    for i,p in enumerate(shore):
        tangent = (shore[min(len(shore)-1,i+1)]-shore[max(0,i-1)]).normalized()
        normal = UP.cross(tangent)
        w = -6.57-1.06*sin(.76*i)-.37*sin(1.59*i)
        row = b.add([p+normal*q for q in (w-1.28,w-.84,w-.53,w,-.6,-.39,.08)])
        if i:
            for j,mat in enumerate(("blue","foam","blue","azure","foam","blue")):
                b.face((last[j],row[j],row[j+1],last[j+1]),mat)
        last = row
    b.finish(col,"W07_Scalloped_Wave_Mural","W07",mats)
    b = Parts()
    sand = Mask([rings("water_park",k)[0] for k in (3,15)])
    count = 0
    for j in range(2):
        for i in range(int(stations[-1]/6.15)):
            s = 6+i*6.15+j*1.33
            tangent = (sample(s+4)-sample(s-4)).normalized()
            p = sample(s)-UP.cross(tangent)*(2.2+4.81*j)+UP*.31
            yaw = atan2(tangent.y,tangent.x)
            x,y,_ = origin+p
            if not sand(800+x/S,900-y/S) or footprint_gap((x,y),5.25,4.2,yaw)<2.35:
                continue
            canopy(b,p,5.25,4.2,yaw)
            for side in (-1,1):
                q = p+tangent*side
                b.box(q+UP*.29,(1.95,.65,.2),"ivory",yaw)
                b.box(q+UP*.146,(1.56,.49,.24),"plank",yaw)
            count += 1
    b.finish(col,"W07_Twin_Row_Peaked_Canopies","W07",mats)["canopies"] = count


def commercial(col,mats):
    yaw = -39.9*pi/180
    b = Parts()
    # Open centre bay plus two changes of direction, as seen from the
    # southern lawn. Return wings stay behind the south gate ramp.
    for x,y,w,angle,shop in [(-27,2.77,9,-.49,False),(-14,0,18,0,True),
                              (0,0,10,0,False),(15,0,20,0,True),
                              (31.55,3.13,14.6,.448,True),(41,6.29,6,0,False)]:
        piece = Parts()
        n = round(w/3.45)
        def free(cx,cy):
            p = (Vector(pos("W10"))+Matrix.Rotation(yaw,3,"Z") @
                 (Vector((x,y,0))+Matrix.Rotation(angle,3,"Z") @ Vector((cx,cy,0))))
            return route_gap(*p[:2])>2.59
        if shop:
            piece.box((0,.73,3.68),(w-.06,5.48,7.34),"wall")
            piece.box((0,.73,1.67),(w,5.62,3.41),"brick")
            piece.box((0,-2.11,3.35),(w,.24,.58),"frieze")
            piece.box((0,.65,3.81),(w+.12,8.34,.27),"plank")
            gable(piece,(0,.68,7.35),w+.6,7.75,2.13,"tile","plank")
            for s in (-1,1):
                piece.panel([(s*(w/2-.024),-2,7.29),(s*(w/2-.024),3.36,7.29),
                             (s*(w/2-.024),.68,9.41)][::s],"wall")
            for i in range(n):
                cx = ((i+.5)/n-.5)*w
                for h,d in ((1.51,2.71),(5.48,2.24)):
                    piece.box((cx,-2.09,h),(w/n-.41,.18,d),"glass")
                    for k in range(5):
                        piece.box((cx+(k/4-.5)*(w/n-.4),-2.21,h),(.071,.115,d+.11),"plank")
                    piece.box((cx,-2.235,h+.53),(w/n-.26,.114,.086),"plank")
        for i in range(n+1):
            cx = (i/n-.5)*w
            for cy in (-3.35,3.35):
                if free(cx,cy) and (shop or abs(cx)>2.35):
                    piece.post(cx,cy,4.19,.154,"plank")
                    piece.post(cx,cy,.46,.23,"stone")
                    piece.rod((cx,cy,3.05),(cx+.64,cy,3.78),.088,"wood")
            piece.box((cx,0,3.81),(.19,7.39,.258),"wood")
        if shop:
            # Lean-to verandah fronts below the upper windows.
            piece.panel([(-w/2,-4.16,3.94),(w/2,-4.16,3.94),
                         (w/2,-1.97,4.45),(-w/2,-1.97,4.45)],"tile")
            piece.box((0,-4.16,3.91),(w,.196,.18),"plank")
        else:
            gable(piece,(0,0,4.14),w+.86,8.28,2.12,"slate","plank")
        b.append(piece,Vector((x,y,0)),angle)
    b.finish(col,"W10_Folded_Ridge_Commercial_Arcade","W10",mats,yaw,.012)


def resort(col, mats, rng):
    # Trim the western corner of the map mask along the sports hall frontage
    # and the commercial arcade. A continuous coping hides the lawn edge.
    b = Parts()
    edge = resort_ramp(col,mats,"N","WATERPARK_GATE","WATERPARK_TERRACE_N",7.9)
    edge += [(903,452),(866,522),(868,572),(930,649),(984,704)]
    edge += resort_ramp(col,mats,"S","WATERPARK_SOUTH_GATE","WATERPARK_TERRACE_S",8.4)
    edge += [(1031,763),(1058,779),(1107,792),(1164,812),(1224,773)]
    edge += rings("water_park")[0][21:23]
    edge += [(1317,463),(1282,458)]  # continuous terrace below W05's north lip
    edge += rings("water_park")[0][23:25]
    edge += [(1005,387),(984,394)]
    origin = bl_xyz(1100,569,RESORT_LEVEL)
    mapped_surface(b,edge,origin,0,"deck")
    top = list(b.faces[0])
    bottom = b.add((x,y,-.93) for x,y,z in list(b.verts))
    b.join([bottom[j] for j in top],top,"ivory")
    b.face([bottom[j] for j in reversed(top)],"stone")
    b.finish(col,"Water_Park_Pool_Terrace",origin,mats)
    for i,(u,v,a) in enumerate(((999,391,.32),(907,621,-.69))):
        b = Parts()
        for j in range(5):
            b.box((0,j*.43,(j+1)*.068),(8.64,.46,(j+1)*.136),"granite")
        b.finish(col,"Resort_Access_Steps_%d"%i,bl_xyz(u,v),mats,pi+a if i==0 else a)
    # The SVG-derived pool masks are ordered back to front, as on the map.
    def basin(code, name, indices, level, color):
        b = Parts()
        for i in indices:
            mapped_surface(b, rings("water_park",i)[0], pos(code), level, color,
                           None if code=="W07" else "white")
        b.finish(col, code+"_"+name, code, mats)

    basin("W07","Wave_Lagoon",[2,4],.172,"wave")
    basin("W07","Beach_Apron",[3,15],.296,"sand")
    basin("W08","Splash_Basin",[10],.255,"pool")
    basin("W03","Floating_Course_Basin",[11],.24,"pool")
    basin("W12","Surf_Rider",[1],.31,"blue")
    b = Parts()
    # Centreline follows the three interrupted blue strips around the fort.
    centres = [(970,446),(987,449),(1006,459),(1019,478),(1019,501),(1012,522),
               (1000,549),(997,572),(1003,606),(1004,630),(994,649),(980,661),
               (955,663),(936,660),(922,643),(912,611),(886,573),(879,550),
               (883,526),(899,502),(918,481),(943,456)]
    path = [Vector(bl_xyz(u,v,RESORT_LEVEL+.105))-Vector(pos("W13")) for u,v in centres]
    left, right = [], []
    for i,p in enumerate(path):
        tangent = (path[(i+1)%len(path)]-path[i-1]).normalized()
        normal = UP.cross(tangent)*3.32
        left.append(p+normal)
        right.append(p-normal)
    b.join(b.add(right),b.add(left),"blue")
    # Two actual crossings over the lazy river. Break the coping and keep
    # floating rings out from under the approach slabs.
    def near_crossing(p):
        x,y,_ = Vector(pos("W13"))+p
        return route_gap(x,y)<2.75
    for bank in (left,right):
        for p,q in zip(bank,loop(bank)[1:]):
            run = []
            for f in samples(24):
                pt = p.lerp(q,f)
                if near_crossing(pt):
                    if len(run)>1:
                        b.path(run,.26,"white",9)
                    run = []
                else:
                    run.append(pt)
            if len(run)>1:
                b.path(run,.26,"white",9)
    for i in range(0,len(path),2):
        p = path[i]+UP*.14
        if near_crossing(p):
            continue
        b.path(loop([p+polar(.68,a) for a in around(22)]),.185,RAINBOW[i%5],8,False)
    b.finish(col,"W13_Lazy_River","W13",mats)
    x,y = NODES["WATERPARK_TERRACE_NW"]
    u,v = NODES["WATERPARK_TERRACE_MID"]
    crossing = Parts()
    for start,end in [(0.,18.5),(33.,53.5)]:
        for j,along in enumerate((start,start+3.8,end-3.8,end)):
            height = .235 if j in (1,2) else 0.
            row = crossing.add([(along,-2.25,-.1),(along,2.25,-.1),
                                (along,2.25,height),(along,-2.25,height)])
            if j:
                crossing.join(last,row,"wood")
            else:
                crossing.face(row[::-1],"wood")
            last = row
        crossing.face(last,"wood")
    crossing.finish(col,"W13_River_Crossings",(x,y,RESORT_LEVEL),mats,atan2(v-y,u-x))

    beach(col,mats)
    wave_buildings(col,mats)
    commercial(col,mats)

    b = Parts()
    for i in range(16):
        b.box(((i-7.5)*3.63,2.5*sin(i),.55),(3.12,3.23,.51),RAINBOW[i%6])
    for x in (-17,0,17):
        b.path([(x+4*cos(a),0,.55+4*sin(a)) for a in [pi*t for t in samples(16)]],
               .41,"orange",10)
    b.finish(col,"W03_Obstacle_Rafts","W03",mats)

    b = Parts()
    for i,(x,y,h) in enumerate([(0,0,5.7),(-8,-4,3.9),(7,-5,4.63),
                                (5,-13,3.49),(-3,-17,2.95),(10,6,4.86),(-5,8,4.15)]):
        for s in [-1,1]:
            for t in [-1,1]:
                b.post(x+s*2,y+t*2,h+2.78,.139,"rose")
            b.box((x,y+s*2,h+1),(4,.1,.13),"white")
            for k in range(-4,5):
                b.post(x+.44*k,y+s*2,h+1,.04,"white",h)
        b.box((x,y,h),(4.7,4.7,.32),"blossom")
        if i:
            b.rod((x,y,h+2.66),(x,y,h+4.68),(3.66,.08),
                  ("rose","white")[i%2],8)
            b.path([(x,y,h),(x*.48,y*.48,(5.7+h)/2),(0,0,5.7)],.83,"rose",8)
            direction = Vector((x,y,0)).normalized()
            b.path([Vector((x,y,.78+(h-.53)*(.5+.5*cos(pi*t))))+
                    direction*(2+7*t)+direction.cross(UP)*(1.37*sin(2*pi*t))
                    for t in samples(21)],.73,"rose" if i%2 else "petal",12,False)
            # White merlons, corner spires and spiral pink chute bands.
            for s in (-1,1):
                for k in range(5):
                    b.box((x-1.78+.89*k,y+s*1.98,h+1.23),(.47,.22,.35),"white")
                b.post(x+s*2,y+2,h+3.52,(.46,.024),"rose",h+2.7,10)
            for j in range(2,20,3):
                def chute(t):
                    return (Vector((x,y,.78+(h-.53)*(.5+.5*cos(pi*t))))+
                            direction*(2+7*t)+direction.cross(UP)*(1.37*sin(2*pi*t)))
                b.rod(chute((j-.28)/21),chute((j+.28)/21),.757,"white",12)
    # Tipping bucket with an open mouth, pivot, bands and a falling sheet.
    b.rod((-2.6,0,9.43),(2.6,0,9.43),.14,"steel")
    for x in (-2.4,2.4):
        b.post(x,0,9.52,.13,"white",5.7)
    base, lip = Vector((0,1.18,8.71)), Vector((0,-1.36,10.39))
    direction = (lip-base).normalized()
    b.path([base,lip],[1.14,1.84],"blossom",24,False)
    b.rod(base-.025*direction,base,1.14,"blossom",24)
    for f in (.12,.86,1):
        a = base.lerp(lip,f)
        b.rod(a-.08*direction,a+.08*direction,1.2+.7*f,"white",24)
    for i in range(19):
        x = rng.uniform(-.91,.91)
        b.path([(x,-2.18-1.65*t,8.95-8.59*t*t) for t in samples(9)],
               rng.uniform(.035,.113),"surf" if i%3 else "pool",5)
    b.finish(col,"W08_Tipping_Bucket_Fort","W08",mats)
    canopy_row = Parts()
    for i in range(5):
        angle = (i-2)*.224
        canopy(canopy_row,(30*sin(angle),-15-30*cos(angle),.26),
               6.24,6.86,angle,"cream",3.36)
    canopy_row.finish(col,"W08_Ivory_Tensile_Shades","W08",mats)
    # Ribbed barrel vault along the east bank of the lazy river. Keep
    # the channel itself free between two rows of supports.
    tunnel = Parts()
    for i,t in enumerate(samples(32)):
        a = -.38+.83*t
        p = Vector(bl_xyz(1067-70*cos(a),570+70*sin(a),RESORT_LEVEL))-Vector(pos("W08"))
        normal = polar(1,-a)
        vault = [p+normal*(4.53*cos(pi*f))+UP*(3.16+2.11*sin(pi*f)) for f in samples(14)]
        row = tunnel.add(vault)
        if i:
            tunnel.join(last,row,"slate",False,True)
        if i%4==0:
            tunnel.path(vault,.082,"steel",7)
            for q in (vault[0],vault[-1]):
                tunnel.rod(q-UP*3.16,q,.124,"white")
        last = row
    tunnel.finish(col,"W08_Lazy_River_Tunnel","W08",mats)

    hall(col,mats,"W14",9.5,5,3,-.35)
    tornado(col,mats)
    flumes(col,mats)


def aviary(col, mats):
    """04:30 profile: a tall straight drum, curved cap and open lantern.

    The +X bay is aligned with PET_AVIARY_HUB. Leave the sill, both mesh
    layers and the first ring open there, including under the timber porch.
    """
    b = Parts()
    hub = CONTRACT["nav_graph"]["nodes"]["PET_AVIARY_HUB"]
    eye = Vector(pos("P15"))
    approach = Vector(bl_xyz(hub["u"],hub["v"])) - eye
    yaw = atan2(approach.y,approach.x)
    radius, spring, rise = 16.5, 10.8, 8.6
    profile = [(radius,h) for h in (.08,3.2,5.74,8.27,spring)]
    profile += [(radius*cos(t),spring+rise*sin(t)) for t in
                [1.47*i/16 for i in range(1,17)]]
    for i,a in enumerate(around(24)):
        a += pi/24
        b.path([polar(r,a,h) for r,h in profile],.116,"steel",9)
        b.rod(polar(radius,a,-.17),polar(radius,a,.48),.29,"stone",10)
        if i%3==0:
            b.rod(polar(radius,a,6.9),polar(radius+1.68,a,0),.103,"steel")
    for i,(r,h) in enumerate(profile):
        if i>4 and i%3 and i!=20:
            continue
        gap = pi/24 if i==0 else 0
        arc = [polar(r,gap+(tau-2*gap)*t,h) for t in samples(120)]
        b.path(arc,.16 if i in (0,4) else .085,"steel",8,False)
    # Physical open-wire net, avoiding alpha-sorted transparent panels.
    for i,a in enumerate(around(168)):
        start = 1 if min(i,168-i)<4 else 0
        b.path([polar(r-.036,a,h) for r,h in profile[start:]],.013,"ink",3,False)
    net = [(radius, .65*i) for i in range(1,17)]
    net += [(radius*cos(t), spring+rise*sin(t)) for t in [1.46*i/23 for i in range(1,24)]]
    for r,h in net:
        gap = pi/24 if h<3.2 else 0
        b.path([polar(r-.046,gap+(tau-2*gap)*t,h) for t in samples(168)],
               .012,"ink",3,False)
    for a in around(12):
        b.rod(polar(1.65,a,19.32),polar(1.65,a,20.15),.062,"steel")
    b.rod((0,0,20.12),(0,0,20.78),(1.93,.14),"steel",16)
    b.post(0,0,21.46,.065,"brass",20.56)
    b.ball((0,0,21.21),(.23,)*3,"brass")
    # Recess the porch into the aviary approach, leaving the 3-way junction clear.
    retreat = polar(-5.7,yaw)
    b.finish(col,"P15_Aviary_Steel_Mesh_Dome","P15",mats,yaw).location += retreat

    b = Parts()
    for y in (-1.79,1.79):
        b.box((17.55,y,1.31),(4.59,.15,2.58),"wood")
        for x in (15.32,17.55,19.78):
            b.post(x,y,3,.15)
    b.box((17.55,0,.074),(5.1,4,.14),"wood")
    b.box((19.83,0,2.72),(.23,3.9,.46),"red")
    for s in [-1,1]:
        b.panel([(14.84,0,3.96),(14.84,2.48*s,2.95),
                 (20.24,2.48*s,2.95),(20.24,0,3.96)][::-s],"tile")
        b.box((17.54,2.47*s,2.92),(5.5,.19,.25),"wood")
        b.ball((20,1.51*s,2.11),(.2,.2,.34),"red")
    for k in range(72):
        a = k*tau/72
        b.box(polar(10.66,a,.061),(2.39,.958,.13),"wood",a)
    b.box((13.56,0,.062),(4.83,2.39,.13),"wood")
    b.oval((0,0,.13),8.6,8.6,.34,"grass")
    for i,a in enumerate(around(7)):
        x,y,z = polar(5.83,a)
        b.rod((x,y,0),(x+.72,y,6+i%3),(.28,.097),"bark")
        for j in range(3):
            p = Vector((x+.61,y,3.3+j))
            q = p+polar(2,a+j*2,.9)
            b.rod(p,q,(.09,.046),"bark")
            color = ("coral","blue","sun","emerald")[(i+j)%4]
            b.ball(q+UP*.18,(.29,.135,.18),color)
            b.ball(q+Vector((.21,0,.34)),(.126,)*3,color)
            b.rod(q+Vector((.31,0,.36)),q+Vector((.48,0,.33)),(.069,.012),"sun")
            b.rod(q+UP*.184,q+Vector((-.59,0,-.06)),(.098,.03),"blue")
    b.finish(col,"P15_Walk_In_Vestibule_and_Roosts","P15",mats,yaw).location += retreat


def pavilion(col, mats, code):
    b = Parts()
    if code=="G14":
        for a in around(6):
            b.rod(polar(3.84,a,-1.72),polar(3.84,a,.29),.216,"plank",10)
        b.post(0,0,.35,4.39,"plank",.106,6)
    else:
        b.post(0,0,.35,4.39,"granite",-1.08,6)
    b.post(0,0,.46,3.94,"wood",.32,6)
    for i,a in enumerate(around(6)):
        p,q = polar(3.32,a),polar(3.32,a+pi/3)
        b.rod(p+UP*.35,p+UP*4.27,.17,"red",12)
        b.rod(p+UP*.39,p+UP*.74,.26,"stone",10)
        b.rod(p+UP*3.87,q+UP*3.87,.2,"wood",8)
        for s in (1,-1):
            b.rod(p+UP*3.38,p+UP*4.08+polar(1.15,a+s*pi/2),.112)
        b.ball(p+UP*3.26+polar(.49,a),(.217,.217,.345),"red")
        if i not in (2,5):
            center = (p+q)*.5
            b.box(center+UP*.91,(3.32,.59,.139),"wood",a+pi/6+pi/2)
            for t in samples(9):
                pt = p.lerp(q,t)
                b.path([pt+UP*.44,pt+UP*.99,pt*1.115+UP*1.5],.043,"red",6)
            b.rod(p*1.115+UP*1.5,q*1.115+UP*1.5,.073)
        # Lift only the six hips and let the tile fields dip between them.
        last = None
        for k,t in enumerate(samples(14)):
            edge = polar(4.94,a).lerp(polar(4.94,a+pi/3),t)
            profile = [edge*f + UP*(4.12+2.97*(1-f)**2.18+
                       .85*abs(2*t-1)**3*f**4) for f in [.032+.968*u for u in samples(10)]]
            row = b.add(profile)
            if k:
                b.join(last,row,"reeds" if code=="G14" else "tile",False,True)
                b.rod(prev,profile[-1],.095,"wood")
            b.path(profile,.095 if k==0 else .034,"wood" if code=="G14" else "steel",6)
            if not k:
                b.path([profile[-2],profile[-1],edge*1.079+UP*5.46],.113,"steel",8)
            last, prev = row, profile[-1]
    b.post(0,0,7.63,(.275,.06),"brass",6.63,10)
    b.ball((0,0,7.29),(.216,)*3,"brass")
    yaw = 0
    if code=="G14":
        # Align the open side between posts 2 and 3 with the shore.
        shore = Vector((*NODES["PET_G14_SHORE"],GROUND_Z))-Vector(pos(code))
        angle = atan2(shore.y,shore.x)
        yaw = angle-5*pi/6
        walk = Parts()
        left = polar(1,angle+pi/2)
        length = shore.length-2.8
        for i in range(28):
            f = (i+.5)/28
            p = polar(2.8+length*f,angle,.378-.369*f)
            walk.box(p,(length/28-.006,3.27,.145),"plank",angle)
        for sign in (-1,1):
            railing = []
            for f in samples(4):
                p = polar(3.12+(length-.62)*f,angle,.398-.359*f)+left*1.52*sign
                walk.rod(p-UP*2.05,p+UP*1.18,.105,"plank")
                railing.append(p+UP*1.04)
            walk.path(railing,.077,"plank")
        walk.finish(col,"G14_Shore_Spur","G14",mats)
    b.finish(col,code+"_Flying_Eaves_六角攒尖亭",code,mats,yaw)


def pergola(col,mats,rng):
    b = Parts()
    def bay(t,s,h):
        a = t*.86
        return Vector(((44.2+s)*sin(a),44.2-(44.2+s)*cos(a),h))
    for s in (-1.94,1.94):
        b.path([bay(t-.5,s,3.31) for t in samples(38)],.155,"wood",8)
        for t in samples(12):
            point = Vector(pos("G06"))+Matrix.Rotation(.72,3,"Z") @ bay(t-.5,s,0)
            if route_gap(*point[:2])<.86:
                continue
            b.rod(bay(t-.5,s,0),bay(t-.5,s,3.48),.158)
            b.rod(bay(t-.5,s,0),bay(t-.5,s,.48),.26,"brick")
            for d in [-1,1]:
                b.rod(bay(t-.5,s,2.62),bay(t-.5+d*.021,s,3.3),.077)
    for i,t in enumerate(samples(52)):
        t -= .5
        b.rod(bay(t,-2.5,3.45),bay(t,2.5,3.45),.111,"wood",6)
        for j in range(7):
            s = (-2.29,2.29)[j] if j<2 else rng.uniform(-2.23,2.23)
            c = bay(t,s,3.62)
            b.ball(c,(.87,.71,.41),rng.choice(["moss","fern","olive"]),1,.23)
            p = c-UP*.13
            length = rng.uniform(1.16,1.82) if abs(s)>1.75 else rng.uniform(.44,.96)
            if route_gap(*(Vector(pos("G06"))+Matrix.Rotation(.72,3,"Z") @ p)[:2])<1.6:
                length = min(length,1.03)
            for k in range(5):
                f = k/5
                r = .214-.14*f
                b.ball(p+Vector((.08*sin(i+j+k),.07*cos(k),-length*f)),
                       (r,r,length*.215),"violet" if k<3 else "lilac",1,.14)
    b.finish(col,"G06_Wisteria_Pergola_38m","G06",mats,.72)


def theater(col,mats,code,r):
    b = Parts()
    sea = code=="P03"
    b.oval((0,0,.45),.64*r,.425*r,.49,"ivory")
    b.oval((0,0,.49),.59*r,.38*r,.12,"pool" if sea else "wood")
    for i in range(6):
        rad,h = r*(.59+i*.079),.49+i*.461
        for j,t in enumerate(samples(36)):
            if j%12==0:
                continue
            angle = pi*(1.025+.95*t)
            b.box(polar(rad,angle,h*.5),(.0789*r,rad*.082,h),"granite",angle)
            b.box(polar(rad,angle,h+.08),(.043*r,rad*.079,.16),
                  ("blue" if sea else "red") if i%2 else "ivory",angle)
    for i in range(5):
        a = pi*(1+i/5)
        b.rod(polar(r*1.07,a),polar(r*1.10,a,8.98),.131,"silver")
        if not i:
            b.rod((r*1.07,0,0),(r*1.1,0,8.98),.131,"silver")
        last = None
        for j,t in enumerate(samples(12)):
            angle = a+pi*t/5
            pts = [polar(r*(.48+.62*f-.064*sin(pi*t)),angle,
                        6.39+2.58*f-1.67*sin(pi*t)+.84*sin(pi*f)) for f in samples(7)]
            row = b.add(pts)
            if j:
                b.join(last,row,"white",False,True)
            else:
                b.path(pts,.085,"silver",6)
            last = row
    b.finish(col,code+"_Tensile_Amphitheatre",code,mats,.62 if sea else 0)


def open_rails(b,points,origin,heights=(.51,1.04),yaw=0,gap=2.35,mat="plank"):
    """Split fences at every route, preserving the full gate throat even
    where a lane crosses obliquely. Distances are measured in world metres."""
    rot = Matrix.Rotation(yaw,3,"Z")
    posts = set()
    for a,c in zip(points,points[1:]):
        length = (c-a).length
        mid = Vector(origin)+rot @ ((a+c)*.5)
        # Distance to the union of route segments is 1-Lipschitz.
        if route_gap(mid.x,mid.y)<gap+length*.5+.105:
            continue
        for p in (a,c):
            if tuple(p) in posts:
                continue
            posts.add(tuple(p))
            b.rod(p-UP*.15,p+UP*(heights[-1]+.12),.091,mat,8)
            b.rod(p+UP*(heights[-1]+.09),p+UP*(heights[-1]+.155),.109,mat)
        for z in heights:
            b.rod(a+UP*z,c+UP*z,.061,mat)


def pet_deck(col,mats):
    # The three rectangular projections and the stage wing are present in
    # the original 41-point survey. Clip real board ends against that outline.
    yaw = .57
    origin = Vector(pos("G01"))
    rot = Matrix.Rotation(-yaw,3,"Z")
    edge = [rot @ (Vector(bl_xyz(*uv))-origin) for uv in rings("decks",1)[0]]
    b = Parts()
    lo,hi = min(p.y for p in edge),max(p.y for p in edge)
    n = round((hi-lo)/.196)
    for i in range(n):
        y = lo+(hi-lo)*(i+.5)/n
        cuts = sorted(a.x+(y-a.y)*(c.x-a.x)/(c.y-a.y) for a,c in zip(edge,edge[1:])
                      if (a.y>y)!=(c.y>y))
        for x1,x2 in zip(cuts[::2],cuts[1::2]):
            if x2-x1<.017:
                continue
            steps = int((x2-x1)/5.4)+1
            for j in range(steps):
                x = x1+(x2-x1)*(j+.5)/steps
                b.box((x,y,.081),((x2-x1)/steps-.009,(hi-lo)/n-.006,.063),
                      "plank" if (i+3*j)%9 else "wood")
    for i,(a,c) in enumerate(zip(edge,edge[1:])):
        if i<8 or i in (11,12,13,14,15,38,39):
            continue
        run = [a.lerp(c,t)+UP*.11 for t in samples(1+int((a-c).length/1.75))]
        open_rails(b,run,origin,yaw=yaw)
        for p in run[:-1]:
            b.rod(p-UP*1.97,p,.153,"plank")
        for j in range(1,1+int((a-c).length/.39)):
            p = a.lerp(c,j/(1+int((a-c).length/.39)))
            if route_gap(*(origin+rot.transposed() @ p)[:2])>3.41:
                b.rod(p+UP*.11,p+UP*1.18,.036,"plank",5)
    b.finish(col,"G01_Three_Overlooks_Timber_Plaza","G01",mats,yaw)

    b = Parts()
    for x,y in ((-14,4.5),(-10,4.5),(-6,4.5),(.5,10.5),(5.6,10.5)):
        b.post(x,y,3.17,.061,"plank")
        b.post(x,y,.26,.31,"steel",.12)
        for a in around(10):
            q = Vector((x,y,2.5))
            b.panel([q+UP*.68,q+polar(1.88,a),q+polar(1.88,a+pi/5)],"wood")
            b.rod(q+UP*.68,q+polar(1.88,a),.025,"plank")
        b.post(x,y,.82,.69,"wood",.76,16)
        b.post(x,y,.78,.09,"steel",.22)
        for a in around(4):
            p = Vector((x,y,.54))+polar(1.03,a+.4)
            b.box(p,(.51,.52,.08),"plank",a+.4)
            b.rod(p-UP*.45,p,.061,"steel")
    for x,color in ((1.67,"azure"),(5.73,"rose")):
        b.box((x,-1.38,1.62),(4.04,3.46,3.03),color)
        b.box((x,-1.38,4.58),(.126,4.36,.113),"ivory")
        b.panel([(x+2.03,-3.1,3.04),(x,-3.1,4.57),(x-2.03,-3.1,3.04)],color)
        # Paired gables face the water.
        b.panel([(x-2.03,.59,3.04),(x,.59,4.57),(x+2.03,.59,3.04)],color)
        for s in (-1,1):
            b.panel([(x,-3.43,4.57),(x+s*2.12,-3.43,3.04),
                     (x+s*2.12,.76,3.04),(x,.76,4.57)][::s],"red")
            b.rod((x,.76,4.57),(x+s*2.12,.76,3.04),.096,"white")
            b.post(x+s*1.93,.41,3.13,.104,"ivory")
        b.box((x,.41,1.48),(2.16,.11,2.51),"glass")
        for dx in (-1.08,0,1.08):
            b.box((x+dx,.497,1.49),(.09,.09,2.57),"white")
        b.box((x,.494,1.94),(2.18,.094,.085),"white")
        b.ball((x,.687,3.52),(.27,.11,.27),"ivory")
    stage = Parts()
    stage.box((0,0,.19),(10.94,7.81,.16),"red")
    stage.box((0,0,.281),(10.64,7.55,.04),"coral")
    stage.box((0,-3.74,1.42),(10.77,.19,2.56),"red")
    for x in (-5.18,5.18):
        stage.post(x,-3.52,3.6,.135,"brass")
        for h in (1.27,2.12,2.97):
            stage.ball((x,-3.42,h),(.31,.31,.41),"coral")
    b.append(stage,Vector((55.66,-.69,0)),-.76)
    b.finish(col,"G01_Fairy_Cottage_Umbrellas_and_Carpet_Stage","G01",mats,yaw)


def woodland_houses(col,mats):
    # The A-frame straddles the bank: carry the outer eave on timber piles.
    b = Parts()
    for x in (-3.52,3.52):
        for y in (-3.07,0,3.07):
            b.post(x,y,.35,.165,"plank",-2.14)
    b.box((0,0,.205),(8.34,7,.31),"wood")
    for s in (-1,1):
        b.panel([(-3.7,s*3,.35),(3.7,s*3,.35),(0,s*3,7.38)][::-s],"wall")
        for j in range(6):
            y = (j-2.5)*1.14
            b.panel([(0,y-.571,7.62),(s*4,y-.571,.33),(s*4,y+.571,.33),
                     (0,y+.571,7.62)][::s],"white")
            b.rod((0,y-.56,7.63),(s*4,y-.56,.33),.061,"mistgrey")
        b.box((0,s*3.04,1.87),(3.14,.108,3),"lightglass")
        for dx in (-1.55,0,1.55):
            b.box((dx,s*3.12,1.87),(.093,.126,3.1),"white")
        b.box((0,s*3.12,2.46),(3.14,.126,.081),"white")
    b.finish(col,"Feimili_White_Folded_A_Frame",bl_xyz(582,1062),mats,-.89)
    b = Parts()
    b.ball((0,0,-.5),(6.3,5.1,1.55),"loam",3,.057)
    b.post(0,0,5.47,(2.22,1.19),"wall",.8,8)
    b.post(0,0,5.64,1.44,"azure",5.26,12)
    b.post(0,0,6.67,(1.68,.061),"blue",5.62,10)
    b.box((0,1.93,1.91),(1.16,.45,1.89),"plank")
    hub = Vector((0,2.49,4.39))
    b.rod((0,0,4.39),hub,.16,"steel")
    for a in around(4):
        a += .59
        v = Vector((cos(a),0,sin(a)))
        w = Vector((-sin(a),0,cos(a)))
        b.rod(hub,hub+v*2.88,.072,"white")
        b.panel([hub+v*.73,hub+v*2.83,hub+v*2.83+w*.71,hub+v*.73+w*.27],"azure")
        for i in range(6):
            b.rod(hub+v*(.78+.38*i),hub+v*(.78+.38*i)+w*(.27+.083*i),.033,"white",5)
    b.ball(hub,(.28,)*3,"white")
    origin = bl_xyz(552,906)
    open_rails(b,loop([Vector((7.92*cos(a),6.59*sin(a),0)) for a in around(28)]),origin)
    b.finish(col,"Feimili_Blue_White_Windmill",origin,mats)


def swan_walk(col,mats):
    # The shallow lake is concave. Use a closed interpolating spline to turn
    # around the northern inlet and the small eastern bay, without cutting
    # across the central rocks or the bridge to the west.
    origin = Vector(pos("P08"))
    controls = [Vector(bl_xyz(u,v))-origin for u,v in (
        (709,945),(723,927),(731,916),(731,904),(746,896),(763,899),
        (763,911),(780,926),(778,942),(768,949),(770,964),(752,979),
        (736,978),(726,972),(712,968))]
    pts = []
    for i,a in enumerate(controls):
        p,c,d = (controls[k%len(controls)] for k in (i-1,i+1,i+2))
        for t in samples(12)[:-1]:
            pts.append(a+.5*t*((c-p)+t*((2*p-5*a+4*c-d)+t*(-p+3*a-3*c+d))))
    b = Parts()
    sides = [[],[]]
    for i,p in enumerate(pts):
        normal = UP.cross(pts[(i+1)%len(pts)]-pts[i-1]).normalized()
        for j,s in enumerate((-1,1)):
            sides[j].append(p+normal*(1.46*s)+UP*.17)
    low,high = [[b.add([p+UP*h for p in side]) for side in sides] for h in (-.15,0)]
    b.join(high[0],high[1],"wood")
    b.join(low[1],low[0],"plank")
    b.join(low[0],high[0],"plank")
    b.join(high[1],low[1],"plank")
    for j,side in enumerate(sides):
        b.path(loop(side),.124,"plank",7,False)
        for p in side[::4]:
            b.rod(p-UP*1.96,p,.135,"plank")
        for i in range(0,len(pts),4):
            if i in (0,44,96,120,160):
                continue
            open_rails(b,[side[i],side[(i+4)%len(pts)]],origin,(.56,1.03))
    # A sheltered section occupies just the east and south arc.
    for i in range(70,145):
        p,q = sides[0][i],sides[1][i]
        ridge = (p+q)/2+UP*4.25
        line = [p+(p-q)*.17+UP*3.05,ridge,q+(q-p)*.17+UP*3.05]
        row = b.add(line)
        if i>70:
            b.join(row,last,"reeds",False)
            b.rod(prev,ridge,.119,"wood")
        if (i-70)%5==0 or i==144:
            b.path(line,.106,"wood")
            for pt in (p,q):
                if route_gap(*(origin+pt)[:2])>2:
                    b.rod(pt,pt+UP*3.36,.121,"plank")
                    b.rod(pt+UP*2.51,ridge,.087,"wood")
        last,prev = row,ridge
    b.finish(col,"P08_Swan_Lake_Ring_and_Curved_Gallery","P08",mats)
    rng = random.Random(756)
    b = Parts()
    for i in range(39):
        a = i*2.39996
        r = 4.53*sqrt(i/39)
        h = (4.91-r*.78)*rng.uniform(.72,1.14)
        b.ball((r*cos(a)-.82,r*sin(a)*.69,-.91+h*.36),
               (rng.uniform(.64,1.44),rng.uniform(.52,1.23),h*.74),
               "ochre" if i%5 else "shale",2,.25,a)
    b.finish(col,"P08_Yellow_Stone_Rockery","P08",mats)


def swans(col,mats):
    origin = pos("P08")
    swan_walk(col,mats)
    # Use the actual terrain water sheet, with no duplicate coplanar overlay.
    for i,(x,y,a) in enumerate([(-7,-2,-.2),(-6,-3.5,.25),(1,-6,2.3),(3,-5,2.1),(2,7,3)]):
        b = Parts()
        color = "ink" if i in (1,2) else "white"
        b.ball((0,0,.16),(.75,.33,.31),color,3)
        for s in (-1,1):
            b.ball((-.12,s*.233,.301),(.566,.138,.26),color)
            b.rod((-.26,s*.234,.325),(-.87,s*.19,.56),(.13,.015),color)
        b.path([(.42,0,.22),(.6,0,.45),(.51,0,.71),(.43,0,.93),(.5,0,1.09),(.68,0,1.12)],
               [.17,.114,.094,.085,.092,.096],color,10)
        b.ball((.7,0,1.115),(.161,.111,.112),color)
        b.rod((.824,0,1.108),(1.031,0,1.051),(.067,.02),"orange",9)
        for s in (-1,1):
            b.ball((.77,s*.093,1.15),(.024,)*3,"ink",1)
            b.path([(-.16-1.76*t,s*(.21+.53*t),.019) for t in samples(4)],.012,"surf",4)
        b.finish(col,"P08_Swan_%02d"%i,(origin[0]+x,origin[1]+y,WATER_Z+.026),mats,a)


def animal(col,mats,code,kind,index,x,y,yaw,assets,shift):
    origin = Vector(pos(code,.12))+shift
    at = (origin[0]+x, origin[1]+y, origin[2])
    name = f"{code}_{kind}_{index}"
    stem = {"alpaca":"ColabAI_alpaca","capybara":"ColabAI_capybara"}.get(kind)
    if stem:
        name = f"{stem}_{code}_{index}"
        if stem in assets:
            ob = instance(col,name,assets[stem],at,yaw)
        else:
            ob = import_ai3d_glb(stem,col,name,location=at,rotation_z=yaw,
                                 target_height_m=1.65 if kind=="alpaca" else .61)
            if ob is not None:
                # Both supplied TripoSR scans have their feet at min X.
                # Identify this asset revision to avoid turning future
                # conventionally oriented Y-up glTF replacements sideways.
                if len(ob.data.vertices)=={"alpaca":5998,"capybara":4997}[kind]:
                    ob.data.transform(Matrix.Rotation(-pi/2,4,"Y"))
                    points = [v.co for v in ob.data.vertices]
                    low = min(p.z for p in points)
                    height = max(p.z for p in points)-low
                    offset = Vector(((min(p.x for p in points)+max(p.x for p in points))/2,0,low))
                    target = 1.65 if kind=="alpaca" else .76
                    for p in points:
                        p[:] = (p-offset)*(target/height)
                    ob.data.update()
                if not ob.data.uv_layers:
                    apply_box_uv(ob.data)
                assets[stem] = ob.data
        if ob is not None:
            ob["poi_id"] = code
            return True
        name = f"{code}_{kind}_Sculpture_{index}"
    b = Parts()
    short = kind=="capybara"
    deer = kind=="deer"
    coat = "fur" if short else "white" if deer or index==0 else "cream"
    z = .34 if short else .864
    b.ball((0,0,z),(.537 if short else .688,.278,.283 if short else .373),coat,3,.061)
    if not short:
        b.rod((.402,0,z),(.7,0,1.417),(.238,.14),coat,12)
        b.ball((-.603,0,.93),(.182,.112,.094),coat)
    for s in (-1,1):
        for t in (-1,1):
            x = (.32 if short else .412)*s
            y = .164*t
            b.path([(x,y,z),(x+.06*s,y,z*.48),(x+.022,y,.068)],
                   [.108,.067,.044],coat,8)
            b.ball((x+.052,y,.05),(.092,.064,.048),"ink")
    head = Vector((.473,0,.473) if short else (.729,0,1.431))
    b.ball(head,(.251,.189,.195),coat)
    b.ball(head+Vector((.173,0,-.044)),(.166,.139,.118),"bronze" if short else "cream")
    b.ball(head+Vector((.317,0,-.031)),(.042,.069,.049),"ink")
    for s in (-1,1):
        b.ball(head+Vector((.113,s*.154,.059)),(.028,.028,.032),"ink")
        b.rod(head+Vector((-.065,s*.087,.135)),
              head+Vector((-.142,s*.172,.206 if short else .33)),(.068,.023),coat)
        if deer:
            b.path([head+Vector((-.1,s*.08,.14)),head+Vector((-.22,s*.19,.39)),
                    head+Vector((-.44,s*.29,.66))],[.035,.022,.008],"wood")
            for k in range(3):
                p = head+Vector((-.211-k*.064,s*(.19+.032*k),.39+k*.08))
                b.rod(p,p+Vector((.069,0,.192)),(.021,.006))
    b.finish(col,name,at,mats,yaw)
    return False


def paddock(col,mats,code,w,d,yaw=0):
    b = Parts()
    b.box((0,0,.052),(w,d,.12),"grass")
    corners = [Vector((s*w/2,t*d/2,0)) for s,t in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    for i,p in enumerate(corners):
        q = corners[(i+1)%4]
        for t in samples(max(3,round((p-q).length/2.17)))[:-1]:
            v = p.lerp(q,t)
            b.rod(v,v+UP*1.33,.089,"wood")
        for z in (.43,.89,1.17):
            b.rod(p+UP*z,q+UP*z,.056,"wood",6)
    y = d/2-1.89
    for x in (-1.62,1.62):
        for t in (-1,1):
            b.post(x,y+t*1.16,2.29,.122)
    gable(b,(0,y,2.24),4.5,3.34,.9,"straw","wood")
    b.box((.13,-d*.38,.36),(2.19,.56,.42),"wood")
    b.box((.13,-d*.38,.59),(2.02,.46,.07),"river")
    obj = b.finish(col,code+"_"+POI[code]["name"]+"_Paddock",code,mats,yaw)
    return clear_site(obj,w,d,yaw)


def jetty(col,mats,code,length,yaw):
    b = Parts()
    n = round(length/.32)
    for i in range(n):
        b.box(((i+.5-n/2)*length/n,0,.139),(length/n-.018,3.46,.21),"wood")
    for s in (-1,1):
        for t in samples(round(length/2.4)):
            b.post((t-.5)*length,s*1.58,1.37,.112,"wood",-1.41)
        for h in (.64,1.18):
            b.box((0,s*1.58,h),(length,.116,.108),"wood")
    b.finish(col,code+"_"+POI[code]["name"],code,mats,yaw)


def ranch(col,mats):
    origin = Vector(pos("P29"))
    b = Parts()
    b.oval((0,0,.098),38.6,20.45,.31,"track",144)
    b.oval((0,0,.132),34.25,16.35,.114,"dune",144)
    for rx,ry in ((38.26,20.16),(34.36,16.51)):
        path = [Vector((rx*cos(a),ry*sin(a),.1)) for a in around(136)]
        open_rails(b,loop(path),origin,(.37,.79,1.16),gap=2.36,mat="wood")
    for x,y in ((-23,2.6),(18,6.8)):
        assert footprint_gap(origin+Vector((x,y,0)),7.8,6.5,0)>2.25
        canopy(b,(x,y,.13),7.8,6.5,height=3.62)
    for x,y in ((-13,-6),(8,-6.1),(25,0)):
        b.post(x,y,3.44,.146,"plank")
        b.post(x,y,3.83,(3.03,.11),"reeds",2.67,32)
        for a in around(64):
            b.rod((x,y,3.79),Vector((x,y,2.54+.078*cos(a*11)))+polar(3.03,a),
                  (.013,.058),"straw",4)
        b.post(x,y,.67,.81,"wood",.52)
    for x,y,yaw,coat in ((-25,-5.86,.29,"fur"),(-21,-6,-.36,"cream"),
                         (14,-1.44,2.26,"bronze"),(25,6.62,2.94,"umber")):
        assert route_gap(origin.x+x,origin.y+y)>4.1
        pony = Parts()
        pony.ball((0,0,1.08),(.868,.333,.377),coat,3)
        pony.ball((-.564,0,1.12),(.374,.369,.407),coat,3)
        pony.path([(.39,0,1.14),(.65,0,1.48),(.804,0,1.759)],
                  [.311,.223,.137],coat,12)
        pony.path([(.31,0,1.389),(.503,0,1.69),(.79,0,1.889)],
                  [.085,.078,.052],"ink",9)
        pony.ball((.928,0,1.72),(.225,.153,.218),coat,3)
        pony.rod((.99,0,1.71),(1.226,0,1.452),(.172,.127),coat,10)
        pony.ball((1.23,0,1.44),(.144,.139,.099),"plank")
        pony.path([(-.8,0,1.28),(-1.01,0,1.06),(-1.06,.17,.419)],
                  [.074,.106,.064],"ink",9)
        for sign in (-1,1):
            pony.rod((.871,.087*sign,1.84),(.808,.15*sign,2.052),(.066,.013),coat)
            pony.ball((1.01,.143*sign,1.768),(.029,)*3,"ink")
            for end in (-1,1):
                u,v = end*.528+.049*sign,.209*sign
                pony.path([(u,v,1.142),(u+.098,v,.748),(u+end*.074,v,.468),
                           (u+.038,v,.166),(u+.068,v,.068)],
                          [.164,.096,.073,.045,.068],coat,8)
                pony.ball((u+.096,v,.061),(.116,.083,.069),"ink")
        b.append(pony,Vector((x,y,.135)),yaw)
    ring = b.finish(col,"P29_Sand_Equestrian_Oval_Open_Gates","P29",mats)
    ring["minimum_gate_width_m"] = 4.5

    # Tapered 9.35m 2-level timber watchtower calibrated to 5.jpg beside 14m Dawn Redwoods
    b = Parts()
    def post(s,t,h):
        r = 2.65-.135*min(h,6.4)
        return Vector((s*r,t*r,h))
    corners = [(-1,-1),(1,-1),(1,1),(-1,1)]
    for (s,t),(u,v) in zip(corners,loop(corners)[1:]):
        b.rod(post(s,t,0),post(s,t,6.4),(.23,.155),"plank",10)
        b.rod(post(s,t,6.4),post(s,t,8.38),.145,"plank",10)
        b.rod(post(s,t,-.19),post(s,t,.46),.33,"stone",8)
        for i in range(2):
            low,high = i*3.2,(i+1)*3.2
            b.rod(post(s,t,low),post(u,v,high),.105,"plank")
            b.rod(post(u,v,low),post(s,t,high),.105,"plank")
            b.rod(post(s,t,high),post(u,v,high),.155,"plank")
        for i in range(13):
            h = .42+i*.44
            a,c = post(s,t,h),post(u,v,h)
            if t==v==-1 and h<2.35:
                b.rod(a,a.lerp(c,.32),.15,"plank")
                b.rod(a.lerp(c,.68),c,.15,"plank")
            else:
                b.rod(a,c,.15,"plank")
        for h in (6.82,7.28,8.28):
            b.rod(post(s,t,h),post(u,v,h),.096,"wood")
    b.box((0,0,6.38),(3.85,3.85,.26),"plank")
    for i in range(30):
        a = i*pi/10
        b.box(polar(.88,a,.18+i*.208), (1.42,.34,.105),"wood",a)
    b.post(0,0,6.42,.155,"plank")
    gable(b,(0,0,8.36),4.38,4.28,1.02,"plank")
    for x in range(-10,11):
        for s in (-1,1):
            b.rod((x*.205,0,9.38),(x*.205,s*2.14,8.38),.036,"wood")
    b.finish(col,"P28_Tapered_Timber_Lookout","P28",mats,.19)
    railway(col,mats,origin)


def railway(col,mats,origin):
    # The parked consist follows the rail tangent at each bogie. Low rails
    # cross the approaches flush with the sleeper bed at the west throat.
    def at(x):
        return Vector((x,25-.0034*x*x,0))
    def angle(x):
        return atan2(-.0068*x,1)
    b = Parts()
    for s in (-1,1):
        b.path([at(x)+polar(s*.683,angle(x)+pi/2,.129) for x in range(-47,48)],.039,"steel",7)
    for i in range(-81,82):
        x = i*.574
        b.box(at(x)+UP*.063,(.164,1.92,.084),"plank",angle(x))
    b.finish(col,"P17_North_Ranch_Narrow_Gauge",origin,mats)["poi_id"] = "P17"

    train = Parts()
    for i in range(10):
        x = 15.47-4.48*i
        car = Parts()
        car.box((0,0,.62),(4.19,1.79,.28),"train")
        car.box((0,0,.826),(4.22,1.84,.135),"azure")
        for s in (-1,1):
            for dx in (-1.22,1.22):
                car.rod((dx,.56*s,.479),(dx,.82*s,.479),.321,"ink",16)
                car.rod((dx,.824*s,.479),(dx,.867*s,.479),.221,"silver",12)
                car.rod((dx,.857*s,.479),(dx,.892*s,.479),.107,"train",12)
            if i:
                car.box((0,.825*s,1.15),(4.12,.105,.61),"train")
                car.box((0,.886*s,1.38),(4.13,.053,.081),"ivory")
                for j in range(5):
                    car.post((j-2)*1.011,.824*s,2.62,.055,"white",1.3)
        if i:
            for j in range(4):
                cx = (j-1.5)*.99
                car.box((cx,0,1.17),(.63,1.45,.12),"wood")
                car.box((cx-.31,0,1.44),(.11,1.45,.62),"train")
            car.rod((1.97,0,.603),(2.58,0,.603),.098,"steel")
            car.box((0,0,2.66),(4.29,2.09,.17),"azure")
            car.box((0,0,2.54),(4.27,2.04,.103),"white")
        else:
            car.rod((-.59,0,1.39),(1.84,0,1.39),.635,"train",20)
            for j in range(4):
                dx = -.23+j*.674
                car.rod((dx,0,1.39),(dx+.074,0,1.39),.649,"brass",20)
            car.post(1.16,0,2.76,(.178,.293),"steel",1.8,12)
            car.box((-1.21,0,1.44),(1.68,1.73,1.17),"train")
            car.box((-1.21,0,2.31),(1.64,1.66,.86),"lightglass")
            car.box((-1.21,0,2.81),(1.96,2.09,.23),"azure")
            car.rod((1.83,0,1.42),(1.99,0,1.42),.239,"cream",18)
        assert footprint_gap(origin+at(x),4.33,2.1,angle(x))>2.25
        train.append(car,at(x),angle(x))
    # Locate the exported train pivot on the track, independently of P29.
    pivot = at(-4.69)
    train.verts = [tuple(Vector(v)-pivot) for v in train.verts]
    ob = train.finish(col,"P17_Blue_Sightseeing_Engine_and_Nine_Cars",origin+pivot,mats)
    ob["poi_id"],ob["car_count"] = "P17",10


def pet_islands(col,mats,rng):
    aviary(col,mats)
    pergola(col,mats,rng)
    pavilion(col,mats,"G14")
    theater(col,mats,"P03",13.5)
    theater(col,mats,"P19",22.5)
    swans(col,mats)
    for code,w,d,n,yaw in [("P05",13,8,3,-.8),("P16",11,6,3,-.77),
                           ("P20",15,7,4,-.7),("P22",17,7,5,.69),
                           ("P34",17,8,4,.75),("G07",7,4,3,.3)]:
        hall(col,mats,code,w,d,n,yaw)
    pet_deck(col,mats)
    woodland_houses(col,mats)
    for code,w,yaw in [("P06",26,-.14),("G12",23,1.4)]:
        jetty(col,mats,code,w,yaw)
    ranch(col,mats)
    b = Parts()
    b.post(0,0,.6,(2.8,2.51),"granite",0,32)
    b.post(0,0,2.1,.42,"wood")
    b.ball((0,0,3.37),(2.53,)*3,"moss",3)
    for i in range(410):
        z,a = (i+.5)/205-1, i*2.399963
        p = polar(2.51*sqrt(1-z*z),a,3.37+z*2.51)
        b.ball(p,(.318,)*3,("coral","rose","white","lilac","violet")[int((z+1)*6+sin(3*a))%5],1,.14)
    clear_site(b.finish(col,"G09_Floral_Topiary","G09",mats),5.6,5.6,0)

    imports = 0
    assets = {}
    for code,kind,w,d in [("G11","capybara",12,10),("G13","deer",13,10),
                          ("G15","alpaca",13,10),("G16","alpaca",13,10)]:
        shift = paddock(col,mats,code,w,d)
        for i,(x,y) in enumerate([(-2.94,-.76),(.39,.81),(2.72,-1.61)]):
            imports += int(animal(col,mats,code,kind,i,x,y,rng.uniform(-pi,pi),assets,shift))
    for code in ("P01","P02","P09","P10","P11","P12","P13","P14","P18","P21","P23",
                 "P24","P25","P26","P27","P30","P31","P32","P33","G02","G03","G05"):
        large = code in ("P18","P23","P24","P25","P26","P27")
        paddock(col,mats,code,14 if large else 9,12 if large else 8,.71)
    for code in ("P04","P07"):
        b = Parts()
        b.oval((0,0,.157),6.12,3.61,.26,"stone")
        b.oval((0,0,.19),5.81,3.31,.05,"river")
        for a in around(17):
            p = polar(1,a,.23)
            p.x *= 4.72
            p.y *= 2.42
            b.oval(p,.46,.35,.032,"fern",10)
            if code=="P07":
                b.ball(p+UP*.12,(.16,.16,.18),"rose",1)
        b.finish(col,code+"_"+POI[code]["name"],code,mats,-.73)
    b = Parts()
    b.box((0,0,1.67),(9,.43,3.34),"brick")
    for i in range(40):
        a = i*tau/40
        b.ball((1.94*sin(a)**3,-.24,1.81+.088*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))),
               (.2,)*3,"coral" if i%2 else "rose",1)
    b.finish(col,"G04_Love_Wall","G04",mats,.89)
    b = Parts()
    for a in around(12):
        b.box(polar(5,a,.58),(1,2.24,.43),"granite",a)
    b.oval((0,0,.116),6.3,6.3,.19,"stone")
    b.finish(col,"G08_Dove_Square","G08",mats)
    return imports


def wheel(col,mats):
    center = bl_xyz(659,477,GROUND_Z+2.31)
    b = Parts()
    for s in (-1,1):
        y = s*.57
        for rad in (1.88,2.17):
            b.path(loop([(rad*cos(a),y,rad*sin(a)) for a in around(64)]),.085,"wood",7,False)
        for a in around(16):
            b.rod((0,y,0),(2.19*cos(a),y,2.19*sin(a)),.059)
    for a in around(32):
        # Curved rim paddles across the full wheel width.
        p = Vector((2.106*cos(a),0,2.106*sin(a)))
        v = Vector((.215*cos(a+.37),0,.215*sin(a+.37)))
        across = Vector((0,.665,0))
        b.panel([p-v-across,p-v+across,p+v+across,p+v-across],"wood")
        b.rod(p+v-across,p+v+across,.037,"brass",5)
    b.rod((0,-1.29,0),(0,1.29,0),.22,"wood",16)
    rotor = b.finish(col,"Farming_Waterwheel_Rotor",center,mats)
    rotor["rotation_axis"] = "Y"
    rotor["axis"] = "z"
    b = Parts()
    for s in (-1,1):
        for x in (-1.3,1.3):
            b.rod((x,s*1.02,-2.31),(0,s*1.02,.19),.138)
        b.box((0,s*1.02,-1.21),(2.77,.24,.17),"wood")
    b.box((0,0,-2.21),(7,2.04,.27),"stone")
    b.box((0,0,-2.12),(6.94,1.68,.18),"river")
    b.finish(col,"Farming_Waterwheel_Frame",center,mats)


def proverb_grove(col,mats):
    b = Parts()
    words = ["春种一粒粟","秋收万颗子","春雨贵如油","瑞雪兆丰年","谷雨种大田"]
    font_path = Path("/usr/share/fonts/adobe-source-han-sans/SourceHanSansCN-Bold.otf")
    font = bpy.data.fonts.load(str(font_path),check_existing=True) if font_path.exists() else None
    for i,word in enumerate(words):
        x = (i-2)*2.08
        y = 2.21+.063*x*x
        b.box((x,y,.19),(1.44,.95,.41),"stone")
        b.box((x,y,1.37),(.89,.44,2.17),"granite")
        b.box((x,y,2.48),(1.04,.61,.137),"stone")
        b.box((x,y-.219,1.39),(.66,.038,1.91),"shadow")
        if not font:
            continue
        # Convert the lettering into the same mesh, without a text-object or
        # font dependency in the GLB. Dark recessed panel with gilt strokes.
        curve = bpy.data.curves.new("Proverb", "FONT")
        curve.font, curve.body, curve.size = font, "\n".join(word), .53
        curve.space_line = .631
        curve.align_x, curve.align_y = "CENTER","CENTER"
        curve.resolution_u = 3
        text = bpy.data.objects.new("Proverb",curve)
        col.objects.link(text)
        try:
            evaluated = text.evaluated_get(bpy.context.evaluated_depsgraph_get())
            mesh = evaluated.to_mesh()
            ids = b.add((x+v.co.x,y-.242,1.39+v.co.y) for v in mesh.vertices)
            for poly in mesh.polygons:
                b.face(tuple(ids[k] for k in poly.vertices),"brass")
            evaluated.to_mesh_clear()
        finally:
            bpy.data.objects.remove(text,do_unlink=True)
            bpy.data.curves.remove(curve)
    b.finish(col,"F07_Inscribed_Proverb_Steles","F07",mats,-.37)


def rice_patch(rng,green):
    b = Parts()
    for i in range(7):
        for j in range(7):
            x,y = [(n-3+rng.uniform(-.21,.21))*.325 for n in (i,j)]
            h = rng.uniform(.74,1.09)
            stem = "jade" if green else rng.choice(("rice","straw","reed"))
            p = Vector((x,y,0))
            tip = p+Vector((.115+.058*sin(3*y),0,h))
            b.path([p,p+UP*(.62*h),tip],.015,stem,3,False)
            for s in (-1,1):
                b.panel([p+UP*.24,p+Vector((.065,.047*s,h*.68)),
                         tip+Vector((.165*s,.087*s,-.045)),p+Vector((-.031,-.047*s,h*.68))],stem)
            end = tip+Vector((.162,.051,-.094))
            b.path([tip,tip.lerp(end,.52)+UP*.071,end],[.016,.053,.016],
                   "sprout" if green else "grain",4,False)
    return b


def agriculture(col,mats,rng):
    # Step the corners in from BOTH paths bounding the southern field.
    b = Parts()
    patches = {}
    count = 0
    origin = bl_xyz(696,484)
    for row,(u1,u2,v) in enumerate([(674,722,458),(658,718,474),(665,715,490),(676,712,506)]):
        for j in range(2):
            u = u1+(u2-u1)*(.25+j*.5)
            center = Vector(bl_xyz(u,v))-Vector(origin)
            w,d,h = (u2-u1)*S/2,8.64,.13+(3-row)*.072
            green = (row,j) in ((1,1),(2,0),(3,1))
            b.box(center+UP*h/2,(w-.017,d-.017,h),"loam")
            b.box(center+UP*(h+.031),(w-.43,d-.46,.067),"jade" if green else "rice")
            for s in (-1,1):
                b.box(center+Vector((s*(w/2-.13),0,h+.12)),(.23,d,.29),"loam")
                b.box(center+Vector((0,s*(d/2-.13),h+.127)),(w,.23,.28),"loam")
            nx,ny = round((w-.62)/2.28),4
            for k in range(nx):
                for l in range(ny):
                    xyz = Vector(origin)+center+Vector((((k+.5)/nx-.5)*(w-.59),
                                                       ((l+.5)/ny-.5)*(d-.6),h+.065))
                    key = (green,(k+l)%2)
                    if key not in patches:
                        proto = rice_patch(rng,green).finish(col,"Rice_Patch_%s_%d"%key,xyz,mats)
                        # A shared shape key bends the ears, roots remain fixed.
                        proto.shape_key_add(name="Basis")
                        wind = proto.shape_key_add(name="Breeze")
                        for vert in wind.data:
                            vert.co.x += .143*vert.co.z**2
                        for frame,value in [(1,0),(32,1),(63,0)]:
                            wind.value = value if key[1] else 1-value
                            wind.keyframe_insert(data_path="value",frame=frame)
                        action = proto.data.shape_keys.animation_data.action
                        for fc in action.layers[0].strips[0].channelbags[0].fcurves:
                            fc.modifiers.new("CYCLES")
                        patches[key] = proto.data
                    else:
                        proto = instance(col,"Rice_Ears_%03d"%count,patches[key],xyz)
                    proto.scale = ((w-.62)/nx/2.28,(d-.58)/ny/2.28,rng.uniform(.91,1.057))
                    count += 1
    b.finish(col,"Rice_Terraces_Earthen_Bunds",origin,mats)
    b = Parts()
    b.post(0,0,2.65,.058)
    b.rod((-1.08,0,1.93),(1.08,0,1.93),.067)
    b.post(0,0,2.08,(.46,.21),"blue",1.01,8)
    b.ball((0,0,2.31),(.285,.27,.32),"sand")
    b.post(0,0,2.52,.57,"straw",2.46,18)
    b.post(0,0,2.94,(.48,.023),"straw",2.51,18)
    for s in (-1,1):
        b.rod((0,0,1.93),(s*.87,0,1.9),(.18,.12),"blue")
        b.ball((.115*s,-.241,2.37),(.036,)*3,"ink",1)
        for j in range(9):
            b.rod((s*.84,0,1.92),(s*1.18,.052*sin(j),1.72+j*.04),.018,"grain",4)
    b.finish(col,"Rice_Scarecrow",bl_xyz(690,484),mats)
    wheel(col,mats)
    proverb_grove(col,mats)
    return count


def camp(col,pet,mats):
    pavilion(col,mats,"C01")
    hall(col,mats,"C02",45,5.4,12,.225,True)
    hall(col,mats,"C06",12,6,3,0)
    jetty(col,mats,"C05",31,.066)
    b = Parts()
    for x in (-16,-8,0,8,16):
        for s in (-1,1):
            for t in (-1,1):
                b.post(x+s*3.43,t*3.23,3.56,.16)
            cx = x+s*1.74
            b.box((cx,0,.61),(2.72,1.84,1.24),"brick")
            b.box((cx,-.93,.49),(.85,.117,.69),"ink")
            b.box((cx,.71,2.79),(.48,.47,3.46),"brick")
            b.post(cx,-.21,1.39,.64,"steel",1.19,18)
            b.post(cx,-.21,1.54,(.63,.15),"silver",1.38,18)
            b.post(cx,-.21,1.64,.11,"wood",1.51)
        gable(b,(x,0,3.51),7.93,7.77,1.65)
    b.finish(col,"C04_Cyan_Brick_Cooking_Pavilions","C04",mats,.05)
    for code in ("C03","F04","F05","G10"):
        b = Parts()
        for x in (-5.3,5.3):
            for s in (-1,1):
                for t in (-1,1):
                    b.post(x+s*1.46,t*1.36,4.81,.132)
            b.box((x,0,2.33),(3.26,3.23,.19),"wood")
            gable(b,(x,0,4.81),3.7,3.7,1.21,"straw")
            for i in range(8):
                b.rod((x-1,-1.48,i*.29+.21),(x+1,-1.48,i*.29+.21),.054)
        for s in (-1,1):
            for z in (2.32,3.32):
                b.path([(7.78*(t-.5),s*.79,z-.73*sin(pi*t)) for t in samples(24)],.051,"straw")
        for t in samples(21):
            x,h = 7.78*(t-.5),2.32-.73*sin(pi*t)
            b.box((x,0,h),(.30,1.72,.108),"wood")
            for s in (-1,1):
                b.post(x,s*.79,h+1,.024,"straw",h,5)
        obj = b.finish(pet if code=="G10" else col,code+"_Rope_Walk",code,mats,.56)
        if code=="F04":
            clear_site(obj,13.7,3.3,.56)
    b = Parts()
    for a in around(80):
        p = polar(6.93+sin(a*7),a)
        for i in range(3):
            b.rod(p,p+polar(.34,i*2.1,.93+.31*cos(i+a)),(.051,.009),"reed",4)
    b.oval((0,0,.076),7.24,6.7,.19,"river")
    b.finish(col,"F08_Reed_Wetland","F08",mats)


BOTANY = {
    "Camphor_Tree": (7.6,12.3,("laurel","emerald","moss","fern")),
    "Weeping_Willow": (6.,9.,("moss","fern","olive","sprout")),
    "Dawn_Redwood": (12.,17.,("umber","rust","copper","amber")),
    "Osmanthus_Shrub": (1.1,2.2,("emerald","moss","fern","olive")),
    "Plum_Blossom_Tree": (3.4,5.8,("blossom","rose","petal","blossom")),
    "Flower_Planter": (.65,1.1,("emerald","fern","olive","sprout")),
}


def plant_mesh(kind,rng):
    stem,crown = Parts(),Parts()
    colors = BOTANY[kind][2]
    conifer,willow = kind=="Dawn_Redwood",kind=="Weeping_Willow"
    plum = kind=="Plum_Blossom_Tree"
    small = kind in ("Osmanthus_Shrub","Flower_Planter")
    h = 12 if conifer else 7.8 if willow else 1.7 if small else 4.6 if plum else 9
    r = h*(.019 if conifer else .027 if plum else .036)
    split = .225 if small or plum else .31
    spine = [Vector((0,0,-.15)),UP*r,Vector((r*.54,-r*.32,h*split)),
             Vector((-r*.13,r*.29,h*.61)),Vector((.1*r,0,.91*h))]
    stem.path(spine,[r*1.64,r*1.22,r*.84,r*.52,r*.085],"bark",11)
    for a in around(7):
        tip = polar(r*rng.uniform(2.36,3.83),a,-.051)
        stem.path([UP*r*2.55,polar(r,a,r*.95),tip*.71+UP*r*.33,tip],
                  [r*.52,r*.61,r*.31,r*.056],"bark",7)
    # Primary branch points lie on the trunk. Two secondaries and four
    # tertiary shoots per scaffold, with leaves folded in crossed planes.
    n = 15 if conifer else 6 if small else 10
    for i in range(n):
        t = i/(n-1)
        a = i*2.399963+rng.uniform(-.22,.22)
        reach = h*((.139-.112*t) if conifer else (.29-.19*t*t))
        f = t*(1.9 if conifer else 1.42)
        start = spine[2+int(f)].lerp(spine[3+int(f)],f%1)
        elbow = start+polar(reach*.64,a-.16,h*(.045 if conifer else .105))
        end = elbow+polar(reach*.39,a+.22,h*(.028 if conifer else .088))
        unit = r*(.38-.21*t)
        crown.path([start,elbow,end],[unit,.61*unit,.24*unit],"bark",7)
        size = h*(.154-.104*t) if conifer else h*rng.uniform(.145,.206)
        for sign in (-1,1):
            second = elbow+polar(.57*size,a+sign*1.26,.47*size)
            crown.rod(elbow,second,(unit*.52,unit*.136),"bark",5)
            for bias in (-.63,.64):
                third = second+polar(.49*size,a+sign*1.26+bias,.38*size)
                crown.rod(second,third,(unit*.151,unit*.033),"bark",4)
            crown.ball(second,(.57*size,.63*size,.49*size),rng.choice(colors),2,.226,a)
        radii = (size*1.08,size*rng.uniform(.87,1.26),size*(.75 if willow else .98))
        color = colors[min(3,max(0,int(t*2.76+rng.uniform(-.54,1.02))))]
        crown.ball(end,radii,color,sub=3,deform=.205,yaw=a)
        # Small peripheral sprays break up the silhouette even where
        # multiple tree crowns overlap in the shelter belt.
        for k in range(56):
            phi,z = k*2.399963+i,(k+.5)/28-1
            offset = polar(sqrt(1-z*z),phi,z)
            d = Vector((offset.x*radii[0],offset.y*radii[1],offset.z*radii[2]))
            root = end+d*.89
            tip = end+d*1.23 + UP*size*(-.16 if conifer else .016)
            mid = root.lerp(tip,.52)
            normal = polar(.092*size,phi+pi/2)
            for w in (normal,offset.cross(normal)):
                v,l,q,u = crown.add([root,mid-w,tip,mid+w+offset*size*.042])
                shade = rng.choice(colors)
                crown.face((v,l,q),shade,True)
                crown.face((v,q,u),shade,True)
            if k%6==0:
                crown.ball(mid,(size*.27,size*.22,size*.193),rng.choice(colors),1,.24,phi)
            if (plum and k%3==0) or (kind=="Flower_Planter" and k%4==0):
                flower = rng.choice(("rose","petal","blossom") if plum else ("rose","lilac","white"))
                for angle in around(5):
                    petal = tip+polar(.084,angle,.033)
                    w = polar(.035,angle+pi/2)
                    crown.panel([tip,tip.lerp(petal,.56)-w,petal,tip.lerp(petal,.56)+w],flower)
                crown.ball(tip+UP*.018,(.021,)*3,"grain",1)
        if willow:
            for j in range(10):
                phi = a+(j-4.5)*.28
                base = end+polar(size*rng.uniform(.61,.99),phi,.09*size)
                length = min(base.z-.53,rng.uniform(2.71,4.89))
                pts = [base+polar(.312*sin(pi*t)+.28*t,phi,-t*length)
                       +Vector((.13*sin(t*4.8),.066*sin(t*5.9),0)) for t in samples(10)]
                crown.path(pts,[.018-.015*f for f in samples(10)],rng.choice(colors),4,False)
                for k,p in enumerate(pts[1:]):
                    w = polar(.025,phi+pi/2)
                    q = p+polar(.106,phi+pi*(k%2),-.229)
                    crown.panel([p,p.lerp(q,.35)-w,q,p.lerp(q,.35)+w],rng.choice(colors))
    return stem,crown


def clover_patch(rng):
    b = Parts()
    for i in range(37):
        base = polar(rng.uniform(.04,.93),rng.random()*tau,-.019)
        tip = base+polar(.067,i,rng.uniform(.129,.296))
        b.rod(base,tip,.005,"jade",4)
        bloom = i%6==0
        for a in around(6 if bloom else 3):
            a += 1.83*i
            p = tip+polar(.083 if bloom else .129,a,.027)
            side = polar(.028 if bloom else .066,a+pi/2)
            b.panel([tip,tip.lerp(p,.68)-side,p,tip.lerp(p,.68)+side],
                    ("white" if i%12 else "sun") if bloom else rng.choice(("fern","sprout","jade")))
        if bloom:
            b.ball(tip+UP*.021,(.025,)*3,"grain",1)
    return b


class Mask:
    """Even/odd PDF polygon test with a small scanline index for sampling."""
    def __init__(self,contours):
        self.bins = {}
        for contour in contours:
            for (x,y),(u,v) in zip(contour,contour[1:]+contour[:1]):
                if y==v:
                    continue
                for k in range(int(min(y,v)//12),int(max(y,v)//12)+1):
                    self.bins.setdefault(k,[]).append((x,y,v,(u-x)/(v-y)))

    def __call__(self,x,y):
        inside = False
        for a,b,c,slope in self.bins.get(int(y//12),()):
            if (b>y)!=(c>y) and x<a+slope*(y-b):
                inside = not inside
        return inside


def segment_distance(x,y,a,b):
    dx,dy = b[0]-a[0],b[1]-a[1]
    t = max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/max(1e-10,dx*dx+dy*dy)))
    return hypot(x-a[0]-t*dx,y-a[1]-t*dy)


def plant_park(col,mats,rng):
    budget = 2020
    bridges = [(bl_xy(q["u1"],q["v1"]),bl_xy(q["u2"],q["v2"]),q["width_m"]/2)
               for q in CONTRACT["bridges"]]
    radii = {"A04":21,"A08":21,"A15":13,"F01":14,"F02":12,"F03":17,"W04":18,
             "S08":18,"S09":18,"P15":21,"P19":25,"P03":17,"P29":17,"C04":24,
             "W01":34,"W06":24,"W10":26,"G01":13,"G14":14,
             "P05":11,"P16":10,"F08":9,"C02":24,"G06":20}
    for hall_spec in CONTRACT["walkin_interiors"]:
        radii[hall_spec["id"]] = hypot(*hall_spec["size_m"][:2])/2+3.8
    centers = [(*pos(k)[:2],
                radii.get(k,14 if k[0] in "SA" else 7.5)) for k,p in POI.items()]
    centers.extend([(*bl_xy(582,1062),7.3),(*bl_xy(552,906),8.4),(*pos("P08")[:2],23.7),
                    (*pos("P28")[:2],8.1),(*pos("C01")[:2],6.5)])
    wet = Mask(rings("lake")+[rings("animal_island")[1]]+rings("rivers"))
    water_park = Mask(rings("water_park"))
    road = Mask(rings("outer_roads"))
    inner = Mask(rings("ring_road")[:1])
    ring_road = Mask(rings("ring_road"))
    pets = Mask(rings("pet_island"))
    animals = Mask(rings("animal_island"))
    paving = [Mask([r for j,r in enumerate(f["rings"]) if
                   not (layer=="paving" and j in (11,15,28))])
              for layer in ("paving","other_paving","decks")
              for f in LAYERS[layer]["features"]]
    terrain = bpy.data.objects.get("Park_Terrain_Islands_And_Beds")
    surface = None
    if terrain:
        from mathutils.bvhtree import BVHTree
        surface = BVHTree.FromObject(terrain,bpy.context.evaluated_depsgraph_get())
    templates = {}
    counts = {k:0 for k in BOTANY}
    areas = {}
    placed = []
    nav_min = bridge_min = building_min = float("inf")
    def put(u,v,kind,area):
        nonlocal nav_min,bridge_min,building_min
        belt = area in ("Shelterbelt","North_Woodland","Liugan_Redwood_Avenue",
                        "Ranch_Redwood_Row","Feimili_Plum_Grove","Feimili_Camphor")
        if area.startswith("Feimili_") and area!="Feimili_Island" and not pets(u,v):
            return False
        if wet(u,v) or road(u,v) or water_park(u,v):
            return False
        if not belt:
            if ((not inner(u,v) and area!="Canal_East_Bank")
                or any(mask(u,v) for mask in paving)):
                return False
            if area=="Canal_East_Bank" and ring_road(u,v):
                return False
            if 645<u<731 and 445<v<527 or 733<u<842 and 275<v<391:
                return False
        x,y = bl_xy(u,v)
        # Reserve the concourse, track, railway and office footprints.
        dx,dy = x-pos("P29")[0],y-pos("P29")[1]
        if ((dx/42)**2+(dy/23)**2<1 or abs(dx)<50 and abs(dy-25+.0034*dx*dx)<5.37
                or ((u-744.5)/47)**2+((v-939.86)/57)**2<1):
            return False
        if 918<u<980 and 680<v<747:
            return False
        if any(hypot((u-ux)*S,(v-vy)*S)<27 for ux,vy in ((280,118),(382,154))):
            return False
        if area=="North_Woodland" and (.38*u-135<v<.38*u-43 or u<274):
            return False
        if belt and (ring_road(u,v) or any(mask(u,v) for mask in paving)):
            return False
        # Keep the 61 x 28 m sports-hall cantilever clear while allowing
        # planting beside its long facade and along the magnolia avenue.
        dx,dy = x-pos("W04")[0],y-pos("W04")[1]
        if abs(.326*dx-.946*dy)<34 and abs(.946*dx+.326*dy)<17.3:
            return False
        if segment_distance(x,y,pos("F03"),pos("A04")) < 7.8:
            return False
        size = rng.uniform(*BOTANY[kind][:2])
        spacing = (.212 if kind=="Dawn_Redwood" else .29)*size+.66
        if any((x-a)**2+(y-b)**2 < (.78*(r+spacing))**2 for a,b,r in placed):
            return False
        closest = float("inf")
        for a,b,r in centers:
            d = hypot(a-x,b-y)
            if d<r:
                return False
            closest = min(closest,d)
        nd = route_gap(x,y)
        bd = min(segment_distance(x,y,a,b)-r for a,b,r in bridges)
        if nd<max(3.86,spacing+1.6) or bd<3.86:
            return False
        z = GROUND_Z
        if surface:
            hit = surface.ray_cast((x,y,5),(0,0,-1),12)[0]
            if hit is not None:
                if hit.z < GROUND_Z-.1:
                    return False
                z = hit.z
        # Keep rooted geometry collidable. Decorative leaf fans and fine
        # hanging strands are separate linked meshes, outside the walk BVH.
        key = kind,counts[kind]%2
        label = f"{area}_{kind}_{len(placed):04d}"
        if key not in templates:
            stem,leaves = plant_mesh(kind,rng)
            proto = stem.finish(col,label,(x,y,z),mats)
            crown = leaves.finish(col,"Crown_Foliage_"+label,(x,y,z),mats)
            templates[key] = (proto.data,crown.data,max(p[2] for p in leaves.verts))
        else:
            proto = instance(col,label,templates[key][0],(x,y,z))
            crown = instance(col,"Crown_Foliage_"+label,templates[key][1],(x,y,z))
        scale = size/templates[key][2]
        proto.scale = (scale*rng.uniform(.91,1.09),scale*rng.uniform(.91,1.09),scale)
        proto.rotation_euler.z = rng.uniform(0,tau)
        crown.scale = proto.scale
        crown.rotation_euler.z = proto.rotation_euler.z
        crown["noCollision"] = True
        proto["planting_area"] = area
        proto["species"] = kind
        if area=="F06_Magnolia_Avenue":
            proto["poi_id"] = "F06"
        counts[kind] += 1
        areas[area] = areas.get(area,0)+1
        placed.append((x,y,spacing))
        nav_min,bridge_min,building_min = min(nav_min,nd),min(bridge_min,bd),min(building_min,closest)
        return True

    cam,willow,redwood,shrub,plum,flower = BOTANY
    # Follow the straight east towpath up to its first turn, then track
    # the surveyed bank south. Both rows are on land, clear of the road.
    for i in range(45):
        v = 521+i*10.6
        bank = 1436-.666*(v-520) if v<=741 else 1288-.605*(v-741)
        if v>864:
            bank = 1214-.481*(v-864)
        # Alternate the bank and inner verge so gaps in one row have
        # another vertical accent across the towpath.
        put(bank-5.2,v,redwood,"Liugan_Redwood_Avenue")
        put(bank-13.4,v+4.62,redwood,"Liugan_Redwood_Avenue")
    for i in range(26):
        for v in (1343,1355,1218):
            put(477+i*11.7,v+.019*i,redwood,"Ranch_Redwood_Row")
    for i in range(31):
        for side in (-1,1):
            put(522+.19*i*5.8+side*11.7,824+i*5.8,plum,"Feimili_Plum_Grove")
    for name,limit,bounds,mix in (
            ("North_Woodland",510,(280,45,1065,362),(cam,cam,redwood,redwood)),
            ("Feimili_Plum_Grove",46,(441,831,620,1020),(plum,)),
            ("Feimili_Camphor",198,(362,759,705,1105),(cam,cam,cam,willow))):
        for _ in range(4600):
            if areas.get(name,0)>=limit:
                break
            u,v = rng.uniform(bounds[0],bounds[2]),rng.uniform(bounds[1],bounds[3])
            put(u,v,rng.choice(mix),name)
    # The boulevard lies between the paddy and the sports hall. Plant on
    # both flanks, checking against all intersecting routes at each station.
    for i in range(36):
        for s in [-1,1]:
            for offset in (12.18,17,21):
                if put(775-2.32*i+offset*s,365+5.7*i+3*s,
                       [cam,shrub,flower][i%3],"F06_Magnolia_Avenue"):
                    break
    # Along the mapped road verges and the far riverbanks, keep gates clear.
    for i in range(124):
        v = 167+i*11.66
        if abs(v-730)>32:
            put(276-.016*(v-420)+rng.uniform(-4,6),v,rng.choice((cam,cam,redwood)),"Shelterbelt")
    for i in range(86):
        u = 341+i*12.16
        if abs(u-793)>45:
            put(u,.38*u-24+rng.uniform(-5,5),rng.choice((cam,cam,redwood)),"Shelterbelt")
    for i in range(80):
        v = 618+i*12.75
        u = 1401-.57*(v-618) if v<1060 else 1149-.232*(v-1060)
        put(u-37+rng.uniform(-6,6),v,rng.choice((redwood,cam)),"Shelterbelt")
    for i in range(58):
        put(341+i*10.68,1616+i*.32+rng.uniform(-6,6),rng.choice((cam,redwood)),"Shelterbelt")

    # Reserve space before scattering the general park mix. The narrower
    # strips also receive a low layer of osmanthus beneath the canopy.
    for name,limit,bounds,mix in [
            ("Ferris_Backdrop",180,(360,340,595,495),(cam,cam,cam,redwood,cam)),
            ("West_Wharf_Bank",86,(389,498,568,700),(willow,cam,cam,redwood)),
            ("Workshop_Quay",37,(896,992,946,1031),(shrub,willow,shrub,cam,shrub)),
            ("Canal_West_Bank",94,(855,810,905,1085),(willow,shrub,cam,shrub)),
            ("Canal_East_Bank",106,(1135,760,1280,1080),(cam,willow,cam,redwood,shrub))]:
        for _ in range(8500):
            if len(placed)>=budget or areas.get(name,0)>=limit:
                break
            u,v = rng.uniform(bounds[0],bounds[2]),rng.uniform(bounds[1],bounds[3])
            put(u,v,rng.choice(mix),name)
    shore = [point for ring in rings("lake")[:3] for point in ring]
    for _ in range(3200):
        if len(placed)>=budget or areas.get("Canal",0)>=147:
            break
        u,v = rng.choice(shore)
        put(u+rng.uniform(-12,12),v+rng.uniform(-12,12),
            rng.choice((willow,willow,redwood,cam)),"Canal")
    for name,mask,limit,bounds in [("Feimili_Garden",pets,64,(337,747,727,1138)),
                                  ("Feimili_Island",animals,69,(451,881,938,1520)),
                                  ("Park",None,budget,(298,156,1301,1652))]:
        for _ in range(24000):
            if len(placed)>=budget or areas.get(name,0)>=limit:
                break
            u,v = rng.uniform(bounds[0],bounds[2]),rng.uniform(bounds[1],bounds[3])
            if mask and not mask(u,v):
                continue
            put(u,v,rng.choice((cam,cam,cam,redwood,shrub,shrub,flower)),name)
    assert len(placed)==budget and all(counts.values()), (counts,areas)
    patches = 0
    for x,y,r in placed[::8]:
        a = rng.random()*tau
        x,y = x+1.24*cos(a),y+1.24*sin(a)
        if route_gap(x,y)<3.86 or wet(800+x/S,900-y/S):
            continue
        hit = surface.ray_cast((x,y,5),(0,0,-1),12)[0] if surface else Vector((x,y,GROUND_Z))
        if hit is None or hit.z<GROUND_Z-.04:
            continue
        label = f"Clover_Wildflower_Grassblade_{patches:03d}"
        if patches==0:
            patch = clover_patch(rng).finish(col,label,hit,mats)
            template = patch.data
        else:
            patch = instance(col,label,template,hit,a)
        patch["noCollision"] = True
        patches += 1
    return {"wildflower_patches":patches,"tree_instances":len(placed),"plant_species":counts,"planting_areas":areas,
            "min_clearance_m":{"nav":round(nav_min,3),"bridge_edge":round(bridge_min,3),
                               "poi_center":round(building_min,3)}}


def avenue(col,mats,name,waypoints):
    b = Parts()
    origin = Vector(bl_xyz(*waypoints[0],GROUND_Z+.346))
    line = [Vector(bl_xyz(*p,origin.z))-origin for p in waypoints]
    for i,(p,q) in enumerate(zip(line,line[1:])):
        axis = (q-p).normalized()
        normal = UP.cross(axis)
        angle = atan2(axis.y,axis.x)
        length = (q-p).length
        mid = (p+q)*.5
        b.box(mid-UP*(.28+i*.002),(length+.88,19.82,1.32),"asphalt",angle)
        b.box(mid+UP*.487,(length+.04,2.33,.24),"stone",angle)
        b.box(mid+UP*.666,(length,1.87,.27),"grass",angle)
        for side in (-1,1):
            for dist in (1.51,9.36):
                b.box(mid+normal*(side*dist)+UP*.397,(length,.141,.04),"white",angle)
            for k in range(int(length/6)):
                b.box(p+axis*(k*6+3)+normal*(side*5.47)+UP*.398,(3.16,.145,.04),"white",angle)
        for k in range(int(length/3.1)):
            b.ball(p+axis*(k*3.1+1.6)+UP*.89,(1.76,.91,.73),
                   "olive" if k%4 else "moss",1,.14,angle)
    b.finish(col,name,origin,mats)


def residential(floors,facade):
    b = Parts()
    h = floors*3.03
    b.box((0,0,h/2),(25.6,14.8,h),facade)
    for side in (-1,1):
        # Recessed blue window bands between projecting piers, interrupted
        # by light precast lintels and deeper alternating balcony returns.
        b.box((0,side*7.46,h/2),(24.78,.24,h-.52),"glass")
        for i in range(10):
            x = (i-4.5)*2.76
            b.box((x,side*7.82,h/2),(.72 if i%3==0 else .36,.89,h+.58),facade)
        for i in range(floors):
            z = 3.03*i
            b.box((0,side*7.69,z+.42),(25.67,.61,.87),"ivory")
            for x in (-8.28,0,8.28):
                b.box((x,side*8.12,z+.17),(5.47,1.79,.31),facade)
                b.box((x,side*8.86,z+.83),(5.43,.19,.97),"lightglass" if i%3 else "shadow")
                b.box((x,side*8.86,z+1.31),(5.47,.24,.119),facade)
            for offset in (-3.8,2.6):
                b.box((side*12.86,offset,z+1.71),(.16,2.48,1.68),"lightglass")
        b.box((side*8,0,h+1.23),(6,10,2.46),"ivory")
    b.box((0,0,h+.29),(26.36,16.94,.65),facade)
    b.box((0,1,h+2.09),(8,8.31,4.16),facade)
    b.box((0,1,h+4.22),(8.61,8.96,.28),"shadow")
    return b


def townhouse():
    b = Parts()
    for i in range(3):
        cx = (i-1)*8.8
        b.box((cx,0,4.93),(8.76,10.08,9.86),"wall")
        gable(b,(cx,0,9.91),8.78,11.32,2.57,"tile","steel")
        for s in (-1,1):
            b.panel([(cx+s*4.38,-5.04,9.82),(cx+s*4.38,5.04,9.82),
                     (cx+s*4.38,0,12.43)][::s],"wall")
            for j in range(3):
                for dx in (-2.08,2.08):
                    b.box((cx+dx,s*5.12,1.68+j*3.23),(2.51,.19,1.91),"glass")
                    b.box((cx+dx,s*5.24,1.66+j*3.23),(.123,.12,2.08),"white")
                b.box((cx,s*5.36,3.17+j*3.23),(8.65,.81,.22),"steel")
        b.box((cx-2,-5.42,1.46),(1.6,.38,2.9),"wood")
        gable(b,(cx-.67,0,11.41),2.7,3.59,1.74,"tile","steel")
    return b


def office():
    b = Parts()
    floors = 10
    h = floors*3.84
    b.box((0,0,h/2),(41,23,h),"glass")
    for s in (-1,1):
        b.box((s*16.92,s*.35,h/2),(7.96,23.86,h),"white")
        for j in range(floors):
            z = 3.84*j
            b.box((0,11.68*s,z+.37),(40.96,.36,.74),"lightglass")
            b.box((20.98*s,0,z+.42),(.43,23.96,.86),"shadow")
            b.box((20.94*s,0,z+2.26),(.23,23.87,2.75),"glass")
        for k in range(7):
            b.box(((k-3)*4.26,s*12.24,h*.5),(.73,1.61,h),"white")
        for k in range(13):
            b.box(((k-6)*2.13,s*11.69,h*.5),(.132,.28,h),"silver")
        for k in range(10):
            b.box((s*21.11,(k-4.5)*2.43,h*.5),(.18,.16,h),"steel")
        b.box((0,13.03*s,h+.39),(44.14,.44,.96),"white")
        b.box((21.85*s,0,h+.39),(.44,26.36,.96),"white")
    b.box((0,0,h+.99),(44.81,27.09,.44),"steel")
    b.box((0,0,h+1.86),(24,11,1.71),"shadow")
    return b


def skyline(col,mats,rng):
    # Park-border avenues stay in 12_Surrounding_Skyline; Yonglian Town, North Office/Gas/Industry
    # and the SuNan farmland horizon are built by the dedicated `gen_yonglian_town` module.
    avenue(col,mats,"Miaofeng_Road_妙丰公路",[(242,7),(230,565),(222,1230),(226,1780)])
    avenue(col,mats,"Yonggang_Avenue_永钢大道",[(258,16),(418,59),(620,135),
           (792,205),(995,281),(1208,359),(1436,444)])
    # The five-module assembler imports the detailed town before generating
    # these collections. Only supply the four-module backdrop in its absence.
    if "gen_yonglian_town" in sys.modules:
        return {"avenues":2,"town_delegated_to":"gen_yonglian_town"}
    towers = [(u+8*(j%2),1040+j*76+offset,-.075)
              for j in range(6) for u,offset in [(-133,4),(-12,24),(102,0)]]
    for i,(u,v,yaw) in enumerate(towers):
        label = f"Yonglian_Residential_{i+1:02}_22F"
        if not i:
            ob = residential(22,"white").finish(col,label,bl_xyz(u,v),mats,yaw)
            housing = ob.data
        else:
            ob = instance(col,label,housing,bl_xyz(u,v),yaw)
        ob["storeys"] = 22
    rows = [(u,236+56*i+j*7,pi/2) for i in range(8)
            for j,u in enumerate((68,98,124))]
    for i,(u,v,yaw) in enumerate(rows):
        label = f"Jiangnan_Townhouses_3F_{i+1:02}"
        if not i:
            ob = townhouse().finish(col,label,bl_xyz(u,v),mats,yaw)
            housing = ob.data
        else:
            ob = instance(col,label,housing,bl_xyz(u,v),yaw)
        ob["storeys"] = 3
    for i,(u,v) in enumerate(((280,118),(382,154))):
        ob = office().finish(col,f"Glass_Fin_Office_{i+1}_10F",bl_xyz(u,v),mats,-.32)
        ob["storeys"] = 10
    return {"avenues":2,"residential_towers":len(towers),
            "townhouse_rows":len(rows),"office_towers":2}


def build_zones_foliage_and_skyline() -> dict:
    """Create the four module collections and return JSON-safe build metrics."""
    park,ag,trees,town = [ensure_collection(name) for name in (
        "09_WaterPark_And_PetPark","10_Agriculture_And_Camp",
        "11_Foliage_And_Trees","12_Surrounding_Skyline")]
    mats = palette()
    resort(park,mats,random.Random(9401))
    imported = pet_islands(park,mats,random.Random(9402))
    rice = agriculture(ag,mats,random.Random(9403))
    camp(ag,park,mats)
    plants = plant_park(trees,mats,random.Random(9404))
    buildings = skyline(town,mats,random.Random(9405))
    return {"collections":{col.name:len(col.objects) for col in (park,ag,trees,town)},
            "ai_animal_instances":imported,"rice_patches":rice,**plants,**buildings}


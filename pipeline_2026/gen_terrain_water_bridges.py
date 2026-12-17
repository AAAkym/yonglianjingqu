"""Yonglian survey layers in Blender metres. Run from the pipeline with pbr_kit on sys.path."""
from collections import defaultdict
from math import atan2, ceil, cos, dist, hypot, pi, sin, sqrt, tau
import json
from random import Random

import bpy
from site_layout import COURT, AMUSEMENT, SPORTS_APRON, quarter_uv, RANCH_ORIGIN, RANCH_YAW, local_xy
import numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt
from mathutils.kdtree import KDTree

if __package__:
    from . import pbr_kit as kit
else:
    import pbr_kit as kit

CONTRACT, ROOT = kit.CONTRACT, kit.ROOT
GROUND_Z, WATER_Z = kit.GROUND_Z, kit.WATER_Z
bl_xy, bl_xyz = kit.bl_xy, kit.bl_xyz
ensure_collection, finalize_object = kit.ensure_collection, kit.finalize_object
get_pbr_material = kit.get_pbr_material


PAVEMENT = GROUND_Z + .05
BED_EDGE, BED_CENTER = -.42, -1.55
# One CDT out to the horizon. The four distant corners, all three channel
# extensions and the park share terrain vertices, depth and water level.
BOUNDS = [(-1260., -1514.), (1300., -1514.), (1300., 1414.), (-1260., 1414.)]
SIDES = (-1, 1)


def _packed_tile(name, src, tex):
    height,width = tex.shape[:2]
    image = bpy.data.images.new(name,width,height,alpha=False)
    image.colorspace_settings.name = src.colorspace_settings.name
    np.clip(tex,0.,1.,out=tex)
    image.pixels.foreach_set(tex.ravel())
    image.update()
    image.pack()
    return image


def _plaza_detail(mats):
    """Recover the dressed setts and pebbles at photographic scale from the 2K atlas."""
    for node in mats['Plaza'].node_tree.nodes:
        if node.type != 'TEX_IMAGE' or not node.image.name.startswith('plaza_granite_'):
            continue
        src = node.image
        suffix = src.name.split('.')[0]
        pixels = np.empty((2048,2048,4),dtype=np.float32)
        src.pixels.foreach_get(pixels.ravel())
        # 8x8 grey setts bounded by the central joints. One tile spans 32 setts.
        field = np.tile(pixels[768:1280,768:1280],(4,4,1))
        node.image = _packed_tile('Gate_2K_'+suffix,src,field)
        # The original horizontal pebble inlay is only 52 pixels high. Offset
        # successive courses consistently across base colour, normal and ORM.
        strip = pixels[1652:1704,768:1280]
        gravel = np.concatenate([np.roll(strip,shift,axis=1)
                                 for shift in (0,183,39,272,116,324,55,430,152,375)])
        tile = _packed_tile('River_Pebbles_'+suffix,src,gravel)
        for key in ('Pebble','Gutter'):
            for dest in mats[key].node_tree.nodes:
                if dest.type == 'TEX_IMAGE' and dest.image == src:
                    dest.image = tile


def _lawn_detail(material):
    """Derive a seamless 2K variant when the shared kit only has its 1K lawn.

    Keep the source datablocks intact. Sub-texel fibre variation drives albedo,
    roughness and the tangent-space slope together, also in the exported GLB.
    """
    rng = np.random.default_rng(126)
    blades = rng.standard_normal((2048,2048),dtype=np.float32)
    for shift in (1,2,4):
        blades += np.roll(blades,(shift,shift//2),axis=(0,1))*.58
    blades /= blades.std()
    for node in material.node_tree.nodes:
        if node.type != 'TEX_IMAGE' or tuple(node.image.size) != (1024,1024):
            continue
        src = node.image
        small = np.empty((1024,1024,4),dtype=np.float32)
        src.pixels.foreach_get(small.ravel())
        tex = np.empty((2048,2048,4),dtype=np.float32)
        tex[::2,::2] = small
        tex[::2,1::2] = (small+np.roll(small,-1,axis=1))*.5
        tex[1::2] = (tex[::2]+np.roll(tex[::2],-1,axis=0))*.5
        if '_normal' in src.name:
            for ax in (0,1):
                tex[:,:,1-ax] += (np.roll(blades,1,axis=ax)-np.roll(blades,-1,axis=ax))*.018
            tex[:,:,2] = .5+np.sqrt(np.maximum(
                0.,.25-(tex[:,:,0]-.5)**2-(tex[:,:,1]-.5)**2))
        elif '_orm' in src.name:
            tex[:,:,1] += blades*.027
        else:
            # Replace only turf pigment. Fibres, root roughness and normal fields
            # remain registered across the original packed material channels.
            yy,xx = np.ogrid[:2048,:2048]
            fx,fy = xx*(tau/2048),yy*(tau/2048)
            seed = .47*np.sin(2*fx+np.sin(fy*3))+.36*np.cos(3*fy-fx)+.23*np.sin(9*fx+11*fy)
            grain = np.clip((tex[:,:,1]-.44)*1.38, -.18, .18)
            fresh = np.clip((seed-.37)*1.75,0,1)
            for ch,(dry,green) in enumerate(((.625,.424),(.554,.454),(.40,.292))):
                tex[:,:,ch] = (dry+(green-dry)*fresh+grain*.7)*(1.+blades*.086)
        node.image = _packed_tile('Yonglian_2K_'+src.name.split('.')[0],src,tex)


def _materials():
    """Workbench swatches also serve as the base colours of untextured surfaces."""
    mats = {}

    def add(key, color, tex=None, **kw):
        mat = get_pbr_material('Mat_Jiangnan_' + key, tex, base_color=color, **kw)
        mat.diffuse_color = (*color, 1.)
        # All scale is already in the metric UVs. Avoid exporting a redundant
        # texture transform for the three channels of the packed ORM map.
        nt = mat.node_tree
        for mapping in list(nt.nodes):
            if mapping.type == 'MAPPING' and tuple(mapping.inputs['Scale'].default_value) == (1.,1.,1.):
                source = mapping.inputs['Vector'].links[0].from_socket
                for link in list(mapping.outputs['Vector'].links):
                    nt.links.new(source,link.to_socket)
                nt.nodes.remove(mapping)
        mats[key] = mat

    add('Lawn', (.332, .241, .115), 'jiangnan_lawn', normal_strength=.6)
    _lawn_detail(mats['Lawn'])
    add('Farmland', (.35, .52, .24), 'sunan_farmland', normal_strength=.68)
    add('Bed', (.13, .12, .064), 'riparian_stone', tint=(.35, .29, .18))
    add('Water', (.016, .063, .047), roughness=.175, clearcoat=.27)
    # Cycles preview of the same ripples the runtime replaces with its planar shader.
    nt = mats['Water'].node_tree
    bsdf = next(node for node in nt.nodes if node.type == 'BSDF_PRINCIPLED')
    if not bsdf.inputs['Normal'].is_linked:
        ripple = nt.nodes.new('ShaderNodeTexImage')
        ripple.image = kit._load_image_cached('water_ripple_normal.webp', is_data=True)
        ripple.location = (-360, 0)
        normal = nt.nodes.new('ShaderNodeNormalMap')
        normal.uv_map = 'UVMap'
        normal.inputs['Strength'].default_value = .31
        nt.links.new(ripple.outputs['Color'], normal.inputs['Color'])
        nt.links.new(normal.outputs['Normal'], bsdf.inputs['Normal'])
        nt.links.new(normal.outputs['Normal'], bsdf.inputs['Coat Normal'])
    add('Quay', (.41, .39, .32), 'riparian_stone')
    add('Moss', (.132, .153, .071), 'riparian_stone', tint=(.45, .52, .24))
    add('Tide', (.074, .082, .06), 'riparian_stone', tint=(.2, .23, .16), clearcoat=.36)
    add('Plaza', (.61, .57, .48), 'plaza_granite', clearcoat=.25)
    add('Pearl', (.79, .78, .72), 'plaza_granite', tint=(1.16, 1.15, 1.11), normal_strength=.32, clearcoat=.18)
    add('Pebble', (.46, .345, .21), 'plaza_granite', tint=(1.12, 1.02, .88))
    add('Gutter', (.21, .206, .18), 'plaza_granite', tint=(.74, .69, .59), clearcoat=.22)
    _plaza_detail(mats)
    add('Warm_Paving', (.50,.348,.219), 'plaza_granite', tint=(1.18,.913,.71),
        normal_strength=.54, clearcoat=.085)
    add('Courtyard_flagstones', (.305,.324,.33), 'bluestone_paving',
        tint=(.94,.97,1.04), clearcoat=.14, roughness_mult=.95)
    add('Street', (.205, .27, .30), 'bluestone_paving', clearcoat=.38, roughness_mult=.69)
    add('Road', (.40, .38, .335), 'bluestone_paving', tint=(1.03, .99, .94))
    add('Loop', (.31, .31, .295), 'bluestone_paving', tint=(.93, .89, .83))
    add('Granite_Relief', (.63,.61,.54), 'granite_relief', normal_strength=1.08)
    add('Cinnabar', (.71,.014,.014), roughness=.59)
    add('Gilt', (.96,.51,.065), roughness=.32, metallic=.48)
    add('Grey', (.50, .514, .495), 'plaza_granite', tint=(.66, .70, .72), normal_strength=.37)
    add('Celadon', (.26, .385, .395), 'bluestone_paving', tint=(.8, 1.14, 1.17))
    add('Mortar', (.28, .286, .246), 'riparian_stone', tint=(.69, .74, .7))
    add('Concrete', (.39, .40, .385), 'plaza_granite', tint=(.53, .55, .56))
    add('Aged', (.255, .145, .074), 'aged_timber')
    add('Walnut', (.132, .063, .034), 'aged_timber', tint=(.58, .50, .46))
    add('Tar', (.062, .033, .024), 'aged_timber', tint=(.315, .26, .22))
    add('Iron', (.064, .073, .078), roughness=.39, metallic=.68)
    add('GateBlue', (.055, .135, .22), metallic=.36)
    add('Rescue', (1., .095, .006), clearcoat=.32)
    add('Reflector', (.97, .965, .87), clearcoat=.4)
    add('Pontoon', (.055, .24, .46), roughness=.42, clearcoat=.13)
    add('Shell', (.91, .93, .885), clearcoat=.44)
    add('Rose', (.954, .31, .487), clearcoat=.35)
    add('Sunflower', (.99, .688, .028), clearcoat=.35)
    add('Sedge', (.19, .30, .057))
    add('Reed', (.39, .45, .114))
    add('Panicle', (.676, .476, .20))
    return mats


def _mix(a, b, t):
    return tuple(x + (y-x)*t for x, y in zip(a, b))


def _pairs(seq):
    return zip(seq, seq[1:] + seq[:1])


def _unit(a, b):
    length = dist(a, b)
    return (b[0]-a[0])/length, (b[1]-a[1])/length


def _offset(p, axis, along, left):
    u, v = axis
    return p[0]+along*u-left*v, p[1]+along*v+left*u


def _rect(center, axis, length, width):
    return [_offset(center, axis, i*length/2, j*width/2)
            for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]


class _Mesh:
    """Batch repeated elements by finish and local frame, keeping material slots compact."""
    def __init__(self):
        self.verts = []
        self.faces = []
        self.slots = {}
        self.indices = []

    def add(self, points):
        first = len(self.verts)
        self.verts.extend(points)
        return tuple(range(first, len(self.verts)))

    def face(self, key, indices):
        self.faces.append(indices)
        self.indices.append(self.slots.setdefault(key, len(self.slots)))

    def sweep(self, key, rows, cap=True):
        # Rows are perimeter loops, CCW looking back along the direction of travel.
        prev = None
        for row in rows:
            ring = self.add(row)
            if prev is None:
                if cap:
                    self.face(key, ring[::-1])
            else:
                for i in range(len(ring)):
                    self.face(key, (prev[i-1], prev[i], ring[i], ring[i-1]))
            prev = ring
        if cap:
            self.face(key, prev)

    def prism(self, key, footprint, bottom, top):
        self.sweep(key, [[(x, y, z) for x, y in footprint] for z in (bottom, top)])

    def box(self, key, x, y, z, dx, dy, dz):
        self.prism(key, _rect((x, y), (1, 0), dx, dy), z-dz/2, z+dz/2)

    def beam(self, key, a, b, width, height):
        # Rectangular timber/stone along a 3D segment, keeping its sides plumb.
        axis = _unit(a[:2], b[:2])
        self.sweep(key, [[(*_offset(p, axis, 0, s*width/2), p[2]+h*height/2)
                          for s, h in ((-1,-1),(1,-1),(1,1),(-1,1))] for p in (a,b)])

    def turned(self, key, x, y, profile, sides=10):
        self.sweep(key, [[(x+r*cos(tau*i/sides), y+r*sin(tau*i/sides), z)
                          for i in range(sides)] for z, r in profile])

    def emit(self, col, mats, name, tile=2., bevel=0., pose=None, smooth=False):
        if not self.faces:
            return
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.verts, [], self.faces)
        mesh.update()
        for key in self.slots:
            mesh.materials.append(mats[key])
        if len(self.slots) > 1:
            mesh.polygons.foreach_set('material_index', self.indices)
        obj = bpy.data.objects.new(name, mesh)
        if pose:
            obj.location, obj.rotation_euler.z = pose
        finalize_object(obj, col, meters_per_tile=tile, bevel_width=bevel,
                        bevel_segments=1, shade_smooth=smooth)
        self._granite_uv(mesh, tile)
        if 'Farmland' in self.slots:
            # Bake the 260 m agricultural tile scale into UV0 once for
            # albedo/normal/ORM. Avoid conflicting exporter transforms.
            layer = mesh.uv_layers['UVMap'].data
            uv = np.empty((len(layer),2),dtype=np.float32)
            layer.foreach_get('uv',uv.ravel())
            ids = np.repeat(self.indices,np.fromiter(map(len,self.faces),dtype=np.int32))
            uv[ids==self.slots['Farmland']] *= tile/260.
            layer.foreach_set('uv',uv.ravel())
        return obj

    def _granite_uv(self, mesh, tile):
        # plaza_granite is an atlas of four-by-four plaza bays, not a plain slab.
        # Keep granite, cobbles and aggregate on their own parts of the photograph.
        keys = self.slots.keys() & {'Pearl','Grey','Concrete','Pebble','Gutter','Plaza'}
        if not keys:
            return
        layer = mesh.uv_layers['UVMap'].data
        uv = np.empty((len(layer),2),dtype=np.float32)
        layer.foreach_get('uv',uv.ravel())
        sizes = np.fromiter(map(len,self.faces),dtype=np.int32)
        starts = sizes.cumsum()-sizes
        ids = np.repeat(self.indices,sizes)
        lo = np.minimum.reduceat(uv,starts,axis=0)
        hi = np.maximum.reduceat(uv,starts,axis=0)
        # Preserve the aspect ratio on carvings and blocks. No tiling of joints
        # across the lotus finials, coping, concrete and individual curb stones.
        local = uv - np.repeat((lo+hi)*.5,sizes,axis=0)
        for key in keys:
            sel = ids == self.slots[key]
            if key in ('Plaza','Pebble','Gutter'):
                x,y = (uv[sel]*tile - bl_xy(780,350)).T
                c,s = cos(-.36),sin(-.36)
                metres = 3.84 if key == 'Plaza' else .93
                uv[sel,0] = (x*c+y*s)/metres
                uv[sel,1] = (y*c-x*s)/metres
            else:
                scale = np.minimum(tile*.073,np.min((.026,.067)/np.maximum(hi-lo,1e-6),axis=1))
                uv[sel] = local[sel]*np.repeat(scale,sizes)[sel,None] + (.145,.674)
        layer.foreach_set('uv',uv.ravel())


def _ribbon(a, b, width, bow=0.):
    """Quadratic centreline with circular end caps, unioned at junctions by the CDT."""
    d = _unit(a, b)
    length = dist(a, b)
    n = max(1, ceil(length/6)) if bow else 1
    r = width/2
    path = [_offset(a, d, length*i/n, bow*4*i*(n-i)/(n*n)) for i in range(n+1)]
    rim = []
    for points in (path, path[::-1]):
        for i, p in enumerate(points[:-1]):
            tangent = _unit(points[max(i-1, 0)], points[i+1])
            if i == 0:
                rim.extend(_offset(p, tangent, -r*sin(t*pi/10), r*cos(t*pi/10))
                           for t in range(10))
            rim.append(_offset(p, tangent, 0, -r))
    return rim


class _Blocks(defaultdict):
    """Trim the few crossing faces too. Even a millimetre of overhang
    can make the runtime skip batching an entire 160 m tile.
    """
    def __init__(self):
        super().__init__(_Mesh)

    def at(self,p):
        return self[int(p[0] // 160), int(p[1] // 160)]

    @staticmethod
    def pieces(poly,axis=0):
        if axis==2:
            yield poly
            return
        cut = (min(p[axis] for p in poly)//160+1)*160
        if max(p[axis] for p in poly)<=cut:
            yield from _Blocks.pieces(poly,axis+1)
            return
        left,right = [],[]
        for a,b in _pairs(poly):
            if a[axis]<=cut:
                left.append(a)
            if a[axis]>=cut:
                right.append(a)
            if (a[axis]-cut)*(b[axis]-cut)<0:
                p = list(_mix(a,b,(cut-a[axis])/(b[axis]-a[axis])))
                p[axis] = cut
                left.append(tuple(p))
                right.append(tuple(p))
        for part in (left,right):
            if len(part)>=3:
                yield from _Blocks.pieces(part,axis+1)

    def emit(self,col,mats,name,tile,bevel=0.):
        out = defaultdict(_Mesh)
        for (i,j),mesh in self.items():
            # Reindex by source vertex, not coordinate. Two adjacent walers
            # may have coincident end caps but remain separate closed beams.
            remap = defaultdict(dict)
            keys = list(mesh.slots)
            inside = [160*i<=x<=160*(i+1) and 160*j<=y<=160*(j+1) for x,y,z in mesh.verts]
            for face,idx in zip(mesh.faces,mesh.indices):
                poly = [mesh.verts[v] for v in face]
                whole = all(inside[v] for v in face)
                source = None if whole else dict(zip(poly,face))
                for part in ([poly] if whole else self.pieces(poly)):
                    cell = (i,j) if whole else tuple(int(sum(p[k] for p in part)/len(part)//160) for k in (0,1))
                    batch,lookup = out[cell],remap[cell]
                    ids = []
                    for k,p in enumerate(part):
                        key = face[k] if whole else source.get(p,p)
                        if key not in lookup:
                            lookup[key] = len(batch.verts)
                            batch.verts.append(p)
                        ids.append(lookup[key])
                    if len(set(ids))>=3:
                        batch.face(keys[idx],ids)
        for (i,j),mesh in sorted(out.items()):
            mesh.emit(col,mats,f'{name}_{i}_{j}',tile,bevel)


def _extend_channels(rivers):
    """Replace only the straight PDF crop lines. Interpolate both banks
    together, keeping their end sections transverse to the flow."""
    def extend(loop, test, centreline):
        i, = [i for i,(a,b) in enumerate(_pairs(loop)) if test(a,b)]
        a,b = loop[i],loop[(i+1)%len(loop)]
        first,second = [],[]
        for u,v,du,dv in centreline:
            first.append(bl_xy(u+du,v+dv))
            second.append(bl_xy(u-du,v-dv))
        assert dist(a,first[0]) < dist(a,second[0])
        loop[i+1:i+1] = first + second[::-1]

    extend(rivers[2],lambda a,b:min(a[0],b[0])>350 and dist(a,b)>90,
           [(1510,517,-42,-35),(1630,375,-41,-36),(1790,215,-36,-39),
            (2000,48,-31,-44),(2260,-111,-28,-47),(2470,-249,-34,-45),
            (2680,-435,-39,-39),(3000,-790,-42,-35)])
    extend(rivers[2],lambda a,b:max(a[1],b[1])<-475 and dist(a,b)>55,
           [(1189,1890,60,-19),(1236,2070,56,-10),(1258,2290,56,0),
            (1233,2560,57,7),(1215,2850,54,0),(1260,3090,55,-17),
            (1430,3480,54,-22)])
    extend(rivers[1],lambda a,b:max(a[0],b[0])<-348 and dist(a,b)>25,
           [(45,1678,-1,28),(-155,1664,-4,28),(-425,1606,-5,29),
            (-705,1568,-1,28),(-1010,1580,4,29),(-1390,1668,6,29)])
    return rivers


def _survey():
    """One bit per even-odd feature. Different features union, holes toggle their own bit."""
    layers = json.loads((ROOT/'evidence/map/geometry.json').read_text(encoding='utf8'))['layers']
    regions = defaultdict(int)
    contours = []
    def region(key, rings):
        bit = 1 << len(contours)
        regions[key] |= bit
        contours.append((bit, rings))

    def rings(layer, feature=0):
        return [[bl_xy(*p) for p in loop[:-1]] for i, loop in enumerate(
            layers[layer]['features'][feature]['rings'])
            if len(loop) > 3 and not (layer == 'paving' and i in (11, 15, 28))]

    lake = rings('lake')
    # The pet/animal land masks also occur as holes in lake. Use the lake's
    # coordinates once to avoid a second shoreline up to a metre away.
    assert len(lake) == 7 and len(rings('pet_island')) == 1
    # The PDF island fill runs through the G14 deck. Trace the inlet
    # inside its surveyed boardwalk so the six posts actually stand in
    # water, while retaining the PET_G14_SHORE landing on dry ground.
    shore = lake[1]
    first,last = [min(range(len(shore)),key=lambda i:dist(shore[i],bl_xy(*p)))
                  for p in ((723.342,806.698),(680.745,863.757))]
    shore[first+1:last] = [bl_xy(*p) for p in (
        (722,811),(716,815),(708,817),(699,819),(692,823),
        (686,830),(684,839),(685,846),(685,851),(683,858))]
    water = lake + [rings('animal_island')[1]] + _extend_channels(rings('rivers'))
    # Carve Yonglian Town's central Yonglian Lake (永联湖) & East/South Moat (护城河)
    # directly into the unified CDT (strictly west of Miaofeng Rd, X < -326, zero park impact).
    def _spine_ring(spine):
        left_pts, right_pts = [], []
        for idx, (x, y, r) in enumerate(spine):
            prv = spine[max(0, idx - 1)]
            nxt = spine[min(len(spine) - 1, idx + 1)]
            tx, ty = nxt[0] - prv[0], nxt[1] - prv[1]
            tl = max(1e-5, hypot(tx, ty))
            nx, ny = -ty / tl, tx / tl
            left_pts.append((x + nx * r, y + ny * r))
            right_pts.append((x - nx * r, y - ny * r))
        # Rounded end-caps for natural Jiangnan lake & canal silhouette
        x0, y0, r0 = spine[0]
        tx0, ty0 = spine[1][0] - x0, spine[1][1] - y0
        a0 = atan2(-ty0, -tx0)
        cap0 = [(x0 + r0 * cos(a0 + (k - 2) * pi / 6), y0 + r0 * sin(a0 + (k - 2) * pi / 6)) for k in range(5)]
        xe, ye, re = spine[-1]
        txe, tye = xe - spine[-2][0], ye - spine[-2][1]
        ae = atan2(tye, txe)
        cape = [(xe + re * cos(ae + (k - 2) * pi / 6), ye + re * sin(ae + (k - 2) * pi / 6)) for k in range(5)]
        return cap0 + right_pts[1:-1] + cape + left_pts[-2:0:-1]

    yonglian_lake_ring = _spine_ring([
        (-569.1, 454.1, 33.5),
        (-552.0, 398.0, 29.0),
        (-532.0, 332.0, 25.0),
        (-522.0, 265.0, 24.5),
        (-512.0, 196.0, 25.0),
        (-492.0, 142.0, 21.0),
        (-448.0, 122.0, 14.5),
        (-362.0, 118.0, 12.0),
    ])
    yonglian_moat_ring = _spine_ring([
        (-345.0, 390.0, 13.5),
        (-342.0, 275.0, 14.5),
        (-344.0, 165.0, 15.5),
        (-348.0, 82.0, 15.5),
        (-368.0, 12.0, 14.5),
        (-425.0, -32.0, 14.5),
        (-510.0, -48.0, 13.5),
        (-620.0, -25.0, 13.0),
    ])
    # The same bank toggles both lake parity and the pasture exclusion.
    region('water', water[:6]+water[7:])
    region('cow', [lake[6]])
    # Toggle the park lake only. Including the town water bits here would
    # flood Cow Island when the independent town polygons are added.
    contours[-1] = (regions['water'] | regions['cow'], contours[-1][1])
    region('water', [yonglian_lake_ring])
    region('water', [yonglian_moat_ring])
    # Constrain the field margin to the river centreline and the roadside.
    # Classifying large distant triangles by centroid left a sawtooth edge.
    region('developed', [[(-915.,-65.), (-318.,-65.), (-318.,-421.),
                          (-176.,-422.), (56.,-431.), (178.,-449.), (201.,-302.),
                          (226.,-127.), (289.,21.), (390.,197.), (383.,249.),
                          (121.,345.), (-298.,501.), (-915.,724.)]])
    for key in ('ring_road', 'paving', 'other_paving', 'decks'):
        for i in range(len(layers[key]['features'])):
            region(key, rings(key, i))
    region('north', [[bl_xy(x,y) for x,y in ((730,305),(830,305),(830,395),(730,395))]])
    region('workshop', [[bl_xy(x,y) for x,y in ((935,740),(1125,740),(1125,1055),(935,1055))]])

    region('courts', [[bl_xy(*quarter_uv(x,y)) for x,y in COURT]])
    region('amuse', [[bl_xy(x,y) for x,y in AMUSEMENT]])
    region('sports', [[bl_xy(x,y) for x,y in SPORTS_APRON]])
    # The front of the stage is paved. The remainder of the plaza is turf.
    region('apron', [[bl_xy(*quarter_uv(x,y)) for x,y in
                      ((9.,64.),(9.,121.),(32.,121.),(32.,64.))]])

    # Scan the original feature parity, including holes. Only fill missing runs,
    # never extrude a second road along an already paved street.
    bins = defaultdict(list)
    for bit,loops in contours:
        for ring in loops:
            for (x,y),(u,v) in _pairs(ring):
                if y != v:
                    for k in range(int(min(y,v)//4),int(max(y,v)//4)+1):
                        bins[k].append((x,y,v,(u-x)/(v-y),bit))
    covered = sum(regions[k] for k in ('paving','other_paving','ring_road','decks','north','workshop','courts','apron','sports','amuse'))
    def missing(p):
        x,y = p
        mask = 0
        for a,b,c,slope,bit in bins[int(y//4)]:
            if (b>y)!=(c>y) and x<a+slope*(y-b):
                mask ^= bit
        return bool(mask & regions['water']) or not mask & covered

    graph = CONTRACT['nav_graph']
    seen = set()
    for edge in graph['edges']:
        pair = tuple(sorted((edge['from'], edge['to'])))
        nodes = [graph['nodes'][nid] for nid in pair]
        if (pair in seen or edge.get('bridge_id') or edge.get('indoor')
                or any(n.get('indoor') or n['kind']=='island' for n in nodes)
                or any(k.startswith('COW_') or k=='BR_01_APP_A' for k in pair)
                or all(k.startswith('WATERPARK_TERRACE') for k in pair)):
            continue
        seen.add(pair)
        a, b = (bl_xy(n['u'], n['v']) for n in nodes)
        if dist(a, b) < .01:  # co-located plaza / bridge-head nodes
            continue
        count = ceil(dist(a,b)/.85)
        start = None
        for i in range(count+1):
            if i<count and missing(_mix(a,b,(i+.5)/count)):
                if start is None:
                    start = i
            elif start is not None:
                p,q = _mix(a,b,start/count),_mix(a,b,i/count)
                region('nav', [_ribbon(p,q,3.25,min(.46,dist(p,q)*.009) if dist(p,q)>18 else 0.)])
                start = None

    for spec in CONTRACT['bridges']:
        a, b = (bl_xy(spec['u'+i], spec['v'+i]) for i in '12')
        axis = _unit(a, b)
        region('bridge', [_rect(_mix(a,b,.5), axis, dist(a,b), spec['width_m'])])
        for p in (a, b):
            if p==a and spec['id'].startswith(('BR_01_', 'BR_03_')):
                region('sill', [_rect(_offset(p,axis,-.45,0),axis,.9,spec['width_m'])])
            else:
                region('landing', [_rect(p, axis, 3.2, spec['width_m']+.5)])

    # At the gate the survey shows cream granite bands framing aggregate borders.
    center = bl_xy(780,350)
    for angle in (-.36, pi/2-.36):
        axis = cos(angle), sin(angle)
        for i in range(-3, 4):
            p = _offset(center, axis, 0, i*11.4)
            region('aggregate', [_rect(p, axis, 77., 2.1)])
            for sign in SIDES:
                region('divider', [_rect(_offset(p,axis,0,sign*1.25), axis, 77., .48)])
    return contours, regions, water


def _subdivision(contours):
    """Blender's constrained polygon fill performs all overlays in one planar subdivision.

    Carry the even-odd masks across constrained edges. This handles nested islands,
    crossing paths, coincident PDF linework and bridge cut-outs without stacked faces.
    """
    points = [Vector(_mix(a,b,i/n)) for a,b in _pairs(BOUNDS)
              for n in (ceil(dist(a,b)/34),) for i in range(n)]
    edges, bits = [], []
    for bit, rings in contours:
        for ring in rings:
            ids = []
            for a, b in _pairs(ring):
                count = ceil(dist(a,b)/3.5)
                for i in range(count):
                    x, y = _mix(a,b,i/count)
                    ids.append(len(points))
                    points.append(Vector((x,y)))
            for pair in _pairs(ids):
                edges.append(pair)
                bits.append(bit)

    rng = Random(325)
    for x in range(-375,420,5):
        for y in range(-515,420,5):
            points.append(Vector((x+rng.uniform(-.67,.67), y+rng.uniform(-.67,.67))))
    # Coarser, jittered agricultural plain beyond survey resolution.
    for x in range(-1236,1290,32):
        for y in range(-1490,1400,32):
            if not (-380 < x < 420 and -520 < y < 420):
                points.append(Vector((x+rng.uniform(-6,6),y+rng.uniform(-6,6))))
    verts, lines, tris, _, src, _ = delaunay_2d_cdt(points, edges, [], 0, .003, True)
    flips = {}
    for (a,b), ids in zip(lines,src):
        if ids:
            mask = 0
            for i in ids:
                mask ^= bits[i]
            flips[a,b] = flips[b,a] = mask
    left = {(a,b): i for i,t in enumerate(tris) for a,b in _pairs(t)}
    masks = [None]*len(tris)
    # The outer hull is dry all round.
    seed = next(i for (a,b),i in left.items() if (b,a) not in left)
    masks[seed] = 0
    stack = [seed]
    while stack:
        i = stack.pop()
        for a,b in _pairs(tris[i]):
            j = left.get((b,a))
            if j is None:
                continue
            mask = masks[i] ^ flips.get((a,b), 0)
            if masks[j] is None:
                masks[j] = mask
                stack.append(j)
            elif masks[j] != mask:
                raise ValueError(f'Open map contour at {verts[a]} ({masks[j] ^ mask})')
    return [tuple(p) for p in verts], tris, masks, left

def _tree(points):
    points = list(points)
    tree = KDTree(len(points))
    for i, (x,y) in enumerate(points):
        tree.insert((x,y,0.), i)
    tree.balance()
    return tree


def _finish(mask, flags):
    if mask & flags['bridge']:
        return None
    if mask & flags['sill']:
        return 'Aged'
    if mask & flags['cow']:
        return None
    if mask & flags['decks']:
        return 'Aged'
    if mask & flags['water']:
        # Survey footpaths over a channel are carried by a timber boardwalk.
        return 'Aged' if mask & (flags['nav']|flags['landing']) else None
    if mask & flags['north']:
        if mask & flags['divider']:
            return 'Pearl'
        return 'Pebble' if mask & flags['aggregate'] else 'Plaza'
    if mask & (flags['courts'] | flags['apron']):
        return 'Courtyard_flagstones'
    if mask & flags['amuse']:
        return 'Warm_Paving'
    if mask & flags['sports']:
        return 'Plaza'
    if mask & (flags['paving'] | flags['landing'] | flags['nav'] | flags['other_paving'] | flags['ring_road']):
        if mask & flags['workshop']:
            return 'Street'
        return 'Loop' if mask & flags['ring_road'] else 'Road'


def _curbs(curbs, drains, a, b, before, after):
    """Road is on the left. Miter gutter and chamfered 160 mm kerb to its right."""
    d = _unit(a,b)
    def miter(axis):
        x,y = axis
        den = max(.6, 1+x*d[0]+y*d[1])
        return (y+d[1])/den, -(x+d[0])/den

    start, end = miter(_unit(before,a) if before else d), miter(_unit(b,after) if after else d)
    def profile(t, section):
        x,y = _mix(a,b,t)
        nx,ny = _mix(start,end,t)
        return [(x+nx*w,y+ny*w,GROUND_Z+h) for w,h in section]

    # Recessed aggregate bed, backed by the curb's vertical inner face.
    p,q = profile(0, [(0,.032),(.155,.032)]), profile(1, [(0,.032),(.155,.032)])
    drains.face('Gutter', drains.add((p[0],p[1],q[1],q[0])))
    length = dist(a,b)
    if length < .035:
        return
    section = [(.155,-.034),(.155,.058),(.167,.07),(.303,.07),(.315,.058),(.315,-.034)]
    n = max(1,round(length/1.28))
    seam = min(.004/length, .1)
    for i in range(n):
        curbs.sweep('Grey', [profile(i/n+seam,section), profile((i+1)/n-seam,section)])


def _terrain(land, river, mats):
    contours, flags, water = _survey()
    pts, tris, masks, left = _subdivision(contours)
    wet = [bool(mask & flags['water']) for mask in masks]
    finish = [_finish(mask,flags) for mask in masks]
    def area(index):
        a,b,c = (pts[v] for v in tris[index])
        return abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*.5
    # Every reassignment reduces the number of unlike shared edges. Iterate
    # to stability without flipping either side of a river, sill or bridge.
    fixed = sum(flags[k] for k in ('water','cow','bridge','landing','decks','sill','north','courts','apron','sports','amuse'))
    candidates = [i for i,m in enumerate(masks) if not m & fixed and area(i)<5.5]
    changed = True
    while changed:
        changed = False
        for i in candidates:
            adjacent = [finish[j] for a,b in _pairs(tris[i])
                        if (j:=left.get((b,a))) is not None and not masks[j]&fixed]
            for key in adjacent:
                if key != finish[i] and adjacent.count(key)>=2:
                    finish[i] = key
                    changed = True
                    break
    coast = [(a,b) for (a,b),i in left.items() if wet[i] and not wet[left[b,a]]]
    dry = {v for i,t in enumerate(tris) if not wet[i] for v in t}
    submerged = {v for i,t in enumerate(tris) if wet[i] for v in t}
    paved = {v for i,t in enumerate(tris) if finish[i] or masks[i] & flags['bridge'] for v in t}
    flat = {v for i,t in enumerate(tris) if masks[i]&flags['cow'] for v in t}
    # Keep the underlying terrain low under both graded ramps, including
    # shoulder cut-outs where the upper terrace meets the ramp sides.
    nodes = CONTRACT['nav_graph']['nodes']
    grades = _tree(_mix(nodes[a]['bl'][:2],nodes[b]['bl'][:2],i/32)
                   for a,b in [('WATERPARK_GATE','WATERPARK_TERRACE_N'),
                               ('WATERPARK_SOUTH_GATE','WATERPARK_TERRACE_S')]
                   for i in range(33))
    shore = _tree(pts[a] for a,b in coast)
    walks = _tree(pts[i] for i in sorted(paved))
    buildings = _tree(bl_xy(p['u'],p['v']) for p in CONTRACT['pois'])

    stops = _tree(n['bl'][:2] for n in nodes.values())

    def altitude(i):
        x,y = pts[i]
        # Fixed dwelling and track foundations must meet terrain across
        # their full footprint, including the soil inside the riding ring.
        rx,ry = local_xy(RANCH_ORIGIN,RANCH_YAW,x/.54+800,900-y/.54)
        if (x < -317 or y > 391 or (abs(rx)<88 and abs(ry)<43) or
            # P08 boardwalk, the lake rockery and P07's north inlet.
            (-60 < x < -8 and -48 < y < 14) or
            ((x+94.5)/50)**2+((y+213.3)/37)**2 <= 1 or
            (-143 < x < -45 and -190 < y < -169)):
            return GROUND_Z
        if i in submerged or i in paved or i in flat or grades.find((x,y,0))[2]<8:
            return GROUND_Z
        p = x,y,0.
        fade = min(1., max(0., (walks.find(p)[2]-2.)/7.),
                   max(0., (stops.find(p)[2]-5.)/6.),
                   max(0.,(buildings.find(p)[2]-11.)/9.), shore.find(p)[2]/8.)
        relief = .32 + .17*sin(.083*x+.041*y) + .105*cos(.058*y-.057*x) + .05*cos(.18*y+.124*x)
        return GROUND_Z + fade*fade*(3-2*fade)*max(0.,relief)

    def depth(i):
        if i in dry:
            return BED_EDGE
        d = shore.find((*pts[i],0.))[2]
        return BED_EDGE+(BED_CENTER-BED_EDGE)*min(d/5.5,1.)

    ground, surface, paths = _Mesh(), _Mesh(), _Mesh()
    def layer(mesh, ids, z):
        return {i: mesh.add([(*pts[i],z(i))])[0] for i in sorted(ids)}
    lawn = layer(ground,dry,altitude)
    basin = layer(ground,submerged,depth)
    mirror = layer(surface,submerged,lambda i: WATER_Z)
    road = {v for i,t in enumerate(tris) if finish[i] for v in t}
    sills = [(bl_xy(s['u1'],s['v1']),_unit(s['p1_bl'][:2],s['p2_bl'][:2]))
             for s in CONTRACT['bridges'] if s['id'].startswith(('BR_01_', 'BR_03_'))]
    def level(i):
        if i in flat:
            for (x,y),(dx,dy) in sills:
                px,py = pts[i]
                if hypot(px-x,py-y)<3.1:
                    return PAVEMENT+.05*max(-1,min(0,((px-x)*dx+(py-y)*dy)/.9))
        return PAVEMENT
    top = layer(paths,road,level)
    soffit = layer(paths,road,lambda i: PAVEMENT-.165)
    for i,t in enumerate(tris):
        if wet[i]:
            ground.face('Bed',tuple(basin[v] for v in t))
            surface.face('Water',tuple(mirror[v] for v in t))
        else:
            ground.face('Lawn' if masks[i]&flags['developed'] else 'Farmland',
                        tuple(lawn[v] for v in t))
        if finish[i]:
            paths.face(finish[i],tuple(top[v] for v in t))
            paths.face('Mortar',tuple(soffit[v] for v in reversed(t)))

    # One closed solid, with vertical stitched retaining walls, not a stack of planes.
    for a,b in coast:
        ground.face('Quay',(basin[b],basin[a],lawn[a],lawn[b]))
    # Close the skirt and floor against the *actual* hull (including the
    # intermediate samples) so there are no cracks or long T junctions.
    hull = [(a,b) for a,b in left if (b,a) not in left]
    foot = {a:ground.add([(*pts[a],-2.1)])[0] for a,b in hull}
    hub, = ground.add([(0.,0.,-2.1)])
    for a,b in hull:
        ground.face('Bed',(lawn[b],lawn[a],foot[a],foot[b]))
        ground.face('Bed',(hub,foot[b],foot[a]))
    terrain = ground.emit(land,mats,'Park_Terrain_Islands_And_Beds',5.)
    terrain['Outer_Field_Horizon'] = 'continuous_CDT'
    for f in terrain.data.polygons:
        f.use_smooth = f.material_index == ground.slots['Lawn']
    surface.emit(river,mats,'Water_Surface_Main',6.,smooth=True)

    curb_edges, curbs, drains, fascia = [], _Blocks(), _Blocks(), _Mesh()
    for (a,b),i in left.items():
        if not finish[i]:
            continue
        j = left[b,a]
        if finish[j]:
            continue
        deck = finish[i] == 'Aged'
        paths.face('Walnut' if deck else 'Grey',(top[b],top[a],soffit[a],soffit[b]))
        if masks[j] & flags['bridge']:
            continue
        p,q = pts[a], pts[b]
        if deck:
            if dist(p,q) > .1:
                fascia.beam('Walnut', (*p,.318), (*q,.318), .14,.22)
            if wet[i] and dist(p,q) > 1.:
                fascia.turned('Tar', *_mix(p,q,.5), [(-1.61,.115),(.294,.115)], 8)
        elif not wet[j] and not (masks[i]|masks[j]) & (flags['cow']|flags['landing']):
            curb_edges.append((a,b))
    prev = {b:pts[a] for a,b in curb_edges}
    nxt = {a:pts[b] for a,b in curb_edges}
    for a,b in curb_edges:
        mid = _mix(pts[a],pts[b],.5)
        _curbs(curbs.at(mid),drains.at(mid),pts[a],pts[b],prev.get(a),nxt.get(b))
    paths.emit(land,mats,'Paths_Piazzas_And_Timber_Decks',2.4)
    curbs.emit(land,mats,'Granite_Curb_160mm',1.25)
    drains.emit(land,mats,'Recessed_Pebble_Drainage',.38)
    fascia.emit(land,mats,'Boardwalk_Stringers_And_Piles',1.5)
    return water


def _stations(loop, step):
    """Walk a closed chain with uniform spacing, including across short digitised edges."""
    lengths = [dist(a,b) for a,b in _pairs(loop)]
    length = sum(lengths)
    n = max(3,round(length/step))
    i, base = 0, 0.
    for j in range(n):
        s = j*length/n
        while base + lengths[i] <= s:
            base += lengths[i]
            i += 1
        yield _mix(loop[i],loop[(i+1)%len(loop)],(s-base)/lengths[i])


def _reeds(river, mats, spots, rng):
    prototypes = []
    for k in range(4):
        clump = _Mesh()
        for i in range(15):
            t = (i+rng.random())*tau/15
            u = cos(t),sin(t)
            root = _offset((0,0),u,rng.uniform(.015,.225),0)
            h = rng.uniform(.65,1.42)
            lean = rng.uniform(.20,.62)
            last = None
            key = 'Sedge' if i%3 else 'Reed'
            for j in range(4):
                f = j/3
                p = _offset(root,u,lean*f*f+.09*f,0)
                z = h*(f-.32*f*f)
                row = clump.add([(*_offset(p,u,0,s*(.025-.024*f*f)),z) for s in SIDES])
                if last:
                    clump.face(key, (*last, *row[::-1]))
                last = row
            if i < 3:
                x,y = root
                clump.turned('Sedge',x,y,[(0.,.009),(h,.005)],4)
                clump.turned('Panicle',x,y,[(h-.05,.012),(h+.075,.027),(h+.19,.004)],5)
        for key in clump.slots:
            mats[key].use_backface_culling = False
        proto = clump.emit(river,mats,f'Water_Reeds_{k:02}',.65)
        prototypes.append(proto)
    for j,p in enumerate(spots):
        if j < len(prototypes):
            obj = prototypes[j]
        else:
            obj = bpy.data.objects.new(f'Reed_Clump_{j:04}',rng.choice(prototypes).data)
            finalize_object(obj,river,auto_uv=False)
        obj.location = (*p, WATER_Z-.215)
        obj.rotation_euler.z = rng.random()*tau
        size = rng.uniform(.71,1.31)
        obj.scale = (size,size,size*rng.uniform(.81,1.12))


def _revetment(river, mats, rings):
    rng = Random(4313)
    piles, walers, masonry, coping = _Blocks(), _Blocks(), _Blocks(), _Blocks()
    spots = []
    quays = _quays(river,mats,rings[0])
    def in_box(p, u1,v1,u2,v2):
        x0,y1 = bl_xy(u1,v1)
        x1,y0 = bl_xy(u2,v2)
        return x0 <= p[0] <= x1 and y0 <= p[1] <= y1

    def timber(i,p):
        return (i == 6 or (i == 0 and in_box(p,465,407,649,585)) or
                (i == 1 and p[1] > bl_xy(0,858)[1]))

    def stone(i,p):
        return (i in (0,1,2,7) and (in_box(p,839,736,1126,1140)
                or in_box(p,625,545,771,728) or in_box(p,301,598,503,858)))

    # The first seven are the compound lake, then the pond and three outer rivers.
    for i,raw in enumerate(rings):
        area = sum(x*v-y*u for (x,y),(u,v) in _pairs(raw))
        loop = raw if (area > 0) == (i not in range(1,7)) else raw[::-1]
        # All loops now put the water to the left.
        if i in (0,1,6):
            stakes = list(_stations(loop,.143))
            for a,b in _pairs(stakes):
                if not timber(i,a):
                    continue
                d = _unit(a,b)
                x,y = _offset(a,d,0,.062)
                z = GROUND_Z+rng.uniform(-.045,.083)
                dx,dy = rng.uniform(-.018,.018),rng.uniform(-.018,.018)
                piles.at((x,y)).sweep(rng.choice(('Aged','Aged','Walnut')),
                            [[(x+ox+.07*cos(tau*j/9),y+oy+.07*sin(tau*j/9),h)
                              for j in range(9)] for ox,oy,h in ((0,0,-.865),(dx,dy,z))])
            for a,b in _pairs(list(_stations(loop,1.58))):
                if timber(i,a):
                    d = _unit(a,b)
                    p,q = [_offset(v,d,0,.168) for v in (a,b)]
                    mid = _mix(p,q,.5)
                    walers.at(mid).beam('Walnut',(*p,.224),(*q,.224),.108,.139)
                    walers.at(mid).beam('Iron',(*mid,.225),(*_offset(mid,d,0,.067),.225),.052,.052)
        if i in (0,1,2,7):
            for row,(z,h,step) in enumerate(((-.55,.33,1.41),(-.22,.28,1.15),
                                             (.06,.275,1.04),(.335,.133,1.28))):
                for a,b in _pairs(list(_stations(loop,step))):
                    mid = _mix(a,b,.5)
                    if timber(i,mid) or not stone(i,mid):
                        continue
                    d = _unit(a,b)
                    if row == 3:
                        coping.at(mid).prism('Grey',_rect(_offset(mid,d,0,.082),d,dist(a,b)-.01,.52),
                                     z,z+h)
                    else:
                        key = 'Tide' if row == 0 else ('Moss' if rng.random() < .38/row else 'Quay')
                        w = rng.uniform(.35,.41)
                        masonry.at(mid).prism(key,_rect(_offset(mid,d,0,.07),d,dist(a,b)-.008,w),z,z+h-.006)

        for a,b in _pairs(list(_stations(loop,2.4))):
            if not (-370<a[0]<405 and -502<a[1]<407):
                continue
            canal = in_box(a,855,810,949,1085) or in_box(a,1135,760,1280,1080)
            if canal:
                if rng.random()>.48:
                    continue
            elif (stone(i,a) and rng.random() < .7) or rng.random() > (.076 if i < 8 else .034):
                continue
            if in_box(a,403,612,505,715):
                continue
            d = _unit(a,b)
            for j in range(rng.randint(3,7)):
                spots.append(_offset(a,d,rng.uniform(-.3,2.45),rng.uniform(.36,1.03)))
    piles.emit(river,mats,'Driven_Log_Revetment_D140',1.2)
    walers.emit(river,mats,'Timber_Walers_And_Anchors',1.65,.008)
    masonry.emit(river,mats,'Coursed_Stone_Moss_Tidal_Band',1.7)
    coping.emit(river,mats,'Hewn_Granite_Coping',1.35,.012)
    # A clump can lean another 1.22 m from its root. Exclude both bridge
    # footprints and the narrow boardwalks before creating linked instances.
    graph = CONTRACT['nav_graph']
    widths = {b['id']:b['width_m'] for b in CONTRACT['bridges']}
    corridors = []
    for edge in graph['edges']:
        if edge['from']>=edge['to'] and not edge.get('bridge_id'):
            continue
        a,b = [graph['nodes'][edge[k]]['bl'][:2] for k in ('from','to')]
        dx,dy = b[0]-a[0],b[1]-a[1]
        clearance = widths.get(edge.get('bridge_id'),3.25)/2+1.27
        corridors.append((a,dx,dy,max(1e-9,dx*dx+dy*dy),clearance**2))
    def clear(p):
        if any(dist(p,m)<3.95 for m in quays):
            return False
        for a,dx,dy,length2,r2 in corridors:
            x,y = p[0]-a[0],p[1]-a[1]
            t = max(0,min(1,(x*dx+y*dy)/length2))
            if (x-t*dx)**2+(y-t*dy)**2<r2:
                return False
        return True
    _reeds(river,mats,filter(clear,spots),rng)


def _dock(land,mats):
    # (437,675) is the centre of the *existing* polygonal timber landing.
    # Its NE edge is 12.08 m from the centre. Extend the pontoon out past it.
    pose = (bl_xyz(437,675,0.), atan2(38.762,38.42))
    # Wet edges inset 100 mm. Leave the float gangway and northbound walk open.
    rail = _Mesh()
    posts = set()
    for a,b in [((11.98,14.35),(11.98,12.7)),((11.98,8.98),(11.98,1.12)),
                ((11.98,-1.12),(11.98,-14.79)),((11.98,-14.79),(-16.15,-11.72))]:
        bays = ceil(dist(a,b)/1.78)
        for i in range(bays+1):
            x,y = _mix(a,b,i/bays)
            if (x,y) in posts:
                continue
            posts.add((x,y))
            rail.box('Walnut',x,y,PAVEMENT+.525,.15,.15,1.15)
            rail.box('Tar',x,y,PAVEMENT+.06,.17,.17,.16)
            rail.box('Aged',x,y,PAVEMENT+1.12,.192,.192,.052)
        for h in (.48,1.021):
            rail.beam('Walnut',(*a,PAVEMENT+h),(*b,PAVEMENT+h),.116,.105)
    rail.emit(land,mats,'West_Gate_Waterfront_Rails',1.45,.009,pose)
    pier = _Mesh()
    pier.beam('Grey',(11.9,0,.42),(15.2,0,-.088),1.82,.14)
    for side in SIDES:
        pier.beam('Shell',(12.,side*.85,1.37),(15.2,side*.85,.855),.052,.058)
        for x,z in ((12.,.45),(15.2,-.061)):
            pier.box('Shell',x,side*.85,z+.442,.055,.055,.96)
    # Interlocking HDPE float modules, a long finger and perpendicular return.
    for i in range(14):
        for j in range(2):
            pier.box('Pontoon',15.7+i,j-.5,-.285,.988,.988,.532)
            if i < 13:
                pier.box('Pontoon',27.7+j,-1.5-i,-.285,.988,.988,.532)
    for i in range(7):
        pier.turned('Shell',29.14,-1-2*i,[(-.24,.046),(.854,.046)],8)
    for z in (.37,.83):
        pier.beam('Shell',(29.14,-13,z),(29.14,-1,z),.045,.05)
    pier.emit(land,mats,'West_Gate_Blue_Pontoon',1.,.024,pose)

    for i,color in enumerate(('Shell','Sunflower','Rose','Shell','Rose','Shell','Shell','Sunflower')):
        boat = _Mesh()
        # Boat axes: +x bow, y port. Twin moulded hulls under the gunwale.
        for s in SIDES:
            boat.sweep(color, [[(x,s*.59+r*a,z) for a,z in
                               ((-.65,-.57),(.65,-.57),(1.,-.29),(.92,-.115),(-.92,-.115),(-1.,-.29))]
                               for x,r in ((-1.73,.17),(-1.48,.292),(1.17,.292),(1.71,.115))])
            boat.box('Shell',-.14,s*.80,-.055,2.94,.117,.157)
            for x in (-1.02,.78):
                boat.turned('Iron',x,s*.724,[(-.12,.024),(1.245,.024)],7)
            for x in (-.91,.16):
                boat.box(color,x,s*.34,.07,.43,.558,.21)
                boat.box(color,x-.19,s*.34,.299,.107,.54,.382)
            boat.beam('Iron',(-1.55,s*.72,-.072),(-1.99,s*.88,-.014),.022,.024)
        boat.box('Shell',-.02,0,-.183,3.11,1.49,.17)
        boat.box(color,1.283,0,-.034,.65,1.465,.224)
        boat.box('Iron',.71,0,.069,.095,1.12,.082)
        for y in (-.48,-.22,.22,.48):
            boat.box('Tar',.71,y,.126,.155,.131,.065)
        # Arched fabric canopy with a scalloped striped edge.
        for j in range(6):
            y0,y1 = -.923+j*.308,-.923+(j+1)*.308
            key = color if j not in (0,5) else 'Shell'
            for x in (-1.32,1.08):
                boat.box(key,x,(y0+y1)/2,1.14-.14*((y0+y1)/2)**2,.056,.306,.147)
            boat.sweep(key,[[(x,y,1.29-.14*y*y+dz) for y,dz in
                             ((y0,-.065),(y1,-.065),(y1,0),(y0,0))]
                            for x in (-1.337,1.097)])
        dx,dy,angle = (17.12+2.67*i,3.02,pi/2) if i < 4 else (31.22,-2.21-2.89*(i-4),0.)
        ox,oy = _offset(pose[0],(cos(pose[1]),sin(pose[1])),dx,dy)
        boat.emit(land,mats,f'West_Gate_Pedal_Boat_{i+1:02}',1.,.015,
                  ((ox,oy,0.),pose[1]+angle))


class _Bridge:
    """Construction frame: x is chainage from A to B, y left, z absolute."""
    def __init__(self, spec, collection, mats):
        self.spec = spec
        self.col, self.mats = collection, mats
        self.name = spec['id']
        self.width = spec['width_m']
        a,b = (bl_xyz(spec['u'+n],spec['v'+n],0.) for n in '12')
        self.length = dist(a,b)  # use endpoints, not the rounded display span
        self.pose = (a,atan2(b[1]-a[1],b[0]-a[0]))
        self.white = spec['archetype'] == 'white_stone_arch'
        self.three = spec['archetype'] == 'jiangnan_three_arch_stone'
        self.stone = 'Pearl' if self.white else 'Celadon' if self.three else 'Grey'

    def height(self,x):
        t = min(1.,max(0.,x/self.length))
        return PAVEMENT + (self.spec['rise_m']-.05)*sin(pi*t)**(3 if self.white else 2)

    def part(self, mesh, suffix, bevel=0., tile=1.68, smooth=False):
        obj = mesh.emit(self.col,self.mats,self.name+suffix,tile,bevel,self.pose,smooth)
        obj['bridge_id'] = self.name
        if not suffix:
            obj['label'] = self.spec['name']
            for k in ('width_m','rise_m','archetype','lifebuoys','u1','v1','u2','v2'):
                obj[k] = self.spec[k]
        return obj


def _cross(x, half, bottom, top, offset=0.):
    return [(x,offset+y,z) for y,z in ((-half,bottom),(half,bottom),(half,top),(-half,top))]


def _lifebuoy(br, side, f, serial):
    x = f*br.length
    y = side*(br.width/2+.093)
    z = br.height(x)+.656
    mount = _Mesh()
    mount.box('Iron',x,y-side*.133,z+.018,.095,.059,.729)
    for dz in (-.317,.317):
        mount.box('Iron',x,y-side*.126,z+dz,.26,.252,.047)
    br.part(mount,f'_Bracket_{serial}',.007)
    ring = _Mesh()
    # Reflective bands replace sectors of the torus. No coplanar overlaid shells.
    rows = []
    for i in range(64):
        theta = tau*i/64
        row = []
        for j in range(12):
            phi = tau*j/12
            r = .346+.081*cos(phi)
            row.append((x+r*cos(theta), y+.081*sin(phi), z+r*sin(theta)))
        rows.append(ring.add(row))
    for i,(a,b) in enumerate(_pairs(rows)):
        key = 'Reflector' if (i+2)%16 < 4 else 'Rescue'
        for j in range(12):
            ring.face(key,(a[j-1],a[j],b[j],b[j-1]))
    br.part(ring,f'_Lifebuoy_{serial}',smooth=True)


def _timber_bridge(br):
    sluice = br.spec['archetype'] == 'dark_timber_sluice'
    length, half, z = br.length, br.width/2, br.height
    deck, frame, rails, hardware = _Mesh(), _Mesh(), _Mesh(), _Mesh()
    # An odd count leaves a full board and an actual surface vertex at the crown.
    n = 2*round(length/.48)+1
    for i in range(n):
        a,b = length*i/n, length*(i+1)/n
        x0,x1 = a+(.003 if i else 0.), b-(.003 if i<n-1 else 0.)
        # Two sawn V-grooves in the top of each plank. The walking surface
        # never rises above the survey curve, including the crown board.
        left,right = a+(b-a)*.28,a+(b-a)*.72
        xs = [(x0,0),(left-.005,0),(left,.004),(left+.005,0),
              ((a+b)/2,0),(right-.005,0),(right,.004),(right+.005,0),(x1,0)]
        profile = [(x0,z(x0)-.104),(x1,z(x1)-.104)] + [(x,z(x)-d) for x,d in xs[::-1]]
        deck.sweep('Walnut' if i%7 else 'Aged',
                   [[(x,y,h) for x,h in profile] for y in (half,-half)])
    # A recessed spline beneath each shadow line bridges the 6 mm plank joints.
    for i in range(1,n):
        x = length*i/n
        deck.box('Tar',x,0,z(x)-.013,.022,br.width-.04,.014)
    for x in (0.,length):
        deck.box('Tar',x,0,PAVEMENT-.012,.068,br.width-.025,.017)
    br.part(deck,'',.004,2.1)

    runs = ceil(length/1.25)
    xs = [length*i/runs for i in range(runs+1)]
    # Dark continuous subdeck seen through the 6 mm board joints.
    frame.sweep('Tar', [_cross(x,half-.05,z(x)-.13,z(x)-.097) for x in xs])
    for i in range(5):
        y = (i-2)*(half-.215)/2
        frame.sweep('Tar', [_cross(x,.131,z(x)-.417,z(x)-.102,y) for x in xs])
    for a in xs[:-1]:
        frame.box('Walnut',a,0,z(a)-.196,.146,br.width-.06,.186)

    rows = 6 if sluice else max(2,round(length/5.3))
    spacing = length/(rows+1)
    for i in range(1,rows+1):
        x = spacing*i
        soffit = z(x)-.407
        if sluice:
            pier = _Mesh()
            # Recessed stop-log guides on both exposed noses of each concrete bent.
            pier.box('Concrete',x,0,(-1.60+soffit)/2,.599,br.width-.62,soffit+1.60)
            for side in SIDES:
                for flank in SIDES:
                    pier.box('Concrete',x+flank*.195,side*(half-.18),(-1.60+soffit)/2,
                             .216,.305,soffit+1.60)
                hardware.box('Iron',x,side*(half-.305),(soffit-1.57)/2,
                             .169,.04,soffit+1.57)
            pier.box('Concrete',x,0,soffit-.094,.83,br.width+.105,.188)
            br.part(pier,f'_Sluice_Pier_{i:02}',.022,2.15)
            if i in (4,5):
                # Lowered gates with visible blue steel ribs under the eastern bays.
                for side in SIDES:
                    y = side*(half-.47)
                    hardware.box('GateBlue',x+spacing/2,y,-.53,spacing-.61,.126,1.65)
                    for rib in range(1,7):
                        hardware.box('Iron',x+spacing*rib/7,y,-.57,.053,.19,1.71)
        else:
            frame.box('Walnut',x,0,soffit-.087,.323,br.width-.156,.187)
            for s in SIDES:
                y = s*(half-.368)
                frame.turned('Tar',x,y,[(-1.6,.176),(soffit-.137,.176)],10)
                frame.beam('Walnut',(x,y,-.344),(x,s*.37,soffit-.129),.119,.126)

    # The last two dry bays of the workshop bridge open onto the cross street.
    rail_end = length-4.55 if br.name.startswith('BR_07_') else length
    for side in SIDES:
        # BR03 meets the dry western corner of BR02 obliquely. Set
        # the first southern post back on this shared stone landing.
        start = .61 if sluice and side<0 else .082
        bays = round((rail_end-start)/1.97)
        y = side*(half-.098)
        for i in range(bays+1):
            x = start+(rail_end-.082-start)*i/bays
            h = z(x)
            rails.box('Tar',x,y,h+.535,.155,.158,1.132)
            rails.box('Walnut',x,y,h+1.124,.187,.192,.067)
            hardware.box('Iron',x,y,h+.079,.174,.173,.149)
            if not i:
                continue
            a = start+(rail_end-.082-start)*(i-1)/bays
            for level,w in ((.229,.097),(1.036,.14)):
                rails.beam('Walnut',(a,y,z(a)+level),(x,y,h+level),w,.11)
            for j in SIDES:
                u = y+j*.034
                rails.beam('Tar',(a+.058,u,z(a)+.625-.351*j),(x-.058,u,h+.625+.351*j),.067,.087)
    br.part(frame,'_Girders',.009,2.55)
    br.part(rails,'_X_Balustrades',.009)
    br.part(hardware,'_Fittings')
    if br.spec['lifebuoys']:
        fractions = (.29,.67) if sluice else (.52,)
        for i,side in enumerate(SIDES):
            for j,f in enumerate(fractions):
                _lifebuoy(br,side,f,i*len(fractions)+j+1)


def _chi_head(mesh, x, y, z, side, scale):
    """Carved beast mask in an XZ plane. Project the water spout out of
    the wall, with a recessed bore, flared nostrils, brows and cheek curls."""
    def point(u,v,w):
        return (x+scale*u, y+side*scale*v, z+scale*w)

    def ring(cx,cz,d,rx,rz):
        return [point(cx+rx*cos(a),d,cz-side*rz*sin(a))
                for a in (tau*i/16 for i in range(16))]

    def boss(key,cx,cz,base,depth,rx,rz):
        mesh.sweep(key,[ring(cx,cz,base+d*depth,rx*r,rz*r) for d,r in
                        ((0,.77),(.36,1),(.75,.77),(.98,.34),(1,.08))])

    boss('Granite_Relief',0,.065,-.065,.27,.313,.218)
    for s in SIDES:
        boss('Grey',s*.142,.081,.128,.136,.082,.066)
        boss('Mortar',s*.134,.077,.249,.049,.035,.037)
        boss('Granite_Relief',s*.125,-.023,.215,.157,.116,.078)
        boss('Mortar',s*.107,-.014,.367,.014,.027,.016)
        # Swept raised eyebrow curves back into a scroll at each temple.
        for i in range(16):
            a = i*.36
            r = .111-.0055*i
            boss('Grey',s*(.26-r*cos(a)),.157+r*sin(a),.099,.115,.039,.039)
        for i in range(9):
            t = i/8
            boss('Granite_Relief',s*(.17+.18*t),-.11-.037*sin(t*pi*1.6),
                 .16-.094*t,.133,.061-.035*t,.052-.031*t)
    mesh.sweep('Grey',[ring(0,-.105,d,r,r*.72) for d,r in
                      ((.04,.146),(.30,.127),(.37,.159),(.405,.14),(.406,.09),(.17,.084))],False)
    mesh.face('Tar',mesh.add(ring(0,-.105,.177,.085,.061)))


def _quays(col,mats,lake):
    # Orient to the nearest surveyed segment, with local +Y over the water.
    bank = lake if sum(x*v-y*u for (x,y),(u,v) in _pairs(lake))>0 else lake[::-1]
    points = list(_stations(bank,.37))
    sites = []
    for i,uv in enumerate(((880,859),(902,1004),(619,533),(658,569))):
        k = min(range(len(points)),key=lambda j:dist(points[j],bl_xy(*uv)))
        mid = points[k]
        axis = _unit(points[k-5],points[(k+5)%len(points)])
        m = _Mesh()
        m.box('Street',0,-.25,.345,4.32,1.46,.36)
        for j in range(8):
            y,z = .67+j*.379,.472-j*.154
            for s in SIDES:
                m.box('Tide' if j>5 else 'Street',s*.831,y,z-.321,1.648,.378,.642)
                m.box('Moss' if j>4 else 'Celadon',s*1.864,y,z-.333,.391,.379,.966)
            for d in (.105,.149):
                m.box('Grey',0,y+d,z+.002,3.26,.017,.007)
        for s in SIDES:
            x = s*1.85
            m.box('Quay',x,.57,.031,.54,1.21,1.24)
            m.turned('Grey',x,.08,[(.59,.245),(.76,.253),(.81,.188),(.997,.167),
                                    (1.04,.241),(1.18,.234),(1.25,.161)],12)
            # Closed iron mooring ring hanging from the stone neck.
            m.turned('Iron',x,.08,[(.849,.201),(.903,.198)],16)
            m.sweep('Iron',[[ (x+(.135+.022*cos(b))*cos(a),.292+.022*sin(b),
                                .749+(.135+.022*cos(b))*sin(a))
                             for b in (tau*j/7 for j in range(7))]
                            for a in (tau*j/24 for j in range(25))],False)
            _chi_head(m,x,1.18,.292,1,.74)
        m.emit(col,mats,f'Jiangnan_Steps_Mooring_Chi_Spout_{i+1:02}',1.25,.004,
               ((*mid,0.),atan2(axis[1],axis[0])))
        sites.append(_offset(mid,axis,0,1.35))
    return sites


def _stone_post(posts, petals, key, x, y, z, hero):
    """望柱 with a stepped plinth and turned lotus bud."""
    posts.box(key,x,y,z+.566,.225,.225,1.154)
    for h,s,d in ((.098,.306,.19),(.226,.261,.07),(1.066,.258,.073),(1.134,.292,.076)):
        posts.box(key,x,y,z+h,s,s,d)
    if not hero:
        posts.turned(key,x,y,[(z+1.16,.104),(z+1.26,.112),(z+1.35,.035)],8)
        return
    petals.turned(key,x,y,[(z+h,r) for h,r in
                  ((1.166,.107),(1.205,.128),(1.242,.085),(1.271,.115),
                   (1.33,.126),(1.393,.083),(1.468,.009))],12)
    for i in range(8):
        t = tau*i/8
        # Eight fluted petals held clear of the turned central bud.
        petals.turned(key,x+.102*cos(t),y+.102*sin(t),
                      [(z+1.264,.023),(z+1.319,.043),(z+1.398,.005)],5)


def _balustrades(br):
    length, half, z, stone = br.length, br.width/2, br.height, br.stone
    rails, petals, fret, flags = _Mesh(), _Mesh(), _Mesh(), _Mesh()
    n = round((length-.32)/2.2)
    relief = 'Grey' if br.white else 'Celadon' if br.three else 'Mortar'
    for side in SIDES:
        y = side*(half-.164)
        for i in range(n+1):
            x = .16+(length-.32)*i/n
            _stone_post(rails,petals,stone,x,y,z(x),br.white or br.three)
            if br.name.startswith('BR_05_') and i%2==1:
                yy,top = y+side*.136,z(x)+2.62
                flags.turned('Iron',x,yy,[(z(x)+.82,.035),(top,.022)],8)
                flags.turned('Gilt',x,yy,[(top-.02,.04),(top+.04,.063),(top+.11,.009)],8)
                for j in range(13):
                    t = j/12
                    p = x+.59*t
                    d = yy+side*(.037+.113*sin(6.1*t+.7*i)*t)
                    h = top-.093-.086*t+.041*sin(4*t)
                    row = flags.add([(p,d,h+w) for w in (-.57+.13*t,-.52+.13*t,-.043,0.)])
                    if j:
                        for k,mat in enumerate(('Gilt','Cinnabar','Gilt')):
                            flags.face(mat,(last[k],row[k],row[k+1],last[k+1]))
                    last = row
            if i == 0:
                continue
            a = .16+(length-.32)*(i-1)/n
            for h,w,d in ((.092,.304,.174),(.264,.174,.097),(.932,.181,.121)):
                rails.beam(stone,(a,y,z(a)+h),(x,y,z(x)+h),w,d)
            # Recessed carved panels between top and bottom rails.
            u,v = a+.116,x-.116
            slope = (z(x)-z(a))/(x-a)
            def h(t):
                return z(a)+(t-a)*slope
            panel = 'Granite_Relief' if br.white or br.three else stone
            rails.sweep(panel,[_cross(t,.058,h(t)+.311,h(t)+.746,y) for t in (u,v)])
            rails.beam(stone,(u,y,h(u)+.766),(v,y,h(v)+.766),.144,.071)
            for k in SIDES:
                depth = y+k*.07
                def line(p,q):
                    s,t = p
                    r,w = q
                    fret.beam(relief,(s,depth,h(s)+t),(r,depth,h(r)+w),.032,.036)
                m = (u+v)/2
                diamond = [(m-.289,.532),(m,.695),(m+.289,.532),(m,.369)]
                for p,q in _pairs(diamond):
                    line(p,q)
                if br.white or br.three:
                    for j in SIDES:
                        b = m+j*.388
                        end = m+j*((v-u)/2-.069)
                        for sign in SIDES:
                            level = .528+sign*.125
                            line((b,level),(end,level))
                            line((b,level),(b+j*.12,.535))
                            line((end,level),(end-j*.12,.535))
    br.part(rails,'_Carved_Balustrade',.012)
    br.part(fret,'_Jiangnan_Relief',.004)
    if flags.faces:
        br.part(flags,'_Crimson_Silk_Pennants',smooth=True)
    if petals.faces:
        br.part(petals,'_Lotus_Finials',smooth=True)


def _stone_bridge(br):
    length, half, z, stone = br.length, br.width/2, br.height, br.stone
    deck, walls, arch, trim = _Mesh(), _Mesh(), _Mesh(), _Mesh()
    # Opening centres, half spans, crown depths. The shoulders remain solid.
    if br.three:
        dims = [(.214,.112,.61),(.5,.138,.69),(.786,.112,.61)]
    elif br.white:
        dims = [(.5,.211,.897)]
    else:
        dims = [(.5,.342,.632)]
    arch_spans = [(length*c,length*r,z(length*c)-depth) for c,r,depth in dims]
    xs = {length*i/128 for i in range(129)}
    base = -.654
    for c,r,peak in arch_spans:
        for s in SIDES:
            xs.add(c+s*(r+.014))
        count = 33 if br.white else 19 if br.three else 27
        for i in range(count+1):
            xs.add(c-r*cos(pi*i/count))
        for i in range(count):
            t0,t1 = (i+.012)*pi/count,(i+.988)*pi/count
            key = i == count//2
            thickness = (.429 if br.white else .249) + (.077 if key else 0.)
            def block(t,d):
                return c-(r+d)*cos(t), base+(peak-base+d)*sin(t)
            profile = [block(t0,-.015),block(t1,-.015),block(t1,thickness),block(t0,thickness)]
            for side in SIDES:
                y = side*(half-.035)
                depth = .154 if key else .107
                arch.sweep(stone,[[(x,yy,h) for x,h in profile] for yy in (y+depth,y-depth)])
    def underside(x):
        for c,r,h in arch_spans:
            t = (x-c)/r
            if abs(t) < 1.0000001:
                return base+(h-base)*sqrt(max(0.,1-t*t))
        return -1.595

    # A single continuous vault including the intrados, spandrels and abutments.
    stations = sorted(xs)
    walls.sweep('Grey' if br.white else 'Quay',
                [_cross(x,half-.08,underside(x),z(x)-.174) for x in stations])
    deck.sweep(stone,[_cross(x,half,z(x)-.174,z(x)) for x in stations])
    for side in SIDES:
        for level,w,d in ((-.152,.157,.087),(-.243,.112,.075)):
            trim.sweep(stone,[_cross(x,w/2,z(x)+level-d/2,z(x)+level+d/2,side*(half-.021))
                              for x in stations])
        for s in SIDES:
            x = 0. if s == -1 else length
            p = (x,side*(half-.195))
            # The B-side plaza meets the parapet side-on at these two piers.
            if s>0 and br.name.startswith(('BR_05_','BR_09_')):
                continue
            # At turning approaches keep the flared wing out of the walk.
            short = (br.white and s<0) or br.name.startswith(('BR_05_', 'BR_09_'))
            q = (x+(.72 if short else 3.27)*s,side*(half+(.31 if short else 1.12)))
            for h,w,d in ((.085,.435,1.66),(.93,.493,.158)):
                trim.beam(stone,(*p,h+.168),(*q,h-.155),w,d)
            trim.box(stone,*q,.525,.53,.53,.657)
            trim.box(stone,*q,.875,.619,.619,.097)
    if br.three:
        for f in (.344,.656):
            for side in SIDES:
                x,y = length*f,side*(half-.131)
                footprint = [(x-.732,y),(x+.732,y),(x,y+side*1.233)]
                if side < 0:
                    footprint.reverse()
                walls.prism('Mortar',footprint,-1.57,.191)
                trim.prism('Celadon',footprint,.191,.345)
    br.part(deck,'')
    br.part(walls,'_Vault_And_Spandrels',tile=2.55)
    br.part(arch,'_Voussoirs',.011)
    if br.white or br.three:
        crown = _Mesh()
        c,_,peak = arch_spans[len(arch_spans)//2]
        for side in SIDES:
            y = side*(half+.126)
            crown.sweep('Granite_Relief',[
                [(c+s*r, y+d, peak+h) for s,d in ((-1,-.092),(1,-.092),(1,.092),(-1,.092))]
                for h,r in ((-.064,.306),(.382 if br.three else .531,.443))])
            _chi_head(crown,c,y+side*.077,peak+(.136 if br.three else .198),
                      side,.91 if br.three else 1.13)
        br.part(crown,'_Dragon_Gate_Keystone',tile=.96,smooth=True)
    br.part(trim,'_Cornices_And_Wings',.011)

    if br.spec['has_steps']:
        # Treads flank a smooth central strip. Keep the contract surface exposed
        # at both thresholds, the crest and for the entire walkable centreline.
        treads = _Mesh()
        for end in SIDES:
            for i in range(32):
                u,v = 3.23+i*.416,3.23+(i+1)*.416
                x = (u+v)/2 if end < 0 else length-(u+v)/2
                h = z(v)
                for s in SIDES:
                    w = half-.365-.51
                    treads.box('Pearl',x,s*(.51+w/2),h-.109,.414,w,.218)
        br.part(treads,'_Approach_Treads',.008)
    _balustrades(br)


def build_terrain_water_bridges() -> dict:
    """Create all three layers and report source meshes and triangles per collection."""
    land, river, bridges = (ensure_collection(name) for name in
                            ('01_Terrain_And_Paving','02_Water_And_Riparian','03_Bridges_Hero'))
    mats = _materials()
    rings = _terrain(land,river,mats)
    _revetment(river,mats,rings)
    _dock(land,mats)
    for spec in CONTRACT['bridges']:
        bridge = _Bridge(spec,bridges,mats)
        if spec['archetype'].startswith('dark_timber'):
            _timber_bridge(bridge)
        else:
            _stone_bridge(bridge)
    stats = {}
    for col in (land,river,bridges):
        meshes = [obj.data for obj in col.objects if obj.type == 'MESH']
        stats[col.name] = {'meshes':len(meshes),
                           'triangles':sum(len(m.loop_triangles) for m in meshes)}
    return stats

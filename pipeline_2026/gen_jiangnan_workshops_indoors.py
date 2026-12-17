"""Metric Jiangnan streetscape and two accessible working shops for Blender 5.3.

Local X follows the ridge, +Y is the visitor's forward direction and Z=0 is
finished floor. Builders batch joinery by assembly, never by the whole park.
"""
import math
from math import pi, sin, cos, radians, sqrt, ceil, hypot
from pathlib import Path
from random import Random

import bpy
import bmesh
from mathutils import Vector, Matrix
if __package__:
    from . import pbr_kit as kit
else:
    import pbr_kit as kit

C = kit.CONTRACT
POI = {p['id']: p for p in C['pois']}
NODES = C['nav_graph']['nodes']
EXT = '04_Jiangnan_Workshops_Exterior'
INT = '05_WalkIn_Interiors_Hero'
ATLAS = {'S01': 0, 'S02': 1, 'S03': 2, 'S05': 3, 'S06': 4, 'F01': 5}
TAU = 2*pi
SIDES = (-1, 1)
MAT = {}
TYPE = []
LINKS = {}
LANTERNS = {}
BANNERS = []


def palette():
    def add(k, color, rough=.58, coat=0, metal=0, glow=0):
        MAT[k] = kit.get_pbr_material('JN_' + k, base_color=color, roughness=rough,
            clearcoat=coat, metallic=metal, emission_color=color, emission_strength=glow)

    def pbr(k, tex, size, coat=0, tint=(1.,1.,1.), bump=.62):
        MAT[k] = kit.get_pbr_material('JN_' + k, tex, uv_scale=1/size,
            clearcoat=coat, tint=tint, normal_strength=bump)
    pbr('roof','xiaogingwa_tiles',2.36,.28,bump=.48)
    pbr('brick','cyan_brick',1.72)
    pbr('lime','white_plaster',2.7)
    pbr('floor','indoor_kiln_brick',2.32,.25)
    pbr('slate','bluestone_paving',2.3,.12)
    pbr('granite','white_plaster',.48,.04,(.266,.313,.367),1.44)
    pbr('fret','brick_relief',.81,bump=.93)
    pbr('carved','granite_relief',.79,bump=.98)
    pbr('weave','bamboo_weave',.42,bump=.83)
    pbr('paleStone','plaza_granite',1.93)
    pbr('ochre','white_plaster',1.31,.09,(.63,.285,.114))
    add('lifebuoy',(.983,.118,.009),.46)
    pbr('screen','wood_lattice',1.6,.13)
    pbr('oak','aged_timber',2.25,.19,(.73,.52,.39))
    pbr('cedar','aged_timber',1.85,.17,(1.,.92,.77))
    pbr('plaque','workshop_signboards',1.,.065,bump=.24)
    # A small amount of reflected skylight keeps gilding legible under deep eaves.
    tree=MAT['plaque'].node_tree
    shader=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    tree.links.new(shader.inputs['Base Color'].links[0].from_socket,shader.inputs['Emission Color'])
    shader.inputs['Emission Strength'].default_value=.23
    add('lacquer',(.089,.024,.013),.36,.29)
    add('clayTile',(.057,.064,.071),.58,.28)
    add('tileRim',(.138,.147,.147),.49,.18)
    add('gold',(.71,.395,.108),.33,.26,.66)
    add('ink',(.044,.014,.007))
    add('rattan',(.48,.242,.074),.51,.13)
    add('bamboo',(.72,.451,.18),.44,.16)
    add('linen',(.77,.61,.39))
    add('paper',(.93,.776,.495),.76,glow=.15)
    add('silk',(.55,.012,.008),.55)
    add('scarlet',(.81,.032,.012),.4,.16)
    add('coal',(.013,.009,.007))
    add('iron',(.071,.077,.08),.33,.13,.78)
    add('copper',(.61,.19,.055),.29,.27,.81)
    add('porcelain',(.82,.87,.91),.23,.74)
    add('cobalt',(.007,.047,.215),.21,.68)
    add('celadon',(.22,.46,.36),.22,.82)
    add('pottery',(.235,.061,.026),.69)
    add('jar',(.125,.03,.012),.32,.68)
    add('umber',(.042,.014,.009),.24,.81)
    add('amber',(.30,.073,.009),.14,.95,.12)
    add('soy',(.94,.822,.585),.31,.25)
    add('curd',(.99,.909,.713),.56)
    add('dried',(.712,.301,.056),.42,.2)
    add('leaf',(.038,.161,.037),.52)
    add('bud',(.209,.39,.058),.43)
    add('flame',(1.,.179,.019),glow=6.5)
    add('vermilion',(.94,.059,.009),glow=4.5)
    add('light',(1.,.531,.196),glow=5.)
    add('indigo',(.022,.067,.139),.79)
    add('cotton',(.658,.662,.549),.88)
    add('skin',(.594,.324,.191),.57)
    add('greyHair',(.171,.145,.119),.8)
    add('riceWine',(.795,.895,.927),.075,.95,.18,.12)
    add('menuInk',(.026,.008,.003))
    add('menuGold',(1.,.81,.4),.5,glow=.28)
    add('opal',(1.,.792,.43),glow=.48)


class Site:
    """Rigid coordinates shared by the shell, furniture, lettering and lights."""
    def __init__(self, code, pos, yaw=0., interior=False):
        self.code, self.pos, self.yaw, self.interior = code, Vector(pos), yaw, interior
        self.col = bpy.data.collections[INT if interior else EXT]

    def world(self, xyz):
        x,y,z = xyz
        return self.pos + Vector((cos(self.yaw)*x-sin(self.yaw)*y,
                                  sin(self.yaw)*x+cos(self.yaw)*y,z))

    def at(self,x=0,y=0,z=0,a=0,inside=None):
        return Site(self.code,self.world((x,y,z)),self.yaw+a,
                    self.interior if inside is None else inside)

    def link(self, name, data):
        obj = bpy.data.objects.new(self.code+'_'+name, data)
        obj.location, obj.rotation_euler.z = self.pos, self.yaw
        self.col.objects.link(obj)
        return obj

    def lettering(self, body, xyz, size, mat='gold'):
        TYPE.append((self,body,xyz,size,mat))

    def lamp(self, name, xyz, power, radius, target=None, color=(1.,.61,.32)):
        light = bpy.data.lights.new('JN_'+name,'AREA' if target else 'POINT')
        light.color, light.energy = color,power
        obj = self.link(name,light)
        obj.location = self.world(xyz)
        if target:
            light.shape, light.size = 'DISK', radius
            obj.rotation_euler = (self.world(target)-obj.location).to_track_quat('-Z','Y').to_euler()
        else:
            light.shadow_soft_size = radius
        return obj


def lettering_meshes():
    """Evaluate the local calligraphy once per string so it survives mesh-only export."""
    choices = [Path.home()/'.local/share/fonts/fandol/FandolKai-Regular.otf',
               Path('/usr/share/fonts/adobe-source-han-serif/SourceHanSerifCN-Bold.otf'),
               Path('/usr/share/fonts/noto-cjk/NotoSerifCJK-Regular.ttc')]
    path = next((f for f in choices if f.is_file()),None)
    if not path:
        print('Jiangnan: no CJK font, omitting supplementary lettering')
        return
    font = bpy.data.fonts.load(str(path),check_existing=True)
    bold = bpy.data.fonts.load(str(choices[1]),check_existing=True) if choices[1].exists() else font
    glyphs = {}
    outlines = [(TYPE[0][0],'酒',None,1,'ink')]
    outlines += [(site,ch,None,1,'menuGold') for site,_,body,_ in BANNERS for ch in body]
    for site,body,_,size,mat in TYPE+outlines:
        key = (body,mat)
        if key in glyphs:
            continue
        curve = bpy.data.curves.new('JN_Calligraphy', 'FONT')
        curve.font = bold if mat.startswith("menu") else font
        curve.body,curve.size = body,1
        curve.align_x,curve.align_y = 'CENTER','CENTER'
        curve.resolution_u,curve.space_line = 2,1.12
        curve.materials.append(MAT[mat])
        glyphs[key] = site.link('Glyph',curve)
    deps = bpy.context.evaluated_depsgraph_get()
    meshes = {k:bpy.data.meshes.new_from_object(o.evaluated_get(deps)) for k,o in glyphs.items()}
    for mesh in meshes.values():
        kit.apply_box_uv(mesh,1.)
    for obj in glyphs.values():
        data = obj.data
        bpy.data.objects.remove(obj,do_unlink=True)
        bpy.data.curves.remove(data)
    # Bake the single outline into the three urn prototypes. Every linked
    # instance inherits both the diamond and the character in its local frame.
    glyph = meshes.pop(('酒','ink'))
    for proto in LINKS.values():
        mesh = proto.data
        bm = bmesh.new()
        bm.from_mesh(mesh)
        ink = len(mesh.materials)
        mesh.materials.append(MAT['ink'])
        scale = .116/max(abs(v.co.x)*2 for v in glyph.vertices)
        verts = [bm.verts.new((v.co.x*scale,-.261,.28+v.co.y*scale)) for v in glyph.vertices]
        for face in glyph.polygons:
            bm.faces.new([verts[i] for i in face.vertices]).material_index = ink
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
    bpy.data.meshes.remove(glyph)
    # Warp the gilding into the same cloth coordinates as the weave. Shape
    # keys then move the letters and tassels together with the free hem.
    for index,(_,ob,body,point) in enumerate(BANNERS):
        mesh=ob.data
        bm=bmesh.new()
        bm.from_mesh(mesh)
        gold=len(mesh.materials)
        mesh.materials.append(MAT['menuGold'])
        for j,ch in enumerate(body):
            glyph=meshes[ch,'menuGold']
            xs,ys=zip(*[v.co[:2] for v in glyph.vertices])
            mx,my=(max(xs)+min(xs))/2,(max(ys)+min(ys))/2
            scale=.233/max(max(xs)-min(xs),max(ys)-min(ys))
            verts=[]
            for v in glyph.vertices:
                x,y,z=point((v.co.x-mx)*scale,.169+.211*j-(v.co.y-my)*scale/1.494)
                verts.append(bm.verts.new((x,y-.008,z)))
            for face in glyph.polygons:
                bm.faces.new([verts[i] for i in face.vertices]).material_index=gold
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
        ob.shape_key_add(name='Basis')
        wind=ob.shape_key_add(name='Breeze')
        for v in wind.data:
            t=max(0,-v.co.z/1.494)
            v.co.y+=.116*t*t*sin(4*t+v.co.x*2.3)
            v.co.x+=.074*t*t
        for frame,value in ((1,0),(26+index*3,1),(51+index*6,0)):
            wind.value=value
            wind.keyframe_insert(data_path='value',frame=frame)
        action=mesh.shape_keys.animation_data.action
        for fc in action.layers[0].strips[0].channelbags[0].fcurves:
            fc.modifiers.new('CYCLES')
    for ch in {ch for _,_,body,_ in BANNERS for ch in body}:
        bpy.data.meshes.remove(meshes.pop((ch,'menuGold')))
    for site,body,xyz,size,mat in TYPE:
        obj = site.link('Inscription_'+body[:9].replace('\n',''),meshes[body,mat])
        obj.location = site.world(xyz)
        obj.rotation_euler.x = pi/2
        if mat.startswith('menu'):
            # CJK font em boxes vary considerably across Fandol and Source Han.
            # Fit the ink bounds, not the nominal point size, to each board.
            xs = [v.co.x for v in obj.data.vertices]
            ys = [v.co.y for v in obj.data.vertices]
            width = .951 if mat=='menuInk' else 1.078 if '含票' in body else .551
            size = width/(max(xs)-min(xs))
            obj.location = site.world((xyz[0]-.5*size*(max(xs)+min(xs)),xyz[1],
                                       xyz[2]-.5*size*(max(ys)+min(ys))))
        obj.scale = (size,)*3


class Part:
    """One local assembly. Indexed profiles share edges, including the clay pan tiles."""
    def __init__(self, site, name):
        self.site,self.name = site,name
        self.v,self.f,self.mi,self.slots,self.uv,self.smooth = [],[],[],{}, {},[]

    def face(self, mat, indices, uv=None, smooth=False):
        if uv is not None:
            self.uv[len(self.f)] = uv
        if smooth:
            self.smooth.append(len(self.f))
        self.mi.append(self.slots.setdefault(mat,len(self.slots)))
        self.f.append(indices)

    def panel(self,mat,points,uv=None):
        start = len(self.v)
        self.v.extend(points)
        self.face(mat,tuple(range(start,len(self.v))),uv)

    def box(self,mat,center,size,a=0.,pitch=0.):
        x,y,z = center
        dx,dy,dz = (l*.5 for l in size)
        c,s,cp,sp = cos(a),sin(a),cos(pitch),sin(pitch)
        idx = len(self.v)
        for k in (-dz,dz):
            for i,j in ((-dx,-dy),(dx,-dy),(dx,dy),(-dx,dy)):
                u = i*cp+k*sp
                self.v.append((x+c*u-s*j,y+s*u+c*j,z+k*cp-i*sp))
        for f in ((3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)):
            self.face(mat,tuple(idx+i for i in f))

    def grid(self,mat,rows,loop=False,cap=False,smooth=False):
        p = len(self.v)
        n = len(rows[0])
        for row in rows:
            self.v.extend(row)
        for j in range(len(rows)-1):
            r = p+j*n
            for i in range(n if loop else n-1):
                q = r+(i+1)%n
                self.face(mat,(r+i,q,q+n,r+i+n),smooth=smooth)
        if cap:
            self.face(mat,tuple(range(p+n-1,p-1,-1)))
            self.face(mat,tuple(range(len(self.v)-n,len(self.v))))

    def rod(self,mat,start,end,r,n=8,tip=None):
        a,b = Vector(start),Vector(end)
        d = b-a
        u = d.orthogonal().normalized()
        v = d.cross(u).normalized()
        offsets = [u*cos(TAU*i/n)+v*sin(TAU*i/n) for i in range(n)]
        self.grid(mat,[[p+t*k for t in offsets] for p,k in
                       ((a,r),(b,r if tip is None else tip))],True,True,n>8)

    def turn(self,mat,xyz,profile,n=20,cap=True,wave=0):
        x,y,z = xyz
        self.grid(mat,[[(x+r*cos(TAU*i/n),y+r*sin(TAU*i/n),
                         z+h+wave*sin(TAU*7*i/n)*(1-j/(len(profile)-1)))
                        for i in range(n)] for j,(r,h) in enumerate(profile)],True,cap,True)

    def cyl(self,mat,xyz,r,h,n=16):
        self.turn(mat,xyz,[(r,0),(r,h)],n)

    def hoop(self,mat,xyz,r,t,n=20):
        self.turn(mat,xyz,[(r+t*cos(i*pi/3),t*sin(i*pi/3)) for i in range(7)],n,False)

    def ball(self,mat,xyz,r,h=None,n=12):
        self.turn(mat,xyz,[(r*cos(i*.49),(h or r)*sin(i*.49)) for i in range(-3,4)],n)

    def finish(self,bevel=0,segments=2):
        mesh = bpy.data.meshes.new(self.site.code+'_'+self.name)
        mesh.from_pydata(self.v,[],self.f)
        for k in self.slots:
            mesh.materials.append(MAT[k])
        mesh.polygons.foreach_set('material_index',self.mi)
        for i in self.smooth:
            mesh.polygons[i].use_smooth = True
        obj = self.site.link(self.name,mesh)
        # Unit-scale cubic mapping. Atlas UVs are set after the kit's BMesh pass.
        kit.finalize_object(obj,self.site.col,meters_per_tile=1.,bevel_width=bevel,
                            bevel_segments=segments)
        if self.uv:
            layer = mesh.uv_layers['UVMap']
            for i,uvs in self.uv.items():
                for li,uv in zip(mesh.polygons[i].loop_indices,uvs,strict=True):
                    layer.data[li].uv = uv
        mesh.update()
        return obj


def sign(site,code,z,width,y=0):
    """Plaque faces local -Y. Pixel bounds exclude atlas margins and cast shadows."""
    s = site.at(y=y,z=z)
    p = Part(s,'Gilt_Plaque_'+code)
    h = width*.363
    p.box('oak',(0,0,0),(width+.16,.145,h+.16))
    for side in SIDES:
        p.box('lacquer',(side*(width/2+.027),-.082,0),(.066,.084,h+.1))
        p.box('lacquer',(0,-.082,side*(h/2+.026)),(width,.084,.064))
        p.box('gold',(0,-.127,side*(h/2+.024)),(width+.092,.009,.009))
        for side2 in SIDES:
            p.ball('gold',(side*(width/2+.026),-.129,side2*(h/2+.02)),.021,n=8)
    if code in ATLAS:
        row,col = divmod(ATLAS[code],2)
        u0,u1 = ((1076/2048,1992/2048) if col else (56/2048,972/2048))
        v1,v0 = 1-(158+row*682)/2048,1-(531+row*682)/2048
        p.panel('plaque',[(x*width/2,-.078,t*h/2) for x,t in ((-1,-1),(1,-1),(1,1),(-1,1))],
                [(u0,v0),(u1,v0),(u1,v1),(u0,v1)])
    else:
        name = POI[code]['name']
        s.lettering(name,(0,-.079,0),width/(len(name)+.9))
    p.finish(.011)


def lantern(s,x,y,z,top,outside=False):
    socket=s.at(x,y,z)
    key=('lantern',outside,round(top-z,5))
    if key in LANTERNS:
        socket.link('Red_Lantern' if outside else 'Pleated_Pendant',LANTERNS[key])
        if not outside:
            s.lamp('Pendant_pool',(x,y,z-.47),112,.44)
        return
    p = Part(socket,'Red_Lantern' if outside else 'Pleated_Pendant')
    r = .276 if outside else .31
    p.rod('ink',(0,0,.29),(0,0,top-z),.011)
    profile=[]
    for i in range(25):
        t = (i-12)/12
        profile.append((r*sqrt(1-.74*t*t)-.008*(i%2),t*.34))
    p.turn('vermilion' if outside else 'light',(0,0,0),profile,24)
    for i in range(0,25,4):
        rr,h = profile[i]
        p.cyl('rattan' if outside else 'bamboo',(0,0,h-.004),rr+.003,.008,24)
    for signum in SIDES:
        p.cyl('lacquer',(0,0,signum*.36-.042),.151,.084)
        p.cyl('gold',(0,0,signum*.36-.01),.155,.016)
    p.ball('gold',(0,0,-.43),.04)
    for i in range(7):
        t=TAU*i/7
        p.rod('silk',(0,0,-.44),(.046*cos(t),.046*sin(t),-.64),.011,5,tip=.022)
    LANTERNS[key]=p.finish().data
    if not outside:
        s.lamp('Pendant_pool',(x,y,z-.47),112,.44)


def drum_stones(p,x,y,base=0):
    anchor=y
    for t in SIDES:
        y=anchor-(.545 if t<0 and p.site.code in ('S01','S02') else 0)
        u=t*x
        for z,w,d,h,mat in ((.064,.431,.482,.128,'granite'),(.157,.377,.421,.069,'carved'),
                            (.232,.288,.381,.091,'granite')):
            p.box(mat,(u,y,base+z),(w,d,h))
        for j,rad in enumerate((.176,.154,.117,.05)):
            v=y-.147-.018*j
            p.rod('carved' if j%2==0 else 'paleStone',(u,v+.31 if not j else v+.02,base+.388),
                  (u,v,base+.388),rad,18)
        for i in range(10):
            a=TAU*i/10
            p.ball('paleStone',(u+.131*cos(a),y-.176,base+.388+.131*sin(a)),.012,n=5)


def spandrels(p,x,y,z,span):
    # Carved knee braces with a pierced central eye and curled lower edge.
    for side in SIDES:
        pts=[(x+side*span*dx,y,z+span*dy) for dx,dy in
             ((.08,-.76),(.24,-.73),(.35,-.53),(.66,-.38),(.75,-.17),(.98,-.08))]
        for a,b in zip(pts,pts[1:]):
            p.rod('oak',a,b,.056,6)
        p.rod('lacquer',(x,y,z-span*.53),(x+side*.67*span,y,z-.078),.047,6)
        p.rod('cedar',(x,y,z-.093),(x+side*.86*span,y,z-.093),.058,6)


def column(p,x,y,h,r=.145,base=0):
    if h>2.8:
        spandrels(p,x,y,base+h-.062,min(.874,4.6*r))
    p.box('granite',(x,y,base+.065),(3.25*r,3.25*r,.13))
    p.turn('granite',(x,y,base),[(1.6*r,.12),(1.52*r,.178),(1.18*r,.21),
                     (1.43*r,.28),(1.31*r,.35),(1.04*r,.38)],12)
    p.cyl('oak',(x,y,base+.373),r,h-.373,14)
    for dz,mat in ((.39,'iron'),(.444,'gold'),(h-.28,'lacquer')):
        p.cyl(mat,(x,y,base+dz),r+.008,.02 if mat=='gold' else .047,14)
    for j,w in enumerate((2.3,3.,4.1)):
        p.box('lacquer' if j==1 else 'oak',(x,y,base+h-.18+j*.088),(w*r,r*2.35,.091))


def roof(s,w,d,eave,rise,hero=False,stage=False,over=1.05):
    """Concave roof planes, rolled cap courses, pan channels, raised hip tips."""
    a,b = w/2+(.98 if hero else .66),d/2+over
    lift = .98 if stage else (.65 if hero else .47)
    def height(x,y):
        f = abs(y)/b
        g = max(0.,(abs(x)/a-.72)/.28)
        return eave+rise*(1-f)*(.94-.37*f+.06*(1-f)**3)+lift*g*g*(.43+.57*f*f)
    tile = Part(s,'Pan_and_roll_tiles')
    wood = Part(s,'Exposed_eave_rafters')
    ridge = Part(s,'Flying_corners_and_drip_tiles')
    count = max(16,round(2*a/(.202 if hero else .242)))
    step = 2*a/count
    profile = [(0,.079),(.16,.064),(.26,.018),(.50,0),(.74,.018),(.84,.064)]
    if not hero:
        profile = [(0,.076),(.17,.054),(.29,.01),(.66,0),(.84,.053)]
    xs = [(-a+step*(i+t),h) for i in range(count) for t,h in profile]+[(a,.079)]
    m = 9 if hero else 6
    ys = [b*i/m for i in range(-m,m+1)]
    tile.grid('roof',[[(x,y,height(x,y)+h) for x,h in xs] for y in ys],smooth=True)
    # Under-roof boarding, visible on the inside and at the overhang.
    nx = max(10,ceil(a*2/.46))
    xx = [-a+2*a*i/nx for i in range(nx+1)]
    wood.grid('cedar',[[(x,y,height(x,y)-.041) for x in reversed(xx)] for y in ys])
    for i,x in enumerate(xx):
        for y1,y2 in zip(ys,ys[1:]):
            wood.rod('oak',(x,y1,height(x,y1)-.098),(x,y2,height(x,y2)-.098),.073,7)
    for side in SIDES:
        y = side*b
        # Secondary flying rafters project past the round common rafters.
        for x in xx:
            root=y-side*min(1.31,b*.61)
            wood.rod('cedar',(x,root,height(x,root)-.206),
                     (x,y+side*.116,height(x,y)-.121),.074,4)
        for x1,x2 in zip(xx,xx[1:]):
            mid=(x1+x2)*.5
            wood.box('brick',(mid,y-side*.295,height(mid,y)-.045),
                     (x2-x1-.008,.614,.082))
            z1,z2 = height(x1,y),height(x2,y)
            wood.rod('oak',(x1,y,z1-.136),(x2,y,z2-.136),.13,8)
            ridge.rod('clayTile',(x1,y,z1-.006),(x2,y,z2-.006),.068,7)
        for i in range(count+1):
            x = -a+step*i
            z = height(x,y)+.028
            ridge.rod('clayTile',(x,y-side*.14,z+.024),(x,y+side*.107,z),.074,10 if hero else 7)
            if hero or stage:
                ridge.rod('tileRim',(x,y+side*.106,z),(x,y+side*.13,z),.075,12)
                ridge.rod('clayTile',(x,y+side*.129,z),(x,y+side*.143,z),.056,10)
                ridge.rod('tileRim',(x,y+side*.143,z),(x,y+side*.155,z),.023,8)
            else:
                ridge.rod('tileRim',(x,y+side*.105,z),(x,y+side*.124,z),.077,9)
                ridge.rod('clayTile',(x,y+side*.122,z),(x,y+side*.132,z),.052,8)
            if i<count:
                tx=x+step/2
                tz=height(tx,y)-.023
                ridge.panel('clayTile',[(tx+side*u*step,y+side*v,tz+h) for u,v,h in
                     ((-.39,.083,.016),(-.27,.097,-.054),(0,.106,-.088),(.27,.097,-.054),(.39,.083,.016))])
        x = side*a
        for y1,y2 in zip(ys,ys[1:]):
            ridge.rod('clayTile',(x,y1,height(x,y1)+.095),(x,y2,height(x,y2)+.095),.131,10)
        for t in SIDES:
            pts = [(x-side*1.54*(1-f),t*(b-1.84*(1-f)),height(x-side*1.54*(1-f),
                        t*(b-1.84*(1-f)))+.112+.18*f**4) for f in (0,.25,.5,.75,1,1.085)]
            for j,(p,q) in enumerate(zip(pts,pts[1:])):
                ridge.rod('clayTile',p,q,.128-j*.018,9,.109-j*.018)
            ridge.ball('tileRim',pts[-1],.045,.088,8)
    for x1,x2 in zip(xx,xx[1:]):
        z1,z2=height(x1,0),height(x2,0)
        # Pierced ridge band. Open diamonds between the two coping courses
        # remain actual holes when viewed against the sky.
        for t in SIDES:
            ridge.rod('fret',(x1,0,z1+.365+t*.135),
                      (x2,0,z2+.365-t*.135),.043,4)
        for mat,rad,h in (('clayTile',.205,.094),('fret',.093,.194),('clayTile',.111,.589)):
            ridge.rod(mat,(x1,0,z1+h),(x2,0,z2+h),rad,8)
    for t in SIDES:
        end = height(a,0)+.493
        for i in range(3):
            ridge.rod('fret',(t*(a-.41),0,end+.048*i),
                      (t*(a+.29-.08*i),0,end+.44+.096*i),.117-.021*i,8,.023)
        ridge.rod('tileRim',(t*a,0,end+.517),(t*(a-.195),0,end+.607),.065,8,.017)
        ridge.turn('clayTile',(t*a,0,end),[(.17,0),(.21,.12),(.117,.24),(.084,.39),(.015,.54)],10)
        ridge.ball('tileRim',(t*(a-.22),0,end+.17),.125,n=10)
    # Match the glaze to the farmstead's fired clay, including exposed ends.
    if s.code=='F01':
        for part in (tile,ridge):
            part.mi = [part.slots.setdefault('ochre',len(part.slots))]*len(part.mi)
    tile.finish()
    wood.finish()
    ridge.finish()
    return height


def timber_gable(p,w,d,h,top):
    for t in SIDES:
        x=t*(w/2+.069)
        for z in (.687,h-.89,h-.027):
            p.box('oak',(x,0,z),(.165,d,.181))
        for j in range(-2,3):
            y=j*(d-.46)/4
            high=top(x,y)-.122
            p.box('oak',(x,y,high/2),(.187,.182,high))
            p.box('paleStone',(x,y,.211),(.265,.267,.422))
        for side in SIDES:
            for j in range(5):
                y=side*d*j/10
                v=side*d*(j+1)/10
                p.rod('oak',(x,y,top(x,y)-.135),(x,v,top(x,v)-.135),.138,4)
            p.rod('cedar',(x,0,top(x,0)-.356),(x,side*.29*d,h-.021),.093,6)


def gable(p,x,d,h,top,hero=False):
    # Overlapping parapets climb in steps towards the ridge.
    n = 5 if hero else 3
    step = d/(2*n)
    for i in range(-n,n):
        y = (i+.5)*step
        cap = top(x,max(0,abs(y)-step/2))+.28
        p.box('lime',(x,y,(cap+h)/2),(.265,step,cap-h))
        for mat,dx,dy,z,dz in (('brick',.33,.08,.012,.09),('clayTile',.47,.20,.11,.12),
                               ('tileRim',.32,.23,.186,.044)):
            p.box(mat,(x,y,cap+z),(dx,step+dy,dz))
        toe=y+math.copysign(step/2-.118,y)
        for j in range(3):
            p.box('fret' if j==1 else 'brick',(x,toe,cap+.243+.089*j),
                  (.342+j*.052,.269+j*.046,.092))
        p.box('clayTile',(x,toe,cap+.514),(.513,.414,.059))
        for j in range(ceil(step/.21)):
            v = y-step/2+.095+j*.21
            p.rod('clayTile',(x-.27,v,cap+.17),(x+.27,v,cap+.17),.053,7)


def lattice(p,x,y,base,w,h,hero=False,solid=True):
    # Mullions, inset border and a continuous chain of lozenge lights.
    if solid:
        p.box('screen',(x,y,base+h/2),(w,.046,h))
    for t in SIDES:
        p.box('oak',(x+t*(w-.068)/2,y,base+h/2),(.079,.146,h+.05))
        p.box('oak',(x,y,base+(1+t)*h/2),(w+.086,.157,.092))
    n = max(2,round(w/(.337 if hero else .49)))
    step = (w-.08)/n
    for i in range(1,n):
        p.box('lacquer',(x+i*step-w/2+.04,y,base+h/2),(.031,.094,h))
    if h>1.31:
        for t in SIDES:
            p.box('oak',(x,y+t*.039,base+h*.093),(w-.083,.063,h*.151))
            p.box('cedar',(x,y+t*.074,base+h*.093),(w-.158,.022,h*.103))
            for j in range(n):
                u=x-w/2+.04+(j+.5)*step
                p.box('lacquer',(u,y+t*.088,base+h*.093),(.091,.023,.091),pitch=pi/4)
    for f in (.18,.82):
        z=base+h*f
        p.box('lacquer',(x,y,z),(w,.104,.043))
        if hero:
            for i in range(n):
                xc = x-w/2+.04+(i+.5)*step
                dz = min(step*.5,h*.118)
                ring=[(xc,y,z+dz),(xc+step*.5,y,z),(xc,y,z-dz),(xc-step*.5,y,z),(xc,y,z+dz)]
                for u,v in zip(ring,ring[1:]):
                    p.rod('cedar',u,v,.018,4)


def wall(p,x,y,w,h,z=0,side=False):
    """Solid 260 mm wall, projecting plinth and eased stone water table."""
    for mat,t,low,high in [('brick',.282,-.105,.55),('slate',.31,.55,.609),('lime',.26,.609,h)]:
        p.box(mat,(x,y,z+(high+low)/2),(w,t,high-low),pi/2 if side else 0)


def railing(p,x,y,length,base=0,seat=True):
    if seat:
        for j in range(3):
            p.box('cedar',(x,y+.13*j,base+.435),(length,.121,.084))
    for z,shift in ((.13,0),(.444,0),(.885,-.113),(.98,-.143)):
        p.box('oak',(x,y+shift,base+z),(length,.094,.073))
    count=ceil(length/.22)
    for i in range(count+1):
        u=x-length/2+length*i/count
        if i%5==0 or i==count:
            p.box('oak',(u,y+.13,base+.221),(.102,.28,.444))
        if seat:
            neck=[(u,y+dy,base+z) for dy,z in ((0,.371),(-.108,.503),(-.147,.655),
                                                (-.124,.799),(-.081,.881),(-.143,.98))]
            for start,end in zip(neck,neck[1:]):
                p.rod('lacquer',start,end,.036,6)
        else:
            p.rod('lacquer',(u,y,base+.423),(u,y-.13,base+.96),.036,6)
        if i<count:
            p.rod('cedar',(u,y-.035,base+.54),(u+length/count,y-.108,base+.86),.022,5)


def door(s,side,front):
    # Hinged local frames start on the jamb. A 105° inward turn keeps the apron free.
    leaf=s.at(side*1.797,front+.11,0,-side*radians(105))
    p=Part(leaf,'Open_leaf_105_'+('R' if side>0 else 'L'))
    mid=-side*.84
    p.box('oak',(mid,0,.398),(1.68,.105,.772))
    for t in SIDES:
        p.box('lacquer',(mid,t*.059,.404),(1.43,.043,.53))
        p.box('cedar',(mid,t*.086,.41),(1.32,.024,.41))
        p.box('oak',(mid+t*.79,0,1.437),(.108,.139,2.814))
    lattice(p,mid,0,.81,1.52,1.945,True,False)
    for h in (.26,1.41,2.52):
        p.cyl('gold',(0,0,h),.068,.182)
        p.box('iron',(-side*.18,0,h+.08),(.42,.163,.062))
    for t in SIDES:
        p.rod('gold',(-side*1.49,t*.115,1.04),(-side*1.49,t*.115,1.28),.025)
        for z in (1.04,1.28):
            p.rod('gold',(-side*1.49,0,z),(-side*1.49,t*.115,z),.027)
    obj=p.finish(.006)
    obj['opening_degrees']=105


def ramp(s,front,width=3.4,length=1.27,drop=.08):
    p=Part(s,'Flush_bluestone_ramp')
    # Top edge lies exactly at floor level and shares the floor boundary.
    p.grid('slate',[[(t*width/2,y,z) for y,z in
           ((front-length,-drop-.08),(front,-drop-.08),(front,0),(front-length,-drop))]
                   for t in SIDES],True,True)
    p.finish(.008)


def frame(s,w,d,top):
    p=Part(s,'Chuandou_posts_and_ties')
    for x in (-w/2+.42,-3.92,3.92,w/2-.42):
        for y in (-d*.293,d*.294):
            if abs(x)<5 or (s.code=='S01' and x>0 and y<0):
                # A raised short post above the cross tie leaves the tasting floor clear.
                low=3.81
            else:
                low=0
            high=top(x,y)-.24
            if low:
                p.cyl('oak',(x,y,low),.127,high-low)
            else:
                column(p,x,y,high)
        p.box('oak',(x,0,3.88),(.234,d-.23,.277))
        p.box('cedar',(x,0,3.722),(.275,d-.27,.053))
        p.box('oak',(x,0,4.87),(.176,d*.61,.186))
        p.cyl('oak',(x,0,4.86),.135,top(x,0)-5.05)
        for t in SIDES:
            p.rod('cedar',(x,0,5.65),(x,t*1.33,4.92),.09,8)
    for x in (-w/2+.42,-3.92,3.92,w/2-.42):
        for side in SIDES:
            y=side*d*.163
            p.box('oak',(x,y,4.604),(.132,.155,1.51))
            p.cyl('cedar',(x,y,5.18),.082,top(x,y)-5.394)
            spandrels(p,x,y,4.804,.56)
    for y in (-.455,-.295,-.163,0,.163,.295,.455):
        p.rod('oak',(-w/2,y*d,top(0,y*d)-.265),(w/2,y*d,top(0,y*d)-.265),.151,14)
    for y in (-d*.295,d*.295):
        p.box('oak',(0,y,3.96),(w,.212,.244))
        p.box('lacquer',(0,y,3.825),(w,.245,.067))
    p.finish(.009,1)


def street_front(s,w,d):
    labels={'S01':'传统豆腐','S02':'花露美酒','S03':'手工粉条','S05':'沙洲糕点'}
    if s.code not in labels:
        return
    # Bend the free hem in two axes while the top stays tied to the bracket.
    side = 1 if s.code in ('S01','S05') else -1
    drop=s.at(side*(w/2-1.41),-d/2-.884,3.625,a=-side*.29)
    p=Part(drop,'Silk_shop_banner')
    p.rod('oak',(0,1.01,.036),(0,-.134,.036),.046)
    p.rod('bamboo',(-.411,0,0),(.411,0,0),.031)
    cloth='indigo' if s.code in ('S01','S03') else 'silk'
    def point(x,t):
        return (x+side*.101*t*t,.069*sin(7*t+4*x)*t,-1.494*t+.083*sin(7*x)*t**4)
    for x1,x2,mat in [(-.345,-.311,'gold'),(-.311,.311,cloth),(.311,.345,'gold')]:
        p.grid(mat,[[point(x1+(x2-x1)*j/8,i/20) for j in range(8,-1,-1)] for i in range(21)],smooth=True)
    for j in range(-5,6):
        x,y,z=point(.058*j,1)
        p.rod('rattan',(x,y,z),(x+.023*side,y,z-.118),.011,6,.006)
    banner=p.finish()
    banner['inscription']=labels[s.code]
    BANNERS.append((drop,banner,labels[s.code],point))
    lantern(s,side*(w/2-2.34),-d/2-.643,2.79,3.69)
    for flank in (side,-side):
        seat=s.at(flank*(w/2-1.918),-d/2-1.573,.03 if s.code in ('S03','S05') else -.03)
        if not safe_point(seat.pos,2.22):
            continue
        bench=Part(seat,'Canal_rest_bench')
        for t in SIDES:
            bench.box('granite',(t*.736,0,.197),(.189,.434,.394))
            bench.box('oak',(t*.736,.218,.621),(.084,.082,.521))
        for j in range(4):
            bench.box('cedar',(0,(j-1.5)*.118,.419),(2.017,.105,.077))
        for h in (.661,.812):
            bench.box('oak',(0,.168,h),(2.017,.057,.117))
        bench.finish(.01,1)
        break


def flagship(room):
    code=room['id']
    tofu=code=='S01'
    node=NODES['WORKSHOP_'+('TOFU' if tofu else 'WINE')+'_DOOR']
    x,y=kit.bl_xy(room['u'],room['v'])
    dx,dy=kit.bl_xy(node['u'],node['v'])
    s=Site(code,(x,y,room['bl_pos'][2]),math.atan2(dx-x,y-dy))
    w,d,h=room['size_m']
    a,b=w/2,d/2
    street_front(s,w,d)
    top=roof(s,w,d,4.06,h-5.18,True,over=1.36)
    hearth=s.at(inside=True)
    frame(hearth,w,d,top)
    p=Part(s,'Hollow_shell_260mm')
    trim=Part(s,'Carved_bays_and_transoms')
    for t in SIDES:
        # The open side of the S01 arcade must also be clear at its gable end.
        setback=(2.84 if tofu else .499) if t>0 else 0
        wall(p,t*(a-.13),setback/2,d-.52-setback,4.66,side=True)
        if setback and tofu:
            p.box('lime',(t*(a-.13),-b+setback/2,3.892),(.26,setback+.53,1.50))
        gable(p,t*(a-.13),d,4.64,top,True)
        # At S01 the street to S03 cuts across the right front corner.
        # Set that window bay back under the eaves as a sheltered through-arcade.
        inset=tofu and t>0
        begin=2.54 if inset else 1.855
        front=-b+setback
        if inset:
            wall(p,2.382,(-b+front+.37)/2,b+front-.37,4.36,side=True)
            wall(p,2.076,-b+.433,.589,4.36)
        elif t>0:
            wall(p,1.984,-b+.338,.485,4.36,side=True)
        length=a-begin
        u=t*(begin+length/2)
        wall(p,u,front+.13,length,.866)
        p.box('lime',(u,front+.13,3.786),(length,.26,1.177))
        if inset:
            p.box('lime',(u,front+.13,4.754),(length,.26,.792))
        for j in range(3):
            xp=t*(begin+(j+.5)*length/3)
            lattice(trim,xp,front+.108,.866,length/3-.045,2.342,True)
            trim.box('oak',(xp,front+.136,.83),(length/3,.396,.092))
            lattice(trim,xp,front+.135,3.42,length/3-.047,.56,False)
        for xp in (begin+length*.48,a-.2):
            yp=front+(.176 if not tofu and t==1 else -.029)
            column(trim,t*xp,yp,4.15)
            if not inset:
                trim.box('granite',(t*xp,yp,-.039),(.472,.472,.093))
        trim.box('oak',(t*1.79,-b+.12,1.427),(.18,.31,2.854))
        for zh in (.198,.648,2.26,2.698):
            trim.box('gold',(t*1.792,-b+.12,zh),(.184,.326,.017))
        door(s,t,-b)
        lantern(s,t*2.316,-b-.59,2.976,3.978,True)
        trim.rod('oak',(t*2.316,-b+.126,3.982),(t*2.316,-b-.86,3.982),.071)
    drum_stones(trim,2.203,-b+(.356 if tofu else .031),-.039)
    for x in (-1.791,1.791):
        spandrels(trim,x,-b-.043,3.885,.884)
    p.box('lime',(0,-b+.13,3.608),(3.71,.26,1.516))
    trim.box('oak',(0,-b-.02,2.938),(3.852,.286,.176))
    trim.box('oak',(0,-b-.071,4.081),(w,.32,.232))
    trim.box('gold',(0,-b-.234,4.018),(w,.018,.022))
    if tofu:
        # The S01 -> S02 edge exits at X=-6.65 on this wall.
        wall(p,1.33,b-.13,w-2.66,4.37)
        p.box('lime',(-a+1.33,b-.13,3.645),(2.66,.26,1.45))
        trim.box('oak',(-a+1.33,b-.143,2.943),(2.71,.35,.183))
        for xj in (-a+.26,-a+2.62):
            trim.box('oak',(xj,b-.13,1.47),(.145,.34,2.94))
        ramp(s.at(-a+1.424,b,a=pi),0,2.26)
    else:
        wall(p,0,b-.13,w,4.37)
    if not tofu:
        timber_gable(trim,w,d,4.35,top)
    p.finish(.012)
    trim.finish(.005,1)
    sign(s,code,3.462,2.746,-b-.226)
    ramp(s,-b)
    p=Part(hearth,'Kiln_brick_paving')
    p.box('floor',(0,0,-.083),(w,d,.166))
    p.finish(.006)
    # Interior joinery and gold-lettered baffle.
    p=Part(hearth,'Wainscot_and_calligraphy_wall')
    for t in SIDES:
        for z,ht,mat in ((.75,.116,'oak'),(2.92,.146,'oak'),(3.12,.032,'gold')):
            inset=(2.84 if tofu else .499) if t>0 else 0
            p.box(mat,(t*(a-.291),inset/2,z),(.122,d-.53-inset,ht))
        for j in range(3):
            if tofu and t>0 and j==0:
                continue
            p.box('oak',(t*(a-.298),(-1+j)*d*.285,2.18),(.141,.165,4.36))
    for t in SIDES:
        # Fretted clerestory screens and a shallow picture rail around the tasting bays.
        for j in range(3):
            p.box('cedar',(t*(a-.346),(j-1)*2.86,2.981),(.068,2.81,.064))
            if tofu and t>0 and j==0:
                continue
            panel=Part(hearth.at(t*(a-.309),(j-1)*2.86,3.387,-t*pi/2),'Clerestory')
            lattice(panel,0,0,-.276,2.61,.552)
            panel.finish(.004,1)
    for i in range(-23,24):
        p.box('cedar' if i%3 else 'oak',(i*.099,b-.304,3.065),(.073,.086,1.88))
    for xj in (-2.412,2.412):
        p.box('oak',(xj,b-.327,2.19),(.181,.181,4.382))
    for z in (2.284,3.888):
        p.box('oak',(0,b-.37,z),(4.89,.137,.142))
    p.finish(.006,1)
    sign(hearth,code,3.213,3.016,b-.464)
    for xj in (-4.93,0,4.93):
        for yj in (-1.91,2.393):
            xlight=xj if xj else (1.885 if yj>0 else -1.952)
            lantern(hearth,xlight,yj,3.038 if xj else 3.196,3.881)
    for xj in (-4.7,0.,4.7):
        hearth.lamp('Warm_beam_wash',(xj,.45,4.33),295,2.35,(xj,3.57,1.03),(1.,.758,.52))
    hearth.lamp('Gilt_wash',(0,b-2.22,3.7),42,2.08,(0,b-.45,3.01),(1.,.78,.52))
    hearth.lamp('Entrance_bounce',(0,-b+.63,3.04),430,3.18,(0,1.52,.68),(1.,.848,.686))
    s.lamp('Shopfront_wash',(0,-b-1.108,4.011),39,3.019,(0,-b,3.18),(1.,.756,.51))
    # Keep the bridge landing and right-hand cross-street unobstructed.
    # Stay on the apron. The line to the wine shop passes through (-1.45,-4.18).
    menu(s.at(-3.087 if tofu else -2.951,-b-.46,-.031 if tofu else -.03,a=.10 if tofu else .213),tofu,True)
    plant(s.at(-4.733,-b-.559,-.074),1.149)
    if tofu:
        plant(s.at(3.837,-3.279),1.077)
    else:
        plant(s.at(2.921,-b-.043,-.075),1.165)
    if tofu:
        s.lamp('Arcade_wash',(4.945,-4.812,3.378),139,2.76,(4.866,-2.76,1.357))
    else:
        plant(s.at(4.062,-b-.069,-.075),.847)
    for t in SIDES:
        plaque=s.at(t*2.105,-b-.079,1.629)
        if t==1:
            plaque=plaque.at(y=.318 if tofu else .152)
        tag=Part(plaque,'Door_couplet')
        tag.box('oak',(0,.052,0),(.229,.104,2.21))
        tag.box('silk',(0,0,0),(.211,.032,2.182))
        verse=(('一磨清香传古法','千家豆味暖江南') if tofu else ('一坛花露藏春色','几盏清芬醉水乡'))
        plaque.lettering('\n'.join(verse[int(t>0)]),(0,-.019,0),.176,'coal' if tofu else 'gold')
        tag.finish(.004)
    return hearth


def scroll(s,body,h=1.93,width=.59):
    p=Part(s,'Hanging_scroll')
    p.box('silk',(0,0,0),(width,.024,h))
    p.box('linen',(0,-.017,0),(width-.094,.016,h-.195))
    p.box('scarlet',(.13,-.033,-h*.388),(.068,.008,.077))
    for t in SIDES:
        p.rod('oak',(-width*.616,0,t*h*.5),(width*.616,0,t*h*.5),.036,10)
        p.rod('gold',(0,0,h*.58),(t*width*.38,0,h*.5),.005,5)
    s.lettering('\n'.join(body),(0,-.032,0),min(width*.61,h*.676/len(body)),'ink')
    p.finish(.004)


def plant(s,scale=1):
    p=Part(s,'Potted_bamboo')
    p.turn('celadon',(0,0,0),[(.19,0),(.2,.05),(.236,.083),(.28,.379),(.305,.4),
                (.305,.446),(.264,.447),(.26,.384)],18)
    p.cyl('ink',(0,0,.38),.266,.019)
    rng=Random(84)
    for i in range(8):
        a=i*2.4
        dx,dy=cos(a),sin(a)
        h=rng.uniform(1.,1.74)
        p.rod('leaf',(.089*dx,.089*dy,.38),(.31*dx,.31*dy,h),.018,6,.01)
        for j in range(8):
            z=.56+(h-.58)*j/7
            x,y=(.12+.027*j)*dx,(.12+.027*j)*dy
            angle=a+rng.uniform(-1.62,1.62)
            u,v=cos(angle),sin(angle)
            l=rng.uniform(.22,.46)
            p.grid('bud' if j%3==0 else 'leaf',[
                [(x+u*f*l-v*w*k,y+v*f*l+u*w*k,z+rise-.023*abs(k)) for k in (-1,0,1)]
                for f,w,rise in ((0,.004,0),(.44,.058,.139),(1,.003,.071))])
    p.finish().scale=(scale,)*3


def voucher(s):
    p=Part(s,'Bridge_voucher_counter')
    p.box('oak',(0,0,.022),(.68,.188,.044))
    p.box('gold',(0,0,.187),(.636,.047,.305))
    p.box('indigo',(0,-.025,.187),(.61,.014,.277))
    s.lettering('跨桥引流券 · 扫码核销台',(0,-.034,.204),.051,'menuGold')
    for t in SIDES:
        p.box('gold',(0,-.034,.19+t*.089),(.53,.004,.006))
    p.finish(.004)


def menu(s,tofu,outside=False):
    p=Part(s,'Timber_menu')
    p.box('oak',(0,0,1.643),(1.258,.082,1.25))
    p.box('paper',(0,-.046,1.612),(1.121,.031,1.115))
    for t in SIDES:
        p.box('cedar',(t*.588,0,1.145),(.064,.103,2.269))
        p.box('oak',(t*.572,0,.047),(.125,.47,.094))
        p.box('gold',(t*.549,-.067,1.62),(.012,.012,1.104))
    p.box('silk',(0,-.069,2.093),(1.184,.042,.271))
    s.lettering('含票免费参观 · 自选体验明码标价',(0,-.092,2.094),.078,'menuGold')
    for z in (1.933,1.652,1.374,1.096):
        p.box('gold',(0,-.067,z),(1.012,.011,.009))
    lines=('现磨豆花','石磨体验','香干礼盒') if tofu else ('米露品鉴','封坛体验','桂花圆子')
    info=next(i for i in C['walkin_interiors'] if i['id']==s.code)
    for j,(body,item) in enumerate(zip(lines,info['menu_items'])):
        s.lettering(f"{body}  {item['price_cny']}元",(0,-.075,1.797-j*.278),.14,'menuInk')
    if outside:
        p.box('oak',(0,-.044,.626),(1.219,.36,.081))
        p.box('lacquer',(0,0,.36),(1.1,.229,.561))
        voucher(s.at(0,-.122,.667))
    p.finish(.008)


def table(p,x,y,w=1.26,d=1.26,h=.805,bench=False):
    for t in SIDES:
        for q in SIDES:
            u,v=x+t*(w*.5-.093),y+q*(d*.5-.075)
            p.box('oak',(u,v,(h-.06)*.5),(.089,.089,h-.06))
            p.box('lacquer',(u,v,.056),(.096,.096,.106))
            if not bench:
                p.box('gold',(u,v,.115),(.095,.095,.012))
                p.box('cedar',(u-t*.074,v,h-.214),(.155,.061,.061),pitch=-t*.68)
        p.box('oak',(x,y+t*(d*.5-.074),h-.133),(w-.109,.087,.116))
        p.box('oak',(x+t*(w*.5-.093),y,.195),(.063,d-.093,.067))
    p.box('cedar',(x,y,.194),(w-.143,.05,.057))
    p.box('oak',(x,y,h-.061),(w,d,.046))
    for j in range(2 if bench else 4):
        rows=2 if bench else 4
        p.box('cedar',(x,y+((j+.5)/rows-.5)*d,h-.022),(w+.022,d/rows-.004,.044))


def bowl(p,x,y,z,tofu):
    r=.129 if tofu else .076
    p.turn('porcelain' if tofu else 'celadon',(x,y,z),
           [(r*k,r*h) for k,h in ((.38,0),(.41,.111),(.394,.16),(.72,.343),(.945,.67),
                                   (1,.831),(.94,.845),(.814,.564),(.44,.294))],16)
    p.cyl('soy' if tofu else 'amber',(x,y,z+r*.674),r*.896,.006)
    for h,k in ((.15,.431),(.685,.969),(.805,1.003)):
        p.turn('cobalt' if tofu else 'gold',(x,y,z+r*h),[(r*k,0),(r*k,.005)],16,False)
    if tofu:
        for i in range(12):
            a=TAU*i/12
            p.ball('cobalt',(x+.104*cos(a),y+.104*sin(a),z+.061),.007,.011,6)
            p.ball(('bud','scarlet','dried')[i%3],(x+.038*sin(i*7),y+.049*cos(i*5),z+.097),.007,.004,6)
        for i in range(4):
            p.ball('curd',(x+.062*cos(i*1.57),y+.062*sin(i*1.57),z+.09),.04,.013,8)
        p.ball('porcelain',(x+.18,y-.054,z+.024),.04,.021,8)
        p.rod('porcelain',(x+.18,y-.04,z+.033),(x+.197,y+.137,z+.063),.013,8)


def bottle(p,x,y,z,h=.274,mat='amber'):
    p.turn(mat,(x,y,z),[(r*h,v*h) for r,v in ((.148,0),(.172,.033),(.172,.54),(.149,.616),
            (.064,.738),(.058,.917),(.079,.929),(.079,.973),(.05,.979))],14)
    p.cyl('silk',(x,y,z+.96*h),.067*h,h*.078,10)
    p.cyl('silk',(x,y,z+.164*h),.176*h,h*.31,18)
    for band in (.172,.447):
        p.cyl('gold',(x,y,z+band*h),.178*h,h*.018,18)
    for i in range(5):
        # Raised gilt plum blossom on a vermilion neck-and-body label.
        a=TAU*i/5
        p.ball('gold',(x+.046*h*cos(a),y-.176*h,z+h*(.322+.046*sin(a))),.024*h,n=6)


def tasting(s,tofu):
    wood=Part(s,'Eight_Immortals_table' if tofu else 'Wine_tasting_table')
    table(wood,0,0)
    for t in SIDES:
        if tofu:
            table(wood,0,t*.926,1.155,.297,.461,True)
        else:
            for x,y in ((0,t*.973),(t*.973,0)):
                table(wood,x,y,.375,.375,.474,True)
    wood.finish(.008)
    p=Part(s,'Douhua_and_condiments' if tofu else 'Celadon_cups')
    for t in SIDES:
        for q in SIDES:
            bowl(p,t*.292,q*.377,.805,tofu)
    p.cyl('lacquer',(0,0,.805),.187,.024)
    for t in SIDES:
        bottle(p,t*.069,0,.83,.25 if tofu else .386,'jar' if t>0 and tofu else 'amber')
    if tofu:
        p.cyl('bamboo',(-.486,0,.805),.067,.181)
        p.cyl('ink',(-.486,0,.985),.059,.004)
        for i in range(13):
            x,y=cos(2.4*i)*.046,sin(2.4*i)*.046
            p.rod('rattan',(-.486+x,y,.978),(-.486+1.31*x,1.31*y,1.116+.025*cos(i)),.005,6)
    p.finish()


def barrel(p,x,y,z,r,h,open_top=True):
    p.turn('cedar',(x,y,z),[(r*.83,0),(r*.92,.07*h),(r,.59*h),(r*.98,h),
            (r*.91,h),(r*.89,.79*h)],24)
    for i in range(22):
        a=TAU*i/22
        for low,high,r0,r1 in ((.07,.59,.92,1.),(.59,1.,1.,.98)):
            p.rod('rattan',(x+r*r0*cos(a),y+r*r0*sin(a),z+low*h),
                 (x+r*r1*cos(a),y+r*r1*sin(a),z+high*h),.009,5)
    for zf,rf in ((.129,.948),(.51,1.018),(.907,1.006)):
        p.turn('iron',(x,y,z+h*zf),[(r*rf,0),(r*rf,.035)],24,False)
    if not open_top:
        p.cyl('oak',(x,y,z+h*.982),r*.96,.028,20)


def liquid_stream(s,name,mat,spout,reach,level,radius):
    # A free jet accelerates under gravity and narrows towards impact.
    x,y,z=spout
    rows=[]
    for i in range(25):
        t=i/24
        r=radius/(1+11*t*t)**.25
        tangent=Vector((0,-reach,-(z-level)*(.08+1.84*t))).normalized()
        across=tangent.cross(Vector((1,0,0)))
        center=Vector((x,y-reach*t,z-(z-level)*(.08*t+.92*t*t)))
        rows.append([center+Vector((r*cos(TAU*j/12),0,0))+across*(r*sin(TAU*j/12))
                     for j in range(12)])
    p=Part(s,name)
    p.grid(mat,rows,True,True,True)
    obj=p.finish()
    obj['noCollision']=True
    obj['fluid']=name


def stone_mill(s):
    plinth=Part(s,'Mill_trestle')
    for t in SIDES:
        for q in SIDES:
            plinth.box('oak',(t*.49,q*.49,.37),(.174,.174,.74))
            plinth.box('slate',(t*.49,q*.49,.064),(.239,.239,.128))
        plinth.box('cedar',(t*.49,0,.284),(.099,1.22,.093))
        plinth.box('oak',(0,t*.49,.648),(1.46,.201,.163))
    plinth.finish(.014)
    p=Part(s,'Rotary_granite_quern')
    p.turn('granite',(0,0,.723),[(.766,0),(.859,.047),(.873,.186),(.851,.219),
           (.785,.219),(.772,.134),(.606,.124),(.606,.251),(.572,.272)],48)
    p.cyl('soy',(0,0,.861),.764,.015,40)
    p.cyl('granite',(0,0,.875),.601,.13,40)
    # Annular runner with real throat, recessed black interior and scored teeth.
    p.turn('granite',(0,0,1.027),[(.099,0),(.582,0),(.619,.044),(.619,.282),
             (.602,.316),(.529,.331),(.154,.331),(.099,.278),(.099,0)],48,False)
    p.cyl('ink',(0,0,1.007),.096,.029)
    for i in range(29):
        # Soaked beans collected by the hopper at the centre of the runner.
        a,r=2.4*i,.013*sqrt(i+1)
        p.ball('bamboo',(r*cos(a),r*sin(a),1.327-.0005*i),.012,.009,7)
    p.hoop('tileRim',(0,0,1.297),.617,.008,40)
    p.hoop('tileRim',(0,0,1.094),.617,.007,40)
    for i in range(52):
        a=TAU*i/52
        p.rod('tileRim',(.224*cos(a),.224*sin(a),1.015),(.604*cos(a+.13),.604*sin(a+.13),1.015),.016,5)
        if i%2==0:
            p.rod('tileRim',(.17*cos(a),.17*sin(a),1.357),(.521*cos(a+.16),.521*sin(a+.16),1.357),.004,4)
    # A tapered square grain hopper sits over the runner's feed eye.
    p.grid('cedar',[[(r*dx,r*dy,z) for dx,dy in ((-1,-1),(1,-1),(1,1),(-1,1))]
                    for r,z in ((.079,1.349),(.202,1.633),(.186,1.637),(.068,1.349))],True)
    p.box('soy',(0,0,1.539),(.313,.313,.074))
    for i in range(73):
        x,y=(i%9-4)*.035,(i//9-3.5)*.036
        p.ball('bamboo' if i%3 else 'soy',(x,y,1.586+.018*cos(i)),.018,.014,6)
    for i in range(40):
        a=TAU*i/40
        p.rod('tileRim',(.616*cos(a),.616*sin(a),1.107),
              (.616*cos(a+.041),.616*sin(a+.041),1.276),.006,4)
    p.box('cedar',(-.58,-.251,1.438),(.761,.147,.151),.409)
    p.cyl('oak',(-.379,-.166,1.293),.051,.261,12)
    p.cyl('iron',(-.379,-.166,1.514),.058,.019,12)
    p.cyl('oak',(-.811,-.344,1.401),.058,.51,12)
    p.rod('rattan',(-.978,-.344,1.844),(-.656,-.344,1.844),.041,12)
    p.cyl('iron',(-.811,-.344,1.876),.062,.039)
    p.cyl('iron',(-.811,-.344,1.534),.064,.061)
    p.box('granite',(0,-1.004,.836),(.505,.231,.069),-pi/2,.112)
    for t in SIDES:
        p.box('granite',(t*.111,-1.004,.887),(.51,.029,.103),-pi/2,.112)
    p.rod('soy',(0,-.779,.897),(0,-1.255,.858),.016,12,.012)
    barrel(p,0,-1.282,0,.389,.49)
    p.cyl('soy',(0,-1.282,.417),.347,.024,36)
    rng=Random(339)
    for i in range(89):
        a=TAU*rng.random()
        r=rng.uniform(.284,.329) if i<55 else rng.uniform(.011,.071)
        cy=-1.282 if i<55 else -1.394
        p.ball('curd',(r*cos(a),cy+r*sin(a),.442),rng.uniform(.004,.012),.004,7)
    for r in (.042,.101,.173):
        p.hoop('curd',(0,-1.394,.442),r,.0025,28)
    p.finish()
    liquid_stream(s,'SoyMilk_Stream','soy',(0,-1.25,.858),.144,.441,.012)
    # Small freestanding demonstration mill, separate from the functioning quern.
    point=s.at(-4.69,.12)
    obj=kit.import_ai3d_glb('ColabAI_stone_mill',point.col,'S01_ColabAI_stone_mill',
                            location=point.pos,rotation_z=point.yaw,target_height_m=1.31)
    if obj:
        # Align the scanned mill's spindle and level its four feet after glTF import.
        mesh=obj.data
        mesh.transform(Matrix.Rotation(-.185,4,'X') @ Matrix.Rotation(-pi/2-.04,4,'Y'))
        bounds=list(zip(*(v.co[:] for v in mesh.vertices)))
        shift=Vector([-(min(axis)+max(axis))/2 for axis in bounds[:2]]+[-min(bounds[2])])
        scale=1.31/(max(bounds[2])-min(bounds[2]))
        mesh.transform(Matrix.Scale(scale,4) @ Matrix.Translation(shift))
        kit.apply_box_uv(mesh,1.)
        mesh.update()
    return bool(obj)


def fire(p,s,x,y):
    p.box('coal',(x,y,.347),(.577,.039,.361))
    p.box('flame',(x,y-.026,.323),(.402,.028,.201))
    for i in range(9):
        a=pi*i/8
        p.box('brick',(x+.314*cos(a),y-.037,.433+.191*sin(a)),(.108,.126,.117),0,-a)
    for i in range(6):
        p.rod('coal',(x-.227,y-.092,.189+i*.044),(x+.201,y-.084,.229+i*.037),.02,6)
    for t in SIDES:
        p.box('iron',(x+t*.273,y-.067,.302),(.064,.086,.297))
    for i in range(4):
        u=x+(i-1.5)*.098
        p.rod('oak',(u,y-.058,.269),(u+.038,y-.278,.202),.049,7)
        p.rod('dried',(u+.038,y-.278,.202),(u+.039,y-.29,.201),.038,7)
        p.rod('flame',(u,y-.125,.309),(u+.048,y-.119,.432+.042*sin(i)),.038,7,.002)
    s.lamp('Stove_light',(x,y-.185,.292),24,.249,color=(1.,.21,.031))


def stove(s):
    p=Part(s,'Twin_firebox_and_flue')
    p.box('brick',(0,0,.445),(2.948,1.518,.89))
    p.box('slate',(0,0,.11),(3.087,1.584,.161))
    p.box('granite',(0,0,.885),(3.098,1.628,.148))
    p.box('brick',(-1.849,.547,2.016),(.422,.442,4.032))
    p.box('iron',(-1.849,.547,1.698),(.461,.491,.089))
    p.grid('brick',[[(-r,-.26,z),(r,-.26,z),(r,.712,z),(-r,.712,z)]
                    for r,z in ((1.42,1.991),(1.41,2.113),(.794,2.556))],True,True)
    p.box('copper',(0,-.286,2.077),(2.895,.067,.071))
    p.grid('lime',[[(-r,-.302,z),(r,-.302,z),(r,.743,z),(-r,.743,z)]
                   for r,z in ((1.438,2.107),(.822,2.591),(.724,2.672))],True,True)
    for z,r in ((2.136,1.463),(2.587,.851),(2.693,.776)):
        p.box('lime',(0,.211,z),(r*2,1.127,.072))
    for t in SIDES:
        p.rod('lime',(t*1.451,-.334,2.161),(t*.844,-.334,2.589),.057,8)
    p.box('brick',(-1.277,.356,2.175),(.876,.646,.367))
    for x in (-.721,.721):
        fire(p,s,x,-.773)
    p.finish(.016)
    p=Part(s,'Cauldron_and_bamboo_steamers')
    for x in (-.721,.721):
        p.turn('iron',(x,0,.90),[(.32,0),(.547,.122),(.613,.196),(.596,.224),
               (.558,.219),(.463,.133),(.262,.074)],32)
        p.hoop('copper',(x,0,1.117),.592,.016,32)
        for t in SIDES:
            p.rod('iron',(x+t*.517,0,1.05),(x+t*.674,0,1.173),.043)
    p.cyl('soy',(-.721,0,1.06),.508,.024,32)
    rng=Random(217)
    for i in range(48):
        a,r=rng.random()*TAU,rng.uniform(.294,.49)
        p.ball('curd',(-.721+r*cos(a),r*sin(a),1.085),rng.uniform(.011,.029),.009,6)
    p.ball('iron',(-.548,.054,1.094),.102,.044)
    p.rod('iron',(-.548,.054,1.11),(-.225,.381,1.626),.024,10)
    for j in range(4):
        z=1.075+j*.172
        p.cyl('weave',(.721,0,z),.446,.169,28)
        for offset in (.009,.135):
            p.cyl('bamboo',(.721,0,z+offset),.457,.025,28)
    p.turn('bamboo',(.721,0,1.765),[(.467,0),(.452,.061),(.269,.138),(.042,.174)],24)
    p.box('oak',(.721,0,1.974),(.162,.061,.072))
    for j in range(4):
        for i in range(4-j%2):
            x=-1.979+(i-1.5+j%2*.5)*.18
            z=.101+j*.16
            p.rod('oak',(x,.284,z),(x,-.528,z),.099,6)
            p.rod('bamboo',(x,-.528,z),(x,-.539,z),.084,6)
    p.finish()


def press(s):
    p=Part(s,'Weighted_tofu_press')
    for t in SIDES:
        p.box('oak',(t*.692,0,1.072),(.163,.209,2.144))
        p.box('cedar',(t*.692,0,.104),(.231,1.068,.181))
        for q in SIDES:
            p.box('oak',(t*.681,q*.398,.423),(.135,.142,.784))
        p.box('cedar',(0,t*.393,.732),(1.695,.136,.231))
    p.box('oak',(0,0,.876),(1.731,.988,.131))
    p.box('linen',(0,0,1.068),(1.088,.816,.264))
    for t in SIDES:
        # The cotton lining folds back over the short sides of the slatted mould.
        p.grid('curd', [[(t*x,-.38+.095*j,z+.015*cos(j*2.57)) for j in range(9)]
                        for x,z in ((.352,1.192),(.536,1.206),(.598,1.159),(.61,1.015))])
    for i in range(8):
        p.box('weave',(-.49+i*.14,0,1.034),(.131,.866,.125))
    p.box('cedar',(0,0,1.252),(1.168,.841,.114))
    p.box('oak',(0,0,1.472),(.267,.327,.346))
    p.box('cedar',(.481,-.173,1.691),(2.732,.163,.183),pitch=.083)
    p.rod('iron',(-.693,-.344,1.801),(-.693,.217,1.801),.054)
    for t in SIDES:
        p.rod('rattan',(1.659,-.173,1.667),(1.659+t*.181,-.173,.764),.021)
    p.turn('granite',(1.659,-.173,.389),[(.194,0),(.252,.071),(.238,.352),(.142,.418)])
    p.finish(.013)


def trays(s):
    p=Part(s,'Bamboo_drying_rack')
    for t in SIDES:
        for q in SIDES:
            p.cyl('rattan',(t*1.123,q*.486,0),.053,2.011,10)
        p.rod('bamboo',(t*1.12,.462,.24),(-t*1.12,.462,1.91),.031)
    for j in range(3):
        z=.389+j*.646
        for t in SIDES:
            p.rod('rattan',(-1.123,t*.477,z),(1.123,t*.477,z),.049)
            xc=t*.548
            for i in range(11):
                p.rod('bamboo',(xc+(i-5)*.094,-.511,z+.042),(xc+(i-5)*.094,.511,z+.042),.024,6)
            for i in range(-12,13):
                u=i*.037
                span=sqrt(.471**2-u*u)
                p.box('bamboo',(xc+u,0,z+.084),(.032,2*span,.017))
                p.box('weave',(xc,u,z+.095),(2*span,.031,.015))
            for dz in (.103,.155):
                p.hoop('rattan',(xc,0,z+dz),.472,.021,24)
            for k in range(-2,3):
                for q in range(-2,3):
                    if k*k+q*q<8:
                        p.box('curd' if (j+t)%3 else 'dried',(xc+.142*k,.142*q,z+.164),(.119,.119,.112))
    p.finish(.006,1)


def counter(s,w,wine=False):
    p=Part(s,'Wine_bar' if wine else 'Reception')
    p.box('oak',(0,0,.526),(w,.852,1.052))
    for i in range(round(w/.086)):
        p.box('cedar',(-w/2+.044+i*.086,-.446,.527),(.054,.057,.829))
    for mat,z,ht in (('lacquer',.112,.163),('gold',.206,.016),('gold',.916,.015),('cedar',1.012,.136)):
        p.box(mat,(0,0,z),(w+.104,1.031,ht))
    p.box('lacquer',(0,-.491,.538),(1.55,.076,.453))
    s.lettering('花露品鉴' if wine else '石磨豆花',(0,-.539,.539),.312)
    p.finish(.009)
    voucher(s.at(1.133 if wine else 1.004,-.301,1.08))
    p=Part(s,'Dippers_and_vessels')
    if wine:
        for t in SIDES:
            p.cyl('oak',(t*(w/2-.081),.31,1.037),.069,1.369)
        p.rod('cedar',(-w/2,.31,2.392),(w/2,.31,2.392),.066)
        for i in range(7):
            x=-w*.33+i*w*.11
            z=1.68+.084*(i%2)
            p.rod('rattan',(x,.312,2.391),(x-.068,.22,z),.019)
            p.turn('bamboo',(x-.068,.22,z),[(.074,0),(.083,.194),(.068,.194),(.06,.029)],12)
        for i in range(9):
            bottle(p,(i-4)*.303,.106,1.08,.399+.071*(i%3))
    for i in range(6 if wine else 3):
        bowl(p,(i-(3.1 if wine else 1))*.354,-.236,1.08,False)
    if not wine:
        p.box('oak',(-.712,.092,1.11),(.62,.335,.057))
        for i in range(6):
            p.box('linen',(-.711,.091,1.15+.012*i),(.38,.25,.012))
        p.cyl('cobalt',(.83,.073,1.08),.087,.167)
        for i in range(7):
            p.rod('bamboo',(.83,.073,1.206),(.77+.021*i,.043,1.497+.037*cos(i)),.009)
    p.finish()


def artisan(s,wine=False):
    # Shoulder, thigh and head sections are elliptical. A small offset
    # between sections gives a forward lean over the tasting cup.
    p=Part(s,'Rice_wine_master' if wine else 'Tofu_master')
    def loft(mat,sections,n=20):
        p.grid(mat,[[(x+rx*cos(TAU*j/n),y+ry*sin(TAU*j/n),z) for j in range(n)]
                    for z,x,y,rx,ry in sections],True,True,True)
    for t in SIDES:
        x=.123*t
        y=.071*t
        loft('coal',[(.007,x,y-.055,.057,.121),(.047,x,y-.056,.066,.14),
                     (.079,x,y-.052,.065,.129),(.129,x,y,.049,.065)])
        loft('indigo',[(.091,x,y,.072,.074),(.135,x,y,.078,.08),
                       (.44,x*.92,y-.04,.087,.094),(.49,x*.93,y-.045,.092,.091),
                       (.735,x*.81,y*.36,.101,.102),(.898,x*.75,0,.098,.112)])
    loft('cotton',[(.728,0,0,.212,.14),(.88,0,0,.193,.135),
                   (1.04,0,-.017,.17,.123),(1.217,0,-.043,.194,.138),
                   (1.339,0,-.073,.214,.129),(1.389,0,-.075,.14,.095),
                   (1.412,0,-.091,.081,.078)])
    p.cyl('skin',(0,-.105,1.365),.066,.117)
    # Indigo resist-print apron, woven border and little four-petal repeats.
    bib=[(.514,.205,-.188),(.785,.21,-.171),(.99,.18,-.153),
         (1.155,.146,-.185),(1.304,.122,-.218)]
    p.grid('indigo',[[(w*i/8,y+.048*(i/8)**2,z) for i in range(-8,9)]
                     for z,w,y in bib],smooth=True)
    for t in SIDES:
        p.rod('indigo',(.107*t,-.181,1.29),(.096*t,-.082,1.41),.018)
        p.rod('indigo',(.154*t,-.122,.977),(.166*t,.091,.97),.024)
    for dz in (.016,.032):
        for j in range(-5,5):
            p.rod('paper',*( (.04*i,-.191+.046*(i/5)**2,.514+dz) for i in (j,j+1)),.003,5)
    for row in range(5):
        for i in range(-3,4):
            u=(i+.27*(row%2))/4
            for dx,dz in ((0,.008),(.009,0),(0,-.008),(-.009,0)):
                p.ball('cotton',(.199*u+dx,-.191+.046*u*u+.003*row,.59+.044*row+dz),.004,.005,5)
    # Tapered jaw, ears, hairline, contemplative downturned gaze.
    loft('skin',[(1.408,0,-.174,.037,.043),(1.433,0,-.155,.074,.083),
                 (1.478,0,-.149,.089,.101),(1.514,0,-.14,.101,.114),
                 (1.586,0,-.123,.10,.106),(1.636,0,-.115,.073,.076),
                 (1.657,0,-.106,.037,.044)])
    for t in SIDES:
        p.ball('skin',(.098*t,-.129,1.499),.018,.029)
        p.rod('greyHair',(.018*t,-.247,1.531),(.063*t,-.226,1.535),.006,8,.003)
        p.rod('ink',(.021*t,-.255,1.51),(.054*t,-.241,1.511),.0037)
        p.ball('ink',(.038*t,-.249,1.508),.0043,.005,8)
        p.rod('greyHair',(.092*t,-.167,1.57),(.097*t,-.155,1.495),.012,9,.005)
    p.rod('skin',(0,-.239,1.533),(0,-.264,1.478),.009,10,.016)
    p.rod('pottery',(-.021,-.247,1.456),(.021,-.247,1.456),.0025)
    loft('greyHair',[(1.518,0,-.097,.098,.081),(1.586,0,-.123,.108,.113),
                     (1.647,0,-.116,.081,.079),(1.675,0,-.111,.027,.032)])
    if wine:
        p.ball('greyHair',(0,-.046,1.656),.063,.058)
        p.rod('bamboo',(-.088,-.049,1.626),(.088,-.049,1.672),.006)
    else:
        loft('indigo',[(1.55,0,-.13,.112,.134),(1.59,0,-.124,.116,.137),
                       (1.666,0,-.11,.097,.11),(1.689,0,-.108,.062,.071)])
        p.hoop('cotton',(0,-.125,1.596),.115,.004)
    # Bent elbows and rolled cuffs. The left hand supports a bowl, the
    # right levels a small bamboo scoop over it.
    for t in SIDES:
        shoulder=(t*.189,-.07,1.291)
        elbow=Vector((t*.249,-.112 if t<0 else -.167,1.019 if t<0 else 1.059))
        hand=Vector((-.087,-.387,1.048) if t<0 else (.146,-.394,1.225))
        cuff=elbow.lerp(hand,.59)
        p.rod('cotton',shoulder,elbow,.092,14,.074)
        p.ball('cotton',shoulder,.092,.099)
        p.ball('cotton',elbow,.078,.078)
        p.rod('cotton',elbow,cuff,.078,14,.065)
        p.rod('indigo',elbow.lerp(hand,.43),cuff,.072,14,.069)
        p.rod('skin',cuff,hand,.044,12,.028)
        p.ball('skin',hand,.035,.041)
        for k in range(4):
            start=hand+Vector((0,-.018,.021-.012*k))
            p.rod('skin',start,start+Vector((-.049*t,-.011,.004)),.008,7,.006)
    p.turn('celadon',(-.027,-.391,1.054),[(.038,0),(.074,.043),(.081,.071),(.073,.071),(.054,.038)])
    p.cyl('riceWine' if wine else 'soy',(-.027,-.391,1.107),.062,.005)
    p.rod('bamboo',(-.03,-.404,1.161),(.212,-.414,1.255),.009,9)
    p.ball('bamboo',(-.028,-.405,1.162),.035,.017)
    obj=p.finish()
    obj['noCollision']=True


def tofu_room(s):
    artisan(s.at(-.78,2.639,a=.38))
    imported=stone_mill(s.at(-1.54,.606))
    stove(s.at(-.111,4.193))
    press(s.at(2.891,4.116))
    trays(s.at(-3.793,4.538))
    for x in (3.467,6.194):
        for y in (-1.07,1.534):
            tasting(s.at(x,y),True)
    counter(s.at(-4.394,-3.373,a=pi*.167),2.79)
    menu(s.at(-2.882,-4.453,a=.368),True)
    plant(s.at(-6.736,-4.22),1.24)
    plant(s.at(6.373,4.318),1.31)
    # Side display: painted porcelain, tea jars and a hand-lettered tasting panel.
    buffet=Part(s.at(7.526,.022,a=-pi/2),'Tasting_display')
    for i in range(2):
        z=1.439+.486*i
        buffet.box('cedar',(0,0,z),(3.885,.319,.077))
        for t in SIDES:
            buffet.box('oak',(t*1.712,.064,z-.159),(.069,.159,.349))
        for j in range(11):
            if j%3:
                bowl(buffet,(j-5)*.341,0,z+.039,False)
            else:
                bottle(buffet,(j-5)*.341,0,z+.039,.32,'cobalt' if i else 'jar')
    buffet.finish(.005,1)
    title=s.at(7.505,.021,2.564,-pi/2)
    plaque=Part(title,'Tasting_plaque')
    plaque.box('oak',(0,0,0),(2.34,.119,.574))
    for t in SIDES:
        plaque.box('gold',(0,-.064,t*.241),(2.269,.015,.014))
    plaque.finish(.015)
    title.lettering('豆香满堂',(0,-.071,0),.401)
    for x,body in ((-3.303,'磨来一盏江南味'),(3.474,'点就千家白玉香'),(5.648,'浸磨煮滤点压')):
        scroll(s.at(x,5.275,2.673),body)
    for i,body in enumerate(('选豆浸泡','推磨滤浆','煮浆点卤','压制成形')):
        scroll(s.at(-7.591,-2.71+1.493*i,1.893,pi/2),body,1.715,.732)
    labels=('壹 选豆浸泡','贰 石磨滤浆','叁 柴火煮浆','肆 点卤凝花','伍 包布压制')
    for j,body in enumerate(labels):
        tag=s.at(*[(-3.803,3.963,.879),(-1.54,-.021,.589),(-.152,3.414,.706),
                  (2.731,3.638,.552),(4.191,5.272,1.854)][j])
        plaque=Part(tag,'Craft_Process_Brass')
        plaque.box('gold',(0,0,0),(1.196,.061,.314))
        plaque.box('coal',(0,-.032,0),(1.167,.013,.285))
        for t in SIDES:
            plaque.ball('gold',(t*.546,-.043,0),.019,n=7)
        if j in (0,1,3):
            for t in SIDES:
                plaque.box('oak',(t*.426,.061,-.12),(.062,.121,.448))
        plaque.finish(.006,1)
        tag.lettering(body,(0,-.041,0),.172,'gold')
    return imported


def jar(s,variant=0,scale=1.):
    """Instanced pottery with overhanging pleats, binding cord and a red diamond."""
    if variant not in LINKS:
        p=Part(s,'Sealed_urn')
        mat=('pottery','jar','umber')[variant]
        p.turn(mat,(0,0,0),[(.132,0),(.164,.017),(.174,.061),(.212,.138),
                    (.24,.287),(.244,.367),(.231,.429),(.194,.476),(.104,.501),
                    (.103,.563),(.13,.573),(.129,.605)],24)
        p.hoop(mat,(0,0,.417),.231,.009)
        p.hoop('rattan',(0,0,.069),.175,.008)
        p.turn('silk',(0,0,.466),[(.201,0),(.164,.037),(.101,.077),
                           (.139,.149),(.104,.171),(.046,.178)],32,wave=.038)
        for i in range(3):
            p.hoop('bamboo',(0,0,.534+i*.009),.112,.006,16)
        for t in SIDES:
            p.rod('bamboo',(0,-.115,.541),(.064*t,-.225,.413),.007,6)
        for mat,depth,side in (('gold',-.243,.196),('scarlet',-.251,.182)):
            p.box(mat,(0,depth,.283),(side,.012,side),pitch=pi/4)
        LINKS[variant]=p.finish()
        obj=LINKS[variant]
    else:
        obj=s.link('Sealed_urn',LINKS[variant].data)
    obj.scale=(scale,)*3
    obj.rotation_euler.z += Random(f'{s.pos.x:.3f},{s.pos.y:.3f}').uniform(-.35,.35)


def cellar(s,n,tiers=3):
    p=Part(s,'Cellar_timber_racks')
    length=.624*n+.118
    for i in range(0,n+1,n//2):
        x=(i-n*.5)*.624
        for t in SIDES:
            p.box('oak',(x,t*.342,1.464),(.108,.101,2.911))
            p.box('gold',(x,t*.342,.268),(.119,.105,.039))
    for j in range(tiers+1):
        z=.26+.818*j
        p.box('cedar',(0,0,z),(length,.765,.083))
        p.box('oak',(0,-.359,z-.052),(length+.096,.091,.114))
        p.box('gold',(0,-.406,z-.032),(length,.007,.011))
        if j<tiers:
            for i in range(n):
                jar(s.at((i+.5-n/2)*.624,0,z+.042),(j+i)%3,1.036)
    p.finish(.009)


def distillery(s):
    p=Part(s,'Distillation_hearth')
    p.box('brick',(0,0,.442),(1.966,1.638,.884))
    p.box('slate',(0,0,.117),(2.108,1.767,.143))
    p.box('granite',(0,0,.898),(2.11,1.761,.127))
    fire(p,s,0,-.829)
    p.finish(.015)
    p=Part(s,'Steamer_copper_condenser')
    p.turn('iron',(0,0,.938),[(.729,0),(.865,.147),(.837,.217),(.67,.218)],28)
    barrel(p,0,0,1.107,.721,1.123,False)
    p.turn('copper',(0,0,2.196),[(.762,0),(.785,.083),(.757,.159),(.192,.632),
                       (.161,.73),(.117,.754)],32)
    p.hoop('gold',(0,0,2.333),.755,.026,32)
    p.hoop('gold',(0,0,2.797),.224,.016,24)
    for i in range(32):
        a=TAU*i/32
        p.ball('gold',(.783*cos(a),.783*sin(a),2.296),.019,n=7)
        if not i%4:
            p.rod('copper',(.757*cos(a),.757*sin(a),2.35),
                  (.188*cos(a),.188*sin(a),2.835),.014,6)
    p.rod('gold',(1.664,-.59,1.593),(1.664,-.844,1.593),.041,10)
    for i in range(12):
        a,b=TAU*i/12,TAU*(i+1)/12
        v=(1.664+.122*cos(a),-.844,1.593+.122*sin(a))
        p.rod('gold',v,(1.664+.122*cos(b),-.844,1.593+.122*sin(b)),.014,7)
        if not i%3:
            p.rod('gold',v,(1.664,-.844,1.593),.009,6)
    p.ball('iron',(0,0,2.983),.084)
    points=[(.579,-.239,2.224),(.809,-.318,2.194),(1.21,-.427,1.992),
            (1.664,-.59,1.782),(1.664,-.59,1.248)]
    for u,v in zip(points,points[1:]):
        p.rod('copper',u,v,.056,14)
        p.ball('copper',v,.067,n=14)
    for z in (1.32,1.69):
        p.cyl('gold',(1.664,-.59,z),.068,.047)
    liquid_stream(s,'Wine_Stream','riceWine',(1.664,-.59,1.232),.034,.565,.009)
    p.cyl('iron',(1.664,-.59,1.219),.033,.041)
    p.turn('jar',(1.664,-.59,0),[(.191,0),(.265,.104),(.327,.401),(.291,.538),
                 (.166,.631),(.165,.708),(.204,.737),(.171,.763),(.129,.638),(.218,.471)],24)
    p.hoop('celadon',(1.664,-.59,.721),.187,.016)
    p.cyl('amber',(1.664,-.59,.556),.184,.01)
    for r in (.031,.069):
        p.hoop('riceWine',(1.664,-.624,.567),r,.002)
    p.finish()


def wine_room(s):
    for x in (-5.638,5.638):
        cellar(s.at(x,5.107),8)
    cellar(s.at(-8.037,.083,a=pi/2),8)
    distillery(s.at(-2.221,2.321))
    brew=Part(s,'Fermentation_vats_and_koji')
    for y in (.16,2.262):
        barrel(brew,-5.135,y,0,.813,1.316)
        brew.cyl('weave',(-5.135,y,1.239),.731,.044,32)
        brew.rod('cedar',(-5.369,y+.391,1.121),(-4.918,y+.317,1.917),.035,10)
    for t in SIDES:
        for q in SIDES:
            brew.box('oak',(5.168+t*1.532,3.453+q*.372,1.108),(.092,.096,2.216))
    for i in range(4):
        z=.271+i*.591
        brew.box('cedar',(5.168,3.453,z),(3.223,.881,.071))
        brew.box('weave',(5.168,3.453,z+.062),(3.058,.798,.057))
        for j in range(7):
            brew.box('linen',(3.87+.424*j,3.443,z+.192),(.396,.565,.201),.023*sin(j))
    brew.finish(.006,1)
    artisan(s.at(.363,2.194,a=-.797),True)
    counter(s.at(3.42,2.115,a=-.098),3.61,True)
    for x in (3.169,6.452):
        tasting(s.at(x,-2.019),False)
    menu(s.at(1.282,.46,a=-.398),False)
    for i in range(5):
        jar(s.at(-6.8+i*1.024,-3.96),i%3,1.678)
    for j in range(2):
        for i in range(3-j):
            jar(s.at(-6.431+i*1.05+j*.51,3.916-j*.908),2-j,1.813)
    plant(s.at(-7.83,-4.68),1.22)
    plant(s.at(7.579,2.369),1.22)
    # Lower back-bar display fills the space below the carved name board.
    display=Part(s,'Cellar_showcase')
    display.box('oak',(0,5.088,.481),(4.74,.857,.938))
    for i in range(8):
        x=-2.051+i*.586
        display.box('cedar',(x,4.647,.491),(.528,.069,.737))
        display.ball('gold',(x,4.598,.719),.027,n=8)
        jar(s.at(x,5.011,1.017),i%3,.894)
    for z in (.964,1.684):
        display.box('cedar',(0,5.083,z),(4.838,.932,.104))
        display.box('gold',(0,4.611,z), (4.835,.015,.02))
    for t in SIDES:
        display.box('oak',(t*2.343,5.101,1.336),(.101,.826,.766))
    for i in range(14):
        bottle(display,(i-6.5)*.303,5.083,1.737,.343+.059*(i%3),'celadon' if i%4==1 else 'amber')
    display.finish(.008,1)
    for x,body in ((-2.69,'坛封江南月'),(2.69,'杯盈稻花香')):
        scroll(s.at(x,5.538,2.266),body,2.113,.578)
    for j,body in enumerate(('选粮','蒸煮','入曲','发酵','蒸馏','陈藏')):
        scroll(s.at(8.416,-3.837+1.349*j,1.959,-pi/2),body,1.613,.795)


def shop(s,w,d,levels=1,board=False,veranda=False):
    """Street bays with recessed doors and optional gallery or open dining veranda."""
    a,b=w*.5,d*.5
    front=-b+(2.02 if veranda else .418)
    height=3.718+(levels-1)*3.146
    top=roof(s,w,d,height+.268,max(1.29,d*.286),over=.918)
    walls=Part(s,'Whitewashed_firewalls')
    posts=Part(s,'Granite_sills_and_joinery')
    for t in SIDES:
        wall(walls,t*(a-.13),(b+front)*.5,b-front,height+.655,side=True)
        gable(walls,t*(a-.13),d,height+.463,top)
    if s.code in ('S05','S08','EastCourt'):
        timber_gable(posts,w,d,height+.196,top)
    if board:
        drum_stones(posts,1.543,-b-.119,.154)
    wall(walls,0,b-.13,w,height+.466)
    # Street returns and courtyard-facing windows are detailed on all four sides.
    for j in range(levels):
        level=3.146*j
        for i in range(max(2,round(w/3.97))):
            nbay=max(2,round(w/3.97))
            x=w*((i+.5)/nbay-.5)
            lattice(posts,x,b+.049,1.26+level,1.69,1.394)
            posts.box('slate',(x,b+.136,1.204+level),(1.913,.292,.111))
        for t in SIDES:
            panel=Part(s.at(t*(a+.041),(front+b)/2,1.672+level,t*pi/2),'Gable_light')
            lattice(panel,0,0,-.408,1.317,.986)
            panel.box('slate',(0,-.043,-.473),(1.522,.296,.117))
            panel.finish(.008,1)
        posts.box('oak',(0,b+.07,2.894+level),(w,.216,.132))
    walls.box('slate',(0,0,.026),(w,d,.263))
    n=max(1,round((a-1.34)/2.235))
    dx=(a-1.32)/n
    for t in SIDES:
        for j in range(n):
            x=t*(1.32+dx*(j+.5))
            wall(walls,x,front,dx,.881)
            lattice(posts,x,front,.888,dx-.052,1.941,board)
            posts.box('oak',(x,front,.835),(dx,.333,.101))
            if levels>1:
                lattice(posts,x,front,4.134,dx-.05,1.89,board)
        for j in range(n+1):
            column(posts,t*(1.32+j*(a-1.562)/n),-b+.148,3.594,.132,.16)
        for u in (.33,.984):
            posts.box('oak',(t*u,front+.079,.654),(.657,.114,1.01))
            posts.box('cedar',(t*u,front+.012,.656),(.476,.053,.731))
            lattice(posts,t*u,front+.059,1.113,.617,1.572)
        posts.ball('gold',(t*.13,front-.046,1.076),.071,n=8)
        lantern(s,t*1.834,-b-.351,2.571,3.622,True)
        posts.rod('oak',(t*1.834,front+.033,3.623),(t*1.834,-b-.516,3.623),.069)
        if not veranda and w>9.5:
            railing(posts,t*((a-1.32)*.5+1.32),-b-.232,a-1.739,.161)
    if levels>1:
        lattice(posts,0,front,4.13,2.624,1.9,board)
        walls.box('lime',(0,front,3.486),(w,.261,1.322))
        posts.box('oak',(0,-b-.016,3.616),(w,.964,.198))
        railing(posts,0,-b-.446,w-.25,3.696,False)
        for i in range(7):
            x=(a-.229)*(i-3)/3
            column(posts,x,-b+.099,2.944,.103,3.722)
        posts.box('oak',(0,-b+.075,6.683),(w,.292,.199))
    for z in (2.816,3.613):
        posts.box('oak',(0,-b+.086,z),(w,.314,.215))
        posts.box('cedar',(0,-b-.085,z-.077),(w,.043,.05))
    sill=6.018 if levels>1 else 2.807
    lintel=top(0,abs(front)+.13)-.053
    walls.box('lime',(0,front,(sill+lintel)*.5),(w,.26,lintel-sill))
    for i in range(round(w/.191)):
        posts.box('lacquer',(-a+.094+i*.191,-b+.121,3.209),(.072,.162,.68))
    for j in range(2):
        posts.box('slate',(0,-b-.198-j*.314,.079-j*.089),(3.118+j*.383,.433,.161))
    # Reserve bevel modifiers for named facades. Tiny crossbars already
    # have a solid profile and do not need another full set of edge loops.
    walls.finish(.013 if board else 0,1)
    posts.finish(.006 if board else 0,1)
    if board:
        sign(s,s.code,3.237,2.268,-b-.212)
    if veranda:
        for i in (-1,1):
            p=Part(s,'Veranda_dining')
            for j in range(max(1,int((a-1.11)/2.73))):
                x=i*(2.668+j*2.71)
                table(p,x,-b+.965,1.32,.943,.945)
                for t in SIDES:
                    table(p,x,-b+.962+t*.734,1.174,.258,.597,True)
                    for q in SIDES:
                        bowl(p,x+q*.316,-b+.954+t*.286,.945,False)
                bottle(p,x,-b+.956,.945)
            p.finish(.006,1)


def garden(s,length):
    p=Part(s,'Garden_wall_fretwork')
    n=max(1,int(length/3.18))
    dx=length/n
    for i in range(n):
        x=-length/2+dx*(i+.5)
        wall(p,x,0,dx,.874)
        for t in SIDES:
            p.box('lime',(x+t*(dx+1.094)/4,0,1.316),((dx-1.094)/2,.26,.887))
        lattice(p,x,0,.877,1.09,.881,True,False)
        p.box('lime',(x,0,1.951),(dx,.26,.392))
        p.box('slate',(x,0,2.11),(dx,.362,.102))
        p.box('fret',(x,0,1.955),(dx,.298,.215))
        for t in SIDES:
            p.box('fret',(x+t*.582,0,1.316),(.118,.319,.918))
            p.box('roof',(x,t*.147,2.205),(.342,dx,.088),a=pi/2,pitch=t*.302)
        p.box('clayTile',(x,0,2.296),(dx,.133,.106))
    for i in range(int(length/.201)):
        x=-length*.5+.089+i*.201
        for t in SIDES:
            p.rod('clayTile',(x,0,2.327),(x,t*.32,2.212),.056,8)
    p.finish(.007,1)


def opera(s):
    roof(s,15.6,9.21,5.904,2.961,stage=True,over=1.24)
    roof(s.at(z=2.82),9.618,5.411,5.646,1.919,stage=True)
    p=Part(s,'Opera_dais')
    p.box('brick',(0,0,.472),(15.618,9.216,1.067))
    p.box('slate',(0,0,.965),(15.967,9.438,.209))
    p.box('cedar',(0,0,1.119),(15.761,9.31,.126))
    wall(p,0,4.397,15.548,6.126)
    p.box('oak',(0,.018,7.987),(8.806,4.884,1.422))
    for i in range(13):
        lattice(p,(i-6)*.65,-2.441,7.581,.642,.709)
    for t in SIDES:
        for x in (t*3.663,t*7.327):
            for y in (-4.191,.082,4.172):
                column(p,x,y,4.7,.206,1.18)
                p.cyl('scarlet',(x,y,1.621),.208,3.911,16)
            lantern(s,x,-4.883,4.476,5.663,True)
        railing(p,t*4.997,-4.424,5.229,1.181,False)
        for j in range(4):
            lattice(p,t*(.895+j*1.728),3.838,1.414,1.656,3.291,True)
        wing=Part(s.at(t*7.571,0,a=t*pi/2),'Stage_returns')
        railing(wing,0,0,8.821,1.181,False)
        wing.finish(.006,1)
    for j in range(8):
        p.box('slate',(0,-4.874-j*.311,1.088-.157*j),(4.744+.069*j,.368,.178))
    for h in (5.127,5.731):
        p.box('oak',(0,-4.227,h),(15.221,.453,.281))
        p.box('gold',(0,-4.471,h),(15.211,.046,.043))
    for i in range(-23,24):
        p.box('scarlet',(i*.31,-4.226,5.421),(.236,.122,.236),pitch=pi/4)
    p.finish(.011,1)
    sign(s,'S09',5.076,3.245,-4.598)


def corridor():
    x,y=kit.bl_xy(574,462)
    u,v=kit.bl_xy(605,518)
    length=hypot(u-x,v-y)
    s=Site('Waterside_Covered_Corridor',((x+u)/2,(y+v)/2,.53),math.atan2(v-y,u-x))
    roof(s,length,3.672,3.218,1.596,over=.871)
    p=Part(s,'Open_colonnade')
    p.box('slate',(0,0,-.178),(length,3.952,.356))
    # Skip a bay of seating on both sides wherever a navigation edge crosses.
    n=10
    dx=(length-.48)/n
    for t in SIDES:
        y=t*1.525
        for i in range(n+1):
            x=(i-n/2)*dx
            if safe_point(s.world((x,y,0)),.786):
                column(p,x,y,3.286,.136)
                for q in SIDES:
                    p.rod('oak',(x,y,2.57),(x+q*.811,y,3.206),.078,8)
            if i<n and all(safe_point(s.world((x+dx*j/8,y,0)),.962) for j in range(9)):
                r=Part(s.at(x+dx*.5,y,a=pi if t==1 else 0),'Beauty_bench')
                railing(r,0,0,dx-.265)
                r.finish(.007,1)
        for z,th in ((3.226,.192),(2.949,.075)):
            p.box('oak',(0,y,z),(length,.193,th))
    for i in range(n+1):
        p.box('oak',((i-n/2)*dx,0,3.42),(.157,3.881,.222))
    p.finish(.008,1)


def safe_point(point,radius):
    x,y=point[:2]
    for e in C['nav_graph']['edges']:
        u,v=NODES[e['from']]['bl'][:2]
        a,b=NODES[e['to']]['bl'][:2]
        dx,dy=a-u,b-v
        t=max(0,min(1,((x-u)*dx+(y-v)*dy)/max(.00001,dx*dx+dy*dy)))
        if hypot(x-u-t*dx,y-v-t*dy)<radius:
            return False
    return True


def hip_tiles(s,w,d,z,rise,tip):
    """Four curved, mitred clay fields, with common hip edges at every course."""
    p=Part(s,'Hipped_tiles')
    a,b=w/2,d/2
    ridge=max(.023,a-b)
    for side in SIDES:
        for end in (False,True):
            span=b if end else a
            count=max(6,round(2*span/.196))
            def point(u,f):
                x,y=(side*(a-f*(a-ridge)),side*u*b*(1-f)) if end else (
                      -side*u*(a-f*(a-ridge)),side*b*(1-f))
                return Vector((x,y,z+rise*(.46*f+.54*f*f)+tip*u**4*(1-f)**2))
            rows=[]
            for j in range(9):
                f=j*.1248
                rows.append([point(i*2/(4*count)-1,f)+Vector((0,0,.034*cos(i*pi/2)))
                             for i in range(4*count+1)])
            p.grid('roof',rows,smooth=True)
            for i in range(count):
                u=2*i/count-1
                v=2*(i+1)/count-1
                e=point(u,0)
                inward=(point(u,.11)-e).normalized()
                p.rod('tileRim',e-inward*.072,e+inward*.116,.059,8)
                p.rod('oak',e-Vector((0,0,.109)),point(v,0)-Vector((0,0,.109)),.098,7)
                if not i%2:
                    for j in range(4):
                        low=Vector((0,0,.143))
                        p.rod('oak',point(u,j*.25)-low,point(u,(j+1)*.25)-low,.054,6)
            for j in range(8):
                p.rod('clayTile',point(-1,j/8),point(-1,(j+1)/8),.124,9)
            p.rod('clayTile',point(-1,.074),point(-1,-.063)+Vector((0,0,.316)),.141,9,.036)
    p.rod('fret',(-ridge,0,z+rise),(ridge,0,z+rise),.147,10)
    for side in SIDES:
        p.turn('clayTile',(side*ridge,0,z+rise),[(.143,0),(.155,.164),(.034,.389)],10)
    p.finish()


def paifang(street):
    # Cross the measured BR_06 -> ceramic approach at right angles, 12 m
    # inland. Inner posts 6.48 m apart, plinths 0.96 m, soffit at 4.56 m.
    s=street.at(-83.55,-13.36,a=math.atan2(-17.51,24.95)-pi/2)
    s.code='S_Granite_Paifang'
    p=Part(s,'Four_pillars_three_bays')
    for t in SIDES:
        for r,h in ((3.24,6.81),(6.67,5.39)):
            x=t*r
            p.box('paleStone',(x,0,h/2),(.528,.521,h))
            for z,w,d,ht,mat in ((.104,.96,1.511,.208,'granite'),(.321,.793,1.21,.24,'carved'),
                                 (.532,.676,.895,.191,'paleStone'),(h-.46,.722,.749,.216,'carved'),
                                 (h-.23,.648,.646,.243,'paleStone')):
                p.box(mat,(x,0,z),(w,d,ht))
            for side in SIDES:
                p.rod('carved',(x,side*.522,.364),(x,side*.231,1.547),.184,6,.094)
                p.box('carved',(x,side*.266,h*.543),(.305,.031,h-.94))
            p.turn('paleStone',(x,0,h-.112),[(.315,0),(.277,.221),(.206,.423),(.047,.58)],12)
        drum_stones(p,3.24,t*.637,.113)
        drum_stones(p,6.67,t*.637,.113)
    for x,width,h in ((0,6.48,4.56),(-4.955,3.43,3.72),(4.955,3.43,3.72)):
        for z,th,d,mat in ((.131,.262,.489,'paleStone'),(.55,.591,.352,'carved'),
                            (.904,.136,.49,'granite'),(1.07,.186,.671,'paleStone')):
            p.box(mat,(x,0,h+z),(width+.139,d,th))
        for i in range(1,round(width/.63)):
            p.box('carved',(x-width/2+i*width/round(width/.63),0,h+1.233),(.206,.906,.222))
        hip_tiles(s.at(x),width+.549,1.33,h+1.399,.624 if not x else .43,.187)
    p.box('paleStone',(0,-.204,5.107),(2.94,.109,.574))
    s.lettering('作 坊 街',(0,-.261,5.091),.419,'coal')
    p.finish(.018,1)


def water_pavilion(s):
    p=Part(s,'Lake_pavilion')
    p.box('granite',(0,0,.098),(5.659,5.659,.218))
    p.box('paleStone',(0,0,.235),(5.23,5.23,.109))
    for side in SIDES:
        for q in SIDES:
            column(p,side*2.174,q*2.174,3.297,.153,.29)
        for angle in (0,pi/2):
            p.box('oak',(2.174*side*sin(angle),2.174*side*cos(angle),3.556),
                  (4.88,.243,.272),angle)
    for i in (0,1,2):
        bench=Part(s.at(a=i*pi/2).at(y=-2.127),'Curved_Wu_bench')
        railing(bench,0,0,4.231,.29)
        bench.finish(.006,1)
    p.turn('clayTile',(0,0,5.684),[(.331,0),(.361,.194),(.189,.327),(.239,.579),(.019,.927)])
    p.finish(.009,1)
    hip_tiles(s,6.59,6.59,3.691,2.163,.891)


def garden_walk(s,points):
    # Three jointed rows of irregular granite flags per course. A short
    # inset reveals the dark mortar rather than overlapping adjacent flags.
    rng=Random(551)
    p=Part(s,'Ice_crack_garden_walk')
    for a,b in zip(points,points[1:]):
        a,b=Vector(a),Vector(b)
        d=b-a
        side=Vector((-d.y,d.x)).normalized()
        count=ceil(d.length/.53)
        def band(j):
            return [a+d*(j/count)+side*(i*.438-.657+rng.uniform(-.065,.065))+
                    d.normalized()*rng.uniform(-.112,.112) for i in range(4)]
        row=band(0)
        for j in range(1,count+1):
            nxt=band(j)
            for i in range(3):
                corners=[row[i],nxt[i],nxt[i+1],row[i+1]]
                if rng.random()<.5:
                    corners=corners[1:]+corners[:1]
                for ids in ((0,1,2),(0,2,3)):
                    mid=sum((corners[k] for k in ids),Vector((0.,0.)))/3
                    p.grid('paleStone' if rng.random()>.19 else 'granite',
                           [[(*corners[k].lerp(mid,.044),z) for k in ids]
                             for z in (-.09,.113+.007*rng.random())],True,True)
            row=nxt
    p.finish(.004,1)


def river_deck(s):
    p=Part(s,'Pier_door_and_lifebelts')
    for i in range(64):
        p.box('oak',((i-31.5)*.166,-2.276,.104),(.158,4.538,.106))
    for t in SIDES:
        p.box('cedar',(t*.406,0,1.147),(.809,.144,2.276))
        p.box('oak',(t*.874,0,1.18),(.146,.31,2.36))
        p.ball('gold',(t*.123,-.113,1.19),.049,n=8)
        for j in range(4):
            p.box('oak',(t*(.098+.205*j),-.077,1.144),(.032,.039,2.211))
        for j in range(3):
            p.box('iron',(t*.646,-.106,.437+j*.731),(.359,.031,.061))
        for j in range(13):
            p.box('oak',(t*5.191,-.14-j*.35,.633),(.094,.106,1.027))
        p.box('oak',(t*5.191,-2.25,1.162),(.143,4.48,.115))
        center=Vector((t*4.456,-4.546,.786))
        for j in range(32):
            a,b=TAU*j/32,TAU*(j+1)/32
            p.rod('porcelain' if j%8<2 else 'lifebuoy',
                  center+Vector((.361*cos(a),0,.361*sin(a))),
                  center+Vector((.361*cos(b),0,.361*sin(b))),.091,9)
    for y in (-.16,-2.29,-4.392):
        p.rod('oak',(-5.32,y,-.047),(5.32,y,-.047),.153,8)
        for x in (-5.186,-2.598,0,2.598,5.186):
            p.cyl('oak',(x,y,-2.17),.141,2.24)
    for j in range(35):
        p.box('oak',((j-17)*.305,-4.347,.632),(.088,.099,1.049))
    for z in (.226,1.161):
        p.box('oak',(0,-4.359,z),(10.628,.167,.132))
    p.finish(.006,1)
    roof(s,1.303,.83,2.376,.46,over=.267)


def river_garden(street):
    # Trace the dry side of the digitised water boundary. The southern
    # return stops before BR_06 and resumes beyond its landing.
    def segment(a,b,door=False):
        a,b=Vector(kit.bl_xy(*a)),Vector(kit.bl_xy(*b))
        d=b-a
        mid=(a+b)*.5
        # Local -Y looks out over the water.
        s=Site('Canal_Garden',(*mid,.47),math.atan2(d.y,d.x))
        if door:
            for t in SIDES:
                garden(s.at(t*(d.length/4+.457)),d.length/2-.914)
            river_deck(s)
        else:
            garden(s,d.length+.041)
    pts=[(882,825),(886,875),(884,941),(888,969),(892,984),(926,1022),(935,1016)]
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        segment(a,b,i==4)
    segment((950,1037),(959,1062))
    segment((959,1062),(981,1043))
    garden_walk(street,[(-101.7,16),(-96,16),(-93,12),(-93,7),(-89,4),(-84,4)])
    garden_walk(street,[(-96,16),(-93,21),(-95,27),(-92,34),(-84,42),(-78,49),(-66,63)])
    garden_walk(street,[(-94,27),(-88,27),(-83,23)])
    water_pavilion(street.at(-93,7,a=pi))
    rocks=Part(street.at(-92.1,26.31),'Taihu_scholar_rocks')
    rng=Random(82)
    for i in range(13):
        x,y=rng.uniform(-1.49,1.49),rng.uniform(-1.,1.)
        h=rng.uniform(.635,2.79)
        rocks.grid('granite',[[(x+.336*sin(5*f+i)+r*(1+.21*cos(3*t+i))*cos(t),
                                y+.674*r*sin(t),f*h+.064*sin(t*3))
                               for t in (TAU*k/9 for k in range(9))]
                              for f,r in ((0,.42),(.33,.59),(.52,.212),(.79,.394),(.99,.126))],
                   True,True,True)
    rocks.finish()


def covered_walk(s,length,span=2.77,h=3.27,benches=False):
    """Colonnades can straddle a circulation line. Keep full bays open at crossings."""
    roof(s,length,span,h,.917,over=.536)
    p=Part(s,'Courtyard_colonnade')
    p.box('slate',(0,0,-.068),(length,span+.23,.253))
    count=max(2,round(length/3.16))
    dx=(length-.338)/count
    for t in SIDES:
        y=t*(span/2-.165)
        p.box('oak',(0,y,h-.113),(length,.208,.267))
        for i in range(count+1):
            x=dx*(i-count/2)
            if safe_point(s.world((x,y,0)),1.34):
                column(p,x,y,h,.122,.059)
            if benches and i<count and all(safe_point(s.world((x+j*dx/6,y,0)),1.45) for j in range(7)):
                railing(p,x+dx/2,y,dx-.251,.067)
    p.finish()


def restaurants():
    # The survey roof centres refer to the full eaves, including the
    # open end bays over the two mapped arrival points.
    for code,u,v,yaw,w,d in (('F01',692.9,430.8,42.6,16.82,8.51),
                              ('F02',626.5,483.2,42.5,24.41,6.32)):
        s=Site(code,kit.bl_xyz(u,v,.472),radians(yaw))
        farm=code=='F01'
        height=3.92
        roof(s,w,d,height,2.06 if farm else 1.76)
        p=Part(s,'Dining_hall_open_veranda')
        p.box('slate',(0,0,-.061),(w,d,.237))
        # F01 has an open west gable. At F02, the waterside path cuts
        # diagonally under the north-east corner of the hall.
        left,right=(-.77,8.18) if farm else (-11.97,-2.05)
        for y in (-d/2+.191,d/2-.191):
            for i in range(8):
                x=(w-.38)*(i/7-.5)
                if safe_point(s.world((x,y,0)),1.68):
                    column(p,x,y,height,.139,.06)
            p.box('oak',(0,y,height-.132),(w,.244,.261))
        wall(p,(left+right)/2,d/2-.164,right-left,height+.241)
        for x in (left,right):
            wall(p,x,.67,d-1.34,height+.216,side=True)
        for i in range(5):
            dx=(right-left)/5
            x=left+dx*(i+.5)
            if i!=2:
                wall(p,x,-d/2+1.29,dx,.816)
                lattice(p,x,-d/2+1.29,.838,dx-.028,2.324,True)
            p.box('oak',(x,-d/2+1.29,3.56),(dx,.27,.814))
        front=(left+right)/2
        sign(s.at(front),code,3.381,2.78,-d/2-.096)
        for t in SIDES:
            lantern(s,front+t*2.27,-d/2-.152,2.958,3.91,True)
        for x,y in ([(-3.6,2.1),(-4.4,-.6)] if farm else [(1.65,-1.46),(5.03,1.75)]):
            if safe_point(s.world((x,y,0)),2.05):
                table(p,x,y)
                for t in SIDES:
                    table(p,x+t*.928,y,.29,1.17,.462,True)
                    bowl(p,x+t*.321,y,.805,False)
        p.finish(.008,1)
        if farm:
            shop(s.at(5.85,9.16,a=-pi/2),9.12,4.63)
            covered_walk(s.at(-2.11,12.35),11.54,benches=True)
            garden(s.at(-6.613,8.224,a=pi/2),6.01)
        else:
            shop(s.at(-9.85,-7.84,a=pi/2),9.09,4.81)
            covered_walk(s.at(-1.96,-11.73),11.16,benches=True)
            garden(s.at(4.46,-7.52,a=pi/2),7.74)


def art_gallery(s):
    # The public promenade is at Y=-4.46 locally at the gallery entrance.
    # Set the ground facade back and shelter the whole lane with a lower roof.
    shop(s.at(z=3.744),25.17,8.19)
    shop(s.at(1.23,.43,6.988),12.36,5.79)
    p=Part(s,'Museum_open_ground_floor')
    for x,w in ((-6.171,12.528),(8.641,7.601)):
        wall(p,x,3.866,w,3.771)
        for t in SIDES:
            wall(p,x+t*(w-.26)/2,.365,7.221,3.771,side=True)
        n=round(w/1.63)
        for j in range(n):
            u=x+w*((j+.5)/n-.5)
            p.box('oak',(u,-3.151,.451),(w/n,.214,.924))
            lattice(p,u,-3.152,.926,w/n-.05,2.131,True)
            p.box('oak',(u,-3.15,3.409),(w/n,.217,.792))
    for x in (-12.281,-7.951,-1.24,5.59,9.08,12.281):
        column(p,x,-3.133,3.786)
    p.box('oak',(0,-3.224,3.637),(25.24,.243,.241))
    p.finish(.007,1)
    covered_walk(s.at(y=-5.78),25.24,2.93,3.685)
    sign(s.at(2.476),'S08',3.013,3.106,-7.36)
    for t in SIDES:
        shop(s.at(t*15.773,1.457,a=-t*pi/2),9.25,5.96,2)
    covered_walk(s.at(26.718,-9.412),16.45,3.29,benches=True)
    covered_walk(s.at(23.35,9.57,a=pi/2),18.42,3.29,benches=True)


def theatre_square(s):
    opera(s)
    p=Part(s,'Granite_theatre_square')
    p.box('paleStone',(0,-13.661,-.068),(25.61,18.256,.25))
    for i in range(-4,5):
        p.box('granite',(i*3.116,-13.661,.063),(.118,18.211,.015))
    for i in range(7):
        p.box('granite',(0,-4.761-2.962*i,.072),(25.55,.122,.014))
    p.finish()
    for side in SIDES:
        shop(s.at(side*10.229,1.09),4.462,6.01)
        covered_walk(s.at(side*10.229,-3.462),4.516,2.961,3.58)


# Survey-local metres in the 42.2-degree shop grid. Keep clear of the bridge
# approach and the diagonal streets; the long narrow wings define pocket courts.
QUARTER=(
    (-82,14,14,5,90),(-72,31,16,6,0),(-58,31,8,5,0),(-58,43,10,5,0),
    (-41,45,18,6,0),(-23,42,11,5,0),(-23,56,20,6,0),(-39,57,8,6,0),
    (-66,3,18,5,180),(-85,-28,12,6,90),(-68,-11,10,5,-90),(-49.1,-29,18.39,6,180),
    (-48,-40,18,5,0),(-27,-40,16,6,180),(-5.324,-24.31,12,4.16,90),(9,-17,17,7,180),
    (21,-28,19,6,180),(37,1,21,6,-90))


def quarter():
    angle=radians(42.2)
    street=Site('Lane',kit.bl_xyz(1070,900,.47),angle)
    for code,w,d,yaw in [('S03',14.5,6,59),('S04',12,5.4,180),('S05',30.,8.92,180),
                         ('S06',12.4,8,180)]:
        poi=POI[code]
        s=Site(code,kit.bl_xyz(poi['u'],poi['v'],.47),angle+radians(yaw))
        if code=='S03':
            # The map label falls on the centreline to the pottery workshop.
            # Place the entrance apron there and set the hall behind it.
            s=s.at(y=4.147)
        street_front(s,w,d)
        shop(s,w,d,2 if code=='S05' else 1,True)
    theatre_square(Site('S09',kit.bl_xyz(1010,745,.47),angle-pi/2))
    art_gallery(Site('S08',kit.bl_xyz(1057,807,.47),angle-pi/2))
    river_garden(street)
    paifang(street)
    gate=POI['S07']
    s=Site('S07',kit.bl_xyz(gate['u'],gate['v'],.47),angle-pi/2)
    roof(s,10.811,3.852,4.12,1.316)
    p=Part(s,'Logistics_gate')
    for t in SIDES:
        for y in (-1.441,1.441):
            column(p,t*2.876,y,4.17,.185)
        wall(p,t*4.28,0,2.019,4.28)
        garden(s.at(t*9.36,0),7.921)
    p.box('oak',(0,-1.456,3.862),(10.774,.344,.632))
    p.finish(.012)
    sign(s,'S07',3.785,2.064,-1.713)
    for i,(x,y,w,d,yaw) in enumerate(QUARTER):
        s=street.at(x,y,a=radians(yaw))
        s.code=f'Courtyard_{i+1:02}'
        shop(s,w,d,2 if i==17 else 1)
    # Faces 1438–1574 define the two internal rings. The roof panels on
    # the diagonal lane become open galleries rather than walled rooms.
    for i,(x,y,w,d,turn) in enumerate((
            (-17.51,3.54,19.1,7.12,180),(-14.01,20.12,22.28,7.54,0),
            (-26.411,12.03,9.55,4.76,90),(-1.023,11.16,10.47,6.11,-90),
            (-10.84,11.634,8.618,4.46,90),(-40.97,35.98,17.23,5.743,0),
            (-55.89,15.711,18.18,5.48,90),(-46.12,-10.77,13.82,5.68,0),
            (-79.655,-6.52,9.78,5.,-90),(30.39,19.66,14.642,6.09,90),
            (23.8,-9.37,12.784,5.02,0),(-62.63,-32.82,9.12,5.266,90))):
        bay=street.at(x,y,a=radians(turn))
        bay.code='InnerCourt_%02d'%i if x<0 else 'EastCourt'
        shop(bay,w,d)
    for x,y,w,d in ((-13.09,11.34,28.1,14.53),(-69.4,15.26,25.1,24.7),
                    (-48.56,31.77,32.8,8.25),(-25.32,-32.68,20.18,9.21),
                    (-46.23,-34.66,19.38,9.738),(26.88,11.37,18.21,23.656)):
        p=Part(street.at(x,y),'Courtyard_flagstones')
        p.box('slate',(0,0,-.038),(w,d,.184))
        # Keep the edging below the kiln-brick floors where a courtyard
        # continues underneath the walk-in workshop at the diagonal corner.
        for t in SIDES:
            p.box('granite',(0,t*(d/2-.21),.052),(w,.204,.009))
            p.box('granite',(t*(w/2-.21),0,.052),(.204,d,.009))
        p.finish()
    # Inward-facing galleries close the gaps between the measured halls.
    for x,y,length,yaw in [(-34.04,15.14,21.71,90),(-32.46,3.83,6.44,0),
                            (-41.771,29.68,12.35,0),(-46.5,.11,12.23,90),
                            (-42.61,-4.61,6.088,0),(-77.89,-16.57,11.441,90),
                            (-16.8,30.59,14.9,90),(4.967,18.13,10.43,0),
                            (6.83,10.2,13.61,90),(-82,25.66,9.18,90),(-73.12,8.79,6.48,90),
                            (-78.99,3,5.61,0),(-64.6,17.11,20.32,90),
                            (-57.81,37.11,6.11,90),(-48.7,37.721,8.5,90),
                            (-32.26,51.27,6.94,90),(-18.625,49.14,7.98,90),
                            (-56.12,-34.65,5.1,90),(-39.66,-34.55,5.04,90),
                            (-31.29,-33.44,7.52,90),(-16.62,-33.13,7.25,90),
                            (36.97,-14.88,10.42,90),(27.34,-18.55,15.52,0),
                            (18.29,-14.15,6.31,90),(29.76,-5.71,8.31,0)]:
        site=street.at(x,y,a=radians(yaw))
        site.code='EastCourt' if x>0 else 'WestCourt'
        covered_walk(site,length,2.59)
    for x,y,length,yaw in [(-79,26.3,6,90),(-63,12,10,90),(-52.8,37,8,90),
                           (-30.2,47,8,90),(-40,51,15,0),(-77,-30,6,90),
                           (-35,-35,10,90),(1,-26,9,90),(28.4,-16.4,12,90)]:
        garden(street.at(x,y,a=radians(yaw)),length)


def build_jiangnan_workshops_and_indoors() -> dict:
    """Append the two collections to the active scene. No global render setup."""
    TYPE.clear()
    LINKS.clear()
    LANTERNS.clear()
    BANNERS.clear()
    exterior=kit.ensure_collection(EXT)
    interior=kit.ensure_collection(INT)
    palette()
    rooms={r['id']:r for r in C['walkin_interiors']}
    imported=tofu_room(flagship(rooms['S01']))
    wine_room(flagship(rooms['S02']))
    quarter()
    restaurants()
    corridor()
    lettering_meshes()
    return {'exterior_objects':len(exterior.objects),'interior_objects':len(interior.objects),
            'courtyard_shops':len(QUARTER)+12,'walkin_interiors':['S01','S02'],
            'stone_mill_glb':imported}


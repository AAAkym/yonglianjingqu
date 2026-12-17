"""Source-plan positions used by the mesh builders and photo-control solver.

The plan coordinate system has V increasing towards the bottom of the drawing.
All local offsets are in metres in a Z-up, right-handed site frame.
"""
from math import cos, sin, radians

SCALE = .54
QUARTER_YAW = radians(42.2)
QUARTER_ORIGIN = (1070.,900.)
STAGE_OFFSET = (32.,87.5)
GALLERY_OFFSET = (34.,32.)
GALLERY_UPPER = (7.,.2)


def offset_uv(origin, yaw, x, y):
    c,s = cos(yaw),sin(yaw)
    return (origin[0]+(x*c-y*s)/SCALE, origin[1]-(x*s+y*c)/SCALE)


def local_xy(origin, yaw, u, v):
    c,s = cos(yaw),sin(yaw)
    x,y = (u-origin[0])*SCALE,(origin[1]-v)*SCALE
    return x*c+y*s, y*c-x*s


def quarter_uv(x,y):
    return offset_uv(QUARTER_ORIGIN,QUARTER_YAW,x,y)


def quarter_xy(u,v):
    return local_xy(QUARTER_ORIGIN,QUARTER_YAW,u,v)


# The southwest garden is outside the flagstone boundary. The central cutout
# leaves the canal and BR_07 unfilled by the terrain triangulation.
COURT = [
    (-86.8,-4.8),(-86.8,30.),(-82.5,44.),(-60.,52.),
    (-48.,64.),(-11.,64.),(9.,55.),(18.,63.),(43.,63.),
    (49.,35.),(48.,-36.),(38.,-44.),(-9.,-46.),(-69.,-48.),
    (-90.,-43.),(-92.,-19.),(-87.,-10.)
]
AMUSEMENT = [
    (312.,292.),(352.,268.),(404.,268.),(453.,286.),(483.,314.),
    (539.,357.),(582.,381.),(593.,445.),(547.,459.),(508.,439.),
    (519.,497.),(501.,546.),(466.,575.),(396.,594.),(345.,553.),
    (319.,509.),(316.,398.)
]
SPORTS_APRON = [(698.,339.),(814.,338.),(892.,533.),(824.,585.),(761.,526.),(746.,436.)]
TOFU = (1020.04,857.86)
WINE = (1091.42,869.01)
PET_HUT = (-4.6,-2.25)
PET_MILL = (546.,884.)
PET_FOLD = (522.,1036.)
PET_DECK = (520.98,794.27)
PET_DECK_YAW = .57
FERRIS = (443.13,499.22)
WHEEL_AXIS = 26.0
WHEEL_RADIUS = 19.5
FERRIS_YAW = radians(22.0)
GREAT_RIDE = (449.5,369.8)
AEROPLANES = (416.0,428.0)
HALL_S = (349.5,435.0)
HALL_N = (352.6,320.3)
WAVE_PLANT = (1281.,505.)
SLIDE_START = (1361.,504.)
RANCH_ORIGIN = (657.,1276.)
RANCH_YAW = radians(36.1)
RANCH_TOWER = (730.4,1231.5)
AVIARY = (493.51,1232.64)


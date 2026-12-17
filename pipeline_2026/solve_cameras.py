"""Fit level-horizon perspectives to manually identified landmarks.

Run with Blender --background --factory-startup --python solve_cameras.py
or with a project Python containing NumPy. Coordinates in the overhead plan
are a drawing, not survey-grade observations. Residuals stay in the report.
"""
import json
from math import atan2, cos, degrees, radians, sin, tan
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
AERIAL = sorted((ROOT / "evidence/raw_2026/aerial_hd").glob("[0-5]_*.jpg"))
CAMERAS = (
    "AERIAL_HD_0_WORKSHOP_COMPOUND", "AERIAL_HD_1_AMUSE_NORTHGATE_SPORTS",
    "AERIAL_HD_2_WATERPARK_PANORAMA", "AERIAL_HD_3_PET_ISLAND_NORTH",
    "AERIAL_HD_4_CENTRAL_COW_SKYLINE", "AERIAL_HD_5_SOUTH_HORSERANCH_SKYLINE",
    "CAM_05_WORKSHOP_CANAL",
)
SCALE = .54


def xyz(u, v, height=.45):
    return np.array(((u-800)*SCALE, height, (v-900)*SCALE))


def local(u, v, yaw, x, y, height):
    a = radians(yaw)
    return xyz(u, v, height) + np.array((x*cos(a)-y*sin(a), 0, -x*sin(a)-y*cos(a)))


def quarter(x, y, height):
    return local(1070, 900, 42.2, x, y, height)


def deck(x, y, height):
    return local(520.98, 794.27, degrees(.57), x, y, height)


# Pixel origin is the upper left corner of the uncropped still or DJI frame.
# Each entry is label, metric landmark, source pixel X/Y, fit weight.
wheel = xyz(443.13,499.22,26.45)
gate = xyz(752,330,9.12)
arch = xyz(668.5,620,3.83)
sluice = xyz(543.5,525,1.07)
lookout = xyz(730.4,1231.5,9.83)
aviary = xyz(493.51,1232.64,19.85)
windmill = xyz(552,906,7.12)
lakeside = xyz(697.2,839.3,6.66)
pet_hut = deck(3.7,.76,5.02)
garden = quarter(-93,7,7.08)
theatre = xyz(1010,745,7.85)
gallery = local(1057,807,-47.8,1.23,.43,12.87)
funnel = local(1144.08,485.67,degrees(.421),-6.9,1.6,19.635)+[-5.15,0,-11.63]
generator = xyz(1245,462,11.805)
locker = xyz(1035,405,7.4)
east_office = np.array([-326.916,37.45,-610.70])
west_office = np.array([-415.996,36.95,-649.51])
POINTS = [
    [
        ("Pier door",xyz(909,1003,1.57),478,1345,1.2),
        ("Waterside pavilion",garden,783,1235,1.2),
        ("Stone gate lintel",quarter(-83.55,-13.36,5.58),1262,1287,1.4),
        ("West garden wall turn",xyz(888,969,2.86),190,1049,.85),
        ("Theatre ridge",theatre,604,426,1),
        ("Gallery ridge",gallery,1295,399,1.1),
        ("Funnel lip",funnel,608,4,.68),
        ("Wave plant roof",generator,1244,59,.74),
    ], [
        ("Ferris hub",wheel,1508,790,1.65),
        ("Main ride crown",xyz(425.5,365.4,8.74),884,654,1.15),
        ("Southern spinner",xyz(418,432,1.05),1054,907,1.1),
        ("West turntable",xyz(408.24,307.79,1.3),527,731,.8),
        ("North gate ridge",gate,1169,91,1.2),
        ("Farm restaurant",xyz(692.7,436.6,6.27),1440,240,.88),
        ("Royal carousel",xyz(562.97,434.66,6.37),1308,474,1),
        ("Silver hall south",xyz(352.5,435,8.25),938,1159,.9),
    ], [
        ("Crescent hall roof",locker,715,571,1.05),
        ("Funnel lip",funnel,1000,503,1.05),
        ("Wave plant roof",generator,1476,568,1),
        ("Slide start",xyz(1363.24,522.14,18.74),1665,510,1),
        ("Deep end right",xyz(1284.44,591.07,1.38),1552,759,1),
        ("Splash fort",xyz(949.63,516.66,7.0),461,749,1),
        ("Theatre ridge",theatre,823,1129,1.26),
        ("Gallery ridge",gallery,1480,1266,1.05),
    ], [
        ("East deck projection",xyz(567.325,736.323,.56),325,1160,1.25),
        ("West deck corner",xyz(463.636,811.55,.56),1383,1112,1.25),
        ("Twin cabin ridge",pet_hut,1004,957,.9),
        ("Blue windmill",windmill,1097,666,.9),
        ("A-frame roof",xyz(582,1062,8.07),1550,483,.68),
        ("Swan Lake bridge",xyz(657,935.5,1.17),802,485,1),
        ("Canal bridge",xyz(920.5,1052.5,1.63),506,332,.91),
        ("Aviary crown",aviary,1714,254,.95),
    ], [
        ("Swan Lake shelter",xyz(744.51,939.86,3.31),1637,1112,1.1),
        ("Swan Lake bridge",xyz(657,935.5,1.17),1090,1033,1.08),
        ("Six sided pavilion",lakeside,1514,881,1.02),
        ("Windmill",windmill,711,875,1),
        ("White arch crown",arch,1361,729,1.25),
        ("Cow windmill",xyz(577.5,613.8,9.95),1119,675,.93),
        ("Ferris hub",wheel,868,542,1.55),
        ("East office roof",east_office,628,350,.79),
    ], [
        ("Lookout ridge",lookout,1316,856,1.45),
        ("Western oval bend",xyz(553.54,1295,.58),59,946,.9),
        ("West tent tip",xyz(582.41,1290.19,4.2),387,797,.9),
        ("Aviary crown",aviary,363,486,1.16),
        ("White arch crown",arch,1734,503,.82),
        ("Ferris hub",wheel,1405,403,1.45),
        ("East office roof",east_office,1268,345,.7),
        ("West office roof",west_office,1122,357,.7),
    ], [
        ("Canal bridge east",xyz(950,1025,.45),958,565,1.1),
        ("Canal bridge crown",xyz(920.5,1052.5,1.63),1063,550,1),
        ("Canal bridge west",xyz(891,1080,.45),1194,573,1.1),
        ("Water garden roof",garden,869,554,.96),
        ("Wall northern corner",xyz(884,941,2.96),348,764,.73),
        ("Wall near pier",xyz(892,984,2.96),682,749,.83),
        ("Sea lion hall roof",xyz(822.19,1005.07,7.45),1537,622,.93),
        ("Four-column entry",quarter(-83.55,-13.36,6.51),805,543,.68),
    ]
]

# Initial positions, forward targets and vertical field-of-view priors.
SEEDS = [
    ((861,1108,73),(1030,821,3),49),
    ((268,582,128),(533,387,4),49),
    ((919,834,106),(1120,575,4),49),
    ((404,631,67),(616,916,3),49),
    ((787,1166,78),(602,667,6),49),
    ((787,1441,61),(609,1224,5),49),
    ((822,878,29.7),(921,1044,3),42),
]


def basis(theta, depression):
    forward = np.array((sin(theta)*cos(depression),-sin(depression),-cos(theta)*cos(depression)))
    right = np.array((cos(theta),0,sin(theta)))
    return np.array((right,np.cross(forward,right),forward))


def project(pose, points, size):
    eye = pose[:3]
    w,h = size
    local_points = (np.asarray(points)-eye) @ basis(*pose[3:5]).T
    focal = h*.5/tan(pose[5]*.5)
    return local_points[:,:2]*focal/np.maximum(.25,local_points[:,2:])+np.array((w,h))*.5


def solve(index, verbose=False):
    w,h = (2000,1500) if index < 6 else (1920,1080)
    eye,look,prior = SEEDS[index]
    d = xyz(*look)-xyz(*eye)
    p = np.array([*xyz(*eye),atan2(d[0],-d[2]),atan2(-d[1],np.hypot(d[0],d[2])),radians(prior)])
    pts = POINTS[index]
    world = np.stack([t[1] for t in pts])
    target = np.array([t[2:4] for t in pts])
    weights = np.array([t[4] for t in pts])
    def residual(q):
        delta = project(q,world,(w,h))-target
        # Smooth robust loss limits the influence of approximate plan symbols.
        scale = np.sqrt(2*weights/(1+np.sqrt(1+np.sum(delta**2,axis=1)/90**2)))
        return np.r_[(delta*scale[:,None]).ravel(),(degrees(q[5])-prior)*9,
                     (q[1]-eye[2])*(4 if index == 6 else .36)]
    damping = .001
    for _ in range(120):
        r = residual(p)
        steps = np.diag([.0001]*3+[1e-6]*3)
        j = np.array([(residual(p+v)-residual(p-v))/(2*v.sum()) for v in steps]).T
        a = j.T @ j
        dp = np.linalg.solve(a+damping*np.diag(np.diag(a)+.00001),-j.T@r)
        trial = np.clip(p+dp,[-1200,8,-1200,-8,.026,radians(30)],
                        [1200,255,1200,8,1.49,radians(68)])
        if np.linalg.norm(residual(trial)) < np.linalg.norm(r):
            p, damping = trial, max(damping*.33,1e-10)
            if np.linalg.norm(dp) < 1e-6:
                break
        else:
            damping *= 8
            if damping>1e10:
                break
    predicted = project(p,world,(w,h))
    errors = np.linalg.norm(predicted-target,axis=1)
    direction = basis(*p[3:5])[2]
    eye = p[:3]
    look = eye+direction*(eye[1]-3)/(-direction[1])
    ref = AERIAL[index] if index<6 else ROOT/'evidence/flight/frames/195.jpg'
    result = dict(id=CAMERAS[index], ref=ref.relative_to(ROOT).as_posix(), size=[w,h],
                  eye=eye.round(5).tolist(), look=look.round(5).tolist(), fov=round(degrees(p[5]),5),
                  median_px=round(float(np.median(errors)),2), rmse_px=round(float(np.mean(errors**2)**.5),2),
                  controls=[dict(name=t[0],three=point.round(4).tolist(),pixel=pixel.tolist(),
                                 fit=fit.round(2).tolist(),error_px=round(float(err),2),weight=t[4])
                            for t,point,pixel,fit,err in zip(pts,world,target,predicted,errors)])
    if verbose:
        print(index,'eye UV',np.round(eye[[0,2]]/SCALE+[800,900],1),'h',round(eye[1],2),
              'look UV',np.round(look[[0,2]]/SCALE+[800,900],1),'angles',np.degrees(p[3:]).round(1),
              'median',result['median_px'],'RMSE',result['rmse_px'])
        print(' '.join(f"{t[0]} {round(x):+}/{round(y):+}" for t,(x,y) in zip(pts,predicted-target)))
    return result


if __name__ == '__main__':
    fits = [solve(i,True) for i in range(len(CAMERAS))]
    path = ROOT / 'evidence/validation/camera_fit_M3.json'
    path.write_text(json.dumps(fits,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')


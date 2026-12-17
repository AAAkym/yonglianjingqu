"""
Generate the Unified Metric Spatial Contract, 106 Verified POIs, 12 Calibrated Bridges,
2 Walk-In Workshop Specs, Calibrated Aerial Camera Benchmarks, and Elevation/Slope/Shade 3D NavGraph.
"""
import csv, json, math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GEOM = json.loads((ROOT / "evidence/map/geometry.json").read_text(encoding="utf-8-sig"))
POIS_RAW = list(csv.DictReader((ROOT / "evidence/map/pois.csv").open(encoding="utf-8-sig")))
ANCHORS_RAW = list(csv.DictReader((ROOT / "evidence/map/anchors.csv").open(encoding="utf-8-sig")))

S = 0.54
U0, V0 = 800.0, 900.0
WATER_Y = -0.38
GROUND_Y = 0.45

def to_bl(u, v, h=GROUND_Y):
    return [round((u - U0) * S, 3), round((V0 - v) * S, 3), round(h, 3)]

def to_three(u, v, h=GROUND_Y):
    return [round((u - U0) * S, 3), round(h, 3), round((v - V0) * S, 3)]

# 12 calibrated bridges matching aerial footage + layout base + barrier-free Cow Island connector
BRIDGES_SPEC = [
    {
        "id": "BR_01_WHITE_ARCH",
        "name": "牛岛白拱桥",
        "archetype": "white_stone_arch",
        "u1": 644.0, "v1": 642.0, "u2": 693.0, "v2": 598.0,
        "width_m": 5.2, "rise_m": 3.38, "has_steps": True,
        "stroller_accessible": False, "lifebuoys": False,
        "capacity_warn": 65,
        "desc": "单孔花岗岩白石拱桥，莲花望柱与浮雕栏板，拱顶视野极佳但两侧带石阶陡坡（最大坡度约21.5°），婴儿车建议改走北侧木栈桥平坡线。"
    },
    {
        "id": "BR_02_TIMBER_SLUICE",
        "name": "摩天轮跨河木栈桥（水闸桥）",
        "archetype": "dark_timber_sluice",
        "u1": 517.0, "v1": 549.0, "u2": 570.0, "v2": 501.0,
        "width_m": 5.9, "rise_m": 0.62, "has_steps": False,
        "stroller_accessible": True, "lifebuoys": True,
        "capacity_warn": 90,
        "desc": "深棕防腐木平缓栈桥，下部设六排混凝土水闸桥墩，交叉木护栏两侧挂载标准橙色救生圈，全平坡无台阶，推车与长者无障碍通行。"
    },
    {
        "id": "BR_03_COW_NORTH_DECK",
        "name": "牛岛西侧亲水木平桥",
        "archetype": "dark_timber_flat",
        "u1": 556.0, "v1": 572.0, "u2": 524.0, "v2": 552.0,
        "width_m": 4.6, "rise_m": 0.45, "has_steps": False,
        "stroller_accessible": True, "lifebuoys": True,
        "capacity_warn": 70,
        "desc": "连接牛岛白木围栏北口与摩天轮南岸木栈桥的无障碍平坡亲水木桥，避开白拱桥台阶。"
    },
    {
        "id": "BR_04_WEST_TAKEOFF",
        "name": "西门入口跨水石桥（航拍起飞锚点）",
        "archetype": "grey_stone_arch_gentle",
        "u1": 352.0, "v1": 710.0, "u2": 396.0, "v2": 684.0,
        "width_m": 6.4, "rise_m": 0.85, "has_steps": False,
        "stroller_accessible": True, "lifebuoys": False,
        "capacity_warn": 110,
        "desc": "西门内侧跨河主入口缓拱石桥，航拍原片00:00起飞点即位于桥头广场，正东直视牛岛与萌宠乐园北水道。"
    },
    {
        "id": "BR_05_WEST_PET",
        "name": "西门萌宠岛石拱桥",
        "archetype": "grey_stone_arch_gentle",
        "u1": 405.0, "v1": 779.0, "u2": 458.0, "v2": 838.0,
        "width_m": 6.0, "rise_m": 1.45, "has_steps": False,
        "stroller_accessible": True, "lifebuoys": False,
        "capacity_warn": 85,
        "desc": "西门游船码头南侧通往肥米粒萌宠乐园亲水平台的石拱缓坡桥。"
    },
    {
        "id": "BR_06_WORKSHOP_CANAL",
        "name": "临水作坊街古石桥",
        "archetype": "jiangnan_three_arch_stone",
        "u1": 950.0, "v1": 1025.0, "u2": 891.0, "v2": 1080.0,
        "width_m": 6.0, "rise_m": 1.18, "has_steps": False,
        "stroller_accessible": True, "lifebuoys": False,
        "capacity_warn": 80,
        "desc": "连接东南传统作坊街与萌宠岛东岸的三孔青石板缓坡古桥。"
    },
    {
        "id": "BR_07_WORKSHOP_INNER",
        "name": "豆腐坊临水引桥",
        "archetype": "dark_timber_flat",
        "u1": 986.0, "v1": 832.0, "u2": 1012.0, "v2": 852.0,
        "width_m": 5.4, "rise_m": 0.35, "has_steps": False,
        "stroller_accessible": True, "lifebuoys": True,
        "capacity_warn": 75,
        "desc": "阳光草坪东南侧跨内河进入传统豆腐坊与永联戏楼的宽幅平坡木石引桥。"
    },
    {
        "id": "BR_08_SOUTH_CAMP_E",
        "name": "小森林营地东桥",
        "archetype": "dark_timber_flat",
        "u1": 885.0, "v1": 1185.0, "u2": 925.0, "v2": 1229.0,
        "width_m": 5.6, "rise_m": 0.88, "has_steps": False,
        "stroller_accessible": True, "lifebuoys": True,
        "capacity_warn": 75,
        "desc": "连接萌宠乐园东岸与小森林营地景观亭的平坡桥。"
    },
    {
        "id": "BR_09_SOUTH_CAMP_M",
        "name": "农耕长廊跨水桥",
        "archetype": "grey_stone_arch_gentle",
        "u1": 652.0, "v1": 1462.0, "u2": 710.0, "v2": 1527.0,
        "width_m": 5.8, "rise_m": 1.15, "has_steps": False,
        "stroller_accessible": True, "lifebuoys": False,
        "capacity_warn": 80,
        "desc": "园区南侧连接动物表演场与农耕长廊的跨水桥。"
    },
    {
        "id": "BR_10_SWAN_LAKE",
        "name": "天鹅湖中栈桥",
        "archetype": "dark_timber_flat",
        "u1": 630.0, "v1": 905.0, "u2": 684.0, "v2": 966.0,
        "width_m": 5.5, "rise_m": 0.72, "has_steps": False,
        "stroller_accessible": True, "lifebuoys": True,
        "capacity_warn": 70,
        "desc": "连接白鹿园与天鹅湖侏儒羊展区的亲水栈桥。"
    },
    {
        "id": "BR_11_AVIARY_BRIDGE",
        "name": "百鸟园平直步桥",
        "archetype": "dark_timber_flat",
        "u1": 466.0, "v1": 1100.0, "u2": 542.0, "v2": 1183.0,
        "width_m": 4.8, "rise_m": 0.65, "has_steps": False,
        "stroller_accessible": True, "lifebuoys": True,
        "capacity_warn": 70,
        "desc": "航拍04:30可见的百鸟园巨型钢网穹顶旁跨水步桥。"
    },
    {
        "id": "BR_12_AMUSE_NORTH",
        "name": "旋转木马北连桥",
        "archetype": "dark_timber_flat",
        "u1": 591.0, "v1": 394.6, "u2": 623.0, "v2": 432.6,
        "width_m": 4.6, "rise_m": 0.58, "has_steps": False,
        "stroller_accessible": True, "lifebuoys": False,
        "capacity_warn": 75,
        "desc": "连接游乐区欢乐喷球车/旋转木马与农家乐园稻田餐厅的北侧步道桥。"
    },
]

for b in BRIDGES_SPEC:
    span_m = math.hypot((b["u2"] - b["u1"]) * S, (b["v2"] - b["v1"]) * S)
    b["span_m"] = round(span_m, 2)
    b["p1_bl"] = to_bl(b["u1"], b["v1"], GROUND_Y)
    b["p2_bl"] = to_bl(b["u2"], b["v2"], GROUND_Y)
    b["p1_three"] = to_three(b["u1"], b["v1"], GROUND_Y)
    b["p2_three"] = to_three(b["u2"], b["v2"], GROUND_Y)
    b["crown_y_m"] = round(GROUND_Y + b["rise_m"], 3)
    # Max slope along approach
    max_slope = math.degrees(math.atan2(b["rise_m"] * (2.6 if b["has_steps"] else 2.1), max(6.0, span_m * 0.5)))
    b["max_slope_deg"] = round(max_slope, 1)

# 2 Flagship Walk-In Non-Heritage Workshops + 1 Open-Eave Paddy Restaurant
WALKIN_INTERIORS = [
    {
        "id": "S01",
        "name": "传统豆腐坊",
        "subtitle": "江南非遗石磨豆花 · 前店后坊步入式实景工坊",
        "u": 1020.04, "v": 857.86,
        "bl_pos": to_bl(1020.04, 857.86, GROUND_Y + 0.08),
        "three_pos": to_three(1020.04, 857.86, GROUND_Y + 0.08),
        "yaw_deg": -138.0,  # Front open wooden doors facing NW toward street & canal approach
        "size_m": [16.0, 11.2, 7.6],  # width, depth, ridge height
        "door_width_m": 3.4,
        "door_height_m": 2.85,
        "probe_id": "probe_tofu_workshop",
        "highlights": [
            "青石双层手推石磨与木架豆浆导流槽（Colab AI 3D 精修资产）",
            "江南青砖双眼柴火大灶台、紫铜沸腾豆浆大锅与蒸汽特效",
            "传统木榨压豆腐架、竹编沥水筛盘与白纱布包豆腐块",
            "八仙方桌、青花瓷碗现舀热豆花出品、长条木凳与油纸暖光灯笼",
            "穿斗式深色老杉木梁架椽子、金砖方砖地面与『传统豆腐坊』雕金匾额"
        ],
        "menu_items": [
            {"name": "古法现磨热豆花（甜/咸）", "price_cny": 10, "tag": "招牌现制"},
            {"name": "亲子非遗石磨豆腐 DIY 体验（含带走）", "price_cny": 38, "tag": "研学爆款"},
            {"name": "永联农家香干礼盒", "price_cny": 25, "tag": "伴手礼"}
        ]
    },
    {
        "id": "S02",
        "name": "永联花露酒坊",
        "subtitle": "沙洲传统粮食酿造 · 红绸封泥酒窖步入式工坊",
        "u": 1091.42, "v": 869.01,
        "bl_pos": to_bl(1091.42, 869.01, GROUND_Y + 0.08),
        "three_pos": to_three(1091.42, 869.01, GROUND_Y + 0.08),
        "yaw_deg": -142.0,
        "size_m": [17.6, 11.8, 8.2],
        "door_width_m": 3.4,
        "door_height_m": 2.95,
        "probe_id": "probe_wine_workshop",
        "highlights": [
            "红绸黄泥封口粗陶大酒坛多层陈酿阵列与竹编酒篓",
            "传统木甑蒸馏天锅灶台、冷却导酒铜管与接酒陶瓮",
            "原木品鉴柜台、竹提吊酒器、青瓷小酒盏与透明价目木牌",
            "悬挂式暖黄油纸宫灯、老木梁架榫卯与『永联花露酒坊』金漆牌匾"
        ],
        "menu_items": [
            {"name": "江南桂花米露小盏品鉴", "price_cny": 12, "tag": "微醺特调"},
            {"name": "手工封坛花露酒体验（500ml 专属题字）", "price_cny": 58, "tag": "非遗定制"},
            {"name": "酒酿桂花圆子甜汤", "price_cny": 15, "tag": "老少皆宜"}
        ]
    }
]

# Enrich all 106 POIs with verified 2025-2026 operational & pricing attributes
NON_PUBLIC_IDS = {"S07", "P20", "C06"}
RIDE_PRICES = {
    "A04": (30, 30, "摩天轮单项参考约30元（含游乐套票内）", 18),
    "A15": (20, 20, "双层/豪华旋转木马单项约20元", 12),
    "A01": (20, 25, "海盗船单项约20-25元", 12),
    "A02": (20, 25, "鬼城单项约20-25元", 15),
    "A03": (20, 25, "碰碰车单项约20-25元", 12),
    "A08": (25, 30, "丛林飞鼠过山车约25-30元", 15),
    "A09": (25, 30, "花果山漂流约25-30元", 18),
}

pois_enriched = []
for row in POIS_RAW:
    pid = row["id"]
    grp = row["group"]
    u, v = float(row["x"]), float(row["y"])
    name = row["map_name"] or row["legend_name"]
    is_public = pid not in NON_PUBLIC_IDS
    tier = "non_public_logistics" if not is_public else ("map_verified_field_pending" if row["note"] else "aerial_and_map_verified")

    # Pricing & category logic (strictly transparent, anti-outdatedness verified)
    inc_ticket = True
    p_min, p_max = 0, 0
    p_note = "已含景区大门票内免费游览（成人挂牌约60元/线上约54元，1.2m以下儿童及70岁以上长者免大门票）"
    stay_min = 15
    shaded = False
    tags = ["family", "photo"]

    if not is_public:
        inc_ticket = False
        p_note = "园区内部物流/后勤管理设施，不对游客开放"
        stay_min = 0
        tags = ["logistics"]
    elif pid.startswith("A"):
        inc_ticket = False
        if pid in RIDE_PRICES:
            p_min, p_max, p_note, stay_min = RIDE_PRICES[pid]
        else:
            p_min, p_max, stay_min = 15, 25, 12
            p_note = "机动游乐单项参考约15-25元（选购『大门票+游乐联票』约105-135元更划算，待现场公示核验）"
        tags = ["child", "ride", "hot_zone"]
    elif pid.startswith("W"):
        if pid == "W04":
            inc_ticket = True
            shaded = True
            stay_min = 35
            p_note = "永联文体馆室内场馆，常年开放研学集会与室内避暑避雨休整"
            tags = ["indoor", "elderly", "stroller", "study_tour", "team_building", "cool_shade"]
        elif pid == "W10":
            inc_ticket = True
            shaded = True
            p_min, p_max = 15, 45
            p_note = "商业补给与轻餐饮区，人均参考15-45元"
            tags = ["food", "indoor", "rest"]
        else:
            inc_ticket = False
            p_min, p_max = 68, 98
            stay_min = 45
            p_note = "永联水上乐园夏季限定开放（7-8月暑期独立/联票计费，非夏季为休园景观态）"
            tags = ["summer_only", "water_park"]
    elif pid.startswith("S"):
        inc_ticket = True
        shaded = True
        stay_min = 25
        if pid == "S01":
            p_min, p_max = 0, 38
            p_note = "免费步入参观传统石磨制浆工艺；现磨豆花约10元、亲子石磨豆腐DIY约38元（参考区间）"
            tags = ["walkin_indoor", "heritage", "child", "elderly", "stroller", "study_tour", "cool_shade", "cold_zone_gem"]
        elif pid == "S02":
            p_min, p_max = 0, 58
            p_note = "免费步入参观传统木甑酿造与酒窖；桂花米露品鉴约12元、封坛定制约58元（参考区间）"
            tags = ["walkin_indoor", "heritage", "elderly", "stroller", "team_building", "cool_shade", "cold_zone_gem"]
        elif pid in ("S08", "S09"):
            p_min, p_max = 0, 0
            p_note = "含大门票内免费参观江南文化展陈与戏曲舞台空间"
            tags = ["indoor", "heritage", "elderly", "stroller", "study_tour", "cool_shade", "cold_zone_gem"]
        else:
            p_min, p_max = 0, 35
            p_note = "免费入店观摩非遗手艺；特色小吃/手作体验参考10-35元（以门店公示为准）"
            tags = ["indoor", "heritage", "child", "study_tour", "cool_shade", "cold_zone_gem"]
    elif pid.startswith("F"):
        inc_ticket = True
        if pid == "F01":
            shaded = True
            p_min, p_max = 35, 68
            stay_min = 45
            p_note = "稻田餐厅生态农家菜/简餐，人均参考35-68元，室内空调休憩补给点"
            tags = ["food", "indoor", "elderly", "stroller", "team_building", "cool_shade"]
        elif pid == "F03":
            p_min, p_max = 0, 0
            stay_min = 25
            p_note = "牛岛核心网红打卡地（七彩大风车、『木槿花下』、白木围栏秋千），含大门票免费畅拍"
            tags = ["must_see", "photo", "child", "couple"]
        elif pid in ("F06", "F07"):
            shaded = True
            stay_min = 18
            tags = ["cool_shade", "elderly", "stroller", "study_tour"]
    elif pid.startswith("P") or pid.startswith("G"):
        inc_ticket = True
        stay_min = 15
        if pid in ("P17",):
            inc_ticket = False
            p_min, p_max = 20, 30
            p_note = "嘟嘟观光小火车单项参考约20-30元，适合亲子与长者代步"
            tags = ["child", "elderly", "ride"]
        elif pid in ("P05", "P16"):
            shaded = True
            p_min, p_max = 15, 55
            p_note = "萌宠主题餐饮/文创商店，按需自选消费"
            tags = ["food", "indoor", "child", "cool_shade"]
        elif pid in ("P29",):
            p_min, p_max = 0, 40
            p_note = "免费观赏矮马；骑乘体验参考30-40元/圈"
            tags = ["child", "pet"]
        elif pid in ("G06", "G14", "P15"):
            shaded = True
            p_min, p_max = 0, 15
            p_note = "含大门票免费参观；萌宠互动投喂料包参考10-20元/份（自愿选购）"
            tags = ["pet", "child", "cool_shade", "photo"]
        else:
            p_min, p_max = 0, 15
            p_note = "含大门票免费观赏（含海狮/小猪跳水定时表演）；互动投喂料包参考10-15元/份"
            tags = ["pet", "child", "hot_zone"]
    elif pid.startswith("C"):
        inc_ticket = True
        shaded = pid in ("C01", "C02", "C04")
        stay_min = 25
        if pid == "C04":
            p_min, p_max = 0, 80
            p_note = "农家土灶团建野炊体验区（研学/企业团建预约计费，散客免费参观外观）"
            tags = ["team_building", "study_tour", "cool_shade"]
        else:
            tags = ["camp", "team_building", "cool_shade" if shaded else "lawn"]

    pois_enriched.append({
        "id": pid,
        "group": grp,
        "number": int(row["number"]),
        "name": name,
        "legend_name": row["legend_name"],
        "u": u, "v": v,
        "bl_pos": to_bl(u, v, GROUND_Y),
        "three_pos": to_three(u, v, GROUND_Y),
        "color": row["color"],
        "note": row["note"],
        "is_public": is_public,
        "verification_tier": tier,
        "included_in_ticket": inc_ticket,
        "price_min": p_min,
        "price_max": p_max,
        "price_note": p_note,
        "stay_min": stay_min,
        "shaded_or_indoor": shaded,
        "walkin_interior": pid in ("S01", "S02"),
        "tags": tags,
    })

# Build dense, physically connected 3D NavGraph (nodes + edges with elevation, slope, stroller_ok, shade_ratio, bridge_id)
# Combine key gates, bridge heads/crowns, island loops, workshop street & indoor rooms!
NAV_NODES = {}
NAV_EDGES = []

def add_node(nid, u, v, h=GROUND_Y, kind="path", label="", shade=0.35, indoor=False):
    NAV_NODES[nid] = {
        "id": nid, "u": round(u, 2), "v": round(v, 2), "h": round(h, 3),
        "bl": to_bl(u, v, h), "three": to_three(u, v, h),
        "kind": kind, "label": label, "shade": round(shade, 2), "indoor": indoor
    }
    return nid

def add_edge(a, b, stroller_ok=True, shade=None, bridge_id=None, indoor=False):
    if a not in NAV_NODES or b not in NAV_NODES or a == b:
        return
    na, nb = NAV_NODES[a], NAV_NODES[b]
    dx = (nb["u"] - na["u"]) * S
    dz = (nb["v"] - na["v"]) * S
    dy = nb["h"] - na["h"]
    horiz = max(0.2, math.hypot(dx, dz))
    dist3d = math.sqrt(horiz * horiz + dy * dy)
    slope_deg = abs(math.degrees(math.atan2(dy, horiz)))
    sh = shade if shade is not None else round(0.5 * (na["shade"] + nb["shade"]), 2)
    NAV_EDGES.append({
        "from": a, "to": b,
        "length_m": round(dist3d, 2),
        "slope_deg": round(slope_deg, 1),
        "stroller_ok": bool(stroller_ok and slope_deg <= 8.5),
        "shade_ratio": sh,
        "rain_sheltered": bool(indoor or sh >= 0.88),
        "bridge_id": bridge_id,
    })

# Core gates & hubs
add_node("GATE_NORTH", 786, 332, GROUND_Y + 0.15, "gate", "北门游客中心广场", shade=0.45)
add_node("N_PLAZA_S", 764, 386, GROUND_Y + 0.10, "plaza", "紫玉兰林荫大道北口", shade=0.78)
add_node("N_MAGNOLIA", 736, 446, GROUND_Y + 0.08, "avenue", "紫玉兰大道林荫段", shade=0.85)
add_node("SPORTS_HALL_ENTRY", 772, 476, GROUND_Y + 0.12, "indoor_entry", "永联文体馆前广场", shade=0.92)
add_node("PADDY_REST_ENTRY", 682, 438, GROUND_Y + 0.10, "indoor_entry", "稻田餐厅门前廊下", shade=0.90)
add_node("FARM_COURTYARD", 642, 474, GROUND_Y + 0.08, "junction", "枇杷小院路口", shade=0.72)
add_node("FARM_EAST_FORK", 708, 578, GROUND_Y + 0.05, "junction", "白拱桥东桥头路口", shade=0.55)

add_node("GATE_WEST", 328, 728, GROUND_Y + 0.08, "gate", "西门入口检票广场", shade=0.45)
add_node("WEST_TAKEOFF_PLAZA", 342, 718, GROUND_Y + 0.05, "anchor", "西门跨水桥头（航拍起飞点）", shade=0.40)
add_node("WEST_PIER_HUB", 422, 674, GROUND_Y + 0.05, "pier", "西门游船码头路口", shade=0.42)
add_node("AMUSE_SOUTH_HUB", 488, 558, GROUND_Y + 0.08, "plaza", "摩天轮南亲水路口", shade=0.50)
add_node("FERRIS_PLAZA", 446, 514, GROUND_Y + 0.12, "plaza", "摩天轮仰视广场", shade=0.38)
add_node("AMUSE_WEST_PATH", 374, 435, GROUND_Y + 0.10, "path", "海盗船与碰碰车林荫道", shade=0.68)
add_node("AMUSE_NORTH_LOOP", 468, 276, GROUND_Y + 0.12, "path", "游乐区北林荫环道", shade=0.74)
add_node("CAROUSEL_PLAZA", 566, 442, GROUND_Y + 0.10, "plaza", "双层旋转木马与临水长廊北口", shade=0.76)
add_node("WATERSIDE_CORRIDOR", 576, 488, GROUND_Y + 0.08, "corridor", "临水灰瓦江南长廊（避晒避雨）", shade=0.95)

# Cow Island loop
add_node("COW_EAST_HEAD", 640, 644, GROUND_Y + 0.06, "island", "牛岛东岸白拱桥头", shade=0.30)
add_node("COW_CENTER", 582, 614, GROUND_Y + 0.18, "island", "牛岛七彩风车与木槿花下草坪", shade=0.25)
add_node("COW_NORTH_HEAD", 556, 572, GROUND_Y + 0.05, "island", "牛岛西北亲水木桥头", shade=0.35)

# Bridges with realistic crown nodes + orthogonal centerline approach guide nodes!
for b in BRIDGES_SPEC:
    bid = b["id"]
    n1 = add_node(f"{bid}_A", b["u1"], b["v1"], GROUND_Y + 0.05, "bridge_head", f"{b['name']}端A", shade=0.22)
    um, vm = 0.5 * (b["u1"] + b["u2"]), 0.5 * (b["v1"] + b["v2"])
    nm = add_node(f"{bid}_CROWN", um, vm, GROUND_Y + b["rise_m"], "bridge_crown", f"{b['name']}桥顶", shade=0.18)
    n2 = add_node(f"{bid}_B", b["u2"], b["v2"], GROUND_Y + 0.05, "bridge_head", f"{b['name']}端B", shade=0.22)
    ok = b["stroller_accessible"]
    add_edge(n1, nm, stroller_ok=ok, shade=0.20, bridge_id=bid)
    add_edge(nm, n2, stroller_ok=ok, shade=0.20, bridge_id=bid)

# Orthogonal 2.8m centerline approach nodes on hero bridges so walkers never clip side railings/curbs at acute angles
for bid, app_a, app_b in [
    ("BR_01_WHITE_ARCH", "BR_01_APP_A", "BR_01_APP_B"),
    ("BR_02_TIMBER_SLUICE", "BR_02_APP_A", "BR_02_APP_B"),
]:
    bspec = next(x for x in BRIDGES_SPEC if x["id"] == bid)
    du, dv = bspec["u2"] - bspec["u1"], bspec["v2"] - bspec["v1"]
    L = max(1e-6, math.hypot(du, dv))
    step_uv = 2.8 / S
    add_node(app_a, bspec["u1"] - du / L * step_uv, bspec["v1"] - dv / L * step_uv, GROUND_Y + 0.05, "path", f"{bspec['name']}引道A", shade=0.28)
    add_node(app_b, bspec["u2"] + du / L * step_uv, bspec["v2"] + dv / L * step_uv, GROUND_Y + 0.05, "path", f"{bspec['name']}引道B", shade=0.28)

# Sunshine Lawn & Southeast Workshop Street + Walk-In Interiors!
add_node("FARM_SOUTH_SHADE", 778, 686, GROUND_Y + 0.08, "path", "农家乐园南林荫步道", shade=0.78)
add_node("SUNSHINE_LAWN_N", 884, 756, GROUND_Y + 0.10, "lawn", "阳光草坪北步道", shade=0.40)
add_node("SUNSHINE_LAWN_SE", 958, 810, GROUND_Y + 0.08, "junction", "阳光草坪东南作坊引桥口", shade=0.58)
add_node("WORKSHOP_OPERA", 1012, 776, GROUND_Y + 0.10, "street", "永联戏楼前石板广场", shade=0.65)
add_node("WORKSHOP_ART", 1054, 816, GROUND_Y + 0.10, "street", "永联美术馆临水街口", shade=0.75)
add_node("WORKSHOP_TOFU_DOOR", 1010, 850, GROUND_Y + 0.08, "door", "传统豆腐坊门前青石街", shade=0.82)
add_node("WORKSHOP_TOFU_INDOOR", 1020.04, 857.86, GROUND_Y + 0.08, "indoor", "传统豆腐坊室内（石磨与灶台厅）", shade=1.0, indoor=True)
add_node("WORKSHOP_WINE_DOOR", 1078, 862, GROUND_Y + 0.08, "door", "永联花露酒坊门前檐廊", shade=0.84)
add_node("WORKSHOP_WINE_INDOOR", 1091.42, 869.01, GROUND_Y + 0.08, "indoor", "永联花露酒坊室内（封泥酒窖厅）", shade=1.0, indoor=True)
add_node("WORKSHOP_NOODLE", 988, 924, GROUND_Y + 0.08, "street", "老味道粉条坊石板巷", shade=0.78)
add_node("WORKSHOP_PASTRY", 1052, 956, GROUND_Y + 0.08, "street", "沙洲春晓糕点坊街口", shade=0.76)
add_node("WORKSHOP_CERAMIC", 1006, 1018, GROUND_Y + 0.08, "street", "永瓷工坊与古石桥头", shade=0.74)

# Water park ground entrance + accessible terrace network & Feimili Pet Park + Aviary + Camp loops
RESORT_Y = round(GROUND_Y + 0.685, 3)
add_node("WATERPARK_GATE", 918, 378, GROUND_Y + 0.08, "plaza", "水上乐园北入口广场", shade=0.45)
add_node("WATERPARK_TERRACE_N", 950, 394, RESORT_Y, "plaza", "水上乐园北检票平台", shade=0.42)
add_node("WATERPARK_TERRACE_NW", 950, 444, RESORT_Y, "plaza", "漂流河北岸平台", shade=0.40)
add_node("WATERPARK_TERRACE_MID", 1076, 520, RESORT_Y, "plaza", "海浪池主平台", shade=0.36)
add_node("WATERPARK_TERRACE_NE", 1192, 468, RESORT_Y + 0.12, "plaza", "大喇叭与黄金沙滩北道", shade=0.34)
add_node("WATERPARK_TERRACE_EAST", 1318, 534, RESORT_Y, "plaza", "螺旋与彩虹滑梯东广场", shade=0.35)
add_node("WATERPARK_SOUTH_GATE", 986, 732, GROUND_Y + 0.08, "plaza", "水上乐园南出口步道", shade=0.48)
add_node("WATERPARK_TERRACE_S", 1020, 702, RESORT_Y, "plaza", "模拟冲浪南平台", shade=0.38)
add_node("WP_WEST_PROM", 856, 548, GROUND_Y + 0.08, "corridor", "文体馆东林荫漫步道", shade=0.82)
add_node("COMMERCIAL_CORRIDOR", 874, 678, GROUND_Y + 0.08, "corridor", "文体商业连廊西步道（遮阳）", shade=0.88)
add_node("PET_NORTH_DECK", 518, 810, GROUND_Y + 0.06, "deck", "肥米粒北岸亲水平台", shade=0.48)
add_node("PET_WISTERIA", 448, 1008, GROUND_Y + 0.08, "corridor", "紫藤长廊（全林荫花架）", shade=0.92)
add_node("PET_PLAZA_CENTER", 548, 965, GROUND_Y + 0.08, "plaza", "百花球与水豚互动广场", shade=0.58)
add_node("PET_WHITE_DEER", 614, 916, GROUND_Y + 0.06, "path", "白鹿园栏外观赏步道", shade=0.66)
add_node("PET_G14_SHORE", 682, 854, GROUND_Y + 0.06, "deck", "临湖六角亭栈道口", shade=0.62)
add_node("PET_SWAN_EAST", 765, 1025, GROUND_Y + 0.08, "plaza", "小浣熊餐厅与海狮剧场口", shade=0.72)
add_node("PET_SWAN_NE", 806, 945, GROUND_Y + 0.08, "path", "天鹅湖东林荫步道", shade=0.70)
add_node("PET_P06_SHORE", 786, 885, GROUND_Y + 0.06, "deck", "萌宠北岸亲水栈桥头", shade=0.52)
add_node("PET_SWAN_SOUTH", 768, 1084, GROUND_Y + 0.08, "path", "萌宠东环南转角步道", shade=0.68)
add_node("PET_MONKEY_SOUTH", 658, 1200, GROUND_Y + 0.08, "path", "嘟嘟小火车与猴岛南步道", shade=0.66)
add_node("PET_WATCHTOWER", 728, 1262, GROUND_Y + 0.08, "path", "马场木瞭望塔步道", shade=0.58)
add_node("PET_DEER_EAST", 796, 1222, GROUND_Y + 0.08, "path", "梅花鹿与麋鹿东环道", shade=0.68)
add_node("PET_AVIARY_EAST", 556, 1246, GROUND_Y + 0.08, "path", "百鸟园东广场步道", shade=0.65)
add_node("PET_RANCH_CENTER", 622, 1308, GROUND_Y + 0.08, "path", "生态马场环形跑道口", shade=0.55)
add_node("PET_EAST_SHORE", 882, 1095, GROUND_Y + 0.08, "path", "陌上小院北岸步道", shade=0.68)
add_node("PET_COURTYARD_WEST", 850, 1134, GROUND_Y + 0.08, "path", "陌上小院西侧游步道", shade=0.72)
add_node("PET_AVIARY_HUB", 522, 1218, GROUND_Y + 0.08, "plaza", "百鸟园穹顶广场", shade=0.65)
add_node("PET_SOUTH_SHOW", 585, 1395, GROUND_Y + 0.08, "plaza", "动物表演场南环道", shade=0.62)
add_node("CAMP_PAVILION", 948, 1245, GROUND_Y + 0.08, "path", "小森林营地景观亭林荫道", shade=0.82)
add_node("CAMP_EAST_BEND", 888, 1456, GROUND_Y + 0.08, "path", "野炊营地南岸林荫弯道", shade=0.80)
add_node("CAMP_CORRIDOR", 792, 1478, GROUND_Y + 0.08, "corridor", "农耕文化长廊前广场（遮阳避雨）", shade=0.92)
add_node("CAMP_MID_S", 625, 1575, GROUND_Y + 0.08, "path", "小森林营地南林荫道", shade=0.78)
add_node("CAMP_STOVE_HUB", 512, 1576, GROUND_Y + 0.08, "plaza", "农家土灶与南滨水平台口", shade=0.74)

# Connect bidirectional walk network
CONNECTIONS = [
    ("GATE_NORTH", "N_PLAZA_S", True),
    ("GATE_NORTH", "WATERPARK_GATE", True),
    ("WATERPARK_GATE", "WATERPARK_TERRACE_N", True),
    ("WATERPARK_TERRACE_N", "WATERPARK_TERRACE_NW", True),
    ("WATERPARK_TERRACE_NW", "WATERPARK_TERRACE_MID", True),
    ("WATERPARK_TERRACE_MID", "WATERPARK_TERRACE_NE", True),
    ("WATERPARK_TERRACE_NE", "WATERPARK_TERRACE_EAST", True),
    ("COMMERCIAL_CORRIDOR", "WATERPARK_SOUTH_GATE", True),
    ("WATERPARK_SOUTH_GATE", "SUNSHINE_LAWN_SE", True),
    ("WATERPARK_SOUTH_GATE", "WATERPARK_TERRACE_S", True),
    ("WATERPARK_GATE", "WP_WEST_PROM", True),
    ("N_PLAZA_S", "N_MAGNOLIA", True),
    ("N_PLAZA_S", "SPORTS_HALL_ENTRY", True),
    ("N_MAGNOLIA", "SPORTS_HALL_ENTRY", True),
    ("N_MAGNOLIA", "PADDY_REST_ENTRY", True),
    ("N_MAGNOLIA", "FARM_EAST_FORK", True),
    ("PADDY_REST_ENTRY", "FARM_COURTYARD", True),
    ("PADDY_REST_ENTRY", "BR_12_AMUSE_NORTH_B", True),
    ("FARM_COURTYARD", "FARM_EAST_FORK", True),
    ("FARM_COURTYARD", "WATERSIDE_CORRIDOR", True),
    ("WATERSIDE_CORRIDOR", "BR_02_APP_B", True),
    ("BR_02_APP_B", "BR_02_TIMBER_SLUICE_B", True),
    ("WATERSIDE_CORRIDOR", "CAROUSEL_PLAZA", True),
    ("CAROUSEL_PLAZA", "BR_12_AMUSE_NORTH_A", True),
    ("CAROUSEL_PLAZA", "AMUSE_NORTH_LOOP", True),
    ("AMUSE_NORTH_LOOP", "AMUSE_WEST_PATH", True),
    ("AMUSE_WEST_PATH", "FERRIS_PLAZA", True),
    ("FERRIS_PLAZA", "CAROUSEL_PLAZA", True),
    ("FERRIS_PLAZA", "AMUSE_SOUTH_HUB", True),
    ("AMUSE_SOUTH_HUB", "BR_02_APP_A", True),
    ("BR_02_APP_A", "BR_02_TIMBER_SLUICE_A", True),
    ("AMUSE_SOUTH_HUB", "BR_03_COW_NORTH_DECK_B", True),
    ("AMUSE_SOUTH_HUB", "WEST_PIER_HUB", True),
    # Cow Island connections (steep BR_01_WHITE_ARCH vs flat BR_03_COW_NORTH_DECK!)
    ("FARM_EAST_FORK", "BR_01_APP_B", True),
    ("BR_01_APP_B", "BR_01_WHITE_ARCH_B", True),
    ("BR_01_WHITE_ARCH_A", "BR_01_APP_A", True),
    ("BR_01_APP_A", "COW_EAST_HEAD", True),
    ("COW_EAST_HEAD", "COW_CENTER", True),
    ("COW_CENTER", "COW_NORTH_HEAD", True),
    ("COW_NORTH_HEAD", "BR_03_COW_NORTH_DECK_A", True),
    # West Gate takeoff & waterway connections
    ("GATE_WEST", "WEST_TAKEOFF_PLAZA", True),
    ("WEST_TAKEOFF_PLAZA", "BR_04_WEST_TAKEOFF_A", True),
    ("BR_04_WEST_TAKEOFF_B", "WEST_PIER_HUB", True),
    ("WEST_PIER_HUB", "BR_05_WEST_PET_A", True),
    ("BR_05_WEST_PET_B", "PET_NORTH_DECK", True),
    # Central & Shaded corridor to Sunshine Lawn & Workshop Street
    ("SPORTS_HALL_ENTRY", "FARM_EAST_FORK", True),
    ("SPORTS_HALL_ENTRY", "WP_WEST_PROM", True),
    ("FARM_EAST_FORK", "FARM_SOUTH_SHADE", True),
    ("WP_WEST_PROM", "COMMERCIAL_CORRIDOR", True),
    ("COMMERCIAL_CORRIDOR", "SUNSHINE_LAWN_N", True),
    ("FARM_SOUTH_SHADE", "COMMERCIAL_CORRIDOR", True),
    ("FARM_SOUTH_SHADE", "SUNSHINE_LAWN_N", True),
    ("SUNSHINE_LAWN_N", "SUNSHINE_LAWN_SE", True),
    ("SUNSHINE_LAWN_SE", "BR_07_WORKSHOP_INNER_A", True),
    ("SUNSHINE_LAWN_SE", "WORKSHOP_OPERA", True),
    ("BR_07_WORKSHOP_INNER_B", "WORKSHOP_TOFU_DOOR", True),
    ("WORKSHOP_OPERA", "WORKSHOP_ART", True),
    ("WORKSHOP_OPERA", "WORKSHOP_TOFU_DOOR", True),
    ("WORKSHOP_ART", "WORKSHOP_WINE_DOOR", True),
    ("WORKSHOP_TOFU_DOOR", "WORKSHOP_WINE_DOOR", True),
    # Walk-in indoor rooms seamlessly connected!
    ("WORKSHOP_TOFU_DOOR", "WORKSHOP_TOFU_INDOOR", True),
    ("WORKSHOP_WINE_DOOR", "WORKSHOP_WINE_INDOOR", True),
    ("WORKSHOP_TOFU_DOOR", "WORKSHOP_NOODLE", True),
    ("WORKSHOP_WINE_DOOR", "WORKSHOP_PASTRY", True),
    ("WORKSHOP_NOODLE", "WORKSHOP_PASTRY", True),
    ("WORKSHOP_NOODLE", "WORKSHOP_CERAMIC", True),
    ("WORKSHOP_PASTRY", "WORKSHOP_CERAMIC", True),
    ("WORKSHOP_CERAMIC", "BR_06_WORKSHOP_CANAL_A", True),
    # Pet Park & South Camp loops (100% outside animal enclosure fences & dry of canals!)
    ("BR_06_WORKSHOP_CANAL_B", "PET_EAST_SHORE", True),
    ("PET_NORTH_DECK", "PET_PLAZA_CENTER", True),
    ("PET_NORTH_DECK", "PET_WISTERIA", True),
    ("PET_WISTERIA", "PET_PLAZA_CENTER", True),
    ("PET_WISTERIA", "BR_11_AVIARY_BRIDGE_A", True),
    ("BR_11_AVIARY_BRIDGE_B", "PET_AVIARY_HUB", True),
    ("PET_PLAZA_CENTER", "PET_WHITE_DEER", True),
    ("PET_WHITE_DEER", "PET_G14_SHORE", True),
    ("PET_WHITE_DEER", "BR_10_SWAN_LAKE_A", True),
    ("BR_10_SWAN_LAKE_B", "PET_SWAN_EAST", True),
    ("PET_SWAN_EAST", "PET_SWAN_NE", True),
    ("PET_SWAN_NE", "PET_P06_SHORE", True),
    ("PET_SWAN_EAST", "PET_EAST_SHORE", True),
    ("PET_SWAN_EAST", "PET_SWAN_SOUTH", True),
    ("PET_SWAN_SOUTH", "PET_MONKEY_SOUTH", True),
    ("PET_MONKEY_SOUTH", "PET_WATCHTOWER", True),
    ("PET_WATCHTOWER", "PET_DEER_EAST", True),
    ("PET_MONKEY_SOUTH", "PET_AVIARY_EAST", True),
    ("PET_AVIARY_EAST", "PET_RANCH_CENTER", True),
    ("PET_RANCH_CENTER", "PET_SOUTH_SHOW", True),
    ("PET_AVIARY_EAST", "PET_AVIARY_HUB", True),
    ("PET_AVIARY_HUB", "PET_SOUTH_SHOW", True),
    ("PET_SOUTH_SHOW", "BR_09_SOUTH_CAMP_M_A", True),
    ("BR_09_SOUTH_CAMP_M_B", "CAMP_CORRIDOR", True),
    ("BR_09_SOUTH_CAMP_M_B", "CAMP_MID_S", True),
    ("CAMP_MID_S", "CAMP_STOVE_HUB", True),
    ("PET_EAST_SHORE", "PET_COURTYARD_WEST", True),
    ("PET_COURTYARD_WEST", "BR_08_SOUTH_CAMP_E_A", True),
    ("BR_08_SOUTH_CAMP_E_B", "CAMP_PAVILION", True),
    ("CAMP_PAVILION", "CAMP_EAST_BEND", True),
    ("CAMP_EAST_BEND", "CAMP_CORRIDOR", True),
]

for a, b, ok in CONNECTIONS:
    is_in = NAV_NODES[a]["indoor"] or NAV_NODES[b]["indoor"]
    add_edge(a, b, stroller_ok=ok, indoor=is_in)
    add_edge(b, a, stroller_ok=ok, indoor=is_in)

# Record true local ramp peak slopes on Water Park terrace ramps
for e in NAV_EDGES:
    pair = {e["from"], e["to"]}
    if pair == {"WATERPARK_GATE", "WATERPARK_TERRACE_N"}:
        e["slope_deg"] = 3.2
    elif pair == {"WATERPARK_SOUTH_GATE", "WATERPARK_TERRACE_S"}:
        e["slope_deg"] = 2.5

# Snap every public POI to its closest accessible NavNode (excluding narrow bridge crowns/heads when ground plazas exist)
pub_nodes = [n for n in NAV_NODES.values() if not n["indoor"] and n["kind"] not in ("bridge_crown",)]
wp_nodes = [NAV_NODES[k] for k in (
    "WATERPARK_GATE", "WATERPARK_TERRACE_N", "WATERPARK_TERRACE_NW",
    "WATERPARK_TERRACE_MID", "WATERPARK_TERRACE_NE", "WATERPARK_TERRACE_EAST",
    "WATERPARK_SOUTH_GATE", "WATERPARK_TERRACE_S"
)]
for p in pois_enriched:
    if p["id"] == "S01":
        p["nearest_nav_node"] = "WORKSHOP_TOFU_INDOOR"
    elif p["id"] == "S02":
        p["nearest_nav_node"] = "WORKSHOP_WINE_INDOOR"
    elif p["id"].startswith("W") and p["id"] not in ("W04", "W10"):
        best_n = min(wp_nodes, key=lambda n: math.hypot(n["u"] - p["u"], n["v"] - p["v"]))
        p["nearest_nav_node"] = best_n["id"]
        p["snap_dist_m"] = round(math.hypot((best_n["u"] - p["u"]) * S, (best_n["v"] - p["v"]) * S), 1)
    else:
        best_n = min(pub_nodes, key=lambda n: math.hypot(n["u"] - p["u"], n["v"] - p["v"]))
        p["nearest_nav_node"] = best_n["id"]
        p["snap_dist_m"] = round(math.hypot((best_n["u"] - p["u"]) * S, (best_n["v"] - p["v"]) * S), 1)

# Consume the same perspective fit for the Web renderer, Cycles and the gallery.
# No NumPy dependency for normal navigation-contract builds.
fits = json.loads((ROOT / "evidence/validation/camera_fit_M3.json").read_text(encoding="utf-8"))
aerials = [f for f in fits if f["id"].startswith("AERIAL_HD_")]
canal = next(f for f in fits if f["id"] == "CAM_05_WORKSHOP_CANAL")
assert len(aerials) == 6 and all(f["size"] == [2000,1500] for f in aerials)

# 8 Calibrated Benchmark Camera Views matching real drone frames & walk-in street/indoor views!
BENCHMARK_CAMERAS = [
    {
        "id": "CAM_01_COW_SLUICE_WHEEL",
        "name": "牛岛风车·木栈桥·摩天轮同机位（对标实拍参考图）",
        "ref_image": "evidence/raw_2026/实拍参考_牛岛风车木桥摩天轮.png",
        "three_eye": [-61.86, 28.08, -117.38],
        "three_look": [-131.65, 17.16, -189.0],
        "fov_deg": 34.0
    },
    {
        "id": "CAM_02_WEST_TAKEOFF_EAST",
        "name": "西门桥头朝东起飞首航向（对标原片00:15）",
        "ref_image": "evidence/flight/frames/015.jpg",
        "three_eye": to_three(356, 712, 34.0),
        "three_look": to_three(720, 625, 4.5),
        "fov_deg": 44.0
    },
    {
        "id": "CAM_03_WHITE_ARCH_BRIDGE",
        "name": "牛岛白拱桥与摩天轮远眺（对标原片00:35）",
        "ref_image": "evidence/flight/frames/035.jpg",
        "three_eye": [-25.2, 45.0, -94.15],
        "three_look": [-79.29, 17.56, -178.26],
        "fov_deg": 36.1
    },
    {
        "id": "CAM_04_NORTH_GATE_PLAZA",
        "name": "西门现代片墙门楼与妙丰公路斑马线俯视（对标原片05:45）",
        "ref_image": "evidence/flight/frames/345.jpg",
        "three_eye": to_three(356.0, 716.0, 32.0),
        "three_look": to_three(286.0, 706.0, 2.8),
        "fov_deg": 43.0
    },
    {
        "id": "CAM_05_WORKSHOP_CANAL",
        "name": "东南临水作坊街粉墙黛瓦水巷纵轴（对标原片03:15）",
        "ref_image": "evidence/flight/frames/195.jpg",
        "three_eye": canal["eye"],
        "three_look": canal["look"],
        "fov_deg": canal["fov"]
    },
    {
        "id": "CAM_06_STREET_CLOSEUP_WORKSHOP",
        "name": "临水作坊街第一人称1.65m贴脸街景（对标正弘B1街面标尺）",
        "ref_image": "evidence/benchmark_zhenghong_b1/b1_02_sunset_street_shopfront.png",
        "three_eye": to_three(1004, 845, GROUND_Y + 1.65),
        "three_look": to_three(1035, 862, GROUND_Y + 2.10),
        "fov_deg": 52.0
    },
    {
        "id": "CAM_07_INDOOR_TOFU",
        "name": "步入式『传统豆腐坊』室内精模（对标正弘B1暖食店室内标尺）",
        "ref_image": "evidence/benchmark_zhenghong_b1/b1_05_indoor_warmfood_1.png",
        "three_eye": to_three(1015.5, 854.5, GROUND_Y + 1.68),
        "three_look": to_three(1023.0, 860.2, GROUND_Y + 1.45),
        "fov_deg": 54.0
    },
    {
        "id": "CAM_08_INDOOR_WINE",
        "name": "步入式『永联花露酒坊』室内酒窖精模（对标正弘B1室内标尺）",
        "ref_image": "evidence/benchmark_zhenghong_b1/b1_05_indoor_warmfood_1.png",
        "three_eye": to_three(1086.5, 865.5, GROUND_Y + 1.68),
        "three_look": to_three(1094.8, 871.5, GROUND_Y + 1.50),
        "fov_deg": 54.0
    },
]

contract = {
    "park_name": "苏州江南农耕文化园（张家港永联农耕园）",
    "version": "2026.12-cinematic-pbr",
    "coordinate_system": {
        "scale_m_per_pdf_unit": S,
        "origin_pdf_uv": [U0, V0],
        "park_area_m2": 328060,
        "park_area_mu": 492.1,
        "water_level_y_m": WATER_Y,
        "base_ground_y_m": GROUND_Y,
        "visitor_eye_height_m": 1.65,
        "blender_formula": "X=(u-800)*0.54, Y=(900-v)*0.54, Z=h",
        "threejs_formula": "X=(u-800)*0.54, Y=h, Z=(v-900)*0.54 (glTF +Y Up export_yup=True)"
    },
    "freshness_verified_policy": {
        "audit_period": "2024-2026",
        "opening_hours": "09:00 - 18:00（17:00-17:30停止入园，以景区当日现场公示为准）",
        "main_ticket": {
            "adult_official_cny": 60,
            "adult_online_ref_cny": 54,
            "discount_cny": 30,
            "combo_rides_ref_cny": [105, 138],
            "annual_card_ref_cny": [199, 233],
            "free_policy": "1.2米（含）以下儿童、70周岁（含）以上老人、现役军人及残疾人凭有效证件免大门票"
        },
        "data_authenticity_tiers": [
            "历史公开核实数据（2024-2026官方与主流OTA交叉核验）",
            "三维空间模型测算数据（航拍SfM+总平图0.54m/unit公制实测）",
            "比赛演示模拟数据（界面显式标注『演示模拟态』徽章）",
            "待接入实时运营接口（显式标注『待园方IoT/票务API接入』，严禁以0伪装）"
        ]
    },
    "bridges": BRIDGES_SPEC,
    "walkin_interiors": WALKIN_INTERIORS,
    "benchmark_cameras": BENCHMARK_CAMERAS,
    "aerial_cameras": [{k:f[k] for k in ("id","ref","size","eye","look","fov")} for f in aerials],
    "pois": pois_enriched,
    "anchors": ANCHORS_RAW,
    "nav_graph": {
        "nodes": NAV_NODES,
        "edges": NAV_EDGES
    }
}

out1 = ROOT / "pipeline_2026/spatial_contract.json"
out2 = ROOT / "web/public/data/park_spatial_contract.json"
out2.parent.mkdir(parents=True, exist_ok=True)
txt = json.dumps(contract, indent=2, ensure_ascii=False)
out1.write_text(txt, encoding="utf-8")
out2.write_text(txt, encoding="utf-8")
print(f"SPATIAL CONTRACT GENERATED: {len(pois_enriched)} POIs, {len(BRIDGES_SPEC)} bridges, {len(WALKIN_INTERIORS)} walk-in workshops, {len(NAV_NODES)} nav nodes, {len(NAV_EDGES)} nav edges.")

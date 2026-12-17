"""Render uncropped comparison boards and an offline, zoomable inspection atlas."""
import json
import re
import sys
from html import escape
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
CONTRACT = json.loads((ROOT / "pipeline_2026/spatial_contract.json").read_text(encoding="utf-8"))
VALIDATION = ROOT / "evidence/validation"
NAMES = [
    "作坊院落、临水粉墙与戏楼广场",
    "游乐广场、摩天轮、北门与文体馆",
    "水上乐园、海浪池与滨河商业街",
    "萌宠岛北岸木码头、天鹅湖与百鸟园",
    "牛岛、白拱桥与西北天际线",
    "马术沙道、木瞭望塔与远景住宅群",
]
WEATHER = [
    ("day", "晴昼 · 牛岛"),
    ("sunset", "日落 · 牛岛"),
    ("rain", "雨天 · 作坊街"),
    ("night", "夜游 · 作坊街"),
    ("rain_indoor_window", "雨天 · 从豆腐坊向外看"),
    ("night_park_overview", "夜游 · 白拱桥"),
]


def fit_image(p, w, h, expected=None):
    with Image.open(p) as src:
        if expected and src.size != expected:
            raise ValueError(f"{p} has dimensions {src.size}, expected {expected}")
        if max(b-a for a,b in src.convert('RGB').getextrema()) < 16:
            raise ValueError(f'Blank frame: {p}')
        return ImageOps.pad(src.convert("RGB"), (w, h), Image.Resampling.LANCZOS, color="#0b1011")


def rel(p):
    return escape("../" + p.relative_to(ROOT).as_posix(), quote=True)


def board(path, sources, w, h):
    out = Image.new("RGB", (len(sources) * w, h + 44), "#121a1c")
    draw = ImageDraw.Draw(out)
    font = ImageFont.truetype("DejaVuSans.ttf", 14)
    colors = ("#ede1bd", "#8de2be") if len(sources) == 2 else ("#ede1bd", "#ecd099", "#8de2be")
    for i, (im, label, size) in enumerate(sources):
        out.paste(fit_image(im, w, h, size), (i * w, 44))
        draw.text((i * w + 16, 13), label, font=font, fill=colors[i])
    out.save(path)


def figure(path, title, marks=""):
    return f'''<figure><a href="{rel(path)}" target="_blank" rel="noopener">
<img src="{rel(path)}" alt="{escape(title)}" loading="lazy">{marks}</a>
<figcaption>{escape(title)}</figcaption></figure>'''


def markers(fit, key):
    w, h = fit["size"]
    marks = []
    for i, c in enumerate(fit["controls"], 1):
        x, y = c[key]
        marks.append(f'<g transform="translate({x},{y})"><title>{escape(c["name"])} · {c["error_px"]} px</title>'
                     f'<circle r="17"/><text y="7">{i}</text></g>')
    return f'<svg viewBox="0 0 {w} {h}" class="{key}" aria-hidden="true">{"".join(marks)}</svg>'


def main(tag="M3"):
    if not re.fullmatch(r"[a-zA-Z0-9_-]+", tag):
        raise ValueError("Invalid tag")
    rt_dir = ROOT / "renders/2026_realtime" / tag
    cy_dir = ROOT / "renders/2026_cycles"
    board_dir = VALIDATION / "comparison_boards" / tag
    board_dir.mkdir(parents=True, exist_ok=True)
    fit_file = VALIDATION / "camera_fit_M3.json"
    fits = {x["id"]: x for x in json.loads(fit_file.read_text())}
    aerial, cams, weather = [], [], []
    for i, cam in enumerate(CONTRACT["aerial_cameras"]):
        cid = cam["id"]
        fit = fits[cid]
        ref, rt = ROOT / fit["ref"], rt_dir / f"{cid}.png"
        board(board_dir / f"hd_match_{cid}.png", [
            (ref, f"PHOTO   /   2000 × 1500     {ref.name}", (2000, 1500)),
            (rt, f"WEBGL   /   1600 × 1200     {tag}   ·   {cid}", (1600, 1200))], 960, 720)
        controls = "　".join(f'{j}. {escape(c["name"])} {c["error_px"]:.1f} px' for j, c in enumerate(fit["controls"], 1))
        aerial.append(f'''<article><h3>0{i+1}　{NAMES[i]}</h3><div class="grid">
        {figure(ref,"实拍原片 · 2000 × 1500", markers(fit,"pixel"))}
        {figure(rt, f"实时渲染 · 1600 × 1200 · {tag}", markers(fit,"fit"))}</div>
        <details><summary>原图重投影误差中位数 {fit["median_px"]:.1f} px　均方根 {fit["rmse_px"]:.1f} px</summary>
        <p>{controls}</p></details></article>''')
    if len(aerial) != 6:
        raise ValueError("Missing aerial cameras")

    for cam in CONTRACT["benchmark_cameras"]:
        cid = cam["id"]
        ref, cy, rt = ROOT / cam["ref_image"], cy_dir / f"{cid}.png", rt_dir / f"{cid}.png"
        style = "benchmark_zhenghong_b1" in cam["ref_image"]
        board(board_dir / f"compare_{cid}.png", [
            (ref, "STYLE   /   Zhenghong B1   ·   different site" if style else f"PHOTO   /   {cid}", None),
            (cy, f"CYCLES   /   Blender 5.3   ·   {cid}", (1920, 1080)),
            (rt, f"WEBGL   /   1920 × 1080   ·   {tag}", (1920, 1080))], 640, 360)
        cams.append(f'''<article><h3>{cid[4:6]}　{escape(cam["name"].split("（")[0])}</h3><div class="grid three">
        {figure(ref, "正弘 B1 · 异地风格参考" if style else "园区实拍 · " + ref.stem)}
        {figure(cy,"Blender 5.3 · Cycles 光追")}{figure(rt,"Three.js · 实机画面")}</div></article>''')
    for key, title in WEATHER:
        photo = rt_dir / f"weather_{key}.png"
        with Image.open(photo) as im:
            if im.size != (1920, 1080):
                raise ValueError(photo)
        weather.append(figure(photo, title))
    atlas = f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>永联农耕园 · {tag} 航拍对照图册</title>
<style>
*{{box-sizing:border-box}}body{{margin:0 auto;padding:40px 3vw 96px;max-width:2048px;background:#0f1719;color:#ecf2ef;font:16px/1.65 system-ui,sans-serif}}
h1,h2,h3{{line-height:1.35}}h1{{font-size:clamp(26px,3vw,44px);margin:8px 0}}h2{{font-size:23px}}h3{{font-size:17px;margin:8px 0 14px}}
header,section{{border-bottom:1px solid #344346;padding:0 0 28px;margin-bottom:24px}}article{{margin:26px 0 34px}}
p,figcaption,details{{color:#aec1bd;font-size:14px}}details{{padding:6px 0}}summary,label{{cursor:pointer}}
header small,a{{color:#8fe1bf}}nav{{display:flex;flex-wrap:wrap;gap:22px}}nav a{{text-decoration:none}}
.grid{{display:grid;gap:14px;grid-template-columns:repeat(2,minmax(0,1fr))}}.three{{grid-template-columns:repeat(3,minmax(0,1fr))}}
figure{{margin:0;background:#182426;overflow:hidden;border-radius:6px}}figure a{{cursor:zoom-in;position:relative;display:block}}figcaption{{padding:9px 15px}}
figure img{{display:block;width:100%;aspect-ratio:16/9;object-fit:contain}}.aerial figure img{{aspect-ratio:4/3;}}
svg{{position:absolute;inset:0;width:100%;height:100%;display:none}}circle{{fill:#0d1618;stroke:#f5d899;stroke-width:4}}.fit circle{{stroke:#8fe1bf}}
text{{font:bold 21px system-ui;text-anchor:middle;fill:white}}#controls:checked ~ article svg{{display:block}}
@media(max-width:900px){{.grid,.three{{grid-template-columns:1fr}}}}
</style></head><body>
<header><small>苏州江南农耕文化园　 /　{tag}</small><h1>永联农耕园 · 航拍与三维对照图册</h1>
<p>点开任意画面查看原图。园区平面按 0.54 米每图上单位建模，高度与机位来自图纸及影像估计。投影误差描述选定地标在画面上的偏差，无法代替现场测绘。</p>
<nav><a href="#aerial">六区航拍</a><a href="#cam">八个标准视角</a><a href="#weather">天气光影</a><a href="{rel(fit_file)}">机位与控制点数据</a></nav></header>
<section class="aerial" id="aerial"><h2>六区航拍　 /　 ULTRA-HD 6 ZONES</h2>
<input type="checkbox" id="controls"><label for="controls"> 在实拍和模型上标出对应控制点</label>
{''.join(aerial)}</section>
<section id="cam"><h2>标准视角　 /　 16∶9</h2><p>01 至 05 对照园区影像。06 至 08 左栏为正弘 B1 街面和室内风格参考，仅用于观察材质和光照。</p>{''.join(cams)}</section>
<section id="weather"><h2>晴昼、落日、烟雨与夜景</h2><div class="grid three">{''.join(weather)}</div></section>
</body></html>"""
    html = ROOT / "docs/航拍对照图册.html" if tag == "M3" else board_dir / "index.html"
    if tag != "M3":
        atlas = atlas.replace('="../', '="../../../../')
    html.write_text(atlas, encoding="utf-8")
    print(f"{tag}: {len(aerial)} aerial boards, {len(cams)} benchmarks, {len(weather)} weather frames. {html}")


if __name__ == "__main__":
    main(*sys.argv[1:])

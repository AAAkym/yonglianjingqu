"""
Synthesize seamless 2K/4K PBR texture sets (Albedo, OpenGL Tangent Normal, Packed ORM [AO/Roughness/Metallic])
using Blender 5.3 headless (`bpy.data.images` + `numpy.fft` Gaussian multi-scale filtering).
"""
import bpy, json
from pathlib import Path
import numpy as np

ART_DIR = Path("/home/wang/.t3/userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/265ad23c-968f-4ef7-b7ef-5c386815b273")
OUT_DIR = Path("/mnt/work/AI/AI-Workspace/yonglianjingqu/assets/textures_pbr")
OUT_DIR.mkdir(parents=True, exist_ok=True)

def find_latest(pattern):
    matches = sorted(ART_DIR.glob(pattern), key=lambda p: p.stat().st_mtime)
    if not matches:
        raise FileNotFoundError(f"Missing texture matching {pattern}")
    return matches[-1]

def load_rgb_resized(path: Path, tw: int, th: int) -> np.ndarray:
    img = bpy.data.images.load(str(path), check_existing=False)
    img.scale(tw, th)
    px = np.empty(tw * th * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    bpy.data.images.remove(img)
    # Note: Blender image rows are bottom-to-top; keep consistent bottom-to-top for save_rgba
    rgba = px.reshape((th, tw, 4))
    return np.clip(rgba[:, :, :3], 0.0, 1.0)

def save_rgb_png_webp(rgb: np.ndarray, stem_path: Path, quality: int = 90):
    th, tw, _ = rgb.shape
    rgba = np.ones((th, tw, 4), dtype=np.float32)
    rgba[:, :, :3] = np.clip(rgb, 0.0, 1.0)
    img = bpy.data.images.new("out_tmp", width=tw, height=th, alpha=False)
    img.pixels.foreach_set(rgba.ravel())
    scene = bpy.context.scene
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.image_settings.file_format = 'PNG'
    img.save_render(str(stem_path.with_suffix(".png")), scene=scene)
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.quality = quality
    img.save_render(str(stem_path.with_suffix(".webp")), scene=scene)
    bpy.data.images.remove(img)

def save_raw_png_webp(rgb_f32: np.ndarray, stem_path: Path, quality: int = 90):
    """Save non-color linear data (Normal / ORM) without view-transform tone curve!"""
    th, tw, _ = rgb_f32.shape
    rgba = np.ones((th, tw, 4), dtype=np.float32)
    rgba[:, :, :3] = np.clip(rgb_f32, 0.0, 1.0)
    img = bpy.data.images.new("raw_tmp", width=tw, height=th, alpha=False, is_data=True)
    img.colorspace_settings.name = 'Non-Color'
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = str(stem_path.with_suffix(".png"))
    img.file_format = 'PNG'
    img.save()
    img.filepath_raw = str(stem_path.with_suffix(".webp"))
    img.file_format = 'WEBP'
    img.save()
    bpy.data.images.remove(img)

def save_srgb_direct(rgb_f32: np.ndarray, stem_path: Path):
    """Save sRGB buffer directly via img.save() without Filmic/AgX scene view transform."""
    th, tw, _ = rgb_f32.shape
    rgba = np.ones((th, tw, 4), dtype=np.float32)
    rgba[:, :, :3] = np.clip(rgb_f32, 0.0, 1.0)
    img = bpy.data.images.new("srgb_tmp", width=tw, height=th, alpha=False)
    img.colorspace_settings.name = 'sRGB'
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = str(stem_path.with_suffix(".png"))
    img.file_format = 'PNG'
    img.save()
    img.filepath_raw = str(stem_path.with_suffix(".webp"))
    img.file_format = 'WEBP'
    img.save()
    bpy.data.images.remove(img)

def fft_gaussian_blur(field_2d: np.ndarray, sigma_px: float) -> np.ndarray:
    h, w = field_2d.shape
    fy = np.fft.fftfreq(h)[:, None] * h
    fx = np.fft.fftfreq(w)[None, :] * w
    # Frequency domain Gaussian kernel: exp(-2 * pi^2 * sigma^2 * (u^2/W^2 + v^2/H^2))
    uy = np.fft.fftfreq(h)[:, None]
    ux = np.fft.fftfreq(w)[None, :]
    kernel_ft = np.exp(-2.0 * (np.pi ** 2) * (sigma_px ** 2) * (ux * ux + uy * uy))
    return np.real(np.fft.ifft2(np.fft.fft2(field_2d) * kernel_ft)).astype(np.float32)

def make_seamless_2d(arr: np.ndarray, blend_frac: float = 0.11) -> np.ndarray:
    h, w, _ = arr.shape
    shifted = np.roll(np.roll(arr, h // 2, axis=0), w // 2, axis=1)
    y = np.linspace(-1.0, 1.0, h, dtype=np.float32)[:, None]
    x = np.linspace(-1.0, 1.0, w, dtype=np.float32)[None, :]
    wx = np.clip((1.0 - np.abs(x)) / blend_frac, 0.0, 1.0)
    wy = np.clip((1.0 - np.abs(y)) / blend_frac, 0.0, 1.0)
    wx = 0.5 - 0.5 * np.cos(np.pi * wx)
    wy = 0.5 - 0.5 * np.cos(np.pi * wy)
    mask = (wx * wy)[:, :, None]
    return np.clip(arr * mask + shifted * (1.0 - mask), 0.0, 1.0)

def make_seamless_horiz(arr: np.ndarray, blend_frac: float = 0.08) -> np.ndarray:
    h, w, _ = arr.shape
    shifted = np.roll(arr, w // 2, axis=1)
    x = np.linspace(-1.0, 1.0, w, dtype=np.float32)[None, :]
    wx = np.clip((1.0 - np.abs(x)) / blend_frac, 0.0, 1.0)
    wx = (0.5 - 0.5 * np.cos(np.pi * wx))[:, :, None]
    return np.clip(arr * wx + shifted * (1.0 - wx), 0.0, 1.0)

def derive_pbr(rgb: np.ndarray, normal_strength=2.6, rough_base=0.72, rough_range=0.25, invert_height=False):
    lum = (0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]).astype(np.float32)
    if invert_height:
        lum = 1.0 - lum
    blur_med = fft_gaussian_blur(lum, 2.5)
    blur_wide = fft_gaussian_blur(lum, 14.0)
    height = 0.55 * lum + 0.30 * blur_med + 0.15 * blur_wide

    # Remember Blender image row 0 is bottom, row H-1 is top (+Y is up!)
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * (0.5 * normal_strength * 6.5)
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * (0.5 * normal_strength * 6.5)
    nx = -dx
    ny = -dy
    nz = np.ones_like(height)
    inv_len = 1.0 / (np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8)
    normal = np.dstack((nx * inv_len * 0.5 + 0.5, ny * inv_len * 0.5 + 0.5, nz * inv_len * 0.5 + 0.5))

    ao = np.clip(0.55 + (lum - blur_wide) * 2.2, 0.22, 1.0)
    rough = np.clip(rough_base + (0.5 - lum) * rough_range, 0.08, 0.98)
    return normal, rough, ao

SPECS = [
    ("white_plaster", "jiangnan_lime_plaster_albedo_*.jpg", 2048, 2048, "2d", 2.1, 0.85, 0.16, False),
    ("brick_relief", "suzhou_brick_relief_albedo_*.jpg", 2048, 2048, "2d", 4.2, 0.72, 0.24, False),
    ("granite_relief", "jiangnan_granite_relief_albedo_*.jpg", 2048, 2048, "2d", 3.9, 0.68, 0.24, False),
    ("bamboo_weave", "bamboo_weave_albedo_*.jpg", 2048, 2048, "2d", 3.4, 0.64, 0.22, False),
    ("bluestone_paving", "bluestone_paving_albedo_*.jpg", 2048, 2048, "2d", 3.4, 0.65, 0.28, False),
    ("xiaogingwa_tiles", "xiaogingwa_tiles_albedo_*.jpg", 2048, 2048, "2d", 4.0, 0.56, 0.24, False),
    ("aged_timber", "aged_timber_albedo_*.jpg", 2048, 2048, "2d", 2.9, 0.72, 0.22, False),
    ("plaza_granite", "plaza_granite_albedo_*.jpg", 2048, 2048, "2d", 3.1, 0.66, 0.26, False),
    ("cyan_brick", "cyan_brick_albedo_*.jpg", 2048, 2048, "2d", 3.2, 0.75, 0.22, False),
    ("indoor_kiln_brick", "indoor_kiln_brick_albedo_*.jpg", 2048, 2048, "2d", 2.5, 0.52, 0.26, False),
    ("riparian_stone", "riparian_stone_albedo_*.jpg", 2048, 2048, "2d", 3.8, 0.74, 0.26, False),
    ("wood_lattice", "jiangnan_lattice_window_albedo_*.jpg", 2048, 2048, "none", 2.8, 0.60, 0.24, True),
    ("workshop_signboards", "workshop_signboards_atlas_*.jpg", 2048, 2048, "none", 2.6, 0.44, 0.30, False),
]

manifest = {}
for name, pat, tw, th, wrap_mode, n_str, r_base, r_rng, inv_h in SPECS:
    src = find_latest(pat)
    rgb = load_rgb_resized(src, tw, th)
    if wrap_mode == "2d":
        rgb = make_seamless_2d(rgb, 0.11)
    normal, rough, ao = derive_pbr(rgb, n_str, r_base, r_rng, inv_h)
    metal = np.zeros_like(rough)
    if name == "workshop_signboards":
        gold_mask = np.clip((rgb[:, :, 0] * 0.6 + rgb[:, :, 1] * 0.4 - rgb[:, :, 2] * 0.8 - 0.18) / 0.26, 0.0, 1.0)
        metal = gold_mask * 0.92
        rough = np.clip(rough * (1.0 - 0.58 * gold_mask), 0.10, 0.95)
    orm = np.dstack((ao, rough, metal))
    save_srgb_direct(rgb, OUT_DIR / f"{name}_albedo")
    save_raw_png_webp(normal, OUT_DIR / f"{name}_normal")
    save_raw_png_webp(orm, OUT_DIR / f"{name}_orm")
    manifest[name] = {
        "source": src.name,
        "resolution": [tw, th],
        "albedo": f"{name}_albedo.webp",
        "normal": f"{name}_normal.webp",
        "orm": f"{name}_orm.webp",
    }
    print(f"[PBR] Built 2K set: {name}")

# Sky 4K Equirectangular 2:1
sky_src = find_latest("jiangnan_sky_equirect_*.jpg")
sky_rgb = make_seamless_horiz(load_rgb_resized(sky_src, 4096, 2048), 0.08)
save_srgb_direct(sky_rgb, OUT_DIR / "jiangnan_sky_4k")
manifest["jiangnan_sky_4k"] = {"source": sky_src.name, "resolution": [4096, 2048], "file": "jiangnan_sky_4k.webp"}

# Procedural seamless Water Ripple Normal (1024x1024) & Jiangnan Meadow Lawn (1024x1024)
N = 1024
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N * (2.0 * np.pi)
waves = (
    0.35 * np.sin(3*xx + 2*yy) + 0.25 * np.cos(7*xx - 5*yy) +
    0.18 * np.sin(13*xx + 11*yy) + 0.12 * np.cos(23*xx - 19*yy) +
    0.08 * np.sin(41*xx + 37*yy)
) * 0.25 + 0.5
wn, _, _ = derive_pbr(np.dstack((waves, waves, waves)), 2.4, 0.1, 0.05)
save_raw_png_webp(wn, OUT_DIR / "water_ripple_normal")

rng = np.random.default_rng(42)
nf = rng.normal(0.5, 0.18, (N, N)).astype(np.float32)
g_val = np.clip(0.5 + (fft_gaussian_blur(nf, 1.4) - 0.5)*1.5 + (fft_gaussian_blur(nf, 9.0) - 0.5)*2.4 + (fft_gaussian_blur(nf, 36.0) - 0.5)*3.2, 0.0, 1.0)
grass_rgb = make_seamless_2d(np.dstack(((52 + g_val*48)/255.0, (84 + g_val*62)/255.0, (38 + g_val*28)/255.0)).astype(np.float32), 0.12)
gn, gr, gao = derive_pbr(grass_rgb, 2.2, 0.86, 0.14)
save_srgb_direct(grass_rgb, OUT_DIR / "jiangnan_lawn_albedo")
save_raw_png_webp(gn, OUT_DIR / "jiangnan_lawn_normal")
save_raw_png_webp(np.dstack((gao, gr, np.zeros_like(gr))), OUT_DIR / "jiangnan_lawn_orm")
manifest["jiangnan_lawn"] = {"resolution": [1024, 1024], "albedo": "jiangnan_lawn_albedo.webp", "normal": "jiangnan_lawn_normal.webp", "orm": "jiangnan_lawn_orm.webp"}

(OUT_DIR / "pbr_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False))
print("ALL 12 PBR TEXTURE SETS BUILT SUCCESSFULLY!")

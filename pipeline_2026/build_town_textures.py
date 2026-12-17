"""
Process photographic Nano Banana 2K architectural, farmland, and botanical foliage source images
into seamless museum-grade PBR sets (Albedo/RGBA-Alpha, OpenGL Normal, Packed ORM) + radial plaza
& asphalt sets inside assets/textures_pbr/ (.webp + .png).
"""
import math
from pathlib import Path
import bpy
import numpy as np

ROOT = Path("/mnt/work/AI/AI-Workspace/yonglianjingqu")
ART_DIR = Path("/home/wang/.t3/userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/ed6244f5-290f-4347-866a-6167c17589d8")
OUT_DIR = ROOT / "assets/textures_pbr"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def fft_blur(arr: np.ndarray, sigma: float) -> np.ndarray:
    h, w = arr.shape
    uy = np.fft.fftfreq(h)[:, None]
    ux = np.fft.fftfreq(w)[None, :]
    k = np.exp(-2.0 * (np.pi ** 2) * (sigma ** 2) * (ux * ux + uy * uy))
    return np.real(np.fft.ifft2(np.fft.fft2(arr) * k)).astype(np.float32)


def height_to_normal(height: np.ndarray, strength: float = 3.0) -> np.ndarray:
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * (0.5 * strength)
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * (0.5 * strength)
    nx, ny, nz = -dx, -dy, np.ones_like(height)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    return np.dstack((nx * inv * 0.5 + 0.5, ny * inv * 0.5 + 0.5, nz * inv * 0.5 + 0.5)).astype(np.float32)


def load_img_rgb(path: Path, tw: int = None, th: int = None, crop_y=(0.0, 1.0)) -> np.ndarray:
    """Load image into float32 (H, W, 3) bottom-to-top, optional vertical crop & resize."""
    img = bpy.data.images.load(str(path), check_existing=False)
    iw, ih = img.size
    px = np.empty(iw * ih * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    bpy.data.images.remove(img)
    rgb = np.clip(px.reshape((ih, iw, 4))[:, :, :3], 0.0, 1.0)
    y0 = int(round(ih * crop_y[0]))
    y1 = int(round(ih * crop_y[1]))
    rgb = rgb[y0:y1, :, :]
    if tw is not None and th is not None and (rgb.shape[1] != tw or rgb.shape[0] != th):
        ch, cw, _ = rgb.shape
        tmp = bpy.data.images.new("resize_tmp", width=cw, height=ch, alpha=False)
        rgba = np.ones((ch, cw, 4), dtype=np.float32)
        rgba[:, :, :3] = rgb
        tmp.pixels.foreach_set(rgba.ravel())
        tmp.scale(tw, th)
        out = np.empty(tw * th * 4, dtype=np.float32)
        tmp.pixels.foreach_get(out)
        bpy.data.images.remove(tmp)
        rgb = np.clip(out.reshape((th, tw, 4))[:, :, :3], 0.0, 1.0)
    return rgb


def make_seamless_2d(arr: np.ndarray, blend: float = 0.14) -> np.ndarray:
    h, w, _ = arr.shape
    shifted = np.roll(np.roll(arr, h // 2, axis=0), w // 2, axis=1)
    y = np.linspace(-1.0, 1.0, h, dtype=np.float32)[:, None]
    x = np.linspace(-1.0, 1.0, w, dtype=np.float32)[None, :]
    wx = np.clip((1.0 - np.abs(x)) / blend, 0.0, 1.0)
    wy = np.clip((1.0 - np.abs(y)) / blend, 0.0, 1.0)
    wx = 0.5 - 0.5 * np.cos(np.pi * wx)
    wy = 0.5 - 0.5 * np.cos(np.pi * wy)
    m = (wx * wy)[:, :, None]
    return np.clip(arr * m + shifted * (1.0 - m), 0.0, 1.0)


def make_seamless_x(arr: np.ndarray, blend: float = 0.06) -> np.ndarray:
    h, w, _ = arr.shape
    shifted = np.roll(arr, w // 2, axis=1)
    x = np.linspace(-1.0, 1.0, w, dtype=np.float32)[None, :]
    wx = np.clip((1.0 - np.abs(x)) / blend, 0.0, 1.0)
    wx = (0.5 - 0.5 * np.cos(np.pi * wx))[:, :, None]
    return np.clip(arr * wx + shifted * (1.0 - wx), 0.0, 1.0)


def save_image(arr: np.ndarray, stem: Path, is_data: bool = False):
    th, tw, ch = arr.shape
    has_alpha = (ch == 4)
    rgba = np.ones((th, tw, 4), dtype=np.float32)
    rgba[:, :, :ch] = np.clip(arr, 0.0, 1.0)
    img = bpy.data.images.new(stem.name, width=tw, height=th, alpha=has_alpha, is_data=is_data)
    img.colorspace_settings.name = 'Non-Color' if is_data else 'sRGB'
    img.pixels.foreach_set(rgba.ravel())
    for ext, fmt in ((".webp", "WEBP"), (".png", "PNG")):
        img.filepath_raw = str(stem.with_suffix(ext))
        img.file_format = fmt
        img.save()
    bpy.data.images.remove(img)
    print(f"[Tex Saved] {stem.name}.webp ({tw}x{th}, ch={ch}, data={is_data})")


def derive_arch_pbr(rgb: np.ndarray, normal_str=3.2, glass_thresh=0.34):
    """Derive crisp physical Normal + ORM where dark glazed panes get reflective low roughness."""
    lum = (0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]).astype(np.float32)
    b_med = fft_blur(lum, 2.2)
    b_wide = fft_blur(lum, 12.0)
    height = 0.58 * lum + 0.27 * b_med + 0.15 * b_wide
    normal = height_to_normal(height, strength=normal_str * 5.0)
    ao = np.clip(0.62 + (lum - b_wide) * 2.0, 0.30, 1.0)

    # Identify reflective glazing vs matte lime plaster/concrete
    chroma = np.max(rgb, axis=2) - np.min(rgb, axis=2)
    glass_mask = np.clip((glass_thresh - lum) / 0.16, 0.0, 1.0) * np.clip(1.0 - chroma * 2.5, 0.2, 1.0)
    rough = np.clip(0.84 - 0.68 * glass_mask + (0.5 - lum) * 0.10, 0.12, 0.94)
    metal = np.clip(0.24 * glass_mask, 0.0, 0.28)
    orm = np.dstack((ao, rough, metal))
    return normal, orm


def build_photoreal_farmland():
    src = sorted(ART_DIR.glob("raw_sunan_farmland_photo_*.jpg"))[-1]
    rgb = load_img_rgb(src, 2048, 2048)
    rgb = make_seamless_2d(rgb, 0.14)
    lum = (0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]).astype(np.float32)
    b_wide = fft_blur(lum, 10.0)
    normal = height_to_normal(0.6 * lum + 0.4 * fft_blur(lum, 2.5), strength=6.5)
    # Detect narrow bluish/grey-brown irrigation creeks for subtle glossy reflection
    water_mask = np.clip((0.36 - lum) / 0.14, 0.0, 1.0) * np.clip((rgb[:, :, 2] - rgb[:, :, 1] + 0.08) / 0.14, 0.0, 1.0)
    rough = np.clip(0.86 - 0.64 * water_mask, 0.18, 0.95)
    ao = np.clip(0.76 + (lum - b_wide) * 1.4, 0.42, 1.0)
    orm = np.dstack((ao, rough, np.zeros_like(rough)))
    save_image(rgb, OUT_DIR / "sunan_farmland_albedo", is_data=False)
    save_image(normal, OUT_DIR / "sunan_farmland_normal", is_data=True)
    save_image(orm, OUT_DIR / "sunan_farmland_orm", is_data=True)


def build_photoreal_facades():
    # 1. 5F Jiangnan Villa Facade (crop below roof tile eave band y in [0.0, 0.87] so real 3D pitched tile roof crowns it!)
    src_v = sorted(ART_DIR.glob("raw_villa5f_facade_photo_*.jpg"))[-1]
    rgb_v = load_img_rgb(src_v, 2048, 2048, crop_y=(0.0, 0.87))
    n_v, orm_v = derive_arch_pbr(rgb_v, normal_str=3.0, glass_thresh=0.32)
    save_image(rgb_v, OUT_DIR / "town_villa5f_albedo", is_data=False)
    save_image(n_v, OUT_DIR / "town_villa5f_normal", is_data=True)
    save_image(orm_v, OUT_DIR / "town_villa5f_orm", is_data=True)

    # 2. Modern High-Rise & 11F Slab Facade (full frame edge-to-edge)
    src_h = sorted(ART_DIR.glob("raw_highrise_facade_photo_*.jpg"))[-1]
    rgb_h = load_img_rgb(src_h, 2048, 2048)
    n_h, orm_h = derive_arch_pbr(rgb_h, normal_str=2.8, glass_thresh=0.35)
    save_image(rgb_h, OUT_DIR / "town_highrise_albedo", is_data=False)
    save_image(n_h, OUT_DIR / "town_highrise_normal", is_data=True)
    save_image(orm_h, OUT_DIR / "town_highrise_orm", is_data=True)

    # 3. 2F Commercial Street Shophouse Facade (crop below top tile band y in [0.0, 0.88] so real 3D roof + horse-head walls crown it!)
    src_s = sorted(ART_DIR.glob("raw_shophouse_facade_photo_*.jpg"))[-1]
    rgb_s = load_img_rgb(src_s, 2048, 2048, crop_y=(0.0, 0.88))
    n_s, orm_s = derive_arch_pbr(rgb_s, normal_str=3.4, glass_thresh=0.28)
    save_image(rgb_s, OUT_DIR / "town_shophouse_albedo", is_data=False)
    save_image(n_s, OUT_DIR / "town_shophouse_normal", is_data=True)
    save_image(orm_s, OUT_DIR / "town_shophouse_orm", is_data=True)


def build_botanical_alpha_card(src_pattern: str, out_stem: str, tint=(1.0, 1.0, 1.0), size=1024):
    """
    Convert black-background studio botanical foliage photo into crisp RGBA alpha-cutout texture
    with edge-color dilation (zero dark mipmap fringe!) + leaf-vein Normal map.
    """
    src = sorted(ART_DIR.glob(src_pattern))[-1]
    rgb = load_img_rgb(src, size, size)
    # Apply optional seasonal tint (e.g. bright spring willow green)
    rgb = np.clip(rgb * np.array(tint, dtype=np.float32)[None, None, :], 0.0, 1.0)

    # Clean matte extraction from pure black background
    mx = np.max(rgb, axis=2)
    alpha = np.clip((mx - 0.045) / 0.09, 0.0, 1.0)
    # Crisp edge smoothing
    alpha = np.clip(alpha * alpha * (3.0 - 2.0 * alpha), 0.0, 1.0)

    # Edge-bleed color dilation so transparent pixels inherit nearest leaf color (prevents dark halos in mipmaps!)
    fg = alpha > 0.35
    dilated = rgb.copy()
    mask = fg.copy()
    for _ in range(18):
        if mask.all():
            break
        acc = np.zeros_like(dilated)
        cnt = np.zeros((size, size), dtype=np.float32)
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            m_s = np.roll(np.roll(mask, dy, axis=0), dx, axis=1)
            c_s = np.roll(np.roll(dilated, dy, axis=0), dx, axis=1)
            acc += c_s * m_s[:, :, None]
            cnt += m_s.astype(np.float32)
        fill = (~mask) & (cnt > 0)
        dilated[fill] = acc[fill] / cnt[fill, None]
        mask = mask | fill

    # Slightly brighten leaf albedo for lush sunlit canopy look under ACES Filmic
    dilated = np.clip(dilated * 1.16, 0.0, 1.0)
    rgba = np.dstack((dilated, alpha)).astype(np.float32)

    lum = (0.299 * dilated[:, :, 0] + 0.587 * dilated[:, :, 1] + 0.114 * dilated[:, :, 2]).astype(np.float32)
    normal = height_to_normal(fft_blur(lum, 1.2), strength=5.5)

    save_image(rgba, OUT_DIR / f"{out_stem}_albedo", is_data=False)
    save_image(normal, OUT_DIR / f"{out_stem}_normal", is_data=True)


def main():
    build_photoreal_farmland()
    build_photoreal_facades()
    build_botanical_alpha_card("raw_foliage_camphor_*.jpg", "foliage_camphor", tint=(1.02, 1.06, 0.96), size=1024)
    build_botanical_alpha_card("raw_foliage_camphor_*.jpg", "foliage_willow", tint=(1.14, 1.18, 0.84), size=1024)
    build_botanical_alpha_card("raw_foliage_redwood_*.jpg", "foliage_redwood", tint=(1.06, 0.96, 0.90), size=1024)
    print("ALL MUSEUM-GRADE PHOTOREALISTIC TOWN PBR & ALPHA FOLIAGE TEXTURES READY.")


if __name__ == "__main__":
    main()

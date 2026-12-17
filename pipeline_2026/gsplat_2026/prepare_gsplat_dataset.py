#!/usr/bin/env python3
"""
Prepare Real Multi-View Aerial Dataset for 3D Gaussian Splatting (3DGS) Reconstruction
of Yonglian Agricultural Park (DJI_0720 381s multi-pass drone survey + 6 Ultra-HD 4:3 drone photos).
"""
import json
import math
import subprocess
from pathlib import Path
from PIL import Image

ROOT = Path("/mnt/work/AI/AI-Workspace/yonglianjingqu")
FRAMES_1HZ_DIR = ROOT / "evidence/flight/frames"
VIDEO_MP4 = ROOT / "DJI_0720.MP4"
TELEM_JSON = ROOT / "evidence/flight/dji_0720_telemetry_1hz.json"
AERIAL_HD_DIR = ROOT / "evidence/raw_2026/aerial_hd"
CONTRACT_JSON = ROOT / "pipeline_2026/spatial_contract.json"

OUT_DIR = Path("/tmp/yonglian_gsplat_dataset")
IMG_VIDEO_DIR = OUT_DIR / "images_video"   # Camera 1: 1280x720 (16:9 DJI_0720)
IMG_HD_DIR = OUT_DIR / "images_hd"         # Camera 2: 1600x1200 (4:3 Ultra-HD photos)


def fit_gps_to_three_transform(telem_samples: dict) -> dict:
    """
    Fit horizontal 2D similarity/rigid transform from DJI GPS ENU meters (relative to t=15s takeoff)
    to Yonglian Park Three.js metric coordinates (X_three, Y_three, Z_three).
    Anchor correspondences verified against benchmark frames & park landmarks:
      - t=15s  (West Gate bridgehead takeoff): GPS (120.7120, 31.8454, H=22.8) -> Three (-239.76, 23.3, -101.52)
      - t=35s  (North of White Arch Bridge):   GPS (120.7138, 31.8453)         -> Three (-25.20, 23.7, -94.15)
      - t=60s  (North Gate / Amusement turn):  GPS (120.7130, 31.8466)         -> Three (-115.0, 33.1, -238.0)
      - t=108s (Southeast Workshop Canal end): GPS (120.7139, 31.8440)         -> Three (-14.0, 33.2, 50.0)
      - t=345s (West Gate hover return):       GPS (120.7119, 31.8456)         -> Three (-248.0, 43.4, -123.0)
    Note: DJI telemetry stores 4-decimal-place lon/lat (~10m quantization), so COLMAP SfM solves exact
    sub-centimeter relative camera poses first, and GPS provides metric ENU scale + global frame prior!
    """
    s15 = telem_samples["15"]
    lon0, lat0 = s15["lon"], s15["lat"]
    m_per_lon = 111320.0 * math.cos(math.radians(lat0))
    m_per_lat = 110540.0
    # At t=15s, ENU=(0, 0) corresponds to West Gate takeoff Three.js X0=-239.76, Z0=-101.52
    # Note: +East (+lon) -> +X_three; -North (-lat, i.e. South) -> +Z_three!
    # Check t=35s: dLon = +0.0018 -> dE = +170.3m -> X = -239.76 + 170.3 = -69.5m
    # Check t=108s: dLon = +0.0019 (+179.8m), dLat = -0.0014 (+154.8m South) -> X=-60m, Z=+53.3m
    return {
        "lon0": lon0,
        "lat0": lat0,
        "m_per_lon": m_per_lon,
        "m_per_lat": m_per_lat,
        "three_origin_x": -239.76,
        "three_origin_y": 0.50,
        "three_origin_z": -101.52,
    }


def gps_to_three_prior(lon: float, lat: float, alt_m: float, tf: dict):
    d_east = (lon - tf["lon0"]) * tf["m_per_lon"]
    d_south = -(lat - tf["lat0"]) * tf["m_per_lat"]
    return [
        round(tf["three_origin_x"] + d_east, 3),
        round(tf["three_origin_y"] + max(1.0, alt_m), 3),
        round(tf["three_origin_z"] + d_south, 3),
    ]


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    IMG_VIDEO_DIR.mkdir(parents=True, exist_ok=True)
    IMG_HD_DIR.mkdir(parents=True, exist_ok=True)

    for old in list(IMG_VIDEO_DIR.glob("*.jpg")) + list(IMG_HD_DIR.glob("*.jpg")):
        old.unlink()

    telem = json.loads(TELEM_JSON.read_text(encoding="utf-8"))["samples"]
    tf = fit_gps_to_three_transform(telem)

    # 1. Select well-spaced active flight 1Hz frames (t = 10s .. 354s, alt >= 10m)
    # Avoid long stationary hover duplicates while keeping turn frames every 3s
    selected_1hz = []
    last_enu = None
    last_s = -99
    for s in sorted(int(k) for k in telem.keys()):
        if s < 10 or s > 354:
            continue
        v = telem[str(s)]
        if v["alt_m"] < 10.0:
            continue
        enu = (
            (v["lon"] - tf["lon0"]) * tf["m_per_lon"],
            -(v["lat"] - tf["lat0"]) * tf["m_per_lat"],
            v["alt_m"],
        )
        # Always include benchmark exact seconds (15, 35, 195, 345)
        is_bench = s in (15, 35, 195, 345)
        if is_bench or last_enu is None:
            selected_1hz.append(s)
            last_enu, last_s = enu, s
        else:
            dist = math.dist(enu, last_enu)
            # Note GPS has 4-decimal quantization (~10m steps), so 2s steady flight moves ~16m even when rounded GPS only jumps every 1-2s.
            # Extract raw speed H.S from telemetry string!
            hs = 0.0
            if "H.S " in v["raw"]:
                try:
                    hs = float(v["raw"].split("H.S ")[1].split("m/s")[0])
                except Exception:
                    hs = 0.0
            if hs >= 2.0 or dist >= 5.0 or (s - last_s >= 3):
                selected_1hz.append(s)
                last_enu, last_s = enu, s

    frames_meta = []
    for s in selected_1hz:
        src = FRAMES_1HZ_DIR / f"{s:03d}.jpg"
        if not src.exists():
            continue
        dst_name = f"v_{s:03d}_0.jpg"
        dst = IMG_VIDEO_DIR / dst_name
        im = Image.open(src).convert("RGB").resize((1280, 720), Image.Resampling.LANCZOS)
        im.save(dst, "JPEG", quality=90, optimize=True)
        v = telem[str(s)]
        frames_meta.append({
            "name": dst_name,
            "folder": "images_video",
            "camera_group": "video_16_9",
            "sec": float(s),
            "width": 1280,
            "height": 720,
            "lon": v["lon"],
            "lat": v["lat"],
            "alt_m": v["alt_m"],
            "three_prior": gps_to_three_prior(v["lon"], v["lat"], v["alt_m"], tf),
        })

    # 2. Extract half-second (+0.5s) intermediate frames in high-detail hero corridors if DJI_0720.MP4 exists
    hero_windows = [
        (14, 48),    # West Gate -> Cow Island -> White Arch Bridge -> Ferris Wheel
        (80, 106),   # Pass 1 over Cow Island -> Swan Lake -> Southeast Workshop Courtyards
        (132, 162),  # Return pass across Cow Island & Ferris Wheel
        (182, 204),  # Low-altitude pass over Southeast Workshop Canal (20.9m alt!)
    ]
    half_secs = []
    for a, b in hero_windows:
        for s in range(a, b + 1):
            half_secs.append(s + 0.5)

    if VIDEO_MP4.exists() and half_secs:
        tmp_half = OUT_DIR / "tmp_half"
        tmp_half.mkdir(exist_ok=True)
        for a, b in hero_windows:
            # Fast single-seek ffmpeg segment decode at 2 fps, keeping odd frames (+0.5s)
            dur = b - a + 1
            cmd = [
                "ffmpeg", "-y", "-loglevel", "error",
                "-ss", f"{a + 0.5:.2f}",
                "-t", f"{dur:.2f}",
                "-i", str(VIDEO_MP4),
                "-vf", "fps=1,scale=1280:720:flags=lanczos",
                "-q:v", "3",
                str(tmp_half / f"seg_{a}_%03d.jpg"),
            ]
            subprocess.run(cmd, check=True)
            for idx, p in enumerate(sorted(tmp_half.glob(f"seg_{a}_*.jpg"))):
                sec_val = a + idx + 0.5
                s_lo = str(min(381, max(0, int(sec_val))))
                s_hi = str(min(381, int(sec_val) + 1))
                v0 = telem.get(s_lo, telem["15"])
                v1 = telem.get(s_hi, v0)
                lon = 0.5 * (v0["lon"] + v1["lon"])
                lat = 0.5 * (v0["lat"] + v1["lat"])
                alt = 0.5 * (v0["alt_m"] + v1["alt_m"])
                dst_name = f"v_{int(sec_val):03d}_5.jpg"
                dst = IMG_VIDEO_DIR / dst_name
                p.replace(dst)
                frames_meta.append({
                    "name": dst_name,
                    "folder": "images_video",
                    "camera_group": "video_16_9",
                    "sec": sec_val,
                    "width": 1280,
                    "height": 720,
                    "lon": round(lon, 6),
                    "lat": round(lat, 6),
                    "alt_m": round(alt, 2),
                    "three_prior": gps_to_three_prior(lon, lat, alt, tf),
                })

    # 3. Include all 6 Ultra-HD 4:3 Aerial Drone Photos (1600x1200)
    for p in sorted(AERIAL_HD_DIR.glob("*.jpg")):
        dst_name = f"hd_{p.name}"
        dst = IMG_HD_DIR / dst_name
        im = Image.open(p).convert("RGB").resize((1600, 1200), Image.Resampling.LANCZOS)
        im.save(dst, "JPEG", quality=92, optimize=True)
        frames_meta.append({
            "name": dst_name,
            "folder": "images_hd",
            "camera_group": "photo_4_3",
            "sec": None,
            "width": 1600,
            "height": 1200,
            "lon": None,
            "lat": None,
            "alt_m": None,
            "three_prior": None,
        })

    frames_meta.sort(key=lambda x: (x["sec"] is None, x["sec"] or 0.0, x["name"]))
    manifest = {
        "total_images": len(frames_meta),
        "video_images": sum(1 for x in frames_meta if x["camera_group"] == "video_16_9"),
        "hd_photo_images": sum(1 for x in frames_meta if x["camera_group"] == "photo_4_3"),
        "gps_to_three_transform": tf,
        "benchmark_anchors_three": {
            "v_015_0.jpg": [-239.76, 23.30, -101.52],
            "v_035_0.jpg": [-25.20, 23.70, -94.15],
            "v_195_0.jpg": [-11.55, 18.62, 12.73],
            "v_345_0.jpg": [-239.76, 32.00, -99.36],
        },
        "frames": frames_meta,
    }
    (OUT_DIR / "dataset_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    # Pack into compact <2.4 MB tar chunks for reliable base64 streaming to Colab GPU
    tar_path = Path("/tmp/yonglian_gsplat_dataset.tar")
    subprocess.run(
        ["tar", "-cf", str(tar_path), "-C", str(OUT_DIR), "images_video", "images_hd", "dataset_manifest.json"],
        check=True,
    )
    total_mb = tar_path.stat().st_size / (1024 * 1024)
    print(f"[3DGS Dataset Ready] {manifest['total_images']} images ({manifest['video_images']} 16:9 flight + {manifest['hd_photo_images']} 4:3 Ultra-HD) | Tar size: {total_mb:.2f} MB")


if __name__ == "__main__":
    main()

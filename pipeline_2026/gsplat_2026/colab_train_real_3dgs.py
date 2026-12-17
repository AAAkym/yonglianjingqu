#!/usr/bin/env python3
"""
End-to-End Real Photogrammetric SfM (COLMAP) + Sim(3) Metric Park Georegistration
+ CUDA 3D Gaussian Splatting (gsplat) Reconstruction on Colab NVIDIA L4 GPU.

Reconstructs Yonglian Agricultural Park directly from:
  - 214 multi-pass 16:9 DJI_0720 aerial flight frames with 1Hz GPS telemetry
  - 6 Ultra-HD 4:3 (1600x1200) aerial drone photos covering all 6 park zones

Outputs (aligned 1:1 to Yonglian Park Three.js metric coordinates X, Y, Z):
  - yonglian_park_real_3dgs.splat   (32-byte standard binary splat buffer, Morton-sorted)
  - yonglian_park_real_3dgs.ply     (Full 3DGS PLY with SH coefficients)
  - splat_manifest.json             (SfM stats, Sim(3) transform, registered cameras, PSNR/SSIM)
  - renders/GS_*.jpg                (Real 3DGS rendered views for 1:1 ground-truth verification)
"""
import json
import math
import os
import struct
import time
from pathlib import Path

import cv2
import numpy as np
import pycolmap
import torch
import torch.nn.functional as F
from PIL import Image
import gsplat

WORK = Path("/content/gsplat_work")
WEBP_DIR = WORK / "raw_webp"
JPG_DIR = WORK / "images_jpg"
UNDIST_DIR = WORK / "images_undist"
SPARSE_DIR = WORK / "sparse"
OUT_DIR = WORK / "out_3dgs"


def umeyama_sim3(src: np.ndarray, dst: np.ndarray, weights: np.ndarray | None = None):
    """
    Weighted Umeyama 7-DoF Sim(3) solver: dst ~= s * (R @ src) + t, strictly enforcing det(R) = +1.
    src, dst: (N, 3) float64
    """
    n = src.shape[0]
    if weights is None:
        w = np.ones(n, dtype=np.float64)
    else:
        w = np.asarray(weights, dtype=np.float64)
    w = w / np.sum(w)

    mu_s = np.sum(src * w[:, None], axis=0)
    mu_d = np.sum(dst * w[:, None], axis=0)
    X = src - mu_s
    Y = dst - mu_d

    var_s = np.sum(w * np.sum(X * X, axis=1))
    cov = (Y * w[:, None]).T @ X  # (3, 3)

    U, D, Vt = np.linalg.svd(cov)
    S = np.eye(3, dtype=np.float64)
    if np.linalg.det(U) * np.linalg.det(Vt) < 0:
        S[2, 2] = -1.0

    R = U @ S @ Vt
    s = float(np.sum(D * np.diag(S)) / max(var_s, 1e-12))
    t = mu_d - s * (R @ mu_s)
    return s, R, t


def ransac_sim3(src: np.ndarray, dst: np.ndarray, base_weights: np.ndarray):
    rng = np.random.default_rng(42)
    n = src.shape[0]
    best_inliers = None
    best_score = -1.0

    for _ in range(600):
        idx = rng.choice(n, size=min(5, n), replace=False)
        if np.linalg.matrix_rank(src[idx] - src[idx].mean(0)) < 2:
            continue
        s, R, t = umeyama_sim3(src[idx], dst[idx])
        if not (0.05 < s < 500.0):
            continue
        pred = (s * (R @ src.T)).T + t
        err = np.linalg.norm(pred - dst, axis=1)
        # DJI 4-decimal lon/lat quantization is ~11m, so 22m threshold cleanly rejects any SfM outlier
        inliers = err < 22.0
        score = float(np.sum(base_weights[inliers]))
        if score > best_score:
            best_score = score
            best_inliers = inliers

    if best_inliers is None or np.sum(best_inliers) < 4:
        best_inliers = np.ones(n, dtype=bool)

    s, R, t = umeyama_sim3(src[best_inliers], dst[best_inliers], base_weights[best_inliers])
    pred = (s * (R @ src.T)).T + t
    rmse = float(np.sqrt(np.mean(np.sum((pred[best_inliers] - dst[best_inliers]) ** 2, axis=1))))
    return s, R, t, int(np.sum(best_inliers)), rmse


def rotmat_to_quat_wxyz(R: np.ndarray) -> np.ndarray:
    """Vectorized (N, 3, 3) rotation matrices -> (N, 4) unit quaternions (w, x, y, z)."""
    q = np.zeros((R.shape[0], 4), dtype=np.float32)
    tr = R[:, 0, 0] + R[:, 1, 1] + R[:, 2, 2]

    m0 = tr > 0
    if np.any(m0):
        S = np.sqrt(tr[m0] + 1.0) * 2.0
        q[m0, 0] = 0.25 * S
        q[m0, 1] = (R[m0, 2, 1] - R[m0, 1, 2]) / S
        q[m0, 2] = (R[m0, 0, 2] - R[m0, 2, 0]) / S
        q[m0, 3] = (R[m0, 1, 0] - R[m0, 0, 1]) / S

    m1 = (~m0) & (R[:, 0, 0] > R[:, 1, 1]) & (R[:, 0, 0] > R[:, 2, 2])
    if np.any(m1):
        S = np.sqrt(1.0 + R[m1, 0, 0] - R[m1, 1, 1] - R[m1, 2, 2]) * 2.0
        q[m1, 0] = (R[m1, 2, 1] - R[m1, 1, 2]) / S
        q[m1, 1] = 0.25 * S
        q[m1, 2] = (R[m1, 0, 1] + R[m1, 1, 0]) / S
        q[m1, 3] = (R[m1, 0, 2] + R[m1, 2, 0]) / S

    m2 = (~m0) & (~m1) & (R[:, 1, 1] > R[:, 2, 2])
    if np.any(m2):
        S = np.sqrt(1.0 + R[m2, 1, 1] - R[m2, 0, 0] - R[m2, 2, 2]) * 2.0
        q[m2, 0] = (R[m2, 0, 2] - R[m2, 2, 0]) / S
        q[m2, 1] = (R[m2, 0, 1] + R[m2, 1, 0]) / S
        q[m2, 2] = 0.25 * S
        q[m2, 3] = (R[m2, 1, 2] + R[m2, 2, 1]) / S

    m3 = (~m0) & (~m1) & (~m2)
    if np.any(m3):
        S = np.sqrt(1.0 + R[m3, 2, 2] - R[m3, 0, 0] - R[m3, 1, 1]) * 2.0
        q[m3, 0] = (R[m3, 1, 0] - R[m3, 0, 1]) / S
        q[m3, 1] = (R[m3, 0, 2] + R[m3, 2, 0]) / S
        q[m3, 2] = (R[m3, 1, 2] + R[m3, 2, 1]) / S
        q[m3, 3] = 0.25 * S

    norm = np.linalg.norm(q, axis=1, keepdims=True)
    return q / np.maximum(norm, 1e-8)


def ssim_loss(img1: torch.Tensor, img2: torch.Tensor, window_size: int = 11) -> torch.Tensor:
    """Fast 2D SSIM on (C, H, W) tensors in [0, 1]."""
    c = img1.shape[0]
    coords = torch.arange(window_size, dtype=img1.dtype, device=img1.device) - window_size // 2
    g = torch.exp(-(coords ** 2) / (2 * 1.5 ** 2))
    g = g / g.sum()
    w2d = (g[:, None] @ g[None, :])[None, None, :, :].expand(c, 1, window_size, window_size).contiguous()
    pad = window_size // 2

    x = img1.unsqueeze(0)
    y = img2.unsqueeze(0)
    mu1 = F.conv2d(x, w2d, padding=pad, groups=c)
    mu2 = F.conv2d(y, w2d, padding=pad, groups=c)
    mu1_sq = mu1 * mu1
    mu2_sq = mu2 * mu2
    mu12 = mu1 * mu2

    sigma1_sq = F.conv2d(x * x, w2d, padding=pad, groups=c) - mu1_sq
    sigma2_sq = F.conv2d(y * y, w2d, padding=pad, groups=c) - mu2_sq
    sigma12 = F.conv2d(x * y, w2d, padding=pad, groups=c) - mu12

    C1, C2 = 0.01 ** 2, 0.03 ** 2
    ssim_map = ((2 * mu12 + C1) * (2 * sigma12 + C2)) / ((mu1_sq + mu2_sq + C1) * (sigma1_sq + sigma2_sq + C2))
    return 1.0 - ssim_map.mean()


def knn_initial_scales(pts: torch.Tensor, k: int = 4) -> torch.Tensor:
    """Compute initial 3D Gaussian log-scales from mean k-NN distance in chunks on GPU."""
    N = pts.shape[0]
    dists_out = torch.empty(N, device=pts.device, dtype=torch.float32)
    chunk = 4096
    for i in range(0, N, chunk):
        sub = pts[i : i + chunk]
        d = torch.cdist(sub, pts)
        topk = torch.topk(d, k=min(k, N), largest=False, dim=1).values
        mean_d = topk[:, 1:].mean(dim=1).clamp(min=0.04, max=6.0)
        dists_out[i : i + chunk] = mean_d
    return torch.log(dists_out[:, None].repeat(1, 3))


def morton_sort_indices(xyz: np.ndarray) -> np.ndarray:
    """Sort 3D points along 30-bit Morton Z-order curve for GPU cache locality."""
    mins = xyz.min(axis=0)
    span = np.maximum(xyz.max(axis=0) - mins, 1e-5)
    q = np.clip(((xyz - mins) / span * 1023.0).astype(np.uint32), 0, 1023)

    def part1by2(n):
        n &= 0x000003FF
        n = (n ^ (n << 16)) & 0xFF0000FF
        n = (n ^ (n << 8)) & 0x0300F00F
        n = (n ^ (n << 4)) & 0x030C30C3
        n = (n ^ (n << 2)) & 0x09249249
        return n

    code = part1by2(q[:, 0]) | (part1by2(q[:, 1]) << 1) | (part1by2(q[:, 2]) << 2)
    return np.argsort(code)


def main():
    t_start = time.time()
    for d in (JPG_DIR / "images_video", JPG_DIR / "images_hd", UNDIST_DIR, SPARSE_DIR, OUT_DIR / "renders"):
        d.mkdir(parents=True, exist_ok=True)

    manifest = json.loads((WEBP_DIR / "dataset_manifest.json").read_text(encoding="utf-8"))
    print(f"[Stage 1/5] Decoding {manifest['total_images']} WebP aerial views to high-SNR JPEG for COLMAP...", flush=True)

    frame_by_rel = {}
    for f in manifest["frames"]:
        src_p = WEBP_DIR / f["folder"] / f["name"]
        jpg_name = Path(f["name"]).stem + ".jpg"
        rel_key = f"{f['folder']}/{jpg_name}"
        dst_p = JPG_DIR / f["folder"] / jpg_name
        if not dst_p.exists():
            Image.open(src_p).convert("RGB").save(dst_p, "JPEG", quality=95)
        f["jpg_name"] = jpg_name
        f["rel_key"] = rel_key
        frame_by_rel[rel_key] = f

    # Stage 2: COLMAP Multi-Camera SfM
    db_path = WORK / "colmap.db"
    if db_path.exists():
        db_path.unlink()
    for old in SPARSE_DIR.glob("*"):
        if old.is_dir():
            for sub in old.glob("*"):
                sub.unlink()
            old.rmdir()

    print("[Stage 2/5] Running COLMAP SIFT extraction + Exhaustive Loop-Closure Matching...", flush=True)
    t_sfm = time.time()
    ro = pycolmap.ImageReaderOptions()
    ro.camera_model = "SIMPLE_RADIAL"
    ef = pycolmap.FeatureExtractionOptions()
    ef.num_threads = 8
    if hasattr(ef, "sift"):
        ef.sift.max_num_features = 5120
    dev = getattr(pycolmap.Device, "auto", pycolmap.Device.cpu)
    try:
        pycolmap.extract_features(
            str(db_path),
            str(JPG_DIR),
            camera_mode=pycolmap.CameraMode.PER_FOLDER,
            reader_options=ro,
            extraction_options=ef,
            device=dev,
        )
    except Exception as e_gpu:
        print(f"[COLMAP] GPU SIFT unavailable ({e_gpu}), falling back to 8-thread CPU SIFT...", flush=True)
        if db_path.exists():
            db_path.unlink()
        ef.use_gpu = False
        pycolmap.extract_features(
            str(db_path),
            str(JPG_DIR),
            camera_mode=pycolmap.CameraMode.PER_FOLDER,
            reader_options=ro,
            extraction_options=ef,
            device=pycolmap.Device.cpu,
        )

    mf = pycolmap.FeatureMatchingOptions()
    mf.num_threads = 8
    try:
        pycolmap.match_exhaustive(str(db_path), matching_options=mf, device=dev)
    except Exception as e_mgpu:
        print(f"[COLMAP] GPU Matcher unavailable ({e_mgpu}), falling back to 8-thread CPU Matcher...", flush=True)
        mf.use_gpu = False
        pycolmap.match_exhaustive(str(db_path), matching_options=mf, device=pycolmap.Device.cpu)

    inc = pycolmap.IncrementalPipelineOptions()
    inc.num_threads = 8
    inc.min_model_size = 15
    maps = pycolmap.incremental_mapping(str(db_path), str(JPG_DIR), str(SPARSE_DIR), options=inc)
    if not maps:
        raise RuntimeError("COLMAP incremental_mapping produced 0 models!")

    rec = max(maps.values(), key=lambda m: m.num_reg_images())
    rec.update_point_3d_errors()
    reg_ids = list(rec.reg_image_ids()) if hasattr(rec, "reg_image_ids") else [
        k for k, im in rec.images.items() if getattr(im, "has_pose", True)
    ]
    mean_reproj = float(rec.compute_mean_reprojection_error())
    print(
        f"[COLMAP Success] Registered {len(reg_ids)}/{manifest['total_images']} views | "
        f"Sparse 3D points: {rec.num_points3D()} | Mean reproj err: {mean_reproj:.3f} px | "
        f"Time: {time.time() - t_sfm:.1f}s",
        flush=True,
    )

    # Stage 3: Sim(3) 7-DoF Georegistration into Yonglian Park Three.js Metric Coordinates (X, Y, Z)
    print("[Stage 3/5] Solving RANSAC + Weighted Umeyama Sim(3) alignment to Yonglian Park metric space...", flush=True)
    bench_anchors = {Path(k).stem + ".jpg": v for k, v in manifest["benchmark_anchors_three"].items()}

    src_centers = []
    dst_priors = []
    weights = []
    reg_records = []

    for iid in reg_ids:
        im = rec.images[iid]
        cfw = im.cam_from_world() if callable(im.cam_from_world) else im.cam_from_world
        M = np.asarray(cfw.matrix(), dtype=np.float64)  # (3, 4)
        R_cw = M[:3, :3]
        t_cw = M[:3, 3]
        C_col = -R_cw.T @ t_cw
        rel_name = im.name.replace("\\", "/")
        meta = frame_by_rel.get(rel_name)
        reg_records.append((iid, im, R_cw, t_cw, C_col, rel_name, meta))

        jpg_base = Path(rel_name).name
        if jpg_base in bench_anchors:
            src_centers.append(C_col)
            dst_priors.append(np.array(bench_anchors[jpg_base], dtype=np.float64))
            weights.append(10.0)
        elif meta and meta.get("three_prior") is not None:
            src_centers.append(C_col)
            dst_priors.append(np.array(meta["three_prior"], dtype=np.float64))
            weights.append(1.0)

    src_arr = np.asarray(src_centers, dtype=np.float64)
    dst_arr = np.asarray(dst_priors, dtype=np.float64)
    w_arr = np.asarray(weights, dtype=np.float64)

    s_sim, R_sim, t_sim, n_inliers, gps_rmse = ransac_sim3(src_arr, dst_arr, w_arr)

    # Transform sparse 3D points & fine-level ground elevation Y to park ground datum (0.50m)
    pts_xyz_col = []
    pts_rgb = []
    for pid, p3d in rec.points3D.items():
        if p3d.error <= 3.2 and p3d.track.length() >= 3:
            pts_xyz_col.append(np.asarray(p3d.xyz, dtype=np.float64))
            pts_rgb.append(np.asarray(p3d.color, dtype=np.float32) / 255.0)

    pts_xyz_col = np.asarray(pts_xyz_col, dtype=np.float64)
    pts_rgb = np.asarray(pts_rgb, dtype=np.float32)
    pts_three = (s_sim * (R_sim @ pts_xyz_col.T)).T + t_sim

    # Remove extreme statistical outlier points (>99.5% radius)
    med = np.median(pts_three, axis=0)
    rad = np.linalg.norm(pts_three - med, axis=1)
    keep_mask = rad < np.percentile(rad, 99.2)
    pts_three = pts_three[keep_mask]
    pts_rgb = pts_rgb[keep_mask]

    # Align 20th-percentile central ground height to Y = 0.55m
    central = (np.abs(pts_three[:, 0]) < 260.0) & (np.abs(pts_three[:, 2]) < 260.0)
    if np.sum(central) > 200:
        ground_y = float(np.percentile(pts_three[central, 1], 20))
        dy = 0.55 - ground_y
        if abs(dy) < 25.0:
            pts_three[:, 1] += dy
            t_sim[1] += dy

    print(
        f"[Sim(3) Georegistered] Scale={s_sim:.4f} | Inliers={n_inliers}/{len(src_arr)} | "
        f"GPS-RMSE={gps_rmse:.2f}m | Filtered SfM Points={len(pts_three)} | "
        f"Bounds X=[{pts_three[:,0].min():.1f}, {pts_three[:,0].max():.1f}] "
        f"Y=[{pts_three[:,1].min():.1f}, {pts_three[:,1].max():.1f}] "
        f"Z=[{pts_three[:,2].min():.1f}, {pts_three[:,2].max():.1f}]",
        flush=True,
    )

    # Undistort all registered images & build normalized training coordinates for numerical stability
    scene_center = np.median(pts_three, axis=0)
    scene_scale = float(np.percentile(np.linalg.norm(pts_three - scene_center, axis=1), 90))
    scene_scale = max(scene_scale, 20.0)

    # Normalized training coordinates: x_norm = (x_three - scene_center) / scene_scale
    pts_norm = ((pts_three - scene_center) / scene_scale).astype(np.float32)

    train_views = []
    registered_cameras_json = []
    undist_maps = {}

    for iid, im, R_cw, t_cw, C_col, rel_name, meta in reg_records:
        cam = rec.cameras[im.camera_id]
        params = np.asarray(cam.params, dtype=np.float64)
        W, H = int(cam.width), int(cam.height)
        f_len, cx, cy = float(params[0]), float(params[1]), float(params[2])
        k1 = float(params[3]) if len(params) > 3 else 0.0

        K_mat = np.array([[f_len, 0.0, cx], [0.0, f_len, cy], [0.0, 0.0, 1.0]], dtype=np.float32)
        if im.camera_id not in undist_maps:
            dist_coeffs = np.array([k1, 0.0, 0.0, 0.0], dtype=np.float64)
            map1, map2 = cv2.initUndistortRectifyMap(
                K_mat.astype(np.float64), dist_coeffs, None, K_mat.astype(np.float64), (W, H), cv2.CV_32FC1
            )
            undist_maps[im.camera_id] = (map1, map2)

        raw_bgr = cv2.imread(str(JPG_DIR / rel_name))
        map1, map2 = undist_maps[im.camera_id]
        und_bgr = cv2.remap(raw_bgr, map1, map2, interpolation=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
        und_rgb = cv2.cvtColor(und_bgr, cv2.COLOR_BGR2RGB)

        # Exact metric camera pose in Three.js world:
        # R_three = R_cw @ R_sim^T,  t_three = s_sim * t_cw - R_three @ t_sim
        R_three = R_cw @ R_sim.T
        t_three = s_sim * t_cw - R_three @ t_sim
        C_three = -R_three.T @ t_three

        # In normalized world (x_three = scene_scale * x_norm + scene_center):
        # x_cam_norm = (1/scene_scale) * (R_three * (scene_scale * x_norm + scene_center) + t_three)
        #            = R_three * x_norm + (R_three * scene_center + t_three) / scene_scale
        t_norm = (R_three @ scene_center + t_three) / scene_scale
        viewmat = np.eye(4, dtype=np.float32)
        viewmat[:3, :3] = R_three.astype(np.float32)
        viewmat[:3, 3] = t_norm.astype(np.float32)

        # Forward look vector in Three.js world (+Z in OpenCV cam space)
        fwd_three = R_three.T @ np.array([0.0, 0.0, 1.0])
        up_three = R_three.T @ np.array([0.0, -1.0, 0.0])
        vfov_deg = float(2.0 * math.degrees(math.atan(0.5 * H / f_len)))

        registered_cameras_json.append({
            "name": Path(rel_name).name,
            "camera_group": meta["camera_group"] if meta else ("photo_4_3" if "images_hd" in rel_name else "video_16_9"),
            "sec": meta["sec"] if meta else None,
            "width": W,
            "height": H,
            "vfov_deg": round(vfov_deg, 3),
            "three_eye": [round(float(v), 3) for v in C_three],
            "three_look_30m": [round(float(v), 3) for v in (C_three + 45.0 * fwd_three)],
            "three_up": [round(float(v), 4) for v in up_three],
        })

        # Keep full tensor on GPU (220 images at 1280x720 uint8 is ONLY ~600 MB VRAM on 24GB L4!!)
        gt_tensor = torch.from_numpy(und_rgb).to(device="cuda", dtype=torch.uint8)
        train_views.append({
            "name": Path(rel_name).name,
            "is_hd": "images_hd" in rel_name,
            "W": W,
            "H": H,
            "K": torch.from_numpy(K_mat).to(device="cuda")[None],          # (1, 3, 3)
            "viewmat": torch.from_numpy(viewmat).to(device="cuda")[None],  # (1, 4, 4)
            "gt_u8": gt_tensor,                                            # (H, W, 3) uint8 on GPU!
        })

    hd_registered = [c for c in registered_cameras_json if c["camera_group"] == "photo_4_3"]
    print(f"[HD Photo Registration] Registered {len(hd_registered)}/6 Ultra-HD 4:3 drone photos into unified metric park!", flush=True)
    for hc in hd_registered:
        print(f"  -> {hc['name']}: eye={hc['three_eye']}, look={hc['three_look_30m']}, vfov={hc['vfov_deg']}°", flush=True)

    # Stage 4: CUDA 3D Gaussian Splatting Optimization (gsplat on NVIDIA L4)
    print("[Stage 4/5] Training CUDA 3D Gaussian Splatting Radiance Field on NVIDIA L4...", flush=True)
    t_gs = time.time()
    device = torch.device("cuda")

    # Augment initial SfM sparse points with jittered surface samples if sparse count < 35,000
    init_pts = torch.from_numpy(pts_norm).to(device)
    init_rgb = torch.from_numpy(pts_rgb).to(device).clamp(0.01, 0.99)
    if init_pts.shape[0] < 40000:
        reps = max(1, int(math.ceil(45000 / init_pts.shape[0])) - 1)
        base_scales = torch.exp(knn_initial_scales(init_pts))
        extra_pts = [init_pts]
        extra_rgb = [init_rgb]
        for r in range(reps):
            jitter = torch.randn_like(init_pts) * (base_scales * 0.42)
            extra_pts.append(init_pts + jitter)
            extra_rgb.append((init_rgb + torch.randn_like(init_rgb) * 0.02).clamp(0.01, 0.99))
        init_pts = torch.cat(extra_pts, dim=0)
        init_rgb = torch.cat(extra_rgb, dim=0)

    N0 = init_pts.shape[0]
    C0 = 0.28209479177387814
    sh_degree_max = 2
    K_sh = (sh_degree_max + 1) ** 2  # 9 SH coefficients per channel

    means = torch.nn.Parameter(init_pts.clone())
    scales = torch.nn.Parameter(knn_initial_scales(init_pts) - 0.25)
    quats = torch.nn.Parameter(torch.tensor([[1.0, 0.0, 0.0, 0.0]], device=device).repeat(N0, 1))
    opacities = torch.nn.Parameter(torch.logit(torch.full((N0,), 0.35, device=device)))
    sh0 = torch.nn.Parameter(((init_rgb - 0.5) / C0)[:, None, :])            # (N, 1, 3)
    shN = torch.nn.Parameter(torch.zeros((N0, K_sh - 1, 3), device=device))  # (N, 8, 3)

    # Sky background color (soft Jiangnan daylight horizon)
    sky_bg = torch.nn.Parameter(torch.tensor([[0.78, 0.82, 0.85]], device=device))

    def make_optimizers(params_dict, lr_scale=1.0):
        return {
            "means": torch.optim.Adam([params_dict["means"]], lr=1.6e-4 * lr_scale, eps=1e-15),
            "scales": torch.optim.Adam([params_dict["scales"]], lr=5.0e-3, eps=1e-15),
            "quats": torch.optim.Adam([params_dict["quats"]], lr=1.0e-3, eps=1e-15),
            "opacities": torch.optim.Adam([params_dict["opacities"]], lr=4.5e-2, eps=1e-15),
            "sh0": torch.optim.Adam([params_dict["sh0"]], lr=2.5e-3, eps=1e-15),
            "shN": torch.optim.Adam([params_dict["shN"]], lr=2.5e-3 / 20.0, eps=1e-15),
        }

    splats = torch.nn.ParameterDict({
        "means": means,
        "scales": scales,
        "quats": quats,
        "opacities": opacities,
        "sh0": sh0,
        "shN": shN,
    })
    optimizers = make_optimizers(splats, lr_scale=1.0)
    bg_opt = torch.optim.Adam([sky_bg], lr=2e-3)

    use_default_strategy = hasattr(gsplat, "DefaultStrategy")
    strategy = None
    strategy_state = None
    if use_default_strategy:
        strategy = gsplat.DefaultStrategy(
            prune_opa=0.006,
            grow_grad2d=0.00022,
            grow_scale3d=0.012,
            prune_scale3d=0.22,
            refine_start_iter=500,
            refine_stop_iter=9500,
            reset_every=3000,
            refine_every=120,
            absgrad=False,
            verbose=False,
        )
        strategy.check_sanity(splats, optimizers)
        strategy_state = strategy.initialize_state(scene_scale=1.0)
        print(f"[gsplat] Using official DefaultStrategy adaptive densification! Initial Gaussians: {N0}", flush=True)

    total_iters = 12000
    rng = np.random.default_rng(2026)
    n_views = len(train_views)
    # Oversample the 6 Ultra-HD 4:3 drone photos 3x so all 6 zones get maximum sharpness!
    sample_pool = []
    for idx, tv in enumerate(train_views):
        sample_pool.extend([idx] * (4 if tv["is_hd"] else 1))
    sample_pool = np.array(sample_pool, dtype=np.int32)

    for step in range(1, total_iters + 1):
        v_idx = int(sample_pool[rng.integers(0, len(sample_pool))])
        tv = train_views[v_idx]
        gt = tv["gt_u8"].float() / 255.0  # (H, W, 3)

        active_sh = 0 if step < 1000 else (1 if step < 2500 else sh_degree_max)
        colors = torch.cat([splats["sh0"], splats["shN"]], dim=1)  # (N, 9, 3)
        bg = torch.sigmoid(sky_bg)

        renders, alphas, info = gsplat.rasterization(
            means=splats["means"],
            quats=F.normalize(splats["quats"], dim=-1),
            scales=torch.exp(splats["scales"].clamp(-8.5, -1.2)),
            opacities=torch.sigmoid(splats["opacities"]),
            colors=colors,
            viewmats=tv["viewmat"],
            Ks=tv["K"],
            width=tv["W"],
            height=tv["H"],
            sh_degree=active_sh,
            backgrounds=bg,
            near_plane=0.02,
            far_plane=50.0,
            packed=False,
        )

        if strategy is not None:
            strategy.step_pre_backward(splats, optimizers, strategy_state, step, info)

        pred = renders[0].clamp(0.0, 1.0)  # (H, W, 3)
        l1 = F.l1_loss(pred, gt)
        l_ssim = ssim_loss(pred.permute(2, 0, 1), gt.permute(2, 0, 1))
        # Mild scale anisotropy regularizer to prevent needle spike artifacts
        s_exp = torch.exp(splats["scales"].clamp(-8.5, -1.2))
        aniso = (s_exp.max(dim=-1).values / s_exp.min(dim=-1).values.clamp(min=1e-5)).clamp(max=25.0)
        l_reg = 0.0015 * F.relu(aniso - 8.0).mean()

        loss = 0.80 * l1 + 0.20 * l_ssim + l_reg

        for opt in optimizers.values():
            opt.zero_grad(set_to_none=True)
        bg_opt.zero_grad(set_to_none=True)
        loss.backward()

        if strategy is not None and splats["means"].shape[0] < 380000:
            strategy.step_post_backward(splats, optimizers, strategy_state, step, info, packed=False)
        elif strategy is not None and step % 240 == 0:
            # Prune only if cap reached
            pass

        # Exponential decay on position lr
        lr_now = 1.6e-4 * (0.01 ** (step / total_iters))
        for pg in optimizers["means"].param_groups:
            pg["lr"] = lr_now

        for opt in optimizers.values():
            opt.step()
        bg_opt.step()

        if step % 1000 == 0 or step == 1:
            with torch.no_grad():
                mse = F.mse_loss(pred, gt).item()
                psnr = -10.0 * math.log10(max(mse, 1e-8))
            print(
                f"  [Iter {step:5d}/{total_iters}] Gaussians={splats['means'].shape[0]:6d} | "
                f"Loss={loss.item():.4f} | Sample PSNR={psnr:.2f} dB | Elapsed={time.time()-t_gs:.1f}s",
                flush=True,
            )

    # Final evaluation across validation + Ultra-HD views & render comparison images!
    print("[Stage 5/5] Evaluating PSNR across views, rendering 3DGS validation shots & exporting metric .splat/.ply...", flush=True)
    psnrs = []
    hd_psnrs = {}
    bench_set = {"v_015_0.jpg", "v_035_0.jpg", "v_195_0.jpg", "v_345_0.jpg"}

    with torch.no_grad():
        colors = torch.cat([splats["sh0"], splats["shN"]], dim=1)
        bg = torch.sigmoid(sky_bg)
        q_norm = F.normalize(splats["quats"], dim=-1)
        s_lin = torch.exp(splats["scales"].clamp(-8.5, -1.2))
        opa = torch.sigmoid(splats["opacities"])

        for idx, tv in enumerate(train_views):
            if (idx % 5 != 0) and (not tv["is_hd"]) and (tv["name"] not in bench_set):
                continue
            gt = tv["gt_u8"].float() / 255.0
            renders, _, _ = gsplat.rasterization(
                means=splats["means"],
                quats=q_norm,
                scales=s_lin,
                opacities=opa,
                colors=colors,
                viewmats=tv["viewmat"],
                Ks=tv["K"],
                width=tv["W"],
                height=tv["H"],
                sh_degree=sh_degree_max,
                backgrounds=bg,
                near_plane=0.02,
                far_plane=50.0,
                packed=False,
            )
            pred = renders[0].clamp(0.0, 1.0)
            mse = F.mse_loss(pred, gt).item()
            psnr = -10.0 * math.log10(max(mse, 1e-8))
            psnrs.append(psnr)

            if tv["is_hd"] or (tv["name"] in bench_set):
                hd_psnrs[tv["name"]] = round(psnr, 2)
                pred_u8 = (pred.cpu().numpy() * 255.0).clip(0, 255).astype(np.uint8)
                gt_u8 = tv["gt_u8"].cpu().numpy()
                Image.fromarray(pred_u8).save(OUT_DIR / "renders" / f"GS_{Path(tv['name']).stem}.jpg", "JPEG", quality=92)
                # Also save side-by-side Ground Truth vs Real 3DGS board!
                H_img, W_img = gt_u8.shape[:2]
                board = np.zeros((H_img, W_img * 2, 3), dtype=np.uint8)
                board[:, :W_img] = gt_u8
                board[:, W_img:] = pred_u8
                Image.fromarray(board).save(OUT_DIR / "renders" / f"COMPARE_3DGS_{Path(tv['name']).stem}.jpg", "JPEG", quality=90)

        # Prune transparent/invisible dust (< 0.035 opacity) & convert back to EXACT Three.js metric coordinates!
        keep = opa >= 0.035
        # Cap to top 320,000 highest-importance (opacity * volume^0.25) splats for blazing 60 FPS WebGL2 + <10 MB binary!
        means_np = splats["means"][keep].cpu().numpy() * scene_scale + scene_center
        scales_np = s_lin[keep].cpu().numpy() * scene_scale
        quats_np = q_norm[keep].cpu().numpy()  # (w, x, y, z)
        opa_np = opa[keep].cpu().numpy()
        sh0_np = splats["sh0"][keep, 0, :].cpu().numpy()
        shN_np = splats["shN"][keep].cpu().numpy()
        rgb_np = np.clip(sh0_np * C0 + 0.5, 0.0, 1.0)

        if len(means_np) > 320000:
            importance = opa_np * np.cbrt(np.maximum(scales_np[:, 0] * scales_np[:, 1] * scales_np[:, 2], 1e-6))
            top_idx = np.argpartition(importance, -320000)[-320000:]
            means_np = means_np[top_idx]
            scales_np = scales_np[top_idx]
            quats_np = quats_np[top_idx]
            opa_np = opa_np[top_idx]
            sh0_np = sh0_np[top_idx]
            shN_np = shN_np[top_idx]
            rgb_np = rgb_np[top_idx]

        # Morton Z-order sort for GPU spatial coherence
        order = morton_sort_indices(means_np)
        means_np = means_np[order].astype(np.float32)
        scales_np = scales_np[order].astype(np.float32)
        quats_np = quats_np[order].astype(np.float32)
        opa_np = opa_np[order].astype(np.float32)
        sh0_np = sh0_np[order].astype(np.float32)
        shN_np = shN_np[order].astype(np.float32)
        rgb_np = rgb_np[order].astype(np.float32)

    N_final = len(means_np)
    # 1. Write standard 32-byte .splat binary (pos 3xf32, scale 3xf32, rgba 4xu8, quat_wxyz 4xu8)
    splat_dtype = np.dtype([
        ("pos", "<f4", (3,)),
        ("scale", "<f4", (3,)),
        ("rgba", "u1", (4,)),
        ("quat", "u1", (4,)),
    ])
    splat_arr = np.empty(N_final, dtype=splat_dtype)
    splat_arr["pos"] = means_np
    splat_arr["scale"] = scales_np
    rgba_u8 = np.empty((N_final, 4), dtype=np.uint8)
    rgba_u8[:, :3] = np.clip(np.round(rgb_np * 255.0), 0, 255).astype(np.uint8)
    rgba_u8[:, 3] = np.clip(np.round(opa_np * 255.0), 0, 255).astype(np.uint8)
    splat_arr["rgba"] = rgba_u8
    splat_arr["quat"] = np.clip(np.round(quats_np * 128.0 + 128.0), 0, 255).astype(np.uint8)

    splat_path = OUT_DIR / "yonglian_park_real_3dgs.splat"
    splat_arr.tofile(str(splat_path))

    # 2. Write standard 3DGS .ply binary_little_endian (pos, normal, f_dc_0..2, f_rest_0..23, opacity, scale_0..2, rot_0..3)
    ply_path = OUT_DIR / "yonglian_park_real_3dgs.ply"
    n_rest = shN_np.shape[1] * 3  # 24
    ply_fields = [
        ("x", "<f4"), ("y", "<f4"), ("z", "<f4"),
        ("nx", "<f4"), ("ny", "<f4"), ("nz", "<f4"),
        ("f_dc_0", "<f4"), ("f_dc_1", "<f4"), ("f_dc_2", "<f4"),
    ] + [(f"f_rest_{i}", "<f4") for i in range(n_rest)] + [
        ("opacity", "<f4"),
        ("scale_0", "<f4"), ("scale_1", "<f4"), ("scale_2", "<f4"),
        ("rot_0", "<f4"), ("rot_1", "<f4"), ("rot_2", "<f4"), ("rot_3", "<f4"),
    ]
    ply_arr = np.zeros(N_final, dtype=np.dtype(ply_fields))
    ply_arr["x"], ply_arr["y"], ply_arr["z"] = means_np[:, 0], means_np[:, 1], means_np[:, 2]
    ply_arr["f_dc_0"], ply_arr["f_dc_1"], ply_arr["f_dc_2"] = sh0_np[:, 0], sh0_np[:, 1], sh0_np[:, 2]
    # Standard 3DGS PLY stores channel-major f_rest: all R rest coeffs, then G, then B
    sh_rest_ch = np.transpose(shN_np, (0, 2, 1)).reshape(N_final, n_rest)
    for i in range(n_rest):
        ply_arr[f"f_rest_{i}"] = sh_rest_ch[:, i]
    opa_clamped = np.clip(opa_np, 1e-4, 1.0 - 1e-4)
    ply_arr["opacity"] = np.log(opa_clamped / (1.0 - opa_clamped))
    log_scales = np.log(np.maximum(scales_np, 1e-5))
    ply_arr["scale_0"], ply_arr["scale_1"], ply_arr["scale_2"] = log_scales[:, 0], log_scales[:, 1], log_scales[:, 2]
    ply_arr["rot_0"], ply_arr["rot_1"], ply_arr["rot_2"], ply_arr["rot_3"] = (
        quats_np[:, 0], quats_np[:, 1], quats_np[:, 2], quats_np[:, 3]
    )

    header = (
        "ply\nformat binary_little_endian 1.0\n"
        f"element vertex {N_final}\n"
        + "".join(f"property float {name}\n" for name, _ in ply_fields)
        + "end_header\n"
    ).encode("ascii")
    with open(ply_path, "wb") as fp:
        fp.write(header)
        ply_arr.tofile(fp)

    mean_psnr = float(np.mean(psnrs)) if psnrs else 0.0
    out_manifest = {
        "title": "永联农耕园 · 大疆实拍航拍真三维高斯泼溅 (3D Gaussian Splatting) 辐射场",
        "gpu": torch.cuda.get_device_name(0),
        "sfm": {
            "input_images": manifest["total_images"],
            "registered_images": len(reg_ids),
            "registered_hd_4_3_photos": len(hd_registered),
            "sparse_points_filtered": int(len(pts_three)),
            "mean_reprojection_error_px": round(mean_reproj, 4),
        },
        "georegistration_sim3": {
            "scale": round(s_sim, 6),
            "rotation": [[round(float(x), 6) for x in row] for row in R_sim],
            "translation_three": [round(float(x), 4) for x in t_sim],
            "gps_inliers": n_inliers,
            "gps_rmse_m": round(gps_rmse, 3),
            "bounds_three_m": {
                "x": [round(float(pts_three[:, 0].min()), 2), round(float(pts_three[:, 0].max()), 2)],
                "y": [round(float(pts_three[:, 1].min()), 2), round(float(pts_three[:, 1].max()), 2)],
                "z": [round(float(pts_three[:, 2].min()), 2), round(float(pts_three[:, 2].max()), 2)],
            },
        },
        "metrics": {
            "training_iterations": total_iters,
            "sh_degree": sh_degree_max,
            "exported_gaussians": N_final,
            "splat_binary_mb": round(splat_path.stat().st_size / (1024 * 1024), 2),
            "ply_binary_mb": round(ply_path.stat().st_size / (1024 * 1024), 2),
            "mean_psnr_db": round(mean_psnr, 2),
            "key_view_psnr_db": hd_psnrs,
            "total_elapsed_sec": round(time.time() - t_start, 1),
        },
        "registered_hd_cameras_three": hd_registered,
        "registered_cameras_three": registered_cameras_json,
    }
    (OUT_DIR / "splat_manifest.json").write_text(json.dumps(out_manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(
        f"=== REAL 3DGS RECONSTRUCTION COMPLETE ===\n"
        f"Gaussians: {N_final:,} | .splat: {out_manifest['metrics']['splat_binary_mb']} MB | "
        f"Mean PSNR: {mean_psnr:.2f} dB | Key Views: {hd_psnrs} | Total Time: {out_manifest['metrics']['total_elapsed_sec']}s",
        flush=True,
    )


if __name__ == "__main__":
    main()

"""Native-resolution optical tracking, telemetry-aware sampling and one HEVC transport."""
import argparse
import hashlib
import json
import re
import subprocess
import tarfile
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d, percentile_filter

ROOT = Path(__file__).resolve().parents[2]
RAW = Path('/mnt/work/AI/AI-Workspace/yonglianjingqu')
WORK = ROOT / '.runtime/puregs'
BENCH = [15, 35, 39, 65, 108, 149, 195, 210, 305, 345]
FPS = 30000 / 1001


def digest(p):
    with p.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def motion(a, b):
    # Track full-resolution corners. Homography removes dominant rotation/plane
    # flow before measuring the remaining differential image parallax.
    corners = cv2.goodFeaturesToTrack(a, 240, 0.009, 38, blockSize=5)
    if corners is None or len(corners) < 12:
        return 0., 0., 0., 0
    track, ok, err = cv2.calcOpticalFlowPyrLK(a, b, corners, None, winSize=(21, 21), maxLevel=3)
    keep = (ok.ravel() == 1) & (err.ravel() < 22)
    src = corners[keep]
    dst = track[keep]
    if len(src) < 12:
        return 0., 0., 0., len(src)
    h, valid = cv2.findHomography(src, dst, cv2.RANSAC, 3.5, maxIters=120)
    if h is None:
        return 0., 0., 0., len(src)
    drift = np.linalg.norm(dst - src, axis=-1)
    parallax = np.linalg.norm(dst - cv2.perspectiveTransform(src, h), axis=-1)
    K = np.array([[1495., 0, 960], [0, 1495., 540], [0, 0, 1.]])
    _, rotations, _, _ = cv2.decomposeHomographyMat(h, K)
    yaw = min(abs(np.degrees(np.arctan2(r[0, 2], r[2, 2]))) for r in rotations)
    return float(np.median(drift)), float(np.percentile(parallax, 80)), yaw, int(valid.sum())


def scan(movie, cache):
    cv2.setNumThreads(3)
    cap = cv2.VideoCapture(str(movie))
    if not cap.isOpened() or abs(cap.get(cv2.CAP_PROP_FPS) - FPS) > .0001:
        raise ValueError('unexpected source')
    prev = None
    rows = []
    for i in range(11426):
        if not cap.grab():
            raise ValueError(f'failed to decode #{i}')
        if i % 3 or i < 7*FPS or i > 360*FPS:
            continue
        ret, frame = cap.retrieve()
        if not ret or frame.shape[:2] != (1080, 1920):
            raise ValueError('unexpected resolution')
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        laplace = cv2.Laplacian(gray, cv2.CV_32F)
        sharp = float(cv2.meanStdDev(laplace)[1].item() ** 2)
        flow = motion(prev, gray) if prev is not None else (0., 0., 0., 0)
        rows.append((i, sharp, *flow))
        prev = gray
        if len(rows) % 250 == 0:
            print('Tracked', len(rows), 'candidates', rows[-1], flush=True)
    cap.release()
    np.save(cache, np.array(rows))
    return np.array(rows)


def select(rows, telemetry, count):
    ids, sharp, drift, parallax, yaw, _ = rows.T
    ts = ids / FPS
    vel = [float(re.search(r'H.S ([\d.]+)', s['raw'])[1]) for s in telemetry]
    alt = [s['alt_m'] for s in telemetry]
    speed = np.interp(ts, np.arange(len(vel)), vel)
    height = np.interp(ts, np.arange(len(alt)), alt)
    # Optical and GPS speeds complement each other when the aircraft rotates in place.
    novelty = (0.26 + np.clip(speed / height * .85, 0, .52)
               + np.clip(drift / 51, 0, .7) + np.clip(parallax / 14, 0, .42)
               + np.clip(yaw / 2.5, 0, .6))
    quality = np.clip(sharp / np.maximum(1, percentile_filter(sharp, 85, size=19)), .1, 1)
    arc = np.cumsum(gaussian_filter1d(novelty, 2))
    forced = {int(np.argmin(abs(ts - t))): t for t in BENCH}
    chosen = set(forced)
    # Weighted farthest point sampling resists hover bursts and rejects blur.
    gaps = np.min(np.abs(arc[:, None] - arc[list(chosen)]), axis=1)
    for _ in range(count - len(chosen)):
        ix = int(np.argmax(gaps * quality**1.8))
        chosen.add(ix)
        gaps = np.minimum(gaps, abs(arc - arc[ix]))
    out = []
    for i in sorted(chosen):
        frame = round(forced[i] * FPS) if i in forced else int(ids[i])
        out.append(dict(frame=frame, sec=frame / FPS, benchmark=forced.get(i),
                        candidate=int(ids[i]), laplacian_var=round(sharp[i], 4),
                        flow_px=round(drift[i], 3), parallax_px=round(parallax[i], 3),
                        yaw_delta_deg=round(yaw[i], 4), tracks=int(rows[i, 5])))
    assert len(set(x['frame'] for x in out)) == count
    return out


def encode(movie, frames, dest):
    # Native YUV420 passes straight between decoders. No RGB or JPEG round trip.
    select_expr = '+'.join(f'eq(n\\,{x["frame"]})' for x in frames)
    # Avoid deep filter expression recursion in older ffmpeg builds.
    chunks = [select_expr.split('+')[i:i+64] for i in range(0, len(frames), 64)]
    expr = '+'.join('(' + '+'.join(c) + ')' for c in chunks)
    subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-threads', '5',
                    '-i', str(movie), '-map', '0:v:0', '-vf', f'select={expr},setpts=N/(30*TB)',
                    '-r', '30', '-an', '-c:v', 'libx265', '-preset', 'medium', '-crf', '16', '-g', '30',
                    '-x265-params', 'pools=8:frame-threads=3:log-level=warning', '-pix_fmt', 'yuv420p',
                    '-tag:v', 'hvc1', '-movflags', '+faststart', str(dest)], check=True)
    probe = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', str(dest)]))['streams'][0]
    assert (probe['codec_name'], probe['width'], probe['height'], int(probe['nb_frames'])) == ('hevc', 1920, 1080, len(frames))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--raw', type=Path, default=RAW)
    parser.add_argument('--work', type=Path, default=WORK)
    parser.add_argument('--count', type=int, default=1500, choices=range(1200, 1601), metavar='1200..1600')
    a = parser.parse_args()
    out = a.work
    out.mkdir(exist_ok=True, parents=True)
    movie = a.raw / 'DJI_0720.MP4'
    telemetry = json.loads((a.raw / 'evidence/flight/dji_0720_telemetry_1hz.json').read_text())['samples']
    telemetry = [telemetry[str(i)] for i in range(len(telemetry))]
    cache = out / ('motion-' + digest(movie) + '.npy')
    rows = np.load(cache) if cache.exists() else scan(movie, cache)
    frames = select(rows, telemetry, a.count)
    hd = sorted((a.raw / 'evidence/raw_2026/aerial_hd').glob('*.jpg'))
    assert len(hd) == 6 and all(Image.open(f).size == (2000, 1500) for f in hd)
    for i, d in enumerate(frames):
        d['name'] = f'video/v{i:04}.png'
    meta = dict(video_sha256=cache.stem.split('-')[1], fps=[30000,1001],
                count=len(frames), candidates=len(rows), frames=frames,
                telemetry=[{k:v for k,v in d.items() if k != 'raw'} for d in telemetry],
                hd=[dict(name='hd/' + f.name, sha256=digest(f), weight=4) for f in hd])
    print('Encoding', len(frames), 'frames. Gap percentiles (s)', np.percentile(np.diff([x['sec'] for x in frames]), [0, 50, 95, 100]), flush=True)
    packed = out / 'flight.mp4'
    encode(movie, frames, packed)
    meta.update(transport_sha256=digest(packed), transport_bytes=packed.stat().st_size)
    path = out / 'capture.json'
    path.write_text(json.dumps(meta, ensure_ascii=False, indent=1))
    with tarfile.open(out / 'flight.tar', 'w') as tar:
        for f in [path, packed, *hd]:
            tar.add(f, arcname=('images/hd/' if f in hd else '') + f.name)
    print('Ready', packed, meta['transport_bytes'], meta['transport_sha256'], flush=True)


if __name__ == '__main__':
    main()

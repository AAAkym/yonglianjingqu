#!/usr/bin/env python3
"""
Reliable Chunked Streamer & Result Puller for Colab Cloud GPU 3D Gaussian Splatting (`yonglian-gs`).
Avoids >4MB binary proxy PUT timeouts by streaming 1.4MB base64 chunks with SHA256 verification.
"""
import base64
import hashlib
import subprocess
import sys
from pathlib import Path

COLAB_BIN = "/home/wang/.local/bin/colab"
SESSION = "yonglian-gs"
ROOT = Path("/mnt/work/AI/AI-Workspace/yonglianjingqu")


def colab_exec_code(py_code: str, timeout: int = 600) -> str:
    res = subprocess.run(
        [COLAB_BIN, "exec", "-s", SESSION, "--timeout", str(timeout)],
        input=py_code,
        text=True,
        capture_output=True,
        check=True,
    )
    return res.stdout


def upload_file_chunked(local_path: Path, remote_path: str, chunk_bytes: int = 1450000):
    data = local_path.read_bytes()
    sha_local = hashlib.sha256(data).hexdigest()
    total = len(data)
    n_chunks = (total + chunk_bytes - 1) // chunk_bytes
    print(f"[Upload] {local_path.name} ({total/(1024*1024):.2f} MB) -> {remote_path} in {n_chunks} chunks...", flush=True)

    colab_exec_code(
        f"from pathlib import Path\n"
        f"p = Path({remote_path!r})\n"
        f"p.parent.mkdir(parents=True, exist_ok=True)\n"
        f"p.write_bytes(b'')\n",
        timeout=60,
    )

    for idx in range(n_chunks):
        part = data[idx * chunk_bytes : (idx + 1) * chunk_bytes]
        b64 = base64.b64encode(part).decode("ascii")
        code = (
            f"import base64\n"
            f"with open({remote_path!r}, 'ab') as fp:\n"
            f"    fp.write(base64.b64decode({b64!r}))\n"
            f"print('chunk_ok', {idx + 1})\n"
        )
        colab_exec_code(code, timeout=120)
        if (idx + 1) % 6 == 0 or (idx + 1) == n_chunks:
            print(f"  -> Uploaded {idx + 1}/{n_chunks} chunks", flush=True)

    out = colab_exec_code(
        f"import hashlib\n"
        f"from pathlib import Path\n"
        f"h = hashlib.sha256(Path({remote_path!r}).read_bytes()).hexdigest()\n"
        f"print('REMOTE_SHA256=' + h)\n",
        timeout=60,
    )
    if f"REMOTE_SHA256={sha_local}" not in out:
        raise RuntimeError(f"SHA256 mismatch uploading {local_path}! Expected {sha_local}, got: {out}")
    print(f"[Upload Verified] SHA256={sha_local[:16]}...", flush=True)


def download_file_chunked(remote_path: str, local_path: Path, chunk_bytes: int = 1500000):
    local_path.parent.mkdir(parents=True, exist_ok=True)
    meta = colab_exec_code(
        f"import hashlib\n"
        f"from pathlib import Path\n"
        f"b = Path({remote_path!r}).read_bytes()\n"
        f"print('META', len(b), hashlib.sha256(b).hexdigest())\n",
        timeout=120,
    )
    size = 0
    sha_remote = ""
    for line in meta.splitlines():
        if line.startswith("META "):
            _, s_str, sha_remote = line.strip().split()
            size = int(s_str)
            break
    if size <= 0:
        raise RuntimeError(f"Failed reading remote metadata for {remote_path}: {meta}")

    n_chunks = (size + chunk_bytes - 1) // chunk_bytes
    print(f"[Download] {remote_path} ({size/(1024*1024):.2f} MB) -> {local_path} in {n_chunks} chunks...", flush=True)

    buf = bytearray()
    for idx in range(n_chunks):
        off = idx * chunk_bytes
        out = colab_exec_code(
            f"import base64\n"
            f"with open({remote_path!r}, 'rb') as fp:\n"
            f"    fp.seek({off})\n"
            f"    d = fp.read({chunk_bytes})\n"
            f"print('B64_START:' + base64.b64encode(d).decode('ascii') + ':B64_END')\n",
            timeout=120,
        )
        s = out.find("B64_START:")
        e = out.find(":B64_END")
        if s < 0 or e < 0:
            raise RuntimeError(f"Chunk {idx} markers missing!")
        b64_str = out[s + 10 : e].replace("\n", "").replace("\r", "").strip()
        buf.extend(base64.b64decode(b64_str))

    sha_local = hashlib.sha256(buf).hexdigest()
    if sha_local != sha_remote:
        raise RuntimeError(f"Download SHA256 mismatch: {sha_local} != {sha_remote}")
    local_path.write_bytes(buf)
    print(f"[Download Verified] {local_path} ({len(buf)/(1024*1024):.2f} MB)", flush=True)


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "push"
    if mode == "push":
        tar_p = Path("/tmp/yonglian_gsplat_webp.tar")
        upload_file_chunked(tar_p, "/content/gsplat_work/yonglian_gsplat_webp.tar")
        out = colab_exec_code(
            "import subprocess\n"
            "from pathlib import Path\n"
            "Path('/content/gsplat_work/raw_webp').mkdir(parents=True, exist_ok=True)\n"
            "subprocess.run(['tar', '-xf', '/content/gsplat_work/yonglian_gsplat_webp.tar', '-C', '/content/gsplat_work/raw_webp'], check=True)\n"
            "print('EXTRACTED_OK', len(list(Path('/content/gsplat_work/raw_webp').rglob('*.webp'))))\n",
            timeout=120,
        )
        print(out.strip(), flush=True)
    elif mode == "pull":
        out = colab_exec_code(
            "import subprocess\n"
            "subprocess.run(['tar', '-czf', '/content/gsplat_work/out_3dgs_bundle.tar.gz', '-C', '/content/gsplat_work/out_3dgs', "
            "'yonglian_park_real_3dgs.splat', 'splat_manifest.json', 'renders'], check=True)\n"
            "subprocess.run(['gzip', '-1', '-c', '/content/gsplat_work/out_3dgs/yonglian_park_real_3dgs.ply'], "
            "stdout=open('/content/gsplat_work/yonglian_park_real_3dgs.ply.gz', 'wb'), check=True)\n"
            "print('PACKED_RESULTS_OK')\n",
            timeout=180,
        )
        print(out.strip(), flush=True)
        bundle_local = Path("/tmp/out_3dgs_bundle.tar.gz")
        download_file_chunked("/content/gsplat_work/out_3dgs_bundle.tar.gz", bundle_local)

        extract_tmp = Path("/tmp/out_3dgs_extracted")
        extract_tmp.mkdir(parents=True, exist_ok=True)
        subprocess.run(["tar", "-xzf", str(bundle_local), "-C", str(extract_tmp)], check=True)

        splat_dir = ROOT / "web/public/assets/splats"
        splat_dir.mkdir(parents=True, exist_ok=True)
        (extract_tmp / "yonglian_park_real_3dgs.splat").replace(splat_dir / "yonglian_park_real_3dgs.splat")
        manifest_bytes = (extract_tmp / "splat_manifest.json").read_bytes()
        (splat_dir / "splat_manifest.json").write_bytes(manifest_bytes)
        (ROOT / "evidence/sfm_2026/real_3dgs_report.json").write_bytes(manifest_bytes)

        renders_dst = ROOT / "renders/2026_gsplat"
        renders_dst.mkdir(parents=True, exist_ok=True)
        for rp in (extract_tmp / "renders").glob("*.jpg"):
            rp.replace(renders_dst / rp.name)

        ply_gz_local = Path("/tmp/yonglian_park_real_3dgs.ply.gz")
        download_file_chunked("/content/gsplat_work/yonglian_park_real_3dgs.ply.gz", ply_gz_local)
        ply_dst = ROOT / "assets/gsplat_2026/yonglian_park_real_3dgs.ply"
        ply_dst.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["gunzip", "-c", str(ply_gz_local)], stdout=open(ply_dst, "wb"), check=True)
        print(f"[All 3DGS Deliverables Installed] .splat -> {splat_dir}, .ply -> {ply_dst}, renders -> {renders_dst}", flush=True)


if __name__ == "__main__":
    main()

#!/usr/bin/env bash
# Both outputs must originate in the same audited full field. Do not publish
# the partial directory until all child processes and the consistency check pass.
set -euo pipefail
cd "$(dirname "$0")/../.."
P=pipeline_2026/puregs
W=.runtime/puregs
PY="$W/.venv/bin/python"
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
ROOT="$(realpath "${1:?Model root required}")"
DEST="$(realpath -m "${2:?Staging directory required}")"
test -s "$ROOT/trained/field.json"
mkdir -p "$DEST"
"$PY" -u "$P/stream.py" "$ROOT/trained" "$DEST" >"$ROOT/stream.log" 2>&1 &
tiles=$!
"$P/local_gpu.sh" "$P/measure.py" "$W" "$ROOT/trained" "$ROOT/val" --depth >"$ROOT/measure.log" 2>&1
"$P/local_gpu.sh" "$P/fuse.py" --root "$ROOT" --interval "${FUSE_INTERVAL:-1}" --voxel "${TSDF_SIZE:-.24}" --slabs "${TSDF_SLABS:-3}" >"$ROOT/fuse.log" 2>&1
"$PY" -u "$P/surface.py" "$ROOT" "$DEST" >"$ROOT/surface.log" 2>&1
"$PY" -u "$P/terrain.py" "$ROOT" "$DEST" >"$ROOT/terrain.log" 2>&1
wait "$tiles"
"$PY" - "$DEST" "$ROOT" <<'PY'
import json,sys,hashlib
from pathlib import Path
dist,root=map(Path,sys.argv[1:])
stream,surface,site=[json.loads((dist/(name+'.json')).read_text()) for name in ('stream','surface','site')]
audit=json.loads((root/'val/audit.json').read_text())
assert stream['steps']==audit['steps']==30000
assert not stream['test'] and not surface['test']
assert audit['gaussians']==stream['gaussians']==stream['count'][2]
assert all(stream['gaussians']==v['gaussians'] for v in surface['volumes'].values())
assert all(v['steps']==stream['steps'] for v in surface['volumes'].values())
assert surface['glb_sha256']==site['survey']['surface_sha256']
assert len(site['pois'])==106
print('Completed',stream['gaussians'],'GS',surface['triangles'],'triangles',site['survey']['measured_nodes'],'measured nodes')
PY

#!/usr/bin/env bash
# A single processing command can consume completed flight segments while the
# native extractor is decoding the next recording. Never process partial files.
set -euo pipefail
cd "$(dirname "$0")/../.."
D=.runtime/puregs/dec17
P=pipeline_2026/puregs
python=.runtime/puregs/.venv/bin/python
export OMP_NUM_THREADS=4 OPENBLAS_NUM_THREADS=1
test -s "$D/inventory.json"
"$python" -u "$P/december_sfm.py" "$D" extract --groups air --threads 4
for code in 0025 0026 0031 0032 0050 0051;do
  timeout 3600 bash -c 'until test -s "$1"; do sleep 5; done' _ "$D/$code.json"
  "$python" -u "$P/december_sfm.py" "$D" extract --groups "$code" --threads 5
done
"$python" -u "$P/december_sfm.py" "$D" match --threads 9
"$python" -u "$P/december_sfm.py" "$D" map --threads 8

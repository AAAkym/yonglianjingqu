#!/usr/bin/env bash
set -euo pipefail
cd /content/puregs
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 MAX_JOBS=2
export PATH=/content/puregs/.venv/bin:$PATH
export TORCH_CUDA_ARCH_LIST="$(.venv/bin/python -c 'import torch;print("%d.%d"%torch.cuda.get_device_capability())')"
export PYTORCH_ALLOC_CONF=expandable_segments:True
if [[ -n "${VR_KERNEL_SHA256:-}" ]];then
  exec .venv/bin/python -u kernel_cache.py run quality.py --blocks "$@"
fi
exec .venv/bin/python -u quality.py --blocks "$@"

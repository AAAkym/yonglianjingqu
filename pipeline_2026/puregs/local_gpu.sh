#!/usr/bin/env bash
# Local restoration uses a project environment for both PyTorch and the host
# compiler against recent GCC. No system package or other runtime is changed.
set -euo pipefail
cd "$(dirname "$0")/../.."
work="$PWD/.runtime/puregs"
export CUDA_HOME="$work/.cudabuild/lib/python3.12/site-packages/nvidia/cu13"
export PATH="$work/.venv/bin:$CUDA_HOME/bin:$PATH"
export LD_LIBRARY_PATH="$CUDA_HOME/lib:${LD_LIBRARY_PATH:-}"
export TORCH_EXTENSIONS_DIR="$work/torch_ext135"
export MAX_JOBS=3 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
export PYTORCH_ALLOC_CONF=expandable_segments:True
if [[ ! -e "$CUDA_HOME/lib/libcudart.so" ]];then
  ln -s libcudart.so.13 "$CUDA_HOME/lib/libcudart.so"
fi
export TORCH_CUDA_ARCH_LIST="$(python -c 'import torch;print("%d.%d"%torch.cuda.get_device_capability())')"
exec python -u "$@"

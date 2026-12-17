#!/usr/bin/env bash
# The dedicated registry also keeps other runtimes out of CLI session resolution.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
work="$PWD/.runtime/puregs"
mkdir -p "$work"
cli=/home/wang/.local/bin/colab
registry="$work/sessions.json"
exec 9>"$work/allocate.lock"
flock -n 9 || exit 2
if grep -qs 'yonglian-vr-gs' "$registry" "$HOME/.config/colab-cli/sessions.json"; then
  echo 'Name already allocated. Refusing to overwrite.' >&2
  exit 2
fi
for gpu in A100 H100 L4 G4 T4; do
  echo "$(date -Is) requesting $gpu"
  if timeout 35 "$cli" --config "$registry" new --session yonglian-vr-gs --gpu "$gpu"; then
    echo "Allocated $gpu"
    exit 0
  else
    echo "exit $? ($gpu)"
    if grep -qs 'yonglian-vr-gs' "$registry"; then exit 2; fi
  fi
done
exit 1

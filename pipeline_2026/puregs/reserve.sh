#!/usr/bin/env bash
# Foreground retry process for this active build. Never stop or enumerate sessions.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
dir=.runtime/puregs
mkdir -p "$dir"
exec 8>"$dir/reserve.lock"
flock -n 8 || exit 2
delay=150
while true; do
  if bash pipeline_2026/puregs/allocate.sh; then exit 0; else code=$?; fi
  if [ "$code" = 2 ] || [ "${1:-}" != --retry ];then exit "$code";fi
  echo "$(date -Is) no accelerator yet, retrying in ${delay}s"
  sleep "$delay"
  delay=$((delay*2))
  if ((delay>720));then delay=720;fi
done

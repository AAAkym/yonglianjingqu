#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${PORT:-8765}"

echo "================================================================"
echo " 永联农耕园 · 电影级 3D 智慧景区导览与运营决策系统 (离线实景版)"
echo "================================================================"

if command -v node >/dev/null 2>&1 && [ -f "$ROOT/web/server.mjs" ]; then
  echo "[启动] 本地零依赖三维引擎服务 -> http://127.0.0.1:${PORT}"
  exec node "$ROOT/web/server.mjs" --port "$PORT"
else
  echo "[启动] Python 离线静态服务器 -> http://127.0.0.1:${PORT}"
  cd "$ROOT/web/public"
  exec python3 -m http.server "$PORT" --bind 127.0.0.1
fi

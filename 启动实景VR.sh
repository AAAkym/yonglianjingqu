#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v node >/dev/null;then
  echo '启动需要 Node.js 18 或更高版本。' >&2
  exit 2
fi
for name in guide.js sort-worker.js volume-worker.js stream.json site.json cameras.json surface.json park_gs_collider.glb park.dem.gz tiles/overview.gsz rooms/workshops.glb;do
  if [[ ! -s "web/public/vr/$name" ]];then
    echo "缺少实景发布文件 web/public/vr/$name，请使用完整发布目录。" >&2
    exit 1
  fi
done
if [[ "${1:-}" == "--no-open" ]];then
  shift
  exec node web/pure-server.mjs "$@"
fi
exec node web/pure-server.mjs --open "$@"

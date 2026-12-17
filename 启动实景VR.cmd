@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo 启动需要 Node.js 18 或更高版本。
  pause
  exit /b 2
)
for %%F in (guide.js stream.json site.json cameras.json surface.json park_gs_collider.glb park.dem.gz tiles\overview.gsz rooms\workshops.glb) do (
  if not exist "web\public\vr\%%F" (
    echo 缺少实景发布文件 %%F，请使用完整发布目录。
    pause
    exit /b 1
  )
)
node web\pure-server.mjs --open %*
if errorlevel 1 pause

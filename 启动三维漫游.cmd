@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
set PORT=8765
echo ================================================================
echo  永联农耕园 · 电影级 3D 智慧景区导览与运营决策系统 (离线实景版)
echo ================================================================
where node >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%"
  node "%~dp0web\server.mjs" --port %PORT%
) else (
  start "" "http://127.0.0.1:%PORT%"
  cd /d "%~dp0web\public"
  python -m http.server %PORT% --bind 127.0.0.1
)

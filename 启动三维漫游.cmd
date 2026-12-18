@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0web"
where node >nul 2>nul
if errorlevel 1 (
  echo 请先安装 Node.js 24，然后重新打开本文件。
  pause
  exit /b 1
)
echo 永联智导 · 当前浏览器可以查看地图、三维和实景讲解。关闭新启动的服务窗口将停止本机预览。
node server.mjs --port 8790 --open
if errorlevel 1 pause

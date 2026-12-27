@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo 请安装 Node.js 22 或更高版本后重试。
  pause
  exit /b 1
)
node web\scripts\start-gaussian.mjs %1
if errorlevel 1 pause

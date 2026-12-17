@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -File "%~dp0tools\guide-key.ps1" -Replace
if errorlevel 1 pause

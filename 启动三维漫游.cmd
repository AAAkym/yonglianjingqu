@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
set "BL=%~dp0.runtime\blender-4.5.18-windows-x64\blender.exe"
if not exist "%BL%" if defined BLENDER_PATH set "BL=%BLENDER_PATH%"
if not exist "%BL%" for %%B in (blender.exe) do if not "%%~$PATH:B"=="" set "BL=%%~$PATH:B"
if not exist "%BL%" if exist "%ProgramFiles%\Blender Foundation\Blender 4.5\blender.exe" set "BL=%ProgramFiles%\Blender Foundation\Blender 4.5\blender.exe"
if not exist "%BL%" (
 echo 没找到 Blender 4.5 LTS。请安装该版本或将 BLENDER_PATH 指向 blender.exe 后重试。
 echo 也可以直接打开离线导览或查看 renders\final 下的渲染图。
 pause
 exit /b 1
)
if not exist "永联农耕园.blend" goto problem
for %%S in ("永联农耕园.blend") do if %%~zS LSS 1024 (
 echo 主工程只有一个 Git LFS 指针。请在克隆目录执行 git lfs pull，再重新启动。
 if /i "%~1"=="--check" exit /b 1
 pause
 exit /b 1
)
if not exist "blender\walk.py" goto problem
if not exist ".runtime\profile" mkdir ".runtime\profile"
if not exist ".runtime\temp" mkdir ".runtime\temp"
set "BLENDER_USER_CONFIG=%~dp0.runtime\profile"
set "TEMP=%~dp0.runtime\temp"
set "TMP=%TEMP%"
set "PYTHONUTF8=1"
if not exist "%BLENDER_USER_CONFIG%\userpref.blend" (
 "%BL%" -b --factory-startup --python-exit-code 1 -P "blender\profile.py"
 if errorlevel 1 goto problem
)
if /i "%~1"=="--check" (
  "%BL%" -b --factory-startup --disable-autoexec "永联农耕园.blend" --python-exit-code 1 -P "tools\native_audit.py"
  if errorlevel 1 exit /b 1
  exit /b 0
)
set "YL_PRESENT=1"
echo 正在加载三维园区。1 步行　2 跟随　3 航拍　M 地图　V 切换光追　Esc 退出漫游。
start "永联农耕园" "%BL%" --disable-autoexec "永联农耕园.blend" --python "blender\walk.py"
exit /b 0
:problem
echo 文件缺失或启动失败。请将完整项目解压到可写目录，并查阅 README.md。
pause
exit /b 1

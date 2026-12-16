# 永联 · 苏州江南农耕文化园

基于园区导览 PDF、航拍视频和牛岛参考照片制作的 **Blender 三维漫游原型**。可在同一场景中步行、跟随游客、跨桥和俯瞰园区。浏览器入口提供定点全景、渲染图和原片对照。建模与实时交互使用 Blender，全程不依赖 Three.js。

[先看当前完成度和下一步需求](docs/当前状态与下一步.md) · [产品需求](docs/产品需求文档.md) · [实景调研与补拍](docs/实景调研与补拍清单.md) · [来源与许可](docs/素材来源与许可.md)

![开场机位 A00 的 Cycles 渲染，牛岛、风车与摩天轮](renders/final/A00.png)

*上图为模型渲染。可与[参考原照](assets/scene.jpg)对照。视口快速模式的光影和植被细节与 Cycles 成图有差异。*

## 怎样下载并走进园区

1. 安装 [Blender 4.5 LTS](https://www.blender.org/download/lts/4-5/)、[Git](https://git-scm.com/downloads) 和 [Git LFS](https://github.com/git-lfs/git-lfs)。本项目在 Windows 和 Blender 4.5.18 LTS 上验证。Blender 安装程序和本机缓存未随仓库分发。
2. 在可写的目录中克隆仓库。三个 Blender 工程和两个视频通过 Git LFS 保存。若只下载了源码 ZIP，务必检查大文件是否完整。
3. 在项目根目录双击 **启动三维漫游.cmd**。开场后按 `2` 看见游客，按住 `W` 走上白拱桥。在桥上松开按键，按 `1` 原地看风景，再按 `2` 继续走。打开地图可直接定位其他地点。

```powershell
git lfs install
git clone https://github.com/AAAkym/yonglianjingqu.git
Set-Location yonglianjingqu
git lfs pull
git lfs fsck
.\启动三维漫游.cmd --check
```

启动器在项目内使用独立的 Blender 配置目录。自定义安装位置可在 PowerShell 中把 `$env:BLENDER_PATH` 设为本机 `blender.exe` 的完整路径，再运行 `.\启动三维漫游.cmd`。只想改模型时可直接打开 [永联农耕园.blend](永联农耕园.blend)。也可在其文本编辑器中审阅内嵌的 `walk.py`，按 `Alt + P` 进入漫游。

| 操作 | 效果 |
|---|---|
| `1` / `2` / `3` | 第一人称步行 / 可见游客跟随 / 所选景点的预设航拍 |
| `W A S D` 或方向键，`Shift`，`Q E` | 移动、加速、转向 |
| 按住左键拖动，滚轮，航拍时右键拖动 | 环顾或环绕、缩放、平移 |
| `M`，`J K` | 地图点选、切换地点。地图跳转会直接改变位置 |
| `F`，`R` | 全园总览、回到开场 |
| `V`，`H`，`Esc` | 切换 Cycles 预览、显隐帮助、关地图或退出漫游 |

## 哪些内容可以验收

| 入口 | 当前范围 |
|---|---|
| [主工程](永联农耕园.blend) · [控制代码](blender/walk.py) | 可编辑的全园模型，12 个落点，三视角，桥面高度和通行约束。主工程含 60 个摄影机，106 个图例编号的处理方式见[资产表](docs/模型资产对照.csv) |
| [打开离线导览.html](打开离线导览.html) | 下载后用本地 Chrome 或 Edge 打开。60 张渲染图、12 个定点全景、地图与实拍对照。网页中不能自由步行 |
| [32 秒 MP4](永联农耕园·漫游.mp4) · [样片分镜](renders/样片镜头表.json) | 早期 9 镜头无声样片，1920 × 1080，24 fps。仅用于画面预览 |
| [动画工程](永联农耕园·成片工程.blend) · [新版分镜](renders/镜头表.json) | 16 镜头、50 秒可编辑时间轴，尚未输出完整新版影片 |
| [原片及抽帧](evidence/flight/) · [PDF 与地图数据](evidence/map/) · [点云](evidence/sfm/) | 原始视频、77 张定时抽帧、完整地图、图上坐标和局部重建材料。稀疏点云工程含 108 个相机机位对应的实拍帧 |
| [项目手册](docs/项目手册.html) · [航拍图册](docs/航拍对照图册.html) | 适合下载后离线查看。外部调研网站需要联网 |

**当前限制。** 步行可由键鼠持续控制。地图选点自动寻路、跟随人物的平滑升降、全程无剪辑实操录屏、全路线性能验证仍待完成。局部点云还未统一到实测坐标。桥宽、建筑立面、树木位置与部分设施含推定。没有接入实时客流或设备状态，模型不能用来判定现场通行条件。

## 复核与重新生成

- [主工程结构](evidence/validation/master.json) 和 [窗口交互](evidence/validation/native.json) 分别检查贴图内嵌、摄影机、模拟按键和桥面通行。窗口脚本用 Blender 的事件模拟接口，仅在专门的测试进程内运行。
- [路线采样](evidence/validation/routes.json) 和 [闭环测试](evidence/validation/continuous-route.json) 验证模型可达性。测试生成的路径尚未接入面向游客的控制器。
- [离线浏览器记录](evidence/validation/browser.json) 检查本地页面、全景、手册和视频。回读截图产生的性能警告和关停视频时取消的请求单独记录。
- [技术调研](evidence/tech/技术选型调研.md) 记录影像匹配方法和开源工具。场景生成器位于 [blender](blender/)，地形、障碍和地标参数位于 [blender/data](blender/data/)。

以下是开发者可选命令。通过启动器漫游无需另装 Python。离线页面测试使用 Python Playwright 和本机 Chrome，重建手册使用 Python-Markdown。测试工具会更新对应验收记录。

```powershell
python -X utf8 -B tools/acceptance.py
python -X utf8 -B tools/route_loop.py
python -X utf8 tools/gallery.py
python -X utf8 tools/handbook.py
python -X utf8 -B tools/offline_check.py
```

已将 Blender 加入 PATH 时，可从根目录试渲染一个机位到 `renders/preview`。如需从源码重建，请在工程副本中执行第二条命令，它会同时更新 `blender/data/model.json`。已经手工调整过的主工程请独立保存。

```powershell
blender -b --factory-startup "永联农耕园.blend" --python-exit-code 1 -P blender/build.py -- --reuse --views A00 --folder preview --samples 8 --width 960
blender -b --factory-startup --python-exit-code 1 -P blender/build.py -- --save --pack --output "永联农耕园-重建.blend"
```

## 资料使用

发布内容包括委托人同意公开的原始素材、抽帧、点云及本项目文件。原地图的微信预览截图未单独收录，保留完整 PDF 和两份整页渲染。各项资料的后续使用范围见[素材来源与许可](docs/素材来源与许可.md)。

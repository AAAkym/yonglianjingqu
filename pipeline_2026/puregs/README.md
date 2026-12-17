# 永联实拍高斯导览

## 离线运行

完整的实景分支含浏览器代码、分区高斯、地形、双工坊和 Draco 解码器。启动只需 Node.js 18 及以上版本和支持 WebGL 2 硬件加速的浏览器。首次加载和切换视点会持续解码附近分块，等清晰度稳定后再看细节。所有常规导览、规划、工坊和运营推演都可断网使用。

在项目根目录执行 `bash 启动实景VR.sh`，Windows 用 `启动实景VR.cmd`。默认监听 `127.0.0.1:8769`。需要指定端口或不自动弹窗时用 `bash 启动实景VR.sh --no-open --port 8870`。服务器只提供实景分发目录和本地解码器。按 Ctrl+C 退出。

| 体验 | 建议操作 | 证据边界 |
| --- | --- | --- |
| 实拍鸟瞰和低空 | 拖动环顾，右键平移，滚轮拉近，V 尝试降落或升空，WASD 接管，Q 和 E 调高度 | 只有存在连续碰撞面的区域允许落脚。空洞和未拍到的背立面会影响近地观感 |
| 作坊街引流 | 从热门区打开推荐，查看详情，发起导航，进入豆腐坊或酒坊，查看工艺和价目后出门 | 进店计数是本机页面事件。进出时如街口缺少地面支撑，回到该处航拍机位 |
| 费用与时间 | 在 AI 规划输入“2 小时，预算 200 元，带一个 1 米 1 的孩子”，查看明细并开始领航 | 离线规则可独立运行。票价和身高条件以现场为准。可选模型调用和研学平台同步需要用户主动发起 |
| 坡度和林荫 | 比较白拱桥和木栈桥路线，选择室内停靠点 | 冠层投影用来估计遮蔽。未测路段保留缺测标记或导览参考值，不可当作无障碍通行认证 |
| 团队调度 | 在运营态模拟拥堵、封桥、设施关闭和六队分流，再切回游客态看改道 | 演示模拟态。浏览器同源存储用于本机联动，未接入实时闸机或客流传感器 |

## 随版本交付的证据

下列实测对应模型 `5d1ff3484e3aac86caf1983e318e5c7f9c40274e3ce0ac54c621a52a9557116f`。可直接打开本地 [六组对照](../../evidence/validation/puregs/calibrated-30k/album/index.html) 进行同步缩放、原像素查看。图册和原图均在应用服务目录外。

- 从 [1,500 个视频机位](../../evidence/validation/puregs/capture.json) 的 1920×1080 原始画幅出发，加入六张 2000×1500 的分区照片，照片以 4 倍权重参与训练。HEVC 采用 CRF 16、GOP 30，实测约 410 MiB。[传输质量](../../evidence/validation/puregs/transfer.json) 的 PSNR 中位数为 38.19 dB。
- 30,000 步后保留 7,796,909 个有效高斯。[十个原视频和六个高清机位](../../evidence/validation/puregs/calibrated-30k/album/scores.json) 全画幅无掩膜对照，WebGL 最低 29.67 dB，高清组最低 30.19 dB，CUDA 最低 29.70 dB。这些都是训练视角。[整条航线另测](../../evidence/validation/puregs/calibrated-30k/flight-audit.json) 使用 HEVC 后的视频输入，1,506 个机位中有 260 个达到 28.5 dB，普通机位中位数为 27.14 dB。
- 透明碰撞网格有 3,107,980 个三角形。全园体素宽 0.24 m，桥区细化到 0.09 m。每个保留的体素至少有 3 个机位支持。白拱桥与木栈桥的重建起伏分别为 1.172 m、0.307 m。[双向步行、护栏与封桥](../../evidence/validation/puregs/calibrated-30k/review/bridges.json) 通过了自动测试。
- [路网](../../web/public/vr/site.json) 含 106 处 POI、131 个节点、280 条边。其中 67 个节点有融合高程，121 个有树冠分析，64 个同时有坡度和林冠。尚未达到 104 个双观测节点。[遥测拟合](../../evidence/validation/puregs/metric.json) 的水平残差中位数 5.78 m，相对高度残差中位数 0.43 m。坐标为园区米制近似配准，缺少逐点实地测量，不能宣称全园像素级吻合。
- [解压后独立走查](../../evidence/validation/puregs/calibrated-30k/review/extracted-walkthrough.json) 覆盖 33 项业务和碰撞行为。已提供 WebXR 入口，尚未进行实体头显验收。

在 RTX 4060 Laptop、1920×1080、全精度模式下，每个运动场景各测 12 秒。[逐帧记录及测量口径](../../evidence/validation/puregs/calibrated-30k/performance/performance.json) 含帧时间、排序延迟和加载情况。低空运河有偶发慢帧。

| 场景 | 平均 FPS | P95 帧时，毫秒 |
| --- | ---: | ---: |
| 全园鸟瞰 | 59.25 | 16.8 |
| 导航 | 60.00 | 16.7 |
| 作坊街 | 60.00 | 16.7 |
| 远景 | 59.75 | 16.8 |
| 低空运河 | 55.01 | 33.3 |

## 复验

所有命令从项目根目录运行。Python 3.11 或以上的标准库即可重算分块、模型、碰撞、DEM、室内和对照图的文件校验值，并检查历史测试报告是否指向同一份数据。该命令不启动浏览器。

```bash
python3 pipeline_2026/puregs/check_release.py
```

重新跑浏览器和碰撞测试需要开发依赖、Node.js 20 以上、桌面 Chrome 或 Chromium 和可用的硬件加速。可用 `CHROME_PATH` 指定可执行文件。保留原始验收记录，将复测内容写入临时目录。

```bash
npm ci --prefix web
npm run build:vr --prefix web
npm run test:vr --prefix web
out=.runtime/puregs/review
mkdir -p "$out"
node web/scripts/bridge-pure.mjs web/public/vr "$out/bridges.json"
node web/scripts/accept-pure.mjs web/public/vr "$out/walk"
PROFILE_QUALITY=full PROFILE_SECONDS=12 PROFILE_MODES=full,route,workshop,skyline,canal \
  node web/scripts/performance-pure.mjs web/public/vr "$out/performance"
```

## 重建管线

应用可独立运行。重新训练需要有权使用的原片、显卡和相机标定。原片、补拍手机照片、云端会话、模型缓存与训练快照不纳入公开版本。数据处理使用项目虚拟环境，见 [实测 Python 包版本](requirements.txt)。本机还使用 ffmpeg、g++、OpenMP、CUDA 13 和 Blender。部分脚本默认读取原始采集目录，可通过 `--raw` 或 `--source` 指向素材盘。

1. [prepare.py](prepare.py) 依据运动视差、航向、拉普拉斯清晰度和基准机位生成抽帧清单。打包后由 [decode.py](decode.py) 逐帧无缩放解码，[verify_capture.py](verify_capture.py) 对原视频抽检或逐帧比较。云端仅通过独立的 `yonglian-vr-gs` 注册表传输，按块校验 SHA-256。
2. [sfm.py](sfm.py) 联合视频及高清相机并建立回环。[anchor.py](anchor.py) 的锚定模式额外依赖采集机已有的 `.runtime/alignment` 特征库与稀疏模型。[register.py](register.py) 用 RANSAC 和加权 Umeyama 配准，[recover.py](recover.py) 复核缺失机位。用于本次训练的标定结果保存在 [views.json](../../evidence/validation/puregs/views.json)，空间基准冻结在 [control](control)。
3. [stereo.py](stereo.py) 和 [seed.py](seed.py) 生成公制种子。[train.py](train.py) 使用 packed gsplat、绝对梯度致密化、Mip 滤波、曝光仿射和各向异性约束。深度候选还用了 [Depth Anything V2 Small](https://huggingface.co/depth-anything/Depth-Anything-V2-Small-hf) 在本地生成的相对深度，经多视图标定后只用于初始化。[quality.py](quality.py) 接续检查点并记录采样次数，[depth_tracks.py](depth_tracks.py) 提供实拍多视图深度约束。
4. [fuse.py](fuse.py) 直接从同一模型渲染 RGB+ED，[tsdf.cpp](tsdf.cpp) 融合以米计的相机 Z 深度，[surface.py](surface.py) 执行 Marching Cubes 和减面。[terrain.py](terrain.py) 计算地面和林冠，并区分局部观测、路线估值及缺测。在小内存设备上可按不重叠区间处理，或用 `--mapped --resident-mib 7168` 将超出内存预算的块写入临时文件。
5. [stream.py](stream.py) 输出三层分块，[publish.py](publish.py) 逐一检查模型、网格和高程场。[室外引擎](../../web/src/pure/field.js) 直接投影高斯协方差，以 Worker 排序并按需加载。室内由 [indoors.py](indoors.py) 提取现有烘焙房间，外观模型与碰撞体分离。
6. [joint_fit.py](joint_fit.py) 和 [street_audit.py](street_audit.py) 支持独立补拍复验。只有同一模型上完整 4K 画幅在 CUDA、WebGL 均达到门槛的街景机位才会列入可选列表。本次航拍版未嵌入私人补拍影像。

从完整训练结果重算分发数据时，`run/trained` 须包含 `field.pt`、`field.json` 和 `park.npz`，采集工作区须保留基准原帧。运行 `bash pipeline_2026/puregs/reconstruct.sh run output`。在发布前以 `python3 pipeline_2026/puregs/publish.py --check output` 校验模型，再用上面的 Playwright 命令指向 `output` 复验。开发环境和影像缺失时只运行已交付资产的离线校验。

## 按节点核验坡度与林冠

[航拍版路网观测图](../../evidence/validation/puregs/calibrated-30k/roads/index.html) 可以下载后直接在浏览器中打开。将同目录的 [缺测点位清单](../../evidence/validation/puregs/calibrated-30k/roads/缺测点位.csv) 放在旁边，页面中的下载按钮即可离线使用。按桥名、节点编号或景点名称搜索，各点分别列出坡度来源、树冠投影和主场高程。零度坡、零覆盖与缺测分开记录。两个室内节点和只有接近段坡度的点不计入双项观测数。

```bash
out=.runtime/puregs/review
python3 pipeline_2026/puregs/coverage_report.py web/public/vr/site.json "$out/roads"
node web/scripts/coverage-pure.mjs web/public/vr/site.json "$out/roads" "$out/road-qa"
```

需要精细复测时，在融合阶段增加 `--nodes`，随后用 `node_detail.py <模型目录> prepare` 计算 10 厘米局部体积的地表，再用 `terrain.py <模型目录> <分发目录> --node-detail` 更新观测。对另一航次单独执行同样的标定、训练和融合后，`--survey-work` 与 `--registration` 可指定该航次的模型目录和公制配准记录。跨航次只补缺测属性，始终保留主场的碰撞高度。照片匹配与三角测量的独立复核不计入高斯深度观测。地图和清单不包含室外实景素材。

联合训练可在 `joint_fit.py` 使用 `--clean-rays --full-lens --packed-adam`。原始传感器投影和图像像素尺寸保持不变，前向筛选后只分配入选高斯的梯度，持续保存完整的浮点参数和优化器状态。对应的 CUDA 数值一致性测试在 `test_training.py`。

[CUDA 体素融合试验](tsdf_device.py) 与 [参考 CPU 实现](tsdf.cpp) 使用相同的投影、截断范围和逐视角计数。执行 `test_device.py` 可对照空深度、桥区和全园两种分辨率的小型数值样例。三项一致性测试通过，公开版的碰撞体仍使用 CPU 融合结果。补拍联合训练、整园 GPU 融合及其性能不计入本版验收。

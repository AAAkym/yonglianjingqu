# 江南农耕文化园 · 离线导览与调度

在本目录运行。已构建版只需 Node.js 和支持 WebGL2、半浮点渲染目标的浏览器。推荐开启硬件加速的 Chrome。

- Linux 双击或执行 `./start.sh`。Windows 双击 `start.cmd`。
- 手动启动用 `node server.mjs --port 8765`。默认只监听本机回环地址，按 Ctrl+C 关闭。请通过 HTTP 打开，浏览器的 file 协议无法直接读取数据和解码器。
- 修改源码或上游 WebP 后运行 `npm run build`。构建使用本地 esbuild，复制 PBR WebP 和 Three 自带的 Draco 解码器。现成的 public 目录可直接用静态服务器托管。首次安装开发依赖可用 `npm ci`，已构建版无需安装依赖。

## 操作

拖动环绕，右键平移，滚轮向鼠标处缩放。点击「步行」回到原地，WASD 或方向键行走，Shift 加快，拖拽环顾，双击画面可锁定鼠标。Esc 隐藏或恢复 UI，锁定鼠标时浏览器会先处理解锁。声音需点击扬声器启用。

点击「找景点」或空间标签查看价格、定位依据和三条路线。沿高程图移动可联动场景。选择「导航前往」自动步行，方向键可接管。切换俯瞰保留站位，点击「立即前往（安全落点）」才会换到目标通行节点。工坊步入预览是一段可中断的独立镜头，访客站位维持原处。三段演示和八个标定机位在「演示」中。

「AI 行程」默认在本地运行，选填兼容 OpenAI 的模型地址、模型名和密钥后，先显示本地方案，再尝试模型排序。远程仅允许 HTTPS，本机支持 HTTP。只发送需求和公共点位清单，密钥只在页面内存中使用。网络超时或返回无效时保留原方案。费用和可通行性始终由本地计算。没有身高依据时不推定儿童免票，条件行程明确标出免票前提。

B 端热力、窄桥人数、班级与发券核销均为本页演示。6 个班每班 50 人，按 1.05 m/s 与 42 秒队尾时间计算桥面重叠人数。模拟时钟按 60 倍速循环。封闭桥梁会同时影响本页游客规划。票务、支付、客流和商户系统未接入。

## 数据与模型

唯一空间契约为 `public/data/park_spatial_contract.json`。构建只读。道路使用已给出的方向，12 座桥的几何半段补齐反向通行。最大坡度读取桥梁的 `max_slope_deg`，当前白拱桥为 26.3°，木栈桥为 3.9°。西门入口广场与桥头坐标重叠，短连接被标记为禁止推车，严格平坡模式保留这一限制。遮荫按路段树冠比例、当前太阳方向和廊下标记估算。路线长度与时间使用契约路网，实际现场与局部避障会有差异。

服务器自动发现 `public/assets/models/` 下的以下分块。新增分块后刷新页面。静态托管需重建目录清单。

- `park_terrain_water_bridges.glb`
- `park_workshops_indoors.glb`
- `park_landmarks_rides.glb`
- `park_zones_foliage_skyline.glb`

缺失分块独立使用程序化预览。左下角显示已装载分块数量。预览不代表正式建模或烘焙结果。优先读取 `assets/probes/<probe_id>.hdr`，缺少时从当前工坊采集 PMREM。区域烘焙图由 `assets/lightmaps/gi_manifest.json` 的 zones 和坐标加载。带 TEXCOORD_1 的网格可在节点或材质 extras 指定 lightMap、aoMap 文件名，也可按 `<节点名>_lightmap.webp`、`<节点名>_ao.webp` 放在 textures 下。GLB 原生 AO 保留。

## 回归测试

`npm test` 检查连通性、通行限制、费用和错峰峰值。运行 `npm run smoke` 会在随机本机端口启动服务，以 1920×1080 在 GPU Chrome 加载，拒绝外部请求并在首屏加载后切断网络。它会复测八个机位、两间工坊实际进门、四种天气、自动与手动切换、封桥分流、所有路段的扫掠碰撞以及每座桥两侧护栏。结果和截图保存在 `.qa/`，结束自动关闭浏览器及测试服务。Playwright 和 Chrome 默认使用研发机路径，可通过 PLAYWRIGHT_MODULE 和 CHROME_PATH 传入本机绝对路径。显存为 nvidia-smi 整卡已用量，包含其他进程。模型更新后务必重跑，关注报告的 models、fallback、giZones、errors 和 audit 字段。

自动化入口为 `window.__YONGLIAN_APP__`。等待 getState().ready 后可调用以下方法。

- getState()、getPerfMetrics()、auditNavigation()
- setViewMode('fp' | 'god')、setCameraPose(eye, look, fov)、setCleanUI(boolean)
- teleportToNode(nodeId)、teleportToPOI(poiId)、navigateToPOI(poiId, 'balanced' | 'stroller' | 'shade')
- planWithAI(text) 直接调用离线求解器，返回结构化费用、时间与路径
- setWeather('day' | 'sunset' | 'rain' | 'night')、setRole('B' | 'C')、setBridgeClosed(bridgeId, boolean)、triggerDemo(1 | 2 | 3)

坐标一律为 Three.js 世界米制 [x, y, z]。等待 getState().transitioning 变为 false 后采集升降镜头。getPerfMetrics() 记录全帧渲染调用和三角形，反射和阴影刷新帧的数值会更高。

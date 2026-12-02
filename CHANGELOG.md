# 工作日志

最新记录放在最上面。一个可独立复核的步骤对应一条记录，并和该步骤的变更进入同一个 Git 提交。GitHub 远程配置完成后，从分支历史可追溯每条记录。

## 2026-12-02 · 提升车队星舰精细度与清澈日光，重构全生态 9 路新闻抓取

- **英雄模型零减面与法线精度升级**：更新 `tools/prepare_web_scene.py`，对全部 8 辆前景车队、星舰/猎鹰火箭与三类卫星取消 Decimate 减面，保留 Blender 原生高精度平滑曲面，并将 Draco 法线量化由 10-bit 提升至 12-bit（位置保持 15-bit）；重导压缩后 `web/public/scene/campus.glb` 为 25 MB。
- **清澈日光、远方太阳、平滑草坪与真实反光**：在 `web/app/landscape.ts` 与 `web/app/world-map.tsx` 中将 `outdoorSky` 升级为 512×256 晴空 HDR（含太阳光盘核、内日晕与大气散射），新增远方柔和太阳光晕 `makeSunBeacon` 与暖白轮廓补光，大幅推远雾气起点（5600–16500）去除灰闷感；彻底去除草坪颗粒噪点改用平滑渐变绿地；提升汽车车漆清漆、Cybertruck/星舰不锈钢与星链/Starmind 光伏板的真实金属镜面反射。
- **全生态新闻抓取重构**：重写 `web/lib/collector.ts`，补全 7 大公司 42 项展品正则归类词表（补齐 Starmind/Vera Rubin/Kyber Galaxy、Starlink/Direct-to-Cell、Starship/Starbase/Falcon、Grok/Colossus、Neuralink、Boring、X），并接入 NVIDIA Newsroom、NASASpaceflight、SpaceNews、Google News 主题 RSS 等共 9 路免费权威信源，同时支持标题+摘要匹配与发布源去重；在 `web/lib/updates.ts` 补录 2026-12-01 NVIDIA×SpaceX Vera Rubin NVL72 太空算力平台、FCC 100 万颗 Starmind 批复与 Starship V3 进展一手基线，并同步更新 `web/app/credits/page.tsx`。
- **验证**：`npm run typecheck` 与 `npm run build` 均通过；浏览器实测 `http://127.0.0.1:5173/` 确认新光影与平滑草坪生效，点开 `Starmind` 与 `Starlink` 实时展示 6 条含 NVIDIA Newsroom / Space.com / Reuters / Drive Tesla / Teslarati 的最新动态，`最新动态` 聚合 17 家权威来源，零报错。随后推送最新 `main` 至 `origin/main`。

## 2026-12-02 · 接入科幻引力核心加载页与官方开源可变字体

- **科幻引力核心加载页**：新增 `web/app/loading-screen.tsx` 并接入 `web/app/world-map.tsx`，替换原有文字加载条。中央为 3D 经纬线自转能量球体、24 条中心放射光线与双层反向引力环；随 `campus.glb` 真实下载与解析进度，Tesla、SpaceX、xAI、Neuralink、Boring、X 六大公司矢量徽标沿螺旋轨迹依次旋入球心并触发品牌色脉冲波，100% 就绪后柔焦放大平滑退场并卸载 DOM，支持白天/夜间双主题与 `prefers-reduced-motion`。
- **共享官方开源字体**：从本机共享库 `/Users/mingd1n/.local/share/official-tech-fonts/` 引入三套 SIL OFL 1.1 可变 WOFF2 字体至 `web/public/fonts/`（保留许可证于 `web/public/fonts/licenses/`，总计 596 KB，并补录署名至 `web/app/credits/page.tsx`）：`Mozilla Headline` 用于 `ELONOMY` 宽体字标，`Monaspace Krypton` 用于百分比遥测数字与快捷键，`Geist` 用于界面西文排版；在 `web/app/layout.tsx` 预加载核心字体。
- **验证**：`npm run typecheck` 通过；本地 `http://127.0.0.1:5173/` 浏览器实测抓拍加载初始（00%）、中途（85%，含 Logo 螺旋汇入）与就绪退场卸载全过程，三套字体渲染生效且零控制台错误。

## 2026-12-02 · 配置轻量创作技能

- 全局安装创意资源索引 `creative-resource-library`。视觉方向用 frontend-design，UX 问题按需查询 UI/UX Pro Max，动效用 Emil 的 animate，验收沿用 Playwright，动效专项使用 review-animations。
- 来源版本为 Anthropic Skills `6e83444`（仅 frontend-design，Apache 2.0）、UI/UX Pro Max `a242a3e`（MIT，仅查询代码和 CSV）、Emil Skills `cdc447a`（MIT，仅两个动效技能）。保留许可证，把 UI/UX Pro Max 的触发范围收窄为按需查询。
- 核对全局文件和 Playwright 连接。UX 查询和设计系统查询通过。沿用共享字体库及官方文档查询，暂缓重复的设计套件与 MCP。未引入项目运行依赖或下载素材。

## 2026-12-01 · 清理本机路径并推送至 GitHub 公开仓库

- 推送前完成隐私与体积扫描：确认无密钥/Token/凭据泄露，最大跟踪文件为 `web/public/scene/campus.glb`（19.82 MB）。
- 将 `tools/upgrade_semi.py`、`tools/upgrade_x_logo.py`、`tools/upgrade_megapack.py` 中硬编码的本机路径替换为 `bpy.data.filepath`。
- 创建公开 GitHub 仓库 `https://github.com/mingd1n/Elonomy`，绑定 `origin` 远程并推送 `main` 分支完整历史。

## 2026-12-01 · 发布更通透的上下栏

- 原私有站发布成功，对应 Sites 源码 `e1af5cf` 和本地 `main` 的 `b779b8f`。生产构建通过，项目摘要已同步到 Obsidian。[私有预览](https://elonomy-explorer.aglowshark1024.chatgpt.site)

## 2026-12-01 · 让 3D 场景透过上下栏目条

- `web/app/globals.css` 将导航、公司筛选、订阅和周边所在的两条栏都叠到 WebGL 场景上。日间渐变不透明度为 26%–36%，夜间约 46%–50%。仅两条栏使用轻微背景模糊，字和图标保留独立颜色。
- `web/app/world-map.tsx` 将相机视野扩展到上下两条栏后，沿用原来的中央构图。标签留在两栏之间，加载提示、详情和地图按钮使用对应的桌面与手机边距。
- TypeScript 和本地 Chromium 通过。已核对 1440 × 900 的昼夜总览、390 × 844 的手机总览、拖动后标签边界、Megapack 详情、搜索、公司筛选及订阅。手机页面没有横向溢出。

## 2026-11-30 · 发布透明渐变控件

- 本地 `main` 的 `ea02609` 已记录样式和浏览器验收，Obsidian 已同步项目摘要。TypeScript 检查、生产构建均通过，Sites 确认源码 `583c10b` 发布成功，继续使用原站点的所有者访问设置。[私有预览](https://elonomy-explorer.aglowshark1024.chatgpt.site)

## 2026-11-30 · 增强地图控件的透明渐变

- `web/app/globals.css` 为展品标签、悬停提示、地图图标、星舰演示和动态快捷入口设置青蓝到靛紫的半透明渐变。选中、悬停和键盘焦点使用亮色描边。顶部、侧栏和底部的按钮使用同系颜色浅染。动态正文沿用现有阅读底色。渐变由 CSS 绘制，无新增贴图或地图滤镜。
- 本地 Chromium 核对日间屋顶、夜间亮部、390 像素宽的手机布局、Megapack 展品点击、悬停与选中样式、地图按钮可获焦点及订阅入口。没有页面脚本错误，本地开发环境仍会请求缺失的 `/favicon.ico`。

## 2026-11-30 · 发布科幻材质和读者入口

- 以 `main` 的 `d6d2fd0` 为本地交接点，通过 TypeScript 检查和生产构建。Sites 确认源码版本 `68c93dc` 发布成功，访问权限沿用仅站点所有者可用的设置。[打开私有预览](https://elonomy-explorer.aglowshark1024.chatgpt.site)
- 已将当前摘要同步到 Obsidian。仓库尚无 GitHub 远程，修改及工作日志可从本地 `main` 读取。外部登录、收费与商品上架仍待实际接入。

## 2026-11-30 · 打磨科幻材质并加入读者入口

- **材质与灯光**：沿用 `Elonomy-Orbit.blend` 已导出的园区 GLB，为车漆、不锈钢、玻璃和橡胶分别调整粗糙度和反光。星舰和发射架呈现钢材高光。Colossus、Gigafactory 和 Terafab 墙面采用灰色平滑混凝土。调整现有室外环境反射，复用已有贴图和网格。GLB 为 20,782,968 字节，本次无新增模型、贴图或依赖。
- **交互与性能**：地点标签和控制面板改用半透明渐变。总览让可见标签互相避让，完整目录保留产品入口。从 Starbase 德州主台点播星舰升空、分离和助推器回落，使用现有星舰与助推器网格，演示结束复位。卫星沿原轨道缓慢自转。来源等独立页面无需下载园区模型。
- **读者入口**：展品可加入「我的关注」，浏览器本地保存至多三项。底栏增加 ¥5/月含广告与 ¥11/月免广告的方案预览，以及待上架的周边栏目。私有站使用 Sites 的 ChatGPT 登录，X、GitHub、Google 显示待接入。外部登录、跨设备同步、真实订阅扣款、广告投放和商店交易待接入。
- **验证**：TypeScript 通过。本地 Chromium 验证昼夜切换、点播和复位、关注上限与刷新持久化、登录和订阅入口。390 像素宽手机总览首屏显示八个互不重叠的标签，横向无溢出。打开来源页时没有请求 GLB，测试无浏览器错误。

## 2026-11-30 · 启用全产品半透明科幻标签、放大 Megapack 长方体并增强金属光泽

- **全产品半透明科幻 HUD 标签**：在 `web/app/world-map.tsx` 中取消总览仅显示 11 个标签的限制，为场景内全部 31 个已建模产品各生成唯一 1 个标签；在 `web/app/globals.css` 中将 `.marker` 升级为半透明毛玻璃（`backdrop-filter: blur(10px)`）、发光状态点与细描边的科幻 HUD 风格，兼容昼夜双主题。
- **Megapack 放大重做**：通过 `tools/upgrade_megapack.py` 将 `Elonomy-Orbit.blend` 中原先密密麻麻的小柜阵列替换为 **2×6 共 12 台放大版白色长方体 Megapack 电池柜**（含混凝土底座、白色倒角箱体、顶部深灰散热格栅舱与侧门分缝），总览下电池长方体轮廓清晰可辨，重导并压缩 `web/public/scene/campus.glb`（20 MB）。
- **分级真实质感（去塑料感）**：在 `web/app/landscape.ts` 中升级 `outdoorSky` 为带太阳高光核与天际反光带的 HDR 环境贴图，并对汽车、超充桩、星舰/火箭、卫星、Megapack 等英雄展品分级调校低粗糙度清漆与真实金属反射（保持轮胎/橡胶哑光）；同时让工厂（Colossus/Gigafactory/Terafab）、月球、盾构机（Prufrock）与地下隧道（Boring Loop）保持粗糙写实的工业/自然质感。
- **验证**：`npm run typecheck` 通过；在 `http://127.0.0.1:5173/` 强刷验收 31 个半透明科幻标签、2×6 Megapack 长方体造型、车队/星舰/卫星光泽反光、Megapack 侧栏弹出及昼夜切换，零网络/控制台错误。

## 2026-11-30 · 优化旋转流畅度并强化 X 平台立体徽章辨识度

- **X 平台徽章升级**：通过 `tools/upgrade_x_logo.py` 在 `Elonomy-Orbit.blend` 的 `X_Platform` 节点下新增深黑曜石高光圆盘底板（`X_Badge_Backplate`）与金属银外圈（`X_Badge_Bezel`），将 `X` 笔画前移并升级为高对比纯白微自发光材质，底部文字改为深炭黑，解决浅白背景下的隐身问题，重导并压缩 `web/public/scene/campus.glb`。
- **旋转流畅度优化**：在 `web/app/world-map.tsx` 中冻结全部静态展品与地形节点的 `matrixAutoUpdate`（减少每帧 800+ 节点矩阵遍历）；为 Raycast 增加展品级 `Box3` 包围盒两阶段粗筛；在 OrbitControls 拖动/缩放期间动态将渲染像素比由 `1.35` 降至 `1.0`、停止交互 160ms 后自动恢复高清；渲染循环消除每帧 `Vector3` 分配并加入 3D 标签 DOM 写入去重缓存。
- **验证**：`npm run typecheck` 通过；在 `http://127.0.0.1:5173/` 强刷验收，零网络/控制台错误，新版 `X 平台` 黑曜石立体徽章清晰醒目，拖拽旋转响应顺畅。

## 2026-11-30 · 恢复产品写实 3D 质感并根治车队 Z-fighting 闪烁

- **根治车队闪烁**：定位到上一版车体薄壳闪烁源于导出时 Draco 位置量化降至 12-bit 且对车体子网格过度减面导致外壳/玻璃/内衬重合。在 `tools/prepare_web_scene.py` 中恢复 `export_draco_position_quantization=15`、`normal=10`、`texcoord=12`，并对 8 个车队对象启用薄壳保护（跳过 22,000 面以下子网格，仅温和压缩超高面数单体），同时保留 `Megapack` 240 柜体合并与 768px WebP 贴图压缩。重导并压缩后 `web/public/scene/campus.glb` 为 20 MB。
- **保留明亮地壳并恢复产品 3D 质感**：保留 `web/app/landscape.ts` 中简约明亮的浅灰白地壳与清新绿地，还原工业混凝土与金属屋顶的写实风化/粗糙度肌理及深灰沥青对比度；在 `web/app/world-map.tsx` 中提高主日光强度（`2.15 → 2.85`）并适度收紧环境补光（`sky 1.32 → 0.88`、`fill 0.42 → 0.24`），恢复建筑、塔架与车队的明暗反差和厚重立体阴影。
- **验证**：`npm run typecheck` 通过；在 `http://127.0.0.1:5173/` 强刷并拉近前景车队多角度旋转验收，确认全部特斯拉车型无闪烁、无穿模，同时明亮地壳与写实 3D 物体层次兼得。

## 2026-11-30 · 提速 3D 加载、升级简约明亮地貌并补齐 Semi 集装箱拖挂

- **Semi 拖挂与朝向**：通过 `tools/upgrade_semi.py` 在本地 `Elonomy-Orbit.blend` 中将 `Semi` 绕 Z 轴回正至 `0°`，使车头与其他 6 辆车统一朝向 `-Y`（前景镜头方向），落位于 `x=[222.5, 269.5], y=[-520.0, -316.1], z=[1.79, 68.26]`（Robovan 与光伏充电棚之间）。在 `Semi` 节点下以 Blender 几何新增现代白色集装箱拖挂 `Semi_Trailer`（含箱体倒角、侧板分缝、气动侧裙、收起支腿、尾部双轴双胎与尾灯），并升级车头珍珠白涂装与玻璃/灯组材质。
- **3D 加载提速**：升级 `tools/prepare_web_scene.py` 的网页导出逻辑（不修改源稿高模）：导出前将 `Megapack` 下 240 个柜体合并为单网格 `Megapack_Cabinets`，对非地表/非挂车的高面数网格按网页预算减面，调优 Draco 量化精度（position 12-bit / normal 8-bit / texcoord 10-bit）并将内嵌贴图限幅至 768px。经 `tools/compact_glb.py` 压缩后，`web/public/scene/campus.glb` 由 22.2 MB 降至 **9.7 MB**（减重 56%）。
- **前端加速与简约明亮风**：在 `web/app/layout.tsx` 加入 `campus.glb` 与 `camera.json` 的 `<link rel="preload">`；在 `web/app/world-map.tsx` 中改为并行拉取、启用 Draco worker 预加载并取消外部材质对首帧渲染的阻塞，同时提亮日间天光与曝光。在 `web/app/landscape.ts` 中将外围地壳、园区绿地、浅灰沥青与厂房表面升级为明亮干净的建筑模型质感。
- **验证**：`npm run typecheck` 通过；在本地 `http://127.0.0.1:5173/` 强刷实测，3D 场景就绪约 **2.75 秒**，零网络/控制台错误。已通过浏览器核验白天总览、Semi 集装箱近景对齐与夜间模式切换。
- **下一步**：如对明亮风满意，可继续微调左上角标题底衬（浅底深字）及佛州湿地草坪明度，或运行生产构建同步至私有预览。

## 2026-11-24 · 发布统一的 Starbase 入口

- 通过 TypeScript 检查和生产构建。Sites 确认源码版本 `eba3360` 发布成功。[打开更新后的私有预览](https://elonomy-explorer.aglowshark1024.chatgpt.site)
- 本地 `main` 的 `07255e4` 记录入口合并、浏览器验证和交接规范。

## 2026-11-24 · 合并 Starbase 入口

- 地图、展品目录和动态里的展品按钮统一为 `Starbase`。总览标签设在德克萨斯发射台，在网页隐藏路易斯安那旧场址牌。卡片内提供德克萨斯、佛罗里达、路易斯安那三个分区，各自显示场区资料、动态与定位入口。
- 点击三个原有模型会打开同一张卡片并选中对应分区。保留 GLB 的场区 ID 供旧链接和原有动态关联使用，新增 `/api/updates?product=starbase` 汇总三处分区的更新。
- 浏览器验证了三个模型的直接点击、SpaceX 筛选、旧名称搜索、动态按钮、场区定位、原有分区链接和手机触屏。核对汇总与分区 API，并将归档规则同步到项目规范和 Obsidian。

## 2026-11-24 · 发布远景修复与 Megapack 入口

- TypeScript 检查和生产构建通过，发布包中的 GLB 与浏览器验收版本逐字节一致。Sites 确认源码版本 `82a7af3` 发布成功。[打开更新后的私有预览](https://elonomy-explorer.aglowshark1024.chatgpt.site)
- 项目修复记录在本地 `main` 的 `d1cebc5`，当前 GitHub 远程尚未配置。

## 2026-11-24 · 稳定远景渲染并接入 Megapack 标签

- 在最远视角复现水面三角形露底、道路斑点和车辆近贴表面的深度冲突。抽样对照 24 位深度时，车辆有 21 对交点原先舍入为同一深度值，采用对数深度后这些样本均可区分。两处湖的底层已有约 0.24 和 0.36 个场景单位的最小采样间隙。
- 网页开启对数深度，局部抬齐荒漠与主地皮的接缝并统一接缝表面光照。远处水纹和高光按屏幕采样范围衰减。对白天和夜间的同角度最大缩远画面及旋转后的画面做对照。
- 从本地 `Elonomy-Orbit.blend` 重新导出 `web/public/scene/campus.glb`。盾构机旁 240 个现有柜体及 `Megapack_GravelPad` 归入 `Megapack → megapack`，核对 798 个压缩网格图元和柜体世界坐标。网页总览加入 Megapack 标签，与柜体、场坪共用动态与定位入口。
- 在 1440 × 900 视口实测缩远、旋转、昼夜切换以及直接点击柜体和标签。在 390 × 844 触屏视口轻触标签并查看带来源的动态卡。项目摘要同步到 Obsidian。

## 2026-11-24 · 发布荒漠园区网页

- 通过 TypeScript 检查与生产构建，核对发布包中的 GLB、昼夜图和四张纹理。Sites 确认源码版本 `ef67076` 发布成功，预览限站点所有者访问。[打开更新后的私有预览](https://elonomy-explorer.aglowshark1024.chatgpt.site)
- 项目改动记录在本地 `main` 的 `9e636b5`。GitHub 远程尚未配置，后续配置后可同步这次的项目提交。

## 2026-11-24 · 扩大网页总览并还原园区材质

- 从本地 `Elonomy-Orbit.blend` 重新导出 `web/public/scene/campus.glb`。主地皮完整保留 18,410 个三角面，恢复 Blender 里的车位线、路口标线和场坪分区。核对 33 个产品 ID、5 个轨道节点、展品变换和场地边界。导出模型为 23.3 MB，使用 Draco 和 WebP。
- 网页横屏总览把园区放大约 14%。既有地皮接入带轻微起伏的连续荒漠，草地过渡到沙土，河岸保留 Loop 剖面。厂房和场坪补充灰色表面纹理，湖泊和河道用室外反光及细水纹，夜间沿用园区灯位。X、Neuralink 和芯片可在总览查看。
- 四张表面纹理取自 Poly Haven 的 CC0 实拍材质，转为 768 × 768 WebP，合计约 1.16 MB。素材、作者和授权登记在网站的「素材与来源」。昼夜加载预览采用本次网页场景。[Poly Haven 授权](https://polyhaven.com/license)
- 在 1440 × 900 浏览器核对昼夜、地面衔接、拖动旋转、轨道启停及点击 Cybercab 车身后显示的来源链接。在 390 × 844 触屏视口核对布局和触控目录。已核对 Blender 源文件及同步 Obsidian 当前摘要。

## 2026-11-24 · 发布网页的私有预览

- 站点源码进入 Sites 私有源仓库。修复 npm 锁文件缺失的可选 WASI 条目，用干净安装通过类型检查及生产构建。Sites 确认源版本 `6dd28ea` 发布成功。[打开私有预览](https://elonomy-explorer.aglowshark1024.chatgpt.site)
- 私有预览的访问者为站点所有者。仓库跟踪网站源码、网页专用模型和素材署名，Blender 工程保存在本机。

## 2026-11-24 · 接入 3D 网页和产品动态

- `web/` 使用 Vinext、Three.js 和同一份产品 ID。可旋转、平移、缩放、暂停轨道、切换昼夜、按公司筛选和搜索。浏览器按展品映射打开动态卡，车的卡片独立显示 FSD 相关进展。
- `/api/updates` 在访问时检查 15 分钟缓存。后端读取 Teslarati 和 Drive Tesla 的 RSS、Neuralink 更新索引，并从 X 的官方嵌入接口核对已登记的 Tesla 帖子。保留带日期与原文链接的基础记录。X 账号时间线的自动发现留待后续。
- 对照 Tesla 官方原帖和版本记录，卡片写「FSD v15 开始分批推送」。Cybercab 的乘车范围来自 Tesla 支持页，测试报道与运营范围分别标明。
- 检查类型与生产构建。在浏览器验证 WebGL、环绕与暂停、光照切换、Model 3 与 Cybercab 卡片、来源链接和手机宽度。核对 API 返回的实际来源状态。

## 2026-11-24 · 制作悬浮展件和可切换的昼夜场景

- 基于 `Elonomy-Centered.blend` 保存本地 `Elonomy-Orbit.blend`。左侧制作 X 标志，右侧制作 Neuralink 脑形与植入物示意、通用 Tesla AI 芯片。新增模型由 Blender 搭形，芯片展品标为概念。
- 设定 56 秒顺时针环绕，月球与 HLS 共用同一个运动父节点。日间用暖日照，夜间用蓝色环境光配合停车区、厂房与 Loop 的暖色光。浏览器 HLS 使用新建展示模型，来源待核的 STL 留在 Blender 工程内。
- 单件导出在本地 `assets/generated/orbit-web-20261124/`，网页全景和昼夜预览在 `web/public/scene/`。首次网页导出中部分程序化地表偏白，转换为 glTF 可读的颜色后核对了材质。网页模型经 Draco 和 WebP 压缩，素材署名集中在网站的「素材与来源」。

## 2026-11-21 · 收拢空中展件并将前景车队放大两倍

- 从已打开的 `Elonomy-Lunar.blend` 另存本地 `Elonomy-Centered.blend`。沿用场景内资产和素材清单的来源记录。月球、白色 HLS、星舰和三件卫星展品的线性尺寸均乘 1.3，移动到横屏中心附近。HLS 和月球共用缩放与平移，四个脚垫继续贴合月面。
- 七辆车、五个充电桩、光伏充电棚和候车亭均等比放大两倍。停车场移到南侧前景，由 410 × 108 放至 820 × 216 个场景单位，车位、标线、场坪和进出道路随布局调整。
- Loop 的站厅、双洞、车、灯及相关镜头沿正 Y 方向移动 28 个场景单位，根节点 Y 从 −326 移到 −298。背面的空场坪收窄，切边沿着原河岸，入口接上停车场道路。
- 核对模型比例、地皮闭合边、停车场长宽和月面脚垫贴合，重新打开 Blender 验证默认横屏视口。五个 1920 × 1080 预览保存在本地 `assets/previews/centered-layout-20261121/`。充电桩、河岸 Loop、月球和 HLS 的四件 GLB 在 `assets/generated/centered-layout-20261121/`，均已核对网格和产品 ID。

## 2026-11-21 · 横屏月面着陆、河岸 Loop 与厂房屋顶

- 从当前 `Elonomy-Overview.blend` 另存本地 `Elonomy-Lunar.blend`。把月球中心降到约 198 个场景单位，直径从约 60 增至 115。星舰和三件卫星展品按辨识度放大并下移。沿实际月面起伏调整原 HLS 的四个脚垫，舱体保留白色，着陆后的姿态与园区同框。
- Loop 剖面、站厅、照明和车一起移到 Prufrock 南侧的河岸，入口从停车场接入。检查新剖面的地皮边界和水面面积。LC‑39A 与场区里的 Falcon 展件直接落地，Texas Pad 2 和 SLC‑37 的三个星舰工位使用原有标准塔架、底座。
- Colossus、Gigafactory、Terafab 的可见几何外接框高度约为 36.1、14.3、23.4 个场景单位，分别核对长宽、平面位置和底部标高。依据 Colossus 补充组 22 的航拍与线框图、Terafab 的航拍概念图和已有 Gigafactory 模型，补了灰色膜面、检修带、光伏阵列及采光带。参考图原件和素材授权沿用素材清单的记录。
- 渲染检查 1920 × 1080 总览、月面着陆、河岸 Loop 和三座厂房近景。重新打开工程，实测横屏视口、四个脚垫与月面、地表闭合边和三座厂房的平面边界。预览在本地 `assets/previews/lunar-landing-20261121/`，七件 GLB 在 `assets/generated/lunar-landing-20261121/`，均已核对网格和产品 ID。芯片展品留待后续。

## 2026-11-20 · 放大车队并统一发射工位，重做 Terafab 北侧厂区

- 从 Blender 中的 `Elonomy-Ground.blend` 保存副本后制作本地 `Elonomy-Overview.blend`。造型参考本轮对话附带的发射塔照片与 Terafab 航拍概念图。参考原图的再分发授权待核对。
- 七辆车等比放大两倍，停车场和充电展位按新比例重排。Prufrock 放大两倍，沿 X、Y 正向移至原地皮东侧灰色场坪，模型外接框中心约为 (486, 34)。月球等比放大 25%。
- Terafab 沿园区北缘展开四条长翼、十字中轴与两端外扩大厅。Texas Pad 2、LC‑39A、SLC‑37 A 与 SLC‑37 B 共用钢桁架塔和 64 × 49 场景单位的底座。塔架参考照片加上交叉支撑、逐层平台与外伸悬臂。尺寸是地图展示规格。
- 在原地皮边界内重接车道并检查封闭地表网格。重新打开 Blender 工程，核对展件缩放、四个工位的共享模型和默认镜头边界。按编辑视口的宽高比收紧默认画面，并在 Blender 中确认月球和地皮边缘都入画。总览、车队、Terafab、发射区和塔架近景在本地 `assets/previews/overview-refinement-20261120/`。核对 Terafab、得州和佛州发射场、月球四个 GLB 的网格与产品 ID，文件在本地 `assets/generated/overview-refinement-20261120/`。芯片展件留待后续。

## 2026-11-20 · 用整体地皮解决地面叠面并放大展品

- **输入与输出**：从本地 `Elonomy-Compact.blend` 场景另存 `Elonomy-Ground.blend`。总览、车辆及太阳能、Loop 及盾构机渲染位于 `assets/previews/ground-shell-20261120/`。
- **地面**：把主草地、道路、标线和设备场坪合进同一个有厚度的地皮网格。地表标高 1.72，地皮约厚 22 个场景单位。Colossus 和 Gigafactory 采用统一灰水泥坪，车道黑色。去掉旧地基照片层的显示，收窄视口近远裁切范围。
- **尺度与位置**：车辆、Optimus、Neuralink 展件、充电柱、Powerwall、FSD、太阳能屋和 Prufrock 等比放大 3.2 倍。Loop 放大 1.35 倍，按新比例在南侧地皮挖出剖面。太阳能屋在西南绿化地块，Prufrock 在剖面右侧。月球在 HLS 与卫星附近，单件 GLB 位于 `assets/generated/ground-shell-20261120/moon.glb`。
- **验证**：核对地皮的封闭边、地表分区和展品比例。渲染总览、两个转动角度和两张近景，检查路面与标线。重新打开本地工程，确认视口裁切设置和月球同框。

## 2026-11-20 · 收紧园区布局并重布黑色道路

- **输入与输出**：在本地 `Elonomy-Campus.blend` 的基础上另存 `Elonomy-Compact.blend`。总览和街景预览位于 `assets/previews/compact-campus-20261120/`。
- **完成**：保留 Colossus 作为锚点，Terafab 向正 Y 移 56 个场景单位并与其北侧对齐，Gigafactory 向东靠近并北移。得州发射区北移 198，佛州 LC‑39A 和 SLC‑37 成组北移 130。配套设施和局部镜头随场区平移。路易斯安那规划地块也移到东侧近处。
- **地表**：改为中灰厂房、黑色沥青。依据新位置重接车道，加入绿化带、碎石路肩、车位与装卸标线。
- **验证**：比对场区改动前后的尺寸与边界，场区主体平面无重叠。重新打开工程，核对默认总览同框和街景道路渲染。

## 2026-11-20 · 用浅色园区参考试镜

- **输入与输出**：以用户给的 `~/Desktop/tsla.jpeg` 为视觉参考，在 `Elonomy-Industry.blend` 的副本上另存 `Elonomy-Campus.blend`。本地预览为 `assets/previews/campus-style-20261120/plaza.jpg`。
- **完成**：以 Colossus 和车队区试浅灰铺装、浅色树池、暖色候车亭、深色光伏充电棚和斜俯视镜头。Robovan 试用了香槟色车身。
- **验证**：检查 1600×900 渲染，重新打开试稿并比对 Colossus、Terafab 和 Gigafactory 的模型边界。

## 2026-11-20 · 重做 Colossus 屋顶并抬高工业建筑

- **输入与输出**：基于本地 `Elonomy-Reference.blend` 另存 `Elonomy-Industry.blend`。参考组 22 的 `Colossus_official_site_photo.jpg` 和 `Colossus_official_wireframe.webp`，授权标注见桌面参考包的 `sources.csv`。Gigafactory 沿用原始 GLB 的来源与署名。
- **完成**：重建 Colossus 浅灰防水屋面、分缝、排水口和 78 台单风扇或双风扇机组，细化立面和装卸口。Colossus 主体高 16 → 25.6，Terafab 10.1 → 16.5，Gigafactory 约 5.0 → 8.8，均为场景单位。Terafab 补了屋面接缝和采光带。芯片暂缓。
- **导出**：三座建筑的单件 GLB 在本地 `assets/generated/industrial-refinement-20261120/`，屋顶、街景和两座厂房预览在 `assets/previews/industrial-refinement-20261120/`。
- **验证**：比对三座厂房修改前后的世界坐标边界，平面位置和长宽保留到场景精度。重新打开 Blender 工程并检查 5 张渲染，核对 GLB 的网格及产品 ID。

## 2026-11-20 · 按实体参考包补齐一批 Blender 展件

- **输入**：桌面五个 `physical-reference-pack-20261120` 同名前缀目录中的 60 张照片、产品渲染和概念图。本地底稿为 `Elonomy-Realism.blend`。参考图出处与授权标注见包内 `sources.csv`。
- **完成**：在 `Elonomy-Reference.blend` 新增 13 项并绑定产品 ID。扩建园区道路和沿岸地形，完成 Loop 下坡入口、隧道剖面与站厅，补了 Colossus 机柜通道和 Starbase Texas 塔侧检修平台。Terafab、SLC‑37、Starbase Louisiana 分别按参考包中的概念图或场址图呈现。FSD 使用车载摄像头展件。
- **导出**：13 个单件 GLB 位于本地 `assets/generated/physical-reference-pack-20261120/`，文件名与产品 ID 一致。预览在本地 `assets/previews/physical-reference-pack-20261120/`。原图用来观察轮廓和材质。
- **验证**：渲染检查总览、车身、发射场、轨道展件、地下剖面和机柜等 16 个镜头，修整道路、海岸和车门边线。重新打开保存的场景，核对 13 个根节点、原有模型和已打包图片。检查 13 个 GLB 的几何及产品 ID。
- **留待后续**：Bastrop 铸造厂、AI6、AI7、VOICE、Blindsight、四个 Grok 软件项、Cursor 和 X 暂缺对应参考。已有 Megapack 仍可在原场景中查看。

## 2026-11-20 · 搭建写实地面与透视镜头

- **输入与输出**：以本地 `Elonomy.blend` 为基础另存 `Elonomy-Realism.blend`。
- **完成**：加入柏油道路、混凝土场坪、停车线和路缘。缩整车辆尺寸并摆到停车区，补 Colossus 外墙的板缝、通风百叶和材质。建立街景、发射区和地图总览三台透视相机，调整天空和日照。
- **验证**：渲染并检查街景和发射区画面，核对三台相机、导入集合及本地场景文件。
- **下一步**：继续细化现有模型的材质和几何，补场区设施并检查统一比例。写实文件留在本机，Git 记录进度和工程路径。

## 2026-11-20 · 把首批模型导入 Blender 项目

- **输入与输出**：从本地 `assets/source/` 读取 18 个 GLB 和 1 个 STL，以 `Colossus-Starship.blend` 为底稿另存 `Elonomy.blend`。模型原名、来源和授权标注见 [3D 素材清单](assets/README.md)。
- **完成**：17 个模型初步摆入 Tesla 和 SpaceX 区域，按地图识别度等比缩放。挂车和通用芯片放入默认隐藏的 `Reference` 集合。保留各模型的源文件路径，有对应清单项的根对象写入产品 ID。
- **验证**：重新打开保存的场景，核对 19 个导入根对象、15 个项目 ID、Colossus 楼体和 51 张内嵌图片，并检查整体预览。
- **下一步**：细查逐件朝向、材质和尺寸，处理 HLS 的 STL 材质，补齐缺项。项目场景在本地，Git 记录清单和日志。

## 2026-11-20 · 收件与整理首批 3D 素材

- **完成**：收录下载目录里的 18 个 GLB 和 1 个 STL，保留原件，将命名统一后的副本放入本地 `assets/source/`。安装包留在下载目录。
- **对照**：42 项逐个标注。其中 15 项收到独立文件，另外 3 项已有 Blender 细化稿或场景部件，24 项待补。通用芯片和挂车素材已放入参考区。
- **验证**：核对 GLB 文件结构及贴图引用、STL 三角面记录，并逐一比对副本与原件的 SHA-256。名称和授权标注见 [3D 素材清单](assets/README.md)。
- **下一步**：模型导入后再检查尺寸、朝向、材质和视觉效果，再按待补清单画模型或补参考图。

## 2026-11-20 · 建立项目文档基线

- **完成**：定义同一片地面的产品地图、地下通道和天空/月球区，登记用户提供的七组 42 项，约定素材验收、悬停新闻及 Git 交接。
- **文件**：`README.md`、`AGENTS.md`、`docs/PROJECT.md`、`CHANGELOG.md`。
- **验证**：核对清单与用户提供的七组条目、稳定 ID 和对象名，以及文档入口之间的链接。已同步并核对 Obsidian 的当前项目摘要。
- **下一步**：收到首批 3D 文件或参考图后逐项登记。后续确定 GitHub 仓库地址与可同步的素材范围。

## 2026-11-20 · Colossus 与星舰 Blender 细化稿

- **完成**：为 Colossus 的 86 台屋顶机组加了格栅和百叶，补了墙脚和立面收边，细化了星舰上级的鼻锥、隔热面和四片襟翼。
- **输入与输出**：本地 `未命名.blend` 另存为 `Colossus-Starship.blend`。
- **验证**：在 Blender 核对部件并预览整体画面。
- **下一步**：检查可复用对象的单件 GLB 导出，再放入地图。细化稿当前在本地工作区。

# Elonomy 网站

需要 Node.js 22.13 或更新版本。在此目录执行 `npm ci` 和 `npm run dev`，打开终端给出的本地地址。执行 `npm run typecheck` 检查类型，执行 `npm run build` 生成 Cloudflare Worker 与浏览器资产。

- `public/scene/` 是浏览器模型、网页昼夜预览、相机位置、Draco 解码器和实拍材质。`app/landscape.ts` 沿地皮边界生成荒漠，对 Blender 导出材质按世界坐标补充草地、沥青和工业表面纹理，给湖泊与河道加反光和水纹。展品按 GLB 的 `product_id` 查找，空中父节点的 `orbit_*` 参数和 Blender 共用。
- 网页使用对数深度来区分远景中贴近的车身、内饰和岸滩表面。荒漠接缝低于园区地表，水纹按屏幕上的像素覆盖衰减。检查画面时在最大缩远距离拖动视角，再逐步拉回近景。 [Three.js 渲染器说明](https://threejs.org/docs/pages/WebGLRenderer.html)
- `app/api/updates/route.ts` 返回动态和来源状态，支持 `?product=model_3`。服务端按 15 分钟缓存公开来源，保留最近一次有效记录和经过核对的初始数据。X 嵌入只核对已登记的公开帖，媒体 RSS 提供增量消息。每张卡片链接原文。
- `lib/catalog.ts` 是展品目录，`lib/updates.ts` 是核对过的基础动态，自动来源和归类词位于 `lib/collector.ts`。
- Starbase 使用 `starbase` 作为统一展品 ID。三个 GLB 场区 ID 可打开同一卡片的对应分区，也可查询该处动态。`/api/updates?product=starbase` 汇总三处动态。
- `/credits` 记录 3D 作者、授权、纹理来源和动态来源。四张实拍材质来自 Poly Haven CC0，使用原始漫反射图的灰度细节。原始参考素材、Blender 工程和授权待确认的原始 HLS 模型保存在本机。

从仓库根目录使用 `blender -b Elonomy-Orbit.blend --python tools/prepare_web_scene.py -- /tmp/elonomy-web --export-only` 重导网页模型。`--export-only` 沿用已建模的 Blender 场景。主地皮的草地、道路、标线共用分区网格，网页导出时保留这些共面的面。使用 `python3 tools/compact_glb.py /tmp/elonomy-web/campus.glb web/public/scene/campus.glb` 压缩模型内嵌贴图。

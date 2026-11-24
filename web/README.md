# Elonomy 网站

需要 Node.js 22.13 或更新版本。在此目录执行 `npm ci` 和 `npm run dev`，打开终端给出的本地地址。执行 `npm run typecheck` 检查类型，执行 `npm run build` 生成 Cloudflare Worker 与浏览器资产。

- `public/scene/` 是浏览器场景、Blender 昼夜预览、相机位置和 Draco 解码器。资产在上一级目录由 `tools/prepare_web_scene.py` 导出，`tools/compact_glb.py` 压缩内嵌贴图。场景展品按 GLB 的 `product_id` 查找，空中父节点的 `orbit_*` 参数和 Blender 共用。
- `app/api/updates/route.ts` 返回动态和来源状态，支持 `?product=model_3`。服务端按 15 分钟缓存公开来源，保留最近一次有效记录和经过核对的初始数据。X 嵌入只核对已登记的公开帖，媒体 RSS 提供增量消息。每张卡片链接原文。
- `lib/catalog.ts` 是展品目录，`lib/updates.ts` 是核对过的基础动态，自动来源和归类词位于 `lib/collector.ts`。
- `/credits` 记录 3D 作者、授权和内容来源。原始参考素材、Blender 工程和授权待确认的原始 HLS 模型保存在本机。

# 马斯克帝国 · Agent 协作规范

用中文沟通。本文件适用于整个仓库。

## 开工前

1. 读 [README](README.md)、[项目规范](docs/PROJECT.md) 和 [工作日志](CHANGELOG.md)，查看 `git status --short --branch` 和最近的提交。处理模型前先查 [3D 素材清单](assets/README.md)。
2. 依据项目清单匹配稳定 ID 和场景对象名。先确认素材、对象、阶段以及已有改动，再动对应文件。
3. 当前已进入网站原型阶段。场景源稿为本地 `Elonomy-Orbit.blend`，网站和运行说明在 [web](web/README.md)。通用芯片是示意展件，具体型号按公开依据更新。使用扣积分的 3D 生成功能前，先取得用户授权。

## 场景和素材

- 视觉目标是 GTA 一类的写实游戏场景观感。路面、建筑和车辆要共享可信的尺度、材质与光照。地面摆车、厂房、能源设备和发射设施，地下用剖面展示 Loop，天空展示星舰、卫星、HLS 和月球。地图边界到月球。
- 园区配色参考用户提供的 `~/Desktop/tsla.jpeg`。厂房和基础场坪用灰色，车行道路用黑色沥青，场区之间用草地、路肩及标线界定。主地表、车道和标线共用一张分区网格。维护地面时检查转动视角，避免重复的贴地面和过大的近远裁切比。
- 网页以 Blender 的园区模型和布局为基准，在既有地皮外围衔接连续荒漠。荒漠留作开阔背景。网页地貌、草地、水面和工业材质的复现方式见 [网站说明](web/README.md)，核对地皮衔接时同时查看默认总览、河岸剖面和浏览器旋转视角。
- 车辆、机器人和能源小展件按地图展示比例摆放。南侧前景是车队、停车场和充电区，停车场占地 820 × 216 个场景单位。太阳能屋在西南绿化地块。Prufrock 在 `Gravel terrain` 东侧灰色场坪，Loop 剖面位于它南侧的河岸。
- Colossus 是布局锚点，Terafab 的四条长翼沿北缘展开，Gigafactory 在西侧。Texas Pad 2 与 SLC‑37 A、B 三个星舰工位共用同尺寸塔架和底座，Falcon 展件直接落在地表。
- 厂房按竖向抬高，长宽与位置沿用各自平面边界，屋顶设备和门保持近景尺度。三个屋顶分别有 Colossus、Gigafactory、Terafab 的识别字样。
- 默认横屏相机是 `Elonomy | Landscape overview`。月球、星舰和卫星沿低空缓慢顺时针环绕，白色 HLS 和月球一起移动。场景包含 `Elonomy | Day` 和 `Elonomy | Night`。X、Neuralink 脑形与通用 Tesla AI 芯片是悬浮入口。
- 网站按 GLB 的 `product_id` 把展品与动态关联。浏览器端轨道参数来自 GLB 的 `orbit_*`。新闻记录区分发布、发生和核对日期，车型与 FSD 的关联入口保留适用范围说明。
- 网页的发射设施入口统一为 Starbase。GLB 的 `starbase_texas`、`florida_launch_sites`、`starbase_louisiana` 用于详情分区、场区定位和关联动态。
- 根据任务选工具。Blender 用于制作、修形和检查单件素材，Spline 3D 用于沿用现有地图场景及交互验证。需要更新场景时确认用户当前使用的场景文件或编辑器。
- 改 Spline 前依次加载 `3d_load_skill` 的 `authoring-guide`、`authoring-guide-2`、`authoring-guide-3`，再调用 `3d_get_scene_mcp`。改完用 `3d_get_scene` 或 `3d_get_objects` 核对对象，用 `3d_set_view` 和 `3d_take_screenshot` 检查画面。
- 保存原始素材和可编辑源稿，为网页产出单独的 GLB。导入后检查比例、朝向、材质、贴图、可辨识度及点击范围。新对象或旧对象改名时，连同清单映射一起更新。
- 画面、阶段或工具路径有变化时，把同一份当前摘要同步到项目规范和 Obsidian 的 `~/Desktop/aboutming/Axel/马斯克帝国.md`。仓库里的文档须足够让没有 Obsidian 的 Agent 接手。

## 每步留日志

1. 一个可独立复核的改动写一条 [工作日志](CHANGELOG.md)，记录日期、做了什么、涉及的对象或文件、验证、未完成项和下一步。模型步骤还要记录来源、授权、输入、导出及场景落点。
2. 检查本次 diff 和暂存范围。把同一步的改动及日志放进一个有意义的 Git 提交，提交信息写出动作和对象，例如 `docs: establish 3D map scope and handoff` 或 `assets: prepare Cybercab GLB`。
3. GitHub 远程配置完成后，按协作分支同步提交，让接手者能看到同一份日志。日志和提交应能在仓库内找到，编辑器专有场景或大文件若在仓库外，记录可访问的位置和版本。推送前检查素材再分发授权和文件体积。
4. 日志里区分完成、待验证及受阻的事项。失败的导入或验证写明原因与恢复条件。交接时提供分支、提交号和下一步。

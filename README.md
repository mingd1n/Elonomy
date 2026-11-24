# 马斯克帝国

一张可逛的 3D 产品地图。在同一片地面上，从特斯拉车队和储能设备逛到 Colossus、Terafab 和发射场。地面剖面能看到 Boring 的地下通道，抬头能看到星舰、卫星、月球和 HLS。

网站支持平移、旋转、缩放和昼夜切换。悬停展品预览动态，点击或轻点查看原文、日期和适用范围。空中展件在默认视角缓慢环绕。

## 当前进度

打开本地 `Elonomy-Orbit.blend` 查看昼夜场景与动画。X 标志、Neuralink 脑形和通用 Tesla AI 芯片在园区两侧悬浮。星舰、卫星和月球每 56 秒顺时针环绕一周，HLS 随月球一起动。

网站横屏总览拉近了园区，草地、湖泊和河岸接入连续的荒漠地形。网页源代码在 `web/`，包含压缩的 3D 园区 GLB、网页地貌与材质和公开新闻更新接口。[私有预览](https://elonomy-explorer.aglowshark1024.chatgpt.site)可通过站点所有者的 ChatGPT 账号访问。运行、导出和接口说明见 [网站说明](web/README.md)。

本地 `Elonomy-Centered.blend` 保留进入网站阶段前的横屏布局。此前的场景版本见 [工作日志](CHANGELOG.md)。

## 项目入口

- [项目规范和 42 项清单](docs/PROJECT.md)涵盖地面、地下和天空布局，以及素材和动态卡片的约定。
- [3D 素材清单](assets/README.md)记录每项的文件、原名、来源标注和待补状态。
- [AGENTS.md](AGENTS.md)记录开工、验收、提交和交接规则。
- [CHANGELOG.md](CHANGELOG.md)记录每一步做了什么、怎么验证和接下来做什么。Git 提交历史保留对应变更。

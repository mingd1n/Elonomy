# 3D 素材清单

首批 19 个源模型来自 `~/Downloads/3d-file`，副本保存在本地 `assets/source/`。参考建模使用桌面上的五个 `physical-reference-pack-20261120` 同名前缀目录，共 60 张图片。原件与来源表保存在桌面。

对照 [项目清单](../docs/PROJECT.md) 的 42 项，首批导入件覆盖 15 项，参考建模新增 13 项。Colossus 有独立外观和机柜通道，Starbase Texas 和 Megapack 有场景部件或原型，另有 11 项待对应素材。

打开 `../Elonomy-Orbit.blend`，在 `Elonomy | Day` 和 `Elonomy | Night` 查看横屏照明与轨道。新增 X 标志、Neuralink 脑形和芯片概念的单件 GLB 在 `generated/orbit-web-20261124/`。浏览器全景为 `../web/public/scene/campus.glb`，内含产品 ID 和轨道参数。此前充电桩、河岸 Loop、月球和 HLS 的导出在 `generated/centered-layout-20261121/`。整体落点以 Blender 场景为准。

网页荒漠与场景材质位于 `../web/app/landscape.ts`。四张公开授权的纹理保存在 `../web/public/scene/materials/`，作者、原版与授权见 [网页素材署名](../web/app/credits/page.tsx)。

首批模型的作者与授权取自 GLB 内嵌信息。参考照片出处见桌面 `physical-reference-pack-20261120 4/sources.csv`。建模使用照片作观察参考，场景和 GLB 中的几何与材质由 Blender 制作。图片原件、Blender 工程和单件导出保存在本机。

## 清单对照

### 1. SpaceX（12 项）

- **Falcon 9** · `falcon_9` · 已导入 `source/spacex/falcon_9_block_5.glb`，场景对象 `Falcon_9` 直接立在地表。
- **Falcon Heavy** · `falcon_heavy` · 已导入 `source/spacex/falcon_heavy.glb`，场景对象 `Falcon_Heavy` 直接立在地表。
- **Starship / Super Heavy** · `starship` · 已导入 `source/spacex/starship.glb`、`source/spacex/super_heavy.glb`。场景对象 `Starship`、`Super_Heavy`。
- **Starship HLS** · `starship_hls` · `HLS` 使用 Blender 新建的白色展示舱体与四个足垫，随月球一起环绕。原始 `source/spacex/starship_hls.stl` 作为隐藏参考留在本机。
- **Starlink** · `starlink` · 已导入 `source/spacex/starlink_satellite.glb`、`source/spacex/starlink_dish.glb`。场景对象 `Starlink_Satellite`、`Starlink_Dish`。卫星用于天空，接收碟用于地面。
- **Starlink Mobile** · `starlink_mobile` · 已摆入 `Starlink_Mobile`。参考 01 的实物叠装照片与部署示意，建了扁平通信卫星及太阳翼。
- **Starmind（太空轨算力星座）** · `starmind` · 已摆入 `Starmind_AI1`。参考 02 的渲染，保留蓝色双翼和银色竖向散热片。
- **Starbase Texas** · `starbase_texas` · 已摆入 `Starbase_Texas`。Pad 2 按上一轮照片表现开放式钢桁架、悬臂与分层平台。塔架和混凝土底座与 SLC‑37 的两个星舰工位使用同一展示模型。
- **佛罗里达发射场** · `florida_launch_sites` · 已摆入 `Florida_Launch_Sites`。LC‑39A 的 Falcon 9 在机库旁直接立在地表，SLC‑37 的两个星舰工位使用与 Texas Pad 2 同尺寸的塔架和底座。
- **Starbase Louisiana** · `starbase_louisiana` · 已摆入 `Starbase_Louisiana`。参考 04，做成 Pecan Island 湿地、海湾和标注的场址示意。
- **Bastrop 燃气轮机叶片铸造厂** · `bastrop_turbine_foundry` · 待补素材。参考 05 只有 Bastrop 园区替代图。
- **Terafab（TeraFab）** · `terafab` · 已摆入 `Terafab`。沿北缘保留四条长翼、十字中轴和两端外扩大厅，屋顶加采光带、金属屋面接缝和 `TERAFAB / CHIP FAB` 识别字样。

### 2. Tesla（14 项）

- **Model 3** · `model_3` · 已导入 `source/tesla/model_3.glb`。场景对象 `Model_3`。
- **Model Y** · `model_y` · 已导入 `source/tesla/model_y_performance.glb`。场景对象 `Model_Y`。源文件内标注 CC-BY-NC-4.0。
- **Cybertruck** · `cybertruck` · 已导入 `source/tesla/cybertruck.glb`。场景对象 `Cybertruck`。
- **Semi** · `semi` · 已导入 `source/tesla/semi.glb`。场景对象 `Semi`。配套挂车在通用参考区。
- **Cybercab** · `cybercab` · 已导入 `source/tesla/cybercab.glb`。场景对象 `Cybercab`。
- **Robovan** · `robovan` · 已摆入 `Tesla_Robovan`。参考 07，做了银色一体车身、黑色车门和玻璃带、裙板与前后横向灯带。
- **Roadster** · `roadster` · 已导入 `source/tesla/roadster.glb`。场景对象 `Roadster`。
- **Full Self-Driving (Supervised)** · `fsd_supervised` · 已摆入 `Tesla_FSD_Camera`。参考 08，把车载摄像头做成硬件展件。
- **Optimus** · `optimus` · 已导入 `source/tesla/optimus.glb`。场景对象 `Optimus`。
- **Powerwall** · `powerwall` · 已导入 `source/tesla/powerwall_2.glb`。场景对象 `Powerwall`。
- **Megapack** · `megapack` · 原始储能柜场景部件见本地 `../Colossus-Starship.blend`。`Elonomy-Orbit.blend` 中有 `Megapack_GravelPad` 和 240 个 `MP_r*_c*` 储能柜。网页导出时归入 `Megapack` 根节点，可从柜体、场坪和标签打开动态。
- **Tesla Solar / Solar Roof** · `tesla_solar` · 已摆入 `Tesla_Solar_Roof`。参考 09 的住宅实拍，建了多坡屋顶、分片光伏瓦和侧面太阳能板。
- **超级充电网络** · `supercharger` · 已导入 `source/tesla/supercharger.glb`。场景对象 `Supercharger` 与车位、充电棚一起放大到上版的两倍，布置在南侧前景。
- **超级工厂（Gigafactory）** · `gigafactory` · 源文件为 `source/tesla/gigafactory_austin.glb`。场景对象 `Gigafactory`。以原占地增高，屋顶加光伏阵列、通风盖和 `GIGAFACTORY` 识别字样。

### 3. AI 芯片（3 项）

- **AI5** · `ai5` · 已摆入 `Tesla_AI5`。参考 10 的封装照片，做成可近看的放大展件，包含金属环框、蓝色基板和成排封装元件。
- **AI6** · `ai6` · 待补素材。可参考 `source/reference/generic_ai_chip.glb`，具体型号仍待补。
- **AI7** · `ai7` · 待补素材。可参考 `source/reference/generic_ai_chip.glb`，具体型号仍待补。

### 4. xAI（6 项）

- **Colossus** · `colossus` · 外观根对象 `Colossus`。依据补充组 22 的航拍和线框图表现灰色防水屋面、成排散热设备和装卸立面。以原占地增高，屋面加入检修带与 `COLOSSUS / DATA CENTER` 识别字样。`Colossus_Interior` 是双排机柜通道。
- **Grok** · `grok` · 待补素材。
- **Grok Imagine** · `grok_imagine` · 待补素材。
- **Grok Bot** · `grok_bot` · 待补素材。
- **Grok Build** · `grok_build` · 待补素材。
- **Cursor** · `cursor` · 待补素材。

### 5. Neuralink（4 项）

- **Telepathy（N1）** · `telepathy_n1` · 已摆入 `Neuralink_N1`。参考 13 的手持实物与爆炸图，展示封装外观和分层展件。
- **VOICE** · `neuralink_voice` · 待补素材。
- **Blindsight** · `blindsight` · 待补素材。
- **R1 机器人辅助手术系统** · `neuralink_r1` · 已摆入 `Neuralink_R1`。参考 16 的整机与机头照片，建了外壳、凹入式机头和侧面软管。

### 6. The Boring Company（2 项）

- **Loop** · `boring_loop` · 已摆入 `Boring_Loop`。参考 17 的隧道与 LVCC 站，用实际下挖剖面表现下坡入口、双洞、线灯和站厅。现版在 Prufrock 南侧的河岸，沿正 Y 移到 (511, −298) 并从停车场接入。场景内车辆复用已有 Model 3。
- **Prufrock** · `prufrock` · 已摆入 `Prufrock_4`。参考 18 的侧视图和刀盘近照，搭了白色分段盾体、钢制刀盘和运输支座。现版再放大两倍，落在 `Gravel terrain` 东侧的灰色场坪。

### 7. X（1 项）

- **X 平台** · `x_platform` · `X_Platform`，左侧悬浮标志，Blender 制作。

## 通用参考

- `source/reference/container_trailer.glb` 是集装箱挂车，可作为 Semi 的配套参考。
- `source/reference/generic_ai_chip.glb` 是通用芯片外形，可用于芯片展区视觉参考。
- `Tesla_AI_Chip_Concept` · `tesla_ai_chip`。右侧悬浮的通用芯片概念模型。
- `Neuralink_Brain` · `telepathy_n1`。带示意植入物的悬浮脑形，与地面 N1 模型指向同一产品。

## 场景地标

- 月球 `Moon` 位于横屏总览的低空带，直径约 150 个场景单位，表面带环形山起伏与暗灰月海。与 HLS 一起缩放和移动，保持脚垫与月面的贴合。单件导出为 `generated/centered-layout-20261121/moon.glb`。

## 原文件名与来源标注

- `source/spacex/falcon_9_block_5.glb` ← `spacex_falcon_9_block_5.glb`，作者 AllThingsSpace，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/spacex-falcon-9-block-5-61067a8b341c4b4b96053d5fa607f232)
- `source/spacex/falcon_heavy.glb` ← `spacex_falcon_heavy.glb`，作者 SunnyChen753/SW fan，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/spacex-falcon-heavy-2f11453207944cedba00e2c6c1aa1269)
- `source/spacex/starship.glb` ← `spacex_starship.glb`，作者 MartianDays，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/spacex-starship-a8a0b69f776841a1a465cd9fb3762fd2)
- `source/spacex/super_heavy.glb` ← `spacex_super_heavy_rocket.glb`，作者 andrew，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/spacex-super-heavy-rocket-ac165015bca244a48d3a5cba3073f981)
- `source/spacex/starship_hls.stl` ← `HLS_Starship.stl`，ASCII STL，26,652 个三角面，作者和授权待确认。
- `source/spacex/starlink_satellite.glb` ← `starlink_spacex_satellite.glb`，作者 Malacodart，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/starlink-spacex-satellite-0a60f6720c5141c9a1c6d71aac108b31)
- `source/spacex/starlink_dish.glb` ← `starlink_satellite_dish.glb`，作者 Malacodart，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/starlink-satellite-dish-84476761b87546d2b23fecfaaf849326)
- `source/tesla/model_3.glb` ← `tesla_m3_model.glb`，作者 wintrez，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/tesla-m3-model-3a602469d7874d1397efa67182198705)
- `source/tesla/model_y_performance.glb` ← `2026_tesla_model_y_performance.glb`，作者 BloxBloger，CC-BY-NC-4.0。 [原模型页面](https://sketchfab.com/3d-models/2026-tesla-model-y-performance-8a0bc252f9da4015a02a7bd99efd4847)
- `source/tesla/cybertruck.glb` ← `tesla_cybertruck.glb`，作者 PolyDucky，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/tesla-cybertruck-1ab0c3f248fa47019c4311abce9731a0)
- `source/tesla/semi.glb` ← `tesla_semi.glb`，作者 Aleksei Rozumnyi，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/tesla-semi-39ffc7c746184e0c9ebd5bbcd0b405dd)
- `source/tesla/cybercab.glb` ← `tesla_cybercab_3d_model.glb`，作者 Grass Grass Grass，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/tesla-cybercab-3d-model-45c25fd8442b45129e47be2e66449ca3)
- `source/tesla/roadster.glb` ← `tesla_roadtser_2026.glb`，作者 asiphy007，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/tesla-roadtser-2026-7630c9fe842d4f5ea86fc1f122753b89)
- `source/tesla/optimus.glb` ← `tesla_optimus.glb`，作者 Mechamaner.V，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/tesla-optimus-2fab5d31927f43729a99a6e8eaf1c7f5)
- `source/tesla/powerwall_2.glb` ← `thuisaccu_-_tesla_powerwall_2.glb`，作者 Wij Techniek，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/thuisaccu-tesla-powerwall-2-4ef1e1cfc48e4e1fa5d87f4bf7e51323)
- `source/tesla/supercharger.glb` ← `tesla_super_charger.__low-poly.glb`，作者 Suyog modak，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/tesla-super-charger-low-poly-b9fc975778f542babbb2e861d32b1acd)
- `source/tesla/gigafactory_austin.glb` ← `tesla_gigafactory-austin_v3_of_v7.glb`，作者 FS Studio Cap Stark Industries，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/tesla-gigafactory-austin-v3-of-v7-55d4eebb550b4848bd52253de27a0b4d)
- `source/reference/container_trailer.glb` ← `international_container_trailer_burnout_3.glb`，作者 amogusstrikesback2，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/international-container-trailer-burnout-3-511da261a74d4cbbafdf38ac18fe69b2)
- `source/reference/generic_ai_chip.glb` ← `objectsotheritemsai_chip.glb`，作者 jameslucino117，CC-BY-4.0。 [原模型页面](https://sketchfab.com/3d-models/objectsotheritemsai-chip-1d871b8d5f654ab3bd7216d135e8c067)

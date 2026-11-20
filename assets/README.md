# 3D 素材清单

本批原件来自 `~/Downloads/3d-file`。整理后的副本集中在本地 `assets/source/`，下方的 `source/` 路径相对于本页所在目录。下载目录里的 Blender 安装包保留在原处。

对照 [项目清单](../docs/PROJECT.md) 的 42 项，本批 17 个独立文件对应 15 项，另有 2 个通用参考文件，均已导入本地 `../Elonomy.blend`。现有 Blender 场景可为额外 3 项提供部件或原型，其余 24 项待补素材。个别对象的尺寸、朝向和材质仍待逐件验收。

在 Blender 的大纲视图展开 `Imported models`，可在 `SpaceX` 和 `Tesla` 下找到各产品。根对象属性包含 `source_file` 和 `product_id`。挂车和通用芯片放在默认隐藏的 `Reference` 集合里，可按需启用。

作者、来源和授权标注取自 GLB 内嵌信息。仓库记录清单和组织路径，模型文件暂保留在本机。公开分享前逐项核对授权及署名。

## 清单对照

### 1. SpaceX（12 项）

- **Falcon 9** · `falcon_9` · 已导入 `source/spacex/falcon_9_block_5.glb`。场景对象 `Falcon_9`。
- **Falcon Heavy** · `falcon_heavy` · 已导入 `source/spacex/falcon_heavy.glb`。场景对象 `Falcon_Heavy`。
- **Starship / Super Heavy** · `starship` · 已导入 `source/spacex/starship.glb`、`source/spacex/super_heavy.glb`。场景对象 `Starship`、`Super_Heavy`。
- **Starship HLS** · `starship_hls` · 已导入 `source/spacex/starship_hls.stl`。场景对象 `HLS`。STL 待确认单位与材质。
- **Starlink** · `starlink` · 已导入 `source/spacex/starlink_satellite.glb`、`source/spacex/starlink_dish.glb`。场景对象 `Starlink_Satellite`、`Starlink_Dish`。卫星用于天空，接收碟用于地面。
- **Starlink Mobile** · `starlink_mobile` · 待补素材。地面接收碟归 Starlink，直连手机服务后续用手机和卫星示意。
- **Starmind（太空轨算力星座）** · `starmind` · 待补素材。本地 `../AI1-space-data-center.glb` 可参考太空算力外观，具体项目对应待核实。
- **Starbase Texas** · `starbase_texas` · 已有发射塔和发射台原型，见本地 `../Colossus-Starship.blend`。待核对与实际场址的对应关系及拆分。
- **佛罗里达发射场** · `florida_launch_sites` · 待补素材。
- **Starbase Louisiana** · `starbase_louisiana` · 待补素材。
- **Bastrop 燃气轮机叶片铸造厂** · `bastrop_turbine_foundry` · 待补素材。
- **Terafab（TeraFab）** · `terafab` · 待补素材。

### 2. Tesla（14 项）

- **Model 3** · `model_3` · 已导入 `source/tesla/model_3.glb`。场景对象 `Model_3`。
- **Model Y** · `model_y` · 已导入 `source/tesla/model_y_performance.glb`。场景对象 `Model_Y`。源文件内标注 CC-BY-NC-4.0。
- **Cybertruck** · `cybertruck` · 已导入 `source/tesla/cybertruck.glb`。场景对象 `Cybertruck`。
- **Semi** · `semi` · 已导入 `source/tesla/semi.glb`。场景对象 `Semi`。配套挂车在通用参考区。
- **Cybercab** · `cybercab` · 已导入 `source/tesla/cybercab.glb`。场景对象 `Cybercab`。
- **Robovan** · `robovan` · 待补素材。
- **Roadster** · `roadster` · 已导入 `source/tesla/roadster.glb`。场景对象 `Roadster`。
- **Full Self-Driving (Supervised)** · `fsd_supervised` · 待补素材。
- **Optimus** · `optimus` · 已导入 `source/tesla/optimus.glb`。场景对象 `Optimus`。
- **Powerwall** · `powerwall` · 已导入 `source/tesla/powerwall_2.glb`。场景对象 `Powerwall`。
- **Megapack** · `megapack` · 已有储能柜场景部件，见本地 `../Colossus-Starship.blend`。待拆分和核对外形。
- **Tesla Solar / Solar Roof** · `tesla_solar` · 待补素材。
- **超级充电网络** · `supercharger` · 已导入 `source/tesla/supercharger.glb`。场景对象 `Supercharger`。
- **超级工厂（Gigafactory）** · `gigafactory` · 已导入 `source/tesla/gigafactory_austin.glb`。场景对象 `Gigafactory`。

### 3. AI 芯片（3 项）

- **AI5** · `ai5` · 待补素材。可参考 `source/reference/generic_ai_chip.glb`，具体型号仍待补。
- **AI6** · `ai6` · 待补素材。可参考 `source/reference/generic_ai_chip.glb`，具体型号仍待补。
- **AI7** · `ai7` · 待补素材。可参考 `source/reference/generic_ai_chip.glb`，具体型号仍待补。

### 4. xAI（6 项）

- **Colossus** · `colossus` · 已有 Blender 楼体细化稿，见本地 `../Colossus-Starship.blend`。待单件导出。
- **Grok** · `grok` · 待补素材。
- **Grok Imagine** · `grok_imagine` · 待补素材。
- **Grok Bot** · `grok_bot` · 待补素材。
- **Grok Build** · `grok_build` · 待补素材。
- **Cursor** · `cursor` · 待补素材。

### 5. Neuralink（4 项）

- **Telepathy（N1）** · `telepathy_n1` · 待补素材。
- **VOICE** · `neuralink_voice` · 待补素材。
- **Blindsight** · `blindsight` · 待补素材。
- **R1 机器人辅助手术系统** · `neuralink_r1` · 待补素材。

### 6. The Boring Company（2 项）

- **Loop** · `boring_loop` · 待补素材。
- **Prufrock** · `prufrock` · 待补素材。

### 7. X（1 项）

- **X 平台** · `x_platform` · 待补素材。

## 通用参考

- `source/reference/container_trailer.glb` 是集装箱挂车，可作为 Semi 的配套参考。
- `source/reference/generic_ai_chip.glb` 是通用芯片外形，可用于芯片展区视觉参考。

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

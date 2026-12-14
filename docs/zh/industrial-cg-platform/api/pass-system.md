---
title: "Pass 与 AOV 系统"
description: "本文档介绍 Industrial CG Platform 如何扩展 Blender 的渲染 Pass 与 AOV 系统，涵盖 Atmosphere 通道、材质通道灯光 AOV 与 Deep EXR 输出管线。"
---
# Pass 与 AOV 系统

本文档介绍 Industrial CG Platform 如何扩展 Blender 的渲染 Pass 与 AOV 系统。

## Atmosphere 通道

| Pass 类型 | 内部名称 | 说明 |
| --- | --- | --- |
| `PASS_ATMOSPHERE` | `Atmosphere` | 独立 RGBA 通道，输出相机可见的 `Atmosphere Volume` 大气散射贡献与不透明度遮罩 |

用 `view_layer.cycles.use_pass_atmosphere` 开启独立 RGBA 通道。雾光也计入 `Combined_<lg>`。RGB 通道 `volume_<lg>` 和 `volume_direct_<lg>` 分别需要开启 Light Pass AOVs 下对应的 Volume 选项。

## 材质通道灯光 AOV 注册

当 ViewLayer 开启 `view_layer.cycles.use_lightgroup_light_pass_aovs` 时，系统会在渲染同步阶段按灯光组注册额外通道。

### 注册流程

```
Scene sync → Film setup → 遍历可拆分灯光组：
  → 注册 Combined_<lg>
  → 注册 diffuse_<lg> / diffuse_direct_<lg> / diffuse_indirect_<lg>（若已启用）
  → 注册 glossy_<lg> / glossy_direct_<lg> / glossy_indirect_<lg>（若已启用）
  → 注册 transmission_<lg> / transmission_direct_<lg> / transmission_indirect_<lg>（若已启用）
  → 注册 volume_<lg> / volume_direct_<lg> / volume_indirect_<lg>（若已启用）
```

### 通道命名规则

```
<lobe>_<LightgroupName>                     # 合并分量通道
<lobe>_<direct|indirect>_<LightgroupName>   # 直接 / 间接拆分通道
```

其中：
- **lobe**（小写）：`diffuse`、`glossy`、`transmission`、`volume`
- **direction**（小写）：`direct`、`indirect`
- **LightgroupName**：用户定义的灯光组名称

每个灯光组仍保留标准的 `Combined_<lg>` 通道。

### Film 偏移映射

每个已注册通道在 Cycles Film 缓冲区中都拥有唯一偏移量；`lightgroup_split_index` 数组将每个灯光组启用的拆分通道映射到对应的 Film 偏移，并在内核中通过 `kernel_data_fetch(lightgroup_split_index, index)` 访问。

## Pass 回读

### 通道身份保持

逐灯光组拆分通道在回读阶段严格通过自身的实际 `PassType` 身份匹配，而非匹配第一个通用 Pass 类型，从而避免直接光通道变空或不同分量之间发生串台（`intern/cycles/integrator/path_trace_tile.h`）。

### 合成器集成

Atmosphere 与材质通道灯光 AOV 均作为标准 Blender 渲染通道暴露，可直接出现在：
- Blender 合成器的 `Render Layers` 节点输出端口。
- 图像编辑器的通道下拉选择器。
- Multi-Layer EXR 中的命名图层。设置 `scene.render.image_settings.media_type = "MULTI_LAYER_IMAGE"`。读取 multipart EXR 时请遍历所有 part。

## Deep EXR 输出管线

每个 ViewLayer 用一个启用的 `File Output` 节点，格式选 `Deep EXR`，只从 `Render Layers` 直连一条线。接 `Image` 输出 RGBA、Z 和 ZBack，接 `Alpha` 输出 A、Z 和 ZBack。两者都要时请分开节点和路径。降噪、调色放在单独的平面输出分支。

1. Cycles 根据 `KernelFilm.use_deep_output` 与 `deep_simple_mode`（Simple / Physical）或 Alpha-only 策略分配每图块的深度样本缓冲。
2. 路径追踪期间，表面几何体、物体体积、原生 World Volume 与 `Atmosphere Volume` 的深度区间统一写入 Deep 缓冲。
3. 写出前使用相互独立的 `deep_merge_tolerance` 与 `deep_alpha_merge_tolerance` 阈值压缩样本，并通过 OpenEXR Deep Scanline API 输出（支持 `RLE`、`ZIPS` 与 `None`）。

### Deep Tile Budget

`scene.cycles.deep_tile_budget_mb`（默认 `1024` MiB，`0` 移除配额）用于约束每个渲染设备的 Deep 工作内存占用；超出预算时 Cycles 会自动缩小有效图块尺寸，不会直接降低深度精度或合并样本。

## 相关源码文件

| 文件 | 用途 |
| --- | --- |
| `intern/cycles/scene/film.cpp` | Pass 注册与 Film 初始化 |
| `intern/cycles/kernel/film/atmosphere_passes.h` | Atmosphere RGBA 通道与按灯组写入体积通道 |
| `intern/cycles/integrator/path_trace_tile.h` | 保持身份的图块级 Pass 回读 |
| `intern/cycles/blender/addon/engine.py` | 灯光组拆分通道描述符（`_LIGHTGROUP_SPLIT_PASS_DESCRIPTORS`） |
| `intern/cycles/blender/addon/properties.py` | Cycles 通道与 Deep 属性定义 |
| `source/blender/render/intern/pipeline.cc` | Blender 渲染管线通道集成 |
| `intern/cycles/kernel/types.h` | 内核 Pass 枚举（`PASS_ATMOSPHERE`） |

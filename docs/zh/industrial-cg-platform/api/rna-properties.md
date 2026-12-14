---
title: "RNA 属性"
description: "本文档记录 Industrial CG Platform 在 Blender 数据模型中新增或公开的 RNA 属性，涵盖实时大气灯光雾 Atmosphere Volume、灯光运动模糊、Deep EXR、Overscan、阴影颜色与材质通道灯光 AOV。"
---
# RNA 属性

本文档记录 Industrial CG Platform 在 Blender 数据模型中新增或公开的 RNA 属性。

## ViewLayer Cycles 属性（`CyclesRenderLayerSettings`）

### `use_pass_atmosphere`

| 属性 | 值 |
| --- | --- |
| **类型** | `BoolProperty` |
| **默认值** | `False` |
| **说明** | 输出相机可见的实时大气灯光雾散射贡献与不透明度遮罩（`Atmosphere` RGBA 通道） |
| **UI 位置** | Properties > View Layer > Passes > Light > Atmosphere |

```python
view_layer = bpy.context.view_layer
view_layer.cycles.use_pass_atmosphere = True
```

### `use_lightgroup_light_pass_aovs`

| 属性 | 值 |
| --- | --- |
| **类型** | `BoolProperty` |
| **默认值** | `False` |
| **说明** | 启用逐灯光组材质通道分量输出 |
| **UI 位置** | Properties > View Layer > Passes > Light Groups > Light Pass AOVs |

```python
view_layer.cycles.use_lightgroup_light_pass_aovs = True
```

### 逐分量 AOV 布尔属性

每个分量（`diffuse`、`glossy`、`transmission`、`volume`）在 `view_layer.cycles` 上均提供 `all`、`combined`、`direct` 与 `indirect` 四个开关：

```python
crl = bpy.context.view_layer.cycles
crl.use_lightgroup_light_pass_aov_diffuse_all = False
crl.use_lightgroup_light_pass_aov_diffuse_combined = True
crl.use_lightgroup_light_pass_aov_diffuse_direct = True
crl.use_lightgroup_light_pass_aov_diffuse_indirect = True
crl.use_lightgroup_light_pass_aov_glossy_direct = True
crl.use_lightgroup_light_pass_aov_glossy_indirect = True
crl.use_lightgroup_light_pass_aov_transmission_direct = True
crl.use_lightgroup_light_pass_aov_transmission_indirect = True
crl.use_lightgroup_light_pass_aov_volume_combined = True
crl.use_lightgroup_light_pass_aov_volume_direct = True
crl.use_lightgroup_light_pass_aov_volume_indirect = True
```

## 实时大气灯光雾世界着色器节点（`ShaderNodeAtmosphereVolume`）

位于世界着色器节点树中（`Add > Shader > Atmosphere Volume`），其 `Atmosphere` 输出端口连入 `World Output > Volume`。

- **程序化输入端口**：`Density`（`Float`，默认 `0.0`，范围 `0.0`–`1000.0`）与 `Color`（`Color`，默认 `(1.0, 1.0, 1.0, 1.0)`）。
- **均匀节点属性**（存储于 `NodeShaderAtmosphereVolume`）：

| 属性 | 类型 | 默认值 | 范围 | 说明 |
| --- | --- | --- | --- | --- |
| `attenuation` | `FloatProperty` | `0.0` | `0.0` – `FLT_MAX`（UI `0.0`–`1000.0`） | 单位距离的额外均匀吸收系数 |
| `attenuation_color` | `FloatVectorProperty` (`COLOR`) | `(1.0, 1.0, 1.0)` | `0.0` – `1.0` | 均匀吸收染色（纯白不叠加额外色彩吸收） |
| `anisotropy` | `FloatProperty` (`FACTOR`) | `0.0` | `-1.0` – `1.0` | 均匀散射方向性 |
| `samples_per_light` | `IntProperty` | `8` | `1` – `64` | 每个相机采样对每盏有贡献光源的大气采样次数 |
| `camera_visibility` | `FloatProperty` (`FACTOR`) | `1.0` | `0.0` – `1.0` | 相机可见的大气贡献比例 |

```python
import bpy
world = bpy.context.scene.world
nt = world.node_tree
atmo = nt.nodes.new("ShaderNodeAtmosphereVolume")
atmo.inputs["Density"].default_value = 0.05
atmo.inputs["Color"].default_value = (0.75, 0.85, 1.0, 1.0)
atmo.attenuation = 0.01
atmo.anisotropy = 0.35
atmo.samples_per_light = 8
atmo.camera_visibility = 1.0
output = next(n for n in nt.nodes if n.type == "OUTPUT_WORLD" and n.is_active_output)
if not output.inputs["Volume"].is_linked:
    nt.links.new(atmo.outputs["Atmosphere"], output.inputs["Volume"])
```

## 灯光属性与灯光运动模糊

### `Light.shadow_color`

| 属性 | 值 |
| --- | --- |
| **类型** | `FloatVectorProperty` (RGB) |
| **默认值** | `(0.0, 0.0, 0.0)` — 无阴影染色 |
| **子类型** | `COLOR` |
| **范围** | 每通道 `0.0` / `1.0` |
| **说明** | 应用于该灯光阴影区域的染色（Area Portal 禁用） |
| **UI 位置** | Properties > Object Data > Light |

```python
light = bpy.data.lights['Key']
light.shadow_color = (0.1, 0.05, 0.2)  # 微妙紫色阴影色调
```

### 灯光物体运动模糊（`CyclesObjectSettings`）

Industrial CG Platform 为 `LIGHT` 物体公开了 Blender 现有的 `Object.cycles` 运动模糊控件（Area Portal 自动置灰；灯光不显示 `use_deform_motion`）：

| 属性 | 类型 | 默认值 | 范围 | 说明 |
| --- | --- | --- | --- | --- |
| `Object.cycles.use_motion_blur` | `BoolProperty` | `True` | — | 为该灯光开启快门时间运动模糊 |
| `Object.cycles.motion_steps` | `IntProperty` | `1` | `1` – `7` | 子帧采样精度（实际步数为 `2^steps + 1`，最高 `129` 步） |

```python
light_obj = bpy.data.objects['Key']
light_obj.cycles.use_motion_blur = True
light_obj.cycles.motion_steps = 3  # 9 个运动步数
```

## 世界属性

### `World.cycles.shadow_color`

| 属性 | 值 |
| --- | --- |
| **类型** | `FloatVectorProperty` (RGB) |
| **默认值** | `(0.0, 0.0, 0.0)` — 无阴影染色 |
| **子类型** | `COLOR` |
| **范围** | 每通道 `0.0` / `1.0` |
| **说明** | 应用于世界环境光阴影区域的染色（需开启 `World.cycles.use_shadows`） |
| **UI 位置** | Properties > World > Settings > Surface |

```python
world = bpy.data.worlds['World']
world.cycles.shadow_color = (0.05, 0.08, 0.15)  # 冷蓝色世界阴影
```

## Blender 核心扩展

### `PROP_SEARCH_KEEP_ORDER`

| 属性 | 值 |
| --- | --- |
| **类型** | `PropertyRNA` 上的 RNA 标志位 |
| **位置** | `source/blender/makesrna/RNA_types.hh` |
| **用途** | 在 `template_search` 中跳过对 RNA 集合的字母重排序 |

该标志位应用于 `Scene.view_layers`，确保原生 ViewLayer 选择器遵循真实的 RNA 顺序（由 ViewLayer 管理器排序决定），而非强制按字母顺序排列。

```cpp
// source/blender/makesrna/intern/rna_scene.cc
RNA_def_property_flag(prop, PROP_SEARCH_KEEP_ORDER);
```

## Cycles Overscan 属性（`Scene.cycles`）

### `CyclesRenderSettings.overscan_mode`

| 属性 | 值 |
| --- | --- |
| **类型** | `Enum` (`'PERCENTAGE'`, `'PIXELS'`) |
| **默认值** | `'PERCENTAGE'` |
| **说明** | 溢画幅尺寸计算模式 |
| **UI 位置** | Properties > Output > Overscan > Mode |

### `CyclesRenderSettings.overscan_size`

| 属性 | 值 |
| --- | --- |
| **类型** | `FloatProperty` |
| **默认值** | `0.0`（范围：`0.0` 到 `100.0`） |
| **说明** | 四周统一的溢画幅扩展百分比，基于画幅长边 `max(width, height)` 计算 |
| **UI 位置** | Properties > Output > Overscan > Amount |

### 像素边缘属性（Pixels 模式）

当 `overscan_mode` 为 `'PIXELS'` 时可用：
- `CyclesRenderSettings.overscan_left`（Int，默认 `0`）
- `CyclesRenderSettings.overscan_right`（Int，默认 `0`）
- `CyclesRenderSettings.overscan_bottom`（Int，默认 `0`）
- `CyclesRenderSettings.overscan_top`（Int，默认 `0`）

```python
scene = bpy.context.scene
scene.cycles.overscan_mode = 'PERCENTAGE'
scene.cycles.overscan_size = 10.0
```

## Deep EXR 属性

每个 ViewLayer 用一个启用的 `File Output` 节点，格式选 `Deep EXR`，只从 `Render Layers` 直连一条线。接 `Image` 输出 RGBA、Z 和 ZBack，接 `Alpha` 输出 A、Z 和 ZBack。两者都要时请分开节点和路径。降噪、调色放在单独的平面输出分支。

`ViewLayer.use_deep` 默认值为 `False`，供 Industrial AOV Connector 标记需创建节点的层。实际捕获由 Deep EXR 输出配置触发。

### `ImageFormatSettings.deep_merge_tolerance` 与 `deep_alpha_merge_tolerance`

| 属性 | 类型 | 默认值 | 范围 | 说明 |
| --- | --- | --- | --- | --- |
| `deep_merge_tolerance` | `FloatProperty` | `0.01` | `0.0` – `1.0` | 在该深度距离内合并兼容表面或体积样本，独立于 Alpha 差异（`0` 关闭深度合并压缩） |
| `deep_alpha_merge_tolerance` | `FloatProperty` | `0.01` | `0.0` – `1.0` | 在投影深度邻域与该局部 Alpha 差异内合并兼容样本，独立于深度容差（`0` 关闭 Alpha 合并压缩） |

### `CyclesRenderSettings.deep_simple_mode`

| 属性 | 值 |
| --- | --- |
| **类型** | `BoolProperty` |
| **默认值** | `True` |
| **说明** | 从未降噪 Beauty 重建 Deep 表面与体积颜色，而非记录原生深度颜色 |
| **UI 位置** | Properties > Render > Performance > Deep > Simple Mode |

```python
import bpy
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.render.save_output = True
scene.render.image_settings.media_type = "IMAGE"
scene.render.image_settings.file_format = "DEEP_EXR"
scene.cycles.deep_simple_mode = True   # Simple 模式（默认）
# scene.cycles.deep_simple_mode = False  # Physical
```

### `CyclesRenderSettings.deep_tile_budget_mb`

| 属性 | 值 |
| --- | --- |
| **类型** | `IntProperty` |
| **默认值** | `1024`（范围：`0` 到 `65536`） |
| **说明** | 渲染设备上 Deep 处理的工作内存预算（单位 MiB；`0` 移除配额限制，主机与设备内存上限仍适用） |
| **UI 位置** | Properties > Render > Performance > Memory > Deep Tile Budget |

## 相关源码文件

| 文件 | 用途 |
| --- | --- |
| `source/blender/makesrna/intern/rna_nodetree.cc` | `ShaderNodeAtmosphereVolume` RNA 属性定义 |
| `source/blender/nodes/shader/nodes/node_shader_atmosphere_volume.cc` | `Atmosphere Volume` 节点声明与面板布局 |
| `source/blender/makesrna/intern/rna_scene.cc` | `deep_merge_tolerance`、`deep_alpha_merge_tolerance`、`PROP_SEARCH_KEEP_ORDER` |
| `source/blender/makesrna/intern/rna_light.cc` | `Light.shadow_color` RNA 定义 |
| `intern/cycles/blender/addon/properties.py` | Cycles Overscan、Deep、`use_pass_atmosphere`、Light Pass AOV 与 `motion_steps` |
| `intern/cycles/blender/addon/ui.py` | Atmosphere、灯光运动模糊、Deep、Shadow Color 与 Light Pass AOV 面板 |
| `scripts/startup/bl_ui/properties_output.py` | Overscan 输出面板 UI 布局 |

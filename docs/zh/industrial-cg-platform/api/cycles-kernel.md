---
title: "Cycles 内核扩展"
description: "本文档介绍 Industrial CG Platform 在 Cycles C++ 内核层面为 Deep EXR、实时大气灯光雾 Atmosphere Volume、灯光运动模糊、阴影颜色与材质通道灯光 AOV 所做的扩展。"
---
# Cycles 内核扩展

本文档介绍 Industrial CG Platform 在 Cycles 渲染引擎 C++ 内核层面所做的扩展。

## Deep EXR 内核扩展

### KernelFilm 字段

```cpp
// intern/cycles/kernel/data_template.h (KernelFilm)
int use_deep_output;
int deep_simple_mode;
int deep_optical_only_kernel;
int deep_max_samples;
int deep_width;
int deep_height;
uint64_t deep_samples_ptr;
uint64_t deep_sample_counts_ptr;
```

### Deep 输出管线

1. 当场景输出或合成器 `File Output` 节点目标为 `Deep EXR` 时按需启用 Deep 采集。
2. **Simple 模式**（`deep_simple_mode = 1`，默认）在追踪期间记录深度与不透明度区间，再由未降噪 Beauty 分配色彩；**Physical 模式**（`deep_simple_mode = 0`）在各深度区间直接记录原生辐射度。
3. 表面几何体、物体体积、原生 World Volume 与 `Atmosphere Volume` 在 **CPU** 与 **NVIDIA RTX OptiX** 上共用统一 Deep 采集路径。

## 实时大气灯光雾 (Atmosphere Volume) 内核扩展

### KernelAtmosphereVolume 结构体

```cpp
// intern/cycles/kernel/data_template.h
KERNEL_STRUCT_BEGIN(KernelAtmosphereVolume, atmosphere_volume)
KERNEL_STRUCT_MEMBER(atmosphere_volume, float4, color)
KERNEL_STRUCT_MEMBER(atmosphere_volume, float4, attenuation_color)
KERNEL_STRUCT_MEMBER(atmosphere_volume, float, density)
KERNEL_STRUCT_MEMBER(atmosphere_volume, float, attenuation)
KERNEL_STRUCT_MEMBER(atmosphere_volume, float, anisotropy)
KERNEL_STRUCT_MEMBER(atmosphere_volume, float, camera_visibility)
KERNEL_STRUCT_MEMBER(atmosphere_volume, int, enabled)
KERNEL_STRUCT_MEMBER(atmosphere_volume, int, samples_per_light)
KERNEL_STRUCT_MEMBER(atmosphere_volume, int, density_program_shader)
KERNEL_STRUCT_MEMBER(atmosphere_volume, int, color_program_shader)
KERNEL_STRUCT_END(KernelAtmosphereVolume)
```

### 积分器与 Film 集成

- `intern/cycles/kernel/integrator/atmosphere_volume*.h` 实现面向 Point、Spot、Area 与 Sun 光源的相机射线体积散射与吸收，结合保守光源包围盒（`atmosphere_bounds_offset`）以及程序化 `Density`/`Color` 着色器求值。
- `intern/cycles/kernel/film/atmosphere_passes.h` 将雾散射辐射度累积写入 `Combined`、`PASS_ATMOSPHERE`（`film.pass_atmosphere`），以及逐灯光组的 `Combined_<lg>`、`volume_<lg>` 与 `volume_direct_<lg>` 通道。
- `intern/cycles/kernel/integrator/atmosphere_volume_deep.h` 将大气深度段接入 Deep EXR 缓冲（支持 Alpha-only、Simple 与 Physical）。

## 灯光运动模糊内核扩展

### 积分器标志与动态光源采样

```cpp
// intern/cycles/kernel/types.h
KERNEL_INTEGRATOR_LIGHT_MOTION = (1 << 2)
```

- 解析光源（**Point**、**Spot**、**Area**、**Sun**）在 sample、intersect、eval、UV、MNEE、volume 及 Atmosphere Volume 路径中统一按当前 `ray.time` 插值世界变换、Radius/Size/Scale 以及受支持的材质输入。
- **Light Tree**：动态光源在现有单棵 Light Tree 中发布全快门保守包围盒、光锥与峰值能量，无需额外建第二棵树或关闭 Light Tree。
- **Constant 快门**：均匀平坦的 Constant 快门曲线跳过反 CDF 查表构建，直接进行均匀时间采样（`time = u`）。

## 阴影颜色内核扩展

```cpp
// intern/cycles/kernel/types.h
KERNEL_INTEGRATOR_SHADOW_COLOR = (1 << 1)
// KernelLight, including the World background light
float shadow_color[3];
```

阴影颜色在积分器的阴影求值路径中生效，仅对遮挡阴影区域着色，不影响非遮挡区域的正常受光。

## 材质通道灯光 AOV

### 拆分分量索引系统

```cpp
// intern/cycles/kernel/data_template.h
int lightgroup_split_index_count;
// 在内核中通过 kernel_data_fetch(lightgroup_split_index, index) 访问
```

将每个可拆分灯光组启用的分量通道（`diffuse`、`glossy`、`transmission`、`volume` × `combined`/`direct`/`indirect`）映射至其 Cycles Film 缓冲区偏移。

### 环境光与有限光源修复

- 世界/环境灯光组分通道采用显式贡献类型判断，避免在关闭 `Background` 与 `Emission` 通道时发生 `PASS_UNUSED` 偏移冲突（`shade_surface.h`）。
- 有限光源直接命中（`PRIMITIVE_LAMP`）写入对应分量通道族，自发光网格保持仅合并模式（`shade_light.h`）。

## 相关源码文件

| 文件 | 用途 |
| --- | --- |
| `intern/cycles/kernel/types.h` | Pass 枚举（`PASS_ATMOSPHERE`）、积分器标志（`KERNEL_INTEGRATOR_SHADOW_COLOR`、`KERNEL_INTEGRATOR_LIGHT_MOTION`） |
| `intern/cycles/kernel/data_template.h` | `KernelAtmosphereVolume`、`KernelFilm` Deep 字段、`atmosphere_bounds_offset` |
| `intern/cycles/kernel/integrator/atmosphere_volume*.h` | Atmosphere Volume 散射、光源包围盒、可见性与 Deep 集成 |
| `intern/cycles/kernel/film/atmosphere_passes.h` | Atmosphere RGBA 通道与按灯光组写入体积通道 |
| `intern/cycles/kernel/film/write.h` | 含灯光组拆分通道的 Film 写入函数 |
| `intern/cycles/kernel/integrator/shade_surface.h` | 含环境光灯光组修复的表面着色 |
| `intern/cycles/kernel/integrator/shade_light.h` | 含直接命中分量与灯光运动支持的光源着色 |
| `intern/cycles/integrator/path_trace_tile.h` | 保持通道身份的图块级 Pass 回读 |

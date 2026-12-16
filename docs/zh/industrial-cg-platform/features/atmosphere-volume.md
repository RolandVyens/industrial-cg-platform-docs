---
title: Blender Cycles 实时大气灯光雾使用指南
description: "了解如何在 Blender Cycles 中使用 Atmosphere Volume 世界着色器节点生成快速体积光束与大气散射，并原生输出 Deep EXR 与灯光组体积通道。"
cover: "/features/atmosphere-volume.webp"
---
# 实时大气灯光雾

<Badge type="tip" text="已发布" />

## 功能介绍

**实时大气灯光雾（`Atmosphere Volume`）**是 Industrial CG Platform 为 Cycles 打造的专用世界着色器节点与体积散射管线，用于快速生成体积光束（丁达尔光 / God Rays）、大气散射与距离吸收效果。将其直接连入 **World Output** 的 `Volume` 接口后，渲染器会沿相机视线直接对点光源（Point）、聚光灯（Spot）、面光源（Area）与太阳光（Sun）进行大气采样——在保持干净细光束与高交互视口响应的同时，避免传统通用世界体积路径追踪带来的高噪点与漫长渲染耗时。

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/features/atmosphere-volume.webp" target="_blank" rel="noopener"><img src="/features/atmosphere-volume.webp" alt="Industrial CG Platform 中使用 Atmosphere Volume 渲染的城市街道太阳丁达尔光、天桥体积阴影与大气散射效果" loading="lazy"></a>
<figcaption>在 Cycles 中使用 Atmosphere Volume 渲染的太阳丁达尔光束、天桥体积阴影与远景大气散射效果。</figcaption>
</figure>

## 核心优势

- **大规模多灯快速体积光** — 面向复杂多灯光 VFX 场景设计（从单扇窗户光柱到数百上千盏聚光灯），逐灯采样与相机采样直接联动，稳定呈现细光束；在千灯测试场景中（NVIDIA GeForce RTX 4080 SUPER，1048 × 695，16 视口采样）可实现 **10–12 FPS 实时视口渲染**。
- **光源类型** — Point、Spot 和 Area 可产生局部光束。Sun 提供方向性散射与阴影，保留相机视线上的吸收，不额外计算到太阳的光程吸收。
- **程序化浓度与色彩输入** — `Density` 与 `Color` 接口支持接入程序化节点树（例如通过 `Geometry > Position` 驱动高度衰减或噪波变化）。
- **独立 `Atmosphere` 通道与灯光组联动** — 可将相机可见的雾贡献与不透明度遮罩输出为独立 `Atmosphere` 渲染通道，同时自动将各灯光组的雾光写入现有 `volume_<lg>` / `volume_direct_<lg>` 与 `Combined_<lg>` 通道。
- **Deep EXR** — CPU 与 NVIDIA RTX OptiX 支持用 Alpha-only 输出遮罩，或用 Simple 和 Physical 输出带颜色的 Deep。

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/atmosphere-volume/thousand-lights-city.webp" target="_blank" rel="noopener"><img src="/screenshots/atmosphere-volume/thousand-lights-city.webp" alt="Industrial CG Platform 中使用 Atmosphere Volume 渲染的 4K 千灯城市场景" loading="lazy"></a>
<figcaption>在 Cycles OptiX 下使用 Atmosphere Volume 渲染的 4K 千灯城市场景，展现大规模多光源环境中的稳定细光束。</figcaption>
</figure>

## 如何启用

### 1. 添加世界着色器节点

1. 将 **Shader Editor** 切换至 **World**（世界）模式。
2. 添加 **Atmosphere Volume** 节点（`Add > Shader > Atmosphere Volume`）。
3. 将节点的 **Atmosphere** 输出连接到 **World Output** 节点的 **Volume** 输入口。
4. 将 **Density** 调至大于 `0.0`（按场景尺度通常从 `0.02`–`0.1` 起步），再根据画面需求调节 **Color**、**Attenuation** 与 **Anisotropy**。

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/atmosphere-volume/world-shader-node.webp" target="_blank" rel="noopener"><img src="/screenshots/atmosphere-volume/world-shader-node.webp" alt="世界着色器编辑器中将 Atmosphere Volume 节点连接到 World Output Volume 接口" loading="lazy"></a>
<figcaption>将 Atmosphere Volume 连入 World Output 的 Volume 接口。Density 与 Color 支持程序化节点输入，其余五项均匀参数直接位于节点面板上。</figcaption>
</figure>

### 2. 开启 `Atmosphere` 独立渲染通道（可选）

1. 打开 **Properties > View Layer Properties > Passes > Light**。
2. 勾选 **Atmosphere**，即可将相机可见的大气散射贡献与不透明度遮罩输出为独立的 RGBA 通道。

<figure class="doc-screenshot doc-screenshot--compact">
<a href="/screenshots/atmosphere-volume/view-layer-atmosphere-pass.webp" target="_blank" rel="noopener"><img src="/screenshots/atmosphere-volume/view-layer-atmosphere-pass.webp" alt="View Layer Properties Passes Light 面板中勾选 Atmosphere 通道" loading="lazy"></a>
<figcaption>在 View Layer Properties > Passes > Light 中启用 Atmosphere 通道，便于在合成中独立调节雾效与遮罩。</figcaption>
</figure>

## 节点输入与参数

`Density` 与 `Color` 为着色器输入端口，支持连接程序化节点网络（请使用 `Geometry > Position` 或显式坐标）；其余五项为均匀节点属性。

| 参数 | 类型 | 默认值 | 范围 | 说明 |
| --- | --- | --- | --- | --- |
| **Density** | Float 输入口 | `0.0` | `0.0` – `1000.0` | 雾散射浓度。支持接入基于 `Geometry > Position` 的程序化节点。 |
| **Color** | Color 输入口 | `(1.0, 1.0, 1.0)` | RGB | 散射光染色。支持接入带显式坐标的程序化节点。 |
| **Attenuation** | Float 属性 | `0.0` | `0.0` – `1000.0`（UI） | 单位距离的额外均匀吸收系数。 |
| **Attenuation Color** | Color 属性 | `(1.0, 1.0, 1.0)` | `0.0` – `1.0` RGB | 均匀吸收染色；纯白色表示不叠加额外色彩吸收。 |
| **Anisotropy** | Float 因子 | `0.0` | `-1.0` – `1.0` | 均匀散射方向性：`0` 为各向同性，正值为前向散射（迎光更亮），负值为后向散射。 |
| **Samples per Light** | Int 属性 | `8` | `1` – `64` | 每个相机采样对每盏有贡献光源的雾采样次数。提高数值可进一步稳定极细聚光灯光束。 |
| **Camera** | Float 因子 | `1.0` | `0.0` – `1.0` | 相机可见的大气散射贡献比例。 |

::: tip 程序化纹理坐标提示
使用 Noise、Wave 等程序化纹理驱动 **Density** 或 **Color** 时，请显式连接 **Geometry > Position**（或其他世界空间坐标）到纹理的 `Vector` 输入口；未连接坐标时，纹理向量将回退使用其存储默认值。
:::

## 灯光组、渲染通道与 Deep EXR

### 独立 `Atmosphere` 通道

开启 **View Layer Properties > Passes > Light > Atmosphere** 后，Cycles 会将相机可见的实时大气灯光雾散射结果与不透明度遮罩写入 `Atmosphere` RGBA 通道，可直接在合成器（`Render Layers`）、图像编辑器以及多层 EXR 中读取。

### 按灯光组路由至体积通道

分组灯光的雾光计入 `Combined_<lg>`。在 **Light Pass AOVs > Volume** 中勾选 **Combined** 才会输出 `volume_<lg>`，勾选 **Direct** 才会输出 `volume_direct_<lg>`。两者都含同一份直接雾光，合成时只计一次。

### 原生 Deep EXR 深度输出

`Atmosphere Volume` 在 **CPU** 与 **NVIDIA RTX OptiX** 后端下与 [Deep EXR 深度输出](/zh/industrial-cg-platform/features/deep-exr) 原生打通：

- 支持 **Alpha-only**、**Simple** 与 **Physical** 三种 Deep EXR 模式。
- 在 Nuke 中按实际插片深度检查遮挡。采样与压缩会影响浓雾的透明度。

## 已知限制

- **不包含发光网格（Emissive Mesh）** — `Atmosphere Volume` 仅对 **Point**、**Spot**、**Area** 与 **Sun** 四类解析光源进行散射计算，自发光网格物体不会产生大气灯光雾光束。
- **强遮挡弱灯组噪声权衡** — 在遮挡极重的多灯场景中，贡献极弱或几乎被遮挡的灯光组仍可能需要提高相机采样或 `Samples per Light` 以获得更干净的收敛效果。
- **支持后端** — 已在 **CPU** 与 **NVIDIA RTX OptiX** 后端完成验证。

## 相关文档

- [Deep EXR 深度输出](/zh/industrial-cg-platform/features/deep-exr) — 搭配 Atmosphere Volume 与 World Volume 输出 Deep EXR。
- [材质通道灯光 AOV](/zh/industrial-cg-platform/features/lightgroup-lobe-passes) — 按灯光组拆分 `volume_<lg>` 与 `volume_direct_<lg>` 通道。
- [灯光运动模糊](/zh/industrial-cg-platform/features/light-motion-blur) — 动态光源在快门区间内的运动采样（含雾中运动灯支持）。
- [RNA 属性 (API)](/zh/industrial-cg-platform/api/rna-properties) — `ShaderNodeAtmosphereVolume` 与 `use_pass_atmosphere` 的 Python API 参考。
- [Cycles 内核扩展 (API)](/zh/industrial-cg-platform/api/cycles-kernel) — `KernelAtmosphereVolume` 与内核积分器实现说明。

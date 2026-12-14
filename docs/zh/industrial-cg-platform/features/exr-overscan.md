---
title: 如何在 Blender 中渲染真实的 EXR Overscan 且不改变相机取景
description: "学习如何在 Blender Cycles 中渲染真正的 EXR Overscan，完美保留 displayWindow 元数据，为 Nuke 镜头畸变工作流提供支持。"
cover: "/features/overscan.webp"
---
# EXR Overscan

<Badge type="tip" text="已发布" />

## 功能介绍

EXR Overscan（溢画幅）是 Industrial CG Platform 中的一项渲染功能，它允许 Blender Cycles 渲染引擎在标准相机画幅大小之外计算额外的像素边缘。

当导出为 OpenEXR 时，渲染引擎会将标准的交付分辨率保留在 EXR `displayWindow`（显示窗口）元数据中，同时将较大的溢画幅画布边界写入 `dataWindow`（数据窗口）元数据。这保证了在不拉伸交付宽高比或缩放裁剪画幅的前提下，将多余的边缘像素保存到文件中。

## 为什么使用它

- **下游 VFX 画面缓冲** — 满足标准 VFX 管线的要求，为合成软件中的镜头反畸变、模拟相机抖动以及 2D/3D 运动跟踪提供画幅外的边缘像素缓冲。
- **防止边缘拉伸** — 避免在运动镜头平移、旋转或投影图像时产生黑边或像素插值拉伸。

## 如何启用

溢画幅设置位于 **输出属性 (Output Properties)** 选项卡的 **Overscan** 面板中（直接位于 **Format** 面板下方）。

1. 将 **渲染引擎 (Render Engine)** 设置为 `Cycles`。
2. 禁用 Format 面板下的 **Render Region**（当渲染区域处于激活状态时，溢画幅会被禁用）。
3. 单图输出在 **Media Type > Image** 下选择 `OpenEXR` 或 `Deep EXR` 格式。多层文件直接选择 **Media Type > Multi-Layer EXR**。
4. 在 **Overscan** 面板中配置您的溢画幅边缘大小。

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/exr-overscan/output-properties-overscan.webp" target="_blank" rel="noopener"><img src="/screenshots/exr-overscan/output-properties-overscan.webp" alt="Industrial CG Platform 输出属性中的 Overscan 面板，使用 Percentage 模式并设置为 10%" loading="lazy"></a>
<figcaption>Overscan 面板位于 Format 正下方。图中使用 Percentage 模式和 10% 示例值；Render Region 已关闭，因此参数可用。</figcaption>
</figure>

::: info 启用限制条件
在以下情况下，Overscan 面板将呈灰色不可用状态：
- 选择了非 Cycles 渲染引擎（Eevee 或 Workbench）。
- 启用了 **Render Region**。
:::

## 属性参数

| 参数 | 尺寸模式 | 默认值 | 描述 |
| --- | --- | --- | --- |
| **Mode** | 枚举 | `PERCENTAGE` | 尺寸计算方式：`PERCENTAGE`（百分比）或 `PIXELS`（像素）。 |
| **Amount** | 百分比 | `0.0` | 四周统一的溢画幅扩展百分比，按画幅长边 `max(width, height)` 计算（RNA 属性：`overscan_size`）。 |
| **Left / Right / Bottom / Top** | 像素 | `0` | 四个边缘各自的具体扩展像素（仅在 `PIXELS` 模式下可用）。 |

## EXR 窗口语义

为了确保下游合成软件（如 Foundry Nuke 或 Blackmagic Fusion）正确解析带有溢画幅的 EXR 文件，Industrial CG Platform 遵循官方 OpenEXR 窗口标准：

- **显示窗口 (`displayWindow`)**：定义交付的图像格式大小（例如 `1920x1080`，原点为 `(0, 0)`）。这决定了合成工具中项目的分辨率。
- **数据窗口 (`dataWindow`)**：定义文件实际存储像素的包围盒。由于 Percentage 模式按画幅长边统一计算四周扩展（`ceil(percentage / 100 × max(width, height))`），因此 `1920x1080` 画幅设置 10% 会在四边各增加 `192 px`，数据窗口扩展为 `2304x1464`，偏移原点为 `(-192, -192)`。

```
                    数据窗口 (溢画幅实际存储边界: 2304 x 1464)
    ┌──────────────────────────────────────────────────────────────────┐
    │                                                                  │
    │  (-192, -192)                                                    │
    │         显示窗口 (交付分辨率边界: 1920 x 1080)                     │
    │         ┌──────────────────────────────────────────────┐         │
    │         │                                              │         │
    │         │ (0, 0)                                       │         │
    │         │                                              │         │
    │         │                                              │         │
    │         │                                              │         │
    │         │                                  (1919, 1079)│         │
    │         └──────────────────────────────────────────────┘         │
    │                                                                  │
    │                                                      (2111, 1271)│
    └──────────────────────────────────────────────────────────────────┘
```

当导入到合成软件中时，文件会自动对齐到项目的标准交付格式，而视口外的溢画幅像素将被保留在 Bounding Box（BBox）中，供后期反畸变和防抖使用。

## 已知限制

- **无实时视口渲染** — 3D 视图相机框之外的区域没有实时的渲染像素输出，视口溢画幅仅显示代表溢画幅边界的安全框线。
- **与渲染区域互斥** — 启用 Render Region（渲染区域）会自动停用溢画幅输出和视口引导线。
- **仅支持 Cycles** — 非 Cycles 渲染引擎不支持此功能。
- **单 Scene 限制** — 同一 Scene 支持多个 ViewLayer。合成器调度另一个 Scene 渲染时，只要任一 Scene 启用了 Overscan，渲染就会在采样前报错。

## 另请参阅

- [RNA 属性 (API 参考)](/zh/industrial-cg-platform/api/rna-properties) — 用于通过 Python 脚本配置溢画幅的 API 属性。
- [安装指南](/zh/industrial-cg-platform/guide/installation) — 关于 OptiX 着色器缓存隔离的详细信息。

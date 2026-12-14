---
title: 如何在 Blender Cycles 中渲染并输出原生 Deep EXR 给 Nuke
description: "在 Blender Cycles 中为 Nuke 输出 Deep EXR，选择彩色或仅 Alpha 输出，设置合并容差并检查深度区间。"
cover: "/features/deep-exr.webp"
---
# Deep EXR 深度输出

<Badge type="tip" text="已发布" />

## 什么是 Deep EXR？

平面 EXR 的每个通道在一个像素上记录一个值。Deep EXR 可以在同一像素记录多个样本，每个样本都有前深度（`Z`）、后深度（`ZBack`）和不透明度。Nuke 可据此将新元素插入画面的不同深度。

Industrial CG Platform 为 Blender Cycles 添加了原生 Deep EXR 输出支持，使得无需任何外部转换工具即可直接从 Blender 写入深度合成数据。

## 为什么使用它？

- **深度合成** — 使用 `DeepMerge` 合并重叠元素，再通过 `DeepToImage` 检查展平结果。
- **深度区间** — 有限体积保留深度区间，无界 World Volume 的剩余贡献存入远端样本。
- **体积支持** — CPU 和 NVIDIA RTX OptiX 支持物体体积与原生 World Volume。候选版还支持 [Atmosphere Volume](/zh/industrial-cg-platform/features/atmosphere-volume)。
- **合成器集成** — 同时支持直接场景渲染输出和 Blender 合成器节点输出。

## 选择输出方式

当场景输出或合成器文件输出节点使用 `Deep EXR` 格式时，Deep 渲染会自动启用，不需要再寻找单独的 Deep Output 开关。

### 方式 A：场景直接输出

当渲染结果需要直接从场景输出设置写成一个 Deep EXR 时，使用这种方式。

1. 打开 **Output Properties > Output**，先勾选 **Save Output**。插件关闭此项后，格式设置会变灰。
2. 选择 **Media Type > Image**，再选 **File Format > Deep EXR**。
3. 在同一面板中配置颜色通道、颜色位深、压缩格式和两个合并容差。
4. 设置输出路径并渲染动画。

<figure class="doc-screenshot doc-screenshot--compact">
<a href="/screenshots/deep-exr/output-format-menu.webp" target="_blank" rel="noopener"><img src="/screenshots/deep-exr/output-format-menu.webp" alt="Blender 输出属性的文件格式菜单，其中已选择 Deep EXR" loading="lazy"></a>
<figcaption>在输出属性的文件格式菜单中选择 Deep EXR。点击图片可查看原始尺寸。</figcaption>
</figure>

<figure class="doc-screenshot">
<a href="/screenshots/deep-exr/output-format-settings.webp" target="_blank" rel="noopener"><img src="/screenshots/deep-exr/output-format-settings.webp" alt="Deep EXR 输出设置，显示颜色通道、位深、压缩格式和合并容差" loading="lazy"></a>
<figcaption>图中的控件都属于场景的输出面板；当前数值仅为配置示例。</figcaption>
</figure>

#### 输出面板控件

| 控件 | 作用 | 新手建议 |
| --- | --- | --- |
| **文件格式** | 选择原生 Deep EXR 输出，并自动启用 Deep 渲染。 | 选择 `Deep EXR`。 |
| **Color** | 彩色与透明度输出选 `RGBA`。 | 只需 Alpha 时，使用下文的合成器接线。 |
| **颜色位深** | 仅控制 RGBA 存储。`16-bit` 使用 half-float，`32-bit` 使用 full-float；`Z` 与 `ZBack` 始终为 32 位浮点。 | 16 位可减小输出，32 位可保留更高的颜色与 Alpha 精度。 |
| **压缩格式** | 压缩 Deep EXR 文件。Deep EXR 支持 None、RLE 和 ZIPS。 | 一般使用无损的 `ZIPS`。 |
| **Deep 合并容差** | 合并兼容表面或体积样本时的深度距离阈值，独立于 Alpha 差异生效。设为 `0` 可关闭基于深度的合并压缩。 | 默认 `0.010`；数值越小，保留的独立深度样本越多。 |
| **Alpha 合并容差** | 投影深度邻域内的局部 Alpha 差异阈值，独立于深度容差生效。设为 `0` 可关闭基于 Alpha 的合并压缩。 | 默认 `0.010`；数值越小，保留的透明度细节越多。 |

任一容差设为 `0` 只关闭对应的合并规则。即便两者都为零，通道精度和编码后全零样本的剔除仍会影响结果。Alpha 为零但仍有颜色的样本会保留。

### 方式 B：合成器文件输出

当需要由合成器控制文件路径、命名或图像插槽时，使用这种方式。

1. 在合成器中添加 **文件输出 (File Output)** 节点。
2. 在 **节点格式 (Node Format)** 中选择 `Image`，然后将 **文件格式** 设置为 `Deep EXR`。
3. 配置该节点自己的颜色位深、压缩格式和合并容差。
4. 每个 ViewLayer 用一个启用的 `File Output` 节点，格式选 `Deep EXR`，只从 `Render Layers` 直连一条线。接 `Image` 输出 RGBA、Z 和 ZBack，接 `Alpha` 输出 A、Z 和 ZBack。两者都要时请分开节点和路径。降噪、调色放在单独的平面输出分支。

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/deep-exr/compositor-file-output.webp" target="_blank" rel="noopener"><img src="/screenshots/deep-exr/compositor-file-output.webp" alt="配置为写入 Deep EXR 的 Blender 合成器文件输出节点" loading="lazy"></a>
<figcaption>合成器文件输出节点拥有独立的节点格式、图像和输出路径面板。</figcaption>
</figure>

#### 文件输出节点面板

- **节点格式 (Node Format)** — 包含该节点自己的 Deep EXR 格式、颜色位深、压缩格式和合并容差。
- **Images** — 每个 Deep 节点只连接一个输入。
- **输出路径 (Output Paths)** — 控制节点输出的目标位置和命名。

文件输出节点保存自己的格式设置。修改场景输出面板不会配置这个节点。

## Deep 色彩模式（Simple 与 Physical）

在 **渲染属性 > 性能 > Deep (Render Properties > Performance > Deep)** 下，Cycles 提供了 **Simple Mode** 选项（Surface 与 Volume 共用）：

- **Simple 模式（默认开启）** — 将未经降噪的最终 Beauty 色彩分配到各 Deep 样本中，以降低色彩捕获与存储开销并提升渲染性能。
- **Physical 模式（取消勾选）** — 取消勾选 **Simple Mode** 即可切换为 Physical 模式，在对应的原始深度位置记录原生色彩贡献。

<figure class="doc-screenshot doc-screenshot--compact">
<a href="/screenshots/deep-exr/deep-simple-mode.webp" target="_blank" rel="noopener"><img src="/screenshots/deep-exr/deep-simple-mode.webp" alt="Blender 渲染属性 Performance > Deep 面板中的 Simple Mode 选项" loading="lazy"></a>
<figcaption>渲染属性 > Performance > Deep > Simple Mode。默认启用 Simple 模式；取消勾选可切换为 Physical 模式。</figcaption>
</figure>

## 渲染内存设置

这些控件不属于前面两个输出格式位置。使用 Cycles 时，请打开 **渲染属性 > 性能 > 内存 (Render Properties > Performance > Memory)**。

| 控件 | 作用 | 默认值 |
| --- | --- | --- |
| **Tile Size** | 设置高分辨率渲染请求使用的图块尺寸。 | 2048 px |
| **Deep Tile Budget** | 限制每个渲染设备的 Deep 工作内存预算（单位 MiB）。必要时 Cycles 会减小实际图块尺寸以满足预算；设为 `0` 可取消该配额限制（仍受主机与设备物理内存上限约束）。 | 1024 MiB |

Deep Tile Budget 是内存限制，不是 Deep 质量参数。它不会直接降低深度精度，也不会合并样本。

<figure class="doc-screenshot doc-screenshot--compact">
<a href="/screenshots/deep-exr/deep-tile-budget.webp" target="_blank" rel="noopener"><img src="/screenshots/deep-exr/deep-tile-budget.webp" alt="Blender Cycles 内存面板中的 Tile Size 和 Deep Tile Budget 控件" loading="lazy"></a>
<figcaption>这些控件位于渲染属性 > 性能 > 内存。图中数值仅为示例，并非默认值。</figcaption>
</figure>

## Nuke 工作流程

1. 启用 Deep EXR 输出并渲染您的场景图层。
2. 使用 `DeepRead` 节点将 `.exr` 文件导入到 Nuke 中。
3. 使用 `DeepMerge` 基于深度合并各图层。
4. 使用 `DeepToImage` 将深度数据展平回标准图像。

::: tip
为了获得最佳效果，建议将每个主要的 CG 元素（例如角色、环境、特效）渲染为独立的 Deep EXR 图层并在 Nuke 中进行合并。
:::

## 已知限制

- **元数据重建** — 完整的深度元数据重建属于未来规划，不包含在当前基线中。
- **内存占用** — 深度输出存储的数据量远多于平面 EXR。请使用 Deep Tile Budget 参数来控制平衡。

## 未来工作

- 元数据重建，为下游合成提供更完整的元数据信息。

## 另请参阅

- [Pass 与 AOV 系统 (API)](/zh/industrial-cg-platform/api/pass-system) — 深度 Pass 的内部注册方式。
- [Blender 手册：输出属性](https://docs.blender.org/manual/en/latest/render/output/properties/output.html) — 标准 Blender 输出设置。

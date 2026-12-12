---
title: Blender Cycles 渲染：按灯光组输出材质通道灯光 AOV（Direct / Indirect）
description: "学习如何在 Blender Cycles 中按灯光组拆分漫反射、高光、透射和体积等材质通道灯光 AOV，在 Nuke 中实现后期精细重打光。"
cover: "/features/lightgroups.webp"
---
# 材质通道灯光 AOV

<Badge type="tip" text="已发布" />

## 什么是材质通道灯光 AOV？

材质通道灯光 AOV（Lightgroup Lobe Passes）扩展了 Blender Cycles 的灯光通道系统，通过将每个**灯光组 (lightgroup)** 分解为独立的材质通道分量。您现在可以为每个灯光组输出单独的**漫反射 (Diffuse)**、**高光 (Glossy)**、**透射 (Transmission)** 和**体积 (Volume)** 通道，并进一步分离**直接光 (Direct)** 和**间接光 (Indirect)**，而不仅仅是一个合并的灯光组通道。

这使得灯光艺术家和合成师在单独的灯光设置上能够拥有与 Blender 全局通道同等水平的控制力。

## 为什么使用它？

- **精细重打光** — 在合成中按分量类型调整各个灯光组的照明贡献，而不仅仅是整体强度。
- **逐灯光组分解** — 独立地精确查看每个灯光组如何对漫反射、光泽、透射和体积做出贡献。
- **聚合平衡** — 所有逐灯光组分量通道的总和可完美还原重建回合并的 Beauty 通道，实现高度可靠的合成往返。
- **生产验证** — 已在真实生产场景中，对区域光 (Area)、点光 (Point)、聚光灯 (Spot) 和日光 (Sun) 等灯光类型进行了全面验证。

## 如何启用？

1. 打开 **属性面板 > 视图层属性 > 通道 > 灯光组 (Properties > View Layer Properties > Passes > Light Groups)**。
2. 像往常一样创建您的灯光组。
3. 展开 **Light Pass AOVs** 并勾选标题复选框以启用逐灯光组分量通道输出。
4. 为每个分量选择所需输出（`All` / `Combined` / `Direct` / `Indirect`）：
   - **Diffuse** 漫反射 (`All` / `Combined` / `Direct` / `Indirect`)
   - **Glossy** 光泽 (`All` / `Combined` / `Direct` / `Indirect`)
   - **Transmission** 透射 (`All` / `Combined` / `Direct` / `Indirect`)
   - **Volume** 体积 (`All` / `Combined` / `Direct` / `Indirect`)

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/lightgroup-lobe-passes/view-layer-light-pass-aovs.webp" target="_blank" rel="noopener"><img src="/screenshots/lightgroup-lobe-passes/view-layer-light-pass-aovs.webp" alt="Industrial CG Platform 视图层属性，显示一个 Lightgroup 和展开的 Light Pass AOVs 控件" loading="lazy"></a>
<figcaption>这是视图层属性中的原生界面。需要先添加至少一个 Light Group，才能为每种受支持的分量配置 Combined、Direct 和 Indirect Light Pass AOV。</figcaption>
</figure>

## 输出命名规则

每个灯光组分量通道均使用小写前缀，遵循以下命名模式：

```
<lobe>_<LightgroupName>                     # 合并分量通道
<lobe>_<direct|indirect>_<LightgroupName>   # 直接 / 间接拆分通道
```

例如，当灯光组名为 `key` 时：

| 通道名称 | 内容 |
| --- | --- |
| `Combined_key` | 标准合并灯光组通道 |
| `diffuse_key` | 来自 `key` 灯光的合并漫反射 |
| `diffuse_direct_key` | 来自 `key` 灯光的直接漫反射 |
| `diffuse_indirect_key` | 来自 `key` 灯光的间接漫反射 |
| `glossy_key` | 来自 `key` 灯光的合并光泽 |
| `glossy_direct_key` | 来自 `key` 灯光的直接光泽 |
| `glossy_indirect_key` | 来自 `key` 灯光的间接光泽 |
| `transmission_key` | 来自 `key` 灯光的合并透射 |
| `transmission_direct_key` | 来自 `key` 灯光的直接透射 |
| `transmission_indirect_key` | 来自 `key` 灯光的间接透射 |
| `volume_key` | 来自 `key` 灯光的合并体积（包含 Atmosphere Volume 实时大气灯光雾） |
| `volume_direct_key` | 来自 `key` 灯光的直接体积（包含 Atmosphere Volume 实时大气灯光雾） |
| `volume_indirect_key` | 来自 `key` 灯光的间接体积 |

## 聚合平衡 (Aggregate Balance)

分量通道的设计确保：

```
Combined_<lg> ≈ Σ (Lobe_Direct_<lg> + Lobe_Indirect_<lg>)
```

对于每个灯光组，这意味着：

- **自发光网格灯光组 (Emissive mesh lightgroups)** 在设计上为仅合并模式（不进行分量拆分）。
- **有限光源 (Finite lights)**（区域光、点光、聚光灯、日光）可通过其分量通道完全重建。
- **世界/环境灯光组 (World/environment lightgroups)** 即使在视图层中禁用了 `Background pass` 和 `Emission pass`，也能正确写入分量通道。
- **实时大气灯光雾（`Atmosphere Volume`）**会自动将每盏灯的大气散射贡献路由至所属灯光组现有的 `Combined_<lg>`、`volume_<lg>` 与 `volume_direct_<lg>` 通道。

## 合成器与 Nuke 工作流程

### 在 Blender 合成器中

1. 连接一个 **渲染图层 (Render Layers)** 节点。
2. 每个灯光组分量通道都会显示为一个单独的输出插槽。
3. 使用标准合成节点来微调和调整各个分量的照明贡献。

### 在 Nuke 中

1. 使用 `Read` 节点导入多通道 EXR。
2. 每个灯光组分量通道在 EXR 中显示为一个单独的图层/通道。
3. 使用 `Shuffle` 节点隔离并对各个分量贡献进行调色。
4. 将它们求和相加，即可得到最终重打光后的 Beauty 画面。

::: tip 推荐工具：Auto Light Shuffle
当场景包含大量 `<lobe>_<direct|indirect>_<lightgroup>` 通道时，手动连接 `Shuffle` 与 `Merge` 节点树会非常繁琐。推荐使用开源 Nuke 脚本 **[Auto Light Shuffle](/zh/auto-light-shuffle/)**（[GitHub](https://github.com/RolandVyens/auto-light-shuffle)）—— 只需选中 `Read` 节点即可一键自动识别 Blender 灯光组 AOV（优先匹配直接/间接分量通道，并支持分量级与 `Combined_<light>` 回退），自动生成带标签 `Backdrop` 的多层均衡 `Merge` 节点树、保留 Alpha 通道并重建最终 Beauty 输出。
:::

::: tip
一个实用的合成检查方法：所有灯光组分量通道（加上自发光 `Combined_<lg>` 通道）的总和应与整体的 `rgba` Beauty 通道几乎完全一致。
:::

## 已知限制

- **自发光网格** — 自发光网格灯光组保持仅合并模式，不拆分为直接/间接分量。这是设计使然。
- **任意 LPE 语法** — 完整的任意光通路表达式 (Light Path Expression, LPE) 语法支持属于未来的工作。当前的系统提供了生产中最常用和最需要的分量拆分。

## 另请参阅

- [Auto Light Shuffle](/zh/auto-light-shuffle/) — 面向 Blender 灯光组与分量 AOV 的 Nuke 自动分流与分层合并脚本。
- [Pass 与 AOV 系统 (API)](/zh/industrial-cg-platform/api/pass-system) — 内部 Pass 注册和回读架构。
- [Cycles 内核扩展 (API)](/zh/industrial-cg-platform/api/cycles-kernel) — 内核级灯光组拆分索引数据。
- [Blender 手册：灯光组](https://docs.blender.org/manual/en/latest/render/layers/passes.html) — 标准 Blender 灯光组文档。

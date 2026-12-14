---
title: "ViewLayer 管理器"
description: "ViewLayer 管理器是 Industrial CG Platform 内置的独立 Qt/BQt 工具窗口，支持集中管理视图层、渲染通道、Shader AOV、灯光组与批量预设。"
cover: "/features/viewlayer.webp"
---
# ViewLayer 管理器

<Badge type="tip" text="已发布" />

## 什么是 ViewLayer 管理器？

ViewLayer 管理器是一个专用的、基于 Qt 的工具窗口，提供了一个直观且全面的界面，用于管理场景 ViewLayer（视图层）、渲染通道（Render Passes）、Shader AOV（着色器 AOV）、灯光组（Lightgroups）以及 Cycles 灯光通道 AOV 控制——全部集中在 Blender 原生属性编辑器之外的单个精简面板中。

它基于 [BQt](https://github.com/techartorg/bqt) 构建，并作为 Blender 系统扩展（Blender System Extension）捆绑发布。

## 为什么使用它？

- **集中管理** — 所有与 ViewLayer 相关的设置都集中在一个窗口中，无需在不同的属性面板和菜单页签中来回跳转。
- **预设系统** — 可以将通道配置保存为命名预设，并一次性应用到多个不同的 ViewLayer 中。
- **批量操作** — 支持在左侧列表中多选 ViewLayer，并同时对其批量应用预设。
- **有组织的通道显示** — 通道被清晰地归类为逻辑类别：数据 (Data)、灯光 (Light)、着色器 (Shader) 以及效果与公用工具 (Effects / Utility)。
- **多语言 UI** — 管理器界面本身支持简体中文、繁体中文和法语的本地化翻译。

## 如何启动？

1. 观察 Blender 界面右上角标题栏，在原生的 `ViewLayer` 选择器旁边。
2. 点击 **ViewLayer Manager** 图标按钮。
3. 管理器将作为独立的顶级 Qt 窗口打开。

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/viewlayer-manager/manager-window.webp" target="_blank" rel="noopener"><img src="/screenshots/viewlayer-manager/manager-window.webp" alt="Industrial CG Platform ViewLayer Manager 窗口，包含 Beauty、Characters 和 Environment 三个视图层" loading="lazy"></a>
<figcaption>独立管理器左侧列出 ViewLayer，右侧集中显示所选视图层的设置、通道和预设工具栏。</figcaption>
</figure>

::: info
管理器自动加载 Qt 运行时。Windows 图形界面可能在启动时就完成预加载。
:::

## 管理器窗口布局

### 左侧面板 — ViewLayer 列表

- 列出当前场景中的所有 ViewLayer。
- 逐行提供直观的 **用于渲染 (Use For Rendering)** 状态开关。
- 提供 **上移 (Up)** / **下移 (Down)** 按钮，可直接重排 ViewLayer 的渲染顺序。
- 支持多选（Ctrl 或 Shift），以便批量应用通道预设。
- 支持直接新建、重命名和删除 ViewLayer。

### 右侧面板 — 详细窗格

编辑当前选中的 ViewLayer 属性，包含以下部分：

#### 基础设置 (Basic)

**Name**、**Use For Rendering** 和 **Samples** 作用于当前 ViewLayer。**Deep** 只标记需要 Industrial AOV Connector 创建 Deep 节点的层。实际渲染还要配置 [Deep EXR 输出](/zh/industrial-cg-platform/features/deep-exr)。

#### 通道 (Passes)

按 Blender 原生逻辑进行分组（以 Cycles 为例）：

| 分组 | 包含内容 |
| --- | --- |
| **数据 (Data)** | Combined, Z, Mist, Position, Normal, Vector, UV, Grease Pencil, Object Index, Material Index |
| **灯光 (Light)** | Diffuse (Direct/Indirect), Glossy (Direct/Indirect), Transmission (Direct/Indirect), Emission, Environment, Ambient Occlusion |
| **着色器 (Shader)** | Diffuse Color, Glossy Color, Transmission Color |
| **效果/实用工具 (Effects / Utility)** | Volume Direct, Volume Indirect, Shadow Catcher |
| **Additional (Cycles)** | 按当前构建动态发现的额外通道，例如候选版的 `Atmosphere` |

#### Cryptomatte

针对 Cryptomatte 通道设置的专用管理区域（同时适用于 Eevee 和 Cycles 渲染引擎）。

#### 着色器 AOV (Shader AOV)

用于添加和管理自定义着色器 AOV（Shader AOV）实体的单列列表。

#### 灯光组 (Light Groups)

管理和分配给当前 ViewLayer 的灯光组。

#### Cycles 灯光通道 AOV (Cycles Light Pass AOVs)

启用并配置逐灯光组分量通道的输出（`All` / `Combined` / `Direct` / `Indirect`）：
- Diffuse 漫反射 (`All` / `Combined` / `Direct` / `Indirect`)
- Glossy 光泽 (`All` / `Combined` / `Direct` / `Indirect`)
- Transmission 透射 (`All` / `Combined` / `Direct` / `Indirect`)
- Volume 体积 (`All` / `Combined` / `Direct` / `Indirect`)

### 预设工具栏

- **新建保存 (Save New)** — 将当前 ViewLayer 的通道设置另存为一个新的命名预设。
- **更新 (Update)** — 使用当前设置覆盖和更新现有预设。
- **应用 (Apply)** — 将选中的预设批量应用到左侧列表中所有选中的 ViewLayer。
- **删除 (Delete)** — 移除现有预设。

预设以 JSON 文件的形式安全存储在用户的本地 Blender 扩展资源目录中。

## 渲染引擎自适应可见性

管理器会自动识别当前启用的渲染引擎，并智能显示/隐藏相关的配置区域：

| 区域 | CYCLES 引擎 | EEVEE 引擎 |
| --- | --- | --- |
| Eevee Passes | ❌ | ✅ |
| Cycles Passes | ✅ | ❌ |
| 灯光组 (Light Groups) | ✅ | ❌ |
| Cycles Light Pass AOVs | ✅ | ❌ |
| 着色器 AOV (Shader AOV) | ✅ | ✅ |

## 实时写回 (Live Write-Back)

在管理器中所做的一切属性修改都会**立即**被写回 Blender 中 — 正常编辑属性时不需要点击额外的“应用”或“手动刷新”按钮。管理器在显示及重新获得操作系统焦点时，都会自动与 Blender 进行重新同步。

## 已知行为

- 管理器作为独立的顶级 Qt 窗口运行（不嵌入 Blender Native 窗口中）。
- BQt 运行时在某些情况下可能会输出 `failed to get blender hwnd, creating new window` 日志 — 这属于安全模式路径下的正常行为，并非启动失败，也不会影响任何功能的使用。
- 当前稳定版面向 Windows x64；Linux 方面已发布基于 Rocky Linux 8.10 / EL8 基线的公开 Linux Beta 预发布版供测试与反馈。

## 另请参阅

- [Python 操作器 (API)](/zh/industrial-cg-platform/api/python-operators) — `wm.blender_vfx_viewlayer_manager_show` 操作器参考。
- [灯光组分量通道](/zh/industrial-cg-platform/features/lightgroup-lobe-passes) — 由管理器的 Cycles Light Pass AOVs 区域控制的分量通道。
- [Blender 手册：视图层](https://docs.blender.org/manual/en/latest/render/layers/view_layer.html) — 标准 Blender 视图层文档。

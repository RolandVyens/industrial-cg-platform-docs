---
title: Industrial CG Platform 专属 Blender MCP 服务 (icp-blender-mcp)
description: "使用 Industrial CG Platform 内置 MCP 菜单连接 AI 客户端，核对实际连接的 Blender 构建，并区分实时操作和后台文件检查。"
cover: "/features/mcp-server.webp"
---
# 专属 MCP 服务 (`icp-blender-mcp`)

<Badge type="tip" text="已发布" />

## 功能介绍

**Industrial CG Platform Blender MCP（`icp-blender-mcp`）**是专为 **Industrial CG Platform** 定制的轻量级 Model Context Protocol（MCP）服务端，基于 Blender Lab 官方 [blender_mcp](https://projects.blender.org/lab/blender_mcp) 派生，采用 **GNU GPL v3 或更高版本（`GPL-3.0-or-later`）** 许可。

它让支持 MCP 的 AI 助手能够直接与运行中的 Industrial CG Platform 实例交互——检查场景数据、检索内置的 ICP Python API 文档、诊断当前平台特性状态、执行 Python 脚本、切换工作区与视口、截取界面图像以及触发渲染，同时支持实时交互模式与后台 CLI 模式。

```
MCP Client  <== MCP / stdio ==>  icp-blender-mcp  <== TCP socket ==>  Blender ICP Add-on
```

## 核心优势

- **API 检索** — 执行脚本前，可以先查询平台 Python 属性与 Blender 手册。
- **内置 ICP 环境诊断工具** — 提供 `get_icp_environment_info`（实时）与 `get_icp_environment_info_for_cli`（后台），一键检测当前连接的 Industrial CG Platform 运行时、各 ICP 特性可用状态、bQt 状态及当前场景配置。
- **同时支持实时窗口与后台 CLI** — 通过本地 TCP Socket 与正在运行的 Blender 窗口实时联动，或通过 `BLENDER_PATH` 调用 `*_for_cli` 工具在后台直接分析或操作 `.blend` 工程。
- **内置服务端** — 集成包已包含桥接插件、Server 和 Python 依赖，无需单独执行 `pip install`。

## 安装与配置

### 顶栏 `MCP` 菜单

在 Blender 顶栏 **Help** 右侧打开 **MCP** 菜单，即可查看桥接状态或直接进入配置。若找不到该菜单，请先核对当前安装包的[发布说明](/zh/industrial-cg-platform/releases/)。

<figure class="doc-screenshot">
<a href="/screenshots/mcp-server/topbar-mcp-menu.webp" target="_blank" rel="noopener"><img src="/screenshots/mcp-server/topbar-mcp-menu.webp" alt="Blender 顶栏展开 MCP 菜单截图，包含 Bridge listening、Stop Bridge、Configure、Add to AI、Copy Configuration、Check Connection 与 MCP Help" loading="lazy"></a>
<figcaption>顶栏 MCP 菜单支持一键启停桥接、快捷写入 AI 客户端配置、复制配置片段与连接检测。</figcaption>
</figure>

- **桥接状态（`Bridge listening` / `Bridge stopped`）** — 实时显示 Blender 内部本地 TCP 桥接是否处于监听状态。
- **`Start Bridge` / `Stop Bridge`** — 无需打开配置窗口即可直接启动或停止桥接服务。
- **`Configure...`** — 打开独立的 Qt **MCP** 配置窗口。
- **`Add to AI`** — 快捷子菜单，直接为 **Claude Desktop**、**Cursor**、**VS Code** 或 **Codex** 写入/更新 MCP 配置。
- **`Copy Configuration`** — 复制指向当前安装目录内置服务端的配置片段，便于手动粘贴到其他客户端。
- **`Check Connection`** — 检测内置 MCP Server 与当前 Blender 桥接的连通性。
- **`MCP Help`** — 打开 `industrial-cg-platform-mcp` 官方仓库说明文档。

### MCP 配置窗口说明

点击 **MCP > Configure...** 将打开独立的 Qt 配置窗口，集中管理本地桥接与各 AI 客户端配置。

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/mcp-server/mcp-config-window.webp" target="_blank" rel="noopener"><img src="/screenshots/mcp-server/mcp-config-window.webp" alt="Industrial CG Platform 独立 Qt MCP 配置窗口截图，显示 Listening on localhost:9877、Host、Port、Auto Start、Advanced 折叠项、四款 AI 客户端的 Add/Update 与 Copy Config 按钮以及 Check Connection" loading="lazy"></a>
<figcaption>独立 MCP 配置窗口集中提供桥接启停、Host/Port 端口设置、Auto Start、Advanced 轮询参数以及一键客户端配置功能。</figcaption>
</figure>

- **顶部状态栏与启停按钮** — 显示当前监听地址（`Listening on localhost:9877` 或 `Bridge stopped`）和 **Start / Stop** 按钮。关闭配置窗口后，桥接服务仍在后台运行。
- **连接参数（`Host`、`Port`、`Auto Start`）** — **Host** 保持本机地址（`localhost` / `127.0.0.1`），默认 **Port** 为 `9877`（范围 `1024–65535`）；修改 Host 或 Port 前需先点击 **Stop**。勾选 **Auto Start** 可在启动 Blender 时自动拉起桥接。
- **`Advanced` 折叠面板** — 展开后可微调 `Auto Start Delay`、`Timer Interval`、`Idle Delay`、`Timer Interval Idle` 轮询间隔，并可勾选 **Log** 输出调试日志。
- **`AI Clients`（`Configuration only`）** — 列出 **Claude Desktop**、**Cursor**、**VS Code** 与 **Codex** 的本地配置状态（如 `Not configured`、`Configured`、`Update required`）。点击 **Add** 或 **Update** 自动写入当前构建的路径，点击 **Copy Config** 复制配置用于手动设置。若移动过软件安装目录，请重新执行一次 **Update**。
- **底部工具栏** — **Check Connection** 测试内置 Server 与 Blender 桥接连通性，**Help** 在窗口内显示简要引导，**Close** 关闭窗口。

### 分步连接操作

1. 在 Blender 中打开 **Edit > Preferences > System**，勾选允许 **Online Access**（或在启动命令行附加 `--online-mode`），授权本地 TCP 桥接端口监听。
2. 在顶栏打开 **MCP > Configure...**，确认 **Host** 为本机地址（`localhost`）、**Port** 为 `9877`，点击 **Start** 直到顶部状态显示 `Listening on localhost:9877`。
3. 在 **AI Clients** 列表中，为 Claude Desktop、Cursor、本机 VS Code Copilot 或 Codex 点击 **Add**（或 **Update**）；如需手动配置其他 MCP 客户端，点击 **Copy Config**（或使用顶栏 **MCP > Copy Configuration**）。
4. 重新加载对应的 AI 客户端并确认授权提示。接入的客户端可执行 Python 并访问项目文件，请仅连接受信任的客户端。

### 确认连接到正确的 Blender

**Check Connection** 仅用于检查内置 Server 与 Blender 桥接本身，配置写入成功并不代表外部客户端已完成握手。请在 AI 客户端中调用 `get_icp_environment_info`，核对返回的构建版本与当前场景。同时运行多个 Blender 实例时，请为每个实例分配独立的 **Port** 端口并同步更新客户端配置。

### 后台读取工程

向 `get_icp_environment_info_for_cli` 提供已保存的 `.blend` 路径。内置启动器会设置 `BLENDER_PATH`。若同一文件已打开且有未保存的改动，后台工具可使用临时快照。Python 修改可能不会设置 `bpy.data.is_dirty`，需要核对这类改动时请先另存副本或直接检查实时场景。

## 内置 MCP 工具一览

| 分类 | 工具名称 | 用途 |
| --- | --- | --- |
| **ICP 环境诊断** | `get_icp_environment_info`、`get_icp_environment_info_for_cli` | 检测已连接的 Industrial CG Platform 运行时、各项 ICP 能力（Deep EXR、EXR Overscan、Atmosphere Volume、Light Motion Blur、Shadow Color、材质通道灯光 AOV、bQt）及当前场景设置。 |
| **Python 代码执行** | `execute_blender_code`、`execute_blender_code_for_cli` | 在已连接的 Blender 窗口或后台 Blender 进程中执行 Python 代码。 |
| **API 与手册检索** | `get_python_api_docs`、`search_api_docs`、`search_manual_docs` | 查询并全文检索内置的 Industrial CG Platform Python API 文档与 Blender 用户手册。 |
| **场景与工程检查** | `get_objects_summary`、`get_object_detail_summary`、`get_blendfile_summary_datablocks*`、`get_blendfile_summary_missing_files*`、`get_blendfile_summary_of_linked_libraries*`、`get_blendfile_summary_path_info*`、`get_blendfile_summary_usage_guess*` | 查看集合/物体层级、数据块统计、缺失外部文件、链接库树及文件元信息（支持实时与 `*_for_cli`）。 |
| **界面导航与截图** | `jump_to_tab_by_name`、`jump_to_tab_by_space_type`、`jump_to_view3d_object_by_name`、`jump_to_view3d_object_data_by_name`、`get_screenshot_of_area_as_image`、`get_screenshot_of_window_as_image`、`get_screenshot_of_window_as_json` | 切换工作区与 3D 视口焦点，并获取窗口/单个区域的 PNG 截图或界面布局 JSON。 |
| **渲染输出** | `render_thumbnail_to_path`、`render_viewport_to_path` | 将快速低分辨率缩略图或当前场景渲染结果直接输出到指定路径。 |

## 已知限制

- **后台模式不支持延迟响应** — Deferred 延迟工具响应仅在实时交互插件模式下支持；后台 CLI 模式（`*_for_cli`）要求同步完成并会拒绝延迟结果。
- **本地网络权限要求** — Blender 端插件需要运行本地 TCP Socket 服务，因此必须在偏好设置中允许 Online Access（或使用 `--online-mode` 启动）。

## 相关文档

- [industrial-cg-platform-mcp (GitHub)](https://github.com/RolandVyens/industrial-cg-platform-mcp) — 源码仓库、插件包与完整工具清单。
- [RNA 属性 (API)](/zh/industrial-cg-platform/api/rna-properties) — Industrial CG Platform 的 Python / RNA 属性参考。
- [Python 操作器 (API)](/zh/industrial-cg-platform/api/python-operators) — 平台自定义 Python 操作器与 bQt 运行时接口。

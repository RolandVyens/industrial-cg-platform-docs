---
title: Industrial CG Platform 专属 Blender MCP 服务 (icp-blender-mcp)
description: "使用 Industrial CG Platform 内置 MCP 菜单连接 AI 客户端，核对实际连接的 Blender 构建，并区分实时操作和后台文件检查。"
cover: "/features/mcp-server.webp"
---
# 专属 MCP 服务 (`icp-blender-mcp`)

<Badge type="warning" text="候选版" />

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

### 连接客户端

1. 在顶栏打开 **MCP > Configure...**。若找不到菜单，先核对当前安装包的[发布说明](/zh/industrial-cg-platform/releases/)。
2. 在 Blender 偏好设置中允许 **Online Access**，保留本机监听地址，点击 **Start**。更改地址或端口前先点 **Stop**。关闭配置窗口后桥接仍在运行。
3. 为 Claude Desktop、Cursor、本机 VS Code Copilot 或 Codex 选择 **Add** 或 **Update**。手动配置可用 **MCP > Copy Configuration** 复制本机路径。移动安装目录后再执行一次 **Update**。
4. 重新加载客户端并检查授权提示。接入的客户端可以执行 Python、访问项目文件，请只连接受信任的客户端。

### 确认连接到正确的 Blender

**Check Connection** 检查内置 Server 与 Blender 桥接。配置已写入时，客户端仍可能尚未连接。在客户端调用 `get_icp_environment_info`，核对构建和场景。同时运行多个 Blender 实例时，请为每个桥接分配独立端口并更新客户端配置。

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

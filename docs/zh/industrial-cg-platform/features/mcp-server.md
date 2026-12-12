---
title: Industrial CG Platform 专属 Blender MCP 服务 (icp-blender-mcp)
description: "了解如何使用 icp-blender-mcp 将 AI 助手直接接入 Blender Industrial CG Platform，内置完整 ICP Python API 文档、平台能力诊断、实时 TCP 交互与后台 CLI 工具。"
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

- **原生内置 ICP 完整 API 与指令** — 完整打包 Industrial CG Platform 的 Python API 参考文档（涵盖 Deep EXR、EXR Overscan、实时大气灯光雾 `Atmosphere Volume`、灯光运动模糊、Shadow Color、材质通道灯光 AOV）以及面向 ICP 的专用 LLM 提示指令（`prompts.yml`）。
- **内置 ICP 环境诊断工具** — 提供 `get_icp_environment_info`（实时）与 `get_icp_environment_info_for_cli`（后台），一键检测当前连接的 Industrial CG Platform 运行时、各 ICP 特性可用状态、bQt 状态及当前场景配置。
- **同时支持实时窗口与后台 CLI** — 通过本地 TCP Socket 与正在运行的 Blender 窗口实时联动，或通过 `BLENDER_PATH` 调用 `*_for_cli` 工具在后台直接分析或操作 `.blend` 工程。
- **轻量、可控的双组件架构** — 由独立 MCP Python 包与随分支捆绑的 Blender 扩展插件组成，支持偏好设置内配置监听地址/端口、可选自启动、活跃/空闲轮询频率与超时断连保护。

## 安装与配置

### 1. 安装 MCP Server Python 包

需要 Python 3.10 及以上版本：

```sh
pip install git+https://github.com/RolandVyens/industrial-cg-platform-mcp.git#subdirectory=mcp
```

或在克隆 [industrial-cg-platform-mcp](https://github.com/RolandVyens/industrial-cg-platform-mcp) 仓库后本地安装：

```sh
pip install ./mcp
```

安装完成后会提供 `icp-blender-mcp` 命令行入口。

### 2. 在 Blender 中启用配套插件

1. 打开 Industrial CG Platform（**MCP (Industrial CG Platform)** 插件已随发行版内置，也可从仓库的 `addon/blender_mcp_addon/` 手动安装）。
2. 在 **Edit > Preferences > Add-ons** 中启用 **MCP (Industrial CG Platform)**（请确保允许 **Online Access**，或启动时附带 `--online-mode`）。
3. 在插件偏好设置中可按需调整本地 **Host**、**Port**、轮询间隔与 **Auto-Start**，然后点击启动服务。

### 3. 在 MCP 客户端中接入

在 MCP 客户端配置中通过 stdio 启动 `icp-blender-mcp`；如需使用 `*_for_cli` 后台工具，请将 `BLENDER_PATH` 指向 Industrial CG Platform 的 `blender.exe`（或 Linux 版 `blender` 可执行文件）：

```json
{
  "mcpServers": {
    "icp-blender-mcp": {
      "command": "icp-blender-mcp",
      "env": {
        "BLENDER_PATH": "C:/path/to/industrial-cg-platform/blender.exe"
      }
    }
  }
}
```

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

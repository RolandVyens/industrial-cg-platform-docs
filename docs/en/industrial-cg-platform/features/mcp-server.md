---
title: Industrial CG Platform Blender MCP Server (icp-blender-mcp)
description: "Connect AI assistants directly to Blender Industrial CG Platform using icp-blender-mcp — with bundled ICP Python API docs, capability diagnostics, live TCP control, and background CLI tools."
cover: "/features/mcp-server.webp"
---
# Industrial CG Platform MCP Server (`icp-blender-mcp`)

<Badge type="tip" text="Shipped" />

## What Is It

**Industrial CG Platform Blender MCP (`icp-blender-mcp`)** is a lightweight Model Context Protocol (MCP) server dedicated to **Industrial CG Platform**, derived from Blender Lab's official [blender_mcp](https://projects.blender.org/lab/blender_mcp) project under **GNU GPL v3 or later (`GPL-3.0-or-later`)**.

It allows MCP-compatible AI assistants to inspect scenes, query the bundled Industrial CG Platform Python API reference, diagnose active platform capabilities, execute Python scripts, navigate the Blender interface, capture screenshots, and trigger renders — either against a live interactive Blender session or via background CLI mode.

```
MCP Client  <== MCP / stdio ==>  icp-blender-mcp  <== TCP socket ==>  Blender ICP Add-on
```

## Why Use It

- **ICP-aware out of the box** — Bundles the full Industrial CG Platform Python API reference (including Deep EXR, EXR Overscan, Real-Time Atmosphere Light Fog / `Atmosphere Volume`, Light Motion Blur, Shadow Color, and Lightgroup Lobe Passes) plus ICP-specific LLM instructions (`prompts.yml`).
- **Built-in ICP diagnostics** — Provides `get_icp_environment_info` (live) and `get_icp_environment_info_for_cli` (background) to verify the connected Industrial CG Platform runtime, available ICP features, bQt availability, and active scene settings.
- **Interactive & headless CLI workflows** — Connects over a local TCP socket to a running Blender window for live iteration, or runs `*_for_cli` tools against `.blend` files in background mode using `BLENDER_PATH`.
- **Small, maintainable architecture** — Deliberately minimal two-part design (an MCP Python package + a bundled Blender extension add-on) with configurable polling intervals, optional auto-start, and client timeout protection.

## Installation & Setup

### 1. Install the MCP Server Package

Requires Python 3.10 or later:

```sh
pip install git+https://github.com/RolandVyens/industrial-cg-platform-mcp.git#subdirectory=mcp
```

Or from a local clone of [industrial-cg-platform-mcp](https://github.com/RolandVyens/industrial-cg-platform-mcp):

```sh
pip install ./mcp
```

This installs the `icp-blender-mcp` CLI entry point.

### 2. Enable the Blender Add-on

1. Open Industrial CG Platform (the **MCP (Industrial CG Platform)** add-on is bundled with releases, or installable from `addon/blender_mcp_addon/`).
2. Enable **MCP (Industrial CG Platform)** in **Edit > Preferences > Add-ons** (ensure **Online Access** is permitted or launch Blender with `--online-mode`).
3. Configure the local **Host**, **Port**, polling intervals, and optional **Auto-Start** in the add-on preferences, then start the server.

### 3. Configure Your MCP Client

Point your MCP client at the `icp-blender-mcp` command over stdio. If you plan to use background `*_for_cli` tools, set `BLENDER_PATH` to your Industrial CG Platform `blender.exe` (or Linux `blender` binary):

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

## Available MCP Tools

| Category | Tools | Purpose |
| --- | --- | --- |
| **ICP Diagnostics** | `get_icp_environment_info`, `get_icp_environment_info_for_cli` | Inspect connected Industrial CG Platform runtime, available ICP capabilities (Deep EXR, EXR Overscan, Atmosphere Volume, Light Motion Blur, Shadow Color, Lightgroup Lobe Passes, bQt), and active scene settings. |
| **Python Execution** | `execute_blender_code`, `execute_blender_code_for_cli` | Run Python code inside the connected Blender window or a background Blender process. |
| **API & Manual Search** | `get_python_api_docs`, `search_api_docs`, `search_manual_docs` | Query and full-text search the bundled Industrial CG Platform Python API reference and Blender user manual. |
| **Scene & File Inspection** | `get_objects_summary`, `get_object_detail_summary`, `get_blendfile_summary_datablocks*`, `get_blendfile_summary_missing_files*`, `get_blendfile_summary_of_linked_libraries*`, `get_blendfile_summary_path_info*`, `get_blendfile_summary_usage_guess*` | Inspect collection/object hierarchies, data-block counts, missing external files, linked libraries, and file metadata (interactive and `*_for_cli`). |
| **UI Navigation & Capture** | `jump_to_tab_by_name`, `jump_to_tab_by_space_type`, `jump_to_view3d_object_by_name`, `jump_to_view3d_object_data_by_name`, `get_screenshot_of_area_as_image`, `get_screenshot_of_window_as_image`, `get_screenshot_of_window_as_json` | Navigate workspaces/viewports and capture live Blender window or area PNG screenshots and layout JSON. |
| **Rendering** | `render_thumbnail_to_path`, `render_viewport_to_path` | Render quick low-res thumbnails or full viewport/scene renders directly to disk. |

## Known Limitations

- **Deferred responses in background mode** — Deferred tool responses are supported only by the interactive add-on TCP server; background CLI mode (`*_for_cli`) executes synchronously and rejects deferred results.
- **Local network permission** — The Blender add-on runs a local TCP socket server and requires Blender's Online Access permission (or `--online-mode`).

## See Also

- [industrial-cg-platform-mcp on GitHub](https://github.com/RolandVyens/industrial-cg-platform-mcp) — Source repository, add-on package, and full tool documentation.
- [RNA Properties (API)](/en/industrial-cg-platform/api/rna-properties) — Industrial CG Platform Python/RNA property reference.
- [Python Operators (API)](/en/industrial-cg-platform/api/python-operators) — Platform Python operators and bQt runtime helpers.

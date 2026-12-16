---
title: Industrial CG Platform Blender MCP Server (icp-blender-mcp)
description: "Connect a trusted MCP client to the bundled server and verify the active Blender build and scene."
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

- **API search** — Look up Python properties and search the Blender manual before running a script.
- **Built-in ICP diagnostics** — Provides `get_icp_environment_info` (live) and `get_icp_environment_info_for_cli` (background) to verify the connected Industrial CG Platform runtime, available ICP features, bQt availability, and active scene settings.
- **Interactive & headless CLI workflows** — Connects over a local TCP socket to a running Blender window for live iteration, or runs `*_for_cli` tools against `.blend` files in background mode using `BLENDER_PATH`.
- **Bundled server** — The package includes the bridge, the server and its Python dependencies. No separate `pip` installation is needed.

## Installation & Setup

### Top-Bar `MCP` Menu

Open the **MCP** menu next to **Help** in Blender's top bar to check bridge status or jump straight into configuration. If the menu is missing, check the [release notes](/en/industrial-cg-platform/releases/) for your build.

<figure class="doc-screenshot">
<a href="/screenshots/mcp-server/topbar-mcp-menu.webp" target="_blank" rel="noopener"><img src="/screenshots/mcp-server/topbar-mcp-menu.webp" alt="Blender top bar with the MCP dropdown menu open, showing Bridge listening, Stop Bridge, Configure, Add to AI, Copy Configuration, Check Connection, and MCP Help" loading="lazy"></a>
<figcaption>The top-bar MCP menu provides one-click bridge start/stop, client registration shortcuts, configuration copying, and connection checks.</figcaption>
</figure>

- **Bridge status (`Bridge listening` / `Bridge stopped`)** — Displays whether the local TCP bridge inside Blender is active.
- **`Start Bridge` / `Stop Bridge`** — Starts or stops the bridge directly without opening the configuration window.
- **`Configure...`** — Opens the standalone Qt **MCP** configuration window.
- **`Add to AI`** — Quick submenu to add or update the MCP entry for **Claude Desktop**, **Cursor**, **VS Code**, or **Codex**.
- **`Copy Configuration`** — Copies the ready-to-paste client configuration pointing to this installation's bundled server.
- **`Check Connection`** — Verifies the bundled MCP server can reach the active Blender bridge.
- **`MCP Help`** — Opens the upstream `industrial-cg-platform-mcp` documentation.

### MCP Configuration Window

Clicking **MCP > Configure...** opens a standalone Qt dialog for managing the bridge and AI client entries.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/mcp-server/mcp-config-window.webp" target="_blank" rel="noopener"><img src="/screenshots/mcp-server/mcp-config-window.webp" alt="Industrial CG Platform MCP Qt configuration window showing Listening on localhost:9877, Host, Port, Auto Start, Advanced toggle, AI Clients list with Add/Update and Copy Config buttons, and Check Connection" loading="lazy"></a>
<figcaption>The standalone MCP configuration window centralizes bridge status, Host/Port settings, Auto Start, Advanced polling timers, and one-click client registration.</figcaption>
</figure>

- **Bridge Status & Toggle** — The top bar shows the live listener address (`Listening on localhost:9877` or `Bridge stopped`) alongside the **Start / Stop** button. Closing the window leaves the bridge running.
- **Host, Port & Auto Start** — Keep **Host** local (`localhost` / `127.0.0.1`); the default **Port** is `9877` (`1024–65535`). Click **Stop** before changing Host or Port. Enable **Auto Start** to start the bridge automatically when Blender launches.
- **Advanced** — Expands timing controls (`Auto Start Delay`, `Timer Interval`, `Idle Delay`, `Timer Interval Idle`) and a **Log** checkbox for troubleshooting.
- **AI Clients (`Configuration only`)** — Lists **Claude Desktop**, **Cursor**, **VS Code**, and **Codex** with detected config status (`Not configured`, `Configured`, `Update required`). Click **Add** or **Update** to write this build's paths automatically, or **Copy Config** for manual setup. Run **Update** again if you move the installation folder.
- **Bottom Toolbar** — **Check Connection** tests the bundled server and Blender bridge, **Help** displays inline setup guidance, and **Close** dismisses the window.

### Step-by-Step Client Setup

1. Open **Edit > Preferences > System** and enable **Online Access** so Blender can open the local TCP bridge (or start Blender with `--online-mode`).
2. Open **MCP > Configure...** in the top bar, confirm **Host** is local (`localhost`) and **Port** is `9877`, and click **Start** until the indicator reads `Listening on localhost:9877`.
3. Under **AI Clients**, click **Add** (or **Update**) for Claude Desktop, Cursor, local VS Code Copilot, or Codex. For other MCP clients or manual edits, click **Copy Config** (or use **MCP > Copy Configuration**).
4. Reload your AI client and review its trust prompts. Only connect clients you trust with Python execution and access to your project files.

### Verify the Connection

**Check Connection** tests the bundled server and Blender bridge only — a saved entry does not confirm that the external AI client has connected. Inside your AI client, call `get_icp_environment_info` and verify the reported build version and active scene. When running multiple Blender instances simultaneously, assign a unique **Port** to each bridge and update the matching client entry.

### Background Files

Use `get_icp_environment_info_for_cli` with a saved `.blend` path. The launcher sets `BLENDER_PATH`. A matching open file with unsaved changes can be read through a temporary snapshot. Blender may leave `bpy.data.is_dirty` unset after Python edits. Save a copy or inspect the live scene when those edits matter.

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

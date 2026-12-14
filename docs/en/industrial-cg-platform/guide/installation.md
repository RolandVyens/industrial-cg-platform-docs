---
title: "Installation"
description: "System requirements and Windows x64 ZIP installation guide for Industrial CG Platform, including SHA256 verification, OptiX GPU setup, and coexistence with stock Blender."
---
# Installation

## System Requirements

| Component | Requirement |
| --- | --- |
| **OS** | Windows 10/11 x64 |
| **GPU** | NVIDIA RTX GPU with OptiX support (recommended) |
| **GPU Driver** | Latest NVIDIA Game Ready or Studio driver |
| **RAM** | 16 GB minimum, 32 GB recommended |
| **Disk** | Allow 3 GB for the ZIP and extracted files, plus space for caches and renders. |

## Download

1. Go to the [GitHub Releases](https://github.com/RolandVyens/industrial-cg-platform/releases) page.
2. Download the latest `industrial-cg-platform-X.X.X.zip` file.
3. Run `Get-FileHash -Algorithm SHA256 .\package.zip` in PowerShell with your actual filename. Compare with the SHA-256 digest for that exact asset on GitHub when available.

## Install

1. Extract the entire ZIP into a writable folder such as `D:\Tools\IndustrialCGPlatform`.
2. Run `blender.exe` from the extracted folder.
3. On first launch, you should see the branded splash screen showing **Industrial CG Platform**.

::: warning
Keep the package directory structure intact. In integrated builds, the `mcp` folder must stay next to `blender.exe`.
:::

## Verify Installation

Run the following from a command prompt to verify:

```powershell
.\blender.exe --version
```

Expected output:

```
Blender <version> Industrial CG Platform
```

## GPU Setup

For Cycles GPU rendering with NVIDIA:

1. Open **Edit > Preferences > System**.
2. Under **Cycles Render Devices**, select:
   - **OptiX** — Hardware-accelerated ray tracing on NVIDIA RTX GPUs (recommended).
3. Check your GPU, then choose **Cycles > Device > GPU Compute** in Render Properties for the scene.

## Coexistence with Stock Blender

Industrial CG Platform uses the same Blender config directory (`%APPDATA%\Blender Foundation\Blender\<major.minor>\`). If you want to keep completely separate user preferences:

- Use `--factory-startup` for a temporary session with factory settings.
- For persistent separation, launch with a dedicated `BLENDER_USER_RESOURCES` directory.

## OptiX Shader Cache Isolation

To prevent conflicts and stale shader compile states between Industrial CG Platform and official Blender installations, the product isolates its default Nvidia OptiX cache directory from standard Blender.

- **Default Cache Location**:
  `%LOCALAPPDATA%\IndustrialCGPlatform\Cache\OptiX`
- **Environment Override**: If you define the system environment variable `OPTIX_CACHE_PATH`, it will override the default product cache location and take precedence.

## See Also

- [Building from Source](/en/industrial-cg-platform/guide/building-from-source) — Compile from the GitHub repository.
- [Blender Manual: Installing on Windows](https://docs.blender.org/manual/en/latest/getting_started/installing/windows.html) — Standard Blender installation guide.

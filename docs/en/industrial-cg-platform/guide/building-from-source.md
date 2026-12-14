---
title: "Building from Source"
description: "Build Industrial CG Platform from source on Windows following the current Release workflow: Visual Studio 2022, CMake, Ninja, OptiX SDK, full install-target build, and post-install verification."
---

# Building from Source

This guide follows the current **Industrial CG Platform** Windows x64 Release build workflow (Ninja + `VsDevCmd` building the complete `install` dependency graph).

## Prerequisites

| Tool | Version | Notes |
| --- | --- | --- |
| **Visual Studio** | 2022 (17.x) or Build Tools 2022 | With the "Desktop development with C++" workload |
| **CMake** | 3.24+ | Included with Visual Studio or standalone |
| **Ninja** | 1.11+ | Validated default build generator |
| **Git** | 2.30+ | With Git LFS enabled |
| **OptiX SDK + NVIDIA Compiler Toolchain** | Per stock Blender build requirements | Required only when building Cycles OptiX GPU support (for OptiX PTX kernels) |
| **Python** | 3.13 | Install locally to restore dependencies before building. The Blender runtime has its own interpreter. |

## Clone & Fetch Dependencies

The commands below use the full-history candidate branch. Check its [checkout notes](https://github.com/RolandVyens/industrial-cg-platform/blob/history/5.3.1/doc/readme/source-history.md) when changing branches. A source ZIP omits the Git history needed here.

```powershell
$previousSmudge = $env:GIT_LFS_SKIP_SMUDGE
try {
    $env:GIT_LFS_SKIP_SMUDGE = '1'
    git clone --branch history/5.3.1 https://github.com/RolandVyens/industrial-cg-platform.git
    if ($LASTEXITCODE) { throw 'git clone failed' }
} finally {
    $env:GIT_LFS_SKIP_SMUDGE = $previousSmudge
}
Set-Location industrial-cg-platform
git lfs install --local
python build_files/utils/icp_restore_wheels.py
if ($LASTEXITCODE) { throw 'Wheel restore failed' }
git -c lfs.url=https://projects.blender.org/blender/blender.git/info/lfs lfs fetch --exclude="tests/**,release/extensions/system/blender_vfx_qt_runtime/wheels/**" https://projects.blender.org/blender/blender.git HEAD
if ($LASTEXITCODE) { throw 'LFS fetch failed' }
git lfs checkout
.\make.bat update
```

The helper verifies the pinned Qt wheels from PyPI. The explicit LFS fetch restores Blender assets from upstream, excluding optional test data. `make.bat update` prepares matching `lib/windows_x64` dependencies. Avoid a plain `git lfs pull` against GitHub.

::: warning Git LFS Asset Check (Fresh Clone or Upstream Sync)
After a fresh clone or upstream sync, verify that shipped assets are hydrated rather than Git LFS pointer stubs:

- `assets/`
- `release/datafiles/`
- `scripts/startup/bl_app_templates_system/`

If any file begins with `version https://git-lfs.github.com/spec/v1`, hydrate the real asset before building. Routine incremental local rebuilds do not need to re-fetch LFS payloads.
:::

## Configure the Release Build

Initialize the x64 Visual Studio developer environment and configure a dedicated Release build directory and install prefix with Ninja:

```powershell
# Initialize the Visual Studio 2022 x64 environment (adjust path for Community or BuildTools)
& $env:ComSpec /c 'call "C:\Program Files\Microsoft Visual Studio\2022\Community\Common7\Tools\VsDevCmd.bat" -arch=x64 -host_arch=x64 && cmake -G Ninja -S . -B build_release -DCMAKE_BUILD_TYPE=Release -DCMAKE_INSTALL_PREFIX=install_release -DWITH_BUILDINFO=ON -DWITH_CYCLES_DEVICE_OPTIX=ON -DOPTIX_ROOT_DIR="C:/path/to/optix-dev" -DWITH_WINDOWS_RELEASE_PDB=OFF'
```

::: tip GPU Backend & Release Preset Options
- For a CPU-only build, set `-DWITH_CYCLES_DEVICE_OPTIX=OFF` and omit `-DOPTIX_ROOT_DIR`.
- To start from Blender's full release feature matrix, pass `-C build_files/cmake/config/blender_release.cmake` before your local overrides and disable any GPU backends not installed on your workstation.
:::

## Build & Install (Full `install` Graph)

Build the **`install`** target directly rather than building only `blender`:

```powershell
& $env:ComSpec /c 'call "C:\Program Files\Microsoft Visual Studio\2022\Community\Common7\Tools\VsDevCmd.bat" -arch=x64 -host_arch=x64 && ninja -C build_release install'
```

::: warning Why `ninja install` Matters
Building only the `blender` target skips Cycles GPU kernel generation and full runtime packaging dependencies. Running `ninja -C build_release install` builds the entire dependency graph—including embedded splash assets (`splash.png.c`), `buildinfo`, and Cycles OptiX kernels—and installs the ready-to-run portable runtime into `install_release/`.
:::

For the [integrated MCP server](/en/industrial-cg-platform/features/mcp-server), install `uv` and run the packaging helper with Python 3.13 after `install`. The destination must be new. Keep an existing bundle intact and use a fresh install prefix for a rebuild.

```powershell
python build_files/utils/make_icp_mcp_bundle.py --output install_release/mcp
```

## Post-Install Verification

Verify the installed runtime before packaging or testing shots:

```powershell
# 1. Verify version identity and clean build metadata
.\install_release\blender.exe --version

# 2. Smoke-test in an isolated session (without touching local preferences)
.\install_release\blender.exe --factory-startup --command help
```

Expected first line from `--version`:

```text
Blender <version> Industrial CG Platform
```

Also confirm three release integrity checks:

1. **Clean build info**: When built from a clean release branch, `build branch` should not show a `(modified)` suffix.
2. **OptiX kernels present**: When OptiX is enabled, verify non-empty OptiX kernel files exist under `install_release\<major.minor>\scripts\addons_core\cycles\lib\`.
3. **No LFS pointer stubs**: Confirm bundled `.blend` assets under `install_release\<major.minor>\datafiles\` are real binary assets, not LFS pointer text.

## Known Notes & Platform Status

- **Why Ninja + `VsDevCmd`**: On some Windows workstations, the Visual Studio generator / MSBuild can stall during compiler detection due to `Tracker.exe`. Ninja + `VsDevCmd -arch=x64 -host_arch=x64` is the validated Release build path. If invoking MSBuild directly, pass `/p:TrackFileAccess=false`.
- **Avoiding `LNK1318` link errors**: Keep `-DWITH_WINDOWS_RELEASE_PDB=OFF` if Release linking hits `LNK1318` PDB errors.
- **Linux builds**: Current stable releases target Windows x64. Linux builds are currently in public **Linux Beta** (built on a Rocky Linux 8.10 / EL8 baseline); follow progress on [Development Tracking](/en/feature-tracking) and [Releases](/en/industrial-cg-platform/releases/).

## See Also

- [Blender Manual: Building Blender](https://developer.blender.org/docs/handbook/building_blender/) — Official upstream toolchain and platform build guide.
- [Installation](/en/industrial-cg-platform/guide/installation) — Download and deploy a pre-built Windows x64 Release ZIP package.

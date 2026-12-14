---
title: "安装"
description: "Industrial CG Platform 系统要求与 Windows x64 ZIP 安装指南，涵盖 SHA256 校验、Cycles OptiX GPU 配置以及与原版 Blender 共存方式。"
---
# 安装

## 系统要求

| 组件 | 要求 |
| --- | --- |
| **操作系统** | Windows 10/11 x64 |
| **GPU** | 支持 OptiX 的 NVIDIA RTX GPU（推荐） |
| **GPU 驱动** | 最新 NVIDIA Game Ready 或 Studio 驱动 |
| **内存 (RAM)** | 最低 16 GB，推荐 32 GB |
| **硬盘** | 建议为 ZIP 和解压目录合计预留 3 GB，缓存与渲染输出另计。 |

## 下载

1. 前往 [GitHub Releases](https://github.com/RolandVyens/industrial-cg-platform/releases) 页面。
2. 下载最新的 `industrial-cg-platform-X.X.X.zip` 压缩包。
3. 在 PowerShell 执行 `Get-FileHash -Algorithm SHA256 .\package.zip`，请替换为实际文件名。若 GitHub 提供该资产的 SHA-256，逐位比对。

## 解压与安装

1. 将整个 ZIP 解压到可写目录，例如 `D:\Tools\IndustrialCGPlatform`。
2. 运行解压文件夹中的 `blender.exe`。
3. 首次启动时，您应该会看到带有 **Industrial CG Platform** 艺术标识的自定义启动画面（Splash Screen）。

::: warning
保留解压后的完整目录结构。集成版的 `mcp` 目录应与 `blender.exe` 同级。
:::

## 验证安装

在终端或命令提示符中，导航至安装目录并运行以下命令进行版本验证：

```powershell
.\blender.exe --version
```

预期输出：

```
Blender <版本号> Industrial CG Platform
```

## GPU 渲染设置

若要为 Cycles 启用 NVIDIA GPU 硬件加速渲染：

1. 打开菜单栏 **编辑 > 偏好设置 > 系统 (Edit > Preferences > System)**。
2. 在 **Cycles 渲染设备 (Cycles Render Devices)** 下，选择：
   - **OptiX** — RTX 系列 GPU 上的硬件光线追踪加速（强烈推荐）。
3. 勾选 GPU，再到场景的渲染属性中选择 **Cycles > Device > GPU Compute**。

## 与官方 Stock Blender 共存

Industrial CG Platform 默认使用与官方相同的配置目录（`%APPDATA%\Blender Foundation\Blender\<主版本.次版本>\`）。如果您希望在本地保持完全独立的配置和用户偏好：

- 用 `--factory-startup` 临时以出厂设置启动。
- 如需长期隔离，启动前将 `BLENDER_USER_RESOURCES` 设为专用目录。

## OptiX 着色器缓存隔离

为了避免 Industrial CG Platform 与官方原生 Blender 版本之间产生着色器编译冲突或缓存过期，本产品自动将其默认的 Nvidia OptiX 编译缓存路径与 stock Blender 进行了隔离。

- **默认缓存文件路径**：
  `%LOCALAPPDATA%\IndustrialCGPlatform\Cache\OptiX`
- **环境变量覆盖**：如果您的系统中显式定义了 `OPTIX_CACHE_PATH` 环境变量，它将覆盖产品的默认隔离路径并具有最高优先级。

## 另请参阅

- [从源码构建](/zh/industrial-cg-platform/guide/building-from-source) — 自行从 GitHub 仓库进行本地编译。
- [Blender 手册：在 Windows 上安装](https://docs.blender.org/manual/en/latest/getting_started/installing/windows.html) — 标准 Blender 安装指南。

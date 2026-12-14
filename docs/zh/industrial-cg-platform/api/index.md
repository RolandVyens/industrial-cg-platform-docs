---
title: "API 参考"
description: "本节记录了 Industrial CG Platform 对 Blender 和 Cycles 添加或修改的 C++ 和 Python API 表面。"
---
# API 参考

本节记录了 Industrial CG Platform 对 Blender 和 Cycles 添加或修改的 C++ 和 Python API 表面。

## 范围

API 参考涵盖五个领域的扩展：

| 领域 | 描述 | 页面 |
| --- | --- | --- |
| **Cycles 内核** | KernelFilm Deep 字段、`KernelAtmosphereVolume`、`KERNEL_INTEGRATOR_LIGHT_MOTION`、Shadow Color 与拆分灯光组扩展 | [Cycles 内核扩展](/zh/industrial-cg-platform/api/cycles-kernel) |
| **RNA 属性** | `ShaderNodeAtmosphereVolume`、灯光运动模糊、Deep EXR、Overscan、阴影颜色、`use_pass_atmosphere` 与 Light Pass AOV | [RNA 属性](/zh/industrial-cg-platform/api/rna-properties) |
| **Python 操作器** | 平台自定义 Blender 操作器和共享 Qt 运行时 API（`blender_vfx_qt`） | [Python 操作器](/zh/industrial-cg-platform/api/python-operators) |
| **bQt 集成** | 底层集成架构、系统扩展打包规范与高级 Qt-Blender 设计模式 | [bQt 使用指南](/zh/industrial-cg-platform/api/bqt-usage) |
| **Pass 与 AOV 系统** | `PASS_ATMOSPHERE`、小写灯光组分通道注册、身份保持回读与 Deep EXR 输出管线 | [Pass 与 AOV 系统](/zh/industrial-cg-platform/api/pass-system) |

## 约定

- C++ API 参考包含发生更改的源文件路径。
- Python API 参考同时显示 `bpy` 访问路径和操作器 ID。
- 使用分支专有属性前请检查实际构建，例如 `hasattr(bpy.types, "ShaderNodeAtmosphereVolume")`。

## 上游兼容性

这些添加的 API 旨在与 Blender 上游保持向前兼容：
- 新的 RNA 属性使用标准的 Blender 属性注册模式。
- 新的通道类型扩展了现有的 Cycles 通道枚举，而不会破坏现有通道。
- `PROP_SEARCH_KEEP_ORDER` 使原生选择器保持 `Scene.view_layers` 的实际顺序。

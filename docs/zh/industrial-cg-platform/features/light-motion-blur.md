---
title: Blender Cycles 灯光运动模糊 Fix (Light Motion Blur Fix)
description: "修复了原版 Blender 官方不支持的灯光运动模糊，在快门时间内支持 Point、Spot、Area 与 Sun 动态光源运动采样，兼容 Light Tree 与 Constant 快门。"
cover: "/features/light-motion-blur.webp"
---
# 灯光运动模糊 Fix (Light Motion Blur Fix)

<Badge type="warning" text="候选版" />

## 功能介绍

在原版 Blender Cycles 中，即使开启了 **Motion Blur**，解析光源在单帧快门曝光期间仍会冻结在单一姿态，不会随时间插值。当灯光高速移动，或者安装在高速行驶的车辆、飞行器与相机 Rig 上随主体一起运动时，原版 Cycles 会出现反射高光冻结、阴影错位或相对静止的载具表面被错误拉出长拖影的问题。

Industrial CG Platform 的**灯光运动模糊（Light Motion Blur）**支持在快门区间内对动画 **Point**、**Spot**、**Area** 与 **Sun** 光源进行世界空间运动、受支持灯光参数及材质输入的时间采样。该功能移植自 **[Blender QCycles](https://github.com/qishao176/Blender_QCycles)**（致谢：`qishao176`），并针对 Industrial CG Platform 的 Cycles 管线补齐了 **Light Tree** 兼容与 **Constant** 快门均匀时间采样修复。

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/light-motion-blur/moving-light-comparison.webp" target="_blank" rel="noopener"><img src="/screenshots/light-motion-blur/moving-light-comparison.webp" alt="高速行驶夜路车辆 IES 大灯光斑对照：左侧关闭灯光运动模糊时地面光斑被拉糊，右侧开启灯光运动模糊后随车同步移动并保持清晰光型" loading="lazy"></a>
<figcaption>高速行驶夜路跟拍对照。左：关闭灯光运动模糊——车灯在快门内冻结于世界空间，导致地面 IES 光型被错误拉糊；右：开启灯光运动模糊——车灯随车身在快门区间同步移动，路面正常动态模糊的同时地面大灯光型保持锐利准确。</figcaption>
</figure>

## 核心优势

- **准确的运动光斑与阴影模糊** — 移动、旋转或尺寸变化的光源可在快门区间内产生连续自然的镜面反射拖尾、漫反射照明与阴影运动模糊。
- **消除载具与相机随动灯光的错误拖影** — 挂载在运动车辆或相机上的灯光与主体同步在快门内插值，不再因灯光静止而在车窗或车身表面留下错误拉丝。
- **沿用 Blender 原生界面与设置** — 直接复用 **Object Properties > Motion Blur** 开关与 **Steps** 参数，无需学习额外自定义开关。
- **支持 Light Tree 与 Constant 快门** — 无需手动关闭 **Light Tree**（动态灯在树中自动采用全快门保守包围盒与光锥），并修复了 **Constant** 快门曲线的均匀时间采样。
- **全平台特性联动** — 与[实时大气灯光雾 (Atmosphere Volume)](/zh/industrial-cg-platform/features/atmosphere-volume)、[Deep EXR 深度输出](/zh/industrial-cg-platform/features/deep-exr)（Simple / Physical）、[EXR Overscan](/zh/industrial-cg-platform/features/exr-overscan)、[阴影颜色](/zh/industrial-cg-platform/features/shadow-color) 及灯光/阴影链接全面兼容。

## 如何启用

灯光运动模糊直接沿用 Blender 原生的场景与物体运动模糊控制：

1. 在 **Properties > Render Properties > Motion Blur** 中开启场景级 **Motion Blur**。
2. 在场景中选中一盏 **Point**、**Spot**、**Area** 或 **Sun** 灯光物体。
3. 打开 **Properties > Object Properties > Motion Blur**（灯光物体默认已勾选启用）。
4. 若灯光沿高速曲线运动或快速加速，可适当提高 **Steps** 步数。

<figure class="doc-screenshot doc-screenshot--compact">
<a href="/screenshots/light-motion-blur/light-object-motion-blur.webp" target="_blank" rel="noopener"><img src="/screenshots/light-motion-blur/light-object-motion-blur.webp" alt="灯光物体的 Object Properties Motion Blur 面板，显示 Motion Blur 开关与 Steps 参数" loading="lazy"></a>
<figcaption>灯光物体的 Object Properties > Motion Blur 面板：沿用 Blender 原生开关与 Steps 参数（灯光不含 Deformation 选项）。</figcaption>
</figure>

## 参数与行为说明

| 参数 | 位置 | 默认值 | 说明 |
| --- | --- | --- | --- |
| **Motion Blur（场景）** | Render Properties > Motion Blur | 关闭 | 开启全场景快门时间运动模糊的总开关。 |
| **Use Motion Blur** | Object Properties > Motion Blur | `True` | 控制当前灯光物体是否参与快门时间运动模糊。 |
| **Steps** | Object Properties > Motion Blur | `1`（范围 `1`–`7`） | 控制快门区间内的子帧时间采样精度。实际采样步数为 `2^steps + 1`（`1` 对应 `3` 步，最高 `7` 对应 `129` 步）。步数越高，内存开销越大。 |

### 支持的灯光类型与动画参数

| 灯光类型 | 支持的运动与动画参数 |
| --- | --- |
| **Point** | 世界空间位移/旋转、**Radius** 半径动画（保持原生点光球半径语义，物体 Scale 不会将点光变成椭球光源）以及受支持的材质节点输入。 |
| **Spot** | 世界空间位移/旋转与光锥朝向、**Radius** 半径动画、原生 Scale 对光锥的影响以及受支持的材质节点输入。 |
| **Area** | 世界空间变换、**Size / Size Y** 与 **Scale** 尺寸动画以及受支持的材质节点输入。**Area Portal 不参与灯光运动模糊。** |
| **Sun** | 快门区间内的旋转方向动画与受支持的材质节点输入；纯平移或正缩放保持静态分类，不增加动态开销。 |

## 管线兼容性

- **Light Tree** — 无需关闭 Light Tree 即可直接使用；动态光源在单棵 Light Tree 中使用全快门保守包围盒、光锥与峰值能量，静态光源保持原路径。
- **Constant 快门曲线** — 使用平坦的 Constant 快门曲线时，Cycles 直接进行均匀时间采样，不再构建量化反 CDF 查表，避免快门起止端点的截断偏差。
- **实时大气灯光雾（`Atmosphere Volume`）** — 雾中运动光源及其尺寸动画按当前光线快门时间求值，并支持 CPU 与 OptiX 下的 Deep EXR 输出。
- **Deep EXR 与 Overscan** — 已在 **CPU** 与 **NVIDIA RTX OptiX** 后端完成 Simple / Physical Deep EXR、EXR Overscan、Shadow Color 以及 Light / Shadow Linking 联合验证。

## 已知限制

- **Area Portal 不参与** — 勾选了 **Portal** 的面光源不参与灯光运动模糊，其 Object Motion Blur 面板控件会自动置灰。
- **无 Deformation 变形模糊** — 解析光源没有网格顶点变形概念，因此灯光物体不显示 **Deformation** 选项。
- **发光网格物体** — 自发光网格（Emissive Mesh）继续沿用 Blender 原生的网格物体运动模糊机制，不走解析光源路径。
- **骨骼父级绑定** — 挂载在骨骼（Armature Bone）父级下的灯光会回退使用已求值的世界空间运动关键帧；对于高速曲线轨迹，建议将 **Steps** 提高至 `2` 或 `3`。
- **性能开销** — 对大量动态灯光开启运动模糊会增加主机侧子帧采集与着色器时间插值开销；直线匀速运动保持默认 `Steps = 1` 即可。

## 致谢与来源

本功能核心实现移植自 `qishao176` 的 **[Blender QCycles](https://github.com/qishao176/Blender_QCycles)**，并在 Industrial CG Platform 中进一步完成了 Light Tree 集成、Constant 快门修复、实时大气灯光雾联动与 Deep EXR 兼容。

## 相关文档

- [实时大气灯光雾 (Atmosphere Volume)](/zh/industrial-cg-platform/features/atmosphere-volume) — 支持运动光源的实时大气灯光雾。
- [Deep EXR 深度输出](/zh/industrial-cg-platform/features/deep-exr) — 兼容运动光源的 Cycles 原生 Deep EXR 输出。
- [RNA 属性 (API)](/zh/industrial-cg-platform/api/rna-properties) — `Object.cycles.use_motion_blur` 与 `Object.cycles.motion_steps` 参考。
- [Cycles 内核扩展 (API)](/zh/industrial-cg-platform/api/cycles-kernel) — 内核级灯光运动标志与 Light Tree 包围盒说明。

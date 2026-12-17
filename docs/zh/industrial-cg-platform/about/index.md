---
title: "关于项目"
description: "Blender 已经是一个非常强大的创作工具，但 VFX 生产通常需要的不只是视口里的漂亮结果。"
---
# 关于项目

## 为什么需要这个平台？

Blender 已经是一个非常强大的创作工具，但 VFX 生产通常需要的不只是视口里的漂亮结果。

一个真正的镜头制作流程需要能够无缝导入合成软件的渲染数据，需要能够在每个镜头中保持可控的灯光调整能力，还需要对艺术家、技术总监（TD）和渲染农场都有意义的输出行为。

Industrial CG Platform 的存在就是为了推动 Blender 向这个方向走得更远，同时保持与上游 Blender 足够近的距离，以确保未来的可维护性。

## 开发路线图 (Roadmap)

最新的开发路线图（包括已发布里程碑、正在研发特性及长期规划）统一维护在 [开发追踪 (Development Tracking)](/zh/feature-tracking) 页面。

## 支持与赞助 (Sponsor)

Industrial CG Platform 是作为专注于生产的开源研发项目进行开发的。

如果这个项目对你的工作室、课程、制作流程或个人创作有所帮助，你的赞助将有助于加快开发进度。赞助对于资助那些很难以“小插件”形式存在的底层功能尤其重要，例如：渲染输出行为、深度数据、Qt 运行时打包、灯光通道设计以及面向流程的文档编写。

- 在 [Patreon](https://www.patreon.com/cw/RolandVyens) 上支持开发者
- 在 [爱发电 (Afdian)](https://www.ifdian.net/a/mogubobi2) 上支持开发者
- 给这个仓库点个 Star，并将其分享给需要更强生产流程的 Blender 和 VFX 艺术家们

## 社区与联系

欢迎通过以下官方频道参与流程交流、获取版本更新、观看视频教程或联系工作室合作：

- **Discord 社区**：[discord.com/invite/qGyYXUNTnm](https://discord.com/invite/qGyYXUNTnm) — 实时 VFX 流程问答、测试反馈与社区讨论
- **YouTube**：[@cgweave](https://www.youtube.com/@cgweave) — 视频教程、功能演示与工程研发分享
- **B 站**：[蘑菇波比2 (`space.bilibili.com/188888992`)](https://space.bilibili.com/188888992) — 中文视频教程与版本动态
- **LinkedIn**：[Yankai Qi](https://www.linkedin.com/in/yankai-qi-50b624454/) — 工作室对接、管线合作与职业联络
- **微信**：`unleaff` — 技术交流与工作室管线合作
- **GitHub**：[RolandVyens/industrial-cg-platform](https://github.com/RolandVyens/industrial-cg-platform) — 源码仓库、版本发布与问题反馈

## 上游关系

Industrial CG Platform 衍生自 Blender。
Blender 仍然是该应用程序、文教生态系统以及大部分开发工作流的上游基础。

- [blender.org](https://www.blender.org)
- [Blender 官方手册](https://docs.blender.org/manual/en/latest/index.html)
- [Blender 开发者门户](https://developer.blender.org/docs/)

## 致谢 (Credits)

Industrial CG Platform 由 Roland Vyens 创建和主导开发，其中开发、文档、打包和研究工作借助了 Codex 和 Claude 等 AI 辅助工作流的加速。

这些工具是项目背后工作流程的一部分，但平台的开发方向、功能选择、发布决策以及分支维护仍然完全由项目方主导。

项目也感谢 MoonRay 项目；我们在这个分支里探索的一些渲染侧实现方式，参考了他们公开呈现出的部分实现思路。

## 许可证 (License)

Industrial CG Platform 核心应用程序遵循 Blender 的 GPL 许可模式，此外它还搭载了一个包含其他第三方组件的 bQt 运行时扩展。

- 衍生自 Blender 的应用程序代码仍受 Blender License (GNU GPL v3 or later) 保护，个别文件有时可能使用不同但兼容的许可证。
- 搭载的 Qt 运行时扩展包含第三方包，例如 `bqt`、`QtPy`、`PySide6`、`PySide6_Essentials`、`PySide6_Addons`、`shiboken6`、`packaging` 和 `blender-qt-stylesheet`。
- 这些附带组件带有它们自己的上游许可证，包括 MPL-2.0、MIT、Apache-2.0、BSD-2-Clause、仅限 LGPL-3.0、仅限 GPL-2.0 和仅限 GPL-3.0。

有关 Blender 的核心许可证详细信息，请参阅 [blender.org/about/license](https://www.blender.org/about/license)。

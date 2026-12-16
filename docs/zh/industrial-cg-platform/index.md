---
layout: home
title: Industrial CG Platform
titleTemplate: Blender VFX 分支

hero:
  name: Industrial CG Platform
  text: Blender VFX 分支
  tagline: 专为 VFX 打造。源于 Blender。为镜头而生。基于 Blender 的高级 VFX 工作流生产平台。
  image:
    src: /logo.webp
    alt: Industrial CG Platform Logo
  actions:
    - theme: brand
      text: 下载
      link: /zh/industrial-cg-platform/releases/
    - theme: brand
      text: 快速开始
      link: /zh/industrial-cg-platform/guide/getting-started
    - theme: alt
      text: 功能
      link: /zh/industrial-cg-platform/features/deep-exr
    - theme: alt
      text: API 参考
      link: /zh/industrial-cg-platform/api/
    - theme: alt
      text: 开发追踪
      link: /zh/feature-tracking

description: "基于 Blender 的高级 VFX 工作流生产平台。"
cover: /splash.webp
---
<div class="custom-features-grid">
  <a href="/zh/industrial-cg-platform/features/deep-exr" class="feature-bg-card" style="background-image: url('/features/deep-exr.webp')">
    <div class="feature-bg-overlay">
      <h3>Deep EXR</h3>
      <p>将颜色或不透明度与深度区间一起输出，供 Nuke 按深度合成。</p>
    </div>
  </a>
  <a href="/zh/industrial-cg-platform/features/atmosphere-volume" class="feature-bg-card" style="background-image: url('/features/atmosphere-volume.webp'); background-size: 112% auto; background-position: center -24px; background-repeat: no-repeat; background-color: #0b0c10;">
    <div class="feature-bg-overlay">
      <h3>实时大气灯光雾</h3>
      <p>支持 Point、Spot、Area 与 Sun 光源的快速大气散射与体积光束，原生支持程序化 Density/Color、灯光组体积通道与 Deep EXR 输出。</p>
    </div>
  </a>
  <a href="/zh/industrial-cg-platform/features/exr-overscan" class="feature-bg-card" style="background-image: url('/features/overscan.webp')">
    <div class="feature-bg-overlay">
      <h3>EXR Overscan</h3>
      <p>Cycles 原生 EXR Overscan — 在相机交付画幅外额外渲染边缘像素，为后期镜头防抖、去畸变和图像变形留出安全边。</p>
    </div>
  </a>
  <a href="/zh/industrial-cg-platform/features/light-motion-blur" class="feature-bg-card" style="background-image: url('/features/light-motion-blur.webp')">
    <div class="feature-bg-overlay">
      <h3>灯光运动模糊 Fix</h3>
      <p>修复了官方不支持的灯光运动模糊 — 在快门时间内支持 Point、Spot、Area 与 Sun 光源运动采样，兼容 Light Tree 与 Constant 快门。</p>
    </div>
  </a>
  <a href="/zh/industrial-cg-platform/features/shadow-color" class="feature-bg-card" style="background-image: url('/features/shadow-color.webp'); background-position: 15% center;">
    <div class="feature-bg-overlay">
      <h3>Shadow Color</h3>
      <p>单灯与世界环境的艺术级阴影染色 — 独立调整阴影色彩而不影响受光面照明。</p>
    </div>
  </a>
  <a href="/zh/industrial-cg-platform/features/lightgroup-lobe-passes" class="feature-bg-card" style="background-image: url('/features/lightgroups.webp')">
    <div class="feature-bg-overlay">
      <h3>材质通道灯光 AOV</h3>
      <p>按灯光组拆分的漫反射/高光/透射/体积 AOV，支持 Direct 与 Indirect 分离，实现后期精细重打光。</p>
    </div>
  </a>
  <a href="/zh/industrial-cg-platform/features/viewlayer-manager" class="feature-bg-card" style="background-image: url('/features/viewlayer.webp')">
    <div class="feature-bg-overlay">
      <h3>ViewLayer 管理器</h3>
      <p>独立的多 ViewLayer 批量管理窗口，集中管理渲染通道、Shader AOV、灯光组与批量预设。</p>
    </div>
  </a>
  <a href="/zh/industrial-cg-platform/features/mcp-server" class="feature-bg-card" style="background-image: url('/features/mcp-server.webp')">
    <div class="feature-bg-overlay">
      <h3>专属 MCP 服务 (icp-blender-mcp)</h3>
      <p>从 MCP 菜单连接 AI 客户端，检查实时场景或已保存的工程。</p>
    </div>
  </a>
</div>

<style scoped>
.custom-features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-top: 4rem;
  margin-bottom: 2rem;
  padding: 0 1.5rem;
  max-width: 1152px;
  margin-left: auto;
  margin-right: auto;
}
.feature-bg-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  height: 280px;
  border-radius: 12px;
  border: none;
  overflow: hidden;
  text-decoration: none !important;
  background-size: cover;
  background-position: center;
  transition: transform 0.25s ease;
  box-shadow: none;
}
.feature-bg-card:hover {
  transform: translateY(-2px);
  box-shadow: none;
  border: none;
}
.feature-bg-overlay {
  background: linear-gradient(to top, rgba(11, 12, 16, 0.94) 0%, rgba(11, 12, 16, 0.65) 60%, rgba(11, 12, 16, 0.28) 100%);
  padding: 1.5rem;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  transition: background 0.25s ease;
}
.feature-bg-card:hover .feature-bg-overlay {
  background: linear-gradient(to top, rgba(11, 12, 16, 0.94) 0%, rgba(11, 12, 16, 0.45) 75%, rgba(11, 12, 16, 0.18) 100%);
}
.feature-bg-overlay h3 {
  color: #f4f6fb !important;
  font-size: 1.2rem;
  font-weight: 650;
  margin: 0 0 0.5rem 0;
  border: none !important;
}
.feature-bg-overlay p {
  color: #d0d6e2 !important;
  font-size: 0.92rem;
  margin: 0;
  line-height: 1.5;
}
</style>

<br>

<div style="text-align: center; margin-top: 4rem; padding-top: 4rem;">
  <h2 style="margin-bottom: 1rem; font-weight: 600; font-size: 1.5rem;">支持与赞助开发</h2>
  <p style="color: var(--vp-c-text-2); margin-bottom: 2rem;">Industrial CG Platform 是作为专注于生产的开源研发项目进行开发的。</p>
  <div style="display: flex; gap: 1rem; justify-content: center;">
    <a class="VPButton medium brand" href="https://www.patreon.com/cw/RolandVyens" target="_blank">在 Patreon 上支持</a>
    <a class="VPButton medium alt" href="https://www.ifdian.net/a/mogubobi2" target="_blank">在爱发电上支持</a>
  </div>
</div>

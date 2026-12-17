---
layout: home
title: Blender VFX Fork with Native Deep EXR & EXR Overscan
titleTemplate: ":title | Industrial CG Platform"
cover: /home-splash.webp
head:
  - - script
    - type: application/ld+json
    - |
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": "Industrial CG Platform",
        "applicationCategory": "MultimediaApplication",
        "operatingSystem": "Windows 64-bit",
        "description": "A Blender-based VFX platform with native Deep EXR, EXR overscan, lightgroup lobe passes and production ViewLayer tools.",
        "url": "https://cgweave.com/en/industrial-cg-platform/",
        "downloadUrl": "https://cgweave.com/en/industrial-cg-platform/releases/",
        "license": "https://www.gnu.org/licenses/gpl-3.0.html",
        "publisher": {
          "@id": "https://cgweave.com/#organization"
        },
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        }
      }

hero:
  name: Industrial 3D
  text: Blender-Powered CG & VFX Pipeline
  tagline: Production-ready rendering, data management, and color pipeline tools, deeply integrated with Blender and optimized for professional studio pipelines.
  image:
    src: /logo.webp
    alt: Industrial 3D Logo
  actions:
    - theme: brand
      text: Get Industrial CG Platform
      link: /en/industrial-cg-platform/
    - theme: alt
      text: Pipeline Tools
      link: /en/industrial-pipeline-tools
description: "Download Industrial CG Platform (Windows x64), a VFX fork of stock Blender with native Cycles Deep EXR, EXR Overscan, lightgroup lobe passes, and ViewLayer Manager for Nuke, Maya, and Houdini pipelines."
---
<div class="custom-features-grid">
  <a href="/en/industrial-cg-platform/" class="feature-bg-card" style="background-image: url('/features/platform.webp')">
    <div class="feature-bg-overlay">
      <h3>Industrial CG Platform</h3>
      <p>Blender VFX branch: Deep EXR, EXR Overscan, Lightgroup Lobe Passes, Shadow Color, and ViewLayer Manager.</p>
    </div>
  </a>
  <a href="/en/industrial-aov-connector/" class="feature-bg-card" style="background-image: url('/features/aov.webp')">
    <div class="feature-bg-overlay">
      <h3>Industrial AOV Connector</h3>
      <p>Blender compositor addon for automated AOV trees, denoising node management, and Nuke pass alignment.</p>
    </div>
  </a>
  <a href="/en/industrial-light-aov-splitter/" class="feature-bg-card" style="background-image: url('/features/light.webp')">
    <div class="feature-bg-overlay">
      <h3>Industrial Light AOV Splitter</h3>
      <p>Automatic lightgroup separator to split and materialize individual light AOVs for fine-grained compositing control.</p>
    </div>
  </a>
  <a href="/en/aio-ocio/" class="feature-bg-card" style="background-image: url('/features/ocio.webp')">
    <div class="feature-bg-overlay">
      <h3>AIO-OCIO</h3>
      <p>Unified cross-application OpenColorIO pipeline configuration (Maya, Nuke, Houdini, Blender).</p>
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

<div style="margin-top: 6rem; padding: 3rem 2rem; background: rgba(255, 255, 255, 0.028); border: none; border-radius: 16px; text-align: center;">
  <h2 style="font-size: 1.6rem; font-weight: 600; margin-bottom: 1rem; color: var(--vp-c-text-1);">Deeply Integrated with the Blender Ecosystem</h2>
  <p style="max-width: 760px; margin: 0 auto 1.5rem; line-height: 1.7; color: var(--vp-c-text-2); font-size: 0.98rem;">
    Industrial 3D is not a standalone system, but a suite designed specifically to fill the gaps between open-source Blender and high-end film VFX pipelines. By extending Blender's Cycles rendering kernel C++ source code, building automated compositor addon pipelines, and introducing unified cross-DCC color management, we make Blender a first-class citizen in professional studio workflows.
  </p>
  <div style="font-weight: 500; color: var(--vp-c-text-1); font-size: 0.95rem;">
    🎬 Built on Blender • Tailored for VFX • Seamlessly Connected to Nuke/CG Pipelines
  </div>
</div>

<br id="tools-ecosystem">

<div style="text-align: center; margin-top: 4rem; padding-top: 4rem;">
  <h2 style="margin-bottom: 1rem; font-weight: 600; font-size: 1.5rem;">Sponsorship & Support</h2>
  <p style="color: var(--vp-c-text-2); margin-bottom: 2rem;">Industrial 3D tools are developed as open-source, production-focused R&D projects.</p>
  <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
    <a class="VPButton medium brand" href="/en/donate">Support the Project</a>
    <a class="VPButton medium alt" href="https://discord.com/invite/qGyYXUNTnm" target="_blank" rel="noopener noreferrer">Join Discord</a>
  </div>
</div>

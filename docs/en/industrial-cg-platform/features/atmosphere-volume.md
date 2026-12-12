---
title: Real-Time Atmosphere Light Fog (Atmosphere Volume) in Blender Cycles
description: "Learn how to create fast volumetric light beams and atmospheric scattering in Blender Cycles using the Atmosphere Volume World node with native Deep EXR and Lightgroup Volume pass output."
cover: "/features/atmosphere-volume.webp"
---
# Real-Time Atmosphere Light Fog (Atmosphere Volume)

<Badge type="tip" text="Shipped" />

## What Is It

**Real-Time Atmosphere Light Fog (`Atmosphere Volume`)** is a dedicated World shader node and Cycles rendering pipeline for fast volumetric light beams (God Rays), atmospheric scattering, and distance absorption. Connected directly to the **World Output** `Volume` socket, it evaluates Point, Spot, Area, and Sun lights directly along camera rays — delivering clean volumetric shafts and responsive interactive viewport feedback without the heavy noise and render times of generic heterogeneous World Volume path tracing.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/features/atmosphere-volume.webp" target="_blank" rel="noopener"><img src="/features/atmosphere-volume.webp" alt="4K 1,000-light city scene rendered with Atmosphere Volume in Industrial CG Platform" loading="lazy"></a>
<figcaption>Thin volumetric light beams in a 1,000-light 4K city scene rendered with Atmosphere Volume in Cycles OptiX.</figcaption>
</figure>

## Why Use It

- **Fast volumetric beams at scale** — Designed for multi-light VFX environments (from single window shafts to hundreds or thousands of spotlights) with per-light sampling directly coupled to camera samples.
- **Four analytical light types** — Supports **Point**, **Spot**, **Area**, and **Sun** lights with shadows and attenuation.
- **Procedural density and color** — Connect procedural shader trees (such as Noise, Gradient, or height falloff driven by `Geometry > Position`) into `Density` and `Color`.
- **Dedicated `Atmosphere` pass & Lightgroup integration** — Output the camera-visible fog and its opacity matte as a dedicated `Atmosphere` render pass, and automatically route per-lightgroup fog contributions into existing `volume_<lg>` / `volume_direct_<lg>` and `Combined_<lg>` passes.
- **Native Deep EXR output** — Supports **Alpha-only**, **Simple**, and **Physical** Deep EXR output on both **CPU** and **NVIDIA RTX OptiX** for lossless Nuke `DeepMerge` compositing.

## How To Enable

### 1. Add the World Shader Node

1. Switch the **Shader Editor** to **World** mode.
2. Add an **Atmosphere Volume** node (`Add > Shader > Atmosphere Volume`).
3. Connect its **Atmosphere** output socket to the **Volume** input of the **World Output** node.
4. Raise **Density** above `0.0` (for example `0.02`–`0.1` depending on scene scale) and tune **Color**, **Attenuation**, and **Anisotropy**.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/atmosphere-volume/world-shader-node.webp" target="_blank" rel="noopener"><img src="/screenshots/atmosphere-volume/world-shader-node.webp" alt="World Shader Editor showing the Atmosphere Volume node connected to World Output Volume" loading="lazy"></a>
<figcaption>Connect Atmosphere Volume to the Volume input of World Output. Density and Color accept procedural shader inputs; the five uniform controls sit directly on the node.</figcaption>
</figure>

### 2. Enable the `Atmosphere` Render Pass (Optional)

1. Open **Properties > View Layer Properties > Passes > Light**.
2. Check **Atmosphere** to deliver the camera-visible atmosphere contribution and opacity matte as an RGBA render pass.

<figure class="doc-screenshot doc-screenshot--compact">
<a href="/screenshots/atmosphere-volume/view-layer-atmosphere-pass.webp" target="_blank" rel="noopener"><img src="/screenshots/atmosphere-volume/view-layer-atmosphere-pass.webp" alt="View Layer Properties Passes Light panel with the Atmosphere pass enabled" loading="lazy"></a>
<figcaption>Enable the Atmosphere pass under View Layer Properties > Passes > Light to isolate camera-visible fog and its opacity matte.</figcaption>
</figure>

## Node Inputs & Parameters

`Density` and `Color` are shader input sockets that accept procedural node graphs (use `Geometry > Position` or explicit texture coordinates). The remaining five controls are uniform node properties.

| Control | Kind | Default | Range | Description |
| --- | --- | --- | --- | --- |
| **Density** | Float Socket | `0.0` | `0.0` – `1000.0` | Scattering density. Supports procedural inputs using `Geometry > Position`. |
| **Color** | Color Socket | `(1.0, 1.0, 1.0)` | RGB | Scattered light tint. Supports procedural inputs with explicit coordinates. |
| **Attenuation** | Float Property | `0.0` | `0.0` – `1000.0` (UI) | Uniform extra absorption per unit distance. |
| **Attenuation Color** | Color Property | `(1.0, 1.0, 1.0)` | `0.0` – `1.0` RGB | Uniform absorption tint. Pure white adds no extra color absorption. |
| **Anisotropy** | Float Factor | `0.0` | `-1.0` – `1.0` | Uniform scattering directionality (`0` = isotropic, positive = forward scattering toward the camera, negative = backward scattering). |
| **Samples per Light** | Int Property | `8` | `1` – `64` | Number of atmosphere samples taken per contributing light and camera sample. Higher values stabilize narrow beams and thin spotlights. |
| **Camera** | Float Factor | `1.0` | `0.0` – `1.0` | Camera-visible atmosphere contribution scale. |

::: tip Procedural Coordinate Tip
When driving **Density** or **Color** with procedural textures (such as Noise or Wave textures), explicitly connect **Geometry > Position** (or another world-space coordinate) to the texture's `Vector` input. Unconnected texture vectors fall back to their stored default value.
:::

## Lightgroups, Passes & Deep EXR

### Dedicated `Atmosphere` Pass

When **View Layer Properties > Passes > Light > Atmosphere** is enabled, Cycles writes the camera-visible atmospheric scattering and opacity matte into the `Atmosphere` RGBA pass, available in the Compositor (`Render Layers`), Image Editor, and Multilayer EXR output.

### Per-Lightgroup Volume Routing

When **Light Pass AOVs** are enabled for your Lightgroups, `Atmosphere Volume` automatically routes each light's volumetric fog contribution into its Lightgroup's existing **`Combined_<lg>`**, **`volume_<lg>`**, and **`volume_direct_<lg>`** passes. No separate atmosphere lightgroup pass is required, so existing Nuke relighting trees and [Auto Light Shuffle](/en/auto-light-shuffle/) work seamlessly.

### Native Deep EXR Support

`Atmosphere Volume` integrates directly with [Deep EXR Output](/en/industrial-cg-platform/features/deep-exr) on **CPU** and **NVIDIA RTX OptiX**:

- Supports **Alpha-only**, **Simple**, and **Physical** Deep EXR modes.
- Preserves continuous atmospheric depth intervals alongside surface geometry, colored transparency, and local object volumes for lossless foreground/background insertion in Nuke `DeepMerge`.

## Known Limitations

- **Emissive meshes excluded** — `Atmosphere Volume` evaluates analytical **Point**, **Spot**, **Area**, and **Sun** lights only; mesh emitters do not cast atmosphere beams.
- **Heavily occluded weak lights** — In dense, heavily occluded multi-light scenes, very weak or mostly blocked lightgroups may still require higher camera or per-light samples to converge cleanly.
- **CPU & OptiX backends** — Verified on **CPU** and **NVIDIA RTX OptiX**.

## See Also

- [Deep EXR Output](/en/industrial-cg-platform/features/deep-exr) — Outputting Deep EXR with Atmosphere Volume and World Volume shaders.
- [Lightgroup Lobe Passes](/en/industrial-cg-platform/features/lightgroup-lobe-passes) — Per-lightgroup `volume_<lg>` and `volume_direct_<lg>` pass setup.
- [Light Motion Blur](/en/industrial-cg-platform/features/light-motion-blur) — Shutter-time sampling for moving lights, including lights moving through Environment Fog.
- [RNA Properties (API)](/en/industrial-cg-platform/api/rna-properties) — `ShaderNodeAtmosphereVolume` and `use_pass_atmosphere` Python reference.
- [Cycles Kernel Extensions (API)](/en/industrial-cg-platform/api/cycles-kernel) — `KernelAtmosphereVolume` and kernel integrator internals.

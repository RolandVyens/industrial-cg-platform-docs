---
title: Light Motion Blur in Blender Cycles
description: "Learn how to render accurate shutter-time light motion blur in Blender Cycles for moving Point, Spot, Area, and Sun lights, including vehicle-mounted lights, Light Tree support, and Constant shutter sampling."
cover: "/features/light-motion-blur.webp"
---
# Light Motion Blur

<Badge type="tip" text="Shipped" />

## What Is It

In stock Blender Cycles, analytical lights remain frozen at a single frame pose during the shutter interval even when **Motion Blur** is enabled. When a light moves rapidly across a scene — or travels mounted to a moving vehicle or camera rig — stock Cycles produces frozen reflections, misaligned shadows, or false streaks against moving surfaces.

**Light Motion Blur** in Industrial CG Platform enables shutter-time sampling for animated **Point**, **Spot**, **Area**, and **Sun** lights, interpolating light transforms, supported light parameters, and shader inputs across the camera shutter interval. It is ported from **[Blender QCycles](https://github.com/qishao176/Blender_QCycles)** (credit: `qishao176`) and adapted to Industrial CG Platform's Cycles architecture with **Light Tree** compatibility and uniform **Constant** shutter time sampling.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/light-motion-blur/moving-light-comparison.webp" target="_blank" rel="noopener"><img src="/screenshots/light-motion-blur/moving-light-comparison.webp" alt="Side-by-side comparison of a speeding car's IES headlight beams on a night road: smeared headlight pattern without Light Motion Blur on the left versus crisp camera-locked headlight pattern with Light Motion Blur on the right" loading="lazy"></a>
<figcaption>High-speed night driving with a tracking camera. Left: Light Motion Blur OFF — frozen world-space headlights smear the IES beam across the road. Right: Light Motion Blur ON — headlights move with the vehicle during the shutter interval, keeping the ground beam crisp while the road blurs naturally.</figcaption>
</figure>

## Why Use It

- **Accurate moving-light streaks and shadows** — Translating, rotating, or animated lights cast smooth motion-blurred specular reflections, diffuse illumination, and shadows across the shutter interval.
- **No false smearing on vehicle & camera rigs** — Lights mounted to moving cars, aircraft, or camera rigs move together with their parent during the shutter interval instead of dragging behind as frozen world-space artifacts.
- **Native Blender UI & controls** — Reuses Blender's existing **Object Properties > Motion Blur** checkbox and **Steps** control with no extra custom switches to learn.
- **Light Tree & Constant Shutter ready** — Works with Cycles' **Light Tree** enabled (using conservative full-shutter bounds) and includes uniform time sampling for **Constant** shutter curves.
- **Full platform integration** — Compatible with [Environment Fog (Atmosphere Volume)](/en/industrial-cg-platform/features/atmosphere-volume), [Deep EXR Output](/en/industrial-cg-platform/features/deep-exr) (Simple & Physical), [EXR Overscan](/en/industrial-cg-platform/features/exr-overscan), [Shadow Color](/en/industrial-cg-platform/features/shadow-color), and Light/Shadow Linking.

## How To Enable

Light Motion Blur uses Blender's native scene and object motion blur controls:

1. Open **Properties > Render Properties > Motion Blur** and enable **Motion Blur** for the scene.
2. Select a **Point**, **Spot**, **Area**, or **Sun** light object in the scene.
3. Open **Properties > Object Properties > Motion Blur** (enabled by default on light objects).
4. Adjust **Steps** if the light follows a curved or rapidly accelerating path.

<figure class="doc-screenshot doc-screenshot--compact">
<a href="/screenshots/light-motion-blur/light-object-motion-blur.webp" target="_blank" rel="noopener"><img src="/screenshots/light-motion-blur/light-object-motion-blur.webp" alt="Blender Object Properties Motion Blur panel for a Light object showing the Motion Blur toggle and Steps control" loading="lazy"></a>
<figcaption>Object Properties > Motion Blur on a Light object. Reuses Blender's native Motion Blur toggle and Steps control (Deformation does not apply to lights).</figcaption>
</figure>

## Controls & Behavior

| Control | Location | Default | Description |
| --- | --- | --- | --- |
| **Motion Blur (Scene)** | Render Properties > Motion Blur | Off | Master switch enabling shutter-time motion blur across the scene. |
| **Use Motion Blur** | Object Properties > Motion Blur | `True` | Enables or disables shutter-time motion blur for this light object. |
| **Steps** | Object Properties > Motion Blur | `1` (range `1`–`7`) | Controls sub-frame sampling accuracy across the shutter interval. Actual time steps equal `2^steps + 1` (from `3` steps at `1` up to `129` steps at `7`). Higher values increase memory usage. |

### Supported Light Types & Animated Properties

| Light Type | Supported Motion & Parameters |
| --- | --- |
| **Point** | World transform (position/rotation), animated **Radius** (preserving native Point radius semantics; Object Scale does not turn Point lights into ellipsoids), and supported shader inputs. |
| **Spot** | World transform (position/rotation/cone orientation), animated **Radius**, native scale effect on the cone, and supported shader inputs. |
| **Area** | World transform, animated **Size / Size Y** and **Scale**, and supported shader inputs. **Area Portals are excluded.** |
| **Sun** | Animated rotation/direction across the shutter interval and supported shader inputs. Pure translation or positive scale changes remain statically classified. |

## Pipeline Compatibility

- **Light Tree** — Fully supported without disabling Light Tree. Dynamic lights use conservative full-shutter bounding boxes, cones, and peak energy in the Light Tree, while static lights follow the standard path.
- **Constant Shutter Curve** — When using a flat/uniform Constant shutter curve, Cycles directly samples uniform shutter time without building a quantized inverse-CDF lookup table, avoiding endpoint truncation artifacts.
- **Environment Fog (`Atmosphere Volume`)** — Moving lights and animated light sizes are evaluated at the active ray shutter time inside Environment Fog, including CPU and OptiX Deep EXR output.
- **Deep EXR & Overscan** — Verified with both Simple and Physical Deep EXR modes, EXR Overscan, Shadow Color, and Light/Shadow Linking on **CPU** and **NVIDIA RTX OptiX**.

## Known Limitations

- **Area Portals excluded** — Area lights with **Portal** enabled do not participate in Light Motion Blur; the Object Motion Blur controls are greyed out for portal lights.
- **No Deformation blur** — Analytical lights do not deform as meshes, so the **Deformation** toggle is hidden for light objects.
- **Emissive meshes** — Mesh emitters continue to use Blender's standard mesh/object motion blur rather than the analytical light motion path.
- **Bone-parented rigs** — Lights parented to armature bones fall back to evaluated world-space motion keys; increase **Steps** (for example `2` or `3`) for fast curved trajectories.
- **Performance cost** — Enabling motion blur on many animated lights adds host sub-frame sampling and per-ray interpolation overhead; keep **Steps** at `1` unless curved motion requires higher subdivision.

## Credit & Attribution

Ported from **[Blender QCycles](https://github.com/qishao176/Blender_QCycles)** by `qishao176`, with Light Tree integration, Constant shutter sampling, Environment Fog compatibility, and Deep EXR integration developed for Industrial CG Platform.

## See Also

- [Environment Fog (Atmosphere Volume)](/en/industrial-cg-platform/features/atmosphere-volume) — Real-time world light fog supporting moving lights.
- [Deep EXR Output](/en/industrial-cg-platform/features/deep-exr) — Native Cycles Deep EXR compatible with moving lights.
- [RNA Properties (API)](/en/industrial-cg-platform/api/rna-properties) — `Object.cycles.use_motion_blur` and `Object.cycles.motion_steps` reference.
- [Cycles Kernel Extensions (API)](/en/industrial-cg-platform/api/cycles-kernel) — Kernel-level light motion flag and Light Tree bounds overview.

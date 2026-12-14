---
title: "Cycles Kernel Extensions"
description: "This page documents the C++ kernel-level additions that Industrial CG Platform makes to Cycles for Deep EXR, Atmosphere Volume, Light Motion Blur, Shadow Color, and Lightgroup Lobe Passes."
---
# Cycles Kernel Extensions

This page documents the C++ kernel-level additions that Industrial CG Platform makes to the Cycles rendering engine.

## Deep EXR Kernel Extensions

### KernelFilm Fields

```cpp
// intern/cycles/kernel/data_template.h (KernelFilm)
int use_deep_output;
int deep_simple_mode;
int deep_optical_only_kernel;
int deep_max_samples;
int deep_width;
int deep_height;
uint64_t deep_samples_ptr;
uint64_t deep_sample_counts_ptr;
```

### Deep Output Pipeline

1. Deep capture activates on demand when scene output or a compositor `File Output` node targets `Deep EXR`.
2. In **Simple Mode** (`deep_simple_mode = 1`, default), depth/opacity intervals are captured during tracing and colored from undenoised Beauty; in **Physical Mode** (`deep_simple_mode = 0`), native radiance is captured at each depth interval.
3. Surface geometry, object volumes, native World Volumes, and `Atmosphere Volume` share the unified deep capture path on **CPU** and **NVIDIA RTX OptiX**.

## Atmosphere Volume Kernel Extensions

### KernelAtmosphereVolume Struct

```cpp
// intern/cycles/kernel/data_template.h
KERNEL_STRUCT_BEGIN(KernelAtmosphereVolume, atmosphere_volume)
KERNEL_STRUCT_MEMBER(atmosphere_volume, float4, color)
KERNEL_STRUCT_MEMBER(atmosphere_volume, float4, attenuation_color)
KERNEL_STRUCT_MEMBER(atmosphere_volume, float, density)
KERNEL_STRUCT_MEMBER(atmosphere_volume, float, attenuation)
KERNEL_STRUCT_MEMBER(atmosphere_volume, float, anisotropy)
KERNEL_STRUCT_MEMBER(atmosphere_volume, float, camera_visibility)
KERNEL_STRUCT_MEMBER(atmosphere_volume, int, enabled)
KERNEL_STRUCT_MEMBER(atmosphere_volume, int, samples_per_light)
KERNEL_STRUCT_MEMBER(atmosphere_volume, int, density_program_shader)
KERNEL_STRUCT_MEMBER(atmosphere_volume, int, color_program_shader)
KERNEL_STRUCT_END(KernelAtmosphereVolume)
```

### Integrator & Film Integration

- `intern/cycles/kernel/integrator/atmosphere_volume*.h` implements camera-ray volumetric light scattering and absorption for Point, Spot, Area, and Sun lights, with conservative light bounds (`atmosphere_bounds_offset`) and procedural `Density`/`Color` shader evaluation.
- `intern/cycles/kernel/film/atmosphere_passes.h` accumulates fog radiance into `Combined`, `PASS_ATMOSPHERE` (`film.pass_atmosphere`), and per-lightgroup `Combined_<lg>`, `volume_<lg>`, and `volume_direct_<lg>` passes.
- `intern/cycles/kernel/integrator/atmosphere_volume_deep.h` integrates atmospheric segments into the Deep EXR buffer (Alpha-only, Simple, and Physical).

## Light Motion Blur Kernel Extensions

### Integrator Flag & Dynamic Light Sampling

```cpp
// intern/cycles/kernel/types.h
KERNEL_INTEGRATOR_LIGHT_MOTION = (1 << 2)
```

- Analytical **Point**, **Spot**, **Area**, and **Sun** lights sample world-space transforms, Radius/Size/Scale, and supported shader inputs at the active `ray.time` across sample, intersect, eval, UV, MNEE, volume, and Atmosphere Volume paths.
- **Light Tree**: Dynamic lights publish conservative full-shutter bounding boxes, cones, and peak energy into the existing single Light Tree without requiring a second tree or disabling Light Tree.
- **Constant Shutter**: Uniform flat shutter curves bypass inverse-CDF lookup table construction and sample shutter time directly (`time = u`).

## Shadow Color Kernel Extensions

```cpp
// intern/cycles/kernel/types.h
KERNEL_INTEGRATOR_SHADOW_COLOR = (1 << 1)
// KernelLight, including the World background light
float shadow_color[3];
```

Shadow color is applied in the shadow evaluation path of the integrator, tinting occluded shadow regions without modifying unoccluded illumination.

## Lightgroup Lobe Passes

### Split Lobe Index System

```cpp
// intern/cycles/kernel/data_template.h
int lightgroup_split_index_count;
// Accessed via kernel_data_fetch(lightgroup_split_index, index)
```

Maps each splittable lightgroup's enabled lobe pass (`diffuse`, `glossy`, `transmission`, `volume` × `combined`/`direct`/`indirect`) to its Cycles film buffer offset.

### Environment & Finite Light Fixes

- World/environment lightgroup lobe passes write via explicit contribution kind rather than pass-offset comparison, avoiding `PASS_UNUSED` aliasing when `Background` and `Emission` passes are disabled (`shade_surface.h`).
- Finite light forward hits (`PRIMITIVE_LAMP`) write into their lobe pass family while emissive meshes remain combined-only (`shade_light.h`).

## Source Files

| File | Purpose |
| --- | --- |
| `intern/cycles/kernel/types.h` | Kernel pass enums (`PASS_ATMOSPHERE`), integrator flags (`KERNEL_INTEGRATOR_SHADOW_COLOR`, `KERNEL_INTEGRATOR_LIGHT_MOTION`) |
| `intern/cycles/kernel/data_template.h` | `KernelAtmosphereVolume`, `KernelFilm` Deep fields, `atmosphere_bounds_offset` |
| `intern/cycles/kernel/integrator/atmosphere_volume*.h` | Atmosphere Volume scattering, light bounds, visibility, and Deep integration |
| `intern/cycles/kernel/film/atmosphere_passes.h` | Atmosphere RGBA pass and per-lightgroup volume pass writes |
| `intern/cycles/kernel/film/write.h` | Film write functions including split lightgroup passes |
| `intern/cycles/kernel/integrator/shade_surface.h` | Surface shading with environment lightgroup fix |
| `intern/cycles/kernel/integrator/shade_light.h` | Light shading with lamp-hit lobe and light motion support |
| `intern/cycles/integrator/path_trace_tile.h` | Tile-level pass readback with split pass identity |

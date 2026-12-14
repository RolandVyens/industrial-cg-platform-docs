---
title: "Pass & AOV System"
description: "This page documents how Industrial CG Platform extends Blender's render pass and AOV system, including Atmosphere pass, Lightgroup Lobe Passes, and Deep EXR output."
---
# Pass & AOV System

This page documents how Industrial CG Platform extends Blender's render pass and AOV system.

## Atmosphere Pass

| Pass Type | Internal Name | Description |
| --- | --- | --- |
| `PASS_ATMOSPHERE` | `Atmosphere` | Dedicated RGBA pass delivering camera-visible `Atmosphere Volume` scattering contribution and opacity matte |

Enable `view_layer.cycles.use_pass_atmosphere` for the separate RGBA pass. Fog also contributes to `Combined_<lg>`. The RGB passes `volume_<lg>` and `volume_direct_<lg>` require the corresponding Volume toggles under Light Pass AOVs.

## Lightgroup Lobe Pass Registration

When `view_layer.cycles.use_lightgroup_light_pass_aovs` is enabled on a ViewLayer, the system registers additional per-lightgroup passes at render setup time.

### Registration Flow

```
Scene sync → Film setup → For each splittable lightgroup:
  → Register Combined_<lg>
  → Register diffuse_<lg> / diffuse_direct_<lg> / diffuse_indirect_<lg> (if enabled)
  → Register glossy_<lg> / glossy_direct_<lg> / glossy_indirect_<lg> (if enabled)
  → Register transmission_<lg> / transmission_direct_<lg> / transmission_indirect_<lg> (if enabled)
  → Register volume_<lg> / volume_direct_<lg> / volume_indirect_<lg> (if enabled)
```

### Pass Naming Convention

```
<lobe>_<LightgroupName>                     # Combined lobe pass
<lobe>_<direct|indirect>_<LightgroupName>   # Split direct / indirect pass
```

Where:
- **lobe** (lowercase): `diffuse`, `glossy`, `transmission`, `volume`
- **direction** (lowercase): `direct`, `indirect`
- **LightgroupName**: The user-defined lightgroup name

The standard `Combined_<lg>` pass remains present for each lightgroup.

### Film Offset Mapping

Each registered pass receives a unique offset in the Cycles film buffer. The lightgroup split index array maps each lightgroup's enabled split pass to its film offset, accessed in the kernel via `kernel_data_fetch(lightgroup_split_index, index)`.

## Pass Readback

### Identity Preservation

Per-lightgroup split passes are read back through their actual `PassType` identity rather than the first matching generic pass type, preventing direct-only passes from appearing empty or aliasing across lobe combinations (`intern/cycles/integrator/path_trace_tile.h`).

### Compositor Integration

Atmosphere and Lightgroup lobe passes are exposed as standard Blender render passes and appear in:
- The Blender compositor as `Render Layers` node outputs.
- The Image Editor's pass selector.
- Multi-Layer EXR as named layers. Set `scene.render.image_settings.media_type = "MULTI_LAYER_IMAGE"`. When reading multipart EXR, inspect all parts.

## Deep EXR Output Pipeline

For each ViewLayer, connect exactly one `Render Layers` output directly to an unmuted `File Output` node set to `Deep EXR`. Use `Image` for RGBA + Z + ZBack or `Alpha` for A + Z + ZBack. Use separate nodes and paths for both. Keep denoising and grading on a separate flat branch.

1. Cycles allocates per-tile deep sample storage controlled by `KernelFilm.use_deep_output` and `deep_simple_mode` (Simple vs. Physical) or Alpha-only mode.
2. During path tracing, surface, object volume, World Volume, and `Atmosphere Volume` depth intervals are recorded into the tile deep buffer.
3. Independent `deep_merge_tolerance` and `deep_alpha_merge_tolerance` thresholds compress samples before writing through OpenEXR's deep scanline API (`RLE`, `ZIPS`, or `None`).

### Deep Tile Budget

`scene.cycles.deep_tile_budget_mb` (default `1024` MiB, `0` removes the quota) bounds the Deep working memory per rendering device by reducing the effective tile size when necessary; it does not directly reduce depth precision or merge samples.

## Source Files

| File | Purpose |
| --- | --- |
| `intern/cycles/scene/film.cpp` | Pass registration and film setup |
| `intern/cycles/kernel/film/atmosphere_passes.h` | Atmosphere RGBA pass and per-lightgroup volume pass writes |
| `intern/cycles/integrator/path_trace_tile.h` | Pass readback with identity preservation |
| `intern/cycles/blender/addon/engine.py` | Lightgroup split pass descriptors (`_LIGHTGROUP_SPLIT_PASS_DESCRIPTORS`) |
| `intern/cycles/blender/addon/properties.py` | Cycles pass and Deep property definitions |
| `source/blender/render/intern/pipeline.cc` | Blender render pipeline pass integration |
| `intern/cycles/kernel/types.h` | Kernel pass type enumerations (`PASS_ATMOSPHERE`) |

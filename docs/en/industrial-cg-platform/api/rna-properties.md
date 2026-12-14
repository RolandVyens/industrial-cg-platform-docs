---
title: "RNA Properties"
description: "This page documents the RNA properties that Industrial CG Platform adds or exposes in Blender's data model, including Atmosphere Volume, Light Motion Blur, Deep EXR, Overscan, Shadow Color, and Lightgroup Lobe Passes."
---
# RNA Properties

This page documents the RNA properties that Industrial CG Platform adds or exposes in Blender's data model.

## ViewLayer Cycles Properties (`CyclesRenderLayerSettings`)

### `use_pass_atmosphere`

| Property | Value |
| --- | --- |
| **Type** | `BoolProperty` |
| **Default** | `False` |
| **Description** | Deliver the camera-visible atmosphere contribution and opacity matte (`Atmosphere` RGBA pass) |
| **UI Location** | Properties > View Layer > Passes > Light > Atmosphere |

```python
view_layer = bpy.context.view_layer
view_layer.cycles.use_pass_atmosphere = True
```

### `use_lightgroup_light_pass_aovs`

| Property | Value |
| --- | --- |
| **Type** | `BoolProperty` |
| **Default** | `False` |
| **Description** | Enable per-lightgroup lobe pass output |
| **UI Location** | Properties > View Layer > Passes > Light Groups > Light Pass AOVs |

```python
view_layer.cycles.use_lightgroup_light_pass_aovs = True
```

### Per-Lobe AOV Booleans

Each lobe (`diffuse`, `glossy`, `transmission`, `volume`) exposes `all`, `combined`, `direct`, and `indirect` booleans on `view_layer.cycles`:

```python
crl = bpy.context.view_layer.cycles
crl.use_lightgroup_light_pass_aov_diffuse_all = False
crl.use_lightgroup_light_pass_aov_diffuse_combined = True
crl.use_lightgroup_light_pass_aov_diffuse_direct = True
crl.use_lightgroup_light_pass_aov_diffuse_indirect = True
crl.use_lightgroup_light_pass_aov_glossy_direct = True
crl.use_lightgroup_light_pass_aov_glossy_indirect = True
crl.use_lightgroup_light_pass_aov_transmission_direct = True
crl.use_lightgroup_light_pass_aov_transmission_indirect = True
crl.use_lightgroup_light_pass_aov_volume_combined = True
crl.use_lightgroup_light_pass_aov_volume_direct = True
crl.use_lightgroup_light_pass_aov_volume_indirect = True
```

## Atmosphere Volume Shader Node (`ShaderNodeAtmosphereVolume`)

Added to the World shader node tree (`Add > Shader > Atmosphere Volume`), outputting an `Atmosphere` shader socket connected to `World Output > Volume`.

- **Procedural Input Sockets**: `Density` (`Float`, default `0.0`, range `0.0`–`1000.0`) and `Color` (`Color`, default `(1.0, 1.0, 1.0, 1.0)`).
- **Uniform Node Properties** (stored in `NodeShaderAtmosphereVolume`):

| Property | Type | Default | Range | Description |
| --- | --- | --- | --- | --- |
| `attenuation` | `FloatProperty` | `0.0` | `0.0` – `FLT_MAX` (UI `0.0`–`1000.0`) | Uniform extra absorption per unit distance |
| `attenuation_color` | `FloatVectorProperty` (`COLOR`) | `(1.0, 1.0, 1.0)` | `0.0` – `1.0` | Uniform absorption tint (white adds no color absorption) |
| `anisotropy` | `FloatProperty` (`FACTOR`) | `0.0` | `-1.0` – `1.0` | Uniform scattering directionality |
| `samples_per_light` | `IntProperty` | `8` | `1` – `64` | Atmosphere samples per contributing light and camera sample |
| `camera_visibility` | `FloatProperty` (`FACTOR`) | `1.0` | `0.0` – `1.0` | Camera-visible atmosphere contribution |

```python
import bpy
world = bpy.context.scene.world
nt = world.node_tree
atmo = nt.nodes.new("ShaderNodeAtmosphereVolume")
atmo.inputs["Density"].default_value = 0.05
atmo.inputs["Color"].default_value = (0.75, 0.85, 1.0, 1.0)
atmo.attenuation = 0.01
atmo.anisotropy = 0.35
atmo.samples_per_light = 8
atmo.camera_visibility = 1.0
output = next(n for n in nt.nodes if n.type == "OUTPUT_WORLD" and n.is_active_output)
if not output.inputs["Volume"].is_linked:
    nt.links.new(atmo.outputs["Atmosphere"], output.inputs["Volume"])
```

## Light Properties & Motion Blur

### `Light.shadow_color`

| Property | Value |
| --- | --- |
| **Type** | `FloatVectorProperty` (RGB) |
| **Default** | `(0.0, 0.0, 0.0)` — no shadow tint |
| **Subtype** | `COLOR` |
| **Min/Max** | `0.0` / `1.0` per channel |
| **Description** | Color tint applied to the shadow region of this light (disabled on Area Portals) |
| **UI Location** | Properties > Object Data > Light |

```python
light = bpy.data.lights['Key']
light.shadow_color = (0.1, 0.05, 0.2)  # Subtle purple shadow tint
```

### Light Object Motion Blur (`CyclesObjectSettings`)

Industrial CG Platform exposes Blender's existing `Object.cycles` motion blur controls on `LIGHT` objects (disabled for Area Portals; `use_deform_motion` is hidden for lights):

| Property | Type | Default | Range | Description |
| --- | --- | --- | --- | --- |
| `Object.cycles.use_motion_blur` | `BoolProperty` | `True` | — | Enable shutter-time motion blur for this light |
| `Object.cycles.motion_steps` | `IntProperty` | `1` | `1` – `7` | Sub-frame accuracy (`2^steps + 1`, up to `129` steps) |

```python
light_obj = bpy.data.objects['Key']
light_obj.cycles.use_motion_blur = True
light_obj.cycles.motion_steps = 3  # 9 motion steps
```

## World Properties

### `World.cycles.shadow_color`

| Property | Value |
| --- | --- |
| **Type** | `FloatVectorProperty` (RGB) |
| **Default** | `(0.0, 0.0, 0.0)` — no shadow tint |
| **Subtype** | `COLOR` |
| **Min/Max** | `0.0` / `1.0` per channel |
| **Description** | Color tint applied to the shadow region of the world lighting (requires `World.cycles.use_shadows`) |
| **UI Location** | Properties > World > Settings > Surface |

```python
world = bpy.data.worlds['World']
world.cycles.shadow_color = (0.05, 0.08, 0.15)  # Cool blue world shadows
```

## Blender Core Extensions

### `PROP_SEARCH_KEEP_ORDER`

| Property | Value |
| --- | --- |
| **Type** | RNA flag on `PropertyRNA` |
| **Location** | `source/blender/makesrna/RNA_types.hh` |
| **Purpose** | Skip alphabetical re-sorting in `template_search` for RNA collections |

This flag is applied to `Scene.view_layers` so that the native ViewLayer selector respects the real RNA order (as set by the ViewLayer Manager's reorder controls) instead of alphabetically sorting entries.

```cpp
// source/blender/makesrna/intern/rna_scene.cc
RNA_def_property_flag(prop, PROP_SEARCH_KEEP_ORDER);
```

## Cycles Overscan Properties (`Scene.cycles`)

### `CyclesRenderSettings.overscan_mode`

| Property | Value |
| --- | --- |
| **Type** | `Enum` (`'PERCENTAGE'`, `'PIXELS'`) |
| **Default** | `'PERCENTAGE'` |
| **Description** | Sizing mode for the overscan region |
| **UI Location** | Properties > Output > Overscan > Mode |

### `CyclesRenderSettings.overscan_size`

| Property | Value |
| --- | --- |
| **Type** | `FloatProperty` |
| **Default** | `0.0` (range: `0.0` to `100.0`) |
| **Description** | Uniform overscan percentage on all sides, computed from `max(width, height)` |
| **UI Location** | Properties > Output > Overscan > Amount |

### Margin Properties (Pixels Mode)

When `overscan_mode` is `'PIXELS'`:
- `CyclesRenderSettings.overscan_left` (Int, default `0`)
- `CyclesRenderSettings.overscan_right` (Int, default `0`)
- `CyclesRenderSettings.overscan_bottom` (Int, default `0`)
- `CyclesRenderSettings.overscan_top` (Int, default `0`)

```python
scene = bpy.context.scene
scene.cycles.overscan_mode = 'PERCENTAGE'
scene.cycles.overscan_size = 10.0
```

## Deep EXR Properties

For each ViewLayer, connect exactly one `Render Layers` output directly to an unmuted `File Output` node set to `Deep EXR`. Use `Image` for RGBA + Z + ZBack or `Alpha` for A + Z + ZBack. Use separate nodes and paths for both. Keep denoising and grading on a separate flat branch.

`ViewLayer.use_deep` defaults to `False`. It marks a layer for Industrial AOV Connector to create nodes. Capture depends on the actual Deep EXR output.

### `ImageFormatSettings.deep_merge_tolerance` & `deep_alpha_merge_tolerance`

| Property | Type | Default | Range | Description |
| --- | --- | --- | --- | --- |
| `deep_merge_tolerance` | `FloatProperty` | `0.01` | `0.0` – `1.0` | Merge compatible surface or volume samples within this depth distance independently of alpha difference (`0` disables depth-based compression) |
| `deep_alpha_merge_tolerance` | `FloatProperty` | `0.01` | `0.0` – `1.0` | Merge compatible surface or volume samples within this local alpha difference and projected depth neighborhood independently of depth tolerance (`0` disables alpha-based compression) |

### `CyclesRenderSettings.deep_simple_mode`

| Property | Value |
| --- | --- |
| **Type** | `BoolProperty` |
| **Default** | `True` |
| **Description** | Reconstruct Deep surface and volume colors from undenoised Beauty instead of capturing native depth colors |
| **UI Location** | Properties > Render > Performance > Deep > Simple Mode |

```python
import bpy
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.render.save_output = True
scene.render.image_settings.media_type = "IMAGE"
scene.render.image_settings.file_format = "DEEP_EXR"
scene.cycles.deep_simple_mode = True   # Simple mode (default)
# scene.cycles.deep_simple_mode = False  # Physical
```

### `CyclesRenderSettings.deep_tile_budget_mb`

| Property | Value |
| --- | --- |
| **Type** | `IntProperty` |
| **Default** | `1024` (range: `0` to `65536`) |
| **Description** | Working memory budget (in MiB) for Deep processing on the rendering device (`0` removes the quota limit; host/device memory limits still apply) |
| **UI Location** | Properties > Render > Performance > Memory > Deep Tile Budget |

## Source Files

| File | Purpose |
| --- | --- |
| `source/blender/makesrna/intern/rna_nodetree.cc` | `ShaderNodeAtmosphereVolume` RNA properties |
| `source/blender/nodes/shader/nodes/node_shader_atmosphere_volume.cc` | `Atmosphere Volume` node declaration and layout |
| `source/blender/makesrna/intern/rna_scene.cc` | `deep_merge_tolerance`, `deep_alpha_merge_tolerance`, `PROP_SEARCH_KEEP_ORDER` |
| `source/blender/makesrna/intern/rna_light.cc` | `Light.shadow_color` RNA definition |
| `intern/cycles/blender/addon/properties.py` | Cycles overscan, Deep, `use_pass_atmosphere`, Light Pass AOVs, and `motion_steps` |
| `intern/cycles/blender/addon/ui.py` | Cycles UI panels for Atmosphere, Light Motion Blur, Deep, Shadow Color, and Light Pass AOVs |
| `scripts/startup/bl_ui/properties_output.py` | UI layout for the Overscan output panel |

---
title: "ViewLayer Manager"
description: "ViewLayer Manager is a standalone Qt/BQt window in Industrial CG Platform for managing ViewLayers, render passes, Shader AOVs, lightgroups, and batch presets."
cover: "/features/viewlayer.webp"
---
# ViewLayer Manager

<Badge type="tip" text="Shipped" />

## What Is It

The ViewLayer Manager is a dedicated Qt-based tool window that provides a comprehensive interface for managing ViewLayers, render passes, Shader AOVs, lightgroups, and Cycles light-pass AOV controls — all from a single, organized panel outside of Blender's native properties editor.

It is built on [BQt](https://github.com/techartorg/bqt) and ships as a bundled Blender System Extension.

## Why Use It

- **Centralized management** — All ViewLayer-related settings in one window instead of scattered across multiple property panels.
- **Preset system** — Save and apply pass configurations as presets across multiple ViewLayers at once.
- **Batch operations** — Select multiple ViewLayers in the left list and apply presets to all of them simultaneously.
- **Organized pass display** — Passes are grouped into logical categories: Data, Light, Shader, and Effects/Utility.
- **Multi-language UI** — The manager interface supports Simplified Chinese, Traditional Chinese, and French translations.

## How To Launch

1. Look at the top-right header bar in Blender, next to the native `ViewLayer` selector.
2. Click the **ViewLayer Manager** button.
3. The manager opens as a standalone Qt window.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/viewlayer-manager/manager-window.webp" target="_blank" rel="noopener"><img src="/screenshots/viewlayer-manager/manager-window.webp" alt="Industrial CG Platform ViewLayer Manager window with Beauty, Characters, and Environment view layers" loading="lazy"></a>
<figcaption>The standalone manager keeps the ViewLayer list on the left and the selected layer’s settings, passes, and preset toolbar on the right.</figcaption>
</figure>

::: info
The manager loads Qt automatically. The Windows GUI may preload it at startup.
:::

## Manager Window Layout

### Left Panel — ViewLayer List

- Lists all ViewLayers in the current scene.
- Inline **Use For Rendering** toggle per ViewLayer.
- **Up** / **Down** buttons for reordering ViewLayers.
- Multi-select support for preset application.
- Create, rename, and delete ViewLayers directly.

### Right Panel — Detail Pane

Edits the currently selected ViewLayer with sections for:

#### Basic

**Name**, **Use For Rendering** and **Samples** apply to the selected ViewLayer. **Deep** marks that layer for node creation by Industrial AOV Connector. To render Deep data, configure a [Deep EXR output](/en/industrial-cg-platform/features/deep-exr).

#### Passes

Organized in Blender-native subgroups (for Cycles):

| Group | Contents |
| --- | --- |
| **Data** | Combined, Z, Mist, Position, Normal, Vector, UV, Grease Pencil, Object Index, Material Index |
| **Light** | Diffuse (Direct/Indirect), Glossy (Direct/Indirect), Transmission (Direct/Indirect), Emission, Environment, Ambient Occlusion |
| **Shader** | Diffuse Color, Glossy Color, Transmission Color |
| **Effects / Utility** | Volume Direct, Volume Indirect, Shadow Catcher |
| **Additional (Cycles)** | Extra passes detected in the build, including `Atmosphere` in the candidate |

#### Cryptomatte

Dedicated section for Cryptomatte pass settings (available for both Eevee and Cycles).

#### Shader AOV

Single-column list for managing custom Shader AOV entries.

#### Light Groups

Manage lightgroups assigned to the current ViewLayer.

#### Cycles Light Pass AOVs

Enable and configure per-lightgroup lobe pass output (`All`, `Combined`, `Direct`, `Indirect`):
- Diffuse (`All` / `Combined` / `Direct` / `Indirect`)
- Glossy (`All` / `Combined` / `Direct` / `Indirect`)
- Transmission (`All` / `Combined` / `Direct` / `Indirect`)
- Volume (`All` / `Combined` / `Direct` / `Indirect`)

### Preset Toolbar

- **Save New** — Save the current ViewLayer's pass settings as a new named preset.
- **Update** — Update an existing preset with the current settings.
- **Apply** — Apply a preset to all currently selected ViewLayers in the left list.
- **Delete** — Remove a preset.

Presets are stored as JSON files in the user's local Blender extension resources directory.

## Engine-Aware Visibility

The manager automatically shows/hides sections based on the current render engine:

| Section | CYCLES | EEVEE |
| --- | --- | --- |
| Eevee Passes | ❌ | ✅ |
| Cycles Passes | ✅ | ❌ |
| Light Groups | ✅ | ❌ |
| Cycles Light Pass AOVs | ✅ | ❌ |
| Shader AOV | ✅ | ✅ |

## Live Write-Back

Property changes in the manager are written back to Blender immediately — there is no separate "Apply" or "Refresh" step for normal property editing. The manager re-syncs when it is shown and when it regains focus.

## Known Behavior

- The manager runs as a standalone top-level Qt window (not embedded in Blender's UI).
- The BQt runtime may log `failed to get blender hwnd, creating new window` — this is expected behavior in the safe-mode path and is not a launch failure.
- Stable builds target Windows x64; a public Linux Beta pre-release (Rocky Linux 8.10 / EL8 baseline) is available for testing and feedback.

## See Also

- [Python Operators (API)](/en/industrial-cg-platform/api/python-operators) — `wm.blender_vfx_viewlayer_manager_show` operator reference.
- [Lightgroup Lobe Passes](/en/industrial-cg-platform/features/lightgroup-lobe-passes) — The lobe passes controlled by the manager's Cycles Light Pass AOVs section.
- [Blender Manual: View Layers](https://docs.blender.org/manual/en/latest/render/layers/view_layer.html) — Standard Blender ViewLayer documentation.

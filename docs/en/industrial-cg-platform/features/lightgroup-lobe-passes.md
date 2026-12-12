---
title: Per-Lightgroup Direct and Indirect Lobe Passes in Cycles
description: "Learn how to separate diffuse, glossy, transmission, and volume lobes for individual lightgroups in Blender Cycles for fine-grained Nuke relighting."
cover: "/features/lightgroups.webp"
---
# Lightgroup Lobe Passes

<Badge type="tip" text="Shipped" />

## What Is It

Lightgroup Lobe Passes extend Blender Cycles' light pass system by breaking down each **lightgroup** into its individual lighting components (lobes). Instead of getting only a combined lightgroup pass, you can now output separate **diffuse**, **glossy**, **transmission**, and **volume** passes for each lightgroup, with further **direct** and **indirect** separation.

This gives lighting artists and compositors the same level of control per lightgroup that Blender already provides at the global level — but isolated to each lighting setup.

## Why Use It

- **Fine-grained relighting** — Adjust individual light contributions by their component type in comp, not just by overall intensity.
- **Per-lightgroup breakdown** — See exactly how each lightgroup contributes to diffuse, glossy, transmission, and volume independently.
- **Aggregate balance** — The sum of all per-lightgroup lobe passes reconstructs back to the combined beauty pass, enabling reliable round-trip compositing.
- **Production-proven** — Validated on real production scenes with area, point, spot, and sun light types.

## How To Enable

1. Open **Properties > View Layer Properties > Passes > Light Groups**.
2. Create your lightgroups as normal.
3. Expand **Light Pass AOVs** and enable its header checkbox to activate per-lightgroup lobe pass output.
4. Select which lobe components you want (`All`, `Combined`, `Direct`, or `Indirect`) for each lobe:
   - **Diffuse** (`All` / `Combined` / `Direct` / `Indirect`)
   - **Glossy** (`All` / `Combined` / `Direct` / `Indirect`)
   - **Transmission** (`All` / `Combined` / `Direct` / `Indirect`)
   - **Volume** (`All` / `Combined` / `Direct` / `Indirect`)

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/lightgroup-lobe-passes/view-layer-light-pass-aovs.webp" target="_blank" rel="noopener"><img src="/screenshots/lightgroup-lobe-passes/view-layer-light-pass-aovs.webp" alt="Industrial CG Platform View Layer Properties showing a Lightgroup and the expanded Light Pass AOVs controls" loading="lazy"></a>
<figcaption>The native View Layer Properties UI: add at least one Light Group before configuring Combined, Direct, and Indirect Light Pass AOVs for each supported lobe.</figcaption>
</figure>

## Output Naming Convention

Each lightgroup lobe pass uses lowercase prefixes following these patterns:

```
<lobe>_<LightgroupName>                     # Combined lobe pass
<lobe>_<direct|indirect>_<LightgroupName>   # Split direct / indirect pass
```

For example, with a lightgroup named `key`:

| Pass Name | Content |
| --- | --- |
| `Combined_key` | Standard combined lightgroup pass |
| `diffuse_key` | Combined diffuse from `key` lights |
| `diffuse_direct_key` | Direct diffuse from `key` lights |
| `diffuse_indirect_key` | Indirect diffuse from `key` lights |
| `glossy_key` | Combined glossy from `key` lights |
| `glossy_direct_key` | Direct glossy from `key` lights |
| `glossy_indirect_key` | Indirect glossy from `key` lights |
| `transmission_key` | Combined transmission from `key` lights |
| `transmission_direct_key` | Direct transmission from `key` lights |
| `transmission_indirect_key` | Indirect transmission from `key` lights |
| `volume_key` | Combined volume (including Atmosphere Volume fog) from `key` lights |
| `volume_direct_key` | Direct volume (including Atmosphere Volume fog) from `key` lights |
| `volume_indirect_key` | Indirect volume from `key` lights |

## Aggregate Balance

The lobe passes are designed so that:

```
Combined_<lg> ≈ Σ (Lobe_Direct_<lg> + Lobe_Indirect_<lg>)
```

for each lightgroup. This means:

- **Emissive mesh lightgroups** are combined-only by design (no lobe split).
- **Finite lights** (area, point, spot, sun) fully reconstruct through their lobe passes.
- **World/environment lightgroups** correctly write lobe passes even when `Background pass` and `Emission pass` are disabled in the view layer.
- **Environment Fog (`Atmosphere Volume`)** automatically routes each light's atmospheric fog contribution into its lightgroup's `Combined_<lg>`, `volume_<lg>`, and `volume_direct_<lg>` passes.

## Compositor & Nuke Workflow

### In Blender Compositor

1. Connect a **Render Layers** node.
2. Each lightgroup lobe pass appears as a separate output socket.
3. Use standard compositor nodes to adjust individual lobe contributions.

### In Nuke

1. Import the multilayer EXR using a `Read` node.
2. Each lightgroup lobe pass appears as a separate layer/channel in the EXR.
3. Use `Shuffle` nodes to isolate and grade individual lobe contributions.
4. Sum them back together for the final relit beauty.

::: tip Recommended Tool: Auto Light Shuffle
Manually wiring `Shuffle` and `Merge` trees for dozens of `<lobe>_<direct|indirect>_<lightgroup>` passes can be tedious. We recommend **[Auto Light Shuffle](/en/auto-light-shuffle/)** ([GitHub](https://github.com/RolandVyens/auto-light-shuffle)) — an open-source Nuke Python script that automatically detects Blender lightgroup AOVs from a selected `Read` node (prioritizing direct/indirect lobe passes, with lobe-only and `Combined_<light>` fallbacks), builds a clean balanced `Merge` tree with labelled `Backdrop` nodes, preserves alpha, and reconstructs the Beauty pass in one click.
:::

::: tip
A useful compositing check: the sum of all lightgroup lobe passes (plus emissive `Combined_<lg>` passes) should closely match the overall `rgba` beauty pass.
:::

## Known Limitations

- **Emissive meshes** — Emissive mesh lightgroups remain combined-only and do not split into direct/indirect lobes. This is by design.
- **Full arbitrary LPE** — Full Light Path Expression syntax is future work. The current system provides the most commonly needed lobe breakdown.

## See Also

- [Auto Light Shuffle](/en/auto-light-shuffle/) — Automatic Nuke shuffling and layered merging for Blender lightgroup & lobe AOVs.
- [Pass & AOV System (API)](/en/industrial-cg-platform/api/pass-system) — Internal pass registration and readback architecture.
- [Cycles Kernel Extensions (API)](/en/industrial-cg-platform/api/cycles-kernel) — Kernel-level lightgroup split index data.
- [Blender Manual: Light Groups](https://docs.blender.org/manual/en/latest/render/layers/passes.html) — Standard Blender light group documentation.

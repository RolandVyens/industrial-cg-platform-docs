---
title: How to Render EXR Overscan in Blender Without Changing Camera Framing
description: "Learn how to render true EXR overscan in Blender Cycles for lens distortion and redistortion workflows, preserving the displayWindow metadata."
cover: "/features/overscan.webp"
---
# EXR Overscan

<Badge type="tip" text="Shipped" />

## What Is It

EXR Overscan is a rendering feature in Industrial CG Platform that allows Blender Cycles to calculate extra pixel margins outside of the standard delivery frame size. 

When exporting to OpenEXR, the engine preserves the standard delivery resolution inside the EXR `displayWindow` metadata, while writing the larger overscanned canvas bounds into the `dataWindow` metadata. This ensures that the outer margins are written into the file without crop-scaling or stretching the delivery aspect ratio.

## Why Use It

- **Downstream VFX Padding** — Matches standard VFX pipeline demands by providing extra border padding for lens undistortion, camera shake simulation, and 2D/3D matchmoving in compositing packages.
- **Edge Stretch Prevention** — Prevents black borders or pixel stretching when matchmove cameras translate, rotate, or reproject plates.

## How To Enable

Overscan settings are located in the **Output Properties** tab, under the **Overscan** panel (directly below the **Format** panel).

1. Set your **Render Engine** to `Cycles`.
2. Disable **Render Region** under the Format panel (Overscan is gated off when Render Region is active).
3. For a single image, select **Media Type > Image** and choose `OpenEXR` or `Deep EXR` as the format. For a layered file, select **Media Type > Multi-Layer EXR**.
4. Configure your overscan margins in the **Overscan** panel.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/exr-overscan/output-properties-overscan.webp" target="_blank" rel="noopener"><img src="/screenshots/exr-overscan/output-properties-overscan.webp" alt="Industrial CG Platform Output Properties with the Overscan panel set to Percentage and 10 percent" loading="lazy"></a>
<figcaption>The Overscan panel sits directly below Format. This example uses Percentage mode at 10%; Render Region is disabled so the controls remain available.</figcaption>
</figure>

::: info Gating Conditions
The Overscan panel will be greyed out if:
- A non-Cycles engine (Eevee or Workbench) is selected.
- **Render Region** is enabled.
:::

## Parameters

| Parameter | Sizing Mode | Default | Description |
| --- | --- | --- | --- |
| **Mode** | Enum | `PERCENTAGE` | Sizing calculation method: `PERCENTAGE` or `PIXELS`. |
| **Amount** | Percentage | `0.0` | Uniform overscan percentage on all four sides, computed from the longest frame edge `max(width, height)` (RNA: `overscan_size`). |
| **Left / Right / Bottom / Top** | Pixels | `0` | Individual margin paddings in pixels (available only in `PIXELS` mode). |

## EXR Window Semantics

To ensure downstream software parses overscanned EXR files correctly, Industrial CG Platform adheres to the official OpenEXR window standards:

- **Display Window (`displayWindow`)**: Defines the delivery frame format (e.g. `1920x1080` with origin `(0, 0)`). This determines the project resolution inside compositing tools.
- **Data Window (`dataWindow`)**: Defines the actual bounding box of pixels stored in the file. Because Percentage mode derives uniform padding from the longest frame edge (`ceil(percentage / 100 × max(width, height))`), a 10% overscan on a `1920x1080` frame adds `192 px` on all four sides, expanding the data window to `2304x1464` with an offset origin of `(-192, -192)`.

```
                  Data Window (Overscanned bounds: 2304 x 1464)
    ┌──────────────────────────────────────────────────────────────────┐
    │                                                                  │
    │  (-192, -192)                                                    │
    │         Display Window (Delivery resolution: 1920 x 1080)        │
    │         ┌──────────────────────────────────────────────┐         │
    │         │                                              │         │
    │         │ (0, 0)                                       │         │
    │         │                                              │         │
    │         │                                              │         │
    │         │                                              │         │
    │         │                                  (1919, 1079)│         │
    │         └──────────────────────────────────────────────┘         │
    │                                                                  │
    │                                                      (2111, 1271)│
    └──────────────────────────────────────────────────────────────────┘
```

When imported into compositors, the file will automatically align to the project's standard delivery format, while the overscan pixels outside the viewport boundaries are preserved inside the bounding box (BBox) and remain accessible for transformations.

## Known Limitations

- **No Viewport Render Preview** — There is no true live overscanned rendered image viewport preview outside the camera frame. The viewport behavior is limited to displaying an outward safety-frame guide overlay.
- **Render Region Mutex** — Overscan output and viewport guides are disabled when Render Region is active.
- **Cycles Only** — Non-Cycles renderers do not support overscan.
- **One Scene** — Multiple ViewLayers in one Scene are supported. If the compositor schedules a second Scene and either Scene uses Overscan, rendering stops before the first sample.

## See Also

- [RNA Properties (API Reference)](/en/industrial-cg-platform/api/rna-properties) — The Python API properties for configuring overscan programmatically.
- [Installation Guide](/en/industrial-cg-platform/guide/installation) — Details on OptiX shader cache isolation.

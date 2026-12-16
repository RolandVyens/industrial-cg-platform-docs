# 06-MEDIA ASSETS & PROMOTIONAL PRODUCTION

MANDATORY rules when collecting, generating, organizing, or promoting visual assets (renders, comparisons, UI screenshots, contact sheets, GIFs, videos) for the Industrial CG Platform website and social channels (`@cgweave`).

## 1. Directory Boundaries & Git Policy

- **Staging & Production Vault (`media-library/`, gitignored via `.gitignore`)**:
  - `media-library/01-*` .. `08-*` — Curated raw reference renders, comparisons, and UI captures harvested from `E:\blender_modify` (cataloged in `media-library/INDEX.md`, `manifest.json`, and browsable via `media-library/GALLERY.html`).
  - `media-library/PRODUCTION-BOARD.md` — Date-agnostic 4-track master checklist for all promotional assets.
  - `media-library/HANDOFF-3D-AGENT.md` — Standalone production brief for the 3D rendering & compositing agent (Track 3).
  - `media-library/CREATIVE-REVIEW-AND-CASES-DISCUSSION.md` — Locked aesthetic case notes, concept-reference prompts, and flagship shot template (`After the Last Tram`).
  - `media-library/deliverables/<ID>-<short-slug>/` — Finished multi-crop outputs (`.png`, `.webp`, `.mp4`, `.gif`) together with source files (`.blend`, `.nk`, scripts/templates, `metrics.json`).
- **Published Site Assets (`docs/public/`, Git-tracked)**:
  - NEVER drop unreferenced drafts, full-screen captures, `Concept Reference` stills, or raw PNG masters into `docs/public/`.
  - Only promote final, verified `.webp` assets that are actively referenced by documentation or blog pages into `docs/public/screenshots/<feature>/` or `docs/public/blog/` (see `02-site-map.md` §E and `04-ui-styling.md` §6–7).

## 2. Non-Negotiable Factual & Brand Redlines

Every image, contact sheet, caption, and video MUST pass all checks below before delivery:

1. **Compute Backends**: State **NVIDIA RTX OptiX + CPU** only. NEVER mention unsupported GPU backends.
2. **Linux Status**: Linux is **Beta 2 pre-release** (5.2.4 LTS baseline, Rocky Linux 8.10 / EL8, glibc 2.28+). Every Linux visual MUST display a `Beta 2` label and must not imply stable release or validated native Linux GPU/OptiX/Wayland support.
3. **Companion Tools**: `Industrial AOV Connector`, `Auto Light Shuffle`, and `AIO-OCIO` are **separate companion tools** that also work with stock Blender. Always label them as separate companion tools (`AIO-OCIO` is manual install, not bundled).
4. **Excluded Items (Do NOT Produce)**:
   - `Industrial Light AOV Splitter` (deprecated from promotion).
   - `Fake Deep` option in AOV Connector (hidden / excluded).
5. **Shipped `5.3.1` / `5.2.5 LTS` Features (`Atmosphere Volume`, `Light Motion Blur`, `MCP Server`)**:
   - `Atmosphere Volume`, `Light Motion Blur`, and `MCP Server` (top-bar menu + built-in Qt configuration window) are **Shipped** in `5.3.1` / `5.2.5 LTS` and participate directly in main creative without `In Progress` labels or legacy "Light Tree off" caveats.
   - `Light Motion Blur` visuals MUST include `Credit: qishao176 / QCycles`.
   - `Atmosphere Volume` pass recombination MUST NOT double-count identical direct fog between `volume_<lg>` and `volume_direct_<lg>`, nor re-add the full `Atmosphere` pass onto fog-inclusive Beauty.
6. **Deep EXR Claim Precision**:
   - Emphasize **per-sample depth** (overlapping transparency, volumetrics, hair/fibers, motion blur edges).
   - NEVER claim "no need to re-render holdouts" (flat EXR Z + Nuke ZMerge already handles basic solid holdouts).
   - For `DeepRecolor` + OIDN demos (`B21`), state clearly `Denoise flat RGB · Recolor deep samples`—NEVER claim per-sample denoising or reconstruction of distinct front/back sample colors from one flat image.
7. **Subject Precision**: Distinguish the Industrial CG Platform fork from stock Blender and Foundry Nuke (e.g., `DeepRead`/`DeepMerge`/`DeepFromImage`/`DeepSample`/`DeepRecolor`/`DeepToImage` belong to Foundry Nuke; stock Blender has no native Deep EXR output).
8. **Benchmarks & Attribution**: Use only verified/measured numbers and always state the exact test scene/resolution/hardware (e.g., `104×` speedup must specify the `2112×1272` lighting test scene). Never fabricate timings, VRAM peaks, or tile splits (for `B12`, only claim tile splitting when the render log confirms it).
9. **Clean Visual Hygiene & Concept Reference Boundary**:
   - **English UI & labels only** for public-facing assets (no Chinese overlays/watermarks; inspect legacy assets before reuse).
   - **Zero personal file paths, usernames, trademarks, unauthorized color-chart scans, or third-party trial watermarks** (e.g., crop or exclude Arnold watermark panels marked `Internal Ref Only` in `media-library/INDEX.md`).
   - **Concept Reference Separation**: Any generated `Concept Reference` still is strictly for internal lookdev alignment—NEVER publish it as a platform render, use it to patch edges, or cite it as technical evidence.
   - **IP Clearance**: Prefer Poly Haven (CC0) / ambientCG (CC0) and self-authored geometry/VDB caches; verify public-release clearance before using production character test shots (`media-library/07-production-scene-validation/`).
   - **UI Framing**: Follow `04-ui-styling.md` §6 (dark theme, clean standalone window or focused panel crop, no mouse cursor highlight, subtle thin highlight boxes only—no giant red arrows).

## 3. Visual Restraint, Anti-AI-Slop & Video Discipline

- **No AI / SaaS Marketing Wrappers**:
  - Real UI screenshots, Nuke node trees, and render comparisons MUST be delivered **raw and unadorned at native 1:1 resolution**—do NOT shrink screenshots inside purple/cyan radial-gradient posters, pill badges, marketing headlines, 3-bullet sidebars, or fake macOS 3-dot window frames.
  - When a comparison strip needs labels (e.g., `Before` / `After` / `Delta`), use only a minimal flat single-line technical caption strip.
- **Minimal Technical Style for Diagrams, Tables & Code**:
  - Use a flat, matte dark surface (`#12141a`), crisp typography, and zero decorative gradients, glows, or promotional sidebars (GitHub README / SIGGRAPH figure aesthetic).
- **Video & Screen-Recording Rule**:
  - **NEVER** fabricate simulated terminal typing, fake cursor animations, or Playwright frame-dumps pretending to be live app recordings.
  - Whenever real desktop/UI/Blender/Nuke operation footage is needed, list the exact shot in `media-library/OWNER-RECORDING-LIST.md` for the Owner to record directly.
  - When genuine motion-graphics video is explicitly requested, author it using the `hyperframes` or `remotion` skill rather than ad-hoc HTML frame captures.

## 4. Deliverable Specifications, Framing & Naming

- **Naming Convention**: `<ID>-<english-short-slug>-<WxH>.<ext>` (e.g., `B01-deep-vs-flat-edge-1920x1080.png`); videos/GIFs use matching `<ID>-<english-short-slug>.mp4` and `.gif`.
- **One Camera, Three Frames (3D Masters)**:
  - Render standard 3D masters at **`2400×1350`** (`displayWindow`), or **`3840×2160`** for fine-fiber / hero close-ups, square pixels, 100% scale.
  - Keep essential action inside the center **45%** width (`27.5%–72.5%`, safe core `32%–68%` horizontal, `10%–85%` vertical) so the center `4:5` crop yields native **`1080×1350`** (`[660, 1740)` on `2400×1350`; `[1056, 2784)` scaled down on `3840×2160`) with zero upscaling.
  - With native `10%` EXR Overscan enabled (`Render Region` off), full `dataWindow` is `2880×1830` at `(-240, -240)` for `2400×1350`, or `4608×2928` at `(-384, -384)` for `3840×2160`.
  - Complete Deep compositing, flattening, and lens distortion/stabilization on the full `dataWindow` BEFORE cropping to final `16:9` (`1920×1080`) and `4:5` (`1080×1350`).
- **Aspect Ratios by Asset Type**:
  - Pure visual renders & Hero stills: `16:9` + `4:5` (`1:1` only where needed for avatars/square cards).
  - Node graphs, horizontal comparisons, and code cards: `16:9` (or `16:10`); if a vertical `4:5` version is required, re-layout as a **vertical stack**—never mechanically crop text.
- **Contact Sheets**: Both `16:9` (`1920×1080`+) and `4:5` (`1080×1350`+) variants with English title strip, uniform gridlines, corner logo badge, and in-cell parameter labels.
- **Animations & Videos**:
  - Looping animations: `.gif` + animated `.webp`, `≤15s`, seamless loop, first frame readable on its own.
  - Videos: `1080p` `.mp4`, `15–60s`, comprehensible muted (burned-in English caption bar), clean deliberate cursor motion.
- **Color & Source Preservation**: Unified scene-linear workspace + AgX / AIO-OCIO display with resolution, samples, and backend noted in a subtle corner caption; preserve `.blend`, `.nk`, `metrics.json`, and generator scripts alongside deliverables.

## 4. Four-Track Production Ownership & Tiered QA

- **Track 1 (Templates, Diagrams, Code Cards & Brand Graphics)**: Pure design/scripting/SVG/HTML rendering—no 3D rendering required.
- **Track 2 (Existing Vault Refinement & Clean UI / Terminal Captures)**: Reuses `media-library/` raw assets or captures clean English UI/terminal workflows without complex 3D scene authoring.
- **Track 3 (3D Rendering, Nuke Compositing & Viewport Aesthetics)**: Delegated to the dedicated 3D Rendering Agent using `media-library/HANDOFF-3D-AGENT.md` (6 aesthetic cases built on 3 core sets + flagship template).
- **Track 4 (Thread Assembly & Owner Sign-Off)**: Combines outputs from Tracks 1–3 (`J05`, `K01`, `K02`, `N17`, `N19`) and resolves Owner-only decisions (`P06`, final copy/PR approvals).
- **Tiered QA Gate**:
  - **Cases 01–06 (Standard Promos)**: First-pass 3-check gate—(1) half-occluded split-ring legible at phone width, (2) real volume interval (`deep.back > deep.front`) readable in `DeepSample`, (3) `4:5` portrait crop retains both fiber tips and intersecting arc.
  - **Website Hero Stills (`A01` ×3)**: Each Hero undergoes the 3-reviewer independent blind test as a standalone still (no sequence spawned); Case 01 (`夜班温室`) Hero MUST be delivered as a clean cinematic master with no technical graphic overlays (the amber split-ring is composited only in technical demos).
  - **Flagship Short Film (`After the Last Tram`)**: Exclusively executes the frame-gated sequence workflow (`145` blind test → `037` & `217` review → still pack & explicit Owner sign-off → `001–288` full sequence).

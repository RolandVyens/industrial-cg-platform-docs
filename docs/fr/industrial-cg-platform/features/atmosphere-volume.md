---
title: Brouillard lumineux atmosphérique en temps réel dans Blender Cycles
description: "Découvrez comment créer des faisceaux lumineux volumétriques rapides dans Blender Cycles avec le nœud mondial Atmosphere Volume, la sortie Deep EXR native et les passes Volume par Lightgroup."
cover: "/features/atmosphere-volume.webp"
---
# Brouillard lumineux atmosphérique

<Badge type="tip" text="Publié" />

## Qu'est-ce que c'est

**Brouillard lumineux atmosphérique (`Atmosphere Volume`)** est un nœud de shader mondial dédié et un pipeline de rendu Cycles conçu pour générer rapidement des faisceaux lumineux volumétriques (God Rays), de la diffusion atmosphérique et de l'absorption sur la distance. Connecté directement à l'entrée `Volume` du nœud **World Output**, il évalue les lumières Point, Spot, Area et Sun le long des rayons caméra — offrant des faisceaux propres et un viewport interactif réactif sans le bruit ni les temps de rendu élevés du path tracing volumétrique mondial générique.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/features/atmosphere-volume.webp" target="_blank" rel="noopener"><img src="/features/atmosphere-volume.webp" alt="Rue urbaine avec rayons solaires volumétriques, brume atmosphérique de distance et néons rendue avec Atmosphere Volume dans Industrial CG Platform" loading="lazy"></a>
<figcaption>Rayons solaires volumétriques (God Rays), ombres portées sous la passerelle et diffusion atmosphérique rendus avec Atmosphere Volume dans Cycles.</figcaption>
</figure>

## Pourquoi l'utiliser

- **Faisceaux volumétriques rapides à grande échelle** — Conçu pour les scènes VFX multi-lumières (d'un simple rayon de fenêtre à des centaines ou milliers de projecteurs) grâce à un échantillonnage par lumière couplé à l'échantillonnage caméra, atteignant **10–12 FPS en rendu viewport** sur la scène à 1 000 lumières avec une NVIDIA GeForce RTX 4080 SUPER (1048 × 695, 16 échantillons).
- **Sources lumineuses** — Point, Spot et Area produisent des faisceaux locaux. Sun contribue à la diffusion directionnelle et aux ombres. L’absorption sur le trajet vers la caméra reste active, sans segment supplémentaire vers le soleil.
- **Densité et couleur procédurales** — Connectez des graphes procéduraux (Noise, Gradient ou atténuation en hauteur via `Geometry > Position`) aux entrées `Density` et `Color`.
- **Passe dédiée `Atmosphere` et intégration Lightgroup** — Extrayez le brouillard visible par la caméra et son masque d'opacité dans une passe `Atmosphere` dédiée, tout en routant automatiquement la contribution atmosphérique de chaque groupe de lumières vers les passes `volume_<lg>` / `volume_direct_<lg>` et `Combined_<lg>` existantes.
- **Deep EXR** — Sur CPU et NVIDIA RTX OptiX, utilisez Alpha-only pour les masques ou Simple et Physical pour la couleur.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/atmosphere-volume/thousand-lights-city.webp" target="_blank" rel="noopener"><img src="/screenshots/atmosphere-volume/thousand-lights-city.webp" alt="Scène urbaine 4K à 1 000 lumières rendue avec Atmosphere Volume dans Industrial CG Platform" loading="lazy"></a>
<figcaption>Faisceaux volumétriques fins dans une scène urbaine 4K à 1 000 lumières rendue avec Atmosphere Volume sur Cycles OptiX.</figcaption>
</figure>

## Comment l'activer

### 1. Ajouter le nœud de shader mondial

1. Passez le **Shader Editor** en mode **World**.
2. Ajoutez un nœud **Atmosphere Volume** (`Add > Shader > Atmosphere Volume`).
3. Reliez sa sortie **Atmosphere** à l'entrée **Volume** du nœud **World Output**.
4. Augmentez **Density** au-dessus de `0.0` (par exemple `0.02`–`0.1` selon l'échelle de la scène) puis ajustez **Color**, **Attenuation** et **Anisotropy**.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/atmosphere-volume/world-shader-node.webp" target="_blank" rel="noopener"><img src="/screenshots/atmosphere-volume/world-shader-node.webp" alt="Shader Editor mondial montrant le nœud Atmosphere Volume connecté à World Output Volume" loading="lazy"></a>
<figcaption>Reliez Atmosphere Volume à l'entrée Volume de World Output. Density et Color acceptent des entrées procédurales ; les cinq paramètres uniformes résident directement sur le nœud.</figcaption>
</figure>

### 2. Activer la passe de rendu `Atmosphere` (facultatif)

1. Ouvrez **Properties > View Layer Properties > Passes > Light**.
2. Cochez **Atmosphere** pour générer la contribution atmosphérique visible par la caméra et son masque d'opacité en RGBA.

<figure class="doc-screenshot doc-screenshot--compact">
<a href="/screenshots/atmosphere-volume/view-layer-atmosphere-pass.webp" target="_blank" rel="noopener"><img src="/screenshots/atmosphere-volume/view-layer-atmosphere-pass.webp" alt="Panneau View Layer Properties Passes Light avec la passe Atmosphere activée" loading="lazy"></a>
<figcaption>Activez la passe Atmosphere sous View Layer Properties > Passes > Light pour isoler le brouillard visible par la caméra et son masque d'opacité.</figcaption>
</figure>

## Entrées et paramètres du nœud

`Density` et `Color` sont des prises d'entrée shader acceptant des nœuds procéduraux (utilisez `Geometry > Position` ou des coordonnées explicites). Les cinq autres contrôles sont des propriétés uniformes du nœud.

| Contrôle | Type | Défaut | Plage | Description |
| --- | --- | --- | --- | --- |
| **Density** | Prise Float | `0.0` | `0.0` – `1000.0` | Densité de diffusion. Accepte les entrées procédurales avec `Geometry > Position`. |
| **Color** | Prise Color | `(1.0, 1.0, 1.0)` | RGB | Teinte de la lumière diffusée. Accepte les entrées procédurales avec coordonnées explicites. |
| **Attenuation** | Propriété Float | `0.0` | `0.0` – `1000.0` (UI) | Absorption uniforme supplémentaire par unité de distance. |
| **Attenuation Color** | Propriété Color | `(1.0, 1.0, 1.0)` | `0.0` – `1.0` RGB | Teinte d'absorption uniforme ; le blanc pur n'ajoute aucune absorption chromatique. |
| **Anisotropy** | Facteur Float | `0.0` | `-1.0` – `1.0` | Directionnalité uniforme de la diffusion (`0` = isotrope, positif = diffusion vers l'avant, négatif = vers l'arrière). |
| **Samples per Light** | Propriété Int | `8` | `1` – `64` | Nombre d'échantillons atmosphériques par lumière contributrice et par échantillon caméra. |
| **Camera** | Facteur Float | `1.0` | `0.0` – `1.0` | Facteur de contribution atmosphérique visible par la caméra. |

::: tip Astuce pour les coordonnées procédurales
Lorsque vous pilotez **Density** ou **Color** avec des textures procédurales (Noise, Wave, etc.), reliez explicitement **Geometry > Position** (ou une autre coordonnée en espace monde) à l'entrée `Vector` de la texture. Les vecteurs non connectés utilisent leur valeur stockée par défaut.
:::

## Lightgroups, passes et Deep EXR

### Passe dédiée `Atmosphere`

Lorsque **View Layer Properties > Passes > Light > Atmosphere** est activée, Cycles écrit la diffusion atmosphérique visible par la caméra et son masque d'opacité dans la passe RGBA `Atmosphere`, accessible dans le compositeur (`Render Layers`), l'éditeur d'images et les fichiers EXR multicouches.

### Routage par Lightgroup vers les passes Volume

Le brouillard contribue à `Combined_<lg>`. Dans **Light Pass AOVs > Volume**, activez **Combined** pour `volume_<lg>` et **Direct** pour `volume_direct_<lg>`. Les deux incluent la même diffusion directe. Ne la comptez qu’une fois.

### Prise en charge Deep EXR native

`Atmosphere Volume` s'intègre directement avec la [sortie Deep EXR](/fr/industrial-cg-platform/features/deep-exr) sur **CPU** et **NVIDIA RTX OptiX** :

- Prend en charge les modes Deep EXR **Alpha-only**, **Simple** et **Physical**.
- Testez une insertion à la profondeur visée dans Nuke. L’échantillonnage et la compression peuvent influer sur l’opacité du brouillard dense.

## Limitations connues

- **Maillages émissifs exclus** — `Atmosphere Volume` évalue uniquement les lumières analytiques **Point**, **Spot**, **Area** et **Sun** ; les maillages émissifs ne génèrent pas de faisceaux atmosphériques.
- **Lumières faibles fortement occultées** — Dans les scènes multi-lumières fortement occultées, les groupes très faibles peuvent nécessiter davantage d'échantillons caméra ou par lumière pour converger proprement.
- **Backends pris en charge** — Validé sur **CPU** et **NVIDIA RTX OptiX**.

## Voir aussi

- [Sortie Deep EXR](/fr/industrial-cg-platform/features/deep-exr) — Exporter du Deep EXR avec Atmosphere Volume et World Volume.
- [Passes par lobe de lightgroup](/fr/industrial-cg-platform/features/lightgroup-lobe-passes) — Configuration des passes `volume_<lg>` et `volume_direct_<lg>`.
- [Flou de mouvement des lumières](/fr/industrial-cg-platform/features/light-motion-blur) — Échantillonnage temporel des lumières mobiles, y compris dans le brouillard environnemental.
- [Propriétés RNA (API)](/fr/industrial-cg-platform/api/rna-properties) — Référence Python pour `ShaderNodeAtmosphereVolume` et `use_pass_atmosphere`.
- [Extensions du noyau Cycles (API)](/fr/industrial-cg-platform/api/cycles-kernel) — Détails sur `KernelAtmosphereVolume` et l'intégrateur.

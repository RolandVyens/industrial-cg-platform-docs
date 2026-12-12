---
title: "Système de passes et AOV"
description: "Cette page explique comment Industrial CG Platform étend le système de passes de rendu et d'AOV de Blender, incluant la passe Atmosphere, les passes par lobe de lightgroup et le pipeline Deep EXR."
---
# Système de passes et AOV

Cette page explique comment Industrial CG Platform étend le système de passes de rendu et d'AOV de Blender.

## Passe Atmosphere

| Type de passe | Nom interne | Description |
| --- | --- | --- |
| `PASS_ATMOSPHERE` | `Atmosphere` | Passe RGBA dédiée livrant la contribution atmosphérique `Atmosphere Volume` visible par la caméra et son masque d'opacité |

Activée via `view_layer.cycles.use_pass_atmosphere` (**View Layer Properties > Passes > Light > Atmosphere**). Lorsque les passes par lobe de lightgroup sont activées, `Atmosphere Volume` écrit également la contribution de brouillard de chaque lumière dans les passes `Combined_<lg>`, `volume_<lg>` et `volume_direct_<lg>` de son lightgroup.

## Enregistrement des passes par lobe de lightgroup

Lorsque `view_layer.cycles.use_lightgroup_light_pass_aovs` est activé sur un ViewLayer, le système enregistre des passes supplémentaires par lightgroup lors de la préparation du rendu.

### Flux d'enregistrement

```
Scene sync → Film setup → Pour chaque lightgroup séparable :
  → Enregistrer Combined_<lg>
  → Enregistrer diffuse_<lg> / diffuse_direct_<lg> / diffuse_indirect_<lg> (si activé)
  → Enregistrer glossy_<lg> / glossy_direct_<lg> / glossy_indirect_<lg> (si activé)
  → Enregistrer transmission_<lg> / transmission_direct_<lg> / transmission_indirect_<lg> (si activé)
  → Enregistrer volume_<lg> / volume_direct_<lg> / volume_indirect_<lg> (si activé)
```

### Convention de nommage

```
<lobe>_<NomLightgroup>                     # Passe de lobe combinée
<lobe>_<direct|indirect>_<NomLightgroup>   # Passe directe / indirecte séparée
```

Où :
- **lobe** (minuscules) : `diffuse`, `glossy`, `transmission`, `volume`
- **direction** (minuscules) : `direct`, `indirect`
- **NomLightgroup** : nom du groupe de lumières défini par l'utilisateur

La passe standard `Combined_<lg>` reste présente pour chaque lightgroup.

### Mappage d'offset Film

Chaque passe enregistrée reçoit un offset unique dans le tampon Film de Cycles. Le tableau `lightgroup_split_index` associe chaque passe séparée activée à son offset Film, accessible dans le noyau via `kernel_data_fetch(lightgroup_split_index, index)`.

## Lecture des passes

### Préservation de l'identité

Les passes séparées par lightgroup sont lues selon leur identité `PassType` réelle plutôt que via le premier type générique correspondant, évitant les passes directes vides ou les collisions entre lobes (`intern/cycles/integrator/path_trace_tile.h`).

### Intégration compositeur

La passe Atmosphere et les passes par lobe de lightgroup sont exposées comme des passes Blender standard :
- Sorties du nœud `Render Layers` dans le compositeur Blender.
- Sélecteur de passes de l'éditeur d'images.
- Calques nommés dans les fichiers OpenEXR multicouches.

## Pipeline de sortie Deep EXR

La capture Deep EXR s'active à la demande lorsqu'une sortie de scène ou un nœud `File Output` cible `DEEP_EXR` :

1. Cycles alloue le stockage Deep par tuile selon `KernelFilm.use_deep_output` et `deep_simple_mode` (Simple vs Physical) ou le mode Alpha-only.
2. Pendant le path tracing, les intervalles de profondeur des surfaces, volumes d'objets, World Volumes et `Atmosphere Volume` sont enregistrés dans le tampon Deep de la tuile.
3. Les seuils indépendants `deep_merge_tolerance` et `deep_alpha_merge_tolerance` compressent les échantillons avant écriture via l'API Deep Scanline d'OpenEXR (`RLE`, `ZIPS` ou `None`).

### Deep Tile Budget

`scene.cycles.deep_tile_budget_mb` (défaut `1024` MiB, `0` supprime le quota) limite la mémoire de travail Deep par périphérique de rendu en réduisant la taille de tuile effective si nécessaire ; ce paramètre ne réduit pas directement la précision de profondeur et ne fusionne pas les échantillons.

## Fichiers sources

| Fichier | Rôle |
| --- | --- |
| `intern/cycles/scene/film.cpp` | Enregistrement des passes et configuration Film |
| `intern/cycles/kernel/film/atmosphere_passes.h` | Passe RGBA Atmosphere et écriture des passes Volume par lightgroup |
| `intern/cycles/integrator/path_trace_tile.h` | Lecture des passes avec préservation d'identité |
| `intern/cycles/blender/addon/engine.py` | Descripteurs des passes séparées (`_LIGHTGROUP_SPLIT_PASS_DESCRIPTORS`) |
| `intern/cycles/blender/addon/properties.py` | Définitions des propriétés de passes et Deep |
| `source/blender/render/intern/pipeline.cc` | Intégration des passes dans le pipeline de rendu Blender |
| `intern/cycles/kernel/types.h` | Énumérations de passes noyau (`PASS_ATMOSPHERE`) |

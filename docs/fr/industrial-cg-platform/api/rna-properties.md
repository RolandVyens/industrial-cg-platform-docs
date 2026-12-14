---
title: "Propriétés RNA"
description: "Cette page documente les propriétés RNA ajoutées ou exposées par Industrial CG Platform dans le modèle de données de Blender, dont Atmosphere Volume, Light Motion Blur, Deep EXR, Overscan, Shadow Color et Lightgroup Lobe Passes."
---
# Propriétés RNA

Cette page documente les propriétés RNA ajoutées ou exposées par Industrial CG Platform dans le modèle de données de Blender.

## Propriétés Cycles du ViewLayer (`CyclesRenderLayerSettings`)

### `use_pass_atmosphere`

| Propriété | Valeur |
| --- | --- |
| **Type** | `BoolProperty` |
| **Défaut** | `False` |
| **Description** | Génère la contribution atmosphérique visible par la caméra et son masque d'opacité (passe RGBA `Atmosphere`) |
| **Emplacement UI** | Properties > View Layer > Passes > Light > Atmosphere |

```python
view_layer = bpy.context.view_layer
view_layer.cycles.use_pass_atmosphere = True
```

### `use_lightgroup_light_pass_aovs`

| Propriété | Valeur |
| --- | --- |
| **Type** | `BoolProperty` |
| **Défaut** | `False` |
| **Description** | Active la sortie des passes par lobe pour chaque lightgroup |
| **Emplacement UI** | Properties > View Layer > Passes > Light Groups > Light Pass AOVs |

```python
view_layer.cycles.use_lightgroup_light_pass_aovs = True
```

### Booléens AOV par lobe

Chaque lobe (`diffuse`, `glossy`, `transmission`, `volume`) expose `all`, `combined`, `direct` et `indirect` sur `view_layer.cycles` :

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

## Nœud de shader mondial Atmosphere Volume (`ShaderNodeAtmosphereVolume`)

Ajouté à l'arbre de shader mondial (`Add > Shader > Atmosphere Volume`), avec une prise de sortie `Atmosphere` reliée à `World Output > Volume`.

- **Prises procédurales** : `Density` (`Float`, défaut `0.0`, plage `0.0`–`1000.0`) et `Color` (`Color`, défaut `(1.0, 1.0, 1.0, 1.0)`).
- **Propriétés uniformes du nœud** (stockées dans `NodeShaderAtmosphereVolume`) :

| Propriété | Type | Défaut | Plage | Description |
| --- | --- | --- | --- | --- |
| `attenuation` | `FloatProperty` | `0.0` | `0.0` – `FLT_MAX` (UI `0.0`–`1000.0`) | Absorption uniforme supplémentaire par unité de distance |
| `attenuation_color` | `FloatVectorProperty` (`COLOR`) | `(1.0, 1.0, 1.0)` | `0.0` – `1.0` | Teinte d'absorption uniforme (le blanc pur n'ajoute aucune absorption chromatique) |
| `anisotropy` | `FloatProperty` (`FACTOR`) | `0.0` | `-1.0` – `1.0` | Directionnalité uniforme de la diffusion |
| `samples_per_light` | `IntProperty` | `8` | `1` – `64` | Échantillons atmosphériques par lumière contributrice et échantillon caméra |
| `camera_visibility` | `FloatProperty` (`FACTOR`) | `1.0` | `0.0` – `1.0` | Facteur de contribution atmosphérique visible par la caméra |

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

## Propriétés de lumière et flou de mouvement

### `Light.shadow_color`

| Propriété | Valeur |
| --- | --- |
| **Type** | `FloatVectorProperty` (RGB) |
| **Défaut** | `(0.0, 0.0, 0.0)` — aucune teinte d'ombre |
| **Sous-type** | `COLOR` |
| **Min/Max** | `0.0` / `1.0` par canal |
| **Description** | Teinte de couleur appliquée aux ombres de cette lumière (désactivé sur Area Portal) |
| **Emplacement UI** | Properties > Object Data > Light |

```python
light = bpy.data.lights['Key']
light.shadow_color = (0.1, 0.05, 0.2)  # Légère teinte violette
```

### Flou de mouvement des lumières (`CyclesObjectSettings`)

Industrial CG Platform expose les contrôles `Object.cycles` natifs de Blender sur les objets `LIGHT` (désactivés pour les Area Portals ; `use_deform_motion` est masqué pour les lumières) :

| Propriété | Type | Défaut | Plage | Description |
| --- | --- | --- | --- | --- |
| `Object.cycles.use_motion_blur` | `BoolProperty` | `True` | — | Active le flou de mouvement pour cette lumière |
| `Object.cycles.motion_steps` | `IntProperty` | `1` | `1` – `7` | Précision sous-image (`2^steps + 1`, jusqu'à `129` pas) |

```python
light_obj = bpy.data.objects['Key']
light_obj.cycles.use_motion_blur = True
light_obj.cycles.motion_steps = 3  # 9 pas de mouvement
```

## Propriétés du monde

### `World.cycles.shadow_color`

| Propriété | Valeur |
| --- | --- |
| **Type** | `FloatVectorProperty` (RGB) |
| **Défaut** | `(0.0, 0.0, 0.0)` — aucune teinte d'ombre |
| **Sous-type** | `COLOR` |
| **Min/Max** | `0.0` / `1.0` par canal |
| **Description** | Teinte de couleur appliquée aux ombres du monde (nécessite `World.cycles.use_shadows`) |
| **Emplacement UI** | Properties > World > Settings > Surface |

```python
world = bpy.data.worlds['World']
world.cycles.shadow_color = (0.05, 0.08, 0.15)  # Ombres froides bleutées
```

## Extensions du cœur Blender

### `PROP_SEARCH_KEEP_ORDER`

| Propriété | Valeur |
| --- | --- |
| **Type** | Drapeau RNA sur `PropertyRNA` |
| **Emplacement** | `source/blender/makesrna/RNA_types.hh` |
| **Objectif** | Ignore le tri alphabétique dans `template_search` pour les collections RNA |

Appliqué à `Scene.view_layers` afin que le sélecteur natif respecte l'ordre réel défini dans le gestionnaire de ViewLayer.

```cpp
// source/blender/makesrna/intern/rna_scene.cc
RNA_def_property_flag(prop, PROP_SEARCH_KEEP_ORDER);
```

## Propriétés Cycles Overscan (`Scene.cycles`)

### `CyclesRenderSettings.overscan_mode`

| Propriété | Valeur |
| --- | --- |
| **Type** | `Enum` (`'PERCENTAGE'`, `'PIXELS'`) |
| **Défaut** | `'PERCENTAGE'` |
| **Description** | Mode de calcul de la région d'overscan |
| **Emplacement UI** | Properties > Output > Overscan > Mode |

### `CyclesRenderSettings.overscan_size`

| Propriété | Valeur |
| --- | --- |
| **Type** | `FloatProperty` |
| **Défaut** | `0.0` (plage : `0.0` à `100.0`) |
| **Description** | Pourcentage d'overscan uniforme sur les quatre côtés, calculé à partir de `max(width, height)` |
| **Emplacement UI** | Properties > Output > Overscan > Amount |

### Propriétés de marge (mode Pixels)

Lorsque `overscan_mode` vaut `'PIXELS'` :
- `CyclesRenderSettings.overscan_left` (Int, défaut `0`)
- `CyclesRenderSettings.overscan_right` (Int, défaut `0`)
- `CyclesRenderSettings.overscan_bottom` (Int, défaut `0`)
- `CyclesRenderSettings.overscan_top` (Int, défaut `0`)

```python
scene = bpy.context.scene
scene.cycles.overscan_mode = 'PERCENTAGE'
scene.cycles.overscan_size = 10.0
```

## Propriétés Deep EXR

Pour chaque ViewLayer, reliez directement une seule sortie de `Render Layers` à un nœud `File Output` actif au format `Deep EXR`. Choisissez `Image` pour RGBA, Z et ZBack ou `Alpha` pour A, Z et ZBack. Pour les deux, séparez les nœuds et les chemins. Réservez le débruitage et l’étalonnage à une branche 2D distincte.

`ViewLayer.use_deep` vaut `False` par défaut. Il indique à Industrial AOV Connector les calques à traiter. La capture dépend de la sortie Deep EXR configurée.

### `ImageFormatSettings.deep_merge_tolerance` et `deep_alpha_merge_tolerance`

| Propriété | Type | Défaut | Plage | Description |
| --- | --- | --- | --- | --- |
| `deep_merge_tolerance` | `FloatProperty` | `0.01` | `0.0` – `1.0` | Fusionne les échantillons compatibles dans cette distance de profondeur indépendamment de l'alpha (`0` désactive la compression par profondeur) |
| `deep_alpha_merge_tolerance` | `FloatProperty` | `0.01` | `0.0` – `1.0` | Fusionne les échantillons compatibles dans cet écart alpha local et le voisinage de profondeur projeté, indépendamment de la tolérance de profondeur (`0` désactive la compression par alpha) |

### `CyclesRenderSettings.deep_simple_mode`

| Propriété | Valeur |
| --- | --- |
| **Type** | `BoolProperty` |
| **Défaut** | `True` |
| **Description** | Reconstruit les couleurs Deep de surface et de volume depuis le Beauty non débruité au lieu de capturer les couleurs natives par profondeur |
| **Emplacement UI** | Properties > Render > Performance > Deep > Simple Mode |

```python
import bpy
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.render.save_output = True
scene.render.image_settings.media_type = "IMAGE"
scene.render.image_settings.file_format = "DEEP_EXR"
scene.cycles.deep_simple_mode = True   # Mode Simple (défaut)
# scene.cycles.deep_simple_mode = False  # Physical
```

### `CyclesRenderSettings.deep_tile_budget_mb`

| Propriété | Valeur |
| --- | --- |
| **Type** | `IntProperty` |
| **Défaut** | `1024` (plage : `0` à `65536`) |
| **Description** | Budget mémoire de travail (en MiB) pour le traitement Deep par périphérique de rendu (`0` supprime le quota ; les limites mémoire hôte/GPU s'appliquent toujours) |
| **Emplacement UI** | Properties > Render > Performance > Memory > Deep Tile Budget |

## Fichiers sources

| Fichier | Rôle |
| --- | --- |
| `source/blender/makesrna/intern/rna_nodetree.cc` | Propriétés RNA de `ShaderNodeAtmosphereVolume` |
| `source/blender/nodes/shader/nodes/node_shader_atmosphere_volume.cc` | Déclaration et interface du nœud `Atmosphere Volume` |
| `source/blender/makesrna/intern/rna_scene.cc` | `deep_merge_tolerance`, `deep_alpha_merge_tolerance`, `PROP_SEARCH_KEEP_ORDER` |
| `source/blender/makesrna/intern/rna_light.cc` | Définition RNA de `Light.shadow_color` |
| `intern/cycles/blender/addon/properties.py` | Propriétés Cycles Overscan, Deep, `use_pass_atmosphere`, Light Pass AOV et `motion_steps` |
| `intern/cycles/blender/addon/ui.py` | Panneaux UI Cycles pour Atmosphere, Light Motion Blur, Deep, Shadow Color et Light Pass AOVs |
| `scripts/startup/bl_ui/properties_output.py` | Interface du panneau de sortie Overscan |

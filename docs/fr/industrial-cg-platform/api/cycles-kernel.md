---
title: "Extensions du noyau Cycles"
description: "Cette page documente les extensions C++ du noyau Cycles ajoutées par Industrial CG Platform pour Deep EXR, Atmosphere Volume, Light Motion Blur, Shadow Color et les passes par lobe de lightgroup."
---
# Extensions du noyau Cycles

Cette page documente les ajouts C++ au niveau du noyau effectués par Industrial CG Platform dans le moteur de rendu Cycles.

## Extensions noyau Deep EXR

### Champs KernelFilm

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

### Pipeline de sortie Deep

1. La capture Deep s'active à la demande lorsque la sortie de scène ou un nœud `File Output` cible `Deep EXR`.
2. En **mode Simple** (`deep_simple_mode = 1`, par défaut), les intervalles de profondeur et d'opacité sont capturés puis colorisés à partir du Beauty non débruité ; en **mode Physical** (`deep_simple_mode = 0`), la luminance native est capturée à chaque intervalle.
3. Les surfaces, volumes d'objets, World Volumes natifs et `Atmosphere Volume` partagent le chemin de capture Deep unifié sur **CPU** et **NVIDIA RTX OptiX**.

## Extensions noyau Atmosphere Volume

### Structure KernelAtmosphereVolume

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

### Intégrateur et Film

- `intern/cycles/kernel/integrator/atmosphere_volume*.h` implémente la diffusion volumétrique et l'absorption le long des rayons caméra pour les lumières Point, Spot, Area et Sun, avec bornes lumineuses conservatives (`atmosphere_bounds_offset`) et évaluation procédurale de `Density`/`Color`.
- `intern/cycles/kernel/film/atmosphere_passes.h` accumule le brouillard dans `Combined`, `PASS_ATMOSPHERE` (`film.pass_atmosphere`), ainsi que `Combined_<lg>`, `volume_<lg>` et `volume_direct_<lg>` par lightgroup.
- `intern/cycles/kernel/integrator/atmosphere_volume_deep.h` intègre les segments atmosphériques dans le tampon Deep EXR (Alpha-only, Simple et Physical).

## Extensions noyau Light Motion Blur

### Drapeau intégrateur et échantillonnage dynamique

```cpp
// intern/cycles/kernel/types.h
KERNEL_INTEGRATOR_LIGHT_MOTION = (1 << 2)
```

- Les lumières analytiques (**Point**, **Spot**, **Area**, **Sun**) échantillonnent leurs transformations monde, Radius/Size/Scale et entrées shader au temps actif `ray.time` dans les chemins sample, intersect, eval, UV, MNEE, volume et Atmosphere Volume.
- **Light Tree** : les lumières dynamiques publient des boîtes englobantes, cônes et énergies de crête conservateurs sur l'obturation dans le Light Tree unique existant.
- **Obturateur Constant** : les courbes Constant uniformes évitent la table inverse-CDF quantifiée et échantillonnent directement le temps (`time = u`).

## Extensions noyau Shadow Color

```cpp
// intern/cycles/kernel/types.h
KERNEL_INTEGRATOR_SHADOW_COLOR = (1 << 1)
// KernelLight, including the World background light
float shadow_color[3];
```

La couleur d'ombre est appliquée lors de l'évaluation des ombres de l'intégrateur, teintant uniquement les zones occultées sans modifier l'éclairage direct non ombré.

## Passes par lobe de lightgroup

### Système d'index de lobe séparé

```cpp
// intern/cycles/kernel/data_template.h
int lightgroup_split_index_count;
// Accès via kernel_data_fetch(lightgroup_split_index, index)
```

Associe chaque passe de lobe activée (`diffuse`, `glossy`, `transmission`, `volume` × `combined`/`direct`/`indirect`) à son offset dans le tampon Film de Cycles.

### Correctifs environnement et lumières finies

- Les passes par lobe de l'environnement écrivent via un type de contribution explicite afin d'éviter la collision `PASS_UNUSED` lorsque `Background` et `Emission` sont désactivés (`shade_surface.h`).
- Les impacts directs de lumières finies (`PRIMITIVE_LAMP`) écrivent dans leur famille de lobes tandis que les maillages émissifs restent en mode combiné uniquement (`shade_light.h`).

## Fichiers sources

| Fichier | Rôle |
| --- | --- |
| `intern/cycles/kernel/types.h` | Énumérations de passes (`PASS_ATMOSPHERE`), drapeaux intégrateur (`KERNEL_INTEGRATOR_SHADOW_COLOR`, `KERNEL_INTEGRATOR_LIGHT_MOTION`) |
| `intern/cycles/kernel/data_template.h` | `KernelAtmosphereVolume`, champs Deep `KernelFilm`, `atmosphere_bounds_offset` |
| `intern/cycles/kernel/integrator/atmosphere_volume*.h` | Diffusion Atmosphere Volume, bornes lumineuses, visibilité et Deep |
| `intern/cycles/kernel/film/atmosphere_passes.h` | Passe RGBA Atmosphere et écriture des passes Volume par lightgroup |
| `intern/cycles/kernel/film/write.h` | Fonctions d'écriture Film dont les passes par lobe |
| `intern/cycles/kernel/integrator/shade_surface.h` | Shading de surface avec correctif lightgroup environnement |
| `intern/cycles/kernel/integrator/shade_light.h` | Shading de lumière avec lobes directs et mouvement des lumières |
| `intern/cycles/integrator/path_trace_tile.h` | Lecture des passes par tuile avec identité préservée |

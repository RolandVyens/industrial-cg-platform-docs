---
title: Flou de mouvement des lumières (Light Motion Blur) dans Blender Cycles
description: "Découvrez comment activer le flou de mouvement des lumières dans Blender Cycles pour les lumières Point, Spot, Area et Sun animées, avec prise en charge Light Tree et obturateur Constant."
cover: "/features/light-motion-blur.webp"
---
# Flou de mouvement des lumières (Light Motion Blur)

<Badge type="tip" text="Publié" />

## Qu'est-ce que c'est

Dans Blender officiel (Cycles), les lumières analytiques restent figées à une seule pose durant l'intervalle d'obturation, même lorsque **Motion Blur** est activé. Lorsqu'une lumière se déplace rapidement dans la scène — ou suit un véhicule ou un rig caméra en mouvement — Cycles produit des reflets figés, des ombres décalées ou des traînées erronées sur les surfaces en mouvement.

Le **flou de mouvement des lumières (`Light Motion Blur`)** d'Industrial CG Platform active l'échantillonnage temporel sur toute la durée d'obturation pour les lumières **Point**, **Spot**, **Area** et **Sun** animées, en interpolant leurs transformations, paramètres pris en charge et entrées shader. Cette fonctionnalité est portée depuis **[Blender QCycles](https://github.com/qishao176/Blender_QCycles)** (crédit : `qishao176`) et adaptée à l'architecture d'Industrial CG Platform avec prise en charge complète du **Light Tree** et de l'obturateur **Constant**.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/light-motion-blur/moving-light-comparison.webp" target="_blank" rel="noopener"><img src="/screenshots/light-motion-blur/moving-light-comparison.webp" alt="Comparaison côte à côte des faisceaux IES d'une voiture rapide de nuit : faisceau étiré sans Light Motion Blur à gauche contre faisceau net verrouillé au véhicule avec Light Motion Blur à droite" loading="lazy"></a>
<figcaption>Conduite nocturne à grande vitesse avec caméra suiveuse. À gauche : Light Motion Blur désactivé — les phares figés en espace monde étirent le motif IES sur la route. À droite : Light Motion Blur activé — les phares suivent le véhicule durant l'obturation et conservent un faisceau net sur la chaussée floutée.</figcaption>
</figure>

## Pourquoi l'utiliser

- **Reflets et ombres en mouvement réalistes** — Les lumières en translation, rotation ou variation de taille produisent des reflets spéculaires, un éclairage diffus et des ombres floutées fidèles à l'obturation.
- **Suppression des artefacts sur rigs véhicule et caméra** — Les lumières attachées à une voiture ou un rig caméra se déplacent avec leur parent pendant l'obturation au lieu de laisser de fausses traînées statiques.
- **Contrôles Blender natifs** — Réutilise la case **Object Properties > Motion Blur** et le réglage **Steps** existants de Blender, sans nouveau commutateur propriétaire.
- **Compatible Light Tree et obturateur Constant** — Fonctionne avec le **Light Tree** activé (via des bornes conservatives sur toute l'obturation) et inclut un échantillonnage temporel uniforme pour les courbes d'obturation **Constant**.
- **Intégration complète** — Compatible avec le [brouillard environnemental (Atmosphere Volume)](/fr/industrial-cg-platform/features/atmosphere-volume), la [sortie Deep EXR](/fr/industrial-cg-platform/features/deep-exr) (Simple et Physical), l'[Overscan EXR](/fr/industrial-cg-platform/features/exr-overscan), la [couleur d'ombre](/fr/industrial-cg-platform/features/shadow-color) et le Light/Shadow Linking.

## Comment l'activer

Light Motion Blur s'appuie directement sur les paramètres natifs de flou de mouvement de Blender :

1. Ouvrez **Properties > Render Properties > Motion Blur** et activez **Motion Blur** pour la scène.
2. Sélectionnez une lumière **Point**, **Spot**, **Area** ou **Sun** dans la scène.
3. Ouvrez **Properties > Object Properties > Motion Blur** (activé par défaut sur les objets lumière).
4. Augmentez **Steps** si la lumière suit une trajectoire courbe ou une forte accélération.

<figure class="doc-screenshot doc-screenshot--compact">
<a href="/screenshots/light-motion-blur/light-object-motion-blur.webp" target="_blank" rel="noopener"><img src="/screenshots/light-motion-blur/light-object-motion-blur.webp" alt="Panneau Object Properties Motion Blur d'un objet Light montrant la case Motion Blur et le paramètre Steps" loading="lazy"></a>
<figcaption>Object Properties > Motion Blur sur un objet Light. Réutilise la case Motion Blur et le contrôle Steps natifs de Blender (Deformation ne s'applique pas aux lumières).</figcaption>
</figure>

## Contrôles et comportement

| Contrôle | Emplacement | Défaut | Description |
| --- | --- | --- | --- |
| **Motion Blur (Scène)** | Render Properties > Motion Blur | Désactivé | Interrupteur principal activant le flou de mouvement sur la scène. |
| **Use Motion Blur** | Object Properties > Motion Blur | `True` | Active ou désactive le flou de mouvement pour cet objet lumière. |
| **Steps** | Object Properties > Motion Blur | `1` (plage `1`–`7`) | Précision de l'échantillonnage sous-image dans l'obturation. Le nombre réel de pas vaut `2^steps + 1` (de `3` pas pour `1` jusqu'à `129` pas pour `7`). Des valeurs plus élevées augmentent l'utilisation mémoire. |

### Types de lumières et paramètres animés pris en charge

| Type de lumière | Mouvements et paramètres pris en charge |
| --- | --- |
| **Point** | Transformation monde (position/rotation), **Radius** animé (conserve la sémantique sphérique native ; Object Scale ne transforme pas la lumière en ellipsoïde) et entrées shader prises en charge. |
| **Spot** | Transformation monde (position/rotation/orientation du cône), **Radius** animé, effet natif de l'échelle sur le cône et entrées shader prises en charge. |
| **Area** | Transformation monde, **Size / Size Y** et **Scale** animés, ainsi que les entrées shader prises en charge. **Les Area Portals sont exclus.** |
| **Sun** | Rotation et direction animées sur l'intervalle d'obturation et entrées shader prises en charge. Les translations pures ou échelles positives restent classées statiques. |

## Compatibilité pipeline

- **Light Tree** — Entièrement pris en charge sans désactiver le Light Tree. Les lumières dynamiques utilisent des boîtes englobantes, cônes et énergies de crête conservateurs sur l'obturation tandis que les lumières statiques suivent le chemin standard.
- **Courbe d'obturation Constant** — Avec une courbe Constant uniforme, Cycles échantillonne directement le temps de manière uniforme sans table inverse-CDF quantifiée, évitant les artefacts de troncature aux extrémités.
- **Brouillard environnemental (`Atmosphere Volume`)** — Les lumières en mouvement et leurs tailles animées sont évaluées au temps d'obturation du rayon dans le brouillard, y compris en sortie Deep EXR CPU et OptiX.
- **Deep EXR et Overscan** — Validé avec les modes Deep EXR Simple et Physical, EXR Overscan, Shadow Color et Light/Shadow Linking sur **CPU** et **NVIDIA RTX OptiX**.

## Limitations connues

- **Area Portals exclus** — Les lumières Area avec **Portal** activé ne participent pas au Light Motion Blur ; leurs contrôles Object Motion Blur sont grisés.
- **Pas de flou de déformation** — Les lumières analytiques ne se déforment pas comme des maillages ; l'option **Deformation** n'est pas affichée.
- **Maillages émissifs** — Les émetteurs maillés continuent d'utiliser le flou de mouvement de maillage standard de Blender.
- **Rigs parentés à des os** — Les lumières parentées à des os d'armature utilisent les clés monde évaluées ; augmentez **Steps** (par exemple `2` ou `3`) pour les trajectoires courbes rapides.
- **Coût de performance** — Activer le flou de mouvement sur de nombreuses lumières animées ajoute un coût de préparation sous-image et d'interpolation par rayon ; laissez **Steps** à `1` pour les mouvements linéaires.

## Crédit et attribution

Porté depuis **[Blender QCycles](https://github.com/qishao176/Blender_QCycles)** par `qishao176`, avec intégration Light Tree, obturateur Constant, compatibilité Atmosphere Volume et prise en charge Deep EXR développées pour Industrial CG Platform.

## Voir aussi

- [Brouillard environnemental (Atmosphere Volume)](/fr/industrial-cg-platform/features/atmosphere-volume) — Brouillard volumétrique mondial prenant en charge les lumières mobiles.
- [Sortie Deep EXR](/fr/industrial-cg-platform/features/deep-exr) — Sortie Deep EXR native Cycles compatible avec les lumières en mouvement.
- [Propriétés RNA (API)](/fr/industrial-cg-platform/api/rna-properties) — Référence pour `Object.cycles.use_motion_blur` et `Object.cycles.motion_steps`.
- [Extensions du noyau Cycles (API)](/fr/industrial-cg-platform/api/cycles-kernel) — Aperçu du drapeau de mouvement des lumières et des bornes Light Tree.

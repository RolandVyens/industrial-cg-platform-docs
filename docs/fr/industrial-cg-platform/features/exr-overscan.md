---
title: Comment rendre l'Overscan EXR dans Blender sans changer le cadrage de la caméra
description: "Apprenez à rendre un véritable overscan EXR dans Blender Cycles pour les workflows de distorsion d'objectif, en préservant les métadonnées displayWindow."
cover: "/features/overscan.webp"
---
# Overscan EXR

<Badge type="tip" text="Intégré" />

## Qu'est-ce que c'est ?

L'Overscan EXR est une fonctionnalité de rendu dans Industrial CG Platform qui permet au moteur Cycles de Blender de calculer des marges de pixels supplémentaires en dehors de la résolution de livraison standard.

Lors de l'exportation vers OpenEXR, le moteur de rendu préserve la résolution de livraison standard dans les métadonnées `displayWindow` (fenêtre d'affichage) de l'EXR, tout en écrivant les limites du canevas étendu d'overscan dans les métadonnées `dataWindow` (fenêtre de données). Cela garantit que les marges extérieures sont bien enregistrées dans le fichier sans déformer ni modifier le ratio d'aspect original de livraison.

## Pourquoi l'utiliser ?

- **Marges de sécurité VFX en aval** — Répond aux exigences des pipelines VFX standard en fournissant des pixels supplémentaires pour la correction de distorsion de l'objectif (undistortion), la simulation de tremblement de caméra et le matchmoving 2D/3D dans les logiciels de compositing.
- **Prévention de l'étirement des bords** — Évite les bordures noires ou l'étirement des pixels lors des translations, des rotations ou des reprojections de caméras.

## Comment l'activer ?

Les paramètres d'overscan sont situés dans l'onglet **Propriétés de sortie (Output Properties)**, sous le panneau **Overscan** (directement sous le panneau **Format**).

1. Définissez le moteur de rendu (**Render Engine**) sur `Cycles`.
2. Désactivez l'option **Render Region** dans le panneau Format (l'overscan est désactivé lorsque la région de rendu est active).
3. Pour une image simple, choisissez **Media Type > Image** puis `OpenEXR` ou `Deep EXR`. Pour un fichier multicouche, sélectionnez **Media Type > Multi-Layer EXR**.
4. Configurez vos marges d'overscan dans le panneau **Overscan**.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/exr-overscan/output-properties-overscan.webp" target="_blank" rel="noopener"><img src="/screenshots/exr-overscan/output-properties-overscan.webp" alt="Propriétés de sortie d’Industrial CG Platform avec le panneau Overscan en mode Percentage réglé à 10 %" loading="lazy"></a>
<figcaption>Le panneau Overscan se trouve directement sous Format. Cet exemple utilise le mode Percentage à 10 % ; Render Region est désactivé afin que les contrôles restent disponibles.</figcaption>
</figure>

::: info Conditions d'activation
Le panneau Overscan est grisé si :
- Un moteur autre que Cycles (Eevee ou Workbench) est sélectionné.
- **Render Region** est activé.
:::

## Paramètres

| Paramètre | Mode de dimensionnement | Par défaut | Description |
| --- | --- | --- | --- |
| **Mode** | Enum | `PERCENTAGE` | Méthode de calcul des marges : `PERCENTAGE` ou `PIXELS`. |
| **Amount** | Pourcentage | `0.0` | Pourcentage de marge uniforme sur les quatre côtés, calculé à partir du plus grand côté `max(width, height)` (RNA : `overscan_size`). |
| **Left / Right / Bottom / Top** | Pixels | `0` | Marges individuelles en pixels (disponibles uniquement en mode `PIXELS`). |

## Sémantique des fenêtres EXR

Pour que les logiciels de compositing en aval (tels que Foundry Nuke ou Blackmagic Fusion) lisent correctement les fichiers d'overscan, Industrial CG Platform respecte la norme OpenEXR concernant les attributs de fenêtre :

- **Fenêtre d'affichage (`displayWindow`)** : Définit la résolution de livraison standard (ex. `1920x1080` avec l'origine à `(0, 0)`). Cela détermine la résolution du projet dans le logiciel de compositing.
- **Fenêtre de données (`dataWindow`)** : Définit la boîte englobante réelle des pixels stockés dans le fichier. Le mode Percentage calculant une marge uniforme sur le bord le plus long (`ceil(percentage / 100 × max(width, height))`), un overscan de 10 % sur `1920x1080` ajoute `192 px` sur les quatre côtés, étendant la fenêtre de données à `2304x1464` avec une origine à `(-192, -192)`.

```
                    dataWindow (Limites réelles stockées : 2304 x 1464)
    ┌──────────────────────────────────────────────────────────────────┐
    │                                                                  │
    │  (-192, -192)                                                    │
    │         displayWindow (Résolution de livraison : 1920 x 1080)    │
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

Lors de l'importation dans les logiciels de compositing, le fichier s'alignera naturellement sur le format de livraison standard du projet, tandis que les pixels d'overscan à l'extérieur des limites du projet sont préservés dans la boîte englobante (Bounding Box, ou BBox) et restent accessibles pour les transformations.

## Limitations connues

- **Pas de rendu en temps réel dans la vue (Viewport)** — Il n'y a pas de rendu en temps réel dans la vue caméra en dehors des limites du cadre. L'overscan de la vue se limite à la ligne guide de cadre de sécurité extérieure.
- **Région de rendu exclusive** — L'activation de la région de rendu (Render Region) désactive le rendu d'overscan ainsi que les lignes guides de la vue.
- **Cycles uniquement** — Les moteurs de rendu non-Cycles ne prennent pas en charge cette fonctionnalité.
- **Une seule scène** — Plusieurs ViewLayers sont possibles dans une scène. Si le compositeur lance le rendu d’une seconde scène et que l’une des deux utilise Overscan, le rendu s’arrête avant le premier échantillon.

## Voir aussi

- [RNA Properties (API Reference)](/fr/industrial-cg-platform/api/rna-properties) — Les propriétés de l'API Python pour configurer l'overscan par script.
- [Guide d'installation](/fr/industrial-cg-platform/guide/installation) — Détails sur l'isolation du cache de shaders OptiX.

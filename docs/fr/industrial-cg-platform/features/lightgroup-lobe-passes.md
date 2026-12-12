---
title: Passes de lobes direct et indirect par Lightgroup dans Cycles
description: "Découvrez comment séparer les lobes diffus, brillants, de transmission et de volume pour des lightgroups individuels dans Blender Cycles pour un relighting précis dans Nuke."
cover: "/features/lightgroups.webp"
---
# Passes par lobe de lightgroup

<Badge type="tip" text="Publié" />

## Qu'est-ce que c'est ?

Les passes par lobe de lightgroup étendent le système de passes de lumière de Blender Cycles en décomposant chaque **lightgroup** (groupe de lumières) en ses composants d'éclairage individuels (lobes). Au lieu d'obtenir uniquement une passe de lightgroup combinée, vous pouvez désormais générer des passes séparées **diffuse**, **glossy**, **transmission** et **volume** pour chaque lightgroup, avec une séparation supplémentaire **directe** et **indirecte**.

Cela donne aux artistes lumière et aux compositeurs le même niveau de contrôle par lightgroup que Blender fournit déjà au niveau global, mais isolé pour chaque configuration d'éclairage.

## Pourquoi l'utiliser ?

- **Rééclairage précis** — Ajustez les contributions lumineuses individuelles par type de composant lors du compositing, et non plus seulement par intensité globale.
- **Répartition par lightgroup** — Voyez précisément comment chaque lightgroup contribue de manière indépendante à la diffusion, la brillance, la transmission et au volume.
- **Équilibre global** — La somme de toutes les passes par lobe de lightgroup se reconstruit parfaitement dans la passe de beauté combinée, permettant des allers-retours de compositing hautement fiables.
- **Éprouvé en production** — Validé sur des scènes de production réelles avec des types de lumière de zone (Area), de point, de spot et de soleil (Sun).

## Comment l'activer

1. Ouvrez **Propriétés > Propriétés du View Layer > Passes > Light Groups (Properties > View Layer Properties > Passes > Light Groups)**.
2. Créez vos groupes de lumières (lightgroups) comme d'habitude.
3. Développez **Light Pass AOVs** et cochez sa case d'en-tête pour activer la sortie des passes par lobe de lightgroup.
4. Sélectionnez les composants souhaités (`All`, `Combined`, `Direct`, `Indirect`) pour chaque lobe :
   - **Diffuse** (`All` / `Combined` / `Direct` / `Indirect`)
   - **Glossy** (`All` / `Combined` / `Direct` / `Indirect`)
   - **Transmission** (`All` / `Combined` / `Direct` / `Indirect`)
   - **Volume** (`All` / `Combined` / `Direct` / `Indirect`)

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/lightgroup-lobe-passes/view-layer-light-pass-aovs.webp" target="_blank" rel="noopener"><img src="/screenshots/lightgroup-lobe-passes/view-layer-light-pass-aovs.webp" alt="Propriétés du View Layer d’Industrial CG Platform montrant un Lightgroup et les contrôles Light Pass AOVs ouverts" loading="lazy"></a>
<figcaption>Interface native des propriétés du View Layer : ajoutez au moins un Light Group avant de configurer les AOV Combined, Direct et Indirect de chaque lobe pris en charge.</figcaption>
</figure>

## Convention de Nommage des Sorties

Chaque passe de lobe de lightgroup utilise des préfixes en minuscules selon ces modèles :

```
<lobe>_<NomLightgroup>                     # Passe de lobe combinée
<lobe>_<direct|indirect>_<NomLightgroup>   # Passe directe / indirecte séparée
```

Par exemple, avec un lightgroup nommé `key` :

| Nom de la passe | Contenu |
| --- | --- |
| `Combined_key` | Passe de lightgroup combinée standard |
| `diffuse_key` | Diffusion combinée des lumières `key` |
| `diffuse_direct_key` | Diffusion directe des lumières `key` |
| `diffuse_indirect_key` | Diffusion indirecte des lumières `key` |
| `glossy_key` | Brillance combinée des lumières `key` |
| `glossy_direct_key` | Brillance directe des lumières `key` |
| `glossy_indirect_key` | Brillance indirecte des lumières `key` |
| `transmission_key` | Transmission combinée des lumières `key` |
| `transmission_direct_key` | Transmission directe des lumières `key` |
| `transmission_indirect_key` | Transmission indirecte des lumières `key` |
| `volume_key` | Volume combiné (y compris le brouillard Atmosphere Volume) des lumières `key` |
| `volume_direct_key` | Volume direct (y compris le brouillard Atmosphere Volume) des lumières `key` |
| `volume_indirect_key` | Volume indirect des lumières `key` |

## Équilibre Global (Aggregate Balance)

Les passes de lobe sont conçues de telle sorte que :

```
Combined_<lg> ≈ Σ (Lobe_Direct_<lg> + Lobe_Indirect_<lg>)
```

Pour chaque groupe de lumières, cela signifie :

- **Les groupes de maillages émissifs** sont uniquement combinés par conception (pas de décomposition par lobe).
- **Les lumières finies** (zone, point, spot, soleil) sont entièrement reconstruites via leurs passes de lobe.
- **Les groupes de monde/environnement** écrivent correctement les passes de lobe même si `Background pass` et `Emission pass` sont désactivés dans le view layer.
- **Le brouillard environnemental (`Atmosphere Volume`)** route automatiquement la contribution atmosphérique de chaque lumière vers les passes `Combined_<lg>`, `volume_<lg>` et `volume_direct_<lg>` de son lightgroup.

## Flux de travail Compositeur & Nuke

### Dans le Compositeur Blender

1. Connectez un nœud **Render Layers**.
2. Chaque passe de lobe de lightgroup apparaît comme une prise de sortie séparée.
3. Utilisez les nœuds de compositeur standard pour ajuster les contributions individuelles des lobes.

### Dans Nuke

1. Importez l'EXR multicouche à l'aide d'un nœud `Read`.
2. Chaque passe de lobe de lightgroup apparaît comme un calque/canal séparé dans l'EXR.
3. Utilisez des nœuds `Shuffle` pour isoler et étalonner les contributions individuelles des lobes.
4. Additionnez-les à nouveau pour obtenir l'image finale rééclairée.

::: tip Outil recommandé : Auto Light Shuffle
Connecter manuellement des arbres `Shuffle` et `Merge` pour des dizaines de passes `<lobe>_<direct|indirect>_<lightgroup>` peut être fastidieux. Nous recommandons **[Auto Light Shuffle](/fr/auto-light-shuffle/)** ([GitHub](https://github.com/RolandVyens/auto-light-shuffle)) — un script Python open-source pour Nuke qui détecte automatiquement les AOV de lightgroups Blender depuis le nœud `Read` sélectionné (en priorisant les passes directes/indirectes, avec repli sur les passes de lobe ou `Combined_<light>`), construit un arbre `Merge` équilibré avec des nœuds `Backdrop` étiquetés, préserve l'alpha et reconstruit le Beauty en un clic.
:::

::: tip
Un contrôle de compositing utile : la somme de toutes les passes par lobe de lightgroup (plus les passes émissives combinées `Combined_<lg>`) doit correspondre de très près à la passe de beauté globale `rgba`.
:::

## Limites connues

- **Maillages émissifs** — Les groupes de lumières de maillage émissif restent uniquement combinés et ne sont pas divisés en lobes directs/indirects. C'est un choix de conception.
- **LPE arbitraire complet** — La prise en charge complète de la syntaxe des expressions de chemin de lumière (LPE) est un travail futur. Le système actuel fournit les divisions de lobe les plus fréquemment nécessaires.

## Voir Aussi

- [Auto Light Shuffle](/fr/auto-light-shuffle/) — Script Nuke automatique pour séparer et fusionner en couches les AOV de lightgroups et de lobes Blender.
- [Système de passes et AOV (API)](/fr/industrial-cg-platform/api/pass-system) — Architecture interne d'enregistrement et de lecture des passes.
- [Extensions du noyau Cycles (API)](/fr/industrial-cg-platform/api/cycles-kernel) — Données d'index de division de lightgroup au niveau du noyau.
- [Manuel Blender: Groupes de lumières](https://docs.blender.org/manual/en/latest/render/layers/passes.html) — Documentation standard sur les groupes de lumières dans Blender.

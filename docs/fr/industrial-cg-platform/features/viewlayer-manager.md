---
title: "Gestionnaire de ViewLayer"
description: "Le gestionnaire de ViewLayer est une fenêtre Qt/BQt autonome dans Industrial CG Platform pour gérer ViewLayers, passes de rendu, Shader AOVs, lightgroups et préréglages."
cover: "/features/viewlayer.webp"
---
# Gestionnaire de ViewLayer

<Badge type="tip" text="Publié" />

## Qu'est-ce que c'est ?

Le gestionnaire de ViewLayer (ViewLayer Manager) est une fenêtre d'outil dédiée basée sur Qt qui fournit une interface complète pour gérer les ViewLayers (calques de vue), les passes de rendu, les Shader AOVs, les groupes de lumières (lightgroups) et les contrôles AOV des passes de lumière Cycles — le tout depuis un seul panneau organisé, en dehors de l'éditeur de propriétés natif de Blender.

Il est construit sur [BQt](https://github.com/techartorg/bqt) et est fourni en tant qu'extension système (System Extension) Blender intégrée.

## Pourquoi l'utiliser ?

- **Gestion centralisée** — Tous les paramètres liés aux ViewLayers dans une seule fenêtre au lieu d'être dispersés dans de multiples onglets de propriétés.
- **Système de préréglages** — Enregistrez et appliquez des configurations de passes en tant que préréglages nommés sur plusieurs ViewLayers à la fois.
- **Opérations par lots** — Sélectionnez plusieurs ViewLayers dans la liste de gauche et appliquez-y des préréglages simultanément.
- **Affichage organisé des passes** — Les passes sont regroupées en catégories logiques : Données (Data), Lumière (Light), Shader et Effets/Utilitaires (Effects / Utility).
- **Interface multilingue** — L'interface du gestionnaire prend en charge les traductions en chinois simplifié, chinois traditionnel et français.

## Comment le Lancer

1. Regardez dans la barre d'en-tête en haut à droite de Blender, juste à côté du sélecteur `ViewLayer` natif.
2. Cliquez sur le bouton **ViewLayer Manager** (icône dédiée).
3. Le gestionnaire s'ouvre sous la forme d'une fenêtre Qt autonome.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/viewlayer-manager/manager-window.webp" target="_blank" rel="noopener"><img src="/screenshots/viewlayer-manager/manager-window.webp" alt="Fenêtre ViewLayer Manager d’Industrial CG Platform avec les ViewLayers Beauty, Characters et Environment" loading="lazy"></a>
<figcaption>Le gestionnaire autonome conserve la liste des ViewLayers à gauche, et regroupe à droite les réglages, les passes et la barre des préréglages du calque sélectionné.</figcaption>
</figure>

::: info
Au premier clic, l'extension d'exécution BQt intégrée est automatiquement activée pour la session en cours. Vous n'avez pas besoin d'activer manuellement des extensions dans les préférences.
:::

## Disposition de la Fenêtre du Gestionnaire

### Panneau Gauche — Liste des ViewLayers

- Répertorie tous les ViewLayers de la scène actuelle.
- Commutateur **Utiliser pour le rendu (Use For Rendering)** directement en ligne pour chaque ViewLayer.
- Boutons **Monter (Up)** / **Descendre (Down)** pour réordonner les ViewLayers.
- Prise en charge de la multi-sélection pour l'application de préréglages par lots.
- Créez, renommez et supprimez des ViewLayers directement.

### Panneau Droit — Volet de Détails

Modifie le ViewLayer actuellement sélectionné avec des sections pour :

#### Basic

Regroupe les réglages de base du ViewLayer : **Name**, **Use For Rendering**, **Deep** (étiquette volontairement conservée en anglais) et **Samples**.

#### Passes (Render Passes)

Organisé en sous-groupes natifs de Blender (pour Cycles) :

| Groupe | Contenu |
| --- | --- |
| **Données (Data)** | Combined, Z, Mist, Position, Normal, Vector, UV, Grease Pencil, Object Index, Material Index |
| **Lumière (Light)** | Diffuse (Direct/Indirect), Glossy (Direct/Indirect), Transmission (Direct/Indirect), Emission, Environment, Ambient Occlusion |
| **Shader** | Diffuse Color, Glossy Color, Transmission Color |
| **Effets / Utilitaires** | Volume Direct, Volume Indirect, Shadow Catcher |
| **Additional (Cycles)** | Passes Cycles détectées dynamiquement telles que `Atmosphere`, Denoising Data et Sample Count |

#### Cryptomatte

Section dédiée aux paramètres de passes Cryptomatte (disponible pour Eevee et Cycles).

#### Shader AOV

Liste à colonne unique pour gérer les entrées Shader AOV personnalisées.

#### Groupes de Lumières (Light Groups)

Gère les groupes de lumières affectés au ViewLayer actuel.

#### Passes de Lumière Cycles AOV (Cycles Light Pass AOVs)

Activez et configurez la sortie de passes par lobe de lightgroup (`All`, `Combined`, `Direct`, `Indirect`) :
- Diffuse (`All` / `Combined` / `Direct` / `Indirect`)
- Glossy (`All` / `Combined` / `Direct` / `Indirect`)
- Transmission (`All` / `Combined` / `Direct` / `Indirect`)
- Volume (`All` / `Combined` / `Direct` / `Indirect`)

### Barre d'outils des préréglages (Presets)

- **Save New** — Enregistre les paramètres de passes du ViewLayer actuel en tant que nouveau préréglage nommé.
- **Update** — Met à jour un préréglage existant avec les paramètres actuels.
- **Apply** — Applique un préréglage à tous les ViewLayers actuellement sélectionnés dans la liste de gauche.
- **Delete** — Supprime un préréglage.

Les préréglages sont stockés sous forme de fichiers JSON dans le répertoire local des ressources de l'extension Blender de l'utilisateur.

## Visibilité selon le Moteur de Rendu

Le gestionnaire affiche ou masque automatiquement des sections selon le moteur de rendu actif :

| Section | CYCLES | EEVEE |
| --- | --- | --- |
| Passes Eevee | ❌ | ✅ |
| Passes Cycles | ✅ | ❌ |
| Groupes de Lumières | ✅ | ❌ |
| Passes de Lumière Cycles AOV | ✅ | ❌ |
| Shader AOV | ✅ | ✅ |

## Écriture Directe (Live Write-Back)

Les modifications de propriétés dans le gestionnaire sont réécrites dans Blender **immédiatement** — il n'y a pas d'étape de validation manuelle pour l'édition normale. Le gestionnaire se synchronise automatiquement lorsqu'il est affiché et lorsqu'il reprend le focus système.

## Comportement Connu

- Le gestionnaire s'exécute comme une fenêtre Qt autonome de haut niveau (non intégrée à l'interface native de Blender).
- L'exécution de BQt peut journaliser `failed to get blender hwnd, creating new window` — c'est un comportement attendu dans le chemin du mode sécurisé, et non un échec de lancement.
- Les versions stables ciblent Windows x64 ; une préversion publique Linux Bêta (base Rocky Linux 8.10 / EL8) est disponible pour test et retours.

## Voir Aussi

- [Opérateurs Python (API)](/fr/industrial-cg-platform/api/python-operators) — Référence de l'opérateur `wm.blender_vfx_viewlayer_manager_show`.
- [Passes par lobe de lightgroup](/fr/industrial-cg-platform/features/lightgroup-lobe-passes) — Les passes par lobe contrôlées par la section Cycles Light Pass AOVs.
- [Manuel Blender: View Layers](https://docs.blender.org/manual/en/latest/render/layers/view_layer.html) — Documentation Blender standard sur les View Layers.

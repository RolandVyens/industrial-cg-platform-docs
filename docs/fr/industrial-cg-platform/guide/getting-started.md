---
title: "Premiers pas"
cover: /splash.webp
description: "Démarrez avec Industrial CG Platform, un fork VFX de Blender officiel pour studios, TD, éclairagistes et compositeurs, intégrant Deep EXR natif, EXR Overscan, passes par lobe, Shadow Color et ViewLayer Manager."
---
# Premiers pas

![Industrial CG Platform Splash](/splash.webp)

## Qu'est-ce qu'Industrial CG Platform ?

**Industrial CG Platform** est une distribution de production dérivée de Blender, axée sur les parties de la CG qui décident généralement si un plan peut survivre à un véritable pipeline VFX.

Il ne s'agit pas d'un fork Blender généraliste avec des ajouts aléatoires. C'est une plateforme Blender orientée production pour les studios VFX, les artistes, les directeurs techniques (TD), les développeurs de pipeline et les petites équipes qui ont besoin d'un comportement de rendu de style VFX directement dans une chaîne d'outils basée sur Blender.

Les versions candidates ajoutent [Atmosphere Volume](/fr/industrial-cg-platform/features/atmosphere-volume), [Light Motion Blur](/fr/industrial-cg-platform/features/light-motion-blur) et le [serveur MCP intégré](/fr/industrial-cg-platform/features/mcp-server). Consultez les [notes de version](/fr/industrial-cg-platform/releases/) du paquet téléchargé.

## À qui s'adresse-t-il ?

Industrial CG Platform est destiné aux :
- **Studios VFX** — qui souhaitent intégrer Blender dans leur pipeline de production.
- **Artistes d'éclairage** — qui ont besoin d'un contrôle plus poussé des passes.
- **Compositeurs** — qui ont besoin de meilleures données de rendu de Blender.
- **Directeurs Techniques (TD) et Développeurs de pipeline** — évaluant Blender pour un travail basé sur des plans.
- **Petits studios** — construisant un flux de travail VFX centré sur Blender.
- **Artistes techniques** — qui ont besoin de fonctionnalités au niveau du code source plutôt que de simples add-ons.

## Fonctionnalités Clés

| Fonctionnalité | Description |
| --- | --- |
| [Sortie Deep EXR](/fr/industrial-cg-platform/features/deep-exr) | Sortie de compositing profond native pour Cycles |
| [Brouillard lumineux atmosphérique](/fr/industrial-cg-platform/features/atmosphere-volume) | Diffusion atmosphérique rapide et faisceaux volumétriques avec Deep EXR et passes Volume par lightgroup |
| [Correctif Light Motion Blur](/fr/industrial-cg-platform/features/light-motion-blur) | Corrige l'absence de flou de mouvement des lumières dans Blender officiel (Point, Spot, Area, Sun) |
| [EXR Overscan](/fr/industrial-cg-platform/features/exr-overscan) | Préserve la displayWindow et étend la dataWindow pour le padding VFX en aval |
| [Passes par lobe de lightgroup](/fr/industrial-cg-platform/features/lightgroup-lobe-passes) | Passes divisées par lightgroup (diffus/glossy/transmission/volume) |
| [Couleur d'ombre](/fr/industrial-cg-platform/features/shadow-color) | Teinture artistique des ombres par lumière et par monde |
| [Gestionnaire de ViewLayer](/fr/industrial-cg-platform/features/viewlayer-manager) | Outil de gestion ViewLayer basé sur Qt avec préréglages |
| [Serveur MCP (`icp-blender-mcp`)](/fr/industrial-cg-platform/features/mcp-server) | Serveur MCP dédié avec API Python ICP intégrée, diagnostics et contrôle en direct/CLI |

## Comment diffère-t-il de Blender standard ?

- Travaillez sur une copie du `.blend` entre versions compatibles. Blender officiel ne dispose pas de certains nœuds ICP comme `Atmosphere Volume`. Le rendu peut changer et un nouvel enregistrement peut perdre des données. Conservez l’original ICP.
- **Mêmes noms d'exécutables** — L'exécutable s'appelle toujours `blender.exe` et utilise la même structure de répertoire de configuration.
- **Suffixe de branche** — Le titre de la fenêtre affiche `Blender <version> Industrial CG Platform` pour le distinguer de Blender standard.
- **Windows x64 stable + Linux Bêta** — Les versions stables actuelles sont distribuées en archives ZIP Windows x64. Une préversion publique Linux Bêta (base Rocky Linux 8.10 / EL8) est disponible pour tests et retours.

Pour le tableau comparatif complet, les raisons du fork et les cas où rester sur Blender officiel, consultez **[Industrial CG Platform vs Blender officiel](/fr/vs-stock-blender/)**.

## Prochaines Étapes

- [Workflow Blender vers Nuke](/fr/blender-to-nuke-workflow/) — Guide de production complet du rendu Cycles Deep EXR, Overscan et lobes de lightgroup jusqu'à Nuke.
- [Pipeline VFX Blender](/fr/blender-vfx-pipeline/) — Architecture studio, évaluation par rôle et liste de contrôle pilote pour adopter Industrial CG Platform.
- [Installation](/fr/industrial-cg-platform/guide/installation) — Télécharger et configurer la version.
- [Compilation depuis les sources](/fr/industrial-cg-platform/guide/building-from-source) — Compiler à partir du dépôt GitHub.
- [FAQ](/fr/industrial-cg-platform/guide/faq) — Questions fréquentes et réponses.

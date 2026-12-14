---
title: "Installation"
description: "Configuration requise et guide d'installation ZIP Windows x64 pour Industrial CG Platform, incluant la vérification SHA256, la configuration GPU OptiX et la coexistence avec Blender officiel."
---
# Installation

## Configuration Requise

| Composant | Configuration |
| --- | --- |
| **OS** | Windows 10/11 x64 |
| **GPU** | GPU NVIDIA RTX avec prise en charge OptiX (recommandé) |
| **Pilote GPU** | Pilote NVIDIA Game Ready ou Studio le plus récent |
| **RAM** | 16 Go minimum, 32 Go recommandés |
| **Disque** | Prévoyez 3 Go pour le ZIP et le dossier extrait, plus les caches et rendus. |

## Téléchargement

1. Rendez-vous sur la page des [GitHub Releases](https://github.com/RolandVyens/industrial-cg-platform/releases).
2. Téléchargez le fichier compressé `industrial-cg-platform-X.X.X.zip` le plus récent.
3. Exécutez `Get-FileHash -Algorithm SHA256 .\package.zip` dans PowerShell avec le vrai nom du fichier. Comparez le résultat à l’empreinte SHA-256 du même fichier sur GitHub si elle est disponible.

## Installation

1. Extrayez tout le ZIP dans un dossier accessible en écriture tel que `D:\Tools\IndustrialCGPlatform`.
2. Exécutez le fichier `blender.exe` à partir du dossier extrait.
3. Au premier lancement, vous devriez voir l'écran de démarrage personnalisé aux couleurs de **Industrial CG Platform**.

::: warning
Conservez l’arborescence du paquet. Dans la version intégrée, le dossier `mcp` doit rester à côté de `blender.exe`.
:::

## Vérifier l'Installation

Exécutez la commande suivante dans une invite de commande ou PowerShell dans le dossier d'installation pour valider la version :

```powershell
.\blender.exe --version
```

Sortie attendue :

```
Blender <version> Industrial CG Platform
```

## Configuration GPU

Pour activer le rendu matériel Cycles GPU avec NVIDIA :

1. Ouvrez **Édition > Préférences > Système (Edit > Preferences > System)**.
2. Sous **Périphériques de rendu Cycles (Cycles Render Devices)**, sélectionnez :
   - **OptiX** — Lancer de rayons accéléré matériellement sur les GPU RTX (fortement recommandé).
3. Cochez le GPU, puis sélectionnez **Cycles > Device > GPU Compute** dans les propriétés de rendu de la scène.

## Coexistence avec Blender standard

Industrial CG Platform utilise par défaut le même dossier de configuration utilisateur que Blender standard (`%APPDATA%\Blender Foundation\Blender\<major.minor>\`). Si vous préférez conserver des préférences utilisateur complètement distinctes :

- Utilisez `--factory-startup` pour une session temporaire avec les réglages d’usine.
- Pour une séparation durable, définissez un dossier `BLENDER_USER_RESOURCES` distinct avant le lancement.

## Isolation du cache de shaders OptiX

Afin d'éviter tout conflit de compilation ou état de cache obsolète entre Industrial CG Platform et les versions officielles de Blender, ce produit isole automatiquement son répertoire de cache Nvidia OptiX par défaut.

- **Chemin de cache par défaut** :
  `%LOCALAPPDATA%\IndustrialCGPlatform\Cache\OptiX`
- **Surcharge de l'environnement** : Si vous définissez la variable d'environnement système `OPTIX_CACHE_PATH`, elle remplacera le chemin par défaut du produit et restera prioritaire.

## Voir Aussi

- [Compilation depuis les sources](/fr/industrial-cg-platform/guide/building-from-source) — Compilez vous-même depuis le dépôt GitHub.
- [Manuel Blender: Installation sur Windows](https://docs.blender.org/manual/en/latest/getting_started/installing/windows.html) — Guide d'installation standard de Blender.

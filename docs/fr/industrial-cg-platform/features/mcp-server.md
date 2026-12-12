---
title: Serveur MCP Blender pour Industrial CG Platform (icp-blender-mcp)
description: "Connectez des assistants IA directement à Blender Industrial CG Platform grâce à icp-blender-mcp : documentation API Python ICP intégrée, diagnostics, contrôle TCP en direct et outils CLI."
cover: "/features/mcp-server.webp"
---
# Serveur MCP Industrial CG Platform (`icp-blender-mcp`)

<Badge type="tip" text="Publié" />

## Qu'est-ce que c'est

**Industrial CG Platform Blender MCP (`icp-blender-mcp`)** est un serveur Model Context Protocol (MCP) léger dédié à **Industrial CG Platform**, dérivé du projet officiel [blender_mcp](https://projects.blender.org/lab/blender_mcp) de Blender Lab sous licence **GNU GPL v3 ou ultérieure (`GPL-3.0-or-later`)**.

Il permet aux assistants IA compatibles MCP d'inspecter des scènes, de consulter la référence API Python d'Industrial CG Platform intégrée, de diagnostiquer les fonctionnalités ICP actives, d'exécuter du code Python, de naviguer dans l'interface Blender, de capturer des écrans et de lancer des rendus — en mode interactif en direct ou via CLI en arrière-plan.

```
MCP Client  <== MCP / stdio ==>  icp-blender-mcp  <== TCP socket ==>  Blender ICP Add-on
```

## Pourquoi l'utiliser

- **Connaissance native d'ICP** — Intègre la référence complète de l'API Python d'Industrial CG Platform (Deep EXR, EXR Overscan, brouillard lumineux atmosphérique `Atmosphere Volume`, Light Motion Blur, Shadow Color et passes par lobe de lightgroup) ainsi que des instructions LLM dédiées (`prompts.yml`).
- **Diagnostics ICP intégrés** — Fournit `get_icp_environment_info` (en direct) et `get_icp_environment_info_for_cli` (arrière-plan) pour vérifier le runtime Industrial CG Platform connecté, les capacités disponibles, bQt et les réglages actifs de la scène.
- **Modes interactif et CLI sans interface** — Se connecte via socket TCP local à une fenêtre Blender ouverte ou exécute les outils `*_for_cli` en arrière-plan via `BLENDER_PATH`.
- **Architecture légère et maintenable** — Conception minimale en deux composants (paquet Python MCP + extension Blender intégrée) avec intervalles de scrutation configurables, démarrage automatique facultatif et protection contre les connexions bloquées.

## Installation et configuration

### 1. Installer le paquet serveur MCP

Nécessite Python 3.10 ou supérieur :

```sh
pip install git+https://github.com/RolandVyens/industrial-cg-platform-mcp.git#subdirectory=mcp
```

Ou depuis un clone local de [industrial-cg-platform-mcp](https://github.com/RolandVyens/industrial-cg-platform-mcp) :

```sh
pip install ./mcp
```

Cela installe le point d'entrée en ligne de commande `icp-blender-mcp`.

### 2. Activer l'extension Blender

1. Ouvrez Industrial CG Platform (l'add-on **MCP (Industrial CG Platform)** est inclus dans les versions ou installable depuis `addon/blender_mcp_addon/`).
2. Activez **MCP (Industrial CG Platform)** dans **Edit > Preferences > Add-ons** (assurez-vous que **Online Access** est autorisé ou lancez Blender avec `--online-mode`).
3. Configurez **Host**, **Port**, les intervalles de scrutation et **Auto-Start** dans les préférences de l'add-on, puis démarrez le serveur.

### 3. Configurer votre client MCP

Configurez votre client MCP pour lancer `icp-blender-mcp` sur stdio. Pour les outils en arrière-plan `*_for_cli`, définissez `BLENDER_PATH` vers l'exécutable `blender.exe` (ou binaire Linux `blender`) d'Industrial CG Platform :

```json
{
  "mcpServers": {
    "icp-blender-mcp": {
      "command": "icp-blender-mcp",
      "env": {
        "BLENDER_PATH": "C:/path/to/industrial-cg-platform/blender.exe"
      }
    }
  }
}
```

## Outils MCP disponibles

| Catégorie | Outils | Rôle |
| --- | --- | --- |
| **Diagnostics ICP** | `get_icp_environment_info`, `get_icp_environment_info_for_cli` | Inspecte le runtime Industrial CG Platform connecté, les capacités ICP disponibles (Deep EXR, EXR Overscan, Atmosphere Volume, Light Motion Blur, Shadow Color, Lightgroup Lobe Passes, bQt) et les paramètres actifs de la scène. |
| **Exécution Python** | `execute_blender_code`, `execute_blender_code_for_cli` | Exécute du code Python dans l'instance Blender connectée ou dans un processus Blender en arrière-plan. |
| **Recherche API et manuel** | `get_python_api_docs`, `search_api_docs`, `search_manual_docs` | Interroge et recherche en texte intégral la référence API Python d'Industrial CG Platform et le manuel Blender intégrés. |
| **Inspection scène et fichier** | `get_objects_summary`, `get_object_detail_summary`, `get_blendfile_summary_datablocks*`, `get_blendfile_summary_missing_files*`, `get_blendfile_summary_of_linked_libraries*`, `get_blendfile_summary_path_info*`, `get_blendfile_summary_usage_guess*` | Inspecte la hiérarchie des collections/objets, les blocs de données, les fichiers externes manquants, les bibliothèques liées et les métadonnées (en direct et `*_for_cli`). |
| **Navigation UI et captures** | `jump_to_tab_by_name`, `jump_to_tab_by_space_type`, `jump_to_view3d_object_by_name`, `jump_to_view3d_object_data_by_name`, `get_screenshot_of_area_as_image`, `get_screenshot_of_window_as_image`, `get_screenshot_of_window_as_json` | Change d'espace de travail ou focalise la vue 3D et capture des images PNG ou la structure JSON de la fenêtre Blender. |
| **Rendu** | `render_thumbnail_to_path`, `render_viewport_to_path` | Rend rapidement une miniature basse résolution ou la scène actuelle vers un fichier. |

## Limitations connues

- **Réponses différées en mode arrière-plan** — Les réponses différées ne sont prises en charge que par le serveur TCP de l'add-on interactif ; le mode CLI en arrière-plan (`*_for_cli`) s'exécute de façon synchrone.
- **Autorisation réseau local** — L'add-on Blender exécute un serveur socket TCP local et nécessite l'autorisation Online Access de Blender (ou `--online-mode`).

## Voir aussi

- [industrial-cg-platform-mcp sur GitHub](https://github.com/RolandVyens/industrial-cg-platform-mcp) — Dépôt source, add-on et liste complète des outils.
- [Propriétés RNA (API)](/fr/industrial-cg-platform/api/rna-properties) — Référence des propriétés Python/RNA d'Industrial CG Platform.
- [Opérateurs Python (API)](/fr/industrial-cg-platform/api/python-operators) — Opérateurs Python de la plateforme et utilitaires bQt.

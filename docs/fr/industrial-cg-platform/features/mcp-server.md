---
title: Serveur MCP Blender pour Industrial CG Platform (icp-blender-mcp)
description: "Connectez un client MCP au serveur intégré à Industrial CG Platform et vérifiez la version de Blender et la scène active."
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

- **Recherche** — Consultez les propriétés Python et le manuel de Blender avant de lancer un script.
- **Diagnostics ICP intégrés** — Fournit `get_icp_environment_info` (en direct) et `get_icp_environment_info_for_cli` (arrière-plan) pour vérifier le runtime Industrial CG Platform connecté, les capacités disponibles, bQt et les réglages actifs de la scène.
- **Modes interactif et CLI sans interface** — Se connecte via socket TCP local à une fenêtre Blender ouverte ou exécute les outils `*_for_cli` en arrière-plan via `BLENDER_PATH`.
- **Serveur intégré** — Le paquet contient la passerelle, le serveur et ses dépendances Python. Aucune installation avec `pip` n’est nécessaire.

## Installation et configuration

### Menu `MCP` de la barre supérieure

Ouvrez le menu **MCP** à côté de **Help** dans la barre supérieure de Blender pour vérifier l'état de la passerelle ou accéder directement à la configuration. Si le menu manque, consultez les [notes de version](/fr/industrial-cg-platform/releases/) de votre build.

<figure class="doc-screenshot">
<a href="/screenshots/mcp-server/topbar-mcp-menu.webp" target="_blank" rel="noopener"><img src="/screenshots/mcp-server/topbar-mcp-menu.webp" alt="Menu déroulant MCP ouvert dans la barre supérieure de Blender affichant Bridge listening, Stop Bridge, Configure, Add to AI, Copy Configuration, Check Connection et MCP Help" loading="lazy"></a>
<figcaption>Le menu MCP de la barre supérieure offre le démarrage/arrêt rapide de la passerelle, l'ajout aux clients IA, la copie de configuration et le test de connexion.</figcaption>
</figure>

- **État de la passerelle (`Bridge listening` / `Bridge stopped`)** — Indique si la passerelle TCP locale de Blender est active.
- **`Start Bridge` / `Stop Bridge`** — Démarre ou arrête directement la passerelle sans ouvrir la fenêtre de configuration.
- **`Configure...`** — Ouvre la fenêtre Qt autonome de configuration **MCP**.
- **`Add to AI`** — Sous-menu rapide pour ajouter ou mettre à jour l'entrée MCP pour **Claude Desktop**, **Cursor**, **VS Code** ou **Codex**.
- **`Copy Configuration`** — Copie la configuration prête à coller pointant vers le serveur intégré de cette installation.
- **`Check Connection`** — Vérifie que le serveur MCP intégré communique bien avec la passerelle Blender active.
- **`MCP Help`** — Ouvre la documentation du dépôt `industrial-cg-platform-mcp`.

### Fenêtre de configuration MCP

Cliquer sur **MCP > Configure...** ouvre une boîte de dialogue Qt dédiée à la gestion de la passerelle et des clients IA.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/mcp-server/mcp-config-window.webp" target="_blank" rel="noopener"><img src="/screenshots/mcp-server/mcp-config-window.webp" alt="Fenêtre Qt de configuration MCP d'Industrial CG Platform affichant Listening on localhost:9877, Host, Port, Auto Start, Advanced, la liste AI Clients avec Add/Update et Copy Config, et Check Connection" loading="lazy"></a>
<figcaption>La fenêtre autonome MCP regroupe l'état de la passerelle, les réglages Host/Port, Auto Start, les paramètres Advanced et l'enregistrement des clients en un clic.</figcaption>
</figure>

- **État et bouton Start / Stop** — La barre supérieure affiche l'adresse d'écoute (`Listening on localhost:9877` ou `Bridge stopped`) et le bouton **Start / Stop**. Fermer la fenêtre laisse la passerelle active.
- **Host, Port et Auto Start** — Conservez **Host** en local (`localhost` / `127.0.0.1`) ; le **Port** par défaut est `9877` (`1024–65535`). Cliquez sur **Stop** avant de modifier Host ou Port. Activez **Auto Start** pour lancer automatiquement la passerelle au démarrage de Blender.
- **Advanced** — Déplie les intervalles (`Auto Start Delay`, `Timer Interval`, `Idle Delay`, `Timer Interval Idle`) et l'option **Log** pour le diagnostic.
- **AI Clients (`Configuration only`)** — Affiche l'état détecté (`Not configured`, `Configured`, `Update required`) pour **Claude Desktop**, **Cursor**, **VS Code** et **Codex**. Cliquez sur **Add** ou **Update** pour écrire automatiquement les chemins de ce build, ou sur **Copy Config** pour une installation manuelle. Relancez **Update** après avoir déplacé le dossier d'installation.
- **Barre inférieure** — **Check Connection** teste le serveur intégré et la passerelle Blender, **Help** affiche l'aide intégrée et **Close** ferme la fenêtre.

### Étapes de connexion d'un client

1. Dans Blender, ouvrez **Edit > Preferences > System** et activez **Online Access** (ou lancez Blender avec `--online-mode`) afin d'autoriser la passerelle TCP locale.
2. Ouvrez **MCP > Configure...** dans la barre supérieure, vérifiez que **Host** est local (`localhost`) et **Port** sur `9877`, puis cliquez sur **Start** jusqu'à afficher `Listening on localhost:9877`.
3. Sous **AI Clients**, cliquez sur **Add** (ou **Update**) pour Claude Desktop, Cursor, VS Code Copilot local ou Codex. Pour un autre client ou une configuration manuelle, utilisez **Copy Config** (ou **MCP > Copy Configuration**).
4. Rechargez le client IA et vérifiez les autorisations demandées. Réservez l'accès aux clients de confiance pouvant exécuter du Python et lire les fichiers du projet.

### Vérifier la connexion

**Check Connection** teste uniquement le serveur intégré et la passerelle Blender : la présence d'une configuration ne garantit pas que le client externe est connecté. Appelez `get_icp_environment_info` depuis le client pour vérifier la version et la scène active. Si plusieurs instances Blender tournent en parallèle, attribuez un **Port** distinct à chaque passerelle et mettez à jour le client correspondant.

### Fichiers en arrière-plan

Passez le chemin du fichier `.blend` enregistré à `get_icp_environment_info_for_cli`. Le lanceur intégré définit `BLENDER_PATH`. Si le même fichier est ouvert et modifié, un instantané temporaire peut servir à la lecture. Des modifications Python peuvent laisser `bpy.data.is_dirty` à faux. Enregistrez une copie ou vérifiez la scène active si ces changements sont importants.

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

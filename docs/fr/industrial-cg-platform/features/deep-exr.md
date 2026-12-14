---
title: Comment générer un rendu Deep EXR natif dans Blender Cycles pour Nuke
description: "Produisez des Deep EXR dans Blender Cycles pour Nuke, choisissez la couleur ou l’alpha seul et réglez les tolérances de fusion."
cover: "/features/deep-exr.webp"
---
# Sortie Deep EXR

<Badge type="tip" text="Publié" />

## Qu'est-ce que c'est ?

Un EXR plat conserve une valeur par canal et par pixel. Un Deep EXR peut y conserver plusieurs échantillons, avec une profondeur avant (`Z`), arrière (`ZBack`) et une opacité. Nuke peut ainsi insérer un élément à la profondeur voulue.

Industrial CG Platform ajoute une prise en charge native de la sortie Deep EXR à Blender Cycles, permettant d'écrire des données de compositing profond directement depuis Blender sans aucun outil de conversion externe.

## Pourquoi l'utiliser ?

- **Compositing en profondeur** — Assemblez les éléments avec `DeepMerge` et vérifiez le résultat avec `DeepToImage`.
- **Intervalles** — Les volumes finis conservent leurs intervalles. La contribution restante du World Volume infini est stockée dans un échantillon lointain.
- **Volumes** — Le CPU et NVIDIA RTX OptiX prennent en charge les volumes d’objets et le World Volume natif. La version candidate prend aussi en charge [Atmosphere Volume](/fr/industrial-cg-platform/features/atmosphere-volume).
- **Sortie directe et compositeur** — Fonctionne à la fois comme sortie de rendu de scène directe et via le nœud de sortie de fichier du compositeur Blender.

## Choisir un mode de sortie

Deep EXR est activé automatiquement lorsque la sortie de scène ou un nœud File Output du compositeur utilise le format `Deep EXR`. Il n’existe aucun interrupteur Deep Output séparé à activer.

### Option A : sortie directe de la scène

Utilisez cette méthode lorsque le rendu doit écrire directement un seul Deep EXR depuis les réglages de sortie de la scène.

1. Ouvrez **Output Properties > Output** et activez **Save Output**. Les options de format sont grisées si une extension l’a désactivé.
2. Choisissez **Media Type > Image**, puis **File Format > Deep EXR**.
3. Configurez les canaux, la profondeur de couleur, le codec et les tolérances de fusion dans le même panneau.
4. Définissez le chemin et lancez le rendu de l’animation.

<figure class="doc-screenshot doc-screenshot--compact">
<a href="/screenshots/deep-exr/output-format-menu.webp" target="_blank" rel="noopener"><img src="/screenshots/deep-exr/output-format-menu.webp" alt="Menu du format de fichier dans les propriétés de sortie de Blender avec Deep EXR sélectionné" loading="lazy"></a>
<figcaption>Sélectionnez Deep EXR dans le menu du format de fichier des propriétés de sortie. Cliquez sur l’image pour l’afficher en taille réelle.</figcaption>
</figure>

<figure class="doc-screenshot">
<a href="/screenshots/deep-exr/output-format-settings.webp" target="_blank" rel="noopener"><img src="/screenshots/deep-exr/output-format-settings.webp" alt="Réglages de sortie Deep EXR montrant les canaux, la profondeur, le codec et les tolérances de fusion" loading="lazy"></a>
<figcaption>Tous les contrôles affichés ici appartiennent au panneau Sortie de la scène. Les valeurs sont données à titre d’exemple.</figcaption>
</figure>

#### Contrôles du panneau Sortie

| Contrôle | Effet | Conseil pour débuter |
| --- | --- | --- |
| **Format de fichier** | Sélectionne la sortie Deep EXR native et active automatiquement le rendu Deep. | Choisissez `Deep EXR`. |
| **Color** | Choisissez `RGBA` pour la couleur et l’opacité. | Pour l’alpha seul, utilisez la connexion du compositeur ci-dessous. |
| **Profondeur de couleur** | Contrôle uniquement le stockage RGBA. `16 bits` utilise le half-float et `32 bits` le full-float ; `Z` et `ZBack` restent toujours en flottant 32 bits. | 16 bits réduit la sortie ; 32 bits préserve davantage les couleurs et l’alpha. |
| **Codec** | Compresse le fichier Deep EXR. Deep EXR prend en charge None, RLE et ZIPS. | `ZIPS` est le choix général sans perte. |
| **Tolérance de fusion Deep** | Seuil de distance en profondeur pour fusionner les échantillons de surface ou de volume compatibles, indépendamment de la différence alpha. `0` désactive la compression par profondeur. | Valeur par défaut `0.010` ; une valeur plus petite conserve plus d’échantillons distincts. |
| **Tolérance de fusion Alpha** | Seuil d’écart alpha local (dans le voisinage de profondeur projeté), évalué indépendamment de la tolérance de profondeur. `0` désactive la compression par alpha. | Valeur par défaut `0.010` ; une valeur plus petite préserve davantage les détails d’opacité. |

Une tolérance à `0` désactive uniquement la règle correspondante. Même avec deux zéros, la précision des canaux et la suppression des échantillons entièrement nuls après encodage peuvent influer sur le résultat. Un échantillon coloré d’alpha nul est conservé.

### Option B : sortie de fichier du compositeur

Utilisez cette méthode lorsque le compositeur doit contrôler le chemin, le nom ou les entrées d’image.

1. Ajoutez un nœud **File Output** dans le compositeur.
2. Dans **Node Format**, choisissez `Image`, puis définissez le **Format de fichier** sur `Deep EXR`.
3. Configurez la profondeur de couleur, le codec et les tolérances propres au nœud.
4. Pour chaque ViewLayer, reliez directement une seule sortie de `Render Layers` à un nœud `File Output` actif au format `Deep EXR`. Choisissez `Image` pour RGBA, Z et ZBack ou `Alpha` pour A, Z et ZBack. Pour les deux, séparez les nœuds et les chemins. Réservez le débruitage et l’étalonnage à une branche 2D distincte.

<figure class="doc-screenshot doc-screenshot--wide">
<a href="/screenshots/deep-exr/compositor-file-output.webp" target="_blank" rel="noopener"><img src="/screenshots/deep-exr/compositor-file-output.webp" alt="Nœud File Output du compositeur Blender configuré pour écrire un Deep EXR" loading="lazy"></a>
<figcaption>Le nœud File Output du compositeur possède ses propres panneaux Node Format, Images et Output Paths.</figcaption>
</figure>

#### Panneaux du nœud File Output

- **Node Format** — Contient le format Deep EXR, la profondeur de couleur, le codec et les tolérances propres au nœud.
- **Images** — Ne branchez qu’une entrée par nœud Deep.
- **Output Paths** — Contrôle la destination et le nom des fichiers du nœud.

Le nœud File Output conserve ses propres réglages de format. Modifier le panneau Sortie de la scène ne configure pas ce nœud.

## Modes de couleur Deep (Simple vs Physical)

Sous **Propriétés de rendu > Performance > Deep (Render Properties > Performance > Deep)**, Cycles propose l'option **Simple Mode** (partagée entre Surface et Volume) :

- **Mode Simple (Activé par défaut)** — Distribue la couleur Beauty finale non débruitée sur les échantillons Deep afin de réduire le coût de capture et de stockage des couleurs.
- **Mode Physical (Désactivé)** — Décochez **Simple Mode** pour passer en mode Physical, qui enregistre les contributions de couleur natives à leurs profondeurs correspondantes.

<figure class="doc-screenshot doc-screenshot--compact">
<a href="/screenshots/deep-exr/deep-simple-mode.webp" target="_blank" rel="noopener"><img src="/screenshots/deep-exr/deep-simple-mode.webp" alt="Panneau Performance Deep des propriétés de rendu Blender affichant Simple Mode activé" loading="lazy"></a>
<figcaption>Propriétés de rendu > Performance > Deep > Simple Mode. Activé par défaut (mode Simple) ; décochez pour passer en mode Physical.</figcaption>
</figure>

## Réglages de mémoire du rendu

Ces contrôles sont séparés des deux emplacements de format précédents. Avec Cycles, ouvrez **Propriétés de rendu > Performance > Memory (Render Properties > Performance > Memory)**.

| Contrôle | Effet | Défaut |
| --- | --- | --- |
| **Tile Size** | Définit la dimension de tuile demandée pour le rendu haute résolution. | 2048 px |
| **Deep Tile Budget** | Limite la mémoire de travail Deep par périphérique de rendu (en MiB). Cycles réduit si nécessaire la taille de tuile effective pour respecter ce budget. `0` supprime ce quota (les limites mémoire hôte et GPU restent applicables). | 1024 MiB |

Deep Tile Budget est une limite de mémoire, pas un réglage de qualité Deep. Il ne réduit pas directement la précision de profondeur et ne fusionne pas les échantillons.

<figure class="doc-screenshot doc-screenshot--compact">
<a href="/screenshots/deep-exr/deep-tile-budget.webp" target="_blank" rel="noopener"><img src="/screenshots/deep-exr/deep-tile-budget.webp" alt="Panneau Memory de Blender Cycles avec les réglages Tile Size et Deep Tile Budget" loading="lazy"></a>
<figcaption>Ces contrôles se trouvent dans Propriétés de rendu > Performance > Memory. Les valeurs affichées sont des exemples, pas les valeurs par défaut.</figcaption>
</figure>

## Flux de travail Nuke

1. Rendez vos calques de scène avec la sortie Deep EXR activée.
2. Importez les fichiers `.exr` dans Nuke en utilisant des nœuds `DeepRead`.
3. Utilisez `DeepMerge` pour composer les calques en fonction de la profondeur.
4. Utilisez `DeepToImage` pour aplatir les données profondes en une image standard.

::: tip
Pour de meilleurs résultats, rendez chaque élément CG majeur (personnages, décors, effets) sous forme de calques Deep EXR séparés et fusionnez-les dans Nuke.
:::

## Limites connues

- **Reconstruction des métadonnées** — La reconstruction complète des métadonnées profondes est un travail futur et ne fait pas partie de la version de référence actuelle.
- **Utilisation de la mémoire** — La sortie profonde stocke beaucoup plus de données que l'EXR plat. Utilisez le paramètre Deep Tile Budget pour contrôler ce compromis.

## Travaux futurs

- Reconstruction des métadonnées pour des métadonnées de compositing en aval plus complètes.

## Voir Aussi

- [Système de passes et AOV (API)](/fr/industrial-cg-platform/api/pass-system) — Comment les passes profondes sont enregistrées en interne.
- [Manuel Blender: Propriétés de sortie](https://docs.blender.org/manual/en/latest/render/output/properties/output.html) — Paramètres de sortie standard de Blender.

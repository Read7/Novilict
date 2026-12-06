# Novilict

[中文](README.zh.md) · [English](../README.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md)

Novilict apprend des profils d’écriture portables à partir de textes d’exemple, puis les applique à de nouveaux écrits. Ses 29 spécialistes couvrent notamment la fiction, la critique de cinéma et les rapports administratifs. La CLI fait appel à Codex pour analyser, rédiger et relire.

## Démarrage

Utilisez Node.js 22.18 ou une version ultérieure et connectez-vous à la CLI de Codex. Aucune dépendance npm à installer.

```sh
git clone https://github.com/Read7/Novilict.git
cd Novilict
node bin/novilict.mjs --help
```

## Démarrer avec l’IA en trois étapes

Utilisez un assistant ayant accès au terminal et aux fichiers locaux. Copiez chaque instruction séparément, puis adaptez les chemins, le nom du profil et les consignes de rédaction.

### 1. Installer Novilict

```text
Installe Novilict. Clone https://github.com/Read7/Novilict.git dans un dossier local ou utilise la copie existante. Vérifie la présence de AGENTS.md, bin/novilict.mjs et workflows/novilict.json. À la racine du dépôt, exécute `node bin/novilict.mjs --help`, puis indique le dossier d’installation.
```

### 2. Lire les exemples et apprendre un profil

```text
Lis le fichier AGENTS.md de Novilict. Analyse le fichier indiqué par ./samples ou tous les fichiers compatibles si ce chemin désigne un dossier. Lance l’apprentissage pour créer un profil d’auteur nommé demo et confirme qu’il est disponible.
```

### 3. Rédiger avec le profil

```text
Utilise Novilict et le profil demo pour écrire un script vidéo d’environ 1 500 mots. Appuie-toi sur ./notes.md, respecte [consignes de rédaction] et consulte les références web fournies [URL facultatives]. Lance la rédaction et donne le chemin du fichier final.
```

## Exemples en ligne de commande

```sh
node bin/novilict.mjs agents
node bin/novilict.mjs learn ./samples --name demo
node bin/novilict.mjs write --persona demo --material ./notes.md --type video --words 1500
node bin/novilict.mjs persona list
node bin/novilict.mjs persona export demo ./demo.json
node bin/novilict.mjs persona import ./shared-persona.json
```

`learn` accepte les fichiers UTF-8 `.md`, `.markdown` et `.txt` et parcourt les dossiers de manière récursive. `NOVILICT_CODEX` sélectionne l’exécutable Codex et `NOVILICT_RUNNER` permet de connecter une autre commande de modèle. La CLI affiche le chemin du résultat à la fin.

## Structure du dépôt

- Point d’entrée de la CLI · [bin/](../bin/)
- Appels au modèle, apprentissage, rédaction, analyse et transfert de profils · [scripts/](../scripts/)
- 29 spécialistes par genre et leurs compétences · [agents/](../agents/) · [skills/](../skills/)
- Configuration des flux et de l’analyse · [workflows/](../workflows/) · [config/](../config/)
- Tests et format d’échange des profils · [tests/](../tests/) · [docs/](../docs/)

## Données privées

Les données sont stockées par défaut dans `.novilict/` sous votre dossier personnel. `NOVILICT_DATA_DIR` permet de choisir un autre emplacement hors du dépôt. `learning/` contient les copies des échantillons et les analyses, `personas/` les profils versionnés, `jobs/` les résultats intermédiaires et `products/` les textes finaux. Le modèle reçoit les textes nécessaires à la tâche. Pour partager un profil, exportez-le séparément au format JSON.

## Licence

[MIT](../LICENSE)

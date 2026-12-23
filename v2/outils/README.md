# Chaîne de production de contenu

Ce dossier est **hors production** : il n'est jamais servi au navigateur.
Il fait partie de l'outillage du dépôt, pas de l'application.

## Point d'entrée unique

```bash
python -m outils.duc_cli <commande> [options]
```

| Commande | Rôle |
|---|---|
| `controler` | Contrôle un lot entrant, sans rien écrire. |
| `importer` | Contrôle un lot entrant, puis l'intègre (fusion, jamais remplacement). |
| `compiler` | Vérifie le catalogue livré et écrit le manifeste. |
| `migrer` | Rejoue la migration du catalogue V1 vers le catalogue V2. |
| `auditer` | Contrôles de qualité du catalogue livré, rapport non destructif. |

## Installation

```bash
python -m venv .venv
. .venv/bin/activate
pip install -r outils/requirements.txt
```

Les deux bibliothèques `jsonschema` et `ftfy` sont déclarées dans
`requirements.txt`. Si elles ne sont pas installées, la chaîne fonctionne
malgré tout : `validateur_schema.py` bascule sur un validateur JSON Schema
intégré (sous-ensemble des mots-clés utilisés par les schémas du catalogue)
et `validateur_lot.py` applique une réparation de mojibake équivalente.
C'est ce mode *hors ligne* qui est utilisé par les tests du pipeline, pour
que ceux-ci n'aient besoin d'aucun accès réseau.

## Règles non négociables

1. `data/catalogue/` est **versionné**. Aucune commande ne remplace un
   fichier de domaine : la compilation **fusionne**, elle n'écrit que le
   manifeste.
2. Toute écriture est **atomique** : fichier temporaire puis remplacement.
3. Un contrôle bloquant fait échouer la commande ; **aucun fichier** n'est
   alors modifié.
4. Un identifiant retiré est inscrit dans `data/catalogue/reserved-ids.json`,
   dans la version qui le retire. Il n'est jamais réattribué.
5. Les chemins sont relatifs au dépôt : la chaîne est rejouable depuis le
   seul dépôt, sans dossier local absent.

## Exemple

```bash
python -m outils.duc_cli controler outils/lots/source/ELEC-001.json \
    --domaine electrotechnique
python -m outils.duc_cli compiler
python -m outils.duc_cli auditer --rapport outils/rapports/audit.json
```

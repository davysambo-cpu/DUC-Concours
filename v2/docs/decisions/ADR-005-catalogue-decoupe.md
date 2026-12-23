# ADR-005 — Le catalogue est découpé par domaine

- **Statut** : accepté
- **Date** : 2026
- **Exigences** : `DUC-V2-062`, `DUC-V2-183`, `DUC-V2-190`, `DUC-V2-191`

## Contexte

La V1 livre un seul fichier `questions_prod.json` de 814 Ko, plus une
archive `questions_prod_backup.json` de 2 550 questions jamais utilisée en
production. Le catalogue est donc à la fois trop gros pour être chargé
d'un bloc et impossible à faire évoluer sans toucher à tout.

Le manifeste PWA demande aussi une comparaison de version avant
téléchargement : il faut donc savoir **quelle partie** a changé.

## Décision

**Le catalogue est découpé en 15 fichiers de domaine, versionnés dans le
dépôt, et décrit par un manifeste.**

```
data/catalogue/
├── catalogue.manifest.json    version, compte, empreintes par domaine, date
├── mathematiques.json         … 15 fichiers de domaine
├── …
├── reserved-ids.json          identifiants retirés, à ne jamais réattribuer
└── lots/                      lots intégrés, avec leur trace de relecture
```

Règles associées :

1. **`data/catalogue/` est un artefact de build versionné.** La compilation
   **fusionne** ; elle ne remplace jamais un fichier de domaine.
2. **Le manifeste porte une empreinte par domaine.** Le client ne
   télécharge que les domaines dont l'empreinte a changé.
3. **Un domaine qui échoue au téléchargement conserve sa version locale.**
   L'échec d'un domaine n'empêche pas l'utilisation du reste du catalogue.
4. **L'équilibre des bonnes réponses est vérifié à la compilation** : l'écart
   entre l'indice le plus et le moins fréquent doit rester ≤ 1 pour 1 000
   questions.
5. **Un identifiant retiré est inscrit dans `reserved-ids.json`**, dans la
   version qui le retire. Il n'est jamais réattribué.

## Conséquences

### Positives

- **Chargement proportionnel.** Un candidat qui ne révise qu'une matière ne
  télécharge que le ou les fichiers correspondants.
- **Évolution locale.** Ajouter un lot d'électrotechnique ne modifie que
  `electrotechnique.json` et le manifeste. Le diff Git reste lisible.
- **Traçabilité.** `reserved-ids.json` dit pourquoi 106 questions ont été
  retirées et lesquelles ne doivent jamais revenir.
- **Contrôle fin.** Un contrôle bloquant dans un domaine n'empêche pas la
  publication des autres.

### Négatives

- **Le manifeste devient un point de cohérence.** Il faut le recompiler
  après chaque modification du catalogue ; sans cela, le client peut servir
  un mélange incohérent.
- **Un domaine vide est un cas particulier.** Les domaines techniques du
  parcours énergie sont aujourd'hui vides : ils sont conservés pour que la
  structure reste stable quand le contenu arrivera.
- **Le comptage devient global.** Les contrôles d'équilibre et de doublons
  portent sur l'ensemble, pas sur un fichier.

## Points de vigilance

- Le seuil minimal de publication est de 1 000 questions. En dessous, la
  compilation exige `--force-explicite` avec une raison.
- La compilation est **atomique** : en cas d'échec, aucun fichier n'est
  écrit, y compris le manifeste.
- `catalogue.manifest.json` est servie avec une politique de cache courte ;
  les fichiers de domaine avec `max-age=300, must-revalidate`, pour que le
  *stale-while-revalidate* du service worker ait du sens.

## Vérification

- `tests/test-catalogue.test.js` vérifie la présence des 15 fichiers, la
  cohérence des comptes avec le manifeste, l'équilibre et l'absence de
  doublon de contenu.
- `tests/test-schemas.test.js` valide l'intégralité du catalogue contre le
  schéma, sans exception.
- `outils/commandes/auditer_catalogue.py` produit le rapport de qualité
  (0 problème sur le catalogue livré).

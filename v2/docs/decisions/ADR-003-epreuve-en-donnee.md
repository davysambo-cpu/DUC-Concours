# ADR-003 — Les plans d'épreuve sont des données

- **Statut** : accepté
- **Date** : 2026
- **Exigences** : `DUC-V2-007`, `DUC-V2-008`

## Contexte

La V1 décrit ses épreuves dans `constants.js` : des objets JavaScript
écrits à la main dans le code. Chaque modification d'un plan — une durée, un
quota, une répartition — exige de toucher au code applicatif et de
redéployer.

Cela pose deux problèmes. Le premier estOperational : la production
pédagogique et la production de code se mélangent. Le second est
conceptuel : un plan d'épreuve est une **donnée** décrivant un examen, pas
de la logique.

## Décision

**Les plans d'épreuve sont des documents JSON versionnés dans
`data/epreuves/`, validés par JSON Schema, et chargés au démarrage.**

```
data/
├── epreuves/
│   ├── concours-blanc-global.json      60 questions / 60 min, toutes disciplines
│   ├── entrainement-matiere.json       paramétré par la matière choisie
│   ├── revision-libre.json             paramétré : longueur, Leitner, sans chrono
│   └── concours-specialite-energie.json
└── schemas/
    ├── schema-epreuve.json
    ├── schema-question.json
    ├── schema-session.json
    └── schema-theme.json
```

Le moteur de tirage ne connaît **que** la forme normalisée d'un plan. Il ne
sait pas qu'un concours blanc dure 60 minutes : il sait qu'un plan porte des
sections, des quotas et une durée.

Un plan invalide est **rejeté** par `src/metier/plan-epreuve.js`, qui lève
`ErreurPlan`. Un plan invalide ne peut donc pas être proposé au candidat.

## Conséquences

### Positives

- **Ajouter un plan est une opération de données.** Un nouveau format
  d'épreuve ne demande aucune modification du moteur : c'est la garantie
  de `DUC-V2-007`.
- **Les quotas deviennent lisibles.** Un administrateur pédagogique peut
  lire `data/epreuves/concours-blanc-global.json` et comprendre ce que le
  candidat verra, sans lire de code.
- **Les plans sont testables.** Les tests de schéma et les tests du moteur
  de tirage portent sur des documents réels.
- **Le mode spécialisation est.data.** Le parcours énergie n'est qu'un plan
  de plus, avec ses quotas propres.

### Négatives

- **Un aller-retour réseau au démarrage.** Les plans sont chargés en HTTP.
  Le service worker les met en cache ; au premier lancement hors-ligne sans
  cache, l'application démarre sans plan, ce qui est signalé.
- **Une indirection de plus.** Suivre le chemin d'un plan exige de traverser
  `config/plans-epreuves.js` puis `metier/plan-epreuve.js`.
- **La validation est indispensable.** Un JSON n'a pas de type : le schéma
  et le validateur sont la seule garantie.

## Points de vigilance

- Le quota de culture générale est **inclus** dans la longueur du plan. Une
  erreur classique est de compter deux fois la culture générale.
- `plan-epreuve.js` distingue la longueur *fixe* (60 questions) de la
  longueur *variable* (jusqu'à N questions) : les deux sont calculées
  différemment, la seconde dépendant des sections.

## Vérification

- `tests/test-schemas.test.js` valide les quatre plans contre
  `schema-epreuve.json`.
- `tests/test-moteur-tirage.test.js` vérifie qu'un plan invalide est
  rejeté et qu'un plan valide produit une composition complète.

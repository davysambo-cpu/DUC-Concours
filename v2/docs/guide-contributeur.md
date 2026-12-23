# Guide du contributeur

> Conventions, flux de travail et revue. Ce guide s'adresse à qui touche au
> code de l'application ou à la chaîne de production de contenu.

## 1. Avant de commencer

Le cahier des charges (`SPEC/`) est **normatif** : 438 exigences, chacune
associée à au moins un artefact de test. Avant d'écrire du code, cherish le
besoin correspondant dans `SPEC/`.

Trois règles ne se négocient pas :

1. `data/catalogue/` est **versionné** et **fusionné**, jamais remplacé.
2. Aucun échec de contrôle ne doit laisser un fichier modifié.
3. Toute écriture est **atomique** : fichier temporaire puis remplacement.

## 2. Installation

```bash
git clone <dépôt> && cd DUC-Concours
cd v2
npm ci                      # jsdom, ajv
python3 -m venv .venv && . .venv/bin/activate
pip install -r outils/requirements.txt
```

## 3. Flux de travail

```bash
git switch -c feat/ma-changement
# … travailler …
npm run verify              # tests + arborescence + spécification
git commit -a
git push origin feat/ma-changement
```

Une pull request est ouverte depuis la branche de travail. La branche
`main` est protégée : elle n'est alimentée que par fusion après passage de
la CI.

### Convention de commit

| Préfixe | Usage |
|---|---|
| `contenu :` | intégration d'un lot de questions |
| `fonctionnel :` | nouvelle fonctionnalité |
| `correctif :` | correction de bug |
| `technique :` | outillage, CI, documentation |
| `docs :` | documentation |

Exemple : `contenu : intégration du lot ELEC-001 (20 questions d'électrotechnique)`.

## 4. Conventions de code

### JavaScript

- Modules ES, un module par domaine fonctionnel, **400 lignes maximum**.
- `import` named, jamais d'import par défaut pour un module de domaine.
- Le `document` est **toujours** reçu en paramètre ; jamais de `window` pour
  lire le DOM.
- Le contenu passe par `textContent` ; `innerHTML` est interdit.
- Le nom des exports est explicite : `rendreQuestion`, `controlerLot`,
  `composerEpreuve`.
- Commentaire en français, au-dessus de la fonction, expliquant **pourquoi**
  quand le pourquoi n'est pas évident.

### Python

- Docstring en français, type hints sur les fonctions publiques.
- Les chemins sont relatifs au dépôt : la chaîne doit être rejouable depuis
  le seul dépôt, sans dossier local absent.
- Les dépendances sont déclarées dans `outils/requirements.txt`.

### CSS

- Neuf fichiers sous `assets/styles/`, découpés par tranche d'interface.
- Les variables sont dans `tokens.css` ; aucun couleur en dur ailleurs.
- Les points de rupture sont dans `responsive.css` ; aucun `!important`.

## 5. Tests

Toute modification de code s'accompagne d'un test. Les tests vivent dans
`tests/` et utilisent `node --test` et `node:assert/strict`.

```bash
npm test                              # les 16 suites
node --test tests/test-catalogue.test.js   # une seule suite
python -m pytest outils/tests -q       # la chaîne de contenu
```

Règles :

- **Aucun accès réseau.** Un test qui dépend du réseau est un test cassé.
- **Aucun navigateur.** Le DOM se simule avec jsdom (`tests/helpers/dom-fixture.js`).
- **Déterministe.** L'aléatoire vient de `tests/helpers/aleatoire.js`, jamais
  de `Math.random()`.
- **Les tests du pipeline n'utilisent pas le catalogue de production** pour
  tester la logique ; ils construisent leurs propres fixtures. Un test de
  non-régression valide en revanche le catalogue livré contre le schéma.

## 6. Revue

Le relecteur vérifie :

- [ ] les exigences `DUC-V2-###` concernées sont satisfaites ;
- [ ] un test couvre le comportement ;
- [ ] `npm run verify` passe ;
- [ ] l'arborescence normative est respectée
      (`node scripts/verifier-arborescence.js`) ;
- [ ] aucun secret n'est introduit ;
- [ ] le code est en français, comme le reste du dépôt.

## 7. Production de contenu

La chaîne de contenu a ses propres règles. Voir
[`production-contenu.md`](production-contenu.md) pour le processus complet.

En résumé :

```bash
python -m outils.duc_cli controler <lot>     # filtre mécanique
# relecture humaine obligatoire
python -m outils.duc_cli importer <lot> --relue
python -m outils.duc_cli compiler            # manifeste
python -m outils.duc_cli auditer             # rapport de qualité
```

## 8. Ajouter une question au catalogue

1. Ne jamais éditer `data/catalogue/*.json` à la main.
2. Écrire le lot dans `outils/lots/source/`.
3. Le contrôler, le relire, l'intégrer avec `--relue`.
4. Recompiler le manifeste.
5. Vérifier que `data/catalogue/lots/` contient le lot archivé et sa trace de
   relecture.

## 9. Dépannage

| Symptôme | Cause probable | Vérification |
|---|---|---|
| `Arborescence non conforme` | Fichier créé hors de l'arborescence | `node scripts/verifier-arborescence.js` |
| `ÉCHEC de compilation` | Contrôle bloquant sur le catalogue | `python -m outils.commandes.compiler_catalogue` |
| `Lot refusé` | Règle bloquante du contrôleur | `python -m outils.commandes.controler_lot <lot>` |
| Le catalogue ne se recharge pas | Version du manifeste inchangée | Recompiler, vérifier `date_build` |
| Un test DOM échoue | Fixture désynchronisée de `index.html` | `tests/helpers/dom-fixture.js` |

## 10. Licence

MIT. Voir `LICENSE`.

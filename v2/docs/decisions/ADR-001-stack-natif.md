# ADR-001 — Stack natif, sans framework ni bundler

- **Statut** : accepté
- **Date** : 2026
- **Exigences** : `DUC-V2-001`, `DUC-V2-002`, `DUC-V2-661`

## Contexte

Le produit vise des candidats sur des appareils d'entrée modestes, souvent
hors-ligne, sur un budget public. La V1 utilisait un `app.js` monolithique
d'environ 1 900 lignes et un `style.css` de 1 378 lignes, sans outil de
build : c'est un point de départ qui fonctionne, mais qui ne permet ni de
tester le code métier, ni de faire évoluer l'interface sans casser autre
chose.

Trois questions se posent : quel langage, quel framework, quel outil de
build.

## Décision

**L'application est écrite en JavaScript natif, en modules ES, sans framework
et sans étape de build.**

- Les navigateurs cibles sont ES2020+ (Chrome 90+, Firefox 88+, Safari 15+).
- Le document est un `index.html` unique qui charge `src/main.js` en
  `type="module"`.
- Les feuilles de style sont servies telles quelles, découpées en neuf
  fichiers sous `assets/styles/`.
- Les bibliothèques tierces sont **copiées dans le dépôt** sous
  `assets/vendor/` et référencées localement.
- Les seuls outils de développement sont `jsdom` et `ajv`, qui ne sont jamais
  livrés.

## Conséquences

### Positives

- **Zéro configuration de déploiement.** `vercel.json` déclare
  `buildCommand: null` et `outputDirectory: "."` : Vercel publie le dossier
  tel quel. Une régression de build est impossible.
- **Coût de chargement minimal.** Pas de polyfill, pas de runtime de
  framework, pas de chunk splitting à calculer. Le poids total de
  l'application tient dans quelques centaines de kilo-octets.
- **Hors-lipe par construction.** Tout ce dont l'application a besoin est
  dans le dépôt ; le service worker peut le mettre en cache tel quel.
- **Lisibilité.** Le code lu dans le navigateur est le code du dépôt, avec
  les noms de fichiers. Le débogage ne demande pas de sourcemap.
- **Testabilité.** Les modules ES sont importables directement par
  `node --test`, sans DOM sauf pour les quelques modules qui en ont besoin —
  et ceux-là reçoivent le `document` en paramètre.

### Négatives

- **Pas de routing ni de composants fournis.** L'écran courant est managed
  par `src/interface/ecrans.js`, qui bascule un attribut `data-ecran`. C'est
  peu coûteux et il faut l'écrire soi-même.
- **Pas de typage statique.** La garantie de forme repose sur les JSON Schema
  et sur les tests, pas sur un compilateur.
- **Compatibilité navigateur à surveiller.** Les modules ES imposent une
  version minimale ; les navigateurs anciens ne sont pas supportés, ce qui
  est acceptable pour une PWA de révision.

### Ce qui a été écarté

| Option | Pourquoi pas |
|---|---|
| React / Vue | Poids, runtime, étape de build : trois contraintes contre une seule. |
| Svelte / Preact | Le gain ne compense pas l'outillage supplémentaire. |
| TypeScript | Excellent, mais impose un build. Le typage est partiellement rattrapé par les JSON Schema. |
| Webpack / Vite / Rollup | Un build est une source de pannes et un artefact non versionné. |

## Vérification

- `scripts/verifier-spec.js` contrôle qu'aucune étape de build n'est
  déclarée et que le nombre de dépendances reste ≤ 4.
- `tests/test-securite.test.js` contrôle que la CSP n'autorise pas
  `unsafe-inline` pour `script-src` et qu'aucune ressource applicative n'est
  chargée depuis un CDN.

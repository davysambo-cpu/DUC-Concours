# 01 — Stratégie et plan de tests

## 1. Principe

> **Une exigence sans test n'est pas une exigence : c'est une intention.**

Chaque exigence `DUC-V2-###` a au moins un critère de test référencé dans
`90-TRACABILITE/02-table-tracabilite.md`. Le script
`SPEC/outils/valider_spec.py` vérifie cette correspondance et échoue si une
exigence n'a pas de critère.

**DUC-V2-021** (alias). Toute exigence `DUC-V2-###` DOIT avoir au
moins un critère de test référencé dans la table de traçabilité.

**DUC-V2-022** (alias). Les tests DOIVENT s'exécuter sans
navigateur et sans accès réseau.

**DUC-V2-621.** Les tests DOIVENT être déterministes : aucune
dépendance à `Math.random()` non injecté, à l'heure système ou à l'ordre
d'exécution.

## 2. Technologies

| Besoin | Outil | Raison |
|---|---|---|
| Exécution | `node --test` | Intégré à Node, aucun runner à installer |
| Assertions | `node:assert/strict` | Intégré |
| DOM | `jsdom` | Seule dépendance de développement |
| Schémas | `ajv` | Validation JSON Schema (développement) |
| Pipeline Python | `pytest` | Standard Python |

**DUC-V2-622.** Le runner de tests DOUT être intégré à Node
(`node --test`), sans dépendance de runner supplémentaire.

**DUC-V2-623.** Le nombre de dépendances de
développement ne DOUT pas dépasser 3 (`jsdom`, `ajv`, et un utilitaire de
rapport facultatif).

## 3. Exécution

```bash
# Tests front
npm test

# Tests du pipeline de contenu
python -m pytest outils/tests -q

# Validation de la spécification
python SPEC/outils/valider_spec.py

# Tout
npm run verify   # enchaîne les trois
```

**DUC-V2-624.** Une commande unique DOUT exécuter l'ensemble
des tests et la validation de la spécification.

## 4. Organisation

```
tests/
├── helpers/
│   ├── catalogue-fixture.js     # 60 questions déterministes couvrant tous les cas
│   ├── dom-fixture.js           # jsdom minimal : index.html + éléments requis
│   ├── aleatoire.js             # générateur déterministe
│   └── assertions.js            # assertions enrichies
├── test-schemas.test.js
├── test-catalogue.test.js
├── test-moteur-tirage.test.js
├── test-moteur-quiz.test.js
├── test-statistiques.test.js
├── test-base-locale.test.js
├── test-synchronisation.test.js
├── test-interface.test.js
├── test-signalements.test.js
├── test-admin.test.js
├── test-parcours-specialite.test.js
├── test-migration.test.js
├── test-base64.test.js
├── test-strategie.test.js
├── test-pwa.test.js
├── test-configuration.test.js
└── test-securite.test.js
```

## 5. Inventaire des tests

La table complète exigence ↔ test se trouve dans
`90-TRACABILITE/02-table-tracabilite.md`. Ce chapitre décrit la **nature** des
tests, pas leur détail ligne à ligne.

### 5.1 `test-schemas.test.js`

Valide les JSON Schema, la conformité intégrale du catalogue, le format et
l'unicité des identifiants, la cohérence domaine/thème, le compte exact de
1 254 questions publiées, et la cohérence du manifeste.

### 5.2 `test-catalogue.test.js`

Vérifie la présence des 15 fichiers de domaine, la structure des tableaux, la
cohérence des nombres avec le manifeste, l'équilibre des bonnes réponses et
l'absence de doublon de contenu.

### 5.3 `test-moteur-tirage.test.js`

Vérifie la pureté et la reproductibilité du tirage, le mélange des questions
et des propositions, le recalcul des index, les trois modes de répartition,
l'alternance de la culture générale et la production du rapport de
composition.

### 5.4 `test-moteur-quiz.test.js`

Vérifie la boucle de session, le refus d'une réponse vide, les règles de
justesse `single` et `multiple`, la correction immédiate, le recalcul du
temps restant depuis l'horodatage, la clôture automatique, les mentions, la
persistance et la reprise.

### 5.5 `test-statistiques.test.js`

Vérifie la mise à jour des statistiques, les boîtes de Leitner, le tri
Leitner (priorité, stabilité, taux d'échec), la couverture, la série active,
le score moyen, l'état « acquis » d'un domaine et la réinitialisation.

### 5.6 `test-base-locale.test.js`

Vérifie le schéma Dexie, le stockage décodé, le rechargement partiel, le
remplacement transactionnel d'un domaine, la sauvegarde de reprise et la
garantie que le catalogue survit à une purge.

### 5.7 `test-synchronisation.test.js`

Vérifie la persistance avant synchronisation, le comportement hors-ligne,
l'ordre de la file, l'isolation des échecs, l'idempotence, le traitement des
erreurs 401 et 409, et l'absence de synchronisation des statistiques.

### 5.8 `test-interface.test.js` (jsdom)

Vérifie les quatre écrans, le bandeau de reprise, les statistiques rapides,
la section progression, les sélecteurs dynamiques, l'affichage A/B/C/D, le
verrou de navigation, le comportement des modales et les règles
d'accessibilité (un seul `h1`, `label` associé, `aria-pressed`).

### 5.9 `test-parcours-specialite.test.js`

Vérifie la pureté de l'évaluation de disponibilité, le seuil par domaine,
l'affichage des domaines manquants, la répartition 40/20, le total de 60 et
le verrouillage du bouton.

### 5.10 `test-migration.test.js`

Vérifie le compte exact de 1 360 questions migrées dont 1 254 publiées et
106 réservées, la répartition par domaine, la présence de `origine.v1_id`,
l'exhaustivité de la table de correspondance, l'immuabilité du contenu des
questions, l'idempotence de la migration et la disparition de `categorie` et
`matiere`.

### 5.11 `test-base64.test.js`

Vérifie l'inverse encodeur/décodeur, la préservation de l'UTF-8, la tolérance
aux entrées invalides, les champs encodés, le déterminisme et la
correspondance entre les encodeurs JavaScript et Python.

### 5.12 `test-securite.test.js`

Vérifie l'absence d'`innerHTML` non échappé, l'absence de secret dans le
code client, l'absence de jeton journalisé, le format du CSV exporté et la
présence des en-têtes de sécurité attendus.

### 5.13 `test-signalements.test.js`

Vérifie l'unicité du signalement par couple (candidat, question), la
persistance locale avant synchronisation, l'obligation du motif, la limite
de 1 000 caractères du commentaire, la production d'une entrée de suivi à
chaque changement de statut et la consultation de l'historique des
décisions.

### 5.14 `test-admin.test.js`

Vérifie le refus d'accès à l'espace de gestion pour un non-admin, la
lecture du rôle depuis la base, le refus de l'interface d'administration de
modifier le catalogue, les KPI, la recherche et les filtres de la table des
comptes, l'export CSV avec BOM et échappement, et le repli textuel du
graphique.

### 5.15 `test-strategie.test.js`

Vérifie que la suite de tests elle-même respecte la stratégie : chaque
suite annoncée existe, chaque exigence du cahier des charges a au moins un
critère, aucun test ne dépend d'un accès réseau, et la suite s'exécute en
moins de 20 secondes.

### 5.16 `test-pwa.test.js`

Vérifie l'enregistrement du service worker, la stratégie
stale-while-revalidate appliquée au catalogue, l'absence de mise en cache
des requêtes Supabase, la proposition d'activation immédiate d'une nouvelle
version et la présence du manifeste PWA.

### 5.17 `test-configuration.test.js`

Vérifie le comportement du client face aux quatre états de la configuration
runtime : `config.js` absent, présent mais sans `supabaseUrl`, présent mais
avec une URL mal formée, et présent et valide. Dans les trois premiers cas,
le mode cloud doit rester désactivé, le bandeau prévu par DUC-V2-358 doit
être déclenché, et l'application doit démarrer sans erreur bloquante. Le
cas valide doit produire un client Supabase initialisé. Vérifie également
que `config.js` n'est pas inscrit dans le cache persistant du service
worker.

## 6. Tests du pipeline Python

`outils/tests/test_pipeline.py` couvre l'acceptation d'un lot valide, le
refus d'un lot malformé, la détection des doublons exacts et proches, les
motifs interdits, le mode tolérant, l'unicité d'affichage des anomalies, le
format du rapport, l'atomicité et le caractère non destructif de l'import,
l'archivage, l'exigence de relecture et l'échec de compilation sur un
catalogue vide.

**DUC-V2-625.** Le pipeline DOUT disposer de tests
automatisés couvrant l'acceptation, le refus et l'import.

## 7. Données de test

**DUC-V2-626.** Les tests ne DOIVENT pas dépendre du
catalogue de production pour tester la logique ; ils utilisent une fixture
déterministe.

**DUC-V2-627.** Un test de non-régression DOUT
toutefois valider le catalogue de production contre le schéma, pour garantir
qu'il reste conforme.

La fixture `catalogue-fixture.js` contient 60 questions couvrant :
- les 4 types de questions (`single`, `multiple`) ;
- les 3 niveaux de difficulté ;
- les questions avec et sans références ;
- les questions de chaque domaine ;
- les cas limites : énoncé long, explication longue, propositions de
  longueurs très inégales.

## 8. Critères de qualité des tests

| Critère | Règle |
|---|---|
| Déterminisme | Pas de `Date.now()` non injecté ; horloge injectable |
| Isolation | Chaque test crée son propre état |
| Nommage | `describe('module') > it('comportement attendu')` |
| Message d'échec | Explicite, en français |
| Vitesse | Suite complète < 20 s |

**DUC-V2-628.** Les tests DOIVENT s'exécuter en moins de 20
secondes.

**DUC-V2-629.** Chaque test DOIT avoir un nom décrivant un
comportement observable, et non une fonction interne.

# Architecture

> Vue d'ensemble de DUC Concours V2 : ce que contient le dépôt, comment les
> couches s'organisent et comment les données circulent.

## 1. Principe directeur

L'application est **statique**. Il n'y a ni bundler, ni transpilation, ni
framework : le navigateur charge des modules ES natifs et un catalogue JSON.
C'est une contrainte assumée — voir
[`ADR-001`](decisions/ADR-001-stack-natif.md) — qui découle du contexte :
appareils d'entrée modestes, couverture réseau irrégulière, budget public.

Conséquence directe : **le code et les données sont versionnés dans le
dépôt**. Le catalogue n'est pas servi par une API, il est livré avec
l'application.

## 2. Vue d'ensemble

```
┌──────────────────────────────────────────────────────────────┐
│  index.html  — document unique, 4 écrans, 2 modales           │
└───────────────┬──────────────────────────────────────────────┘
                │ <script type="module">
                ▼
┌──────────────────────────────────────────────────────────────┐
│  src/main.js  — amorçage, ordre d'initialisation             │
└──┬────────┬────────┬─────────┬──────────┬──────────┬────────┘
   │        │        │         │          │          │
   ▼        ▼        ▼         ▼          ▼          ▼
 config   core    donnees  base-locale  cloud     metier
 (const,  (base64, (catal,  (Dexie,    (Supabase (plan, tir
  plans)   aléa.,   ues,     sessions,  auth,     age, quiz,
           erreurs, schémas,  stats,    synchro.,  correct.,
           événe.)  migr.)   prog.,     autor.)   parcours)
                      sign.)
   │        │        │         │          │          │
   └────────┴────────┴─────────┴──────────┴──────────┘
                                │
                                ▼
                      interface (rendu DOM)
                                │
                                ▼
                      pwa (service worker, manifeste)
```

## 3. Les couches

| Couche | Dossier | Règle |
|---|---|---|
| Configuration | `src/config/` | Constantes et indexation des plans. Aucune logique. |
| Noyau | `src/core/` | Fonctions pures : Base64, aléatoire, erreurs, bus d'événements. |
| Données | `src/donnees/` | Chargement du catalogue, index, schémas, migration. |
| Base locale | `src/base-locale/` | Persistance IndexedDB (Dexie) : sessions, statistiques, progression, signalements. |
| Cloud | `src/cloud/` | Supabase optionnel : authentification, autorisation, synchronisation. |
| Métier | `src/metier/` | Plans, tirage, boucle de session, correction, recommandations, parcours. |
| Interface | `src/interface/` | Rendu DOM. Reçoit le `document` en paramètre, jamais `window`. |
| PWA | `src/pwa/` | Service worker et manifeste. |

**Règle de dépendance** : une couche dépend de celles qui sont au-dessus
d'elle dans ce tableau, jamais l'inverse. `metier` ne connaît pas
`interface` ; `interface` ne connaît pas `base-locale` par l'accès direct au
DOM, mais par des fonctions appelées explicitement.

Exception assumée : `interface/accueil.js` lit la base locale pour construire
le tableau de bord. C'est le seul endroit où l'interface consulte la
persistance, et il le fait par des fonctions nommées
(`listerSessions`, `statistiquesParDomaine`), jamais par accès direct à
IndexedDB.

## 4. Données

### 4.1 Le catalogue

`data/catalogue/` contient 1 254 questions publiées, réparties en 15 fichiers
de domaine, plus le manifeste. Chaque question suit le schéma
`data/schemas/schema-question.json` ; deux champs seulement sont encodés en
Base64 (`reponses_correctes` et `explication`).

Le découpage par domaine est une décision de fond :
[`ADR-005`](decisions/ADR-005-catalogue-decoupe.md).

### 4.2 Les plans d'épreuve

`data/epreuves/` contient les plans : ce sont des **données**, pas du code.
Ajouter un plan ne demande aucune modification du moteur de tirage :
[`ADR-003`](decisions/ADR-003-epreuve-en-donnee.md).

### 4.3 La base locale

Six tables Dexie (`src/base-locale/db.js`) :

| Table | Contenu | Synchronisé |
|---|---|---|
| `questions` | Copie locale du catalogue | non |
| `exam_sessions` | Sessions terminées | oui |
| `sync_queue` | File d'attente cloud | — |
| `quiz_en_cours` | Reprise de session | non |
| `stats_par_question` | Statistiques d'apprentissage | non |
| `questions_signalees` | Signalements | oui |

Seules les sessions et les signalements sont synchronisés. Les statistiques
d'apprentissage restent sur l'appareil : c'est un choix assumé
([`ADR-004`](decisions/ADR-004-base-locale-d'abord.md)).

## 5. Flux de données

### 5.1 Démarrage

```
1. interface  → écrans, navigation, modales    (toujours possible)
2. base locale → IndexedDB                      (source de vérité de l'appareil)
3. plans       → data/epreuves/*.json
4. catalogue   → data/catalogue/*.json          (repli local si hors-ligne)
5. tableau de bord, sélecteurs
6. cloud       → Supabase, si configuré         (jamais bloquant)
7. service worker
```

Chaque étape est isolée : un échec est journalisé, jamais propagé. L'application
démarre même sans réseau et sans Supabase.

### 5.2 Une session

```
plan (données) ──► moteur-tirage ──► composition (questions tirées)
                                        │
                                        ▼
                              moteur-quiz (boucle)
                                        │
              ┌─────────────────────────┼─────────────────────────┐
              ▼                         ▼                         ▼
        base locale              interface                 cloud
   (reprise, stats,      (question, propositions,      (file d'attente,
    session close)        chronomètre, bilan)           sync différée)
```

Le chronomètre utilise un **horodatage absolu** : le temps restant est
recalculé à chaque affichage, jamais décrémenté. Une session suspendue ne
« perd » pas de temps, et la clôture automatique est reproductible en test.

### 5.3 Une synchronisation

```
action utilisateur
      │
      ▼
écriture locale (IndexedDB)          ← toujours d'abord
      │
      ▼
file d'attente (sync_queue)
      │
      ▼
envoi idempotent (clé = identifiant local)
      │
      ├── succès → sortie de la file
      ├── 401    → la session est conservée, l'utilisateur est invité à se reconnecter
      └── 409    → la ligne est remplacée par la version serveur
```

## 6. Dépendances

| Dépendance | Version | Rôle | Servie |
|---|---|---|---|
| Dexie | 4.0.10 | Base locale IndexedDB | `assets/vendor/dexie.mjs` |
| Supabase JS | 2.58.0 | Client cloud | `assets/vendor/supabase.umd.js` |
| Chart.js | 4.4.7 | Graphique d'administration | `assets/vendor/chart.umd.min.js` |
| jsdom | ^25 | Tests DOM (développement) | `node_modules/` |
| Ajv | ^8.17 | Validation JSON Schema (développement) | `node_modules/` |

Les trois bibliothèques applicatives sont **servies localement** : aucun CDN,
donc aucune dépendance réseau à l'exécution et une CSP sans `unsafe-inline`.

## 7. Tests

| Suite | Objet |
|---|---|
| `test-schemas.test.js` | JSON Schema, conformité intégrale du catalogue |
| `test-catalogue.test.js` | Manifeste, domaines, équilibre, doublons |
| `test-moteur-tirage.test.js` | Tirage, quotas, reproductibilité |
| `test-moteur-quiz.test.js` | Boucle de session, score, chronomètre |
| `test-statistiques.test.js` | Leitner, couverture, série active |
| `test-base-locale.test.js` | Schéma Dexie, persistance, reprise |
| `test-synchronisation.test.js` | File d'attente, idempotence, reprise |
| `test-interface.test.js` | Rendu DOM des quatre écrans (jsdom) |
| `test-signalements.test.js` | Signalement, unicité, suivi |
| `test-admin.test.js` | Espace de gestion, KPI, exports |
| `test-parcours-specialite.test.js` | Verrouillage, compteurs, activation |
| `test-migration.test.js` | Fidélité et idempotence de la migration |
| `test-base64.test.js` | Encodage, décodage, tolérance |
| `test-strategie.test.js` | Conformité de la suite à la stratégie |
| `test-pwa.test.js` | Service worker, cache, manifeste |
| `test-securite.test.js` | Échappement, secrets, CSV, en-têtes |

La chaîne Python (`outils/tests/test_pipeline.py`) couvre l'acceptation, le
refus et l'import des lots.

## 8. Références

- Cahier des charges : `SPEC/` (438 exigences normatives)
- Arborescence : `SPEC/10-ARBORESCENCE/01-arborescence-cible.md`
- Décisions : `docs/decisions/`
- Production de contenu : `docs/production-contenu.md`

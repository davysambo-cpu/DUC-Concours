# 01 — Arborescence cible du dépôt V2

Le dépôt V2 est un dépôt **statique** (front) accompagné d'un dossier
d'outillage hors production. Chaque ligne décrit le rôle exact du fichier.

```
DUC-Concours-V2/
│
├── README.md                          # Point d'entrée : quoi, comment lancer, où est la spec
├── LICENSE                            # Licence du code
├── .gitignore                         # Exclusions (voir §5)
├── package.json                       # Dépendances de développement uniquement
├── package-lock.json                  # Verrouillage des versions
├── vercel.json                        # En-têtes de sécurité HTTP (production)
├── manifest.json                      # Manifeste PWA
├── icon.svg                           # Icône unique 512×512, maskable
├── robots.txt                         # Autorisation d'indexation
│
├── index.html                         # Document unique : les 4 écrans + modales
├── config.js                          # Configuration runtime cloud (window.__DUC_CONFIG__), jamais caché
│
├── api/
│   └── config.js                      # Fonction Vercel : sert config.js depuis l'environnement
│
├── assets/
│   ├── vendor/
│   │   ├── chart.umd.min.js           # Chart.js servi localement (pas de CDN)
│   │   ├── dexie.mjs                  # Dexie servi localement (pas de CDN)
│   │   └── supabase.umd.js            # Supabase servi localement (pas de CDN)
│   └── styles/
│       ├── tokens.css                 # Variables CSS : couleurs, typographie, espacements, ombres
│       ├── base.css                   # Reset, body, liens, focus, utilitaires (.cache, .sr-only)
│       ├── layout.css                 # En-tête, conteneur, écrans, barre latérale, pied de page
│       ├── composants.css             # Boutons, cartes, champs, badges, tableaux, modales
│       ├── ecran-accueil.css          # Héros, statistiques, progression, modes, parcours, aide
│       ├── ecran-session.css          # Question, propositions, chronomètre, explication
│       ├── ecran-bilan.css            # Score, mention, correction détaillée
│       ├── ecran-admin.css            # KPIs, graphique, tables de comptes et signalements
│       └── responsive.css             # 4 points de rupture + prefers-reduced-motion
│
├── src/
│   ├── main.js                        # Point d'entrée ES : amorçage, ordre d'initialisation
│   ├── config/
│   │   ├── constantes.js               # Version de build, flags de feature, configuration runtime
│   │   └── plans-epreuves.js          # Chargement et indexation des plans d'épreuve (JSON)
│   ├── core/
│   │   ├── base64.js                  # encode/decode UTF-8 sûr (correction de l'encode V1)
│   │   ├── aleatoire.js               # Tirage aléatoire reproductible et mélange de Fisher-Yates
│   │   ├── erreurs.js                 # Classes d'erreur métier et traduction en messages
│   │   └── evenements.js              # Bus d'événements minimal (pub/sub)
│   ├── donnees/
│   │   ├── catalogue.js               # Chargement du catalogue par domaine, manifeste, cache
│   │   ├── questions.js               # Accès, filtrage, recherche, index par matière/domaine
│   │   ├── schemas.js                 # Validateurs légers alignés sur les JSON Schema
│   │   └── migrations.js              # Table de correspondance V1 → V2, règles de dérivation
│   ├── base-locale/
│   │   ├── db.js                      # Définition Dexie : 6 tables, index, migrations de schéma
│   │   ├── sessions.js                # CRUD sessions, calcul du score et de la durée
│   │   ├── statistiques.js            # Stats par question, Leitner, couverture, série active
│   │   ├── progression.js             # Reprise de session, progression, quota
│   │   └── signalements.js            # CRUD signalements + état de synchronisation
│   ├── cloud/
│   │   ├── client-supabase.js         # Création du client, options auth, garde-fou d'absence
│   │   ├── synchronisation.js         # File d'attente, envoi idempotent, reprise sur erreur
│   │   ├── authentification.js        # Inscription, connexion, confirmation, réinitialisation
│   │   └── autorisation.js             # Lecture du profil, rôle, est_autorise, refus d'accès
│   ├── metier/
│   │   ├── plan-epreuve.js            # Lecture, validation et normalisation d'un plan
│   │   ├── moteur-tirage.js           # Composition d'une épreuve à partir d'un plan
│   │   ├── moteur-quiz.js             # Boucle de session : navigation, validation, score
│   │   ├── correction.js              # Génération de la feuille de correction
│   │   ├── recommandations.js         # Priorités de révision, évolution des scores
│   │   └── parcours-specialite.js     # État d'avancement d'une spécialité
│   ├── interface/
│   │   ├── ecrans.js                  # Affichage/masquage des 4 écrans, attribut data-ecran
│   │   ├── navigation.js              # Barre latérale, défilement, état actif
│   │   ├── entete.js                  # Logo, badge réseau, menu compte, synchronisation manuelle
│   │   ├── accueil.js                 # Héros, statistiques, progression, historique, conseils
│   │   ├── modes.js                   # Les 3 cartes de mode + parcours de spécialité
│   │   ├── session.js                 # Rendu question, propositions, chronomètre, explication
│   │   ├── bilan.js                   # Rendu du score et de la correction
│   │   ├── admin.js                   # Rendu des KPIs, graphique et tables d'administration
│   │   ├── signalement.js             # Modale de signalement d'une question
│   │   ├── modales.js                 # Modale d'authentification et de réinitialisation
│   │   └── composants.js              # Fabrique de composants DOM réutilisables
│   ├── pwa/
│   │   ├── service-worker.js          # Enregistrement, mise à jour, stratégie de cache
│   │   └── manifest.js                # Lecture et application du manifeste
│   └── utilitaires/
│       ├── formatage.js               # Dates, durées, nombres, pourcentages (fr-FR)
│       └── dom.js                     # Aides DOM (création d'éléments, vidage)
│
├── data/
│   ├── catalogue/
│   │   ├── catalogue.manifest.json    # Version, compte, empreintes par domaine, date de build
│   │   ├── mathematiques.json         # Questions du domaine (tableau d'objets Question)
│   │   ├── physique.json
│   │   ├── chimie.json
│   │   ├── biologie.json
│   │   ├── svt.json
│   │   ├── culture-generale.json
│   │   ├── burkina-faso.json
│   │   ├── questions-mixtes.json      # Ancien « general » : 415 questions publiées
│   │   ├── technologie-generale.json
│   │   ├── electrotechnique.json
│   │   ├── electronique.json
│   │   ├── energies-renouvelables.json
│   │   ├── energie-photovoltaique.json
│   │   ├── machines-industrielles.json
│   │   ├── transformateurs.json
│   │   ├── reserved-ids.json          # Identifiants retirés, à ne jamais réattribuer
│   │   └── lots/                      # Lots intégrés, avec trace de relecture
│   ├── epreuves/
│   │   ├── concours-blanc-global.json # Plan : 60 questions / 60 min, toutes disciplines
│   │   ├── entrainement-matiere.json  # Plan paramétré par la matière choisie
│   │   ├── revision-libre.json        # Plan paramétré : longueur, Leitner, sans chrono
│   │   └── concours-specialite-energie.json
│   ├── specialites/
│   │   └── ingenieur-application-energie.json
│   ├── migrations/
│   │   ├── table-correspondance-v1-v2.json  # identifiant V1 → V2, domaine, thème, justification
│   │   └── rapport-audit-v1.json            # Anomalies relevées sur le catalogue V1
│   └── schemas/
│       ├── schema-question.json      # JSON Schema de l'entité Question
│       ├── schema-epreuve.json       # JSON Schema d'un plan d'épreuve
│       ├── schema-session.json       # JSON Schema d'une session
│       ├── schema-theme.json         # JSON Schema d'un thème
│       └── schema-lot-contenu.json   # JSON Schema d'un lot de questions entrant
│
├── sql/
│   └── supabase-schema.sql            # DDL complet : tables, index, RLS, fonctions, triggers
│
├── outils/                            # Hors production, jamais servi
│   ├── README.md                      # Usage de la chaîne de contenu
│   ├── requirements.txt               # ftfy, jsonschema
│   ├── duc_cli.py                    # Point d'entrée unique
│   ├── commandes/
│   │   ├── controler_lot.py           # Contrôle d'un lot entrant
│   │   ├── importer_lot.py            # Contrôle + intégration d'un lot
│   │   ├── compiler_catalogue.py      # Assemblage des domaines + manifeste
│   │   ├── migrer_v1_v2.py            # Migration du catalogue V1 vers V2
│   │   └── auditer_catalogue.py       # Contrôles de qualité (doublons, équilibre, encodage)
│   ├── controleurs/
│   │   ├── validateur_schema.py       # Validation JSON Schema
│   │   ├── validateur_lot.py          # Règles métier d'un lot entrant
│   │   └── detecteur_doublons.py      # Similarité normalisée, seuil 85 %
│   ├── lots/
│   │   └── source/                    # Lots bruts, avant intégration
│   ├── rapports/                      # Rapports générés par la chaîne de contenu
│   └── tests/
│       └── test_pipeline.py           # Tests du pipeline (pytest)
│
├── tests/                             # Hors production, jamais servi
│   ├── helpers/
│   │   ├── catalogue-fixture.js       # Catalogue réduit déterministe
│   │   ├── dom-fixture.js             # jsdom : document minimal
│   │   ├── aleatoire.js               # Générateur déterministe
│   │   └── assertions.js              # Assertions enrichies et rapport lisible
│   ├── test-schemas.test.js           # Validité des JSON Schema et du catalogue
│   ├── test-catalogue.test.js         # Cohérence du manifeste et du catalogue
│   ├── test-moteur-tirage.test.js     # Composition des épreuves, quotas, reproductibilité
│   ├── test-moteur-quiz.test.js       # Boucle de session, score, chronomètre
│   ├── test-statistiques.test.js      # Leitner, couverture, série active, recommandations
│   ├── test-base-locale.test.js        # Schéma Dexie, persistance, reprise
│   ├── test-synchronisation.test.js   # File d'attente, idempotence, reprise sur erreur
│   ├── test-interface.test.js         # Rendu DOM des 4 écrans (jsdom)
│   ├── test-signalements.test.js      # Signalement, unicité, suivi des décisions
│   ├── test-admin.test.js             # Espace de gestion : KPI, tables, exports
│   ├── test-parcours-specialite.test.js  # Verrouillage, compteurs, activation
│   ├── test-migration.test.js         # Fidélité et idempotence de la migration
│   ├── test-base64.test.js            # Encodage, décodage, tolérance
│   ├── test-strategie.test.js         # Conformité de la suite de tests à la stratégie
│   ├── test-pwa.test.js               # Service worker, cache, manifeste PWA
│   ├── test-configuration.test.js     # Configuration runtime : présente, absente, mal formée
│   └── test-securite.test.js          # Échappement, secrets, CSV, en-têtes
│
├── docs/
│   ├── architecture.md                # Vue d'ensemble, dépendances, flux de données
│   ├── parcours-energie.md           # Les 7 domaines, leur état, le plan de concours
│   ├── prompt-generation-questions.md # Prompt de génération externalisé (versionné)
│   ├── production-contenu.md          # Chaîne : générer → contrôler → intégrer → publier
│   ├── guide-contributeur.md          # Conventions, workflow de branche, revue
│   └── decisions/                     # ADR : une décision par fichier
│       ├── ADR-001-stack-natif.md
│       ├── ADR-002-modules-es.md
│       ├── ADR-003-epreuve-en-donnee.md
│       ├── ADR-004-base-locale-d'abord.md
│       └── ADR-005-catalogue-decoupe.md
│
├── scripts/
│   ├── verifier-spec.js               # Vérifie que le dépôt respecte la spécification
│   └── verifier-arborescence.js       # Vérifie l'arborescence normative (§2)
│
├── SPEC/                              # Cahier des charges normatif — hors production
│   ├── SPEC-INDEX.md                  # Index, conventions, points d'entrée
│   ├── 00-VISION/                     # Vision, périmètre, ADR, glossaire
│   ├── 10-ARBORESCENCE/               # Arborescence cible
│   ├── 20-MODELE-DONNEES/             # Entités, schémas, SQL, base locale, cloud
│   ├── 30-FONCTIONNEL/               # Comportements applicatifs
│   ├── 40-INTERFACE/                  # Design system, composants, a11y
│   ├── 50-CONTENU/                   # Production et validation du contenu
│   ├── 60-TESTS/                     # Stratégie et plan de tests
│   ├── 70-DEPLOIEMENT/               # CI, déploiement, PWA, sécurité
│   ├── 90-TRACABILITE/               # Registre canonique + table de traçabilité
│   │   ├── registre-exigences.json   # Registre machine-readable
│   │   ├── 01-registre-exigences.md  # Registre lisible
│   │   ├── 02-table-tracabilite.md   # Exigence → critère de test
│   │   └── 03-checklist-recette.md   # Recette manuelle en 12 scénarios
│   └── outils/
│       ├── spec_commun.py            # Constantes partagées (couches, bandes)
│       ├── valider_spec.py           # Validateur de complétude du cahier des charges
│       ├── construire_registre.py    # Générateur du registre et de la traçabilité
│       └── attribuer_identifiants.py # Attribution atomique des identifiants
│
└── .github/
    └── workflows/
        ├── ci.yml                     # Tests, validation de spec, audit de sécurité
        └── deploy.yml                 # Déploiement Vercel piloté par GitHub
```

## 2. Règles de construction de cette arborescence

**DUC-V2-061.** L'arborescence ci-dessus est
normative : un fichier qui n'y figure pas ne doit pas exister, un fichier qui
y figure doit exister.

**DUC-V2-062.** `data/catalogue/` est un **artefact de
build versionné**. Il n'est jamais régénéré par une commande destructive : la
commande de compilation fusionne, elle ne remplace pas.

**DUC-V2-064.** Un dossier déclaré dans l'arborescence est
**transparent** : seul son emplacement est normatif, le détail de son contenu
ne l'est pas. Un fichier placé dans un dossier déclaré ne viole donc pas
DUC-V2-061 ; un fichier placé dans un dossier qui n'est pas déclaré le viole.
Cette règle s'applique notamment à `data/catalogue/lots/`,
`outils/lots/source/` et `outils/rapports/`, dont le contenu évolue avec la
production de contenu.

**DUC-V2-065.** Les bibliothèques tierces utilisées par l'application
(Dexie, Supabase, Chart.js) DOIVENT être servies **localement** depuis
`assets/vendor/`, sans aucune dépendance à un CDN externe.

**DUC-V2-063.** `outils/`, `tests/`, `scripts/`, `docs/`,
`sql/` et `SPEC/` ne sont jamais servis en production. La configuration de
déploiement doit les exclure.

## 3. Emplacements des choses qui existent en V1

| V1 | V2 | Transformation |
|---|---|---|
| `index.html` (570 l.) | `index.html` | Même structure, scripts modulaires, 4 écrans conservés |
| `style.css` (1 378 l.) | `assets/styles/*.css` (9 fichiers) | Découpage par tranche, tokens extraits |
| `app.js` (1 900 l.) | `src/**` (34 modules) | Découpage par domaine |
| `adminDashboard.js` (968 l.) | `src/interface/admin.js` + `src/cloud/**` | Fusionné au découpage |
| `constants.js` | `src/config/constantes.js` + `data/epreuves/*.json` | Les plans d'épreuve deviennent des données |
| `db.js` | `src/base-locale/db.js` | + version de schéma Dexie |
| `supabaseClient.js` | `src/cloud/client-supabase.js` | + garde-fou d'absence |
| `sw.js` | `src/pwa/service-worker.js` | + stratégie de recharge par domaine |
| `questions_prod.json` (814 Ko) | `data/catalogue/*.json` (15 fichiers) | Découpage + migration de taxonomie |
| `questions_prod_backup.json` | — | Sorti du dépôt, tracé dans le rapport de migration |
| `*.py` (9 scripts) | `outils/**` | Unifié, testé, chemins relatifs |
| `supabase_schema.sql` | `sql/supabase-schema.sql` | Énumérations étendues, `question_id` élargi |
| `tests/` (2 bancs) | `tests/` (12 fichiers) | Réécrits sur modules importables |
| `docs/` (2 fichiers) | `docs/` (6 fichiers) | Complétés |

## 4. Conventions de nommage des dossiers

| Dossier | Contenu |
|---|---|
| `src/` | Code applicatif. Un dossier = un domaine fonctionnel. |
| `data/` | Données versionnées : catalogue, épreuves, schémas, migrations. |
| `assets/` | Ressources statiques non textuelles et styles. |
| `sql/` | Scripts de base de données exécutables manuellement. |
| `outils/` | Chaîne de production de contenu. Hors production. |
| `tests/` | Tests automatisés. Hors production. |
| `docs/` | Documentation, décisions d'architecture. |
| `scripts/` | Utilitaires de vérification. Hors production. |

## 5. Fichiers exclus du suivi Git

```
node_modules/
__pycache__/
*.pyc
.venv/
.env
.env.*
.vercel
.DS_Store
# Fichiers de travail locaux de la chaîne de contenu
outils/rapports/*.tmp
# Sortis de compilation — jamais versionnés, car le catalogue est versionné
dist/
build/
```

> **Note sur le dossier `donnees_validees/` de la V1.** Il est gitignoré et
> inexistant. La V1 échoue donc à garantir que le catalogue est reconstructible
> depuis le dépôt. La V2 corrige ce point : `data/catalogue/` est versionné et
> la commande de compilation fusionne au lieu de remplacer.

## 6. Fichiers supprimés et leur raison

| Fichier V1 | Raison de la suppression en V2 |
|---|---|
| `questions_prod_backup.json` | Archive de 2 550 questions, jamais utilisée en production, état divergent du catalogue actif. Tracé dans `data/migrations/rapport-audit-v1.json`. |
| `corriger_encodage.py` | Correction ponctuelle de mojibake. La logique est absorbée par `outils/controleurs/validateur_lot.py` (normalisation d'encodage à l'entrée). |
| `corriger_fichier_source.py` | Idem, + chemin Windows codé en dur. |
| `convertir_questions.py` | Migration ponctuelle depuis un fichier local. Remplacé par `outils/commandes/migrer_v1_v2.py`, qui est rejouable. |
| `pipeline.py`, `ajouter_questions.py`, `validateur.py`, `detecteur_doublons.py`, `generer_production.py` | Absorbés dans `outils/duc_cli.py` + `outils/controleurs/*`. |
| `skills-lock.json` | Verrouillage de compétences d'outils de développement. Sans objet pour l'application. |
| `.claude/`, `.agents/`, `.vscode/` | Configuration d'éditeurs, déjà ignorée. |

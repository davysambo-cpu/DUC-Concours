# DUC Concours — V2

> Application de révision pour les concours professionnels du Burkina Faso.
> PWA statique, sans étape de build, utilisable hors-ligne.

DUC Concours permet à un candidat de s'entraîner en conditions réelles
d'examen, depuis n'importe quel appareil, avec ou sans connexion, et de
mesurer ses progrès matière par matière.

## 1. Ce que contient ce dépôt

| Élément | Emplacement | Rôle |
|---|---|---|
| Application | `index.html`, `src/`, `assets/` | PWA statique : quatre écrans, deux modales |
| Catalogue | `data/catalogue/` | 1 254 questions publiées, découpées en 15 domaines |
| Plans d'épreuve | `data/epreuves/` | Les plans sont des **données**, pas du code |
| Chaîne de contenu | `outils/` | Contrôle, import, compilation, audit, migration |
| Tests | `tests/` | 16 suites `node --test` |
| Cahier des charges | `SPEC/` | 438 exigences normatives, registre et traçabilité |
| Documentation | `docs/` | Architecture, ADR, guides |
| Déploiement | `vercel.json`, `.github/workflows/` | Vercel (statique) et CI GitHub |

Le cahier des charges est normatif : **chaque exigence `DUC-V2-###` est
opposable**, et l'application est vérifiée contre lui.

## 2. Lancer l'application

L'application est **statique** : il n'y a ni compilation, ni bundler, ni
framework. Un serveur de fichiers suffit.

```bash
# Servir le dossier racine en HTTP (obligatoire : le service worker exige
# un contexte sécurisé, localhost suffit)
python3 -m http.server 8080

# puis ouvrir http://localhost:8080
```

Avec Node :

```bash
npx --yes serve .
```

### Ce qu'il faut savoir avant de tester

- Le catalogue est chargé depuis `data/catalogue/` ; il est versionné.
- L'application démarre **sans** variable Supabase : elle fonctionne alors
  en mode local seul (authentification et administration désactivées).
- Les bibliothèques tierces sont **servies localement** depuis
  `assets/vendor/` : aucun CDN, aucune dépendance réseau à l'exécution.

## 3. Variables d'environnement

| Variable | Nécessaire pour | Valeur |
|---|---|---|
| `VITE_SUPABASE_URL` | Comptes cloud et administration | URL du projet Supabase |
| `VITE_SUPABASE_ANON_KEY` | Comptes cloud et administration | Clé `anon` publique |

Ce ne sont **pas** des secrets : la clé `anon` est conçue pour être exposée au
navigateur, et ce sont les politiques RLS de `sql/supabase-schema.sql` qui
protègent les données. Aucune clé `service_role` ne doit jamais apparaître
dans le dépôt ni dans le code client.

## 4. Tests

```bash
npm ci          # dépendances de développement (jsdom, ajv)
npm test        # les 16 suites front
npm run test:pipeline   # pytest : outils/tests
npm run valider:spec    # validation du cahier des charges
npm run verifier:arborescence  # conformité à l'arborescence normative
npm run verifier:spec   # en-têtes, chemins, secrets
```

`npm run verify` enchaîne tests, arborescence et vérification de la
spécification.

## 5. Chaîne de contenu

Le catalogue n'est jamais édité à la main : il est **fusionné** par la
commande de compilation. La chaîne complète est décrite dans
`docs/production-contenu.md`.

```bash
# 1. Contrôler un lot entrant (non destructif)
python3 -m outils.commandes.controler_lot mon-lot.json

# 2. Simuler puis intégrer
python3 -m outils.commandes.importer_lot mon-lot.json --simulation
python3 -m outils.commandes.importer_lot mon-lot.json

# 3. Compiler le manifeste et auditer
python3 -m outils.commandes.compiler_catalogue
python3 -m outils.commandes.auditer_catalogue
```

Un point d'entrée unique regroupe ces commandes :

```bash
python3 outils/duc_cli.py --help
```

## 6. Déploiement

- **Hébergement** : Vercel, plan Hobby, aucune étape de build
  (`buildCommand: null`, `outputDirectory: "."`).
- **Base** : Supabase, plan Free. Le DDL est dans `sql/supabase-schema.sql`.
- **Déploiement** : fusion sur `main` → CI verte → Vercel détecte le push.
- **Sécurité** : CSP sans `unsafe-inline` pour `script-src`, HSTS,
  anti-framing, anti-MIME-sniffing, Permissions Policy. Les dossiers
  `SPEC/`, `outils/`, `tests/`, `scripts/`, `docs/` et `sql/` ne sont jamais
  servis.

## 7. Où trouver quoi

| Question | Réponse |
|---|---|
| Que doit faire l'application ? | `SPEC/` — cahier des charges normatif |
| Comment est-elle construite ? | `docs/architecture.md` |
| Pourquoi ces choix ? | `docs/decisions/` — un ADR par décision |
| Comment produire du contenu ? | `docs/production-contenu.md` |
| Comment contribuer ? | `docs/guide-contributeur.md` |
| Où en est le parcours énergie ? | `docs/parcours-energie.md` |

## 8. Licence

MIT — voir `LICENSE`.

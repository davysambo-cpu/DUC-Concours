# 01 — Déploiement, CI et infrastructure

## 1. Cible

| Élément | Valeur |
|---|---|
| Hébergement | Vercel (plan Hobby) |
| Base | Supabase (plan Free) |
| Dépôt | GitHub, branche `main` protégée |
| Domaine | `prepaconcours-<projet>.vercel.app` |
| Build | Aucun (statique) |
| Node | 20 LTS (utilisé par la CI et les tests) |

**DUC-V2-661.** L'application DOUT être déployable en statique,
sans étape de build.

**DUC-V2-662.** Le déploiement DOUT provenir de la branche
`main` du dépôt GitHub, après passage de la CI.

## 2. Arborescence servie

Vercel sert la racine du dépôt. Il faut donc **empêcher** la publication
des dossiers de développement.

`vercel.json` :

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "buildCommand": null,
  "outputDirectory": ".",
  "cleanUrls": true,
  "trailingSlash": false,
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
        { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
        { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; connect-src 'self' https://*.supabase.co; frame-ancestors 'none'; base-uri 'self'; form-action 'self'" }
      ]
    },
    {
      "source": "/sw.js",
      "headers": [
        { "key": "Cache-Control", "value": "no-cache, no-store, must-revalidate" },
        { "key": "Service-Worker-Allowed", "value": "/" }
      ]
    },
    {
      "source": "/data/catalogue/(.*).json",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=300, must-revalidate" }
      ]
    }
  ]
}
```

**Explications des en-têtes :**

| En-tête | Rôle |
|---|---|
| `X-Content-Type-Options: nosniff` | Empêche l'interprétation forcée d'un type MIME |
| `X-Frame-Options: DENY` | Anti-framing (redondant avec `frame-ancestors`) |
| `Referrer-Policy` | Réduit la fuite d'URL vers des tiers |
| `Permissions-Policy` | Coupe les API non utilisées |
| `Strict-Transport-Security` | Force le HTTPS pendant 2 ans |
| `Content-Security-Policy` | Restreint les sources de script, style, police, image et connexion |

**Notes CSP :**
- `'unsafe-inline'` pour les scripts est nécessaire en V1 (scripts inline dans
  `index.html`). **La V2 déplace tous les scripts dans des fichiers
  externes** et supprime `'unsafe-inline'` de `script-src`.
- Chart.js est servi **localement** (`assets/vendor/chart.umd.min.js`) : aucune
  autorisation de CDN n'est nécessaire.
- `https://*.supabase.co` est nécessaire pour l'API cloud.

**DUC-V2-663.** La CSP de production ne DOUT PAS
contenir `unsafe-inline` pour `script-src`.

**DUC-V2-664.** Chart.js DOIT être servi localement, sans
dépendance à un CDN externe.

**DUC-V2-665.** La directive `connect-src` DOUT autoriser
`https://*.supabase.co`.

## 3. Fichiers exclus de la publication

| Chemin | Raison |
|---|---|
| `outils/` | Chaîne de production, jamais servie |
| `tests/` | Tests, jamais servis |
| `SPEC/` | Cahier des charges, jamais servi |
| `scripts/` | Utilitaires de vérification |
| `docs/` | Documentation interne |
| `sql/` | Scripts de base de données |
| `.github/` | CI |

**DUC-V2-063** (alias). `outils/`, `tests/`, `SPEC/`, `scripts/`,
`docs/` et `sql/` ne DOIVENT PAS être exposés en production.

**DUC-V2-666.** Le fichier
`SPEC/outils/valider_spec.py` ne DOIT PAS être accessible en production.

## 4. Intégration continue

`.github/workflows/ci.yml` :

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  securite:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci --omit=optional
      - run: npm audit --audit-level=high
      - name: Audit des secrets
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      - name: Vérification des en-têtes de sécurité
        run: node scripts/verifier-spec.js --en-tetes

  tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npm test
      - run: python -m pytest outils/tests -q

  specification:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.11' }
      - run: python SPEC/outils/valider_spec.py
```

**DUC-V2-667.** La CI DOUT exécuter les tests front, les tests
du pipeline et la validation de la spécification.

**DUC-V2-668.** La CI DOUT effectuer un audit de dépendances et
une recherche de secrets.

**DUC-V2-669.** La CI DOUT vérifier que `vercel.json` déclare
les en-têtes de sécurité attendus.

## 5. Service worker

**Fichier :** `src/pwa/service-worker.js`, enregistré en racine pour
dominer tout le périmètre.

**Stratégies :**

| Ressource | Stratégie |
|---|---|
| `index.html`, `src/**`, `assets/styles/**` | **Network-first**, repli cache |
| `data/catalogue/*.json` | **Stale-while-revalidate** |
| `data/catalogue/catalogue.manifest.json` | **Network-first**, repli cache |
| `icon.svg`, `manifest.json` | **Cache-first** |
| Requêtes vers `*.supabase.co` | **Jamais cachées** |

**Règles :**
- Le `sw.js` lui-même est toujours récupéré réseau (`no-cache`).
- Un message `SKIP_WAITING` permet d'activer une mise à jour.
- L'ancienne version du cache est supprimée à l'activation.

**DUC-V2-670.** Le service worker DOUT servir l'application
hors-ligne complètement, y compris le catalogue.

**DUC-V2-671.** Le service worker ne DOUT PAS mettre en
cache les requêtes vers Supabase.

**DUC-V2-672.** Le catalogue DOUT suivre une
stratégie stale-while-revalidate, afin qu'une mise à jour du contenu soit
visible sans invalidation en dur.

**DUC-V2-673.** Une nouvelle version du service worker
DOUT proposer l'activation immédiate à l'utilisateur.

## 6. Configuration cloud et variables d'environnement

La configuration cloud n'est **pas** injectée au build : l'application est
servie sans étape de build (DUC-V2-001) et reçoit sa configuration par le
fichier statique `config.js` décrit en
`00-VISION/03-decisions-architecturales.md` §D13.

| Source | Contenu | Quand |
|---|---|---|
| `config.js` versionné | URL Supabase + clé `anon` publique | Valeurs par défaut, toujours présentes |
| `api/config.js` (réécriture Vercel) | Mêmes clés, lues dans l'environnement de la plateforme | Prend le dessus sur la version versionnée |

Variables d'environnement **de la plateforme**, lues par `api/config.js` :

| Variable | Où | Valeur |
|---|---|---|
| `SUPABASE_URL` | Environnement Vercel | URL du projet Supabase |
| `SUPABASE_ANON_KEY` | Environnement Vercel | Clé `anon` publique |

**Ce ne sont pas des secrets** : la clé `anon` est conçue pour être exposée
au navigateur, et c'est la RLS qui protège les données.

Les variables de la CI (jetons de service) ne sont nécessaires qu'au
déploiement Vercel, géré par l'intégration GitHub.

**DUC-V2-674.** Aucune clé secrète Supabase ne DOUT être
présente dans le dépôt ni dans le code client.

**DUC-V2-358** (alias). L'application DOUT démarrer sans
variable Supabase, en mode local seul.

**DUC-V2-681.** La CI DOIT échouer si `config.js` ou le code client
contiennent une valeur de type `service_role` ou `sb_secret_`.

**DUC-V2-682.** Le déploiement DOUT publier `config.js` avec un en-tête
`Cache-Control` interdisant le cache périmé, afin qu'un changement
d'environnement soit visible sans redéploiement.

**DUC-V2-683.** Le service worker DOUT exclure `config.js` de son cache
persistant et adopter pour cette ressource une stratégie « réseau d'abord,
repli sur le cache ».

## 7. Configuration Supabase

| Réglage | Valeur |
|---|---|
| Auth > Site URL | `https://prepaconcours-<projet>.vercel.app` |
| Auth > Redirect URLs | idem + `/**` |
| Auth > Email confirmations | **Actives** |
| Database > Policies | celles de `sql/supabase-schema.sql` |

**DUC-V2-675.** La confirmation par courriel DOIT être
activée : c'est la barrière qui empêche l'usage abusif de la plateforme.

## 8. PWA

`manifest.json` :

```json
{
  "name": "DUC Concours",
  "short_name": "DUC",
  "description": "Préparation aux concours professionnels du Burkina Faso",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "background_color": "#f4f2ea",
  "theme_color": "#183b32",
  "lang": "fr",
  "dir": "ltr",
  "icons": [
    { "src": "icon.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any" }
  ]
}
```

**DUC-V2-676.** Le manifeste DOUT déclarer `lang: "fr"` et
`dir: "ltr"`.

**DUC-V2-677.** L'icône DOIT être un SVG unique, distinct et
utilisable à toutes les tailles.

## 9. Déploiement

1. Merge de la PR sur `main`.
2. La CI passe.
3. Vercel détecte le push et déploie.
4. Vérification : `https://prepaconcours-<projet>.vercel.app` charge,
   `#hero-question-total` affiche 1 254.
5. Le service worker sert la version précédente jusqu'à l'activation.

**DUC-V2-678.** Le déploiement DOUT être vérifié
manuellement sur l'URL de production après chaque fusion.

## 10. Sauvegardes

| Donnée | Sauvegarde |
|---|---|
| Catalogue | Versionné dans Git — sauvegarde naturelle |
| Comptes | Sauvegarde Supabase automatique (plan Free) |
| Sessions | Sauvegarde Supabase automatique |
| Statistiques locales | **Aucune** — données de l'appareil, non récupérables |

**DUC-V2-679.** La perte du cache local DOUT être
acceptée et documentée : les statistiques d'apprentissage ne sont pas
synchronisées.

## 11. Repli

Si Supabase est indisponible :
- l'application démarre ;
- toutes les fonctions de révision fonctionnent ;
- l'authentification et l'administration sont désactivées avec un bandeau.

Si le manifeste du catalogue est inaccessible :
- le catalogue local est utilisé ;
- un bandeau « Catalogue non mis à jour » est affiché.

**DUC-V2-680.** L'application DOUT rester pleinement
fonctionnelle pour la révision si Supabase ou le réseau sont indisponibles.

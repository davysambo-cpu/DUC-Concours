# ADR-002 — Découpage en modules ES, un module par domaine fonctionnel

- **Statut** : accepté
- **Date** : 2026
- **Exigences** : `DUC-V2-003`, `DUC-V2-004`, `DUC-V2-007`

## Contexte

La V1 concentrates 1 900 lignes de JavaScript dans un seul `app.js`, et 968
lignes de plus dans `adminDashboard.js`. Aucun de ces fichiers n'est
testable : il faut un navigateur, un catalogue complet et un compte
administrateur pour vérifier quoi que ce soit.

Le découpage ne doit pas être arbitraire : trop fin, il multiplie les
imports ; trop grossier, il ne résout rien.

## Décision

**Le front est découpé en modules ES, un module par domaine fonctionnel, de
400 lignes au maximum.**

Les modules sont regroupés par dossier, chaque dossier correspondant à une
couche :

```
src/
├── main.js              Point d'entrée : amorçage, ordre d'initialisation
├── config/              Constantes, indexation des plans
├── core/                Base64, aléatoire, erreurs, bus d'événements
├── donnees/             Catalogue, questions, schémas, migrations
├── base-locale/         Dexie, sessions, statistiques, progression, signalements
├── cloud/               Client Supabase, authentification, autorisation, sync
├── metier/              Plan, tirage, boucle de session, correction, parcours
├── interface/           Écrans, navigation, en-tête, accueil, modes, session…
├── pwa/                 Service worker, manifeste
└── utilitaires/         Formatage fr-FR, aides DOM
```

Deux règles complètent le découpage :

1. **Aucune lecture du DOM par `window`.** Un module qui a besoin d'un
   élément le reçoit en paramètre, ou passe par un registre typé. C'est ce
   qui rend le rendu testable sous jsdom sans navigateur.
2. **Le contenu passe toujours par `textContent`.** `innerHTML` n'est
   utilisé nulle part : une question de catalogue ou une saisie utilisateur
   ne peut pas injecter de HTML.

## Conséquences

### Positives

- **Testabilité directe.** `node --test` importe un module sans navigateur.
  Les 16 suites s'exécutent en quelques secondes, sans réseau.
- **Lisibilité.** Un module a une responsabilité identifiable ; on sait où
  chercher.
- **Évolution sans casse.** Modifier le moteur de tirage n'oblige pas à
  toucher l'interface, et réciproquement.
- **Cloisonnement des dépendances.** Le métier ne connaît pas le DOM ; il
  est donc utilisable dans un contexte serveur ou un script.

### Négatives

- **Imports à écrire.** Les modules ES imposent des imports
  explicites ; c'est le prix de l'absence de bundler.
- **Responsabilités à définir.** Le découpage n'est gratuit que s'il est
  écrit. C'est le rôle de ce document et de `SPEC/10-ARBORESCENCE/`.
- **Grands modules possibles.** Un module de rendu peut facilement dépasser 400
  lignes ; le contrôle automatisé (`scripts/verifier-spec.js`) le signale.

## Vérification

- `scripts/verifier-spec.js` échoue si un module dépasse 400 lignes ou lit
  le DOM par `window`.
- `tests/test-securite.test.js` échoue si `innerHTML` apparaît dans `src/`.

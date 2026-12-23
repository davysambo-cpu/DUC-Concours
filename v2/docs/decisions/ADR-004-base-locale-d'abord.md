# ADR-004 — La base locale d'abord, le cloud ensuite

- **Statut** : accepté
- **Date** : 2026
- **Exigences** : `DUC-V2-009`, `DUC-V2-010`, `DUC-V2-358`, `DUC-V2-679`,
  `DUC-V2-680`

## Contexte

Le contexte impose ses contraintes : couverture réseau irrégulière,
appareils d'entrée modestes, budget public. Une application qui suppose une
connexion permanente exclut une part importante de ses utilisateurs.

La V1 synchronisait déjà certaines données avec Supabase, mais la base
locale n'était pas la source de vérité : en cas d'échec réseau, l'état
affiché pouvait diverger de l'état réel.

La question à trancher : **quelle est la source de vérité ?**

## Décision

**La base locale (IndexedDB) est la source de vérité. Le cloud est une
copie de synchronisation, jamais un prérequis.**

Règles qui en découlent :

1. **Toute action est persistée localement avant toute tentative de
   synchronisation.** Si l'envoi échoue, l'action n'est pas perdue : elle
   reste dans `sync_queue`.
2. **L'application démarre et fonctionne entièrement sans Supabase.** Sans
   configuration, l'authentification et l'administration sont désactivées et
   un bandeau l'annonce ; la révision, elle, n'est pas affectée.
3. **L'envoi est idempotent.** La clé d'idempotence est l'identifiant local
   de la session ou du signalement : un rejeu ne crée pas de doublon.
4. **Les statistiques d'apprentissage ne sont pas synchronisées.** Elles
   restent sur l'appareil. C'est un choix assumé : la perte du cache local
   est acceptée et documentée.
5. **Seules les sessions et les signalements sont synchronisés.**

```
┌──────────────┐   toujours    ┌──────────────┐   au mieux    ┌───────────┐
│  IndexedDB   │ ───────────► │  IndexedDB   │ ───────────► │  Supabase │
│  (action)    │               │ sync_queue   │               │           │
└──────────────┘               └──────────────┘               └───────────┘
                                     échec ?                      échec ?
                                     la donnée reste                la donnée reste
                                     sur l'appareil                 sur l'appareil
```

## Conséquences

### Positives

- **Hors-ligne complet.** Les trois modes de révision et le parcours de
  spécialité fonctionnent sans réseau, catalogue compris (cache du service
  worker).
- **Aucun risque de perte.** Une coupure réseau ne perd rien : la file
  d'attente est persistée.
- **Coût nul.** Supabase Free suffit ; l'application reste utilisable si le
  projet est suspendu.
- **Confidentialité.** Les statistiques d'apprentissage — le comportement le
  plus intime — ne quittent jamais l'appareil.

### Négatives

- **Pas de suivi multi-appareils** des statistiques d'apprentissage. Un
  candidat qui change de téléphone repart de zéro.
- **Deux sources de vérité à tenir cohérentes.** Le résolveur de conflits
  est nécessaire : en cas de conflit, la version serveur remplace la ligne
  locale (409), et le traitement est idempotent.
- **Diagnostic plus complexe.** Un état peut être « local, en attente
  d'envoi ». L'interface doit montrer ce bandeau.

## Points de vigilance

- L'identifiant local de session (`sess_<horodatage>`) est la clé
  d'idempotence. Il ne doit jamais être reconstruit d'une autre façon.
- Une erreur 401 (session expirée) n'est pas une erreur réseau : la donnée
  reste en file, l'utilisateur est invité à se reconnecter.
- La file d'attente est ordonnée : les envois sont tentés dans l'ordre
  d'insertion, et l'échec d'un élément n'isole pas les suivants.

## Vérification

- `tests/test-base-locale.test.js` vérifie la persistance avant
  synchronisation et la reprise.
- `tests/test-synchronisation.test.js` vérifie l'idempotence, l'ordre de la
  file, l'isolation des échecs, le traitement des erreurs 401 et 409, et
  l'absence de synchronisation des statistiques.

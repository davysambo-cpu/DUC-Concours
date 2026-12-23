# 10 — Synchronisation cloud

## 1. Principe

La synchronisation est **différée, asynchrone et idempotente**. Elle ne
bloque jamais l'expérience du candidat.

```
Action utilisateur
   ↓
Écriture locale IndexedDB        ← toujours, immédiatement
   ↓
Ajout à sync_queue                ← toujours, immédiatement
   ↓
(plus tard) vidage de sync_queue  ← si en ligne et authentifié
   ↓
Upsert côté Supabase              ← idempotent
   ↓
Marquage « synchronisé »          ← local
```

**DUC-V2-010** (alias). Toute action synchronisable DOUT être
persistée localement avant toute tentative de synchronisation.

**DUC-V2-395.** L'absence de réseau ou de compte ne
DOUT produire aucune erreur visible ni aucune perte de données.

## 2. File d'attente

Table `sync_queue` (voir `20-MODELE-DONNEES/05` §2.3).

| Type | Charge utile | Cible |
|---|---|---|
| `session` | `{ local_session_id, mode, matiere, epreuve_id, specialite, score_total, total_questions, duree_secondes, date_passage }` | `exam_sessions` |
| `signalement` | `{ question_id, commentaire, motif, date_signalement }` | `question_reports` |

**DUC-V2-396.** La file d'attente DOUT être ordonnée par
horodatage d'insertion.

**DUC-V2-114** (alias). Un échec de synchronisation ne DOUT pas
bloquer les éléments suivants.

**DUC-V2-397.** Un élément ayant échoué plus de 10 fois doit
être marqué `echec` et retiré de la file active, sans être perdu : il reste
consultable dans l'historique local.

## 3. Vidage de la file

```
synchroniserDonnees() :

  1. Si pas de réseau → return (la file reste intacte)
  2. Si pas de session authentifiée → return
  3. Si une synchronisation est déjà en cours → return (pas de parallélisme)
  4. Pour chaque élément de la file, dans l'ordre :
       a. envoyer
       b. succès → marquer 'envoye', puis supprimer l'élément
       c. échec → incrémenter tentatives, enregistrer l'erreur, passer au suivant
  5. Mettre à jour le badge de synchronisation
```

**DUC-V2-398.** La synchronisation ne DOUT jamais
s'exécuter en parallèle avec elle-même.

**DUC-V2-399.** La synchronisation DOIT être déclenchée
automatiquement au retour du réseau (`online`), à la connexion d'un compte, et
après chaque session terminée.

**DUC-V2-400.** La synchronisation DOIT pouvoir être déclenchée
manuellement depuis l'en-tête.

## 4. Idempotence

La clé d'idempotence est `local_session_id` pour les sessions, et
`(user_id, question_id)` pour les signalements.

Côté base :

```sql
constraint unique_user_local_session unique (user_id, local_session_id)
constraint unique_user_question unique (user_id, question_id)
```

Le client utilise `upsert` sur ces clés.

**DUC-V2-401.** La synchronisation d'une session déjà
synchronisée ne DOUT créer aucune seconde ligne.

**DUC-V2-402.** La synchronisation d'un signalement
déjà synchronisé ne DOUT créer aucune seconde ligne.

**DUC-V2-403.** Le client DOUT utiliser `upsert` sur les clés
d'idempotence, et non `insert`.

## 5. Gestion des erreurs

| Erreur | Traitement |
|---|---|
| Réseau indisponible | Stopper, laisser la file intacte |
| 401 (session expirée) | Marquer la session cloud comme expirée, inviter à se reconnecter, **ne pas perdre** la file |
| 403 (non autorisé) | Marquer l'élément en `echec`, message « Compte non autorisé » |
| 409 (conflit d'unicité) | Considérer la synchronisation comme réussie (déjà synchronisé) |
| 5xx | Réessayer au prochain cycle, incrémenter `tentatives` |
| Erreur de schéma (400) | Marquer l'élément en `echec` avec le message, le signaler dans l'interface |

**DUC-V2-404.** Une erreur 401 ne DOUT PAS provoquer la
perte de la file d'attente.

**DUC-V2-405.** Une erreur 409 DOIT être traitée comme une
synchronisation réussie, puisque la donnée est déjà présente.

**DUC-V2-406.** Toute erreur de synchronisation DOIT être
visible dans l'interface (badge d'état), sans être bloquante.

## 6. Badge d'état de synchronisation

L'en-tête affiche un badge :

| État | Affichage |
|---|---|
| Hors ligne | `Hors ligne` + icône, classe `.hors-ligne` |
| En ligne, non connecté | `Local` + icône |
| En ligne, connecté, file vide | `Synchronisé` + coche |
| En ligne, connecté, file non vide | `Synchronisation…` + spinner |
| Erreur | `Sync à vérifier` + point d'exclamation |

**DUC-V2-407.** L'en-tête DOUT afficher l'état de synchronisation
courant.

**DUC-V2-408.** L'état « hors ligne » DOUT être
distinguable visuellement de l'état « local ».

## 7. Conflit entre appareils

Deux appareils peuvent synchroniser des sessions distinctes : pas de
conflit, car `local_session_id` est différent.

Un même appareil réinitialisé et réutilisé peut répliquer des `local_session_id`
identiques : l'`upsert` écrase la ligne existante, ce qui est le comportement
voulu (même session, mêmes données).

Les statistiques d'apprentissage ne sont pas synchronisées : aucun conflit
possible.

**DUC-V2-409.** La synchronisation entre deux appareils ne
DOUT pas générer de conflit sur les sessions.

**DUC-V2-410.** Le rattachement d'un candidat à
un compte sur un second appareil ne DOUT pas écraser ses statistiques
locales.

## 8. Volume et performance

| Élément | Volume attendu |
|---|---|
| Session | ~600 octets JSON |
| Signalement | ~300 octets JSON |
| File après 1 an d'usage modéré | ~200 entrées |

**DUC-V2-411.** La file d'attente DOUT être purgée des éléments
envoyés, afin de ne pas croître indéfiniment.

**DUC-V2-412.** La synchronisation ne DOUT PAS s'exécuter
pendant une session de quiz en cours, afin de ne pas perturber le
chronomètre.

## 9. Limitation assumée

**Les statistiques d'apprentissage ne suivent pas le candidat d'un appareil à
l'autre.** Un candidat qui révise sur téléphone puis sur ordinateur verra sa
couverture repartir de zéro sur le second appareil.

C'est un choix : synchroniser des compteurs incrémentaux Offline-First
introduit des conflits_currents difficiles à résoudre et sans bénéfice
pédagogique fort. Le sujet est documenté ici pour que la décision soit
explicite et révisable.

**DUC-V2-147** (alias). Les statistiques d'apprentissage ne
DOIVENT pas être synchronisées vers le cloud.

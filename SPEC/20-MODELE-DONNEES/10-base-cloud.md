# 10 — Base cloud (Supabase)

Ce document décrit le modèle de la base distante.

Le **DDL normatif** est `SPEC/20-MODELE-DONNEES/04-sql-supabase.sql`. Le
chemin **exécutable** dans le dépôt V2 est `sql/supabase-schema.sql` : c'est
une copie générée à partir du fichier normatif, régénérée par la chaîne
d'outils, et vérifiée identique par la CI. Il n'existe qu'un seul chemin
d'exécution.

**DUC-V2-194.** Le fichier `sql/supabase-schema.sql` du
dépôt V2 DOUT être une copie exacte du fichier normatif
`SPEC/20-MODELE-DONNEES/04-sql-supabase.sql`, régénérée par la chaîne
d'outils.

**DUC-V2-195.** Un seul chemin d'exécution du
DDL cloud ne DOIT être cité dans la documentation : `sql/supabase-schema.sql`.

## 1. Principe

> **La base cloud ne contient jamais les questions.**

Elle ne stocke que trois choses : les **comptes**, les **sessions** (trace
d'activité) et les **signalements** (retours qualité). Le catalogue est
embarqué dans l'application et versionné dans le dépôt.

Conséquences :
- pas de table `questions` côté cloud ;
- pas de politique RLS sur les questions ;
- le catalogue est lisible par quiconque télécharge l'application — c'est
  assumé : le contenu est public et pédagogique.

## 2. Tables de référence

| Table | Rôle |
|---|---|
| `roles` | `etudiant`, `admin` |
| `modes_session` | `standard`, `unidisciplinaire`, `entrainement`, `specialite` |
| `statuts_signalement` | `nouveau`, `corrige`, `rejete` |

**DUC-V2-196.** Les énumérations DOIVENT être
représentées par des tables de référence, et non par des types `enum` :
ajouter une valeur ne doit pas nécessiter une migration destructrice.

**DUC-V2-197.** La table `modes_session` DOIT contenir
exactement les quatre modes `standard`, `unidisciplinaire`, `entrainement` et
`specialite`, et la contrainte de clé étrangère sur `exam_sessions.mode` DOIT
les accepter tous les quatre.

## 3. Table `profiles`

| Colonne | Type | Contraintes |
|---|---|---|
| `id` | `uuid` | PK, FK `auth.users(id)` ON DELETE CASCADE |
| `email` | `varchar(150)` | UNIQUE, NOT NULL |
| `nom_complet` | `varchar(100)` | NOT NULL |
| `role` | `varchar(20)` | FK `roles(code)`, défaut `etudiant` |
| `est_autorise` | `boolean` | NOT NULL, défaut `false` |
| `date_inscription` | `timestamptz` | NOT NULL, défaut `now()` |

Index : `profiles_role_idx`, `profiles_est_autorise_idx`.

## 4. Table `exam_sessions`

| Colonne | Type | Contraintes |
|---|---|---|
| `id` | `uuid` | PK, défaut `gen_random_uuid()` |
| `user_id` | `uuid` | FK `profiles(id)` ON DELETE CASCADE |
| `local_session_id` | `varchar(64)` | NOT NULL |
| `mode` | `varchar(30)` | FK `modes_session(code)` |
| `epreuve_id` | `varchar(80)` | nullable |
| `matiere` | `varchar(50)` | nullable |
| `score_total` | `integer` | NOT NULL, ≥ 0 |
| `total_questions` | `integer` | NOT NULL, > 0 |
| `duree_secondes` | `integer` | NOT NULL, ≥ 0 |
| `date_passage` | `timestamptz` | NOT NULL |
| `date_synchronisation` | `timestamptz` | NOT NULL, défaut `now()` |

Contrainte d'idempotence : `unique (user_id, local_session_id)`.

Index : `exam_sessions_user_id_idx`, `exam_sessions_date_passage_idx`.

## 5. Table `question_reports`

| Colonne | Type | Contraintes |
|---|---|---|
| `id` | `uuid` | PK, défaut `gen_random_uuid()` |
| `user_id` | `uuid` | FK `profiles(id)` ON DELETE CASCADE |
| `question_id` | `varchar(64)` | NOT NULL |
| `commentaire` | `text` | nullable |
| `statut` | `varchar(20)` | FK `statuts_signalement(code)`, défaut `nouveau` |
| `date_signalement` | `timestamptz` | NOT NULL, défaut `now()` |

Contrainte d'idempotence : `unique (user_id, question_id)`.

**DUC-V2-198.** La colonne `question_id` DOIT être
en `varchar(64)` — et non `varchar(32)` comme en V1 — afin d'accepter les
identifiants normalisés `{PREFIXE}-{DOMAINE}-{NNNN}`, et la contrainte
`unique (user_id, question_id)` DOUT exister.

Index : `question_reports_user_id_idx`, `question_reports_statut_idx`.

## 6. Table `report_reviews`

| Colonne | Type | Contraintes |
|---|---|---|
| `id` | `uuid` | PK, défaut `gen_random_uuid()` |
| `report_id` | `uuid` | FK `question_reports(id)` ON DELETE CASCADE |
| `admin_id` | `uuid` | FK `profiles(id)` ON DELETE CASCADE |
| `note` | `text` | nullable |
| `ancien_statut` | `varchar(20)` | nullable |
| `nouveau_statut` | `varchar(20)` | NOT NULL |
| `created_at` | `timestamptz` | NOT NULL, défaut `now()` |

## 7. Fonctions

| Fonction | Rôle |
|---|---|
| `public.creer_profil_nouvel_utilisateur()` | Déclencheur `AFTER INSERT ON auth.users` : crée le profil avec `nom_complet` |
| `public.est_admin()` | `true` si le profil de `auth.uid()` a `role = 'admin'` ET `est_autorise` |
| `public.compter_signalements_en_attente()` | Compteur pour le badge de l'espace de gestion |

**DUC-V2-199.** `est_admin()` DOIT être une fonction
`SECURITY DEFINER` avec `search_path` fixé, et EXÉCUTE DOIT être révoqué à
`anon` et `public`, accordé à `authenticated`.

**DUC-V2-200.** Le profil `profiles` DOIT être créé
automatiquement à l'inscription, par un déclencheur `AFTER INSERT ON
auth.users`, et non par le client.

## 8. RLS — politique par table

| Table | `select` | `insert` | `update` | `delete` |
|---|---|---|---|---|
| `profiles` | `id = auth.uid()` OU `est_admin()` | — | `est_admin()` | — |
| `exam_sessions` | `user_id = auth.uid()` OU `est_admin()` | `user_id = auth.uid()` | — | — |
| `question_reports` | `est_admin()` | `user_id = auth.uid()` | `est_admin()` | — |
| `report_reviews` | `est_admin()` | `est_admin()` | `est_admin()` | `est_admin()` |

**DUC-V2-201.** La RLS DOIT être activée sur les quatre tables
`profiles`, `exam_sessions`, `question_reports` et `report_reviews`.

**DUC-V2-202.** Toutes les politiques d'administration
DOIVENT s'appuyer sur `public.est_admin()`, et non sur une comparaison
directe de rôle dans chaque politique.

**DUC-V2-203.** Un utilisateur non-admin ne
DOIT pouvoir lire que la ligne de profil qui le concerne.

**DUC-V2-204.** La mise à jour de `est_autorise` DOIT
être réservée : `UPDATE` global révoqué à `authenticated`, seul
`UPDATE (est_autorise)` accordé, et la politique vérifie `est_admin()`.

## 9. Droits

```sql
grant select on profiles, exam_sessions, question_reports, report_reviews to authenticated;
grant insert on exam_sessions, question_reports, report_reviews to authenticated;
grant update on question_reports to authenticated;
grant select on roles, modes_session, statuts_signalement to authenticated;
```

`anon` ne reçoit **aucun** droit sur ces tables.

**DUC-V2-205.** Le rôle `anon` ne DOIT recevoir aucun
droit en lecture ni en écriture sur les tables de la plateforme.

## 10. Ce qui n'existe pas côté cloud

| Objet | Absence | Raison |
|---|---|---|
| Table `questions` | Absente | Le catalogue est embarqué et versionné |
| Table `themes` | Absente | Les thèmes sont derivés du catalogue |
| Table `epreuves` | Absente | Les plans d'épreuve sont des fichiers versionnés |
| Statistiques par question | Absentes | Elles sont locales à l'appareil |
| Signalements vus par le candidat | Absents | Le candidat n'a pas besoin de les relire |

**DUC-V2-206.** Le schéma cloud ne DOIT pas
contenir de table `questions` : le catalogue est un artefact versionné dans le
dépôt, embarqué dans l'application.

## 11. Procédure d'installation

1. Créer le projet Supabase.
2. Exécuter `sql/supabase-schema.sql` dans le SQL Editor.
3. Activer la confirmation par courriel dans `Authentication > Providers > Email`.
4. Renseigner l'URL du site et l'URL de redirection.
5. Renseigner la configuration runtime : soit versionner `config.js` avec
   l'URL du projet et la clé `anon`, soit définir `SUPABASE_URL` et
   `SUPABASE_ANON_KEY` dans l'environnement Vercel pour la réécriture
   `/config.js` (voir `00-VISION/03-decisions-architecturales.md` §D13).
6. Créer le premier administrateur :
   ```sql
   update public.profiles set role = 'admin', est_autorise = true
   where email = 'admin@example.bf';
   ```

**DUC-V2-207.** La promotion d'un compte en administrateur
DOIT se faire par une instruction SQL explicite, jamais par l'interface.

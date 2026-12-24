# 01 — Entités et liens

## 1. Vue d'ensemble

```
                        ┌────────────────────┐
                        │      Question      │  (immuable en identité,
                        │  id, domaine,      │   versionnée en contenu)
                        │  theme, type, …    │
                        └─────────┬──────────┘
                                  │ appartient à
                                  ▼
                        ┌────────────────────┐
                        │   Domaine / Thème  │  référentiel statique
                        └─────────┬──────────┘
                                  │ utilisé par
                                  ▼
     ┌──────────────────────────────────────────────────┐
     │                   Plan d'épreuve                │  (donnée déclarative)
     │  durée, longueur, quotas par domaine/thème,     │
     │  comportement (correction, Leitner, mélange)     │
     └─────────┬────────────────────────────────────────┘
               │ instancié en
               ▼
     ┌──────────────────────────────────────────────────┐
     │                    Session                       │  (donnée utilisateur)
     │  local_session_id, epreuve_id, questions[],      │
     │  reponses[], score, durée, date                  │
     └───────┬───────────────────────────┬──────────────┘
             │ génère                    │ alimente
             ▼                           ▼
     ┌────────────────────┐   ┌────────────────────────────┐
     │ Statistiques       │   │  File de synchronisation   │
     │ par question       │   │  (session, signalement)    │
     │ (vues, échecs, …)  │   └────────────┬───────────────┘
     └────────────────────┘                │ push idempotent
                                            ▼
                                   ┌────────────────────┐
                                   │  Supabase (cloud)  │
                                   │  profiles          │
                                   │  exam_sessions     │
                                   │  question_reports  │
                                   │  report_reviews    │
                                   └────────────────────┘
```

## 2. Question

Entité **immuable en identité**, mutable en contenu via `version`.

| Champ | Type | Nullable | Rôle |
|---|---|---|---|
| `id` | string | non | Identifiant unique et immuable |
| `domaine` | enum (15 valeurs) | non | Rattachement de premier niveau, obligatoire |
| `theme` | string | non | Sous-domaine, unique dans son domaine |
| `type` | `single` \| `multiple` | non | Nombre de bonnes réponses attendues |
| `question` | string | non | Énoncé |
| `options` | string[4] | non | Quatre propositions, distinctes |
| `reponses_correctes` | int[] | non | Index 0-based |
| `explication` | string | non | Justification affichée |
| `difficulte` | enum | oui (mais obligatoire si `statut=publie`) | Calibrage |
| `references` | object[] | oui | Sources vérifiables |
| `version` | int ≥ 1 | non | Révision de contenu |
| `date_creation` | date | non | `AAAA-MM-JJ` |
| `date_derniere_modification` | date | non | `AAAA-MM-JJ` |
| `statut` | enum | non | `publie`, `en_relecture`, `retire`, `suspendu` |
| `origine` | object | oui | Traçabilité V1 / lot |

**Règle d'or :** `id` ne change jamais. Un identifiant retiré passe dans
`data/catalogue/reserved-ids.json`.

**DUC-V2-091.** Toute question DOIT porter un `domaine`
explicite et un `theme` non vide.

**DUC-V2-092.** Le couple `domaine` / `theme` DOIT
être unique dans le catalogue.

**DUC-V2-093.** Une question `statut != 'publie'` DOUT
être exclue de tout tirage.

**DUC-V2-094.** Une question DOIT avoir `statut = 'publie'`
pour être comptée dans les compteurs de disponibilité d'une spécialité.

**DUC-V2-095.** Une modification du contenu d'une
question DOUT incrémenter `version` et mettre à jour
`date_derniere_modification`.

## 3. Domaine

Référentiel statique de 15 entrées. Ce sont les seules valeurs possibles de
`Question.domaine`.

| Slug | Libellé affiché | Source V1 | Migrées | Publiées |
|---|---|---|---|---|
| `mathematiques` | Mathématiques | `matiere=mathematiques` | 100 | 90 |
| `physique` | Physique | `matiere=physique` | 98 | 88 |
| `chimie` | Chimie | `matiere=chimie` | 97 | 87 |
| `biologie` | Biologie | `matiere=biologie` | 101 | 94 |
| `svt` | SVT | `matiere=svt` | 34 | 31 |
| `culture_generale` | Culture générale | `matiere=culture_generale` | 124 | 112 |
| `burkina_faso` | Burkina Faso | `matiere=burkinafaso` | 326 | 317 |
| `questions_mixtes` | Questions mixtes | `matiere=general` | 460 | 415 |
| `technologie_generale` | Technologie générale | — (vide) | 0 | 0 |
| `electrotechnique` | Électrotechnique | `matiere=electrotechnique` | 20 | 20 |
| `electronique` | Électronique | — (vide) | 0 | 0 |
| `energies_renouvelables` | Énergies renouvelables | — (vide) | 0 | 0 |
| `energie_photovoltaique` | Énergie photovoltaïque | — (vide) | 0 | 0 |
| `machines_industrielles` | Moteurs et machines industrielles | — (vide) | 0 | 0 |
| `transformateurs` | Transformateurs | — (vide) | 0 | 0 |
| | | **Total** | **1 360** | **1 254** |

Les six derniers domaines sont **vides** : ce sont les banques de la
spécialité énergie à préparer. Leur existence dans le référentiel est
nécessaire pour que le parcours de spécialité puisse les afficher et les
déverrouiller au fur et à mesure.

**DUC-V2-096.** Le référentiel des domaines est une
liste fermée de 15 valeurs, identique dans le schéma JSON, dans le code et
dans la documentation.

**DUC-V2-097.** Un domaine sans question DOIT rester
visible dans le référentiel et DOUT être signalé comme « banque vide » plutôt
que masqué.

## 4. Thème

Second niveau, libre mais maîtrisé. Le catalogue V1 en compte 84 couples
(`categorie`, `matiere`) distincts, ramenés à 84 thèmes V2.

Règles :
- Un thème appartient à **un seul** domaine.
- Le libellé affiché est le libellé du thème, suffixé du domaine quand il
  est ambigu (ex. « Cryptographie (Culture générale) »).
- Les thèmes sont regroupés en **catégories** pour le parcours de spécialité :
  `categorie` dans le plan d'épreuve = un ensemble de thèmes listés
  explicitement.

**DUC-V2-098.** Un thème DOUT appartenir à exactement un
domaine.

**DUC-V2-099.** Chaque thème DOIT avoir un libellé
affichable, dérivé automatiquement ou déclaré.

## 5. Plan d'épreuve

Entité **de configuration**, versionnée dans `data/epreuves/`. Décrite en
détail dans `03-schema-epreuve.json`.

| Champ | Rôle |
|---|---|
| `id` | Identifiant kebab-case stable |
| `libelle`, `description` | Affichage |
| `duree_minutes` | `null` = pas de chronomètre |
| `longueur` | `fixe` / `variable` / `tout_le_catalogue` |
| `sections[]` | Quotas par domaine, thème ou catégorie |
| `culture_generale` | Quota et thèmes prioritaires de la partie culture générale |
| `comportement` | Correction immédiate, mélange, Leitner, seuil de réussite |
| `disponibilite` | Seuil par cible, message d'indisponibilité |
| `specialite` | Rattachement facultatif à une spécialité |

**DUC-V2-100.** Le total des quotas de `sections` DOUT être
exactement égal à la longueur de l'épreuve.

**DUC-V2-007** (alias). Une épreuve DOUT pouvoir être ajoutée sans
modifier le moteur de tirage.

**DUC-V2-008** (alias). Un plan ne respectant pas
`03-schema-epreuve.json` DOUT être rejeté au chargement, avec la liste des
violations.

## 6. Session

Donnée **utilisateur**, créée en local, synchronisée optionalment.

| Champ | Type | Rôle |
|---|---|---|
| `local_session_id` | `sess_{ms}` | Clé primaire logique, clé d'idempotence |
| `epreuve_id` | string | Plan d'épreuve |
| `mode` | enum | `standard`, `unidisciplinaire`, `entrainement`, `specialite` |
| `matiere` | string \| null | Matière ciblée (mode unidisciplinaire) |
| `specialite` | string \| null | Spécialité (mode spécialité) |
| `questions` | object[] | Liste tirée, avec l'ordre des propositions mélangé |
| `reponses` | object[] | `{ question_id, selection, correct, temps_reponse_ms }` |
| `index_courant` | int | Position de reprise |
| `score_total` | int | Nombre de bonnes réponses |
| `total_questions` | int | Longueur de l'épreuve |
| `duree_secondes` | int | **Mesurée**, jamais déduite |
| `date_passage` | ISO 8601 | Horodatage de fin |
| `etat` | enum | `en_cours`, `terminee`, `abandonnee` |
| `sync_state` | enum | `local`, `en_attente`, `synchronisee`, `echec` |

**DUC-V2-101.** Une session DOUT persister son état après
**chaque** réponse, pour permettre la reprise.

**DUC-V2-102.** `duree_secondes` DOUT être calculée par
différence d'horodatages, jamais par `total_questions × 60 − temps restant`.

**DUC-V2-103.** `duree_secondes` doit être nulle ou
positive, et ne doit pas dépasser `duree_minutes × 60` majoré d'une tolérance
de 30 s (arrondi de l'horloge du navigateur).

**DUC-V2-104.** La durée d'une épreuve sans chronomètre
(`duree_minutes = null`) DOUT être enregistrée telle quelle, sans plafond.

## 7. Statistique par question

| Champ | Type | Rôle |
|---|---|---|
| `id` | string | `id` de la question |
| `vues` | int | Nombre de fois servie |
| `succes` | int | Nombre de réponses correctes |
| `echecs` | int | Nombre de réponses incorrectes |
| `derniere_reponse` | date | Date de la dernière réponse |
| `boite_leitner` | int 1..5 | Boîte de Leitner courante |

**DUC-V2-105.** Le tri Leitner DOUT placer en tête les
questions jamais vues, puis celles ayant le plus fort taux d'échec.

## 8. Signalement

| Champ | Type | Rôle |
|---|---|---|
| `id` | int auto | Local |
| `question_id` | string | Question concernée |
| `commentaire` | string | Texte libre du candidat |
| `motif` | enum | `erreur_reponse`, `formulation`, `doublon`, `autre` |
| `date_signalement` | ISO 8601 | Date |
| `sync_state` | enum | État de synchronisation |

**DUC-V2-106.** Un candidat DOUT pouvoir signaler
une question depuis n'importe quel écran de session.

**DUC-V2-107.** Un même candidat DOUT pouvoir signaler une
même question **une seule fois** ; une seconde tentative ne crée pas de
doublon et informe le candidat.

**DUC-V2-108.** Le signalement DOUT être persisté
localement avant toute tentative de synchronisation.

## 9. Profil et compte

| Champ | Type | Rôle |
|---|---|---|
| `id` | uuid | Identité Supabase Auth |
| `email` | string | Courriel, unique |
| `nom_complet` | string | Affichage |
| `role` | `etudiant` \| `admin` | Rôle |
| `est_autorise` | bool | Autorisation d'accès à la plateforme |
| `date_inscription` | timestamptz | Traçabilité |

**DUC-V2-011** (alias). Un candidat dont `est_autorise`
est faux DOUT être refusé à la connexion, avec un message explicite distinct
de celui d'un identifiant faux.

**DUC-V2-012** (alias). Un utilisateur sans rôle `admin` DOUT être
refusé à l'espace de gestion, côté client et côté base.

## 10. Suivi de signalement

Entité d'administration : l'historique des décisions sur un signalement.

| Champ | Type | Rôle |
|---|---|---|
| `id` | uuid | Identifiant |
| `report_id` | uuid | Signalement traité |
| `admin_id` | uuid | Administrateur ayant décidé |
| `note` | string | Commentaire de décision |
| `ancien_statut` | enum | Statut avant décision |
| `nouveau_statut` | enum | Statut après décision |
| `created_at` | timestamptz | Horodatage |

**DUC-V2-109.** Tout changement de statut d'un signalement
DOUT produire une entrée de suivi.

**DUC-V2-110.** L'espace de gestion DOUT permettre de
consulter l'historique complet d'un signalement.

## 11. Identifiants et cardinalités

| Relation | Cardinalité | Contrainte |
|---|---|---|
| Question → Domaine | N:1 | `domaine` obligatoire |
| Question → Thème | N:1 | `theme` obligatoire, unique par domaine |
| Plan → Section | 1:N | quotas sommés = longueur |
| Session → Plan | N:1 | `epreuve_id` |
| Session → Question | N:N | liste figée au tirage |
| Session → Statistique | 1:N | 1 statistique par question servie |
| Signalement → Question | N:1 | `question_id` |
| Signalement → Utilisateur | N:1 | 1 signalement max par (utilisateur, question) |
| Suivi → Signalement | 1:N | historique |

# 05 — Base locale (IndexedDB / Dexie)

## 1. Rôle

La base locale est la **source de vérité de l'expérience candidat**. Elle
doit permettre l'intégralité des trois modes de révision et du parcours de
spécialité **sans réseau**.

**DUC-V2-009** (alias). Le mode hors-ligne DOUT couvrir
l'intégralité des trois modes de révision et le parcours de spécialité.

## 2. Schéma Dexie

Nom de la base : `PrepaConcoursDB_v3` (la V1 utilise `PrepaConcoursDB_v2` ;
le saut de version permet une migration propre depuis la V1).

```js
db.version(3).stores({
  // 1. Catalogue local (copie du catalogue livré, décodé)
  questions: 'id, domaine, theme, matiere, statut, difficulte',

  // 2. Historique des séances
  exam_sessions: '++id, &local_session_id, mode, matiere, specialite, date_passage, etat',

  // 3. File d'attente de synchronisation cloud
  sync_queue: '++id, type, local_session_id, entite_id, timestamp, etat',

  // 4. Sauvegarde instantanée d'une séance en cours (anti-perte)
  quiz_en_cours: 'id, date_maj',

  // 5. Statistiques de répétition espacée, par question
  stats_par_question: 'id, vues, echecs, succes, derniere_reponse, boite_leitner',

  // 6. Signalements
  questions_signalees: '++id, question_id, date_signalement, sync_state, &[question_id+user_id]'
});
```

### 2.1 Table `questions`

| Champ | Type | Index | Rôle |
|---|---|---|---|
| `id` | string | primaire | Identifiant de la question |
| `domaine` | string | oui | Domaine |
| `theme` | string | oui | Thème |
| `matiere` | string | oui | **Dérivé** du domaine, pour la compatibilité d'affichage |
| `statut` | string | oui | Filtre de publication |
| `difficulte` | string | oui | Calibrage |
| `question` | string | — | Énoncé |
| `options` | string[] | — | Propositions |
| `reponses_correctes` | number[] | — | Index (décodés) |
| `explication` | string | — | Explication (décodée) |
| `type` | string | — | `single` / `multiple` |
| `version` | number | — | Version de contenu |
| `references` | object[] | — | Sources |
| `date_creation` | string | — | Date |
| `date_derniere_modification` | string | — | Date |

> **Différence avec la V1.** La V1 indexe `categorie` et stocke les réponses
> et explications **encodées en Base64** dans IndexedDB. La V2 stocke le
> contenu **décodé** : le décodage est fait une fois, au chargement.
> Conséquence directe : une recherche ou un filtre sur le texte de
> l'explication devient possible, et le risque d'erreur d'encodage au décodage
> disparaît du chemin critique.

**DUC-V2-111.** Le catalogue DOUT être stocké décodé dans
IndexedDB.

**DUC-V2-015** (alias). Un changement de version de catalogue
DOUT remplacer uniquement les domaines dont l'empreinte a changé, jamais la
base entière.

### 2.2 Table `exam_sessions`

| Champ | Type | Rôle |
|---|---|---|
| `id` | number auto | Clé interne |
| `local_session_id` | string, unique | `sess_{ms}` — clé d'idempotence cloud |
| `epreuve_id` | string | Plan d'épreuve |
| `mode` | string | `standard`, `unidisciplinaire`, `entrainement`, `specialite` |
| `matiere` | string \| null | Matière ciblée |
| `specialite` | string \| null | Spécialité |
| `questions` | object[] | Liste tirée, avec ordre des propositions |
| `reponses` | object[] | `{ question_id, selection[], correct, temps_reponse_ms }` |
| `index_courant` | number | Position de reprise |
| `score_total` | number | Bonnes réponses |
| `total_questions` | number | Longueur |
| `duree_secondes` | number | Durée mesurée |
| `date_passage` | string | ISO 8601 |
| `etat` | string | `en_cours`, `terminee`, `abandonnee` |
| `sync_state` | string | `local`, `en_attente`, `synchronisee`, `echec` |

**DUC-V2-112.** Une session terminée DOUT être conservée au
moins 24 mois, puis purgable par une commande de maintenance explicite.

**DUC-V2-113.** La liste `questions` d'une session
DOIT être figée au tirage : une modification ultérieure du catalogue ne doit
pas modifier une session en cours.

### 2.3 Table `sync_queue`

| Champ | Type | Rôle |
|---|---|---|
| `id` | number auto | Clé |
| `type` | string | `session` \| `signalement` |
| `local_session_id` | string | Cible (session) |
| `entite_id` | string \| number | Cible (signalement) |
| `payload` | object | Données à envoyer |
| `timestamp` | string | Ordre d'envoi |
| `etat` | string | `en_attente`, `envoye`, `echec` |
| `tentatives` | number | Nombre de tentatives |
| `derniere_erreur` | string \| null | Message de la dernière erreur |

**DUC-V2-114.** Un élément en échec ne doit jamais
bloquer les éléments suivants de la file.

**DUC-V2-115.** La synchronisation DOUT être idempotente :
réenvoyer une session déjà synchronisée ne doit pas créer de doublon côté
cloud.

### 2.4 Table `quiz_en_cours`

| Champ | Type | Rôle |
|---|---|---|
| `id` | string | Toujours `'actif'` (une seule séance à la fois) |
| `local_session_id` | string | Session concernée |
| `index_courant` | number | Question courante |
| `reponses` | object[] | Réponses déjà données |
| `temps_restant` | number \| null | Secondes restantes (si chronométrée) |
| `date_maj` | string | Dernière mise à jour |

**DUC-V2-116.** Une seule séance en cours peut coexister ;
le démarrage d'une nouvelle séance demande confirmation et remplace
l'ancienne après sauvegarde.

### 2.5 Table `stats_par_question`

| Champ | Type | Rôle |
|---|---|---|
| `id` | string | `id` de la question |
| `vues` | number | Nombre d'expositions |
| `succes` | number | Bonnes réponses |
| `echecs` | number | Mauvaises réponses |
| `derniere_reponse` | string | Date |
| `boite_leitner` | number 1..5 | Boîte courante |

**DUC-V2-117.** Une réponse donnée doit mettre à jour la
statistique de la question **avant** la fin de la session, afin qu'une
fermeture brutale ne perde pas l'information.

### 2.6 Table `questions_signalees`

| Champ | Type | Rôle |
|---|---|---|
| `id` | number auto | Clé |
| `question_id` | string | Question signalée |
| `user_id` | string \| null | Auteur (null = local, non connecté) |
| `commentaire` | string | Texte libre |
| `motif` | string | `erreur_reponse`, `formulation`, `doublon`, `autre` |
| `date_signalement` | string | Date |
| `sync_state` | string | État de synchronisation |

**DUC-V2-118.** Un même candidat ne DOUT avoir qu'un
signalement par question ; la contrainte d'unicité composite
`[question_id+user_id]` est déclarée dans le schéma Dexie.

## 3. Chargement initial du catalogue

Séquence au démarrage :

```
1. Lire data/catalogue/catalogue.manifest.json (réseau)
   → si échec : lire le manifeste mis en cache par le service worker
   → si échec : continuer avec le catalogue en base locale
2. Comparer version_locale vs version_distante
   → identiques : ne rien télécharger
   → différentes : ne télécharger que les domaines dont l'empreinte a changé
3. Pour chaque domaine téléchargé :
     a. valider chaque question contre le schéma
     b. si le schéma échoue : conserver l'ancien domaine, journaliser l'erreur
     c. sinon : écrire dans un lot, puis remplacer le domaine en une transaction
4. Mettre à jour le manifeste local
5. Rafraîchir le tableau de bord si le total a changé
```

**DUC-V2-119.** Le remplacement d'un domaine DOUT
s'effectuer dans une transaction Dexie unique : en cas d'échec, l'ancien
domaine est intact.

**DUC-V2-120.** Un catalogue qui échoue à se
charger en ligne ne DOUT pas empêcher l'application de démarrer si un
catalogue local existe.

**DUC-V2-121.** Un domaine qui échoue à la
validation DOUT conserver sa version précédente, et l'erreur doit être
visible dans la console **et** dans le journal applicatif.

## 4. Reprise de séance

À chaque validation de réponse :

```
1. Mettre à jour stats_par_question
2. Mettre à jour quiz_en_cours (index, réponses, temps restant)
3. Si mode chronométré : recalculer le temps restant depuis l'horodatage de
   début, jamais depuis une décrémentation accumulée
```

Au rechargement de la page :

```
1. Lire quiz_en_cours
2. Si présent :
     a. Recalculer le temps restant depuis l'horodatage
     b. Proposer « Reprendre où vous en étiez » sur l'écran d'accueil
3. Si l'épreuve est chronométrée et que le temps est écoulé :
     a. Clôturer automatiquement la session
     b. Afficher le bilan
```

**DUC-V2-122.** Le temps restant DOUT être
recalculé depuis un horodatage absolu à chaque affichage, afin de survivre à
la mise en veille du téléphone ou à la suspension de l'onglet.

**DUC-V2-123.** Une session chronométrée dont le temps
est écoulé pendant l'absence du candidat DOIT être clôturée automatiquement et
son bilan affiché.

**DUC-V2-124.** La reprise DOUT restituer l'état exact :
mêmes questions, même ordre des propositions, mêmes réponses déjà données.

## 5. Purge et maintenance

| Commande | Effet |
|---|---|
| Purger les sessions de plus de 24 mois | Supprime les lignes `exam_sessions` concernées |
| Purger les statistiques orphelines | Supprime les `stats_par_question` dont la question n'existe plus |
| Réinitialiser toutes les données locales | Vide les 6 tables, conserve le catalogue |

**DUC-V2-125.** Une purge ne DOUT jamais supprimer le
catalogue local.

**DUC-V2-126.** Aucune action de l'application ne DOUT
entraîner la perte d'une donnée locale déjà enregistrée : session, statistique,
signalement, reprise ou progression.

**DUC-V2-127.** La réinitialisation DOIT demander une
confirmation explicite listant ce qui sera effacé.

## 6. Quota de stockage

| Contenu | Taille estimée | Action si quota dépassé |
|---|---|---|
| Catalogue (1 360 questions décodées) | ~2,5 Mo | Refuser le cache complet, servir le catalogue en mémoire |
| Sessions (24 mois) | ~1 Mo / 100 sessions | Purge automatique au-delà de 1 000 sessions |
| Statistiques | ~200 Ko | Purge des questions retirées |

**DUC-V2-128.** L'application DOUT détecter l'échec
d'écriture IndexedDB (quota ou mode privé) et basculer sur un mode dégradé
**explicitement annoncé** au candidat.

## 7. Navigateur en mode privé

Firefox et Safari en navigation privée limitent IndexedDB. La V2 doit :

1. Tenter l'ouverture de la base.
2. En cas d'échec, utiliser un substitut **en mémoire** (`Map`).
3. Informer le candidat : « Vos données ne seront pas conservées après
   fermeture de l'onglet. »

**DUC-V2-129.** Le mode dégradé DOUT être annoncé au
candidat par un bandeau persistant.

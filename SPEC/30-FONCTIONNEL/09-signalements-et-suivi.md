# 09 — Signalements et suivi administratif

## 1. Signalement par le candidat

### 1.1 Déclencheur

Bouton « Signaler cette question » présent :
- sur l'écran de session, sous chaque question ;
- sur chaque entrée de la feuille de correction du bilan.

**DUC-V2-106** (alias). Un candidat DOUT pouvoir signaler
une question depuis n'importe quel écran de session.

### 1.2 Modale de signalement

```
┌─────────────────────────────────────────┐
│ Signaler cette question           [✕]  │
│                                          │
│ Q12. <énoncé tronqué à 120 caractères>  │
│                                          │
│ Motif :  [ Erreur de réponse ▾ ]         │
│          • Erreur de réponse             │
│          • Formulation ambiguë          │
│          • Doublon                        │
│          • Autre                          │
│                                          │
│ Précisions (facultatif) :                │
│ [____________________________________]   │
│ [____________________________________]   │
│                                          │
│           [ Annuler ]  [ Envoyer ]       │
└─────────────────────────────────────────┘
```

### 1.3 Traitement

```
signalerQuestion(questionId, motif, commentaire) :

  1. Vérifier l'unicité : un signalement de CETTE question par CE candidat
     n'existe pas déjà (local ET cloud)
  2. Si un signalement existe déjà :
       → ne pas créer de doublon
       → informer : « Cette question a déjà été signalée. »
       → RETURN
  3. Créer l'enregistrement local avec sync_state = 'en_attente'
  4. Si en ligne ET authentifié : synchroniser immédiatement
  5. Fermer la modale et confirmer
```

**DUC-V2-107** (alias). Un même candidat ne DOUT pouvoir signaler
une même question qu'une seule fois ; une seconde tentative ne crée pas de
doublon et informe le candidat.

**DUC-V2-108** (alias). Le signalement DOUT être persisté
localement avant toute tentative de synchronisation.

**DUC-V2-384.** Le signalement DOUT être
synchronisé immédiatement si le candidat est connecté et en ligne, et rester
en file d'attente sinon.

### 1.4 Validation du commentaire

- Le motif est obligatoire.
- Le commentaire est facultatif, limité à 1 000 caractères.
- Le candidat ne peut pas signaler deux fois la même question.

**DUC-V2-385.** Le motif du signalement DOUT
être obligatoire.

**DUC-V2-386.** Le commentaire du signalement
ne DOUT pas dépasser 1 000 caractères.

## 2. Détection automatique de doublons

Indépendamment du signalement manuel, le contrôleur de lot (§ couche 50)
détecte les questions dont l'énoncé est proche d'une question existante
(simillarité ≥ 85 %).

**Règle de conception.** Un doublon doit être détecté **même si la question
d'origine a été rejetée pour un autre motif**. Autrement dit, la détection de
doublon est **indépendante** de la validation des autres critères : une
question rejetée pour « nombre de propositions incorrect » peut aussi être un
doublon, et les deux informations doivent être remontées.

**DUC-V2-387.** La détection de doublon DOUT être
effectuée indépendamment de la validation des autres critères d'un lot.

**DUC-V2-388.** Chaque anomalie DOUT être signalée
**une seule fois** dans le rapport, même si elle viole plusieurs règles.

**DUC-V2-389.** Le rapport de contrôle d'un lot
DOUT énumérer chaque rejet avec sa cause, sans doublon d'affichage.

## 3. Traitement côté administration

### 3.1 Table des signalements

| Colonne | Contenu |
|---|---|
| Question | identifiant + énoncé tronqué |
| Auteur | nom du candidat |
| Motif | libellé |
| Commentaire | texte du candidat |
| Date | horodatage |
| Statut | `nouveau` / `corrige` / `rejete` |
| Actions | changer de statut, ouvrir le suivi |

**DUC-V2-390.** L'espace de gestion DOUT présenter les
signalements dans une table filtrable par statut.

### 3.2 Changement de statut

```
changerStatut(reportId, nouveauStatut, note) :
  1. Vérifier que l'utilisateur est admin (client + RLS)
  2. Mettre à jour question_reports.statut
  3. Insérer une ligne dans report_reviews :
       { report_id, admin_id, note, ancien_statut, nouveau_statut }
  4. Rafraîchir la table
```

**DUC-V2-109** (alias). Tout changement de statut DOUT produire une
entrée de suivi.

**DUC-V2-012** (alias). Le changement de statut DOUT être refusé
côté client pour un utilisateur non-admin, et refusé côté base par la RLS.

### 3.3 Suivi

Le suivi affiche, par signalement, l'historique complet :
- qui a décidé ;
- quand ;
- l'ancien statut et le nouveau statut ;
- la note de décision.

**DUC-V2-110** (alias). L'espace de gestion DOUT permettre de consulter
l'historique complet des décisions sur un signalement.

### 3.4 Résolution d'un signalement

Quand un signalement est marqué « corrigé », la question concernée doit être
corrigée dans le catalogue. La V2 ne peut pas modifier le catalogue en
production depuis l'interface d'administration (le catalogue est un artefact
versionné). La procédure est donc :

1. L'administrateur identifie la question fautive.
2. Il note la correction dans le suivi du signalement.
3. La correction est appliquée dans `data/catalogue/<domaine>.json` par la
   chaîne d'outils, avec incrément de `version`.
4. Le catalogue est recompilé et redéployé.

**DUC-V2-391.** Un signalement marqué « corrigé »
DOUT être accompagné d'une note décrivant la correction apportée.

**DUC-V2-392.** L'interface d'administration ne
DOIT PAS prétendre modifier le catalogue en production ; le suivi doit
renvoyer à la chaîne de publication.

## 4. Compteurs et badges

| Emplacement | Compteur |
|---|---|
| Badge de l'espace de gestion | Nombre de signalements `nouveau` |
| Tableau de bord candidat | Nombre de signalements en attente de synchronisation |

**DUC-V2-393.** Le compteur de signalements en attente
DOUT être visible dans l'en-tête de l'espace de gestion.

## 5. Rétention

Les signalements et leur suivi sont conservés indéfiniment : ils sont le
journal qualité du catalogue.

**DUC-V2-394.** Les signalements et leur historique
de décisions ne DOIVENT pas être purgés par la commande de purge des
sessions.

## 6. Résumé du parcours complet

```
Candidat                         Contrôleur                 Administration
────────                         ──────────                 ─────────────

constate une erreur
        │
        ▼
signale ─────────────────────────► (file locale)
        │
        │ synchronisation
        ▼
                              question_reports
                              (statut = 'nouveau')
                                     │
                                     ▼
                                badge admin
                                     │
                                     ▼
                              admin examine
                                     │
                    ┌────────────────┼────────────────┐
                    ▼                ▼                ▼
                 corrige          rejete          note de suivi
                    │                │                │
                    ▼                ▼                ▼
              report_reviews   report_reviews   report_reviews
                    │
                    ▼
        correction dans le catalogue
        (outils → version → compilation → déploiement)
                    │
                    ▼
              question corrigée mise à jour
```

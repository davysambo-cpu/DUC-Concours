# 05 — Correction et bilan

## 1. Écran de bilan

Structure de l'écran (identifiants conservés de la V1 pour faciliter la
migration du HTML) :

```
#bilan
├── .bilan-entete
│   ├── #bilan-titre            "Votre bilan"
│   └── .bilan-score-bloc
│       ├── #bilan-score-note   nombre de bonnes réponses
│       └── #bilan-score-max    "/ 60"
├── #bilan-mention              mention contextuelle (couleur variable)
├── .bilan-statistiques          score, durée, questions, matière
└── #liste-accordions-correction accordion par question
```

## 2. Bloc score

| Élément | Contenu |
|---|---|
| Note | `score_total` en entier |
| Maximum | `/ total_questions` |
| Pourcentage | `round(ratio × 100)` avec `%` (affiché en plus de la note) |
| Durée | `mm:ss` ou `h mm:ss` si ≥ 1 h |
| Matière | libellé du domaine ou de l'épreuve |
| Mode | libellé du mode |
| Date | horodatage local formaté en `fr-FR` |

**DUC-V2-322.** Le bilan DOUT afficher le score, le maximum, le
pourcentage, la durée, la matière, le mode et la date de la session.

**DUC-V2-323.** Le pourcentage DOIT être arrondi à l'entier
le plus proche.

## 3. Mention

| Ratio | Texte | Couleur |
|---|---|---|
| ≥ 0,80 | 🏆 Excellent ! Vous êtes prêt pour le concours ! | `--succes` |
| ≥ 0,50 | 👍 Bon travail ! Encore quelques révisions. | `--primaire` |
| < 0,50 | ⚠️ Courage ! Révisez les questions signalées ci-dessous. | `--danger` |

**DUC-V2-132** (alias). Les trois mentions et leurs seuils DOIVENT être
conservés à l'identique.

**DUC-V2-324.** La mention DOUT utiliser la couleur de la
variable CSS correspondante, appliquée via une classe (et non un style
inline), afin que le thème reste pilotable.

## 4. Feuille de correction

Pour chaque question, dans l'ordre de la session :

```
┌─────────────────────────────────────────────────────────────┐
│ ▌ Q12. <énoncé complet>                                    │  ← bordure gauche
│ ▌                                                              │    verte ou rouge
│ ▌ Votre réponse : B ❌ | Bonne réponse : A, C                 │
│ ▌ Explication : <texte de l'explication>                      │
│ ▌ [Domaine] [Thème]                        [Signaler]         │
└─────────────────────────────────────────────────────────────┘
```

Règles :

- La bordure gauche est **verte** (5 px) si la réponse est juste, **rouge**
  si elle est fausse.
- Les lettres sont `A`, `B`, `C`, `D` correspondant aux index 0..3.
- « Aucune » est affiché si le candidat n'a pas répondu.
- L'explication est affichée dans un bloc gris clair en italique.
- Les mots « Votre réponse » et « Bonne réponse » sont en texte simple ; la
  bonne réponse est en gras vert.

**DUC-V2-325.** La correction DOUT afficher, pour chaque
question, la réponse du candidat, la bonne réponse et l'explication.

**DUC-V2-326.** Une question omise DOUT afficher « Aucune »
comme réponse du candidat.

**DUC-V2-327.** Chaque entrée de correction DOUT permettre
au candidat de signaler la question.

**DUC-V2-328.** La feuille de correction DOUT présenter les
questions dans l'ordre de la session.

## 5. Statistiques affichées dans le bilan

| Indicateur | Source |
|---|---|
| Score | Session |
| Durée | Session |
| Progression depuis la session précédente | Historique local, même épreuve |
| Nouvelles questions rencontrées | Statistiques par question |

**DUC-V2-144** (alias). Le bilan DOUT afficher la progression par
rapport à la session précédente de la même épreuve.

## 6. Actions disponibles

| Action | Effet |
|---|---|
| Refaire une session identique | Relance le même plan avec les mêmes paramètres |
| Revoir les questions ratées | Lance une révision libre des questions ratées de cette session |
| Retour à l'accueil | Revient à l'écran d'accueil |

**DUC-V2-329.** Le bilan DOUT proposer « Refaire une session » et
« Revoir les questions ratées ».

**DUC-V2-330.** « Revoir les questions ratées » DOUT ouvrir une
session de révision libre ne contenant que les questions ratées, dans la
limite de la longueur maximale.

## 7. Persistance du bilan

Le bilan est **reconstruit** depuis la session enregistrée, jamais stocké
séparément. Cela évite toute divergence entre l'historique et ce qui est
affiché.

**DUC-V2-331.** Le bilan DOUT être reconstruit depuis la
session enregistrée.

**DUC-V2-332.** Un historique de sessions consultable DOUT
permettre de revoir le bilan d'une session passée.

## 8. Cas limites

| Cas | Comportement |
|---|---|
| Session de 0 question (impossible par construction) | Le bilan ne s'affiche pas ; message d'erreur |
| Explication vide en base | Le bloc « Explication » est omis, sans casser l'affichage |
| Question supprimée du catalogue depuis la session | La correction utilise la copie figée dans la session |
| Session reprise après plusieurs jours | La durée affichée est la durée réelle de la session, pas la durée d'absence |

**DUC-V2-333.** La correction DOUT utiliser la copie des
questions figée dans la session, afin qu'une modification ultérieure du
catalogue ne modifie pas un bilan déjà rendu.

**DUC-V2-334.** Une session reprise après une longue
absence DOUT afficher la durée **réelle** de travail, hors temps d'absence.

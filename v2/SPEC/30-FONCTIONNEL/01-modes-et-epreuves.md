# 01 — Modes et épreuves

## 1. Vue d'ensemble

La V2 expose **quatre points d'entrée** pour le candidat, tous réduits à un
moteur unique piloté par un plan d'épreuve.

| Point d'entrée | Mode | Épreuve | Durée | Longueur | Correction |
|---|---|---|---|---|---|
| Concours blanc | `standard` | `concours-blanc-global` | 60 min | 60 | En fin de session |
| Entraînement par matière | `unidisciplinaire` | `entrainement-matiere` | 40 min | 40 | En fin de session |
| Révision libre | `entrainement` | `revision-libre` | aucune | 10 / 20 / 30 / 40 | Immédiate |
| Concours de spécialité | `specialite` | `concours-specialite-energie` | 60 min | 60 | En fin de session |

## 2. Concours blanc global

**Identité.** `id: concours-blanc-global`, mode `standard`.

**Composition V2.** Le plan déclare explicitement ses sources :

```json
{
  "id": "concours-blanc-global",
  "libelle": "Concours blanc",
  "sousTitre": "Simulation complète",
  "description": "Mise en situation réelle avec chronomètre.",
  "duree_minutes": 60,
  "longueur": { "mode": "fixe", "valeur": 60 },
  "sections": [
    {
      "type": "theme",
      "cibles": ["specialite"],
      "quota": 40,
      "repartition": "proportionnelle",
      "seuil_activation": 3
    },
    {
      "type": "theme",
      "cibles": ["culture_generale"],
      "quota": 20,
      "repartition": "egale"
    }
  ],
  "comportement": {
    "correction_immediate": false,
    "melanger_options": true,
    "melanger_questions": true,
    "utiliser_leitner": false,
    "statut_reussi": 60
  }
}
```

> **Correction d'E2.** En V1, la section « spécialité » du concours global est
> tirée de `categorie === 'specialite'`, catégorie qui contient 30 questions
> de Biologie, 25 de Burkina Faso et 20 d'Électrotechnique. En V2, la section
> est déclarée par **thèmes** ; l'ensemble « spécialité » est l'union
> explicite des 7 domaines techniques du parcours énergie. Si ces domaines
> n'ont pas assez de questions, le plan le déclare et le concours est
> indisponible — au lieu de servir de la biologie.

**DUC-V2-026** (alias). Le tirage du concours blanc global
DOUT déclarer explicitement les domaines et thèmes tirés, et ne DOUT plus
filtrer sur une catégorie ambiguë.

**DUC-V2-100** (alias). Le total des quotas des sections DOUT être
exactement égal à la longueur de l'épreuve.

## 3. Entraînement par matière

**Identité.** `id: entrainement-matiere`, mode `unidisciplinaire`.

Le candidat choisit une matière parmi celles qui disposent d'au moins
**3 questions publiées**.

- Quantité : 40 questions.
- Durée : 40 minutes.
- Correction : en fin de session uniquement.

**Comportement de la V1 à conserver.** La sélection filtre sur `matiere`, puis
mélange (Fisher-Yates) si le Leitner n'est pas demandé, puis prend les N
premières.

**DUC-V2-251.** L'entraînement par matière DOUT proposer
uniquement les matières disposant d'au moins 3 questions publiées.

**DUC-V2-252.** L'entraînement par matière DOUT
tirer 40 questions de la matière choisie et durer 40 minutes.

## 4. Révision libre

**Identité.** `id: revision-libre`, mode `entrainement`.

Longueurs proposées, avec l'estimation de temps affichée :

| Valeur | Libellé |
|---|---|
| 10 | Rapide · 10 questions (~10 min) |
| 20 | Standard · 20 questions (~20 min) — **défaut** |
| 30 | Approfondie · 30 questions (~30 min) |
| 40 | Complète · 40 questions (~40 min) |

- **Pas de chronomètre.**
- **Correction immédiate** après chaque question : la bonne réponse et
  l'explication s'affichent dès la validation.
- Option **Leitner** : priorité aux questions jamais vues, puis au plus fort
  taux d'échec.

**Comportements propres au mode entraînement (conservés de la V1) :**

| Comportement | V1 | V2 | Exigence |
|---|---|---|---|
| Mise à jour des statistiques par question | Non (`!estEntrainement`) | Non | DUC-V2-253 |
| Sauvegarde de reprise en cours | Non | Non | DUC-V2-254 |
| Session enregistrée dans l'historique | Oui | Oui | DUC-V2-255 |
| Synchronisation cloud | Oui | Oui | DUC-V2-256 |
| Affichage de l'explication | Immédiat | Immédiat | DUC-V2-257 |

**Justification du non-enregistrement des statistiques en révision libre.**
La révision libre sert à explorer et à apprendre, pas à mesurer. Si elle
alimentait les statistiques, un candidat pourrait « grinder » ses échecs en
révision libre et fausser son taux de maîtrise à la hausse. Le comportement
V1 est conservé tel quel.

**DUC-V2-253.** Le mode révision libre ne DOIT
PAS alimenter les statistiques par question.

**DUC-V2-254.** Le mode révision libre ne DOUT
PAS créer d'entrée de reprise de séance.

**DUC-V2-255.** Une session de révision libre DOUT
être enregistrée dans l'historique local.

**DUC-V2-256.** Une session de révision libre DOUT être
mise en file de synchronisation cloud comme toute autre session.

**DUC-V2-257.** En révision libre, l'explication et la
bonne réponse DOIVENT s'afficher immédiatement après la validation de la
question.

**DUC-V2-258.** En révision libre, le chronomètre
DOUT être absent.

**DUC-V2-259.** La longueur par défaut de la
révision libre est de 20 questions.

## 5. Concours blanc de spécialité

**Identité.** `id: concours-specialite-energie`, mode `specialite`.

| Paramètre | Valeur |
|---|---|
| Durée | 60 minutes |
| Total | 60 questions |
| Quota technique | 40 |
| Quota culture générale | 20 |
| Seuil par domaine | 3 questions publiées |

Les 7 domaines techniques du parcours :
`technologie_generale`, `electrotechnique`, `electronique`,
`energies_renouvelables`, `energie_photovoltaique`,
`machines_industrielles`, `transformateurs`.

Sources de culture générale prioritaires, dans cet ordre :
`aes`, `psychotechnique`, `actualite`.

Détail complet : `08-parcours-specialite.md`.

## 6. Comportements communs à toutes les épreuves

| Comportement | Règle |
|---|---|
| Ordre des questions | Mélangé (`melanger_questions: true`) |
| Ordre des propositions | Mélangé (`melanger_options: true`) |
| Propositions | Exactement 4, toujours rendues A/B/C/D |
| Navigation | Question par question, pas de retour arrière possible une fois la réponse validée |
| Persistance | État sauvegardé après chaque réponse |
| Fin | Automatique à l'épuisement des questions, ou automatique à l'épuisement du temps |
| Bilan | Score, mention, correction détaillée de chaque question |

**DUC-V2-260.** Toutes les épreuves DOIVENT mélanger l'ordre
des questions et l'ordre des propositions.

**DUC-V2-261.** Après validation d'une réponse, le
candidat ne DOUT PAS pouvoir revenir à la question précédente.

## 7. Correspondance mode ↔ épreuve ↔ base

| Mode (base) | Épreuve (base) | Spécificité de l'épreuve (base) |
|---|---|---|
| `standard` | `concours-blanc-global` | `ingenieur_application_energie` (optionnel) |
| `unidisciplinaire` | `entrainement-matiere` | — |
| `entrainement` | `revision-libre` | — |
| `specialite` | `concours-specialite-energie` | `ingenieur_application_energie` |

**DUC-V2-197** (alias). Les quatre modes de session DOIVENT être
acceptés par la contrainte SQL `modes_session.mode`, et les quatre épreuves
doivent exister dans `data/epreuves/`.

## 8. Ajouter une épreuve

Procédure complète, sans toucher au moteur :

1. Créer `data/epreuves/ma-nouvelle-epreuve.json`, conforme à
   `data/schemas/schema-epreuve.json`.
2. Ajouter une entrée dans l'index `src/config/plans-epreuves.js` (chargement
   dynamique, aucune modification de logique).
3. Ajouter une carte d'accès dans `src/interface/modes.js` — ou la faire
   apparaître automatiquement si le plan déclare une `specialite`.
4. Écrire le test `tests/test-moteur-tirage.test.js` correspondant.

**DUC-V2-007** (alias). L'ajout d'une épreuve ne DOIT PAS
nécessiter de modification du moteur de tirage, du moteur de quiz ni de la
boucle de session.

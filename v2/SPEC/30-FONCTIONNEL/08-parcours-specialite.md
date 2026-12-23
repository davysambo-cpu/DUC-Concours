# 08 — Parcours de spécialité « Ingénieur en application de l'énergie »

## 1. Objet

Le parcours énergie est la fonctionnalité la plus récente de la V1 et la
plus structurante pour la V2. Il matérialise une **spécialité** : un ensemble
de domaines techniques dont les banques de questions se préparent
progressivement, et qui donnent naissance à un concours blanc dédié.

## 2. Données

### 2.1 Spécialité

```json
{
  "id": "ingenieur_application_energie",
  "nom": "Ingénieur en application de l'énergie",
  "domaines": [
    "technologie_generale",
    "electrotechnique",
    "electronique",
    "energies_renouvelables",
    "energie_photovoltaique",
    "machines_industrielles",
    "transformateurs"
  ],
  "couleur": "#B7791F",
  "resume": "Préparation au concours d'ingénieur en application de l'énergie."
}
```

Stockée dans `data/specialites/ingenieur-application-energie.json`, afin que
le plan d'épreuve ne contienne que de la composition.

**DUC-V2-363.** Une spécialité DOIT déclarer ses
domaines techniques, son libellé et son résumé.

### 2.2 Les sept domaines

| Clé | Libellé affiché | État au 2026-10-13 |
|---|---|---|
| `technologie_generale` | Technologie générale | **0 question** — à préparer |
| `electrotechnique` | Électrotechnique | **20 questions** — lot `ELEC-001` intégré, relecture pédagogique en attente |
| `electronique` | Électronique | **0 question** — à préparer |
| `energies_renouvelables` | Énergies renouvelables | **0 question** — à préparer |
| `energie_photovoltaique` | Énergie photovoltaïque | **0 question** — à préparer |
| `machines_industrielles` | Moteurs et machines industrielles | **0 question** — à préparer |
| `transformateurs` | Transformateurs | **0 question** — à préparer |

**Total : 20 / 7 domaines.** Le parcours est donc **verrouillé**.

### 2.3 Plan du concours

```json
{
  "id": "concours-specialite-energie",
  "libelle": "Concours blanc — Ingénieur en application de l'énergie",
  "duree_minutes": 60,
  "longueur": { "mode": "fixe", "valeur": 60 },
  "sections": [
    {
      "type": "domaine",
      "cibles": ["technologie_generale", "electrotechnique", "electronique",
                 "energies_renouvelables", "energie_photovoltaique",
                 "machines_industrielles", "transformateurs"],
      "quota": 40,
      "repartition": "proportionnelle",
      "seuil_activation": 3
    }
  ],
  "culture_generale": {
    "quota": 20,
    "themes_prioritaires": ["aes", "psychotechnique", "actualite"],
    "themes_complementaires": ["logique", "histoire"]
  },
  "comportement": {
    "correction_immediate": false,
    "melanger_options": true,
    "melanger_questions": true,
    "utiliser_leitner": false,
    "statut_reussi": 60
  },
  "disponibilite": {
    "seuil_par_cible": 3,
    "message_si_indisponible": "Ce concours sera disponible quand les 7 domaines techniques seront prêts."
  },
  "specialite": "ingenieur_application_energie"
}
```

## 3. Évaluation de la disponibilité

Fonction **pure**, identique dans sa logique à `evaluerConcoursSpecialite`
de la V1 :

```
evaluerConcoursSpecialite(catalogue, specialite) :

  1. Pour chaque domaine de specialite.domaines :
       disponibles ← count(catalogue.filter(q => q.domaine === d && q.statut === 'publie'))
       seuil ← plan.disponibilite.seuil_par_cible   // 3

  2. totalTechnique ← Σ disponibles

  3. Si ∃ un domaine avec disponibles < seuil :
       return { pret: false,
                raison: "N domaine(s) encore en préparation : <liste des libellés>." }

  4. Si totalTechnique < plan.sections[0].quota   // 40
       return { pret: false,
                raison: "Seulement X question(s) technique(s) disponibles sur 40 attendues." }

  5. return { pret: true, raison: "", domaines, totalTechnique }
```

**DUC-V2-364.** La disponibilité d'un concours
de spécialité DOUT exiger que **chaque** domaine déclare atteigne le seuil de
3 questions publiées.

**DUC-V2-365.** Un concours de spécialité
indisponible DOUT afficher la liste des domaines encore en préparation.

**DUC-V2-366.** Le nombre de questions techniques
disponibles DOUT être comparé au quota technique du plan.

**DUC-V2-367.** La fonction d'évaluation de
disponibilité DOIT être une fonction pure, testable sans DOM.

## 4. Affichage dans le parcours

Le parcours est une section de l'écran d'accueil, entre les modes et
l'aide.

```
┌───────────────────────────────────────────────────────────────┐
│ Parcours — Ingénieur en application de l'énergie              │
│ Préparation au concours d'ingénieur en application de l'énergie│
│                                                                │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐          │
│ │Technologie   │ │Électrotechn. │ │Électronique  │  …       │
│ │  0 / 3  🔒   │ │  20 / 3  ✓   │ │  0 / 3  🔒   │          │
│ └──────────────┘ └──────────────┘ └──────────────┘          │
│                                                                │
│ [ Concours blanc — Ingénieur en application de l'énergie ]    │
│   Verrouillé : 6 domaine(s) encore en préparation : …         │
└───────────────────────────────────────────────────────────────┘
```

Chaque domaine affiche :
- son libellé ;
- le nombre de questions disponibles ;
- un état : **prêt** (≥ seuil), **en préparation** (< seuil), **vide** (0).

Le bouton du concours est :
- **actif** si `pret === true` ;
- **désactivé** si `pret === false`, avec le message de raison affiché en
  dessous.

**DUC-V2-368.** Chaque domaine du parcours DOUT afficher
son nombre de questions disponibles et son état de préparation.

**DUC-V2-369.** Le bouton du concours blanc de
spécialité DOUT être désactivé tant que le parcours n'est pas prêt.

**DUC-V2-370.** Un motif de désactivation DOUT
être affiché sous le bouton.

**DUC-V2-371.** Le parcours DOUT être rendu à partir
des données du catalogue, sans donnée codée en dur dans l'interface.

## 5. Composition du concours

Une fois `pret === true` :

1. **40 questions techniques**, réparties **proportionnellement** sur les
   7 domaines selon la formule de `03-tirage-et-composition.md` §3.1, puis
   ajustées pour atteindre exactement 40.
2. **20 questions de culture générale**, tirées en alternance entre `aes`,
   `psychotechnique` et `actualite`, complétées par `logique` et `histoire`
   si nécessaire.
3. Les 60 questions sont mélangées.

**DUC-V2-372.** Le concours de spécialité DOUT tirer
40 questions techniques réparties proportionnellement sur les domaines de la
spécialité.

**DUC-V2-373.** Le concours de spécialité DOUT tirer
20 questions de culture générale en alternance entre les thèmes prioritaires.

**DUC-V2-374.** Le concours de spécialité DOUT totaliser
60 questions.

**DUC-V2-375.** La répartition
proportionnelle doit être **au moins égale à 1 question par domaine**
disposant de questions (formule `max(1, …)`).

## 6. Répartition effective avec 20 questions d'électrotechnique

État actuel (seul `electrotechnique` est alimenté, 20 questions) :

| Situation | Résultat |
|---|---|
| `pret` | **faux** — 6 domaines < 3 |
| Message | « 6 domaine(s) encore en préparation : Technologie générale, Électronique, Énergies renouvelables, Énergie photovoltaïque, Moteurs et machines industrielles, Transformateurs. » |
| Si les 6 autres domaines atteignaient 3 questions chacun (18 + 20 = 38 < 40) | `pret` = **faux** — « Seulement 38 question(s) technique(s) disponibles sur 40 attendues. » |
| Si les 6 autres atteignaient 4 questions (24 + 20 = 44 ≥ 40) | `pret` = **vrai** ; répartition proportionnelle : électrotechnique 40 × 20/44 ≈ 18, autres ≈ 4 chacun, ajustée à 40 |

**DUC-V2-376.** La quantité minimale de
questions techniques pour débloquer le concours est de 40 réparties sur
7 domaines, chacun ayant au moins 3 questions. En pratique, il faut au moins
44 questions au total pour que la répartition proportionnelle reste possible
avec 40 tirées.

**DUC-V2-377.** L'écran de parcours DOUT afficher le
nombre total de questions techniques disponibles, en plus du détail par
domaine.

## 7. Parcours de production du contenu

Le parcours a un cycle de vie documenté :

```
1. Un lot de questions est généré hors plateforme (autre outil, prompt ultime)
2. Le lot est ramené en JSON dans outils/lots/source/<DOMAINE>_lot<N>.json
3. Le contrôleur le valide (structure, encodage, doublons, équilibre)
4. Le lot est relu manuellement (validation pédagogique)
5. Le lot est intégré au catalogue
6. Le parcours se déverrouille si le seuil est atteint
```

Détail dans `50-CONTENU/01-chaine-production.md` et
`50-CONTENU/03-regles-validation.md`.

**DUC-V2-378.** Un lot ne peut être intégré
au catalogue qu'après avoir été validé par le contrôleur.

**DUC-V2-379.** Un lot ne peut être considéré comme
validé pédagogiquement qu'après relecture manuelle ; la validation automatique
ne vaut pas validation pédagogique.

## 8. Persistance de l'avancement du parcours

L'état du parcours est **dérivé** du catalogue : il n'est pas stocké.

Conséquence : un candidat qui prépare les domaines hors ligne voit le même
état que celui qui prépare en ligne. C'est correct, car l'état décrit le
catalogue, pas l'utilisateur.

La **progression personnelle** dans le parcours (combien de questions de
chaque domaine le candidat a vues) est, elle, derivée des statistiques
locales.

**DUC-V2-380.** L'état de préparation des domaines DOUT
être dérivé du catalogue, sans état stocké.

**DUC-V2-381.** La progression personnelle du
candidat dans le parcours DOUT être dérivée des statistiques locales.

## 9. Ajouter une spécialité

1. Créer `data/specialites/<id>.json`.
2. Créer `data/epreuves/concours-specialite-<id>.json`.
3. Ajouter les domaines concernés au référentiel (`schema-question.json`).
4. La section « Parcours » de l'écran d'accueil affiche alors **toutes** les
   spécialités, en boucle sur les données.

**DUC-V2-382.** L'affichage des parcours DOUT
itérer sur les spécialités déclarées en données, sans code spécifique par
spécialité.

**DUC-V2-383.** L'ajout d'une spécialité ne
DOIT PAS nécessiter de modification du moteur de tirage ni du moteur de quiz.

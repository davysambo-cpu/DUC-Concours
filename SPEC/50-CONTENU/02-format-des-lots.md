# 02 — Format des lots de questions

## 1. Lot entrant (produit par l'outil externe)

Le fichier produit par l'outil de génération est un **objet JSON unique** :

```json
{
  "specialite_concours": "ingenieur_application_energie",
  "matiere": "electrotechnique",
  "lot": "ELEC-001",
  "questions": [
    {
      "id_temporaire": "IAE-ELEC-001",
      "type": "single",
      "categorie": "specialite",
      "theme": "Protection des personnes",
      "difficulte": "facile",
      "question": "Quel est le rôle principal d'un disjoncteur différentiel 30 mA ?",
      "options": [
        "Protéger les personnes contre les défauts d'isolement à la terre",
        "Protéger le moteur contre les surcharges",
        "Mesurer la consommation instantanée du circuit",
        "Corriger le facteur de puissance de l'installation"
      ],
      "bonne_reponse": "A",
      "explication": "Un dispositif différentiel à 30 mA coupe rapidement le courant en cas de fuite à la terre, protégeant ainsi les personnes contre l'électrisation.",
      "references": [
        {
          "titre": "Guide technique des dispositifs différentiels",
          "organisme_ou_auteur": "ABB",
          "url": "https://library.e.abb.com/…",
          "date_consultation": "2026-10-13"
        }
      ]
    }
  ]
}
```

**Note.** `id_temporaire` est l'identifiant provisoire du lot. Le contrôleur
le remplace par l'identifiant normalisé `{PREFIXE}-{DOMAINE}-{NNNN}` au moment
de l'intégration.

## 2. Champs acceptés

| Champ | Type | Requis | Repli |
|---|---|---|---|
| `question` / `texte` / `intitule` / `enonce` / `enoncee` | string | oui | — |
| `options` / `choix` / `propositions` / `reponses` | string[4] | oui | — |
| `explication` / `explication_corrigee` / `rationale` / `justification` | string | oui (mode strict) | texte de relance en mode tolérant |
| `theme` / `sous_theme` / `chapitre` | string | recommandé | `Général` |
| `difficulte` / `niveau` / `level` | enum | recommandé | `intermediaire` |
| `references` / `sources` / `source` | object[] | optionnel | `[]` |
| `matiere` / `subject` / `domaine` | string | oui (ou forcée par `--domaine`) | — |
| `type` | enum | optionnel | `single` |
| `bonne_reponse` / `reponse` / `bonne_reponse_index` | int \| lettre \| texte | oui | — |
| `id_temporaire` / `id` | string | optionnel | généré |
| `version` | int | optionnel | 1 |
| `date_creation` | `AAAA-MM-JJ` | optionnel | date du jour |
| `date_derniere_modification` | `AAAA-MM-JJ` | optionnel | date du jour |

**DUC-V2-558.** Le contrôleur DOUT accepter les alias de clés
listés ci-dessus.

## 3. Formes de désignation de la bonne réponse

| Forme | Exemple | Traitement |
|---|---|---|
| Index (0-based) | `"bonne_reponse": 2` | reprise directe |
| Index (1-based) | `"bonne_reponse": 3` | **Ambigu** : refusé par défaut. Pour lever l'ambiguïté, exiger `bonne_reponse_index_base: 1` |
| Lettre | `"bonne_reponse": "C"` | mappée A→0, B→1, C→2, D→3 |
| Texte | `"bonne_reponse": "Le texte exact de la proposition"` | correspondance exacte, puis normalisée |

**Règle de sécurité.** En cas d'ambiguïté (index 0-based vs 1-based), le
contrôleur **refuse** la question plutôt que de deviner.

**DUC-V2-559.** Le contrôleur DOUT refuser
une désignation ambiguë de la bonne réponse.

**DUC-V2-560.** Le contrôleur DOUT accepter
les trois formes de désignation de la bonne réponse : index, lettre et texte
exact.

**DUC-V2-561.** Si le texte désigné ne
correspond à aucune proposition exactement, une correspondance normalisée est
tentée ; en cas d'échec toujours, la question est rejetée.

## 4. Lot normalisé (après contrôle)

Sortie du contrôleur, avant intégration :

```json
{
  "id": "IAE-ELEC-0001",
  "domaine": "electrotechnique",
  "theme": "Protection des personnes",
  "type": "single",
  "question": "…",
  "options": ["…", "…", "…", "…"],
  "reponses_correctes": [0],
  "explication": "…",
  "difficulte": "facile",
  "references": [ … ],
  "version": 1,
  "date_creation": "2026-12-23",
  "date_derniere_modification": "2026-12-23",
  "statut": "publie",
  "origine": {
    "v1_id": "IAE-ELEC-001",
    "famille": "IAE",
    "lot": "ELEC-001"
  }
}
```

C'est **exactement** la forme `Question` du schéma
`20-MODELE-DONNEES/02-schema-question.json`. L'intégration est donc une
concaténation de ces objets dans le fichier du domaine.

## 5. Identifiant final

| Entrée | Sortie |
|---|---|
| `id_temporaire: "IAE-ELEC-001"` | `IAE-ELEC-0001` |
| `id_temporaire: "ELEC-014"` | `ELEC-ELEC-0014` |
| absent | `{PREFIXE}-{DOMAINE}-{NNNN}` auto-incrémenté à partir du maximum existant |

**DUC-V2-562.** L'identifiant final DOUT respecter le
format `{PREFIXE}-{DOMAINE}-{NNNN}` et ne doit jamais entrer en collision avec
un identifiant existant.

**DUC-V2-154** (alias). Un identifiant existant ne DOUT
JAMAIS être réattribué.

## 6. Fichier du lot archivé

Après intégration, le lot est archivé :

```
data/catalogue/lots/
├── ELEC-001.json          # lot normalisé
└── ELEC-001.relecture.json
```

Le fichier de relecture :

```json
{
  "lot": "ELEC-001",
  "matiere": "electrotechnique",
  "date_relecture": "2026-12-23",
  "relue_par": "…",
  "questions_acceptees": 20,
  "questions_rejetees": 0,
  "motifs": [],
  "commentaire": "Relecture complète effectuée, aucune réserve."
}
```

**DUC-V2-563.** La trace de relecture DOUT
accompagner le lot archivé.

## 7. Emplacement des lots en cours

```
outils/lots/source/
├── electrotechnique_lot1.json
├── electronique_lot1.json
└── …
```

Ces fichiers sont les **sources** des lots, avant intégration. Dans la V1,
ils étaient versionnés à la racine du dépôt (`lots_energie/`). En V2, ils
sont conservés dans `outils/lots/source/`, afin de séparer la source brute de
l'archive validée `data/catalogue/lots/`.

**DUC-V2-564.** La source brute d'un lot et
l'archive validée DOIVENT être conservées séparément.

## 8. Exemple complet minimal

Le plus petit lot acceptable : 1 question, 4 propositions, 1 réponse, 1
explication.

```json
{
  "matiere": "transformateurs",
  "questions": [
    {
      "theme": "Rapport de transformation",
      "difficulte": "facile",
      "question": "Quel est le rôle principal d'un transformateur de puissance ?",
      "options": [
        "Élever ou abaisser la tension alternative",
        "Convertir le courant continu en alternatif",
        "Stocker l'énergie chimique dans les batteries",
        "Mesurer la résistance de l'isolant"
      ],
      "bonne_reponse": "A",
      "explication": "Un transformateur de puissance utilise l'induction électromagnétique pour modifier la tension d'un système alternatif, sans modifier la fréquence."
    }
  ]
}
```

Tout autre champ est facultatif.

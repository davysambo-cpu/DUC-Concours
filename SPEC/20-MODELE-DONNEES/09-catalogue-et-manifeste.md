# 09 — Catalogue livré et manifeste

## 1. Organisation

Le catalogue est un ensemble de fichiers JSON, un par domaine, dans
`data/catalogue/`. Il est **versionné dans le dépôt** : c'est la source de
vérité du contenu livré.

```
data/catalogue/
├── catalogue.manifest.json
├── mathematiques.json           90 questions publiées
├── physique.json                88
├── chimie.json                  87
├── biologie.json                94
├── svt.json                     31
├── culture-generale.json       112
├── burkina-faso.json           317
├── questions-mixtes.json       415
├── electrotechnique.json        20
├── technologie-generale.json     0   (tableau vide, créé au build)
├── electronique.json             0
├── energies-renouvelables.json   0
├── energie-photovoltaique.json   0
├── machines-industrielles.json   0
├── transformateurs.json          0
├── reserved-ids.json            106 identifiants retirés
└── lots/                        lots intégrés, avec trace de relecture
```

> Les fichiers de domaine ne contiennent que les questions **publiées**
> (§2.1 de `20-MODELE-DONNEES/07-taxonomie-et-migration.md`) : 1 254
> questions au total. Les 106 questions retirées ne sont pas écrites dans les
> fichiers de domaine ; leurs identifiants sont conservés dans
> `reserved-ids.json` pour ne jamais être réattribués.

**DUC-V2-176.** Tous les 15 domaines doivent avoir un
fichier, même vide. Un domaine sans fichier est traité comme un domaine sans
question.

**DUC-V2-177.** Chaque fichier de domaine DOUT contenir un
tableau JSON d'objets Question, et rien d'autre.

## 2. Format d'un fichier de domaine

```json
[
  {
    "id": "IAE-ELEC-0001",
    "domaine": "electrotechnique",
    "theme": "Électrotechnique générale",
    "type": "single",
    "question": "Quel est le rôle principal d'un disjoncteur différentiel 30 mA ?",
    "options": [
      "Protéger les personnes contre les défauts d'isolement à la terre",
      "Protéger le moteur contre les surcharges",
      "Mesurer la consommation instantanée du circuit",
      "Corriger le facteur de puissance de l'installation"
    ],
    "reponses_correctes": "<Base64 de [0]>",
    "explication": "<Base64 du texte d'explication>",
    "difficulte": "facile",
    "references": [
      {
        "titre": "Guide technique des dispositifs différentiels",
        "organisme_ou_auteur": "ABB",
        "url": "https://library.e.abb.com/…",
        "date_consultation": "2026-10-13"
      }
    ],
    "version": 1,
    "date_creation": "2026-12-23",
    "date_derniere_modification": "2026-12-23",
    "statut": "publie",
    "origine": {
      "v1_id": "IAE-ELEC-001",
      "famille": "IAE",
      "lot": "ELEC-001",
      "migration_note": "Lot contrôlé, relecture pédagogique validée le 2026-12-23."
    }
  }
]
```

> Les valeurs Base64 ci-dessus sont des exemples fictifs de forme. Le
> pipeline les produit mécaniquement.

## 3. Manifeste

```json
{
  "version": "2.0.0",
  "date_build": "2026-12-23T10:00:00Z",
  "nombre_questions": 1254,
  "nombre_questions_reservees": 106,
  "nombre_domaines": 15,
  "domaines": [
    { "slug": "mathematiques",         "fichier": "mathematiques.json",         "nombre": 90,  "empreinte": "sha256:…" },
    { "slug": "physique",              "fichier": "physique.json",              "nombre": 88,  "empreinte": "sha256:…" },
    { "slug": "chimie",                "fichier": "chimie.json",                "nombre": 87,  "empreinte": "sha256:…" },
    { "slug": "biologie",              "fichier": "biologie.json",              "nombre": 94,  "empreinte": "sha256:…" },
    { "slug": "svt",                   "fichier": "svt.json",                   "nombre": 31,  "empreinte": "sha256:…" },
    { "slug": "culture-generale",      "fichier": "culture-generale.json",      "nombre": 112, "empreinte": "sha256:…" },
    { "slug": "burkina-faso",          "fichier": "burkina-faso.json",          "nombre": 317, "empreinte": "sha256:…" },
    { "slug": "questions-mixtes",      "fichier": "questions-mixtes.json",      "nombre": 415, "empreinte": "sha256:…" },
    { "slug": "electrotechnique",      "fichier": "electrotechnique.json",      "nombre": 20,  "empreinte": "sha256:…" },
    { "slug": "technologie-generale",  "fichier": "technologie-generale.json",  "nombre": 0,   "empreinte": "sha256:…" },
    { "slug": "electronique",          "fichier": "electronique.json",          "nombre": 0,   "empreinte": "sha256:…" },
    { "slug": "energies-renouvelables","fichier": "energies-renouvelables.json","nombre": 0,   "empreinte": "sha256:…" },
    { "slug": "energie-photovoltaique","fichier": "energie-photovoltaique.json","nombre": 0,   "empreinte": "sha256:…" },
    { "slug": "machines-industrielles","fichier": "machines-industrielles.json","nombre": 0,   "empreinte": "sha256:…" },
    { "slug": "transformateurs",       "fichier": "transformateurs.json",       "nombre": 0,   "empreinte": "sha256:…" }
  ]
}
```

**DUC-V2-014** (alias). Le manifeste DOUT contenir la version,
la date de build, le nombre total de questions **publiées** et une entrée
par domaine avec son empreinte.

**DUC-V2-178.** La somme des `nombre` par domaine doit
être exactement égale à `nombre_questions`.

**DUC-V2-212.** Le manifeste DOIT porter le nombre de questions
**publiées** (1 254) et non le nombre de questions migrées (1 360) :
`nombre_questions` est le nombre de questions réellement servies au
candidat. Le nombre de questions migrées est une grandeur de migration,
tracée dans `data/migrations/table-correspondance-v1-v2.json` et dans
`data/catalogue/reserved-ids.json`, pas dans le manifeste.

**DUC-V2-213.** Le manifeste DOIT exposer le nombre de questions
réservées (`nombre_questions_reservees`, valeur 106) afin que le client
puisse rendre compte de l'écart entre le corpus migré et le catalogue
publié sans avoir à lire le fichier de correspondance.

### 3.1 Correspondance domaine ↔ fichier (normative)

Le nom de fichier **n'est pas** le nom du domaine. La correspondance est
définie par une règle déterministe unique, sans table de correspondance
maintenue à la main :

```
slug(domaine)   = domaine.replace('_', '-')
fichier(domaine)= slug(domaine) + '.json'
```

| Domaine (clé canonique) | `slug` | Fichier |
|---|---|---|
| `mathematiques` | `mathematiques` | `mathematiques.json` |
| `physique` | `physique` | `physique.json` |
| `chimie` | `chimie` | `chimie.json` |
| `biologie` | `biologie` | `biologie.json` |
| `svt` | `svt` | `svt.json` |
| `culture_generale` | `culture-generale` | `culture-generale.json` |
| `burkina_faso` | `burkina-faso` | `burkina-faso.json` |
| `questions_mixtes` | `questions-mixtes` | `questions-mixtes.json` |
| `technologie_generale` | `technologie-generale` | `technologie-generale.json` |
| `electrotechnique` | `electrotechnique` | `electrotechnique.json` |
| `electronique` | `electronique` | `electronique.json` |
| `energies_renouvelables` | `energies-renouvelables` | `energies-renouvelables.json` |
| `energie_photovoltaique` | `energie-photovoltaique` | `energie-photovoltaique.json` |
| `machines_industrielles` | `machines-industrielles` | `machines-industrielles.json` |
| `transformateurs` | `transformateurs` | `transformateurs.json` |

**DUC-V2-179.** Le `slug` de chaque entrée du manifeste DOUT
être obtenu par la règle `slug = domaine.replace('_', '-')`, et le champ
`fichier` DOUT valoir `slug + '.json'`.

**DUC-V2-180.** Le client DOUT résoudre le fichier d'un
domaine par cette même règle, et ne DOUT maintenir aucune table de
correspondance séparée.

**DUC-V2-181.** Le `domaine` porté par chaque question
d'un fichier DOUT être exactement le domaine dont le nom dérive ce fichier,
vérifié par la règle inverse `fichier.removesuffix('.json').replace('-', '_')`.

**DUC-V2-182.** La version du manifeste doit suivre le
semver :
- majeure : taxonomie incompatible (migration requise) ;
- mineure : ajout de questions ou de domaines ;
- patch : correction de contenu sans changement de structure.

## 4. Compilation

Commande unique du pipeline :

```
python -m outils.duc_cli compiler
```

Comportement :

```
1. Lire tous les fichiers de data/catalogue/*.json (hors manifeste et reserved-ids)
2. Pour chaque question :
     a. valider contre schema-question.json
     b. vérifier l'unicité de l'id dans TOUT le catalogue
     c. vérifier le format de l'id
     d. vérifier que le domaine du fichier correspond au domaine de la question
3. Vérifier l'absence de doublon de contenu (similarité ≥ 85 %)
4. Vérifier l'équilibre des bonnes réponses (index 0..3)
5. Écrire le manifeste (version, nombre, empreintes)
6. Écrire en ÉCRITURE ATOMIQUE (fichier temporaire + os.replace)
```

**DUC-V2-183.** La compilation DOUT être atomique :
en cas d'erreur, aucun fichier du catalogue n'est modifié.

**DUC-V2-184.** La compilation DOUT échouer si le
catalogue est vide, et refuser de publier un catalogue de moins de 1 000
questions sans `--force-explicite` et une raison fournie.

**DUC-V2-185.** La compilation DOUT échouer si
un domaine contient moins de 3 questions `publie` alors que le domaine est
listé comme actif dans une épreuve.

**DUC-V2-186.** Le manifeste ne DOUT être écrit
que si tous les contrôles préalables passent.

## 5. Identifiants réservés

`data/catalogue/reserved-ids.json` liste les identifiants retirés du
catalogue, pour empêcher toute réattribution.

```json
{
  "reserves": [
    {
      "id": "FR-2026-0001",
      "raison": "Question retirée : doublon exact avec FR-2026-0007",
      "date_retrait": "2026-12-23"
    }
  ]
}
```

**DUC-V2-028** (alias). Un identifiant retiré DOUT être inscrit dans
`reserved-ids.json` dans la même version que celle qui le retire.

**DUC-V2-187.** La compilation DOUT échouer si un
identifiant figure à la fois dans le catalogue et dans la liste des réservés.

## 6. Contrôles de qualité à la compilation

| Contrôle | Règle | Sévérité |
|---|---|---|
| Schéma | Conforme à `schema-question.json` | Bloquante |
| Unicité d'id | Unique dans tout le catalogue | Bloquante |
| Format d'id | `{PREFIXE}-{DOMAINE}-{NNNN}` | Bloquante |
| Cohérence domaine | `question.domaine` = domaine du fichier | Bloquante |
| Doublon de contenu | Similarité ≥ 85 % → refus | Bloquante |
| Équilibre des réponses | Index 0..3 ; écart max 1 pour 1 000 | Avertissement |
| Options distinctes | 4 propositions, 4 chaînes distinctes et non vides | Bloquante |
| Explication non vide | ≥ 25 caractères | Bloquante |
| Encodage Base64 | Décodable, UTF-8 valide | Bloquante |
| Date de création | Format `AAAA-MM-JJ`, date réelle | Bloquante |
| Date ≤ aujourd'hui | Aucune date future | Avertissement |
| Référence sans URL | `references[].url` absente | Avertissement |

**DUC-V2-188.** Les contrôles bloquants DOIVENT faire
échouer la compilation.

**DUC-V2-189.** Les avertissements DOIVENT être
listés dans le rapport de compilation, avec le compte par type.

**DUC-V2-190.** La distribution des bonnes réponses sur
les 1 360 questions DOUT être vérifiée à la compilation, et l'écart entre
l'indice le plus et le moins fréquent doit être ≤ 1 pour 1 000 questions.

## 7. Rechargement côté client

**DUC-V2-191.** Le client DOUT comparer la version du
manifeste distant à la version locale avant tout téléchargement.

**DUC-V2-015** (alias). Le client ne DOUT télécharger que les
domaines dont l'empreinte a changé.

**DUC-V2-192.** Un domaine dont le téléchargement
échoue DOUT conserver sa version locale, et l'échec ne doit pas empêcher
l'utilisation du reste du catalogue.

**DUC-V2-193.** Le manifeste DOIT être mis en cache par le
service worker, afin que la comparaison de version fonctionne hors-ligne.

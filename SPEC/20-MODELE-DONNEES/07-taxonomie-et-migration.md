# 07 — Taxonomie et migration V1 → V2

Ce document est **normatif**. Il décrit comment les 1 360 questions du
catalogue V1 sont transformées en questions V2, et il fournit la table de
correspondance complète.

## 1. Diagnostic de la taxonomie V1

La V1 porte deux axes :

- `categorie` : censée désigner l'origine (« general », « specialite »,
  « culture_generale », « aes »…) ;
- `matiere` : censée désigner la discipline.

Les deux axes **ne sont pas orthogonaux** et se contredisent. L'intersection
donne 84 couples, dont plusieurs sont contradictoires :

| `categorie` | `matiere` | Nombre | Problème |
|---|---|---|---|
| `general` | `general` | 460 | Aucun rattachement disciplinaire |
| `culture_generale` | `burkinafaso` | 225 | Catégorie et matière ne concordent pas |
| `aes` | `culture_generale` | 45 | `aes` est un thème, pas une catégorie |
| `specialite` | `biologie` | 30 | « specialite » désigne ici le concours, pas la matière |
| `specialite` | `burkinafaso` | 25 | Idem |
| `specialite` | `electrotechnique` | 20 | Idem — seul cas cohérent par accident |
| `actualite` | `culture_generale` | 30 | `actualite` est un thème |
| `analyse` | `mathematiques` | 33 | `analyse` est un thème |
| `organique` | `chimie` | 30 | `organique` est un thème |
| … | … | … | 84 couples au total |

**Conséquence opérationnelle.** Le concours blanc global de la V1 tire ses
questions de spécialité via `categorie === 'specialite'`, ce qui mélange
30 questions de Biologie, 25 de Burkina Faso et 20 d'Électrotechnique. Le
candidat voit passer de la biologie dans un concours d'ingénierie.

**DUC-V2-149.** La taxonomie V2 ne comporte qu'un axe de
vérité (`domaine`) ; `categorie` devient un attribut dérivé, jamais utilisé
comme filtre de tirage.

## 2. Règle de migration

```
domaine_v2 = matiere_v1                (sauf cas particuliers ci-dessous)
theme_v2   = categorie_v1             (sauf cas particuliers ci-dessous)
```

Le couple (`categorie_v1`, `matiere_v1`) détermine **uniquement** le couple
(`theme_v2`, `domaine_v2`). Il n'y a pas d'ambiguïté : la table est une
fonction.

**Règles particulières :**

1. `matiere_v1 = 'general'` → `domaine_v2 = 'questions_mixtes'`,
   `theme_v2 = 'Mixte'`. Ces 460 questions restent regroupées, mais sont
   désormais explicitement identifiées comme un domaine à part entière et ne
   sont plus utilisées comme source implicite de « questions de spécialité ».
2. `matiere_v1 = 'burkinafaso'` avec `categorie_v1 ∈ {culture_generale,
   specialite}` → `domaine_v2 = 'burkina_faso'`, `theme_v2 = categorie_v1`.
   Le rattachement à « Burkina Faso » est prioritaire, car il est factuel et
   vérifiable dans l'énoncé.
3. `matiere_v1 = 'culture_generale'` → `domaine_v2 = 'culture_generale'`,
   `theme_v2 = categorie_v1` (`aes`, `actualite`, `logique`, `histoire`,
   `psychotechnique`).
4. `matiere_v1 = 'electrotechnique'` → `domaine_v2 = 'electrotechnique'`,
   `theme_v2 = 'Électrotechnique générale'`.

**DUC-V2-150.** La migration DOUT suivre la table du §4
sans exception, et toute question non couverte doit faire l'objet d'une
décision explicite enregistrée dans `rapport-audit-v1.json`.

**DUC-V2-151.** Une question migrée DOUT
conserver son énoncé, ses quatre propositions, sa réponse et son explication
**au caractère près**. Seuls les champs de taxonomie, d'identifiant et de
traçabilité changent.

**DUC-V2-152.** Le nombre de questions migrées DOUT être
exactement 1 360.

### 2.1 Dédoublonnage : 1 360 migrées, 1 254 publiées

La migration porte sur les **1 360** questions du catalogue V1 : chacune
reçoit un identifiant V2 et une entrée dans la table de correspondance.
Cette population est la **population migrée**.

Le catalogue **publié** en est un sous-ensemble : les questions redondantes
sont retirées et réservées, non supprimées.

**Règle de retrait.** Deux questions sont redondantes lorsque leurs
énoncés normalisés ont une similarité de Jaccard ≥ 85 %, calculée sur la
forme normalisée de l'énoncé (minuscules, sans accents, sans ponctuation).
Le seuil et la métrique sont ceux de
`outils/controleurs/detecteur_doublons.py` : une question d'un même domaine
qui en reproduit une autre à plus de 85 % est retirée au profit de la
première. La détection est **intra-domaine** : les questions de domaines
différents ne sont jamais comparées entre elles.

**DUC-V2-208.** Le catalogue publié DOUT être obtenu de la population
migrée par retrait des seules questions redondantes au sens du §2.1 ; chaque
question retirée DOUT recevoir le statut `retire` et figurer dans
`data/catalogue/reserved-ids.json` avec son motif, afin de ne jamais être
réattribuée ni tirée dans une épreuve.

**DUC-V2-209.** Sur la population migrée de 1 360 questions, le
dédoublonnage intra-domaine retire **106** questions — 105 doublons exacts
à 100 % et un doublon à 88,89 % — et laisse **1 254** questions publiées.

**Contrôle arithmétique du dédoublonnage.**

| Domaine | Migrées | Retirées | Publiées |
|---|---|---|---|
| `mathematiques` | 100 | 10 | 90 |
| `physique` | 98 | 10 | 88 |
| `chimie` | 97 | 10 | 87 |
| `biologie` | 101 | 7 | 94 |
| `svt` | 34 | 3 | 31 |
| `culture_generale` | 124 | 12 | 112 |
| `burkina_faso` | 326 | 9 | 317 |
| `questions_mixtes` | 460 | 45 | 415 |
| `electrotechnique` | 20 | 0 | 20 |
| **Total** | **1 360** | **106** | **1 254** |

**DUC-V2-210.** Les trois nombres — 1 360 migrées, 106 réservées, 1 254
publiées — DOIVENT être cohérents entre eux : 1 360 − 106 = 1 254, et le
nombre publié DOUT être égal à la somme des questions publiées par domaine
au §4.10.

> **Note de lecture.** La banque `questions_mixtes` reproduit les banques
> disciplinaires avec les propositions permutées : c'est la vue transversale
> du référentiel, assumée par construction. Cette correspondance
> inter-domaines **n'est pas** un dédoublonnage — c'est pourquoi la
> détection est intra-domaine. Le moteur de tirage interdit de retenir
> deux questions de même énoncé dans une même épreuve.

## 3. Transformation des identifiants

| Famille V1 | Préfixe V1 | Préfixe V2 | Nombre | Règle de renumérotation |
|---|---|---|---|---|
| Français / Burkina (historique) | `FR_2026_NNN` | `FR-BUR-NNNN` | 150 | NNN → NNNN, départ à 0133 conservé |
| Biologie | `NEW_BIO_NNNN` | `BIO-BIO-NNNN` | 101 | NNNN conservé |
| Burkina Faso | `NEW_BUR_NNNN` | `BUR-BUR-NNNN` | 176 | NNNN conservé |
| Chimie | `NEW_CHI_NNNN` | `CHI-CHI-NNNN` | 97 | NNNN conservé |
| Culture générale | `NEW_CUL_NNNN` | `CUL-CUL-NNNN` | 124 | NNNN conservé |
| Questions mixtes | `NEW_GEN_NNNN` | `GEN-MIXT-NNNN` | 460 | NNNN conservé |
| Mathématiques | `NEW_MAT_NNNN` | `MAT-MAT-NNNN` | 100 | NNNN conservé |
| Physique | `NEW_PHY_NNNN` | `PHY-PHY-NNNN` | 98 | NNNN conservé |
| SVT | `NEW_SVT_NNNN` | `SVT-SVT-NNNN` | 34 | NNNN conservé |
| Énergie (lot contrôlé) | `IAE-ELEC-NNN` | `IAE-ELEC-NNNN` | 20 | NNN → NNNN |

**Total : 1 360.**

> **Note de lecture.** Le segment `{DOMAINE}` de l'identifiant V2 désigne le
> domaine V2 de la question. Pour la famille `NEW_BIO`, le domaine est
> `biologie` → `BIO` ; pour `NEW_GEN`, le domaine est `questions_mixtes` →
> `MIXT`. La colonne « Préfixe V2 » ci-dessus donne le format exact.

**DUC-V2-153.** Un identifiant V1 DOIT être conservé dans
`Question.origine.v1_id`, et la migration DOUT produire une table de
correspondance exhaustive dans
`data/migrations/table-correspondance-v1-v2.json`.

**DUC-V2-154.** Un identifiant V1 retiré du catalogue
DOUT figurer dans `data/catalogue/reserved-ids.json` avec la raison du
retrait, et ne DOUT jamais être réattribué.

## 4. Table de correspondance exhaustive

Les 84 couples (`categorie_v1`, `matiere_v1`) du catalogue V1, avec le
rattachement V2 et le nombre exact de questions concernées.

### 4.1 Domaine `mathematiques` (100 questions)

| `categorie_v1` | `matiere_v1` | Nb | `theme_v2` |
|---|---|---|---|
| `analyse` | `mathematiques` | 33 | Analyse |
| `algebre` | `mathematiques` | 21 | Algèbre |
| `probabilites` | `mathematiques` | 10 | Probabilités |
| `geometrie` | `mathematiques` | 7 | Géométrie |
| `equations_differentielles` | `mathematiques` | 6 | Équations différentielles |
| `complexes` | `mathematiques` | 5 | Nombres complexes |
| `integration` | `mathematiques` | 5 | Intégration |
| `topologie` | `mathematiques` | 4 | Topologie |
| `logique` | `mathematiques` | 2 | Logique |
| `arithmetique` | `mathematiques` | 2 | Arithmétique |
| `algebre_lineaire` | `mathematiques` | 1 | Algèbre linéaire |
| `analyse_complexe` | `mathematiques` | 1 | Analyse complexe |
| `matrices` | `mathematiques` | 1 | Matrices |
| `series` | `mathematiques` | 1 | Séries |
| `trigonometrie` | `mathematiques` | 1 | Trigonométrie |
| **Total** | | **100** | 15 thèmes |

### 4.2 Domaine `physique` (98 questions)

| `categorie_v1` | `matiere_v1` | Nb | `theme_v2` |
|---|---|---|---|
| `electricite` | `physique` | 20 | Électricité |
| `thermodynamique` | `physique` | 15 | Thermodynamique |
| `mecanique` | `physique` | 12 | Mécanique |
| `optique` | `physique` | 10 | Optique |
| `ondes` | `physique` | 9 | Ondes |
| `electromagnetisme` | `physique` | 5 | Électromagnétisme |
| `fluides` | `physique` | 5 | Fluides |
| `nucleaire` | `physique` | 5 | Nucléaire |
| `relativite` | `physique` | 5 | Relativité |
| `quantique` | `physique` | 3 | Quantique |
| `acoustique` | `physique` | 1 | Acoustique |
| `atomique` | `physique` | 1 | Atomique |
| `cristallographie` | `physique` | 1 | Cristallographie |
| `magnetisme` | `physique` | 1 | Magnétisme |
| `mecanique_point` | `physique` | 1 | Mécanique du point |
| `mecanique_quantique` | `physique` | 1 | Mécanique quantique |
| `mecanique_solide` | `physique` | 1 | Mécanique des solides |
| `radioactivite` | `physique` | 1 | Radioactivité |
| `statique_fluides` | `physique` | 1 | Statique des fluides |
| **Total** | | **98** | 19 thèmes |

### 4.3 Domaine `chimie` (97 questions)

| `categorie_v1` | `matiere_v1` | Nb | `theme_v2` |
|---|---|---|---|
| `organique` | `chimie` | 30 | Chimie organique |
| `atomistique` | `chimie` | 8 | Atomistique |
| `cinetique` | `chimie` | 8 | Cinétique |
| `solutions` | `chimie` | 8 | Solutions |
| `thermochimie` | `chimie` | 8 | Thermochimie |
| `electrochimie` | `chimie` | 7 | Électrochimie |
| `liaison` | `chimie` | 7 | Liaisons chimiques |
| `analytique` | `chimie` | 3 | Chimie analytique |
| `acide_base` | `chimie` | 2 | Acido-basicité |
| `cristallographie` | `chimie` | 2 | Cristallographie |
| `equilibre` | `chimie` | 2 | Équilibre chimique |
| `gaz` | `chimie` | 2 | Gaz |
| `redox` | `chimie` | 2 | Oxydoréduction |
| `solubilite` | `chimie` | 2 | Solubilité |
| `coordination` | `chimie` | 1 | Chimie de coordination |
| `materiaux` | `chimie` | 1 | Matériaux |
| `minerale` | `chimie` | 1 | Chimie minérale |
| `polymeres` | `chimie` | 1 | Polymères |
| `reactions` | `chimie` | 1 | Réactions chimiques |
| `securite` | `chimie` | 1 | Sécurité en laboratoire |
| **Total** | | **97** | 20 thèmes |

### 4.4 Domaine `biologie` (101 questions)

| `categorie_v1` | `matiere_v1` | Nb | `theme_v2` |
|---|---|---|---|
| `specialite` | `biologie` | 30 | Biologie générale |
| `humaine` | `biologie` | 17 | Biologie humaine |
| `cellule` | `biologie` | 9 | Biologie cellulaire |
| `genetique` | `biologie` | 9 | Génétique |
| `vegetale` | `biologie` | 9 | Biologie végétale |
| `microbiologie` | `biologie` | 5 | Microbiologie |
| `moleculaire` | `biologie` | 5 | Biologie moléculaire |
| `ecologie` | `biologie` | 4 | Écologie |
| `endocrinologie` | `biologie` | 4 | Endocrinologie |
| `biochimie` | `biologie` | 2 | Biochimie |
| `botanique` | `biologie` | 2 | Botanique |
| `cellulaire` | `biologie` | 2 | Biologie cellulaire (doublon de `cellule`) |
| `animal` | `biologie` | 1 | Zoologie |
| `neurologie` | `biologie` | 1 | Neurologie |
| `zoologie` | `biologie` | 1 | Zoologie (doublon de `animal`) |
| **Total** | | **101** | 15 thèmes |

> **Fusions de thèmes.** `cellule` + `cellulaire` → « Biologie cellulaire »
> (11 questions). `animal` + `zoologie` → « Zoologie » (2 questions). Ces
> fusions sont décidées par la règle de nommage : deux thèmes au sens strict
> identique fusionnent en un seul thème du domaine. La table de
> correspondance conserve le `categorie_v1` d'origine dans un champ
> `migration_note`, donc aucune information n'est perdue.

### 4.5 Domaine `svt` (34 questions)

| `categorie_v1` | `matiere_v1` | Nb | `theme_v2` |
|---|---|---|---|
| `pedologie` | `svt` | 22 | Pédologie |
| `geologie` | `svt` | 10 | Géologie |
| `evolution` | `svt` | 2 | Évolution |
| **Total** | | **34** | 3 thèmes |

### 4.6 Domaine `culture_generale` (124 questions)

| `categorie_v1` | `matiere_v1` | Nb | `theme_v2` |
|---|---|---|---|
| `aes` | `culture_generale` | 45 | AES (Afrique de l'Ouest) |
| `actualite` | `culture_generale` | 30 | Actualité |
| `logique` | `culture_generale` | 29 | Logique et raisonnement |
| `psychotechnique` | `culture_generale` | 17 | Psychotechnique |
| `histoire` | `culture_generale` | 3 | Histoire générale |
| **Total** | | **124** | 5 thèmes |

### 4.7 Domaine `burkina_faso` (326 questions)

| `categorie_v1` | `matiere_v1` | Nb | `theme_v2` |
|---|---|---|---|
| `culture_generale` | `burkinafaso` | 225 | Culture générale du Burkina Faso |
| `geographie_bf` | `burkinafaso` | 27 | Géographie du Burkina Faso |
| `histoire_bf` | `burkinafaso` | 27 | Histoire du Burkina Faso |
| `specialite` | `burkinafaso` | 25 | Institutions et administration |
| `institutions` | `burkinafaso` | 19 | Institutions et administration |
| `institutions_bf` | `burkinafaso` | 3 | Institutions et administration |
| **Total** | | **326** | 4 thèmes après fusion |

> **Décomposition par famille d'identifiants.** Les 225 questions
> `culture_generale` × `burkinafaso` se répartissent en **150** identifiants
> `FR_2026_*` et **75** identifiants `NEW_BUR_*`. L'ensemble du domaine (326)
> = 150 `FR` + 176 `NEW_BUR`. Contrôle : 176 `NEW_BUR` = 75 + 27 + 27 + 25 +
> 19 + 3. ✓
>
> **Fusion de thèmes.** `specialite` (25), `institutions` (19) et
> `institutions_bf` (3) fusionnent en un thème unique « Institutions et
> administration » (47 questions). `culture_generale` (225) reste un thème
> distinct « Culture générale du Burkina Faso ».
>
> **Rattachement de `specialite`.** Les 25 questions
> `categorie='specialite'` × `matiere='burkinafaso'` sont des questions de
> géographie et d'institutions du Burkina Faso (frontières, régions,
> provinces, points culminants). Leur rattachement au Burkina Faso est
> factuel ; leur ancien libellé `specialite` était trompeur, car il
> désignait dans la V1 le fait qu'elles étaient choisies pour le concours
> global — exactement le défaut E2 que la V2 supprime.

### 4.8 Domaine `questions_mixtes` (460 questions)

| `categorie_v1` | `matiere_v1` | Nb | `theme_v2` |
|---|---|---|---|
| `general` | `general` | 460 | Mixte |

**DUC-V2-155.** Les 460 questions `general`/`general`
de la V1 DOIVENT être regroupées sous le domaine explicite
`questions_mixtes`, et ne PLUS servir de source implicite de questions de
spécialité.

### 4.9 Domaine `electrotechnique` (20 questions)

| `categorie_v1` | `matiere_v1` | Nb | `theme_v2` |
|---|---|---|---|
| `specialite` | `electrotechnique` | 20 | Électrotechnique générale |

### 4.10 Récapitulatif et contrôle arithmétique

| Domaine | Migrées | Publiées | Contrôle par famille d'identifiants |
|---|---|---|---|
| `mathematiques` | 100 | 90 | 100 `NEW_MAT` |
| `physique` | 98 | 88 | 98 `NEW_PHY` |
| `chimie` | 97 | 87 | 97 `NEW_CHI` |
| `biologie` | 101 | 94 | 101 `NEW_BIO` |
| `svt` | 34 | 31 | 34 `NEW_SVT` |
| `culture_generale` | 124 | 112 | 124 `NEW_CUL` |
| `burkina_faso` | 326 | 317 | 150 `FR` + 176 `NEW_BUR` |
| `questions_mixtes` | 460 | 415 | 460 `NEW_GEN` |
| `electrotechnique` | 20 | 20 | 20 `IAE-ELEC` |
| `technologie_generale` | 0 | 0 | banque à préparer |
| `electronique` | 0 | 0 | banque à préparer |
| `energies_renouvelables` | 0 | 0 | banque à préparer |
| `energie_photovoltaique` | 0 | 0 | banque à préparer |
| `machines_industrielles` | 0 | 0 | banque à préparer |
| `transformateurs` | 0 | 0 | banque à préparer |
| **Total** | **1 360** | **1 254** | **somme des 15 lignes non nulles : 1 360** ✓ |

**Contrôle croisé.** Somme des domaines non vides migrés :
100 + 98 + 97 + 101 + 34 + 124 + 326 + 460 + 20 = **1 360**. ✓
Somme des familles d'identifiants : 150 + 20 + 101 + 176 + 97 + 124 + 460 +
100 + 98 + 34 = **1 360**. ✓
Les deux décomptes concordent : aucun double compte, aucune question perdue.
Somme des domaines non vides publiés :
90 + 88 + 87 + 94 + 31 + 112 + 317 + 415 + 20 = **1 254**. ✓
Cohérent avec §2.1 : 1 360 migrées − 106 réservées = 1 254 publiées. ✓

**DUC-V2-013** (alias). Le catalogue migré DOUT contenir
exactement 1 360 questions, réparties en 326 / 460 / 124 / 101 / 100 / 98 /
97 / 34 / 20 selon la répartition ci-dessus. Après dédoublonnage
intra-domaine (§2.1), **1 254** de ces questions sont publiées et **106**
sont réservées.

**DUC-V2-156.** `data/migrations/rapport-audit-v1.json` DOIT
consigner le détail du rattachement des 225 questions
`culture_generale` × `burkinafaso` (dont 150 `FR_` et 75 `NEW_BUR_`), la
fusion des 5 couples de thèmes synonymes, et la décision de retrait de
`questions_prod_backup.json`.

**DUC-V2-157.** `questions_prod_backup.json` et ses 2 550
questions ne DOIVENT pas faire partie du catalogue V2.

## 5. Fichiers non repris

| Fichier V1 | Contenu | Décision |
|---|---|---|
| `questions_prod_backup.json` | 2 550 questions, état antérieur | **Exclu** de la V2. Il ne figure ni dans le catalogue ni dans `reserved-ids.json`. Il est archivé hors dépôt et son contenu est tracé dans le rapport d'audit. |
| `donnees_validees/` | Dossier gitignoré, absent du snapshot | **Exclu.** Cause de l'incapacité de la V1 à reconstruire son catalogue. |
| `donnees_brutes/` | Idem | **Exclu.** |
| `a_verifier.json` | Fichier de quarantaine des doublons | **Exclu.** Remplacé par le rapport du contrôleur de lot. |
| `test_questions.json` | Exemple généré par `validateur.py` | **Exclu.** Remplacé par les fixtures de test. |

## 6. Transformation des champs non taxonomiques

| Champ V1 | Champ V2 | Transformation |
|---|---|---|
| `id` | `id` | Renumérotation §3 |
| — | `domaine` | Dérivé de `matiere` (§2) |
| — | `theme` | Dérivé de `categorie` (§2), avec fusion de synonymes |
| `categorie` | — | Supprimé (devient un attribut dérivé non stocké) |
| `matiere` | — | Supprimé (devient `domaine`) |
| `type` | `type` | Inchangé |
| `question` | `question` | Inchangé |
| `options` | `options` | Inchangé |
| `reponses_correctes` | `reponses_correctes` | Inchangé (index conservés) |
| `explication` | `explication` | Inchangé |
| `version` | `version` | Inchangé (1 346 × v1, 14 × v2) |
| `date_creation` | `date_creation` | Inchangé |
| `date_derniere_modification` | `date_derniere_modification` | Inchangé |
| `difficulte` | `difficulte` | Présent sur 20 questions seulement → **devient obligatoire** pour tout `statut='publie'` |
| `theme` | `theme` | Présent sur 20 questions (énergie) → **remplacé** par le thème dérivé |
| `references` | `references` | Présent sur 20 questions → conservé ; **absent** sur 1 340 questions, ce qui est toléré |
| — | `statut` | Ajouté : `publie` pour les 1 254 questions publiées, `retire` pour les 106 questions réservées |
| — | `origine` | Ajouté : `{ v1_id, famille, lot, migration_note }` |

**DUC-V2-158.** Toute question migrée DOUT avoir
`statut = 'publie'`, sauf celle explicitement listée comme retirée dans le
rapport d'audit.

**DUC-V2-159.** Une question migrée DOUT recevoir une
`difficulte` ; si la valeur est absente en V1, la valeur par défaut
`intermediaire` est affectée et l'affectation est consignée dans
`migration_note`.

**DUC-V2-160.** Les 20 questions énergie
DOIVENT conserver leurs `references` et leur `difficulte` d'origine.

## 7. Points à corriger manuellement avant publication

| Point | Constat | Action requise |
|---|---|---|
| Dates des 20 questions énergie | `date_creation = 2026-10-13` alors que le lot de référence porte `2026-12-23` | Corriger à `2026-12-23` après relecture |
| Énoncés du lot énergie | Générés automatiquement, non relus | Relecture pédagogique manuelle des 20 questions d'électrotechnique avant publication |
| 14 questions `multiple` | Toutes en `burkinafaso`, `version = 2` | Vérifier la cohérence des index multiples |
| 460 questions `questions_mixtes` | Aucun thème fin | Affiner les thèmes : algèbre, probabilités, logique, informatique, sciences diverses. Affinage non bloquant, traité après migration |

**DUC-V2-161.** Les points listés au §7 DOIVENT
être résolus ou explicitement assumés dans le rapport d'audit avant la
publication de la V2.

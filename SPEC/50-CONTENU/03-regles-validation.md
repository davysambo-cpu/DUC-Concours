# 03 — Règles de validation des lots

Ce document est **normatif**. Le contrôleur implémenté dans
`outils/controleurs/validateur_lot.py` doit appliquer exactement ces règles,
et le rapport qu'il produit doit respecter le format du §7.

## 1. Principe

> **Une génération automatique ne vaut pas validation pédagogique.**

Le contrôleur automatique est un **filtre**, pas un juge. Il élimine les
défauts mécaniques (structure, encodage, doublons, équilibre). Il ne
remplace pas la relecture humaine, qui vérifie la justesse technique, la
pertinence et la formulation.

**DUC-V2-019** (alias). Le contrôleur de lot DOUT refuser un
lot non conforme, et son rapport doit énumérer chaque rejet avec sa cause.

**DUC-V2-378** (alias). Un lot ne peut être intégré
au catalogue qu'après avoir été validé par le contrôleur.

**DUC-V2-379** (alias). Un lot ne peut être considéré comme
validé pédagogiquement qu'après relecture manuelle.

## 2. Contrôles bloquants (erreur)

Un contrôle bloquant **empêche** l'intégration du lot.

### 2.1 Structure

| # | Contrôle | Message |
|---|---|---|
| B1 | L'élément n'est pas un objet JSON | « L'élément n'est pas un objet JSON. » |
| B2 | Matière absente ou hors parcours énergie | « Matière absente ou hors parcours énergie (trouvée : …). Matières autorisées : … » |
| B3 | Énoncé vide | « Énoncé vide. » |
| B4 | Options absentes ou illisibles | « Options absentes ou illisibles. » |
| B5 | Nombre de propositions ≠ 4 | « Il faut exactement 4 propositions (trouvées : N). » |
| B6 | Proposition vide | « Une proposition est vide. » |
| B7 | Deux propositions identiques | « Deux propositions sont identiques. » |
| B8 | Bonne réponse introuvable ou index hors limites | « … » |
| B9 | Explication absente (hors mode tolérant) | « Explication absente (indispensable pour la correction). » |
| B10 | Doublon exact dans le lot ou le catalogue | « Doublon exact d'une question déjà présente dans le lot ou le catalogue. » |
| B11 | Doublon proche (similarité ≥ 85 %) | « Question très proche d'une question existante (similarité N %). » |
| B12 | Identifiant déjà utilisé dans le catalogue | « Identifiant déjà utilisé : … » |
| B13 | Format d'identifiant non conforme | « Identifiant non conforme : … » |
| B14 | Motif interdit détecté | « … détecté dans l'énoncé. » / « … détecté dans la proposition B. » |

### 2.2 Motifs interdits

| Motif | Expression régulière | Libellé |
|---|---|---|
| « aucune des réponses » | `aucune des (réponses\|propositions)` | formule « aucune des réponses » |
| « toutes les réponses » | `toutes les (réponses\|propositions) (sont\|correctes)` | formule « toutes les réponses » |
| Texte de remplissage | `\bTODO\b\|\bLorem\b\|\bXXX\b\|\?\?\?` | texte de remplissage |
| Champ à compléter | `\[(ici\|insérer\|insere\|placeholder)[^\]]*\]` | champ à compléter |
| Formulation méta | `\b(exemple\|exemples) de question\b` | formulation méta |

**DUC-V2-565.** Un lot contenant un motif interdit
DOUT être rejeté.

**DUC-V2-566.** La détection de motif interdit DOUT
s'appliquer à l'énoncé **et** à chacune des quatre propositions.

## 3. Contrôles d'avertissement

Un avertissement n'empêche pas l'intégration, mais il exige une relecture
humaine ciblée. Le rapport les liste tous.

| # | Contrôle | Seuil | Message |
|---|---|---|---|
| A1 | Énoncé très court | < 20 caractères | « Énoncé très court (N caractères). » |
| A2 | Explication très courte | < 25 caractères | « Explication très courte. » |
| A3 | Indice involontaire par la longueur | la bonne réponse > 1,6 × moyenne des autres ET > 40 caractères | « La bonne réponse est nettement plus longue que les distracteurs (indice involontaire possible). » |
| A4 | Réponse déductible de l'énoncé | la bonne réponse (normalisée, > 12 caractères) est une sous-chaîne de l'énoncé | « L'énoncé contient déjà la bonne réponse (réponse déductible). » |
| A5 | Équilibre des bonnes réponses | écart > 1 pour 20 questions | « Répartition des bonnes réponses déséquilibrée : … » |
| A6 | Date de création future | > aujourd'hui | « Date de création dans le futur. » |
| A7 | Thème absent ou générique | thème vide ou « général » | « Thème absent ou trop générique. » |
| A8 | Référence sans URL | `references[].url` absente | « Référence sans URL vérifiable. » |

**DUC-V2-567.** Les avertissements
DOIVENT tous figurer dans le rapport de contrôle et exigent une relecture
ciblée.

> **Note d'honnêteté sur A3.** En pratique, ce seuil a rarely déclenché lors
> des essais observés : la règle existe comme garde-fou, non comme filtre
> actif. Un test DOIT vérifier qu'il se déclenche sur un cas construit
> (bonne réponse de 80 caractères, distracteurs de 20).

## 4. Détection de doublons

### 4.1 Normalisation

```
normaliser(texte) :
  1. minuscule
  2. remplacer chaque caractère non alphanumérique par un espace
  3. réduire les espaces multiples à un seul
  4. rogner les espaces de début et de fin
```

### 4.2 Similarité

`difflib.SequenceMatcher(None, a, b).ratio()`, seuil **0,85**.

**DUC-V2-387** (alias). La détection de doublon DOUT être
effectuée indépendamment de la validation des autres critères d'un lot.

**DUC-V2-388** (alias). Chaque anomalie DOUT être signalée
**une seule fois** dans le rapport, même si elle viole plusieurs règles.

### 4.3 Périmètre de comparaison

Pour une question du lot, on compare à :
- l'ensemble des questions du catalogue ;
- l'ensemble des **autres** questions du lot (jamais à elle-même).

Un doublon exact (égalité après normalisation) est une **erreur** bloquante.
Une similarité ≥ 85 % est une **erreur** bloquante également, avec un
message chiffré.

### 4.4 Règle de non-répétition

**Une question ne doit jamais être comparée à elle-même.** La V1 a appris ce
défaut : une question du lot était signalée comme doublon d'elle-même, ce qui
faussait le décompte. Le contrôleur exclut explicitement l'index courant.

**DUC-V2-568.** La comparaison de similarité DOUT
exclure la question courante de la liste des questions du lot.

## 5. Normalisation du lot entrant

### 5.1 Alias de clés

Le contrôleur accepte plusieurs noms de clés, parce que les outils de
génération n'utilisent pas les mêmes :

| Champ | Alias acceptés |
|---|---|
| énoncé | `question`, `texte`, `intitule`, `enonce`, `enoncee` |
| propositions | `options`, `choix`, `propositions`, `reponses` |
| explication | `explication`, `explication_corrigee`, `rationale`, `justification` |
| thème | `theme`, `sous_theme`, `chapitre` |
| difficulté | `difficulte`, `niveau`, `level` |
| références | `references`, `sources`, `source` |
| matière | `matiere`, `subject`, `domaine` |

**DUC-V2-558** (alias). Le contrôleur DOUT accepter les alias de clés
listés ci-dessus.

### 5.2 Extraction de la bonne réponse

Le contrôleur accepte :
- un index entier (`"bonne_reponse": 2` ou `"reponse": "C"`) ;
- une lettre (`"A"`, `"B"`, `"C"`, `"D"`) ;
- le texte de la proposition correcte (`"bonne_reponse": "Le texte exact"`).

**DUC-V2-560** (alias). Le contrôleur DOUT accepter
les trois formes de désignation de la bonne réponse : index, lettre et texte
exact.

**DUC-V2-561** (alias). Si le texte désigné ne
correspond à aucune proposition exactement, une correspondance normalisée est
tentée ; en cas d'échec toujours, la question est rejetée.

### 5.3 Normalisation de la matière

`matiere` est normalisée : minuscules, accents retirés, espaces et tirets
remplacés par des tirets bas. Les alias français sont acceptés
(« Électrotechnique » → `electrotechnique`).

**DUC-V2-569.** La matière DOIT être normalisée avant
contrôle, et les libellés accents/casse/espaces doivent être acceptés.

## 6. Mode tolérant

Option `--tolerant` du contrôleur :

| Règle | Mode strict | Mode tolérant |
|---|---|---|
| Explication absente | Erreur bloquante | Avertissement + texte de relance inséré : « Explication à compléter lors de la relecture. » |
| Doublon exact | Erreur | Erreur (inchangé) |
| Motif interdit | Erreur | Erreur (inchangé) |

**DUC-V2-570.** Le mode tolérant DOUT substituer un
texte de relance explicite et DOUT émettre un avertissement correspondant.

**DUC-V2-571.** Le mode tolérant ne DOUT jamais
assouplir les règles de structure, de doublon ni de motif interdit.

**Règle d'usage.** Le mode tolérant est réservé à la **phase de production**
d'un lot. Toute intégration au catalogue doit se faire en mode **strict**.

**DUC-V2-572.** L'intégration au catalogue DOUT se
faire en mode strict.

## 7. Rapport de contrôle

Format de sortie, en français :

```
==============================================
   CONTRÔLE DU LOT : ELEC-001
==============================================
📄 Fichier        : outils/lots/source/electrotechnique_lot1.json
🏷️  Matière       : Électrotechnique (electrotechnique)
📊 Questions     : 20

❌ ERREURS BLOQUANTES (2)
--------------------------------------------------
  • Question #7 : il faut exactement 4 propositions (trouvées : 3).
  • Question #12 : doublon exact d'une question déjà présente dans le lot
    ou le catalogue.
--------------------------------------------------

⚠️  AVERTISSEMENTS (3)
--------------------------------------------------
  • Question #3 : énoncé très court (14 caractères).
  • Question #9 : la bonne réponse est nettement plus longue que les
    distracteurs (indice involontaire possible).
  • Question #15 : explication très courte.
--------------------------------------------------

📋 RÉPARTITION DES BONNES RÉPONSES
--------------------------------------------------
  A : 5   B : 5   C : 5   D : 5
--------------------------------------------------

✅ LOT VALIDÉ — 20 question(s) prête(s) pour intégration.
```

ou

```
❌ LOT REFUSÉ — 2 question(s) à corriger avant intégration.
```

**DUC-V2-388** (alias). Chaque anomalie DOUT apparaître une
seule fois dans le rapport.

**DUC-V2-573.** Le rapport DOUT distinguer
erreurs bloquantes et avertissements, et DOUT afficher la répartition des
bonnes réponses.

**DUC-V2-574.** Le rapport DOUT se terminer par un verdict
explicite : « LOT VALIDÉ » ou « LOT REFUSÉ ».

## 8. Application non destructive

**Règle structurante.** Le contrôleur **ne modifie jamais** le catalogue
existant. L'intégration :

1. charge le catalogue actuel ;
2. ajoute les questions acceptées ;
3. écrit le résultat dans un **fichier temporaire** ;
4. valide le fichier temporaire (nombre de questions ≥ avant, schéma respecté) ;
5. `os.replace()` — remplacement atomique ;
6. archive le lot source dans `data/catalogue/lots/` avec un horodatage.

**DUC-V2-016** (alias). L'import d'un lot DOUT être atomique et
réversible.

**DUC-V2-020** (alias). L'intégration ne DOUT JAMAIS
supprimer ni modifier une question déjà présente dans le catalogue.

**DUC-V2-575.** Le fichier du catalogue ne
DOIT être remplacé qu'après validation complète du contenu temporaire.

**DUC-V2-550** (alias). Le lot source DOUT être archivé après
intégration, avec son nom, sa date et son nombre de questions.

## 9. Identifiants des lots

Format : `{PREFIXE}-{DOMAINE}-{VERSION}`.

| Domaine | Préfixe | Exemple |
|---|---|---|
| `technologie_generale` | `TECH` | `TECH-001` |
| `electrotechnique` | `ELEC` | `ELEC-001` |
| `electronique` | `ELTO` | `ELTO-001` |
| `energies_renouvelables` | `ENR` | `ENR-001` |
| `energie_photovoltaique` | `PHOT` | `PHOT-001` |
| `machines_industrielles` | `MACH` | `MACH-001` |
| `transformateurs` | `TRAN` | `TRAN-001` |

**DUC-V2-576.** Chaque lot DOIT porter un identifiant
conforme au format `{PREFIXE}-{DOMAINE}-{VERSION}`, avec un préfixe unique par
domaine.

## 10. Checklist de relecture humaine

Après un contrôle automatisé sans erreur, la relecture humaine porte sur :

- [ ] **Justesse technique** : la bonne réponse est-elle techniquement exacte ?
- [ ] **Plausibilité des distracteurs** : sont-ils credibles mais faux ?
- [ ] **Autonomie** : l'énoncé se suffit-il à lui-même ?
- [ ] **Niveau** : correspond-il au niveau du concours visé ?
- [ ] **Absence d'indice** : longueur, grammaire, précision ne trahissent-ils
      pas la bonne réponse ?
- [ ] **Sources** : les références citées sont-elles vérifiables ?
- [ ] **Absence de doublon de fond** : le même contenu existe-t-il déjà sous
      une autre formulation ?
- [ ] **Diversité du lot** : les 20 questions ne testent-elles pas toutes la
      même notion ?
- [ ] **Orthographe et typographie** : espaces insécables, apostrophes
      typographiques, unités.

**DUC-V2-563** (alias). La relecture humaine DOIT être
consignée : lot, date, relecteur, nombre de questions acceptées, nombre de
questions rejetées et motifs.

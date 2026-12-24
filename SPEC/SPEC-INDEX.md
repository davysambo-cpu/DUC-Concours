# SPEC — Cahier des charges normatif de la V2

Ce dossier est le **cahier des charges** de la V2 de DUC Concours. Il est
normatif : tout ce qui y est écrit est opposable ; tout ce qui n'y est pas
écrit n'est pas une exigence.

> **Le dépôt V2 n'est pas créé tant que ce cahier des charges n'est pas
> validé.** La validation est automatique :
> `python3 SPEC/outils/valider_spec.py` doit sortir avec le code `0`.

## 1. Comment lire ce dossier

| Couche | Contenu | Question à laquelle elle répond |
|---|---|---|
| `00-VISION/` | Vision, périmètre, décisions d'architecture, glossaire, conventions normatives | **Pourquoi ?** |
| `10-ARBORESCENCE/` | Arborescence cible du dépôt V2 | **Où ?** |
| `20-MODELE-DONNEES/` | Entités, schémas, SQL, base locale, base cloud | **Avec quelles données ?** |
| `30-FONCTIONNEL/` | Modes, écrans, tirage, session, statistiques, auth, signalements, synchronisation | **Comment ça marche ?** |
| `40-INTERFACE/` | Design system, composants, responsive, accessibilité | **À quoi ça ressemble ?** |
| `50-CONTENU/` | Chaîne de production, format des lots, validation, prompt | **D'où vient le contenu ?** |
| `60-TESTS/` | Stratégie et plan de tests | **Comment on prouve ?** |
| `70-DEPLOIEMENT/` | CI, déploiement, PWA, sécurité | **Comment on livre ?** |
| `90-TRACABILITE/` | Registre canonique, table de traçabilité, recette | **Qu'est-ce qui est couvert ?** |

Les règles d'écriture du cahier des charges lui-même — forme d'une exigence,
verbes normatifs, règles de rédaction, attribution des identifiants, outillage,
cycle de vie — sont normatives et se trouvent dans
`00-VISION/05-conventions-normatives.md`. Ce fichier-ci est une **table des
matières** : il ne crée aucune exigence propre.

## 2. Convention d'identification

### 2.1 Format

Les exigences portent un identifiant **strictement numérique** :

```
DUC-V2-###
```

- Trois chiffres, sans suffixe, sans bis, sans lettre.
- L'identifiant est **unique** : deux exigences différentes ne portent jamais
  le même identifiant.
- L'identifiant est **stable** : une fois attribué, il n'est jamais réattribué
  à une autre exigence, même si le texte est réécrit.
- L'identifiant est **traçable** : le registre indique le fichier et la ligne
  de la définition canonique, ainsi que toutes ses occurrences alias.
- L'identifiant est **vérifiable automatiquement** :
  `SPEC/outils/valider_spec.py` contrôle le format, la bande, l'unicité,
  et l'absence de référence orpheline.

Le nombre total d'exigences et la plage réellement utilisée sont indiqués par le
tableau de couverture du §4, qui est **généré**.

### 2.2 Bandes réservées

Les identifiants ne sont pas distribués d'un bloc à l'autre : chaque couche
normative dispose d'une **bande réservée**, déclarée dans
`SPEC/outils/spec_commun.py` et rappelée dans
`00-VISION/05-conventions-normatives.md`.

| Couche | Bande réservée |
|---|---|
| `00-VISION/` | `001` → `060` |
| `10-ARBORESCENCE/` | `061` → `090` |
| `20-MODELE-DONNEES/` | `091` → `250` |
| `30-FONCTIONNEL/` | `251` → `460` |
| `40-INTERFACE/` | `461` → `540` |
| `50-CONTENU/` | `541` → `620` |
| `60-TESTS/` | `621` → `660` |
| `70-DEPLOIEMENT/` | `661` → `720` |
| `90-TRACABILITE/` | `721` → `760` |

Les numéros libres d'une bande sont des **réserves** : le registre les déclare
explicitement, et ils ne sont jamais réattribués. C'est ce qui garantit la
stabilité : ajouter une exigence dans une couche ne renumérote aucune
exigence existante.

### 2.3 Occurrence de définition et alias

Une exigence peut être énoncée dans plusieurs documents. La règle est
explicite, jamais automatique :

- l'**occurrence de définition canonique** est le premier endroit où
  l'exigence est énoncée, dans l'ordre de lecture normatif (couche, puis
  fichier, puis ligne) ;
- tout autre énoncé est un **alias** : il porte le même identifiant, suivi de
  la mention `(alias)` ;
- le registre `90-TRACABILITE/01-registre-exigences.md` liste, pour chaque
  identifiant, sa définition canonique et l'ensemble de ses alias.

**Aucun regroupement par similarité de texte n'est effectué.** Deux énoncés
proches mais distincts restent deux exigences distinctes, sauf fusion
déclarée explicitement.

### 2.4 Ce que veut dire un identifiant

Un identifiant n'est pas une priorité et n'est pas une obligation
d'implémentation : c'est une **adresse**. Toute exigence doit pouvoir être
citée, vérifiée et rattachée à un test.

## 3. Outils

| Outil | Rôle |
|---|---|
| `SPEC/outils/valider_spec.py` | Valide la complétude et la cohérence du cahier des charges. Sort en code `0` si tout est conforme. |
| `SPEC/outils/construire_registre.py` | Régénère le registre canonique et la table de traçabilité à partir des documents. |
| `SPEC/outils/attribuer_identifiants.py` | Attribue les identifiants définitifs aux exigences, par bandes réservées. |
| `SPEC/outils/construire_cahier.py` | Consolide le cahier des charges en un fichier Markdown unique et téléchargeable. |
| `SPEC/outils/spec_commun.py` | Source de vérité : ordre des couches, bandes réservées, syntaxe des identifiants. |

```bash
# Attribuer les identifiants manquants (les identifiants existants ne bougent pas)
python3 SPEC/outils/attribuer_identifiants.py --attribuer

# Réattribuer tous les identifiants depuis zéro, par bandes réservées
python3 SPEC/outils/attribuer_identifiants.py --initialiser

# Régénérer le registre après modification d'un document
python3 SPEC/outils/construire_registre.py

# Vérifier que le registre est à jour sans rien écrire
python3 SPEC/outils/construire_registre.py --check

# Valider le cahier des charges
python3 SPEC/outils/valider_spec.py

# Consolider le cahier des charges en un fichier Markdown téléchargeable
python3 SPEC/outils/construire_cahier.py
```

## 4. Couverture

Le tableau ci-dessous est **généré** par `SPEC/outils/construire_registre.py`.
La source de vérité est `90-TRACABILITE/registre-exigences.json`.

<!-- COUVERTURE:DEBUT -->

| Couche | Exigences | Bande | Utilisés | Réserves |
|---|---|---|---|---|
| `00-VISION/` | 48 | `001`–`060` | `001`–`048` | 12 |
| `10-ARBORESCENCE/` | 5 | `061`–`090` | `061`–`065` | 25 |
| `20-MODELE-DONNEES/` | 122 | `091`–`250` | `091`–`213` | 38 |
| `30-FONCTIONNEL/` | 164 | `251`–`460` | `251`–`414` | 46 |
| `40-INTERFACE/` | 41 | `461`–`540` | `461`–`501` | 39 |
| `50-CONTENU/` | 37 | `541`–`620` | `541`–`577` | 43 |
| `60-TESTS/` | 9 | `621`–`660` | `621`–`629` | 31 |
| `70-DEPLOIEMENT/` | 23 | `661`–`720` | `661`–`683` | 37 |
| `90-TRACABILITE/` | 5 | `721`–`760` | `721`–`725` | 35 |
| **Total** | **454** | | | |

<!-- COUVERTURE:FIN -->

## 5. Ce que ce dossier ne dit pas

- Il ne dit pas **quel contenu** pédagogique est juste : le contenu est un
  jeu de données, sa production est spécifiée, pas son texte.
- Il ne dit pas **comment** le code est écrit en détail : il décrit des
  comportements et des structures de données.
- Il ne décrit pas l'interface pixel par pixel : il décrit le design system,
  les composants et les règles de composition.

# Cahier des charges normatif — DUC Concours V2

> **Ce document est normatif.** Tout ce qui y est écrit est opposable ; tout
> ce qui n'y est pas écrit n'est pas une exigence. Il consolide, sans
> modification de fond, les 36 documents du dossier `SPEC/`.

| | |
|---|---|
| **Objet** | Cahier des charges de la V2 de la plateforme DUC Concours |
| **Version du cahier des charges** | 2.0.0 |
| **Source** | `SPEC/` — 36 documents, 8896 lignes |
| **Empreinte du contenu** | `sha256:a3907cf3481a7d57` |
| **Référentiel** | `davysambo-cpu/DUC-Concours`, branche `arena/3460abcf-duc-concours` |
| **Exigences normatives** | **454** exigences `DUC-V2-###`, 99 alias |
| **Contrôles** | 19 contrôles automatiques, tous passés |
| **Validation** | `python3 SPEC/outils/valider_spec.py` — doit sortir en code 0 |

## Comment lire ce document

Le cahier des charges est organisé en **neuf couches normatives**, lues dans
cet ordre. Chaque couche répond à une question, et chaque chapitre commence
par une ancre stable : le lien `[sommaire](#sommaire)` de chaque chapitre y
renvoie. Le chapitre 00 présente les couches, la convention d'identification
et l'outillage.

**Trois nombres à ne pas confondre.** Le catalogue compte **1 360** questions
migrées depuis la V1, dont **106** réservées à la
suite du dédoublonnage : le catalogue **publié** en compte
**1 254**. Le manifeste, l'écran d'accueil et la
recette affichent le nombre **publié**.

**Références croisées.** Les chemins de fichiers cités dans le texte sont
relatifs au dossier `SPEC/` du dépôt. Dans ce document unique, ils sont
cliquables et renvoient au chapitre correspondant.

**Ce document est généré.** Il est produit par
`python3 SPEC/outils/construire_cahier.py` à partir de `SPEC/`. La source
de vérité demeure `SPEC/` ; en cas d'écart, c'est `SPEC/` qui fait foi.
Comme l'exige DUC-V2-039, deux exécutions sur un dossier `SPEC/` inchangé
produisent un fichier **identique** : ni date, ni identifiant de commit
n'y figure.

---

<a id="sommaire"></a>

## Sommaire

- [SPEC — Cahier des charges normatif de la V2](#ch-spec-index-md)
- **00-VISION/** — Vision, périmètre, décisions, glossaire, conventions
  - [01 — Vision produit](#ch-00-vision-01-vision-produit-md)
  - [02 — Périmètre de la version 2](#ch-00-vision-02-perimetre-v2-md)
  - [03 — Décisions architecturales](#ch-00-vision-03-decisions-architecturales-md)
  - [04 — Glossaire et conventions de nommage](#ch-00-vision-04-glossaire-md)
  - [05 — Conventions normatives](#ch-00-vision-05-conventions-normatives-md)
- **10-ARBORESCENCE/** — Arborescence cible du dépôt V2
  - [01 — Arborescence cible du dépôt V2](#ch-10-arborescence-01-arborescence-cible-md)
- **20-MODELE-DONNEES/** — Modèle de données, base locale, base cloud
  - [01 — Entités et liens](#ch-20-modele-donnees-01-entites-et-liens-md)
  - [05 — Base locale (IndexedDB / Dexie)](#ch-20-modele-donnees-05-base-locale-dexie-md)
  - [06 — Session et statistiques : règles de calcul](#ch-20-modele-donnees-06-session-et-statistiques-md)
  - [07 — Taxonomie et migration V1 → V2](#ch-20-modele-donnees-07-taxonomie-et-migration-md)
  - [08 — Encodage Base64 et obfuscation](#ch-20-modele-donnees-08-base64-et-obfuscation-md)
  - [09 — Catalogue livré et manifeste](#ch-20-modele-donnees-09-catalogue-et-manifeste-md)
  - [10 — Base cloud (Supabase)](#ch-20-modele-donnees-10-base-cloud-md)
- **30-FONCTIONNEL/** — Comportements fonctionnels
  - [01 — Modes et épreuves](#ch-30-fonctionnel-01-modes-et-epreuves-md)
  - [02 — Navigation et écrans](#ch-30-fonctionnel-02-navigation-et-ecrans-md)
  - [03 — Tirage et composition des épreuves](#ch-30-fonctionnel-03-tirage-et-composition-md)
  - [04 — Déroulement d'une session](#ch-30-fonctionnel-04-session-et-chronometre-md)
  - [05 — Correction et bilan](#ch-30-fonctionnel-05-correction-et-bilan-md)
  - [06 — Statistiques, Leitner et tableau de bord](#ch-30-fonctionnel-06-statistiques-et-leitner-md)
  - [07 — Authentification, comptes et administration](#ch-30-fonctionnel-07-authentification-et-comptes-md)
  - [08 — Parcours de spécialité « Ingénieur en application de l'énergie »](#ch-30-fonctionnel-08-parcours-specialite-md)
  - [09 — Signalements et suivi administratif](#ch-30-fonctionnel-09-signalements-et-suivi-md)
  - [10 — Synchronisation cloud](#ch-30-fonctionnel-10-synchronisation-cloud-md)
- **40-INTERFACE/** — Design system, composants, responsive, accessibilité
  - [01 — Design system](#ch-40-interface-01-design-system-md)
  - [02 — Composants](#ch-40-interface-02-composants-md)
  - [03 — Responsive et accessibilité](#ch-40-interface-03-responsive-et-accessibilite-md)
- **50-CONTENU/** — Production et validation du contenu
  - [01 — Chaîne de production du contenu](#ch-50-contenu-01-chaine-production-md)
  - [02 — Format des lots de questions](#ch-50-contenu-02-format-des-lots-md)
  - [03 — Règles de validation des lots](#ch-50-contenu-03-regles-validation-md)
  - [04 — Prompt de génération (prompt ultime)](#ch-50-contenu-04-prompt-generation-md)
- **60-TESTS/** — Stratégie et plan de tests
  - [01 — Stratégie et plan de tests](#ch-60-tests-01-strategie-et-plan-md)
- **70-DEPLOIEMENT/** — Déploiement, CI, PWA, sécurité
  - [01 — Déploiement, CI et infrastructure](#ch-70-deploiement-01-pipeline-ci-md)
- **90-TRACABILITE/** — Registre canonique, traçabilité et recette
  - [01 — Registre canonique des exigences](#ch-90-tracabilite-01-registre-exigences-md)
  - [02 — Table de traçabilité exigence → test](#ch-90-tracabilite-02-table-tracabilite-md)
  - [03 — Checklist de recette](#ch-90-tracabilite-03-checklist-recette-md)

<a id="ch-spec-index-md"></a>

# SPEC — Cahier des charges normatif de la V2

> *Chapitre `SPEC-INDEX.md` — fichier source : `SPEC-INDEX.md`.*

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
[`00-VISION/05-conventions-normatives.md`](#ch-00-vision-05-conventions-normatives-md). Ce fichier-ci est une **table des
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
[`00-VISION/05-conventions-normatives.md`](#ch-00-vision-05-conventions-normatives-md).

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
- le registre [`90-TRACABILITE/01-registre-exigences.md`](#ch-90-tracabilite-01-registre-exigences-md) liste, pour chaque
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
python3 SPEC/outils/attribuer_identifiants.py --attribuer

python3 SPEC/outils/attribuer_identifiants.py --initialiser

python3 SPEC/outils/construire_registre.py

python3 SPEC/outils/construire_registre.py --check

python3 SPEC/outils/valider_spec.py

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

---

<a id="ch-00-vision-01-vision-produit-md"></a>

# 01 — Vision produit

> *Chapitre `00-VISION/01-vision-produit.md` — fichier source : `00-VISION/01-vision-produit.md`.*

## 1. Promesse

> **DUC Concours** permet à un candidat au concours professionnel de s'entraîner
> en conditions réelles d'examen, depuis n'importe quel appareil, avec ou sans
> connexion, et de mesurer ses progrès matière par matière.

Trois verbes structurent le produit : **s'entraîner**, **mesurer**, **progresser**.

## 2. Publics

| Public | Besoin | Ce que la plateforme lui offre |
|---|---|---|
| **Candidat** (principal) | Préparer un concours dans des conditions réalistes | 3 modes d'entraînement, catalogue large, hors-ligne, progression détaillée |
| **Candidat hors connexion** | Préparer sans réseau (zone à faible couverture) | PWA complète, catalogue en cache local, sauvegarde locale, sync différée |
| **Administrateur pédagogique** | Piloter l'accès et la qualité du catalogue | Autorisation des comptes, suivi d'activité, traitement des signalements |
| **Équipe pédagogique** | Maintenir un contenu de qualité | Signalements de questions, historique de décisions, import de lots contrôlés |

## 3. Contraintes du contexte

Le contexte est un pays à contraintes d'infrastructure réelles, et il conditionne
plusieurs décisions non évidentes :

| Contrainte | Conséquence de conception |
|---|---|
| Couverture réseau irrégulière | Le hors-ligne est un requis, pas une option. Catalogue, sessions et statistiques vivent d'abord dans IndexedDB. |
| Appareils d'entrée modestes (Android d'entrée de gamme) | Pas de framework lourd ni de bundle de plusieurs mégaoctets. Le JS de la V1 tient en ~113 Ko non compressés sur 2 fichiers. |
| Argent public | L'hébergement doit rester sur un plan gratuit-compatible : Vercel Hobby, Supabase Free. |
| Contenu pédagogique localement sensible | Le catalogue est embarqué dans l'application, pas servi par une API à chaque chargement. |
| Examens en français, contexte national | L'interface est intégralement en français, format `fr-FR`, devise et typographie francophones. |

## 4. Les trois modes de préparation

C'est le cœur fonctionnel du produit. Chaque mode répond à un moment du
parcours du candidat.

### 4.1 Concours blanc — « simulation complète »

- 60 questions, 60 minutes, chronomètre actif.
- Toutes les matières mélangées, sans distinction visible de la provenance.
- Ordre des questions et ordre des propositions tirés aléatoirement à chaque
  lancement.
- C'est l'outil de **diagnostic** : il situe le candidat avant tout autre chose.

### 4.2 Entraînement par matière — « focus disciplinaire »

- 40 questions sur une seule matière, 40 minutes, chronomètre actif.
- Ouvre le tableau de bord sur l'écran de questions, sans corrigé immédiat.
- C'est l'outil de **consolidation** : on travaille un point faible identifié.

### 4.3 Révision libre — « à votre rythme »

- Longueur au choix (10 / 20 / 30 / 40 questions), **sans chronomètre**.
- Corrigé immédiat après chaque question.
- Option **Leitner** : proposes en priorité les questions jamais vues ou ratées.
- C'est l'outil de **mémorisation** : le candidat avance à son rythme, sans
  pression.

### 4.4 Le parcours de spécialité

Quatrième point d'entrée, plus récent : un **concours blanc dédié à une
spécialité**, dont le plan de composition est piloté par les données
(40 questions techniques réparties sur les domaines de la spécialité +
20 questions de culture générale). Il se verrouille et se déverrouille selon
la disponibilité des banques de questions. Détail en
[`30-FONCTIONNEL/08-parcours-specialite.md`](#ch-30-fonctionnel-08-parcours-specialite-md).

## 5. Principes de produit

| Principe | Traduction concrète |
|---|---|
| **Commencer vite** | Aucune inscription n'est exigée pour réviser. Le catalogue est disponible immédiatement, hors-ligne. |
| **La donnée ne se perd jamais** | Toute action du candidat est persistée localement d'abord. La synchro cloud est un bonus, jamais une condition. |
| **L'explication fait la valeur** | Chaque question porte une explication rédigée. C'est ce qui distingue la plateforme d'un simple QCM. |
| **Le candidat est actor de son contenu** | Il signale les erreurs, il voit l'évolution de ses scores, on lui dit quoi réviser. |
| **La vérité du catalogue relève de l'équipe** | Les signalements sont traités avec un statut et un historique de décisions traçable. |
| **Le contenu se fabrique hors ligne et se contrôle en rentrant** | Les questions sont générées par un outil externe, ramenées en JSON, contrôlées, puis intégrées. Voir couche 50. |

## 6. Langue et ton

- Interface intégralement en français.
- Ton pédagogique, direct, jamais condescendant. On dit « Continue, vous êtes
  sur la bonne voie » plutôt que « Vous avez échoué ».
- Les messages d'erreur expliquent **la cause et la sortie** : jamais
  « Une erreur est survenue ».
- Les nombres sont formatés à la française (`toLocaleString('fr-FR')`).

## 7. Ce que le produit n'est pas

- Ce n'est pas un LMS : pas de cours, pas de forums, pas de notation par un
  formateur.
- Ce n'est pas un simulateur d'examen officiel : les épreuves proposées sont
  des reconstitutions pédagogiques, jamais présentées comme l'épreuve réelle.
- Ce n'est pas un réseau social : pas de classement public, pas de profil
  visible des autres candidats.
- Ce n'est pas une plateforme de triche : les réponses et les explications sont
  masquées dans le catalogue livré, mais l'obfuscation est un obstacle
  superficiel, pas une garantie d'intégrité.

## 8. Critères de succès de la V2

| Critère | Cible | Vérification |
|---|---|---|
| Temps au premier rendu interactif | < 2 s sur connexion 4G | Test de performance |
| Fonctionnement hors-ligne complet | 100 % des modes de révision | Test d'acceptance DUC-V2-009 |
| Aucune perte de donnée locale | 0 incident | Test de non-régression DUC-V2-126 |
| Intégrité du catalogue migré | 1 360/1 360 migrées, 1 254 publiées | Test DUC-V2-152, DUC-V2-209 |
| Équilibre des bonnes réponses | écart max 1 sur 1 000 | Test DUC-V2-190 |
| Temps de construction du catalogue | < 5 s | Test DUC-V2-557 |

---

<a id="ch-00-vision-02-perimetre-v2-md"></a>

# 02 — Périmètre de la version 2

> *Chapitre `00-VISION/02-perimetre-v2.md` — fichier source : `00-VISION/02-perimetre-v2.md`.*

## 1. Principe

La V2 est une **reconstruction à partir de zéro** du dépôt, avec deux
exigences simultanées :

1. **Fidélité fonctionnelle** — la V2 doit se comporter comme la V1 pour tout
   ce qui est observable par un candidat ou un administrateur.
2. **Correction des défauts de fond** — les écarts listés en §4 sont
   explicitement corrigés, et leur correction est testée.

## 2. Dans le périmètre

### 2.1 Espace candidat

- Écran d'accueil (tableau de bord) complet : en-tête, barre latérale de
  navigation, bandeau héros, bandeau de reprise de session, indicateurs
  d'activité, section progression, section des 3 modes, section parcours de
  spécialité, section aide et méthode, pied de page.
- Écran de questions (session en cours) : chronomètre, barre de progression,
  question, propositions, action de validation, explication immédiate en
  révision libre, signalement de question.
- Écran de bilan : score, mention contextualisée, correction détaillée de
  chaque question.
- Connexion, inscription, réinitialisation de mot de passe, renvoi d'email de
  confirmation.
- Fonctionnement hors-ligne complet.
- Synchronisation cloud différée des sessions et des signalements.

### 2.2 Espace administration

- Indicateurs d'activité (comptes autorisés, candidats actifs, score moyen).
- Graphique des sessions des dernières 24 heures.
- Table des comptes : recherche, filtres d'activité, autorisation, export CSV.
- Détail de l'activité d'un membre (50 dernières séances).
- Table des signalements : filtre par état, changement d'état, ouverture du
  suivi, historique de décisions, notes de suivi.

### 2.3 Contenu

- Modèle de données du catalogue et migration des 1 360 questions existantes.
- Chaîne de production de questions : format des lots, validation, intégration,
  archivage lisible.
- Prompt de génération externalisé, versionné comme partie de la spécification.

### 2.4 Infrastructure

- Dépôt GitHub, intégration continue, audit de sécurité.
- Déploiement Vercel, en-têtes de sécurité, service worker.

## 3. Hors périmètre

| Hors périmètre | Raison |
|---|---|
| Modification du contenu éditorial des 1 360 questions | Le contenu est un jeu de données ; sa production est spécifiée, pas son texte. |
| Refonte du back-office au-delà du comportement existant | L'espace admin est fonctionnel et peu utilisé en pratique ; il n'est pas reprojeté. |
| Application mobile native | Le PWA couvre le besoin ; une app native serait un second produit. |
| Paiement, abonnement, codes promo | Le produit est gratuit. |
| Mode multi-langue | Le public est francophone. |
| Génération de questions par IA *dans* la plateforme | La génération se fait hors plateforme, par outil externe, puis rentre en JSON contrôlé. C'est un choix assumé : voir [`50-CONTENU/01-chaine-production.md`](#ch-50-contenu-01-chaine-production-md). |
| Migration du contenu de `questions_prod_backup.json` (2 550 questions) | Archive obsolète, jamais utilisée en production. Décision documentée en [`20-MODELE-DONNEES/07-taxonomie-et-migration.md`](#ch-20-modele-donnees-07-taxonomie-et-migration-md) §5. |

## 4. Écarts V1 → V2

Ces écarts sont **intentionnels**. Chacun est un défaut de fond de la V1, pas
un simple goût.

| # | Défaut constaté en V1 | Correction en V2 | Exigence |
|---|---|---|---|
| E1 | Taxonomie à deux axes non orthogonaux : `categorie` et `matiere` se contredisent (225 questions `culture_generale`/`burkinafaso`, 45 `aes`/`culture_generale`, 25 `specialite`/`burkinafaso`…) | Une hiérarchie unique : `domaine` → `theme` → question. `categorie` devient un attribut dérivé, jamais une source de vérité. | DUC-V2-091, DUC-V2-092 |
| E2 | Le concours blanc global tire ses 40 questions « de spécialité » dans `categorie='specialite'`, c'est-à-dire 30 questions de Biologie, 25 de Burkina Faso et 20 d'Électrotechnique | Le plan d'épreuve est déclaratif et référence les domaines explicitement. Le concours global déclare ce qu'il tire et d'où. | DUC-V2-026 |
| E3 | `generer_production.py` compile depuis un dossier `donnees_validees/` gitignoré **et inexistant** : l'exécuter écrase le catalogue à 0 question | La source de vérité du catalogue est un dépôt versionné de fichiers JSON par domaine. La compilation fusionne, jamais ne remplace. Un test vérifie qu'aucune commande ne peut produire un catalogue vide. | DUC-V2-018, DUC-V2-184 |
| E4 | `app.js` = 1 900 lignes monolithiques ; `adminDashboard.js` = 969 | Découpage en modules ES par domaine. Chaque module expose une API testable. | DUC-V2-003 |
| E5 | La structure des épreuves vit dans le code (`constants.js`) et doit être écrite à la main pour chaque nouvelle spécialité | Les plans d'épreuve sont des **données** (`data/epreuves/*.json`), versionnées et validables par schéma. | DUC-V2-007 |
| E6 | 460 questions `matiere='general'` / `categorie='general'` sans rattachement | Chaque question porte un domaine explicite ; la catégorie « general » devient le domaine « Questions mixtes », rattaché à un domaine de l'épreuve qui l'utilise. | DUC-V2-155 |
| E7 | Identifiants hétérogènes (`FR_2026_133`, `NEW_BUR_0651`, `IAE-ELEC-001`) sans règle | Identifiant normalisé `{PREFIXE}-{DOMAINE}-{NNNN}`, unique globalement, jamais réattribué. | DUC-V2-027, DUC-V2-154 |
| E8 | Le champ `version` existe dans les données mais n'est jamais géré | Version de contenu gérée : incrémentée à chaque correction, historique de révision conservé. | DUC-V2-095 |
| E9 | `questions_prod_backup.json` (2 550 questions) traîne dans le dépôt avec un état divergent | Archive sortie du dépôt, tracée dans la documentation de migration. | DUC-V2-157 |
| E10 | Un seul fichier JSON de 814 Ko pour tout le catalogue, invalidé en bloc à chaque déploiement | Catalogue découpé par domaine, chargé à la demande, avec version de catalogue et contrôle de fraîcheur. | DUC-V2-013, DUC-V2-015 |
| E11 | `question_reports.question_id` est un `varchar(32)` alors que les identifiants peuvent être plus longs | Colonne `varchar(64)` et contrainte d'unicité par `(user_id, question_id)`. | DUC-V2-198 |
| E12 | La contrainte SQL `mode in ('standard','unidisciplinaire')` interdit les modes `entrainement` et `specialite` | La liste des modes est étendue et l'énumération devient une table de référence. | DUC-V2-197, DUC-V2-196 |
| E13 | `duree_secondes` est calculé par `questions.length * 60 - tempsRestant`, ce qui est faux pour un temps imparti différent de 1 min/question | La durée est mesurée par horodatage réel de début et de fin. | DUC-V2-102 |
| E14 | Les scripts Python sont monocentriques (chemins Windows codés en dur, `ftfy` non déclaré) | Pipeline unifié, chemins relatifs, dépendances déclarées, un seul point d'entrée. | DUC-V2-017, DUC-V2-554, DUC-V2-555 |

## 5. Ce qui est explicitement conservé tel quel

Ces éléments fonctionnent et ne sont pas redessinés :

- Le **hors-ligne** IndexedDB et le mécanisme de synchronisation différée.
- Le **système de répétition espacée** (tri Leitner) appliqué à la révision libre.
- Le **principe de l'obfuscation Base64** des réponses et explications dans le
  catalogue livré (voir [`20-MODELE-DONNEES/08-base64-et-obfuscation.md`](#ch-20-modele-donnees-08-base64-et-obfuscation-md) pour
  les limites assumées).
- La **direction artistique** : palette « forêt / argile / laiton / papier »,
  titres en Georgia, interface en Inter, angles asymétriques `5px 15px 5px 15px`.
- Le **deux espaces séparés** (candidat / administration) et la vérification de
  rôle côté serveur.
- Le **modèle de signalement** et son historique de décisions.

## 6. Contraintes de reconstruction

| Contrainte | Valeur | Raison |
|---|---|---|
| Durée cible de reconstruction | 15 à 20 jours de travail IA | Réaliste pour ~6 000 lignes de front et ~2 000 lignes de pipeline |
| Budget d'assets | Aucun bundle > 150 Ko non compressé | Appareils d'entrée de gamme |
| Compatibilité navigateur | Dernières 2 versions Chrome, Firefox, Safari, Edge Android | Couverture du parc ciblé |
| Rythme de livraison | Fonctionnel d'abord, design identique ensuite | Une reconstruction qui ne marche pas ne vaut rien |
| Interdiction | Interdiction d'introduire une dépendance non listée en §3 de [`00-VISION/03-decisions-architecturales.md`](#ch-00-vision-03-decisions-architecturales-md) | Reproductibilité |

## 7. Critère de recette finale

La V2 est livrable quand **tous** les critères suivants sont satisfaits :

1. `SPEC/outils/valider_spec.py` sort avec le code 0.
2. La suite `tests/` passe intégralement (couche 60).
3. La migration du catalogue produit exactement 1 360 questions, chacune
   traçable vers son identifiant V1, dont 1 254 publiées après dédoublonnage.
4. Les scénarios de recette de [`90-TRACABILITE/03-checklist-recette.md`](#ch-90-tracabilite-03-checklist-recette-md)
   sont exécutés manuellement et validés.
5. Aucune régression sur les 4 parcours de référence décrits en
   [`30-FONCTIONNEL/02-navigation-et-ecrans.md`](#ch-30-fonctionnel-02-navigation-et-ecrans-md) §7.

---

<a id="ch-00-vision-03-decisions-architecturales-md"></a>

# 03 — Décisions architecturales

> *Chapitre `00-VISION/03-decisions-architecturales.md` — fichier source : `00-VISION/03-decisions-architecturales.md`.*

Chaque décision est notée : contexte, choix, alternatives écartées, et
conséquence. Une IA de reconstruction **DOIT** respecter ces choix ; toute
déviation doit être justifiée dans le compte rendu de livraison.

---

## D1 — Pile technique inchangée

**Décision :** HTML/CSS/JS natif, modules ES, sans framework ni étape de build.

**Contexte.** L'utilisateur a demandé une reconstruction « à partir de zéro »
avec une description fidèle. La V1 fonctionne en production sur
`prepaconcours-omega.vercel.app` avec cette pile.

**Alternatives écartées.**
- *React / Vue / Svelte* : migration plus lourde, toolchain à installer,
  temps de reconstruction nettement supérieur, bénéfice non justifié à cette
  échelle (~6 000 lignes).
- *Build step (Vite, esbuild)* : utile à partir de ~20 000 lignes ou dès
  qu'un SSR est requis. Ici, le surcoût d'outillage dépasse le gain.

**Conséquence.** Les fichiers sont servis tels quels par Vercel. Pas de
transpilation, pas de `node_modules` requis au runtime. Les navigateurs
supportant `<script type="module">` (2018+) suffisent.

**DUC-V2-001.** L'application DOUT fonctionner servie en statique,
sans étape de build ni bundler. Les navigateurs ES2020+ sont la cible.

**DUC-V2-002.** Le nombre total de dépendances externes
DOUT rester ≤ 4 (Dexie, Supabase JS, Chart.js, et une bibliothèque de test en
développement).

---

## D2 — Modules ES natifs, découpage par domaine

**Décision :** `app.js` (1 900 lignes) est découpé en modules ES importés par
`index.html` ou par un point d'entrée unique.

**Contexte.** V1 est un fichier unique difficile à tester. L'objectif « une IA
peut tout reconstruire » impose que chaque brique soit isolable et testable.

**Conséquence.**
- Chaque module a une responsabilité unique et un point d'entrée nommé.
- Les modules doivent pouvoir être importés indépendamment en test (d'où
  l'absence de dépendance à un état global implicite).
- L'ordre de chargement n'est plus significatif : les imports ES le gèrent.

**DUC-V2-003.** Le front DOIT être découpé en modules ES d'au
plus 400 lignes chacun, un module par domaine fonctionnel.

**DUC-V2-004.** Aucun module ne doit accéder à
`window` pour lire un élément du DOM : les éléments sont passés en paramètre
ou exposés via un registre central typé.

---

## D3 — Modèle de données piloté par des schémas

**Décision :** les entités `Question`, `Epreuve`, `Theme` et `Session` sont
définies par JSON Schema. PostgreSQL est aligné sur le même modèle.

**Contexte.** La V1 n'a aucun contrat de données : le schéma est implicite
dans le code et dans les scripts Python. Une IA produisant un schéma
différent produirait une plateforme incompatible.

**Conséquence.**
- `20-MODELE-DONNEES/02-schema-question.json` est la source de vérité.
- Un test de non-régression valide que **toutes** les questions du catalogue
  sont conformes au schéma.
- La V2 **ne supprime aucun champ** de la V1 ; elle en ajoute et elle
  dérive les anciennes valeurs.

**DUC-V2-005.** Le schéma JSON Schema est normatif. Toute
divergence du schéma livré est un défaut.

**DUC-V2-006.** Un test DOUT valider
l'intégralité du catalogue contre le schéma, sans exception.

---

## D4 — L'épreuve est une donnée, pas du code

**Décision :** chaque épreuve est un fichier JSON déclaratif
(`data/epreuves/*.json`) décrivant ses quotas, ses domaines et ses sources de
culture générale.

**Contexte.** C'est le correctif E5. En V1, ajouter un concours blanc de
spécialité a nécessité d'écrire `CONCOURS_SPECIALITES` dans `constants.js`,
puis `selectionnerQuestionsConcoursSpecialite()`, puis un bloc d'interface.
Trois fichiers modifiés, du code non générique.

**Conséquence.**
- Ajouter une spécialité = ajouter un fichier JSON + une entrée de menu.
- Le moteur de tirage est générique et ne connaît aucun domaine en particulier.
- Le verrouillage d'une épreuve (disponible / pas encore disponible) est
  calculé à partir des données, pas codé en dur.

**DUC-V2-007.** Une épreuve nouvelle doit pouvoir être
ajoutée sans modifier le moteur de tirage.

**DUC-V2-008.** Le plan de composition d'une épreuve
DOUT être validable par JSON Schema, et un plan invalide DOUT empêcher
l'épreuve d'être proposée.

---

## D5 — Base locale d'abord, cloud ensuite

**Décision :** IndexedDB (Dexie) est la source de vérité de l'expérience
utilisateur. Supabase est un miroir différé pour les comptes autorisés.

**Contexte.** Contrainte d'infrastructure réelle (voir couche vision §3).

**Conséquence.**
- Aucune action du candidat n'est bloquée par l'absence de réseau.
- La file `sync_queue` accumule et se vide à la reconnexion.
- L'identifiant `local_session_id` garantit l'idempotence de la synchro.
- Les statistiques locales ne sont **pas** synchronisées en V1 ni en V2 :
  chaque appareil conserve son propre historique d'apprentissage. C'est un
  choix assumé, documenté en [`30-FONCTIONNEL/06-statistiques-et-leitner.md`](#ch-30-fonctionnel-06-statistiques-et-leitner-md) §9.

**DUC-V2-009.** Le mode hors-ligne DOUT couvrir
l'intégralité des trois modes de révision et le parcours de spécialité.

**DUC-V2-010.** Une action utilisateur DOUT être
persistée localement avant toute tentative de synchronisation.

---

## D6 — Rôle serveur comme autorité

**Décision :** la vérification du rôle et de l'autorisation se fait côté
Supabase (RLS + fonction `est_admin()`), jamais uniquement côté client.

**Contexte.** La V1 vérifie bien le rôle via `profiles.role`, et la table
`profiles` autorise la lecture au seul utilisateur concerné ou à l'admin. La
couche est correcte ; elle doit être conservée telle quelle.

**Conséquence.**
- `profiles.est_autorise` doit valoir `true` pour qu'un candidat se connecte.
- `profiles.role = 'admin'` conditionne l'accès à l'espace de gestion.
- La table des questions n'existe pas côté cloud : elle est embarquée dans
  l'application. C'est un choix assumé (voir `20-MODELE-DONNEES/01` §10).

**DUC-V2-011.** Un candidat non autorisé DOUT
être refusé à la connexion, avec un message explicite.

**DUC-V2-012.** Un utilisateur non-admin DOUT être refusé à
l'espace de gestion, côté client **et** côté base.

---

## D7 — Catalogue découpé, versionné

**Décision :** le catalogue est stocké par domaine (`data/catalogue/*.json`),
assemblé au démarrage, avec un numéro de version de catalogue.

**Contexte.** Correctif E10. Un fichier unique de 814 Ko est invalidé en
bloc à chaque déploiement et sert de cache monolithique.

**Conséquence.**
- Le catalogue est un **artefact de build** produit par le pipeline, versionné
  dans le dépôt, jamais généré à la volée par un script destructif.
- Un manifeste `catalogue.manifest.json` porte la version, le nombre de
  questions, l'empreinte de chaque domaine et la date de build.
- Le client compare la version distante à la version locale et ne retélécharge
  que ce qui a changé.

**DUC-V2-013.** Le catalogue livré DOUT contenir
exactement 1 254 questions publiées, issues d'une migration de 1 360
questions V1 dont 106 redondantes ont été réservées ; chacune des questions
publiées DOIT rester traçable vers son identifiant V1.

**DUC-V2-014.** Le manifeste du catalogue DOUT porter une
version sémantique et une empreinte par domaine.

**DUC-V2-015.** Le client DOUT pouvoir recharger
uniquement les domaines modifiés depuis sa dernière version.

---

## D8 — Pipeline de contenu séparé du runtime

**Décision :** la production de questions vit dans un dépôt d'outillage
Python (`outils/`), jamais dans l'application. L'application ne génère pas de
questions.

**Contexte.** Correctif E3 et E14. La V1 a 9 scripts Python dépendants d'un
dossier gitignoré, avec des chemins Windows codés en dur.

**Conséquence.**
- `outils/` est autonome, avec son propre `requirements.txt` et ses tests.
- Le point d'entrée unique est `outils/duc_cli.py`.
- L'import d'un lot est **transactionnel** : il écrit dans un fichier
  temporaire, valide, puis remplace atomiquement. Il ne peut pas produire un
  catalogue partiel.
- Un test DOUT vérifier qu'aucune commande du pipeline ne peut réduire le
  catalogue sous son seuil minimal.

**DUC-V2-016.** L'import d'un lot DOUT être atomique et
réversible.

**DUC-V2-017.** Le pipeline DOUT disposer d'un point d'entrée
unique et de chemins relatifs.

**DUC-V2-018.** La compilation DOUT fusionner les
domaines existants et ne JAMAIS produire un catalogue vide sans confirmation
explicite.

---

## D9 — L'IA de reconstruction n'écrit pas les questions

**Décision :** la génération de questions reste hors plateforme. Le prompt
est versionné dans le dépôt comme un artefact de spécification.

**Contexte.** La V1 a démontré que le contenu généré par IA arrive avec des
défauts systématiques : nombre de propositions incorrect, index de bonne
réponse hors limites, doublons, formules interdites, indice involontaire par
longueur. La parade n'est pas « mieux demander » mais **un contrôle à
l'entrée**.

**Conséquence.**
- Le prompt de génération est un livrable versionné
  ([`50-CONTENU/04-prompt-generation.md`](#ch-50-contenu-04-prompt-generation-md)).
- Le contrôleur ([`50-CONTENU/03-regles-validation.md`](#ch-50-contenu-03-regles-validation-md)) est normatif : ses
  refus font partie du contrat.
- Le catalogue ne contient que du contenu ayant passé le contrôle.

**DUC-V2-019.** Le contrôleur de lot DOUT refuser un
lot non conforme, et son rapport doit énumérer chaque rejet avec sa cause.

**DUC-V2-020.** L'intégration d'un lot DOUT préserver
l'intégrité des questions déjà présentes.

---

## D10 — Tests exécutables comme preuve

**Décision :** chaque exigence numérotée a un critère de test associé, et les
bancs d'essai sont exécutables sans navigateur (Node + jsdom).

**Contexte.** Le téléchargement de Chromium est bloqué dans l'environnement de
développement ; un banc d'essai navigateur n'a pas pu être mis en place en V1.
Les deux bancs d'essai Node existants (`tests/`) utilisent l'extraction de
fonctions depuis `app.js` — une technique fragile que la V2 remplace.

**Conséquence.**
- Les modules ES being importables, les tests les importent directement.
- Un banc d'essai DOM utilise jsdom (dépendance de développement).
- Un script de validation du cahier des charges vérifie que chaque exigence a
  un critère.

**DUC-V2-021.** Toute exigence `DUC-V2-###` DOIT avoir au
moins un critère de test référencé dans la table de traçabilité.

**DUC-V2-022.** La suite de tests DOUT s'exécuter sans
navigateur et sans accès réseau.

---

## D11 — Compatibilité de contenu, pas de contenu identique

**Décision :** la V2 migre le contenu existant ; elle ne rejoue pas les
scripts historiques de conversion.

**Contexte.** `convertir_questions.py`, `corriger_encodage.py` et
`corriger_fichier_source.py` servent à migration ponctuelle des données
V1. Rejouer `convertir_questions.py` aujourd'hui produirait un résultat
différent de `questions_prod.json`, car les données sources ont été modifiées
depuis.

**Conséquence.**
- La migration V1 → V2 est un **script unique**, versionné, avec table de
  correspondance explicite.
- Les scripts historiques ne sont pas repris ; leur logique utile est
  absorbée dans le validateur (notamment la détection de doublons à 85 %).

**DUC-V2-023.** La migration DOUT produire une table
de correspondance exhaustive identifiant V1 → identifiant V2.

**DUC-V2-024.** La migration DOUT être idempotente :
l'exécuter deux fois produit le même résultat.

---

## D12 — Un seul écran de session, quatre plans d'épreuve

**Décision :** le moteur de quiz est unique. Les modes ne diffèrent que par
le **plan de composition** de la question et par le **comportement de
validation**.

**Contexte.** La V1 a trois chemins de sélection (`selectionnerQuestions`,
`selectionnerQuestionsStandard`, `selectionnerQuestionsConcoursSpecialite`)
et une logique de validation bifurquée dans le gestionnaire de clic.

**Conséquence.**
- Un plan d'épreuve décrit : liste de domaines, quotas, durée, longueur,
  comportement (correction immédiate ou non), usage du Leitner.
- Le moteur de quiz lit le plan, n'en sait rien d'autre.

**DUC-V2-025.** Le moteur de quiz DOIT être paramétrable
entièrement par un plan d'épreuve, sans condition sur le mode.

**DUC-V2-026.** Le tirage du concours blanc global
DOUT déclarer explicitement les domaines tirés, et ne DOUT plus filtrer sur
une catégorie ambiguë.

---

## D13 — Configuration cloud au runtime, par fichier `config.js`

**Décision :** la configuration cloud (URL Supabase, clé publique `anon`)
est fournie à l'application par un **fichier statique `config.js` chargé au
démarrage**, et non par des variables d'environnement injectées au build.

**Contexte.** D1 interdit toute étape de build. Or les variables
`VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` sont, par construction,
substituées **par le bundler au moment de la construction** : sans build,
elles n'existent jamais dans le navigateur. Le mécanisme était donc
incohérent avec la décision D1 — l'application aurait démarré sans
configuration cloud, en mode local seul, sur tous les déploiements.

**Choix.**

1. `config.js` est un script **classique** (non module) placé à la racine du
   site servi, qui définit un objet global :
   ```js
   window.__DUC_CONFIG__ = {
     version: "2.0.0",
     env: "production",
     supabaseUrl: "https://<projet>.supabase.co",
     supabaseAnonKey: "sb_publishable_…"
   };
   ```
2. `index.html` le charge par `<script src="./config.js"></script>` **avant**
   le script d'entrée. Un script classique s'exécute de façon synchrone :
   `window.__DUC_CONFIG__` est donc défini avant l'évaluation du moindre
   module ES. Aucun `fetch`, aucune course asynchrone, aucune contrainte CORS.
3. `src/cloud/client-supabase.js` lit `window.__DUC_CONFIG__` au démarrage et
   initialise le client Supabase seulement si `supabaseUrl` **et**
   `supabaseAnonKey` sont des chaînes non vides. Sinon l'application démarre
   en mode local seul, avec bandeau explicite (DUC-V2-358).
4. Deux sources alimentent ce fichier, la plateforme primant :
   - **versionné** : `config.js` est committé dans le dépôt avec les valeurs
     publiques. Aucun calcul au démarrage, aucun point de défaillance réseau.
   - **généré à la volée** : `vercel.json` réécrit `/config.js` vers une
     fonction serveur `api/config.js` qui lit `SUPABASE_URL` et
     `SUPABASE_ANON_KEY` dans l'environnement de la plateforme et renvoie le
     même objet. Changer de projet Supabase ne demande alors ni commit ni
     reconstruction des ressources statiques.
5. `config.js` **n'est pas** mis en cache par le service worker : la
   stratégie est « réseau d'abord, repli sur la copie en cache ». Une
   modification de la configuration prend effet sans redéploiement.

**Alternatives écartées.**

- *Variables `VITE_*` au build* : contradictoire avec D1, cf. contexte.
- *`fetch('/config.json')` au démarrage* : introduit une course entre la
  lecture de la configuration et l'initialisation du client, complique le
  mode hors-ligne (une requête échouée devient une erreur réseau au lieu
  d'un simple mode dégradé) et impose une gestion CORS pour un fichier qui
  peut être un script classique.
- *Injection de la configuration dans le HTML par un moteur de template au
  build* : réintroduit une étape de build.
- *Clé Supabase codée en dur dans un module ES* : la configuration ne peut
  plus être changée sans toucher au code, et le contrôle automatisé
  d'absence de secret ne peut plus s'appuyer sur un fichier dédié.

**Conséquence.** La configuration cloud devient réellement déployable sans
build. La clé `anon` reste exposée au navigateur — c'est voulu, la RLS
protège les données (DUC-V2-359) — et aucun secret ne transite par ce
fichier.

**DUC-V2-043.** La configuration cloud DOIT être fournie au
navigateur par le fichier statique `config.js` chargé avant le point d'entrée
de l'application, et non par substitution de variables d'environnement au
moment du build.

**DUC-V2-044.** Le fichier `config.js` DOIT définir l'objet global
`window.__DUC_CONFIG__` avec au minimum les clés `version`, `env`,
`supabaseUrl` et `supabaseAnonKey`, et `index.html` DOUT le charger par un
script classique placé avant le script d'entrée de l'application.

**DUC-V2-045.** `src/cloud/client-supabase.js` DOIT initialiser le client
Supabase seulement si `supabaseUrl` et `supabaseAnonKey` sont tous deux
présents et non vides ; dans le cas contraire, l'application DOUT démarrer en
mode local seul et afficher le bandeau prévu par DUC-V2-358.

**DUC-V2-046.** `config.js` DOIT pouvoir être fourni soit par le fichier
versionné du dépôt, soit par la plateforme via la réécriture de `/config.js`
décrite en `vercel.json` ; la version servie par la plateforme DOIT primer
sur la version versionnée.

**DUC-V2-047.** `config.js` DOIT être exempté du cache du service worker,
afin qu'une modification de la configuration soit prise en compte sans
redéploiement.

**DUC-V2-048.** Le fichier `config.js` et l'ensemble du dépôt (client
inclus) ne DOIVENT contenir aucune clé secrète Supabase : la CI DOIT
échouer si une valeur de type `service_role` ou `sb_secret_` y est
détectée.

---

<a id="ch-00-vision-04-glossaire-md"></a>

# 04 — Glossaire et conventions de nommage

> *Chapitre `00-VISION/04-glossaire.md` — fichier source : `00-VISION/04-glossaire.md`.*

## 1. Vocabulaire métier

| Terme | Définition | À ne pas confondre avec |
|---|---|---|
| **Concours** | Un examen complet, identifié par un code (`ingenieur_application_energie`). Compose plusieurs épreuves. | Une épreuve |
| **Épreuve** | Une composition simulée : un plan de tirage, une durée, un nombre de questions. (`concours_blanc_global`, `revision_libre`, `concours_specialite_energie`) | Un mode d'interface |
| **Domaine** | Une matière disciplinaire de premier niveau (`mathematiques`, `electrotechnique`, `culture_generale`…). Rattachement obligatoire de toute question. | Un thème |
| **Thème** | Sous-domaine d'une discipline (`algebre`, `transformateurs`, `aes`…). | Un domaine |
| **Question** | Un QCM : énoncé, 4 propositions, réponse(s) correcte(s), explication. | Une session |
| **Session** | Une séance de travail du candidat : une liste de questions, des réponses, un score, une durée. | Une épreuve |
| **Mode** | Le vocabulaire d'interface (`standard`, `unidisciplinaire`, `entrainement`, `specialite`). En V2, un mode est **une façade** d'un plan d'épreuve. | Un plan d'épreuve |
| **Catalogue** | L'ensemble des questions livrées dans l'application. | La base cloud (qui ne contient pas les questions) |
| **Domaine en préparation** | Domaine déclaré dans une spécialité mais dont la banque compte moins de `seuil_par_cible` questions. | Un domaine absent |
| **Signalement** | Le retour d'un candidat sur une question jugée erronée. | Un bug |
| **Suivi de signalement** | L'historique des décisions administratives sur un signalement (statuts, notes). | Le signalement |
| **Couverture** | Le rapport entre questions déjà vues et total du catalogue. | Le score |
| **Série active** | Le nombre de jours consécutifs (finissant aujourd'hui ou hier) avec au moins une séance. | La couverture |
| **Leitner** | Le tri par répétition espacée : priorité aux questions jamais vues, puis au plus fort taux d'échec. | Le hasard |

## 2. Conventions d'identifiants

### 2.1 Identifiant de question

```
{PREFIXE}-{DOMAINE}-{NNNN}
```

| Partie | Règle | Exemples |
|---|---|---|
| `PREFIXE` | 3 à 6 majuscules, identifiant de la famille d'origine de la question | `FR`, `GEN`, `BUR`, `BIO`, `MAT`, `PHY`, `CHI`, `SVT`, `IAE` |
| `DOMAINE` | Slug du domaine V2, en majuscules et sans tiret | `ELEC`, `PV`, `MACH` |
| `NNNN` | 4 chiffres, séquentiel par couple (préfixe, domaine), à partir de 0001 | `0037` |

Exemples valides : `FR-ELEC-0037`, `IAE-ELEC-0001`, `GEN-MIXT-0512`.

**Règles :**
- L'identifiant est **immuable** : il n'est jamais réattribué, même si la
  question change de domaine.
- Un identifiant supprimé est **réservé** (jamais réutilisé).
- La casse est stricte.

**DUC-V2-027.** Tout identifiant de question DOUT respecter le
format `{PREFIXE}-{DOMAINE}-{NNNN}` et être unique dans le catalogue.

**DUC-V2-028.** Un identifiant retiré du catalogue DOUT être
marqué comme réservé dans `data/catalogue/reserved-ids.json`.

### 2.2 Identifiant de session locale

```
sess_{timestamp_ms}
```

Généré à la fin d'une session, jamais réutilisé. C'est la clé d'idempotence
de la synchronisation cloud.

### 2.3 Identifiant de lot de contenu

```
{CODE-DOMAINE}-{VERSION}
```

où `CODE-DOMAINE` est le préfixe de domaine (`ELEC`, `PV`…) et `VERSION` un
compteur à trois chiffres. Exemple : `ELEC-001.json`.

## 3. Conventions de nommage des fichiers

| Type | Règle | Exemple |
|---|---|---|
| Modules front | `kebab-case.js`, un module par domaine | `moteur-tirage.js` |
| Styles | `kebab-case.css`, un fichier par tranche | `tokens.css`, `composants.css` |
| Données de catalogue | `{domaine}.json` | `electrotechnique.json` |
| Plans d'épreuve | `{code-epreuve}.json` | `concours-blanc-global.json` |
| Schémas | `schema-{entite}.json` | `schema-question.json` |
| Tests | `test-{sujet}.test.js` | `test-tirage.test.js` |
| Scripts Python | `snake_case.py` | `valider_lot.py` |

## 4. Conventions de code

- **JavaScript** : modules ES, `const`/`let` uniquement, pas de `var`.
  Indentation 2 espaces, point-virgule obligatoire, guillemets simples.
- **Nommage** : français pour le domaine métier (le code est lu par une
  équipe francophone), anglais pour les primitives techniques standards
  (`fetch`, `JSON`, `Array`).
- **Pas de dépendance implicite** : une fonction qui utilise un élément du
  DOM le reçoit en paramètre.
- **Pas d'effet de bord au chargement d'un module** : l'initialisation est
  explicitement appelée.

## 5. Conventions de base de données

| Objet | Convention |
|---|---|
| Tables | `snake_case` au pluriel : `profiles`, `exam_sessions`, `question_reports`, `report_reviews` |
| Colonnes | `snake_case` |
| Clés primaires | `uuid` avec `gen_random_uuid()` |
| Horodatages | `timestamptz`, jamais `timestamp` |
| Énumérations | Contraintes `check` explicites, jamais type `enum` (migration difficile) |
| Index | Nommé `table_colonne_idx` |
| Politiques RLS | Nommées en anglais technique, remplacées par `drop policy if exists` avant création |

## 6. Unités et formats

| Donnée | Format |
|---|---|
| Dates de séance | ISO 8601 UTC avec millisecondes (`2026-10-13T08:15:22.441Z`) |
| Dates de création de question | `AAAA-MM-JJ` |
| Durées | Secondes entières en base, `mm:ss` à l'affichage |
| Scores | Entiers, ratio `score_total / total_questions` |
| Pourcentages | Entiers arrondis à l'affichage, ratio exact conservé en base |
| Tailles de fichier | Octets |
| Nombres affichés | `toLocaleString('fr-FR')` |

## 7. Pièges de langue française à connaître

- L'espace insécable avant `:` `;` `?` `!` `%` est obligatoire dans les
  chaînes françaises (U+202F ou U+00A0). Le code V1 l'utilise largement.
- Les guillemets français sont `« … »`.
- L'apostrophe typographique `’` est utilisée dans tout le texte d'interface.
- Les énoncés de questions sont en français courant, sans jargon inutile,
  avec les unités dans les formules (`230 V`, `5 kW`, `20 °C`).

---

<a id="ch-00-vision-05-conventions-normatives-md"></a>

# 05 — Conventions normatives

> *Chapitre `00-VISION/05-conventions-normatives.md` — fichier source : `00-VISION/05-conventions-normatives.md`.*

Ce document fixe les règles d'écriture du cahier des charges lui-même. Il
est normatif au même titre que les autres couches : une exigence mal écrite
n'est pas opposable, parce qu'elle n'est pas vérifiable.

## 1. Forme d'une exigence

```
**DUC-V2-###.** L'énoncé normatif, en une ou plusieurs phrases, avec le
verbe DOUT / NE DOUT PAS / DOIVENT / PEUT.
```

> L'exemple ci-dessus est **illustratif** : `###` n'est pas un identifiant
> et ne désigne aucune exigence. Seul un numéro effectivement attribué
> constitue une exigence opposable.

| Élément | Règle |
|---|---|
| Préfixe | `**DUC-V2-###.**` en gras, en début de paragraphe |
| Verbe | `DOUT`, `NE DOUT PAS`, `DOIVENT`, `PEUT` — jamais « devrait » |
| Portée | Toujours explicite : quel composant, quel écran, quel comportement |
| Condition | Si elle s'applique, exprimée dans la même phrase |

**DUC-V2-029.** Toute exigence DOUT être énoncée sous la
forme `**DUC-V2-###.**` suivie d'un énoncé normatif comportant un verbe
d'obligation ou de permission explicite.

**DUC-V2-030.** Un énoncé d'exigence ne DOIT PAS employer de
verbe non normatif (« devrait », « serait souhaitable », « on peut
éventuellement »).

## 2. Règles de rédaction

1. **Une exigence = un comportement vérifiable.** Pas de « le système doit
   être performant » ; « le premier rendu interactif doit intervenir en
   moins de 2 s sur une connexion 4G simulée ».
2. **Pas de condition implicite.** Si l'exigence ne s'applique que dans
   certaines conditions, la condition est écrite.
3. **Pas de renvoi au code.** Une exigence décrit un comportement, pas une
   implémentation. « La durée doit être recalculée depuis un horodatage
   absolu », pas « il faut utiliser `Date.now()` ».
4. **Pas d'exigence non testable.** Si aucun test ne peut la faire échouer,
   ce n'est pas une exigence.
5. **Le vocabulaire est celui du glossaire** ([`00-VISION/04-glossaire.md`](#ch-00-vision-04-glossaire-md)).
6. **Le français est la langue de l'interface et de la spécification.**

**DUC-V2-031.** Une exigence DOUT porter
sur un comportement unique et vérifiable.

**DUC-V2-032.** Une exigence dont l'application est
conditionnelle DOUT énoncer sa condition.

**DUC-V2-033.** Une exigence ne DOIT pas prescrire une
implémentation interne ; elle décrit un comportement observable.

**DUC-V2-034.** L'interface et la spécification DOIVENT être
rédigées en français.

## 3. Attribution des identifiants

Les identifiants sont attribués par **bandes réservées**. Chaque couche
normative dispose d'une plage de numéros ; les numéros libres d'une bande
sont des **réserves**, déclarées dans le registre, et ne sont jamais
réattribués.

| Couche | Bande |
|---|---|
| `00-VISION` | `001` → `060` |
| `10-ARBORESCENCE` | `061` → `090` |
| `20-MODELE-DONNEES` | `091` → `250` |
| `30-FONCTIONNEL` | `251` → `460` |
| `40-INTERFACE` | `461` → `540` |
| `50-CONTENU` | `541` → `620` |
| `60-TESTS` | `621` → `660` |
| `70-DEPLOIEMENT` | `661` → `720` |
| `90-TRACABILITE` | `721` → `760` |

**DUC-V2-035.** L'identifiant d'une exigence DOUT
appartenir à la bande réservée de sa couche, et le validateur ne DOIT
accepter aucune exigence hors bande.

**DUC-V2-036.** L'attribution d'un identifiant à une
nouvelle exigence ne DOUT modifier l'identifiant d'aucune exigence
existante.

**DUC-V2-037.** Les numéros libres de chaque
bande DOIVENT être déclarés comme réserves dans le registre, et ne DOIVENT
jamais être attribués à une autre exigence.

**DUC-V2-038.** L'attribution des identifiants DOIT
être réalisée par un outil, et non à la main.

## 4. Outillage

| Outil | Rôle |
|---|---|
| `SPEC/outils/valider_spec.py` | Valide la complétude et la cohérence du cahier des charges. Sort en code `0` si tout est conforme. |
| `SPEC/outils/construire_registre.py` | Régénère le registre canonique et la table de traçabilité à partir des documents. |
| `SPEC/outils/attribuer_identifiants.py` | Attribue les identifiants définitifs aux exigences, par bandes réservées. |
| `SPEC/outils/construire_cahier.py` | Consolide les documents du cahier en un fichier Markdown unique et téléchargeable, `CAHIER-DES-CHARGES-V2.md`. |

**DUC-V2-039.** Les outils de la spécification DOIVENT
être reproductibles : deux exécutions successives sur un dépôt inchangé
doivent produire des artefacts identiques.

**DUC-V2-040.** Le validateur DOUT sortir avec le code `0`
uniquement si l'ensemble des contrôles passe.

**DUC-V2-041.** Le validateur DOIT vérifier
au minimum : le format et la bande des identifiants, l'unicité des
définitions, la résolution de toutes les références, l'absence d'alias
orphelin, la couverture de traçabilité, la présence des artefacts
obligatoires et la couverture de l'arborescence.

## 5. Cycle de vie

| Étape | Condition de sortie |
|---|---|
| Rédaction | Toutes les couches sont écrites |
| Attribution | `attribuer_identifiants.py` attribue un identifiant à chaque exigence |
| Registre | `construire_registre.py` génère le registre et la table de traçabilité |
| Validation | `valider_spec.py` sort en code `0` |
| Consolidation | `construire_cahier.py` produit le fichier Markdown unique et téléchargeable |
| Recette | Les scénarios de [`90-TRACABILITE/03-checklist-recette.md`](#ch-90-tracabilite-03-checklist-recette-md) sont validés |
| **Création du dépôt V2** | **Les six conditions ci-dessus sont réunies** |

**DUC-V2-042.** Le dépôt V2 ne DOUT pas être créé avant que
la validation de la spécification et la recette soient concluantes.

## 6. Ce que la spécification ne dit pas

- Elle ne dit pas **quel contenu** pédagogique est juste : le contenu est un
  jeu de données, sa production est spécifiée, pas son texte.
- Elle ne dit pas **comment** le code est écrit en détail : elle décrit des
  comportements et des structures de données.
- Elle ne décrit pas l'interface pixel par pixel : elle décrit le design
  system, les composants et les règles de composition.

---

<a id="ch-10-arborescence-01-arborescence-cible-md"></a>

# 01 — Arborescence cible du dépôt V2

> *Chapitre `10-ARBORESCENCE/01-arborescence-cible.md` — fichier source : `10-ARBORESCENCE/01-arborescence-cible.md`.*

Le dépôt V2 est un dépôt **statique** (front) accompagné d'un dossier
d'outillage hors production. Chaque ligne décrit le rôle exact du fichier.

```
DUC-Concours-V2/
│
├── README.md                          # Point d'entrée : quoi, comment lancer, où est la spec
├── LICENSE                            # Licence du code
├── .gitignore                         # Exclusions (voir §5)
├── package.json                       # Dépendances de développement uniquement
├── package-lock.json                  # Verrouillage des versions
├── vercel.json                        # En-têtes de sécurité HTTP (production)
├── manifest.json                      # Manifeste PWA
├── icon.svg                           # Icône unique 512×512, maskable
├── robots.txt                         # Autorisation d'indexation
│
├── index.html                         # Document unique : les 4 écrans + modales
├── config.js                          # Configuration runtime cloud (window.__DUC_CONFIG__), jamais caché
│
├── api/
│   └── config.js                      # Fonction Vercel : sert config.js depuis l'environnement
│
├── assets/
│   ├── vendor/
│   │   ├── chart.umd.min.js           # Chart.js servi localement (pas de CDN)
│   │   ├── dexie.mjs                  # Dexie servi localement (pas de CDN)
│   │   └── supabase.umd.js            # Supabase servi localement (pas de CDN)
│   └── styles/
│       ├── tokens.css                 # Variables CSS : couleurs, typographie, espacements, ombres
│       ├── base.css                   # Reset, body, liens, focus, utilitaires (.cache, .sr-only)
│       ├── layout.css                 # En-tête, conteneur, écrans, barre latérale, pied de page
│       ├── composants.css             # Boutons, cartes, champs, badges, tableaux, modales
│       ├── ecran-accueil.css          # Héros, statistiques, progression, modes, parcours, aide
│       ├── ecran-session.css          # Question, propositions, chronomètre, explication
│       ├── ecran-bilan.css            # Score, mention, correction détaillée
│       ├── ecran-admin.css            # KPIs, graphique, tables de comptes et signalements
│       └── responsive.css             # 4 points de rupture + prefers-reduced-motion
│
├── src/
│   ├── main.js                        # Point d'entrée ES : amorçage, ordre d'initialisation
│   ├── config/
│   │   ├── constantes.js               # Version de build, flags de feature, configuration runtime
│   │   └── plans-epreuves.js          # Chargement et indexation des plans d'épreuve (JSON)
│   ├── core/
│   │   ├── base64.js                  # encode/decode UTF-8 sûr (correction de l'encode V1)
│   │   ├── aleatoire.js               # Tirage aléatoire reproductible et mélange de Fisher-Yates
│   │   ├── erreurs.js                 # Classes d'erreur métier et traduction en messages
│   │   └── evenements.js              # Bus d'événements minimal (pub/sub)
│   ├── donnees/
│   │   ├── catalogue.js               # Chargement du catalogue par domaine, manifeste, cache
│   │   ├── questions.js               # Accès, filtrage, recherche, index par matière/domaine
│   │   ├── schemas.js                 # Validateurs légers alignés sur les JSON Schema
│   │   └── migrations.js              # Table de correspondance V1 → V2, règles de dérivation
│   ├── base-locale/
│   │   ├── db.js                      # Définition Dexie : 6 tables, index, migrations de schéma
│   │   ├── sessions.js                # CRUD sessions, calcul du score et de la durée
│   │   ├── statistiques.js            # Stats par question, Leitner, couverture, série active
│   │   ├── progression.js             # Reprise de session, progression, quota
│   │   └── signalements.js            # CRUD signalements + état de synchronisation
│   ├── cloud/
│   │   ├── client-supabase.js         # Création du client, options auth, garde-fou d'absence
│   │   ├── synchronisation.js         # File d'attente, envoi idempotent, reprise sur erreur
│   │   ├── authentification.js        # Inscription, connexion, confirmation, réinitialisation
│   │   └── autorisation.js             # Lecture du profil, rôle, est_autorise, refus d'accès
│   ├── metier/
│   │   ├── plan-epreuve.js            # Lecture, validation et normalisation d'un plan
│   │   ├── moteur-tirage.js           # Composition d'une épreuve à partir d'un plan
│   │   ├── moteur-quiz.js             # Boucle de session : navigation, validation, score
│   │   ├── correction.js              # Génération de la feuille de correction
│   │   ├── recommandations.js         # Priorités de révision, évolution des scores
│   │   └── parcours-specialite.js     # État d'avancement d'une spécialité
│   ├── interface/
│   │   ├── ecrans.js                  # Affichage/masquage des 4 écrans, attribut data-ecran
│   │   ├── navigation.js              # Barre latérale, défilement, état actif
│   │   ├── entete.js                  # Logo, badge réseau, menu compte, synchronisation manuelle
│   │   ├── accueil.js                 # Héros, statistiques, progression, historique, conseils
│   │   ├── modes.js                   # Les 3 cartes de mode + parcours de spécialité
│   │   ├── session.js                 # Rendu question, propositions, chronomètre, explication
│   │   ├── bilan.js                   # Rendu du score et de la correction
│   │   ├── admin.js                   # Rendu des KPIs, graphique et tables d'administration
│   │   ├── signalement.js             # Modale de signalement d'une question
│   │   ├── modales.js                 # Modale d'authentification et de réinitialisation
│   │   └── composants.js              # Fabrique de composants DOM réutilisables
│   ├── pwa/
│   │   ├── service-worker.js          # Enregistrement, mise à jour, stratégie de cache
│   │   └── manifest.js                # Lecture et application du manifeste
│   └── utilitaires/
│       ├── formatage.js               # Dates, durées, nombres, pourcentages (fr-FR)
│       └── dom.js                     # Aides DOM (création d'éléments, vidage)
│
├── data/
│   ├── catalogue/
│   │   ├── catalogue.manifest.json    # Version, compte, empreintes par domaine, date de build
│   │   ├── mathematiques.json         # Questions du domaine (tableau d'objets Question)
│   │   ├── physique.json
│   │   ├── chimie.json
│   │   ├── biologie.json
│   │   ├── svt.json
│   │   ├── culture-generale.json
│   │   ├── burkina-faso.json
│   │   ├── questions-mixtes.json      # Ancien « general » : 415 questions publiées
│   │   ├── technologie-generale.json
│   │   ├── electrotechnique.json
│   │   ├── electronique.json
│   │   ├── energies-renouvelables.json
│   │   ├── energie-photovoltaique.json
│   │   ├── machines-industrielles.json
│   │   ├── transformateurs.json
│   │   ├── reserved-ids.json          # Identifiants retirés, à ne jamais réattribuer
│   │   └── lots/                      # Lots intégrés, avec trace de relecture
│   ├── epreuves/
│   │   ├── concours-blanc-global.json # Plan : 60 questions / 60 min, toutes disciplines
│   │   ├── entrainement-matiere.json  # Plan paramétré par la matière choisie
│   │   ├── revision-libre.json        # Plan paramétré : longueur, Leitner, sans chrono
│   │   └── concours-specialite-energie.json
│   ├── specialites/
│   │   └── ingenieur-application-energie.json
│   ├── migrations/
│   │   ├── table-correspondance-v1-v2.json  # identifiant V1 → V2, domaine, thème, justification
│   │   └── rapport-audit-v1.json            # Anomalies relevées sur le catalogue V1
│   └── schemas/
│       ├── schema-question.json      # JSON Schema de l'entité Question
│       ├── schema-epreuve.json       # JSON Schema d'un plan d'épreuve
│       ├── schema-session.json       # JSON Schema d'une session
│       ├── schema-theme.json         # JSON Schema d'un thème
│       └── schema-lot-contenu.json   # JSON Schema d'un lot de questions entrant
│
├── sql/
│   └── supabase-schema.sql            # DDL complet : tables, index, RLS, fonctions, triggers
│
├── outils/                            # Hors production, jamais servi
│   ├── README.md                      # Usage de la chaîne de contenu
│   ├── requirements.txt               # ftfy, jsonschema
│   ├── duc_cli.py                    # Point d'entrée unique
│   ├── commandes/
│   │   ├── controler_lot.py           # Contrôle d'un lot entrant
│   │   ├── importer_lot.py            # Contrôle + intégration d'un lot
│   │   ├── compiler_catalogue.py      # Assemblage des domaines + manifeste
│   │   ├── migrer_v1_v2.py            # Migration du catalogue V1 vers V2
│   │   └── auditer_catalogue.py       # Contrôles de qualité (doublons, équilibre, encodage)
│   ├── controleurs/
│   │   ├── validateur_schema.py       # Validation JSON Schema
│   │   ├── validateur_lot.py          # Règles métier d'un lot entrant
│   │   └── detecteur_doublons.py      # Similarité normalisée, seuil 85 %
│   ├── lots/
│   │   └── source/                    # Lots bruts, avant intégration
│   ├── rapports/                      # Rapports générés par la chaîne de contenu
│   └── tests/
│       └── test_pipeline.py           # Tests du pipeline (pytest)
│
├── tests/                             # Hors production, jamais servi
│   ├── helpers/
│   │   ├── catalogue-fixture.js       # Catalogue réduit déterministe
│   │   ├── dom-fixture.js             # jsdom : document minimal
│   │   ├── aleatoire.js               # Générateur déterministe
│   │   └── assertions.js              # Assertions enrichies et rapport lisible
│   ├── test-schemas.test.js           # Validité des JSON Schema et du catalogue
│   ├── test-catalogue.test.js         # Cohérence du manifeste et du catalogue
│   ├── test-moteur-tirage.test.js     # Composition des épreuves, quotas, reproductibilité
│   ├── test-moteur-quiz.test.js       # Boucle de session, score, chronomètre
│   ├── test-statistiques.test.js      # Leitner, couverture, série active, recommandations
│   ├── test-base-locale.test.js        # Schéma Dexie, persistance, reprise
│   ├── test-synchronisation.test.js   # File d'attente, idempotence, reprise sur erreur
│   ├── test-interface.test.js         # Rendu DOM des 4 écrans (jsdom)
│   ├── test-signalements.test.js      # Signalement, unicité, suivi des décisions
│   ├── test-admin.test.js             # Espace de gestion : KPI, tables, exports
│   ├── test-parcours-specialite.test.js  # Verrouillage, compteurs, activation
│   ├── test-migration.test.js         # Fidélité et idempotence de la migration
│   ├── test-base64.test.js            # Encodage, décodage, tolérance
│   ├── test-strategie.test.js         # Conformité de la suite de tests à la stratégie
│   ├── test-pwa.test.js               # Service worker, cache, manifeste PWA
│   ├── test-configuration.test.js     # Configuration runtime : présente, absente, mal formée
│   └── test-securite.test.js          # Échappement, secrets, CSV, en-têtes
│
├── docs/
│   ├── architecture.md                # Vue d'ensemble, dépendances, flux de données
│   ├── parcours-energie.md           # Les 7 domaines, leur état, le plan de concours
│   ├── prompt-generation-questions.md # Prompt de génération externalisé (versionné)
│   ├── production-contenu.md          # Chaîne : générer → contrôler → intégrer → publier
│   ├── guide-contributeur.md          # Conventions, workflow de branche, revue
│   └── decisions/                     # ADR : une décision par fichier
│       ├── ADR-001-stack-natif.md
│       ├── ADR-002-modules-es.md
│       ├── ADR-003-epreuve-en-donnee.md
│       ├── ADR-004-base-locale-d'abord.md
│       └── ADR-005-catalogue-decoupe.md
│
├── scripts/
│   ├── verifier-spec.js               # Vérifie que le dépôt respecte la spécification
│   └── verifier-arborescence.js       # Vérifie l'arborescence normative (§2)
│
├── SPEC/                              # Cahier des charges normatif — hors production
│   ├── SPEC-INDEX.md                  # Index, conventions, points d'entrée
│   ├── 00-VISION/                     # Vision, périmètre, ADR, glossaire
│   ├── 10-ARBORESCENCE/               # Arborescence cible
│   ├── 20-MODELE-DONNEES/             # Entités, schémas, SQL, base locale, cloud
│   ├── 30-FONCTIONNEL/               # Comportements applicatifs
│   ├── 40-INTERFACE/                  # Design system, composants, a11y
│   ├── 50-CONTENU/                   # Production et validation du contenu
│   ├── 60-TESTS/                     # Stratégie et plan de tests
│   ├── 70-DEPLOIEMENT/               # CI, déploiement, PWA, sécurité
│   ├── 90-TRACABILITE/               # Registre canonique + table de traçabilité
│   │   ├── registre-exigences.json   # Registre machine-readable
│   │   ├── 01-registre-exigences.md  # Registre lisible
│   │   ├── 02-table-tracabilite.md   # Exigence → critère de test
│   │   └── 03-checklist-recette.md   # Recette manuelle en 12 scénarios
│   └── outils/
│       ├── spec_commun.py            # Constantes partagées (couches, bandes)
│       ├── valider_spec.py           # Validateur de complétude du cahier des charges
│       ├── construire_registre.py    # Générateur du registre et de la traçabilité
│       └── attribuer_identifiants.py # Attribution atomique des identifiants
│
└── .github/
    └── workflows/
        ├── ci.yml                     # Tests, validation de spec, audit de sécurité
        └── deploy.yml                 # Déploiement Vercel piloté par GitHub
```

## 2. Règles de construction de cette arborescence

**DUC-V2-061.** L'arborescence ci-dessus est
normative : un fichier qui n'y figure pas ne doit pas exister, un fichier qui
y figure doit exister.

**DUC-V2-062.** `data/catalogue/` est un **artefact de
build versionné**. Il n'est jamais régénéré par une commande destructive : la
commande de compilation fusionne, elle ne remplace pas.

**DUC-V2-064.** Un dossier déclaré dans l'arborescence est
**transparent** : seul son emplacement est normatif, le détail de son contenu
ne l'est pas. Un fichier placé dans un dossier déclaré ne viole donc pas
DUC-V2-061 ; un fichier placé dans un dossier qui n'est pas déclaré le viole.
Cette règle s'applique notamment à `data/catalogue/lots/`,
`outils/lots/source/` et `outils/rapports/`, dont le contenu évolue avec la
production de contenu.

**DUC-V2-065.** Les bibliothèques tierces utilisées par l'application
(Dexie, Supabase, Chart.js) DOIVENT être servies **localement** depuis
`assets/vendor/`, sans aucune dépendance à un CDN externe.

**DUC-V2-063.** `outils/`, `tests/`, `scripts/`, `docs/`,
`sql/` et `SPEC/` ne sont jamais servis en production. La configuration de
déploiement doit les exclure.

## 3. Emplacements des choses qui existent en V1

| V1 | V2 | Transformation |
|---|---|---|
| `index.html` (570 l.) | `index.html` | Même structure, scripts modulaires, 4 écrans conservés |
| `style.css` (1 378 l.) | `assets/styles/*.css` (9 fichiers) | Découpage par tranche, tokens extraits |
| `app.js` (1 900 l.) | `src/**` (34 modules) | Découpage par domaine |
| `adminDashboard.js` (968 l.) | `src/interface/admin.js` + `src/cloud/**` | Fusionné au découpage |
| `constants.js` | `src/config/constantes.js` + `data/epreuves/*.json` | Les plans d'épreuve deviennent des données |
| `db.js` | `src/base-locale/db.js` | + version de schéma Dexie |
| `supabaseClient.js` | `src/cloud/client-supabase.js` | + garde-fou d'absence |
| `sw.js` | `src/pwa/service-worker.js` | + stratégie de recharge par domaine |
| `questions_prod.json` (814 Ko) | `data/catalogue/*.json` (15 fichiers) | Découpage + migration de taxonomie |
| `questions_prod_backup.json` | — | Sorti du dépôt, tracé dans le rapport de migration |
| `*.py` (9 scripts) | `outils/**` | Unifié, testé, chemins relatifs |
| `supabase_schema.sql` | `sql/supabase-schema.sql` | Énumérations étendues, `question_id` élargi |
| `tests/` (2 bancs) | `tests/` (12 fichiers) | Réécrits sur modules importables |
| `docs/` (2 fichiers) | `docs/` (6 fichiers) | Complétés |

## 4. Conventions de nommage des dossiers

| Dossier | Contenu |
|---|---|
| `src/` | Code applicatif. Un dossier = un domaine fonctionnel. |
| `data/` | Données versionnées : catalogue, épreuves, schémas, migrations. |
| `assets/` | Ressources statiques non textuelles et styles. |
| `sql/` | Scripts de base de données exécutables manuellement. |
| `outils/` | Chaîne de production de contenu. Hors production. |
| `tests/` | Tests automatisés. Hors production. |
| `docs/` | Documentation, décisions d'architecture. |
| `scripts/` | Utilitaires de vérification. Hors production. |

## 5. Fichiers exclus du suivi Git

```
node_modules/
__pycache__/
*.pyc
.venv/
.env
.env.*
.vercel
.DS_Store
outils/rapports/*.tmp
dist/
build/
```

> **Note sur le dossier `donnees_validees/` de la V1.** Il est gitignoré et
> inexistant. La V1 échoue donc à garantir que le catalogue est reconstructible
> depuis le dépôt. La V2 corrige ce point : `data/catalogue/` est versionné et
> la commande de compilation fusionne au lieu de remplacer.

## 6. Fichiers supprimés et leur raison

| Fichier V1 | Raison de la suppression en V2 |
|---|---|
| `questions_prod_backup.json` | Archive de 2 550 questions, jamais utilisée en production, état divergent du catalogue actif. Tracé dans `data/migrations/rapport-audit-v1.json`. |
| `corriger_encodage.py` | Correction ponctuelle de mojibake. La logique est absorbée par `outils/controleurs/validateur_lot.py` (normalisation d'encodage à l'entrée). |
| `corriger_fichier_source.py` | Idem, + chemin Windows codé en dur. |
| `convertir_questions.py` | Migration ponctuelle depuis un fichier local. Remplacé par `outils/commandes/migrer_v1_v2.py`, qui est rejouable. |
| `pipeline.py`, `ajouter_questions.py`, `validateur.py`, `detecteur_doublons.py`, `generer_production.py` | Absorbés dans `outils/duc_cli.py` + `outils/controleurs/*`. |
| `skills-lock.json` | Verrouillage de compétences d'outils de développement. Sans objet pour l'application. |
| `.claude/`, `.agents/`, `.vscode/` | Configuration d'éditeurs, déjà ignorée. |

---

<a id="ch-20-modele-donnees-01-entites-et-liens-md"></a>

# 01 — Entités et liens

> *Chapitre `20-MODELE-DONNEES/01-entites-et-liens.md` — fichier source : `20-MODELE-DONNEES/01-entites-et-liens.md`.*

## 1. Vue d'ensemble

```
                        ┌────────────────────┐
                        │      Question      │  (immuable en identité,
                        │  id, domaine,      │   versionnée en contenu)
                        │  theme, type, …    │
                        └─────────┬──────────┘
                                  │ appartient à
                                  ▼
                        ┌────────────────────┐
                        │   Domaine / Thème  │  référentiel statique
                        └─────────┬──────────┘
                                  │ utilisé par
                                  ▼
     ┌──────────────────────────────────────────────────┐
     │                   Plan d'épreuve                │  (donnée déclarative)
     │  durée, longueur, quotas par domaine/thème,     │
     │  comportement (correction, Leitner, mélange)     │
     └─────────┬────────────────────────────────────────┘
               │ instancié en
               ▼
     ┌──────────────────────────────────────────────────┐
     │                    Session                       │  (donnée utilisateur)
     │  local_session_id, epreuve_id, questions[],      │
     │  reponses[], score, durée, date                  │
     └───────┬───────────────────────────┬──────────────┘
             │ génère                    │ alimente
             ▼                           ▼
     ┌────────────────────┐   ┌────────────────────────────┐
     │ Statistiques       │   │  File de synchronisation   │
     │ par question       │   │  (session, signalement)    │
     │ (vues, échecs, …)  │   └────────────┬───────────────┘
     └────────────────────┘                │ push idempotent
                                            ▼
                                   ┌────────────────────┐
                                   │  Supabase (cloud)  │
                                   │  profiles          │
                                   │  exam_sessions     │
                                   │  question_reports  │
                                   │  report_reviews    │
                                   └────────────────────┘
```

## 2. Question

Entité **immuable en identité**, mutable en contenu via `version`.

| Champ | Type | Nullable | Rôle |
|---|---|---|---|
| `id` | string | non | Identifiant unique et immuable |
| `domaine` | enum (15 valeurs) | non | Rattachement de premier niveau, obligatoire |
| `theme` | string | non | Sous-domaine, unique dans son domaine |
| `type` | `single` \| `multiple` | non | Nombre de bonnes réponses attendues |
| `question` | string | non | Énoncé |
| `options` | string[4] | non | Quatre propositions, distinctes |
| `reponses_correctes` | int[] | non | Index 0-based |
| `explication` | string | non | Justification affichée |
| `difficulte` | enum | oui (mais obligatoire si `statut=publie`) | Calibrage |
| `references` | object[] | oui | Sources vérifiables |
| `version` | int ≥ 1 | non | Révision de contenu |
| `date_creation` | date | non | `AAAA-MM-JJ` |
| `date_derniere_modification` | date | non | `AAAA-MM-JJ` |
| `statut` | enum | non | `publie`, `en_relecture`, `retire`, `suspendu` |
| `origine` | object | oui | Traçabilité V1 / lot |

**Règle d'or :** `id` ne change jamais. Un identifiant retiré passe dans
`data/catalogue/reserved-ids.json`.

**DUC-V2-091.** Toute question DOIT porter un `domaine`
explicite et un `theme` non vide.

**DUC-V2-092.** Le couple `domaine` / `theme` DOIT
être unique dans le catalogue.

**DUC-V2-093.** Une question `statut != 'publie'` DOUT
être exclue de tout tirage.

**DUC-V2-094.** Une question DOIT avoir `statut = 'publie'`
pour être comptée dans les compteurs de disponibilité d'une spécialité.

**DUC-V2-095.** Une modification du contenu d'une
question DOUT incrémenter `version` et mettre à jour
`date_derniere_modification`.

## 3. Domaine

Référentiel statique de 15 entrées. Ce sont les seules valeurs possibles de
`Question.domaine`.

| Slug | Libellé affiché | Source V1 | Migrées | Publiées |
|---|---|---|---|---|
| `mathematiques` | Mathématiques | `matiere=mathematiques` | 100 | 90 |
| `physique` | Physique | `matiere=physique` | 98 | 88 |
| `chimie` | Chimie | `matiere=chimie` | 97 | 87 |
| `biologie` | Biologie | `matiere=biologie` | 101 | 94 |
| `svt` | SVT | `matiere=svt` | 34 | 31 |
| `culture_generale` | Culture générale | `matiere=culture_generale` | 124 | 112 |
| `burkina_faso` | Burkina Faso | `matiere=burkinafaso` | 326 | 317 |
| `questions_mixtes` | Questions mixtes | `matiere=general` | 460 | 415 |
| `technologie_generale` | Technologie générale | — (vide) | 0 | 0 |
| `electrotechnique` | Électrotechnique | `matiere=electrotechnique` | 20 | 20 |
| `electronique` | Électronique | — (vide) | 0 | 0 |
| `energies_renouvelables` | Énergies renouvelables | — (vide) | 0 | 0 |
| `energie_photovoltaique` | Énergie photovoltaïque | — (vide) | 0 | 0 |
| `machines_industrielles` | Moteurs et machines industrielles | — (vide) | 0 | 0 |
| `transformateurs` | Transformateurs | — (vide) | 0 | 0 |
| | | **Total** | **1 360** | **1 254** |

Les six derniers domaines sont **vides** : ce sont les banques de la
spécialité énergie à préparer. Leur existence dans le référentiel est
nécessaire pour que le parcours de spécialité puisse les afficher et les
déverrouiller au fur et à mesure.

**DUC-V2-096.** Le référentiel des domaines est une
liste fermée de 15 valeurs, identique dans le schéma JSON, dans le code et
dans la documentation.

**DUC-V2-097.** Un domaine sans question DOIT rester
visible dans le référentiel et DOUT être signalé comme « banque vide » plutôt
que masqué.

## 4. Thème

Second niveau, libre mais maîtrisé. Le catalogue V1 en compte 84 couples
(`categorie`, `matiere`) distincts, ramenés à 84 thèmes V2.

Règles :
- Un thème appartient à **un seul** domaine.
- Le libellé affiché est le libellé du thème, suffixé du domaine quand il
  est ambigu (ex. « Cryptographie (Culture générale) »).
- Les thèmes sont regroupés en **catégories** pour le parcours de spécialité :
  `categorie` dans le plan d'épreuve = un ensemble de thèmes listés
  explicitement.

**DUC-V2-098.** Un thème DOUT appartenir à exactement un
domaine.

**DUC-V2-099.** Chaque thème DOIT avoir un libellé
affichable, dérivé automatiquement ou déclaré.

## 5. Plan d'épreuve

Entité **de configuration**, versionnée dans `data/epreuves/`. Décrite en
détail dans `03-schema-epreuve.json`.

| Champ | Rôle |
|---|---|
| `id` | Identifiant kebab-case stable |
| `libelle`, `description` | Affichage |
| `duree_minutes` | `null` = pas de chronomètre |
| `longueur` | `fixe` / `variable` / `tout_le_catalogue` |
| `sections[]` | Quotas par domaine, thème ou catégorie |
| `culture_generale` | Quota et thèmes prioritaires de la partie culture générale |
| `comportement` | Correction immédiate, mélange, Leitner, seuil de réussite |
| `disponibilite` | Seuil par cible, message d'indisponibilité |
| `specialite` | Rattachement facultatif à une spécialité |

**DUC-V2-100.** Le total des quotas de `sections` DOUT être
exactement égal à la longueur de l'épreuve.

**DUC-V2-007** (alias). Une épreuve DOUT pouvoir être ajoutée sans
modifier le moteur de tirage.

**DUC-V2-008** (alias). Un plan ne respectant pas
`03-schema-epreuve.json` DOUT être rejeté au chargement, avec la liste des
violations.

## 6. Session

Donnée **utilisateur**, créée en local, synchronisée optionalment.

| Champ | Type | Rôle |
|---|---|---|
| `local_session_id` | `sess_{ms}` | Clé primaire logique, clé d'idempotence |
| `epreuve_id` | string | Plan d'épreuve |
| `mode` | enum | `standard`, `unidisciplinaire`, `entrainement`, `specialite` |
| `matiere` | string \| null | Matière ciblée (mode unidisciplinaire) |
| `specialite` | string \| null | Spécialité (mode spécialité) |
| `questions` | object[] | Liste tirée, avec l'ordre des propositions mélangé |
| `reponses` | object[] | `{ question_id, selection, correct, temps_reponse_ms }` |
| `index_courant` | int | Position de reprise |
| `score_total` | int | Nombre de bonnes réponses |
| `total_questions` | int | Longueur de l'épreuve |
| `duree_secondes` | int | **Mesurée**, jamais déduite |
| `date_passage` | ISO 8601 | Horodatage de fin |
| `etat` | enum | `en_cours`, `terminee`, `abandonnee` |
| `sync_state` | enum | `local`, `en_attente`, `synchronisee`, `echec` |

**DUC-V2-101.** Une session DOUT persister son état après
**chaque** réponse, pour permettre la reprise.

**DUC-V2-102.** `duree_secondes` DOUT être calculée par
différence d'horodatages, jamais par `total_questions × 60 − temps restant`.

**DUC-V2-103.** `duree_secondes` doit être nulle ou
positive, et ne doit pas dépasser `duree_minutes × 60` majoré d'une tolérance
de 30 s (arrondi de l'horloge du navigateur).

**DUC-V2-104.** La durée d'une épreuve sans chronomètre
(`duree_minutes = null`) DOUT être enregistrée telle quelle, sans plafond.

## 7. Statistique par question

| Champ | Type | Rôle |
|---|---|---|
| `id` | string | `id` de la question |
| `vues` | int | Nombre de fois servie |
| `succes` | int | Nombre de réponses correctes |
| `echecs` | int | Nombre de réponses incorrectes |
| `derniere_reponse` | date | Date de la dernière réponse |
| `boite_leitner` | int 1..5 | Boîte de Leitner courante |

**DUC-V2-105.** Le tri Leitner DOUT placer en tête les
questions jamais vues, puis celles ayant le plus fort taux d'échec.

## 8. Signalement

| Champ | Type | Rôle |
|---|---|---|
| `id` | int auto | Local |
| `question_id` | string | Question concernée |
| `commentaire` | string | Texte libre du candidat |
| `motif` | enum | `erreur_reponse`, `formulation`, `doublon`, `autre` |
| `date_signalement` | ISO 8601 | Date |
| `sync_state` | enum | État de synchronisation |

**DUC-V2-106.** Un candidat DOUT pouvoir signaler
une question depuis n'importe quel écran de session.

**DUC-V2-107.** Un même candidat DOUT pouvoir signaler une
même question **une seule fois** ; une seconde tentative ne crée pas de
doublon et informe le candidat.

**DUC-V2-108.** Le signalement DOUT être persisté
localement avant toute tentative de synchronisation.

## 9. Profil et compte

| Champ | Type | Rôle |
|---|---|---|
| `id` | uuid | Identité Supabase Auth |
| `email` | string | Courriel, unique |
| `nom_complet` | string | Affichage |
| `role` | `etudiant` \| `admin` | Rôle |
| `est_autorise` | bool | Autorisation d'accès à la plateforme |
| `date_inscription` | timestamptz | Traçabilité |

**DUC-V2-011** (alias). Un candidat dont `est_autorise`
est faux DOUT être refusé à la connexion, avec un message explicite distinct
de celui d'un identifiant faux.

**DUC-V2-012** (alias). Un utilisateur sans rôle `admin` DOUT être
refusé à l'espace de gestion, côté client et côté base.

## 10. Suivi de signalement

Entité d'administration : l'historique des décisions sur un signalement.

| Champ | Type | Rôle |
|---|---|---|
| `id` | uuid | Identifiant |
| `report_id` | uuid | Signalement traité |
| `admin_id` | uuid | Administrateur ayant décidé |
| `note` | string | Commentaire de décision |
| `ancien_statut` | enum | Statut avant décision |
| `nouveau_statut` | enum | Statut après décision |
| `created_at` | timestamptz | Horodatage |

**DUC-V2-109.** Tout changement de statut d'un signalement
DOUT produire une entrée de suivi.

**DUC-V2-110.** L'espace de gestion DOUT permettre de
consulter l'historique complet d'un signalement.

## 11. Identifiants et cardinalités

| Relation | Cardinalité | Contrainte |
|---|---|---|
| Question → Domaine | N:1 | `domaine` obligatoire |
| Question → Thème | N:1 | `theme` obligatoire, unique par domaine |
| Plan → Section | 1:N | quotas sommés = longueur |
| Session → Plan | N:1 | `epreuve_id` |
| Session → Question | N:N | liste figée au tirage |
| Session → Statistique | 1:N | 1 statistique par question servie |
| Signalement → Question | N:1 | `question_id` |
| Signalement → Utilisateur | N:1 | 1 signalement max par (utilisateur, question) |
| Suivi → Signalement | 1:N | historique |

---

<a id="ch-20-modele-donnees-05-base-locale-dexie-md"></a>

# 05 — Base locale (IndexedDB / Dexie)

> *Chapitre `20-MODELE-DONNEES/05-base-locale-dexie.md` — fichier source : `20-MODELE-DONNEES/05-base-locale-dexie.md`.*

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

---

<a id="ch-20-modele-donnees-06-session-et-statistiques-md"></a>

# 06 — Session et statistiques : règles de calcul

> *Chapitre `20-MODELE-DONNEES/06-session-et-statistiques.md` — fichier source : `20-MODELE-DONNEES/06-session-et-statistiques.md`.*

Ce document fixe les **formules** de calcul. Il est la référence pour
`src/base-locale/sessions.js` et `src/base-locale/statistiques.js`.

## 1. Score d'une session

```
score_total   = nombre de réponses jugées correctes
total_questions = nombre de questions tirées
ratio         = score_total / total_questions
```

**Règle de justesse.**

| `type` de la question | Condition de justesse |
|---|---|
| `single` | `selection.length === 1` **et** `selection[0] ∈ bonnes` |
| `multiple` | `selection` et `bonnes` ont le même nombre d'éléments, et tous les éléments de `selection` sont dans `bonnes` |

Autrement dit, pour `multiple`, une réponse partielle ou excessive est
**fausse**.

**DUC-V2-130.** En mode `single`, une réponse est juste si et
seulement si exactement une proposition est sélectionnée et qu'elle est
correcte.

**DUC-V2-131.** En mode `multiple`, une réponse est juste si
et seulement si l'ensemble des propositions sélectionnées est **exactement**
l'ensemble des bonnes réponses (ni plus, ni moins).

## 2. Mention

| Ratio | Libellé | Classe CSS |
|---|---|---|
| ≥ 0,80 | 🏆 Excellent ! Vous êtes prêt pour le concours ! | `.mention-succes` |
| ≥ 0,50 | 👍 Bon travail ! Encore quelques révisions. | `.mention-info` |
| < 0,50 | ⚠️ Courage ! Révisez les questions signalées ci-dessous. | `.mention-danger` |

**DUC-V2-132.** Les trois mentions et leurs seuils (80 % et 50 %)
DOIVENT être conservés à l'identique par rapport à la V1.

## 3. Durée

```
duree_secondes = floor((date_fin_ms - date_debut_ms) / 1000)
```

**DUC-V2-102** (alias). La durée DOUT être calculée par différence
d'horodatages de début et de fin.

**DUC-V2-103** (alias). La durée ne DOUT pas dépasser
`duree_minutes × 60` majoré d'une tolérance de 30 s.

**DUC-V2-104** (alias). Pour une épreuve sans chronomètre, la
durée est enregistrée telle quelle, sans plafond.

**DUC-V2-133.** Une session reprise après une longue
absence affiche la durée **réelle** de travail, hors temps d'absence : le
temps d'absence est retranché de la durée d'absence cumulée, mais la durée de
travail reste la somme des segments actifs.

## 4. Statistiques par question

```
vues  += 1 à chaque exposition d'une question
succes += 1 si la réponse est juste
echecs += 1 sinon
boite_leitner = min(5, boite + 1)  si juste
boite_leitner = 1                  sinon
```

**DUC-V2-134.** Chaque réponse donnée en mode non-entraînement
DOUT mettre à jour la statistique de la question concernée.

**DUC-V2-135.** Une bonne réponse DOUT faire progresser la
question d'une boîte de Leitner, plafonnée à 5.

**DUC-V2-136.** Une mauvaise réponse DOUT ramener la
question à la boîte 1.

## 5. Indicateurs du tableau de bord

### 5.1 Questions vues

```
questions_vues = sum(stats_par_question.vues)
```

### 5.2 Couverture

```
couverture_pct = round(questions_vues / total_catalogue_charge * 100)
```

où `total_catalogue_charge` est le nombre de questions effectivement
présentes dans la base locale.

**DUC-V2-137.** La couverture DOUT être calculée par
rapport au nombre total de questions du catalogue **chargé**, et non par
rapport à un nombre figé.

### 5.3 Taux de réussite

```
taux_reussite_pct = round(sum(succes) / sum(vues) * 100)
```

Si `sum(vues) == 0`, le taux vaut 0 et non « — ».

**DUC-V2-138.** Une valeur « 0 » ne DOUT PAS être affichée
comme « — ».

### 5.4 Série active

```
serie_active = nombre de jours consécutifs, en remontant depuis aujourd'hui,
                ayant au moins une session terminée
```

- Si aucune session aujourd'hui mais au moins une hier, la série est comptée
  à partir d'hier.
- Si aucune session aujourd'hui ni hier, la série vaut 0.

**DUC-V2-139.** La série active DOUT être interrompue par un
jour sans session, et doit être tolérante au cas où la dernière session date
d'hier.

**DUC-V2-140.** La série active DOUT être calculée sur les
dates locales, en tenant compte du fuseau horaire de l'appareil.

### 5.5 Score moyen

```
score_moyen_pct = round(sum(score_total) / sum(total_questions) * 100)
```

sur les sessions `etat = 'terminee'` uniquement.

**DUC-V2-141.** Le score moyen DOUT porter sur les sessions
terminées, jamais sur les sessions abandonnées.

### 5.6 Temps de travail

```
temps_travail_secondes = sum(duree_secondes) des sessions terminées
```

Affiché en `h min` si ≥ 1 h, en `min` sinon.

## 6. Progression par domaine

Pour chaque domaine ayant au moins une statistique :

| Indicateur | Formule |
|---|---|
| Questions vues | `sum(vues)` des questions du domaine |
| Taux de réussite | `sum(succes) / sum(vues)` |
| État | « acquis » si `taux ≥ statut_reussi` (60 % par défaut), « en cours » sinon |

**DUC-V2-142.** Le tableau de bord DOUT présenter
une progression par domaine, avec le nombre de questions vues et le taux de
réussite.

**DUC-V2-143.** Un domaine DOIT être considéré comme « acquis »
lorsque son taux de réussite atteint le seuil défini par le plan d'épreuve
(60 % par défaut).

## 7. Progression d'une épreuve

Pour l'historique d'une épreuve donnée (mêmes `epreuve_id` et `matiere`) :

```
evolution = [(date, ratio) pour chaque session terminée, triée par date]
progression = ratio_actuel - ratio_de_la_session_precedente
```

Affichée sous forme de texte (« +5 points depuis la dernière session ») et
d'une petite barre de progression.

**DUC-V2-144.** Le bilan DOUT afficher la progression
par rapport à la session précédente de la même épreuve.

## 8. Conseils contextuels

| Condition | Conseil |
|---|---|
| Aucune session | « Commencez par une révision libre de 10 questions pour vous faire une idée. » |
| Couverture < 30 % | « Vous avez couvert X % du catalogue. Continuez par petites sessions ? » |
| Taux de réussite < 50 % | « Votre taux de réussite est de X %. Reprenez les questions que vous ratez. » |
| Série active ≥ 3 jours | « X jours d'affilée, continuez comme ça ! » |
| Aucune session depuis 7 jours | « Vous n'avez pas révisé depuis X jours. Une session courte vous remettra en route. » |

**DUC-V2-145.** Le tableau d'accueil DOUT proposer au
moins un conseil contextuel calculé à partir des statistiques réelles du
candidat.

**DUC-V2-146.** Un conseil ne DOUT jamais être affiché si
sa condition n'est pas remplie.

## 9. Ce qui n'est pas synchronisé

| Donnée | Synchronisée ? | Raison |
|---|---|---|
| Sessions (historique) | **Oui** | Trace d'activité, utile à l'administration |
| Statistiques par question | **Non** | Profil d'apprentissage lié à l'appareil |
| Signalements | **Oui** | Action de l'utilisateur, utile à l'administration |
| Progression / couverture | **Non** | Dérivée des statistiques |
| Série active | **Non** | Dérivée de l'historique local |

**DUC-V2-147.** Les statistiques d'apprentissage ne DOIVENT
pas être synchronisées vers le cloud.

**DUC-V2-148.** La synchronisation cloud DOUT porter sur les
sessions et les signalements, et ne doit porter sur aucune statistique
d'apprentissage.

---

<a id="ch-20-modele-donnees-07-taxonomie-et-migration-md"></a>

# 07 — Taxonomie et migration V1 → V2

> *Chapitre `20-MODELE-DONNEES/07-taxonomie-et-migration.md` — fichier source : `20-MODELE-DONNEES/07-taxonomie-et-migration.md`.*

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

---

<a id="ch-20-modele-donnees-08-base64-et-obfuscation-md"></a>

# 08 — Encodage Base64 et obfuscation

> *Chapitre `20-MODELE-DONNEES/08-base64-et-obfuscation.md` — fichier source : `20-MODELE-DONNEES/08-base64-et-obfuscation.md`.*

## 1. Pourquoi cette couche existe

La V1 encode en Base64 les champs `reponses_correctes` et `explication` du
catalogue livré. L'objectif affiché est de « sécuriser contre la triche F12 ».

**Ce n'est pas une sécurité.** Base64 est un encodage, pas un chiffrement :
n'importe quel outil le décode en une ligne. Le candidat qui ouvre les
outils de développement voit les bonnes réponses en clair.

**Décision V2.** La V2 **conserve** l'encodage Base64 dans le format livré,
pour deux raisons :

1. **Compatibilité** : le format du catalogue reste celui de la V1 ; le
   contrôleur de lot, le pipeline et les outils tiers continuent de
   fonctionner.
2. **Coût nul** : la charge de décodage est faite une seule fois, au
   chargement, et le catalogue est stocké décodé en local
   (`05-base-locale-dexie.md` §2.1).

Ce qui change : la V2 **dit** ce que fait cet encodage, au lieu de le
présenter comme une protection. La documentation n'appelle plus
« sécurisation » mais « obfuscation légère ».

**DUC-V2-162.** Le catalogue livré DOUT encoder en Base64
les champs `reponses_correctes` et `explication`, et les décoder au
chargement.

**DUC-V2-163.** La documentation DOUT présenter cet encodage
comme une obfuscation sans valeur de sécurité.

**DUC-V2-164.** Aucune donnée personnelle ne doit
résider dans un fichier encodé de cette manière : l'encodage ne remplace pas
un contrôle d'accès.

## 2. Format exact

### 2.1 Encodage

```
reponses_correctes : number[]  →  JSON UTF-8  →  Base64 (standard, avec padding)
explication        : string    →  UTF-8        →  Base64 (standard, avec padding)
```

L'encodage produit des caractères `A-Z a-z 0-9 + / =` uniquement.

### 2.2 Exemple de forme

Source :

```json
{
  "reponses_correctes": [0, 2],
  "explication": "La vitesse de synchronisme est ns = f × p."
}
```

Livré :

```json
{
  "reponses_correctes": "<Base64 de [0,2]>",
  "explication": "<Base64 de la phrase>"
}
```

> **Attention — exemple illustratif.** Les valeurs Base64 ci-dessus sont
> données à titre de forme. L'implémentation de référence doit produire le
> Base64 standard du JSON UTF-8 réel ; un test de non-régression compare le
> résultat à `base64.b64encode(json.dumps(...).encode('utf-8'))` côté Python.

### 2.3 Décodage

```
Base64 → chaîne UTF-8 → JSON.parse (pour reponses_correctes)
Base64 → chaîne UTF-8 (pour explication)
```

**DUC-V2-165.** Le décodage DOUT être tolerant : un
caractère Base64 invalide ou un padding absent ne doit pas faire échouer le
chargement entier du catalogue.

**DUC-V2-166.** Un décodage en échec doit produire une
question marquée `statut = 'suspendue'` et non une exception qui bloque
l'application.

## 3. Ce qui n'est PAS encodé

| Champ | Encodé ? | Raison |
|---|---|---|
| `id` | non | Doit être lisible pour le débogage et les signalements |
| `domaine`, `theme` | non | Filtres et statistiques |
| `question` | non | Doit être indexable et affichable |
| `options` | non | Affichage ; la bonne réponse ne se déduit pas d'elles |
| `type` | non | Nécessaire au rendu |
| `version`, `statut`, dates | non | Traçabilité |
| `reponses_correctes` | **oui** | C'est la réponse |
| `explication` | **oui** | C'est la justification |
| `references` | non | Sources publiques, pas de secrets |
| `difficulte` | non | Métadonnée pédagogique |

**DUC-V2-167.** Seuls `reponses_correctes` et `explication`
doivent être encodés dans le format livré.

## 4. Implémentation de référence

### 4.1 Encodeur JavaScript (pipeline, côté build)

```js
export function encoderBase64(valeur) {
  const texte = typeof valeur === 'string'
    ? valeur
    : JSON.stringify(valeur);
  const octets = new TextEncoder().encode(texte);
  let binaire = '';
  for (const octet of octets) binaire += String.fromCharCode(octet);
  return btoa(binaire);
}
```

`btoa` ne fonctionne qu'avec des chaînes Latin-1 ; l'usage de `TextEncoder`
et le passage par `Uint8Array` est **obligatoire** pour l'UTF-8 (accents,
œ, « », ², °…).

**DUC-V2-168.** L'encodage UTF-8 DOUT passer par
`TextEncoder`, jamais par `unescape(encodeURIComponent(...))`.

### 4.2 Décodeur JavaScript (runtime)

```js
export function decoderBase64(texte) {
  try {
    const normalise = texte.replace(/-/g, '+').replace(/_/g, '/');
    const binaire = atob(normalise);
    const octets = Uint8Array.from(binaire, c => c.charCodeAt(0));
    return new TextDecoder('utf-8').decode(octets);
  } catch {
    return null;
  }
}
```

**DUC-V2-169.** Le décodeur DOUT accepter les variantes
URL-safe (`-`/`_`) par tolérance, tout en émettant le format standard.

### 4.3 Encodeur Python (pipeline)

```python
import base64, json

def encoder_base64(valeur):
    if isinstance(valeur, (list, dict)):
        texte = json.dumps(valeur, ensure_ascii=False, separators=(',', ':'))
    else:
        texte = str(valeur)
    return base64.b64encode(texte.encode('utf-8')).decode('utf-8')
```

**Écart critique avec la V1.** La V1 utilise
`json.dumps(..., ensure_ascii=False)` **avec les séparateurs par défaut**
(`, ` et `: `), c'est-à-dire des espaces après les deux-points. Le décodeur
JavaScript ne s'en soucie pas, mais une comparaison de chaînes entre le
catalogue V1 et le catalogue V2 ne doit pas être faite sur la valeur encodée
brute.

**DUC-V2-170.** Le pipeline DOUT produire un Base64
déterministe, reproductible bit à bit entre deux exécutions sur la même
entrée.

**DUC-V2-171.** Un test de non-régression DOUT vérifier
que l'encodeur JavaScript et l'encodeur Python produisent la **même chaîne**
pour un jeu d'échantillon.

## 5. Ce que l'obfuscation ne protège pas

| Menace | Protégée ? | Commentaire |
|---|---|---|
| Candidat qui ouvre le code source | Non | Base64 est réversible en une commande |
| Candidat qui automate les réponses | Non | Aucun mécanisme anti-triche n'est prévu |
| Extraction massive du catalogue | Non | Le catalogue est public par nature |
| Divulgation d'explications | Non | L'explication est meant to be lue |
| Falsification des statistiques côté client | **Oui** | Les statistiques locales sont indicatives, pas une garantie d'intégrité |

**DUC-V2-172.** Aucune fonctionnalité de la V2 ne doit
reposer sur l'obfuscation pour garantir une intégrité ou un secret.

**DUC-V2-173.** Les scores affichés au candidat DOIVENT
être présentés comme des indicateurs d'apprentissage, jamais comme une
attestation d'intégrité.

## 6. Signature du catalogue

Pour détecter la modification du catalogue livré, le manifeste porte une
empreinte par domaine.

```json
{
  "domaine": "electrotechnique",
  "nombre": 20,
  "empreinte": "sha256:1f3a…"
}
```

Calculée sur le **contenu décodé** canonique de la question, sérialisé en JSON
avec les clés triées et un séparateur compact. Cela permet de comparer des
domaines entre versions sans dépendre de l'ordre des clés.

**DUC-V2-174.** L'empreinte d'un domaine DOUT
être calculée sur le contenu décodé canonique, et non sur le fichier livré.

**DUC-V2-175.** Le manifeste DOUT permettre de
détecter un domaine modifié sans recharger le catalogue entier.

---

<a id="ch-20-modele-donnees-09-catalogue-et-manifeste-md"></a>

# 09 — Catalogue livré et manifeste

> *Chapitre `20-MODELE-DONNEES/09-catalogue-et-manifeste.md` — fichier source : `20-MODELE-DONNEES/09-catalogue-et-manifeste.md`.*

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
> (§2.1 de [`20-MODELE-DONNEES/07-taxonomie-et-migration.md`](#ch-20-modele-donnees-07-taxonomie-et-migration-md)) : 1 254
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

---

<a id="ch-20-modele-donnees-10-base-cloud-md"></a>

# 10 — Base cloud (Supabase)

> *Chapitre `20-MODELE-DONNEES/10-base-cloud.md` — fichier source : `20-MODELE-DONNEES/10-base-cloud.md`.*

Ce document décrit le modèle de la base distante.

Le **DDL normatif** est `SPEC/20-MODELE-DONNEES/04-sql-supabase.sql`. Le
chemin **exécutable** dans le dépôt V2 est `sql/supabase-schema.sql` : c'est
une copie générée à partir du fichier normatif, régénérée par la chaîne
d'outils, et vérifiée identique par la CI. Il n'existe qu'un seul chemin
d'exécution.

**DUC-V2-194.** Le fichier `sql/supabase-schema.sql` du
dépôt V2 DOUT être une copie exacte du fichier normatif
`SPEC/20-MODELE-DONNEES/04-sql-supabase.sql`, régénérée par la chaîne
d'outils.

**DUC-V2-195.** Un seul chemin d'exécution du
DDL cloud ne DOIT être cité dans la documentation : `sql/supabase-schema.sql`.

## 1. Principe

> **La base cloud ne contient jamais les questions.**

Elle ne stocke que trois choses : les **comptes**, les **sessions** (trace
d'activité) et les **signalements** (retours qualité). Le catalogue est
embarqué dans l'application et versionné dans le dépôt.

Conséquences :
- pas de table `questions` côté cloud ;
- pas de politique RLS sur les questions ;
- le catalogue est lisible par quiconque télécharge l'application — c'est
  assumé : le contenu est public et pédagogique.

## 2. Tables de référence

| Table | Rôle |
|---|---|
| `roles` | `etudiant`, `admin` |
| `modes_session` | `standard`, `unidisciplinaire`, `entrainement`, `specialite` |
| `statuts_signalement` | `nouveau`, `corrige`, `rejete` |

**DUC-V2-196.** Les énumérations DOIVENT être
représentées par des tables de référence, et non par des types `enum` :
ajouter une valeur ne doit pas nécessiter une migration destructrice.

**DUC-V2-197.** La table `modes_session` DOIT contenir
exactement les quatre modes `standard`, `unidisciplinaire`, `entrainement` et
`specialite`, et la contrainte de clé étrangère sur `exam_sessions.mode` DOIT
les accepter tous les quatre.

## 3. Table `profiles`

| Colonne | Type | Contraintes |
|---|---|---|
| `id` | `uuid` | PK, FK `auth.users(id)` ON DELETE CASCADE |
| `email` | `varchar(150)` | UNIQUE, NOT NULL |
| `nom_complet` | `varchar(100)` | NOT NULL |
| `role` | `varchar(20)` | FK `roles(code)`, défaut `etudiant` |
| `est_autorise` | `boolean` | NOT NULL, défaut `false` |
| `date_inscription` | `timestamptz` | NOT NULL, défaut `now()` |

Index : `profiles_role_idx`, `profiles_est_autorise_idx`.

## 4. Table `exam_sessions`

| Colonne | Type | Contraintes |
|---|---|---|
| `id` | `uuid` | PK, défaut `gen_random_uuid()` |
| `user_id` | `uuid` | FK `profiles(id)` ON DELETE CASCADE |
| `local_session_id` | `varchar(64)` | NOT NULL |
| `mode` | `varchar(30)` | FK `modes_session(code)` |
| `epreuve_id` | `varchar(80)` | nullable |
| `matiere` | `varchar(50)` | nullable |
| `score_total` | `integer` | NOT NULL, ≥ 0 |
| `total_questions` | `integer` | NOT NULL, > 0 |
| `duree_secondes` | `integer` | NOT NULL, ≥ 0 |
| `date_passage` | `timestamptz` | NOT NULL |
| `date_synchronisation` | `timestamptz` | NOT NULL, défaut `now()` |

Contrainte d'idempotence : `unique (user_id, local_session_id)`.

Index : `exam_sessions_user_id_idx`, `exam_sessions_date_passage_idx`.

## 5. Table `question_reports`

| Colonne | Type | Contraintes |
|---|---|---|
| `id` | `uuid` | PK, défaut `gen_random_uuid()` |
| `user_id` | `uuid` | FK `profiles(id)` ON DELETE CASCADE |
| `question_id` | `varchar(64)` | NOT NULL |
| `commentaire` | `text` | nullable |
| `statut` | `varchar(20)` | FK `statuts_signalement(code)`, défaut `nouveau` |
| `date_signalement` | `timestamptz` | NOT NULL, défaut `now()` |

Contrainte d'idempotence : `unique (user_id, question_id)`.

**DUC-V2-198.** La colonne `question_id` DOIT être
en `varchar(64)` — et non `varchar(32)` comme en V1 — afin d'accepter les
identifiants normalisés `{PREFIXE}-{DOMAINE}-{NNNN}`, et la contrainte
`unique (user_id, question_id)` DOUT exister.

Index : `question_reports_user_id_idx`, `question_reports_statut_idx`.

## 6. Table `report_reviews`

| Colonne | Type | Contraintes |
|---|---|---|
| `id` | `uuid` | PK, défaut `gen_random_uuid()` |
| `report_id` | `uuid` | FK `question_reports(id)` ON DELETE CASCADE |
| `admin_id` | `uuid` | FK `profiles(id)` ON DELETE CASCADE |
| `note` | `text` | nullable |
| `ancien_statut` | `varchar(20)` | nullable |
| `nouveau_statut` | `varchar(20)` | NOT NULL |
| `created_at` | `timestamptz` | NOT NULL, défaut `now()` |

## 7. Fonctions

| Fonction | Rôle |
|---|---|
| `public.creer_profil_nouvel_utilisateur()` | Déclencheur `AFTER INSERT ON auth.users` : crée le profil avec `nom_complet` |
| `public.est_admin()` | `true` si le profil de `auth.uid()` a `role = 'admin'` ET `est_autorise` |
| `public.compter_signalements_en_attente()` | Compteur pour le badge de l'espace de gestion |

**DUC-V2-199.** `est_admin()` DOIT être une fonction
`SECURITY DEFINER` avec `search_path` fixé, et EXÉCUTE DOIT être révoqué à
`anon` et `public`, accordé à `authenticated`.

**DUC-V2-200.** Le profil `profiles` DOIT être créé
automatiquement à l'inscription, par un déclencheur `AFTER INSERT ON
auth.users`, et non par le client.

## 8. RLS — politique par table

| Table | `select` | `insert` | `update` | `delete` |
|---|---|---|---|---|
| `profiles` | `id = auth.uid()` OU `est_admin()` | — | `est_admin()` | — |
| `exam_sessions` | `user_id = auth.uid()` OU `est_admin()` | `user_id = auth.uid()` | — | — |
| `question_reports` | `est_admin()` | `user_id = auth.uid()` | `est_admin()` | — |
| `report_reviews` | `est_admin()` | `est_admin()` | `est_admin()` | `est_admin()` |

**DUC-V2-201.** La RLS DOIT être activée sur les quatre tables
`profiles`, `exam_sessions`, `question_reports` et `report_reviews`.

**DUC-V2-202.** Toutes les politiques d'administration
DOIVENT s'appuyer sur `public.est_admin()`, et non sur une comparaison
directe de rôle dans chaque politique.

**DUC-V2-203.** Un utilisateur non-admin ne
DOIT pouvoir lire que la ligne de profil qui le concerne.

**DUC-V2-204.** La mise à jour de `est_autorise` DOIT
être réservée : `UPDATE` global révoqué à `authenticated`, seul
`UPDATE (est_autorise)` accordé, et la politique vérifie `est_admin()`.

## 9. Droits

```sql
grant select on profiles, exam_sessions, question_reports, report_reviews to authenticated;
grant insert on exam_sessions, question_reports, report_reviews to authenticated;
grant update on question_reports to authenticated;
grant select on roles, modes_session, statuts_signalement to authenticated;
```

`anon` ne reçoit **aucun** droit sur ces tables.

**DUC-V2-205.** Le rôle `anon` ne DOIT recevoir aucun
droit en lecture ni en écriture sur les tables de la plateforme.

## 10. Ce qui n'existe pas côté cloud

| Objet | Absence | Raison |
|---|---|---|
| Table `questions` | Absente | Le catalogue est embarqué et versionné |
| Table `themes` | Absente | Les thèmes sont derivés du catalogue |
| Table `epreuves` | Absente | Les plans d'épreuve sont des fichiers versionnés |
| Statistiques par question | Absentes | Elles sont locales à l'appareil |
| Signalements vus par le candidat | Absents | Le candidat n'a pas besoin de les relire |

**DUC-V2-206.** Le schéma cloud ne DOIT pas
contenir de table `questions` : le catalogue est un artefact versionné dans le
dépôt, embarqué dans l'application.

## 11. Procédure d'installation

1. Créer le projet Supabase.
2. Exécuter `sql/supabase-schema.sql` dans le SQL Editor.
3. Activer la confirmation par courriel dans `Authentication > Providers > Email`.
4. Renseigner l'URL du site et l'URL de redirection.
5. Renseigner la configuration runtime : soit versionner `config.js` avec
   l'URL du projet et la clé `anon`, soit définir `SUPABASE_URL` et
   `SUPABASE_ANON_KEY` dans l'environnement Vercel pour la réécriture
   `/config.js` (voir [`00-VISION/03-decisions-architecturales.md`](#ch-00-vision-03-decisions-architecturales-md) §D13).
6. Créer le premier administrateur :
   ```sql
   update public.profiles set role = 'admin', est_autorise = true
   where email = 'admin@example.bf';
   ```

**DUC-V2-207.** La promotion d'un compte en administrateur
DOIT se faire par une instruction SQL explicite, jamais par l'interface.

---

<a id="ch-30-fonctionnel-01-modes-et-epreuves-md"></a>

# 01 — Modes et épreuves

> *Chapitre `30-FONCTIONNEL/01-modes-et-epreuves.md` — fichier source : `30-FONCTIONNEL/01-modes-et-epreuves.md`.*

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

---

<a id="ch-30-fonctionnel-02-navigation-et-ecrans-md"></a>

# 02 — Navigation et écrans

> *Chapitre `30-FONCTIONNEL/02-navigation-et-ecrans.md` — fichier source : `30-FONCTIONNEL/02-navigation-et-ecrans.md`.*

## 1. Les quatre écrans

L'application est un document unique avec **quatre écrans** et **plusieurs
modales**. Les identifiants sont conservés à l'identique depuis la V1 : la
migration du HTML est alors mécanique et le risque de régression est faible.

| Écran | `id` | Rôle |
|---|---|---|
| Accueil | `ecran-dashboard` | Tableau de bord, modes, parcours, aide |
| Session | `ecran-quiz` | Question en cours |
| Bilan | `ecran-bilan` | Score et correction |
| Administration | `ecran-admin` | Back-office |

Le changement d'écran se fait par la classe `.cache` (masqué) :

```js
export function afficherEcran(nom) {
  ['dashboard', 'quiz', 'bilan', 'admin'].forEach(n => {
    const el = document.getElementById(`ecran-${n}`);
    if (el) el.classList.toggle('cache', n !== nom);
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
}
```

**DUC-V2-262.** L'application DOUT comporter exactement quatre
écrans : accueil, session, bilan et administration.

**DUC-V2-263.** L'affichage d'un écran DOUT remonter la page en
haut.

**DUC-V2-264.** Un écran non autorisé (administration pour
un non-admin) ne DOUT pas être rendu.

## 2. Modales

| Modale | `id` | Contenu |
|---|---|---|
| Authentification | `modal-auth` | Connexion / Inscription / Réinitialisation |
| Signalement | `modal-signalement` | Motif + commentaire |
| Activité (admin) | `admin-activity-modal` | Détail d'activité d'un membre |
| Signalement (admin) | `admin-report-modal` | Détail d'un signalement + suivi |
| Réinitialisation (admin) | `admin-alerte-securite` | Confirmation d'une action sensible |

**DUC-V2-265.** Chaque modale DOUT pouvoir être fermée
par le bouton de fermeture, par la touche `Échap` et par un clic sur
l'arrière-plan.

**DUC-V2-266.** Une modale ouverte DOUT piéger le focus et le
renvoyer à la fermeture.

## 3. Écran d'accueil (`ecran-dashboard`)

### 3.1 Structure

```
<header class="entete">
  #top
  ├── logo + titre
  ├── #badge-reseau            état réseau / synchronisation
  ├── #btn-ouvrir-connexion    ou #btn-deconnexion
  ├── #btn-ouvrir-admin        visible si role = admin
  ├── #btn-sync-manuelle
  └── #btn-menu-actions        (menu compact sur mobile)
</header>

<main>
  ├── .banniere-bienvenue
  │     ├── h1  « Bienvenue, <prénom>. »
  │     └── #hero-sous-titre
  ├── #alerte-reprise          bandeau de reprise de session
  │     ├── #btn-reprendre-quiz
  │     └── #btn-retour-dashboard
  ├── .statistiques-rapides
  │     ├── #stat-questions-etudiees
  │     ├── #stat-quiz-termines
  │     ├── #stat-serie-active
  │     └── #stat-taux-reussite
  ├── #section-progression
  │     ├── #progression-pourcentage
  │     ├── #progression-barre-catalogue
  │     ├── #progression-questions-vues / #progression-total
  │     ├── #progression-matieres
  │     ├── #progression-evolution
  │     └── #progression-conseils
  ├── #section-formats           les 3 cartes de mode
  │     ├── #btn-mode-standard
  │     ├── #btn-mode-unidisciplinaire  + #select-matiere-unidisciplinaire
  │     ├── #btn-lancer-entrainement    + #select-matiere-libre
  │     │                              + #select-nombre-libre + #check-leitner
  │     └── #btn-concours-specialite-energie + #etat-concours-specialite-energie
  ├── #titre-specialite-parcours / #specialite-etat / #liste-domaines-energie
  ├── #section-aide / #titre-section-aide
  └── #historique-sessions
</main>

<footer>
```

### 3.2 Bandeau de reprise

Visible uniquement si une session est en cours (`quiz_en_cours` non vide).

Texte : **« Vous avez une séance en cours — Question 12 / 40 ·
Électrotechnique »**

Actions : « Reprendre » (`#btn-reprendre-quiz`) et « Abandonner ».

**DUC-V2-267.** Le bandeau de reprise DOUT être visible sur
l'écran d'accueil lorsqu'une session est en cours.

**DUC-V2-268.** Le bandeau de reprise DOUT afficher la
position, la matière et le nombre total de questions.

### 3.3 Statistiques rapides

Quatre tuiles : questions étudiées, quiz terminés, série active, taux de
réussite.

**DUC-V2-269.** Les quatre statistiques rapides DOIVENT
être calculées à partir des données locales réelles.

**DUC-V2-138** (alias). Une valeur « 0 » ne DOUT PAS être affichée
comme « — ».

### 3.4 Section progression

| Élément | Contenu |
|---|---|
| `#progression-pourcentage` | Couverture en % |
| `#progression-barre-catalogue` | Barre de progression |
| `#progression-questions-vues` / `#progression-total` | « 412 / 1 254 » |
| `#progression-matieres` | Une ligne par domaine travaillé : libellé, vues, taux |
| `#progression-evolution` | Évolution du score sur les 5 dernières sessions |
| `#progression-conseils` | Conseils contextuels |

**DUC-V2-270.** La section progression DOUT afficher la
couverture, la barre, le décompte, le détail par matière, l'évolution et les
conseils.

**DUC-V2-271.** Le détail par matière ne DOUT
afficher que les domaines effectivement travaillés.

### 3.5 Les trois cartes de mode

| Carte | Bouton | Sélecteurs associés |
|---|---|---|
| Concours blanc | `#btn-mode-standard` | aucun |
| Entraînement par matière | `#btn-mode-unidisciplinaire` | `#select-matiere-unidisciplinaire` |
| Révision libre | `#btn-lancer-entrainement` | `#select-matiere-libre`, `#select-nombre-libre`, `#check-leitner` |

**Sélecteur de matière.** Liste déroulante construite à partir des domaines
disposant d'au moins 3 questions publiées. L'option « Toutes les matières »
n'est proposée que dans la révision libre.

**Sélecteur de longueur.** 10 / 20 / 30 / 40, avec 20 par défaut.

**Case Leitner.** Présente uniquement dans la révision libre.

**DUC-V2-272.** Les sélecteurs de matière DOIVENT
être construits à partir du catalogue chargé, jamais d'une liste figée.

**DUC-V2-273.** Le sélecteur de matière DOIT exclure les
domaines disposant de moins de 3 questions publiées.

**DUC-V2-259** (alias). La longueur de révision libre par
défaut est de 20.

### 3.6 Parcours de spécialité

Bloc `#titre-specialite-parcours` / `#specialite-etat` /
`#liste-domaines-energie`, puis le bouton
`#btn-concours-specialite-energie` avec son état
`#etat-concours-specialite-energie`.

Voir `08-parcours-specialite.md`.

### 3.7 Historique des sessions

`#historique-sessions` : liste des sessions terminées, avec score et durée.
Voir `06-statistiques-et-leitner.md` §6.

## 4. Écran de session (`ecran-quiz`)

```
#ecran-quiz
├── #chrono-container > #chrono-temps          (mm:ss)
├── #badge-matiere                              (libellé de la matière)
├── #compteur-questions                         (« Question 7 / 40 »)
├── #barre-progression-remplissage              (barre de progression)
├── #texte-question                             (énoncé)
├── #liste-options                              (4 propositions cliquables)
├── #bloc-explication-directe                   (mode révision libre)
│     ├── #texte-explication-directe
│     └── #btn-action-quiz                      (« Suivant » / « Valider »)
├── #btn-signaler-menu                          (signaler la question)
├── #btn-retour-dashboard                      (quitter)
└── #texte-statut                               (message contextuel)
```

**DUC-V2-274.** L'écran de session DOUT afficher le chronomètre,
la matière, le compteur de questions, la barre de progression, l'énoncé, les
quatre propositions et l'action principale.

**DUC-V2-275.** Les propositions DOIVENT être identifiées
par les lettres A, B, C, D.

**DUC-V2-261** (alias). L'écran de session ne DOUT PAS
permettre de revenir en arrière après validation d'une réponse.

**DUC-V2-276.** Le bouton de retour à l'accueil DOUT demander
confirmation si des réponses ont déjà été données.

## 5. Écran de bilan (`ecran-bilan`)

Voir `05-correction-et-bilan.md`.

## 6. Écran d'administration (`ecran-admin`)

```
#ecran-admin
├── #admin-titre
├── #admin-feedback                             (messages)
├── .admin-kpi
│     ├── #admin-kpi-total
│     ├── #admin-kpi-actifs
│     └── #admin-kpi-completion
├── #admin-activity-chart / #admin-chart-empty  (graphique 24 h)
├── Table des comptes
│     ├── #admin-actualiser
│     ├── #admin-filtre-activite
│     ├── #admin-export-csv
│     └── #admin-inscriptions-title
├── Table des signalements
│     ├── #admin-signalements-badge
│     ├── #admin-filtre-signalement
│     ├── #admin-filtre-moderation
│     ├── #admin-moderation-table
│     └── #admin-report-*
└── #btn-retour-dashboard-admin
```

**DUC-V2-277.** L'écran d'administration DOIT être accessible
uniquement à un utilisateur de rôle `admin`.

**DUC-V2-278.** L'écran d'administration DOUT présenter les
KPI, le graphique, la table des comptes et la table des signalements.

## 7. Navigation entre écrans

| Depuis | Vers | Déclencheur |
|---|---|---|
| Accueil | Session | clic sur une carte de mode ou sur « Lancer » |
| Accueil | Session | « Reprendre » dans le bandeau de reprise |
| Session | Bilan | dernière question validée ou temps écoulé |
| Session | Accueil | « Quitter » (avec confirmation) |
| Bilan | Accueil | « Retour à l'accueil » |
| Bilan | Session | « Refaire une session » ou « Revoir les questions ratées » |
| Accueil | Administration | « Administration » (admin uniquement) |
| Administration | Accueil | « Retour » |

**DUC-V2-279.** Chaque navigation DOUT être réversible
par une action explicite, à l'exception de la fin de session.

**DUC-V2-280.** Toute navigation qui interrompt une
session en cours DOUT demander confirmation.

## 8. Responsive

| Palier | Largeur | Adaptation |
|---|---|---|
| Mobile | < 640 px | Barre latérale masquée derrière un bouton ; cartes de mode empilées ; statistiques en 2 colonnes |
| Tablette | 640–960 px | Grilles à 2 colonnes ; tableau d'administration scrollable horizontalement |
| Bureau | > 960 px | Grilles à 4 colonnes ; barre latérale visible |

**DUC-V2-281.** La mise en page DOUT être utilisable à 360 px
de large.

**DUC-V2-282.** Aucun élément interactif ne DOUT avoir une cible
tactile inférieure à 44 × 44 px sur mobile.

**DUC-V2-283.** Les tableaux d'administration DOIVENT être
scrollables horizontalement sur mobile, sans tronquer les colonnes.

## 9. Accessibilité

| Élément | Exigence |
|---|---|
| Contraste | ≥ 4,5:1 pour le texte normal |
| Focus | Visible au clavier, jamais supprimé |
| Navigation clavier | Toutes les actions accessibles sans souris |
| `aria-live` | Compteur de questions, messages de score, état de synchronisation |
| `aria-pressed` | Boutons de mode, case Leitner |
| `role="dialog"` + `aria-modal` | Modales |
| `prefers-reduced-motion` | Animations désactivées |

**DUC-V2-284.** Le compteur de questions DOIT être annoncé par
un lecteur d'écran lors du changement.

**DUC-V2-285.** Les animations DOIVENT être désactivées si
`prefers-reduced-motion: reduce` est actif.

**DUC-V2-286.** Toute action déclenchable au pointeur DOIT
l'être aussi au clavier.

---

<a id="ch-30-fonctionnel-03-tirage-et-composition-md"></a>

# 03 — Tirage et composition des épreuves

> *Chapitre `30-FONCTIONNEL/03-tirage-et-composition.md` — fichier source : `30-FONCTIONNEL/03-tirage-et-composition.md`.*

## 1. Principe

Le tirage est un **processus pur** :

```
composerEpreuve(catalogue, plan, statistiques, aleatoire) → liste de questions
```

Il ne lit pas le DOM, n'écrit rien, ne lève pas d'erreur pour un domaine
insuffisant (il signale l'insuffisance dans son résultat). Cette pureté le
rend testable.

**DUC-V2-287.** Le moteur de tirage DOIT être une fonction pure,
sans effet de bord, paramétrable par une source d'aléatoire.

## 2. Algorithme

```
composerEpreuve(catalogue, plan, stats, aleatoire) :

  1. eligible ← catalogue.filter(q => q.statut === 'publie')
  2. resultat  ← []

  3. Pour chaque section du plan, dans l'ordre :
       a. bankes ← eligible.filter(q => q ∈ section.cibles)
       b. Si bankes.length < section.seuil_activation :
            → section ignorée, deficit += quota
            → continuation
       c. quotas ← repartition(section, bankes)
       d. Pour chaque banque (triée par un ordre stable) :
            lot ← melanger(bankes, aleatoire).slice(0, quotas[banque])
            resultat.push(...lot)

  4. culture générale :
       a. Si plan.culture_generale.quota > 0 :
            themes ← plan.culture_generale.themes_prioritaires
            tour ← 0
            tant que resultat_culture.length < quota et tour < 1000 :
                pour chaque theme de themes (dans l'ordre) :
                    si resultat_culture.length ≥ quota : sortir
                    reservoir ← melanger(bankes[theme], aleatoire)
                    si reservoir.length > tour :
                        resultat_culture.push(reservoir[tour])
                tour ← tour + 1
            b. Si insuffisant : compléter par themes_complementaires
            c. Si toujours insuffisant : signaler un déficit

  5. resultat ← melanger(resultat, aleatoire)
  6. Pour chaque question : melanger ses propositions et recalculer les index
  7. Retourner {
       questions   : resultat,
       composition : { par_domaine, par_theme, deficit, couvert }
     }
```

**DUC-V2-288.** Le tirage doit produire un **rapport de
composition** indiquant le nombre de questions effectivement tirées par
domaine et par thème, et le déficit éventuel.

**DUC-V2-289.** Si le déficit est supérieur à zéro, l'épreuve
ne DOIT PAS être proposée au candidat ; un message explicite doit indiquer ce
qui manque.

## 3. Répartition des quotas

### 3.1 `repartition: "proportionnelle"`

```
quota(banque) = max(1, min(|banque|, round(quota_section × |banque| / total_disponible)))
```

C'est exactement l'algorithme de la V1 (fonction
`selectionnerQuestionsConcoursSpecialite`), conservé à l'identique.

**DUC-V2-290.** La répartition proportionnelle DOUT
utiliser la formule `max(1, min(disponibles, round(quota × disponibles /
total_disponible)))`.

### 3.2 Ajustement au quota exact

Après la répartition proportionnelle, un écart peut subsister entre la somme
des quotas et le quota de la section. Boucle d'ajustement, identique à la V1 :

```
ecart ← quota_section − somme(quotas)
tant que ecart ≠ 0 et qu'il existe une banque ajustable :
    si ecart > 0 :
        cibles ← banques dont quota < disponibles
        choisir celle qui a le plus grand excédent (disponibles − quota)
        quota += 1 ; ecart −= 1
    sinon :
        cibles ← banques dont quota > 1
        choisir celle qui a le plus grand quota
        quota −= 1 ; ecart += 1
```

**DUC-V2-291.** L'ajustement DOUT garantir que la somme des
quotas par section est exactement égale au quota de la section, dès que le
total disponible le permet.

### 3.3 `repartition: "egale"`

Chaque banque reçoit le même quota : `floor(quota_section / nb_banques)`, le
reste étant distribué aux premières banques (ordre stable).

### 3.4 `repartition: "ordre"`

Les banques sont traitées par `priorite` croissante. Une banque dont la
source est épuisée cède son quota à la suivante.

**DUC-V2-292.** Les trois modes de répartition DOIVENT
être implémentés et testés.

## 4. Mélange des propositions

La V1 procède ainsi (fonction `melangerOptionsQuestion`) :

```
1. Construire optionsAvecStatut = options.map((texte, idx) => ({ texte, estCorrecte: bonnes.includes(idx) }))
2. Mélanger optionsAvecStatut par Fisher-Yates
3. Recalculer les nouveaux index corrects
4. Réencoder en Base64
```

**La V2 conserve la logique mais stocke la forme source**, c'est-à-dire
l'objet `{ options: string[], reponses_correctes: number[] }` **en clair**,
sans réencodage Base64. L'encodage n'a lieu qu'à la **publication** du
catalogue.

**Conséquence** : au moment du tirage, la réponse correcte est en clair en
mémoire — c'est déjà le cas en V1, qui décode puis réencode. Aucun
changement de sécurité (il n'y en avait pas), mais une simplification réelle
du code.

**DUC-V2-293.** Le mélange des propositions DOUT
recalculer les index des bonnes réponses après permutation.

**DUC-V2-294.** Une question `multiple` DOUT
conserver l'ensemble de ses bonnes réponses après permutation, et l'ordre des
propositions ne doit pas changer la justesse.

**DUC-V2-295.** Le tirage DOUT produire des questions
**distinctes** : aucune identique ne peut apparaître deux fois dans une même
épreuve.

## 5. Culture générale en alternance

La V1 tire la culture générale en **round-robin** sur les catégories
prioritaires, pour qu'aucune ne monopolise le quota :

```
sources = ['aes', 'psychotechnique', 'actualite']
tour 0 : aes[0], psychotechnique[0], actualite[0]
tour 1 : aes[1], psychotechnique[1], actualite[1]
…
```

Complété par la catégorie `culture_generale` si le quota n'est pas atteint.

**V2.** Le mécanisme est identique, mais les catégories deviennent des
**thèmes** du domaine `culture_generale` :

```json
"culture_generale": {
  "quota": 20,
  "themes_prioritaires": ["aes", "psychotechnique", "actualite"],
  "themes_complementaires": ["logique", "histoire"]
}
```

**DUC-V2-296.** Le tirage de la culture générale DOUT
alterner entre les thèmes prioritaires, afin qu'aucun thème ne dépasse 40 %
du quota.

**DUC-V2-297.** Le tirage de la culture générale DOUT
compléter par les thèmes complémentaires si les thèmes prioritaires sont
insuffisants.

**DUC-V2-298.** Si le quota de culture générale reste
impossible à satisfaire, l'épreuve DOUT être refusée avec un message nommant
le nombre de questions manquantes.

## 6. Ordre des questions

Fisher-Yates sur la liste complète après constitution des quotas.

**DUC-V2-299.** L'ordre des questions DOUT être tiré
aléatoirement à chaque lancement d'épreuve.

**DUC-V2-300.** Deux lancements successifs de la même
épreuve sur le même catalogue ne DOIVENT pas produire le même ordre, sauf si la
source d'aléatoire est explicitement injectée (cas de test).

## 7. Source d'aléatoire injectable

Le moteur reçoit un objet `aleatoire` :

```js
export const aleatoireParDefaut = {
  entier(max) { return Math.floor(Math.random() * max); }
};

export function creerAleatoireDeterministe(graine) {
  // Générateur congruentiel simple, reproductible.
}
```

**DUC-V2-301.** Le moteur de tirage DOUT accepter une
source d'aléatoire injectable, afin que les tests soient reproductibles.

**DUC-V2-302.** Un tirage avec source déterministe DOUT
produire exactement la même liste de questions à chaque exécution.

## 8. Filtre de publication

Seules les questions `statut === 'publie'` sont tirables.

**DUC-V2-303.** Le moteur de tirage DOUT exclure
toute question dont le `statut` n'est pas `publie`.

## 9. Interface avec le catalogue local

```js
export async function chargerCataloguePourEpreuve() {
  return await db.questions.where('statut').equals('publie').toArray();
}
```

**DUC-V2-304.** Le tirage DOUT s'appuyer sur le
catalogue local (IndexedDB), jamais sur un appel réseau.

## 10. Rapport de composition

```js
{
  "epreuve_id": "concours-specialite-energie",
  "total_tire": 60,
  "total_attendu": 60,
  "deficit": 0,
  "par_domaine": { "electrotechnique": 20, "electronique": 0 },
  "par_theme": { "aes": 8, "psychotechnique": 7, "actualite": 5 },
  "couvert": true
}
```

**DUC-V2-305.** Le rapport de composition DOUT être
journalisé (console + journal applicatif) à chaque lancement d'épreuve.

---

<a id="ch-30-fonctionnel-04-session-et-chronometre-md"></a>

# 04 — Déroulement d'une session

> *Chapitre `30-FONCTIONNEL/04-session-et-chronometre.md` — fichier source : `30-FONCTIONNEL/04-session-et-chronometre.md`.*

## 1. Machine à états

```
        ┌──────────────┐
        │   INACTIVE   │  aucune session
        └──────┬───────┘
               │ demarrerQuiz(plan, params)
               ▼
        ┌──────────────┐
        │  EN_COURS    │  question courante affichée
        └──────┬───────┘
               │ temps épuisé OU dernière question validée
               ▼
        ┌──────────────┐
        │  CLOTURE     │  calcul du score, enregistrement
        └──────┬───────┘
               │ genererFeuilleCorrection()
               ▼
        ┌──────────────┐
        │   BILAN      │  affiché au candidat
        └──────┬───────┘
               │ nouvelle session / retour accueil
               ▼
          INACTIVE
```

Un état `EN_PAUSE` n'existe pas : quitter l'onglet ne met pas en pause, le
chronomètre continue (voir §4).

## 2. Démarrage

```
demarrerQuiz(plan, { matiere, longueur, specialite }) :

  1. Si une session est déjà en cours :
       → demander confirmation (« Une séance est en cours. L'abandonner ? »)
       → si refus : arrêter
       → si acceptation : clôturer l'ancienne en `abandonnee`

  2. composition ← composerEpreuve(catalogue, plan, stats, aleatoire)
  3. Si composition.deficit > 0 :
       → afficher le message de déficit, ne pas démarrer
       → RETURN

  4. session ← {
       local_session_id  : 'sess_' + Date.now(),
       epreuve_id         : plan.id,
       mode              : plan.mode,
       matiere           : params.matiere ?? null,
       specialite        : params.specialite ?? null,
       questions         : composition.questions,
       reponses          : [],
       index_courant     : 0,
       score_total       : 0,
       debut_levee       : Date.now(),      // horodatage ABSOLU
       duree_prevue_sec  : plan.duree_minutes ? plan.duree_minutes * 60 : null,
       temps_restant_sec : plan.duree_minutes ? plan.duree_minutes * 60 : null,
       etat              : 'en_cours'
     }

  5. Si plan.duree_minutes :
       → afficher le chronomètre, démarrer le battement
  6. Afficher l'écran 'quiz', rendre la question 0
  7. Sauvegarder l'état de reprise (sauf mode entraînement)
```

**DUC-V2-306.** Le démarrage d'une session DOUT être
refusé avec un message explicite si la composition est incomplète.

**DUC-V2-307.** Une session abandonnée DOUT être enregistrée
avec l'état `abandonnee` et ne pas compter dans les scores.

## 3. Boucle de question

```
afficherQuestionCourante() :
  q ← session.questions[session.index_courant]
  Rendre l'énoncé, le numéro « Question N / M », la matière, les 4 propositions
  (A/B/C/D), l'état de progression, et le chronomètre si présent.

validerReponses() :
  1. selection ← propositions cochées
  2. Si selection est vide → message « Sélectionnez au moins une réponse »,
     ne pas avancer
  3. correct ← (type single) ? (selection = [bonne])
                        : (mêmes éléments que bonnes)
  4. session.reponses.push({ question_id, selection, correct, temps_reponse_ms })
  5. Si correct : session.score_total += 1
  6. Mettre à jour la statistique de la question (sauf mode entraînement)
  7. Si plan.comportement.correction_immediate :
       afficher la bonne réponse (en vert) et l'explication
       bouton « Suivant »
  8. Sinon :
       bouton « Suivant » sans révélation
  9. Sauvegarder l'état de reprise (sauf mode entraînement)
```

**DUC-V2-308.** Une question sans réponse sélectionnée
DOUT être refusée, avec un message expliquant pourquoi.

**DUC-V2-130** (alias). En mode `single`, une réponse est juste si et
seulement si exactement une proposition est sélectionnée et qu'elle est
correcte.

**DUC-V2-131** (alias). En mode `multiple`, une réponse est juste si
et seulement si l'ensemble des propositions sélectionnées est **exactement**
l'ensemble des bonnes réponses (ni plus, ni moins).

**DUC-V2-257** (alias). La correction immédiate, quand elle est
activée, DOUT afficher la bonne réponse et l'explication avant de passer à la
question suivante.

**DUC-V2-309.** Une réponse validée ne DOIT PAS pouvoir être
modifiée.

## 4. Chronomètre

### 4.1 Fonctionnement V1 (conservé)

- `setInterval` de 1 000 ms, décrément de `tempsRestant`.
- Affichage `mm:ss` avec zero-padding.
- Sauvegarde de la progression toutes les 5 secondes (`tempsRestant % 5 === 0`).
- À `tempsRestant <= 0` : arrêt du timer, message « Temps écoulé. », clôture
  automatique de la session.

### 4.2 Correction V2 : horodatage absolu

La V1 décrémente un compteur. Si l'onglet est suspendu (téléphone en
veille, onglet en arrière-plan), les ticks ne se déclenchent pas et le
chronomètre **retarde** : le candidat peut disposer de plus de temps que
prévu.

La V2 conserve l'affichage `mm:ss` mais calcule le temps restant **depuis un
horodatage absolu** :

```
temps_restant_sec = duree_prevue_sec − floor((Date.now() − debut_levee) / 1000)
```

Le battement ne fait que redessiner ; il ne porte pas la vérité.

**DUC-V2-122** (alias). Le temps restant DOUT être recalculé
depuis l'horodatage absolu de début de session, et non par décrémentation
accumulée.

**DUC-V2-102** (alias). La durée réellement écoulée DOUT être mesurée
par différence d'horodatages de début et de fin.

**DUC-V2-310.** Un dépassement du temps prévu de plus de
30 secondes DOUT être considéré comme une anomalie et journalisé.

**DUC-V2-311.** Le chronomètre DOUT être absent des
épreuves sans chronomètre.

**DUC-V2-312.** Le chronomètre DOUT s'afficher au format `mm:ss`,
avec deux chiffres pour les minutes et les secondes.

**DUC-V2-313.** Le chronomètre DOUT passer en état visuel « urgent »
sous 5 minutes restantes.

### 4.3 Mise en veille de l'onglet

À la reprise de visibilité (`visibilitychange`), recalculer immédiatement le
temps restant et, s'il est écoulé, clôturer la session.

**DUC-V2-314.** Le retour au premier plan DOUT déclencher
un recalcul immédiat du temps restant.

**DUC-V2-123** (alias). Si le temps est écoulé pendant
l'absence du candidat, la session DOUT être clôturée automatiquement et le
bilan affiché.

## 5. Clôture

```
terminerSession() :
  1. Arrêter le chronomètre
  2. Calculer :
       score_total   = nombre de réponses justes
       ratio         = score_total / total_questions
       duree_secondes = floor((Date.now() − debut_levee) / 1000)
  3. Mention :
       ratio ≥ 0.80 → "🏆 Excellent ! Vous êtes prêt pour le concours !"
       ratio ≥ 0.50 → "👍 Bon travail ! Encore quelques révisions."
       sinon       → "⚠️ Courage ! Révisez les questions signalées ci-dessous."
  4. Enregistrer dans exam_sessions (local)
  5. Ajouter à sync_queue (type 'session')
  6. Supprimer l'entrée de reprise (sauf mode entraînement)
  7. Générer la feuille de correction
  8. Afficher l'écran 'bilan'
  9. Lancer la synchronisation en arrière-plan (sans bloquer l'affichage)
```

**DUC-V2-102** (alias). La durée de session DOUT être calculée par
différence d'horodatages, jamais par `total_questions × 60 − temps restant`
(correction d'E13).

**DUC-V2-132** (alias). Les trois mentions et leurs seuils (80 % et 50 %)
DOIVENT être conservés à l'identique.

**DUC-V2-315.** Une session terminée DOUT être enregistrée
localement et mise en file de synchronisation cloud.

**DUC-V2-316.** La clôture DOUT exempler la feuille de
correction et afficher l'écran de bilan.

**DUC-V2-317.** La synchronisation cloud ne DOUT PAS bloquer
l'affichage du bilan.

## 6. Abandon

Un abandon se produit quand :
- le candidat ferme l'onglet (l'état `en_cours` reste dans `quiz_en_cours`) ;
- le candidat démarre une autre session ;
- le candidat ferme explicitement la session.

À la réouverture, l'écran d'accueil propose :

> **Reprendre votre séance** — Question 12 / 40 · Électrotechnique

avec deux actions : « Reprendre » et « Abandonner ».

**DUC-V2-318.** L'écran d'accueil DOUT proposer la reprise
d'une session en cours, avec la position et la matière.

**DUC-V2-307** (alias). Abandonner une session DOUT enregistrer
l'état `abandonnee` et ne doit pas compter dans les scores affichés.

**DUC-V2-124** (alias). La reprise DOUT restituer exactement les mêmes
questions, le même ordre de propositions et les mêmes réponses déjà données.

## 7. Persistance pendant la session

| Moment | Ce qui est persisté |
|---|---|
| Après chaque validation | `stats_par_question`, `quiz_en_cours` |
| Toutes les 5 s (chronométré) | `quiz_en_cours` |
| À la clôture | `exam_sessions`, `sync_queue`, suppression de `quiz_en_cours` |

**DUC-V2-319.** L'état de reprise DOUT être
sauvegardé après **chaque** validation de réponse.

**DUC-V2-254** (alias). La reprise DOUT exclure le mode
entraînement.

## 8. Signalement pendant la session

Le bouton « Signaler cette question » est présent sur chaque question. Il
ouvre une modale (voir `09-signalements-et-suivi.md`).

**DUC-V2-106** (alias). Le bouton de signalement DOUT être
accessible sur chaque question d'une session en cours.

**DUC-V2-320.** Le signalement ne DOUT PAS
interrompre la session ni perdre la réponse déjà validée.

## 9. Cas limites traités

| Cas | Comportement |
|---|---|
| Temps écoulé à la dernière question | Clôture normale, pas de double clôture |
| Double-clic sur « Suivant » | La transition est verrouillée pendant 300 ms |
| Onglet fermé pendant l'écriture | La transaction IndexedDB est atomique ; l'état précédent est conservé |
| Deux onglets ouverts sur la même session | Le second détecte `quiz_en_cours` existant au démarrage et demande confirmation |
| Quota IndexedDB atteint | Bascule en mode dégradé annoncé (voir `20-MODELE-DONNEES/05`) |

**DUC-V2-321.** La clôture d'une session DOUT être
idempotente : un double déclenchement ne doit créer qu'une seule entrée dans
l'historique.

---

<a id="ch-30-fonctionnel-05-correction-et-bilan-md"></a>

# 05 — Correction et bilan

> *Chapitre `30-FONCTIONNEL/05-correction-et-bilan.md` — fichier source : `30-FONCTIONNEL/05-correction-et-bilan.md`.*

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

---

<a id="ch-30-fonctionnel-06-statistiques-et-leitner-md"></a>

# 06 — Statistiques, Leitner et tableau de bord

> *Chapitre `30-FONCTIONNEL/06-statistiques-et-leitner.md` — fichier source : `30-FONCTIONNEL/06-statistiques-et-leitner.md`.*

> Les **formules** de calcul sont fixées dans
> [`20-MODELE-DONNEES/06-session-et-statistiques.md`](#ch-20-modele-donnees-06-session-et-statistiques-md). Ce document décrit le
> **comportement** et l'**interface** de ces indicateurs.

## 1. Principe

Les statistiques sont **locales à l'appareil**. Elles ne sont pas
synchronisées. C'est un choix assumé : le profil d'apprentissage d'un
candidat est lié à son rythme de travail, pas à son compte.

**DUC-V2-147** (alias). Les statistiques d'apprentissage DOIVENT
rester locales à l'appareil et ne doivent pas être synchronisées vers le
cloud.

## 2. Comportement de la mise à jour

Après chaque réponse d'une session en mode autre que révision libre :

```
actualiserStatsQuestion(questionId, correct) :
  stat ← stats[questionId] ?? { id, vues: 0, succes: 0, echecs: 0, boite_leitner: 1 }
  stat.vues += 1
  si correct : stat.succes += 1 ; stat.boite_leitner = min(5, stat.boite_leitner + 1)
  sinon     : stat.echecs += 1 ; stat.boite_leitner = 1
  stat.derniere_reponse = now
  écrire stat
```

**DUC-V2-134** (alias). Chaque réponse donnée en mode non-entraînement
DOUT mettre à jour la statistique de la question concernée.

**DUC-V2-135** (alias). Une bonne réponse DOUT faire progresser la
question d'une boîte de Leitner, plafonnée à 5.

**DUC-V2-136** (alias). Une mauvaise réponse DOUT ramener la
question à la boîte 1.

**DUC-V2-117** (alias). La mise à jour doit avoir lieu **avant** la
clôture de la session, afin qu'une fermeture brutale ne perde pas
l'information.

## 3. Tri Leitner

Algorithme de la V1, **conservé à l'identique** :

```
catalogue.sort((a, b) => {
  statA ← stats[a.id] ?? { vues: 0, echecs: 0 }
  statB ← stats[b.id] ?? { vues: 0, echecs: 0 }

  // 1. Les questions jamais vues passent devant
  si statA.vues === 0 et statB.vues > 0 : return -1
  si statB.vues === 0 et statA.vues > 0 : return 1

  // 2. À vue égale, tri par taux d'échec décroissant
  ratioA ← statA.vues > 0 ? statA.echecs / statA.vues : 0
  ratioB ← statB.vues > 0 ? statB.echecs / statB.vues : 0
  return ratioB − ratioA
})
```

Puis on prend les N premières.

**DUC-V2-105** (alias). Le tri Leitner DOUT placer en tête les
questions jamais vues, puis celles ayant le plus fort taux d'échec.

**DUC-V2-335.** Le tri DOIT être **stable** : à taux d'échec
égal, l'ordre d'origine est conservé. En JavaScript, `Array.prototype.sort`
est stable depuis ES2019 — le tri V1 n'a pas à être modifié, mais le
comportement doit être verrouillé par un test.

**DUC-V2-336.** Le tri Leitner ne DOIT
s'appliquer qu'au mode révision libre ; les autres épreuves sont tirées au
hasard.

> **Point de conception à trancher en revue.** Le tri ci-dessus est
> strictement « vues / taux d'échec ». Les boîtes de Leitner (1..5) sont
> enregistrées mais n'interviennent pas dans le tri. C'est une incohérence
> de la V1 : le modèle Leitner à 5 boîtes existe sans être utilisé. La V2
> **conserve l'algorithme de tri de la V1** (fidélité fonctionnelle) mais
> **utilise la boîte** comme critère secondaire : à taux d'échec égal, la
> boîte la plus basse passe devant. Ce critère secondaire est activable par un
> drapeau et son effet est mesuré par un test.

## 4. Indicateurs du tableau de bord

| Indicateur | Calcul |
|---|---|
| **Questions vues** | `sum(stats_par_question.vues)` |
| **Couverture** | `round(questions vues / total catalogue × 100)` |
| **Taux de réussite** | `round(sum(succes) / sum(vues) × 100)` |
| **Série active** | Nombre de jours consécutifs (finissant aujourd'hui ou hier) avec ≥ 1 session |
| **Sessions** | `count(exam_sessions)` |
| **Score moyen** | `round(sum(score_total) / sum(total_questions) × 100)` sur les sessions terminées |
| **Temps de travail** | `sum(duree_secondes)` formaté en `h min` |

**DUC-V2-337.** Le tableau de bord DOUT afficher :
questions vues, couverture, taux de réussite, série active, nombre de
sessions, score moyen et temps de travail.

**DUC-V2-137** (alias). La couverture DOUT être calculée par
rapport au nombre total de questions du catalogue **chargé**, et non par
rapport à un nombre figé.

**DUC-V2-139** (alias). La série active DOUT être interrompue par un
jour sans session, et doit être tolérante au cas où la dernière session date
d'hier.

**DUC-V2-141** (alias). Le score moyen DOUT porter sur les sessions
terminées, jamais sur les sessions abandonnées.

### 4.1 Détail des séries actives

La série active compte les jours consécutifs ayant au moins une session, en
remontant depuis aujourd'hui. Si aucune session aujourd'hui mais une hier, la
série est comptée à partir d'hier (le candidat n'a pas encore travaillé
aujourd'hui, mais sa série n'est pas brisée).

**DUC-V2-140** (alias). La série active DOUT être calculée sur les
dates locales, en tenant compte du fuseau horaire de l'appareil.

## 5. Progression par matière

Pour chaque domaine ayant été travaillé :

| Indicateur | Calcul |
|---|---|
| Questions vues | somme des vues des questions du domaine |
| Taux de réussite | `succes / vues` du domaine |
| Maîtrise | `taux ≥ plan.comportement.statut_reussi` (60 %) → « acquise » |

**DUC-V2-142** (alias). Le tableau de bord DOUT présenter
une progression par domaine, avec le nombre de questions vues et le taux de
réussite.

**DUC-V2-143** (alias). Un domaine DOIT être considéré comme « acquis »
lorsque son taux de réussite atteint le seuil défini par le plan d'épreuve
(60 % par défaut).

## 6. Historique des sessions

Liste paginée (20 par page) des sessions terminées :

| Colonne | Contenu |
|---|---|
| Date | formatée en `fr-FR` |
| Mode / épreuve | libellé |
| Matière | libellé du domaine |
| Score | `12 / 40` + pourcentage |
| Durée | `mm:ss` |

Un clic sur une ligne ouvre son bilan.

**DUC-V2-338.** Le tableau de bord DOUT présenter
l'historique des sessions terminées, avec score et durée, et permettre d'en
rouvrir le bilan.

**DUC-V2-339.** Les sessions abandonnées ne DOIVENT
PAS apparaître dans l'historique par défaut ; un filtre DOUT permettre de les
inclure.

## 7. Conseils contextuels

Le tableau d'accueil affiche 2 à 3 conseils calculés à partir des données :

| Condition | Conseil |
|---|---|
| Aucune session | « Commencez par une révision libre de 10 questions pour vous faire une idée. » |
| Couverture < 30 % | « Vous avez couvert X % du catalogue. Continuez par petites sessions ? » |
| Taux de réussite < 50 % | « Votre taux de réussite est de X %. Reprenez les questions que vous ratez. » |
| Série active ≥ 3 jours | « X jours d'affilée, continuez comme ça ! » |
| Aucune session depuis 7 jours | « Vous n'avez pas révisé depuis X jours. Une session courte vous remettra en route. » |

**DUC-V2-145** (alias). Le tableau d'accueil DOUT proposer au
moins un conseil contextuel calculé à partir des statistiques réelles du
candidat.

**DUC-V2-146** (alias). Un conseil ne DOUT jamais être affiché si
sa condition n'est pas remplie.

## 8. Réinitialisation

Accessible depuis l'interface : « Réinitialiser mes données ».

Effet : vide `exam_sessions`, `stats_par_question`, `quiz_en_cours`,
`questions_signalees` et `sync_queue`. **Le catalogue n'est pas touché.**

Confirmation obligatoire, listant ce qui sera effacé et ce qui sera conservé.

**DUC-V2-127** (alias). La réinitialisation des données locales
DOUT être confirmée explicitement, en listant ce qui est effacé et ce qui
est conservé.

**DUC-V2-125** (alias). La réinitialisation ne DOUT PAS
supprimer le catalogue local.

## 9. Ce qui n'est pas synchronisé

| Donnée | Synchronisée ? | Raison |
|---|---|---|
| Sessions (historique) | **Oui** | Trace d'activité, utile à l'administration |
| Statistiques par question | **Non** | Profil d'apprentissage lié à l'appareil |
| Signalements | **Oui** | Action de l'utilisateur, utile à l'administration |
| Progression / couverture | **Non** | Dérivée des statistiques |
| Série active | **Non** | Dérivée de l'historique local |

**DUC-V2-148** (alias). La synchronisation cloud DOUT porter sur les
sessions et les signalements, et ne doit porter sur aucune statistique
d'apprentissage.

---

<a id="ch-30-fonctionnel-07-authentification-et-comptes-md"></a>

# 07 — Authentification, comptes et administration

> *Chapitre `30-FONCTIONNEL/07-authentification-et-comptes.md` — fichier source : `30-FONCTIONNEL/07-authentification-et-comptes.md`.*

## 1. Principe

L'authentification est **optionnelle**. Le cœur du produit — réviser,
s'entraîner, faire un concours blanc — fonctionne sans compte. Le compte
apporte trois choses :

1. la **synchronisation cloud** des sessions et des signalements ;
2. l'accès à l'**espace d'administration** (réservé aux administrateurs) ;
3. la **persistance multi-appareils** de l'historique.

**DUC-V2-340.** L'application DOUT être pleinement
utilisable sans compte.

**DUC-V2-341.** Aucune fonctionnalité de révision ne
DOIT dépendre d'un compte.

## 2. Modes d'authentification

| Écran | Action | Effet |
|---|---|---|
| Modale de connexion | onglet « Connexion » | connexion par courriel + mot de passe |
| Modale de connexion | onglet « Inscription » | création de compte |
| Modale de connexion | lien « Mot de passe oublié ? » | réinitialisation par courriel |
| Modale de connexion | bouton « Continuer sans compte » | fermeture de la modale, usage local |

## 3. Inscription

```
inscription({ email, mot_de_passe, nom_complet }) :

  1. Valider côté client :
       - email non vide, format valide
       - mot de passe ≥ 8 caractères, contenant au moins une lettre et un chiffre
       - nom complet non vide
  2. Supabase : auth.signUp({ email, password, options: { data: { nom_complet } } })
  3. Si la confirmation par courriel est requise :
       → afficher « Un courriel de confirmation vous a été envoyé. »
       → ne pas tenter de connecter avant confirmation
  4. Si la confirmation n'est pas requise :
       → tenter une connexion automatique
  5. Après connexion réussie :
       → lire le profil (profiles)
       → si est_autorise === false :
           déconnecter et afficher « Votre compte n'est pas encore autorisé. »
       → sinon : afficher le bandeau « Connecté en tant que … »
```

**DUC-V2-342.** La validation du mot de passe DOUT exiger
au moins 8 caractères, une lettre et un chiffre.

**DUC-V2-011** (alias). Un message distinct DOUT informer
le candidat que son compte n'est pas encore autorisé, par rapport au message
d'identifiants invalides.

**DUC-V2-200** (alias). Le profil `profiles` DOIT être créé
automatiquement à l'inscription, via le déclencheur
`apres_creation_utilisateur`.

**DUC-V2-343.** L'inscription ne DOUT pas révéler
si un courriel existe déjà (codes d'erreur de Supabase neutralisés en un
message unique).

## 4. Connexion

```
connexion({ email, mot_de_passe }) :
  1. Supabase : auth.signInWithPassword
  2. En cas d'échec → message unique : « Identifiants invalides. »
  3. Lire le profil
  4. Si est_autorise === false :
       → auth.signOut()
       → message : « Votre compte n'est pas encore autorisé. »
  5. Si role === 'admin' → afficher l'accès à l'espace de gestion
  6. Synchroniser immédiatement la file d'attente locale
```

**DUC-V2-344.** Un échec d'authentification DOUT afficher un
message unique, sans révéler si le courriel ou le mot de passe est en cause.

**DUC-V2-011** (alias). Un compte non autorisé ne DOUT
jamais rester connecté.

**DUC-V2-345.** La connexion DOUT déclencher la
synchronisation de la file d'attente locale.

## 5. Réinitialisation du mot de passe

```
1. Saisie du courriel
2. Supabase : auth.resetPasswordForEmail(email, { redirectTo: <origine + '#reinitialisation'> })
3. Message : « Si un compte existe pour cette adresse, un lien a été envoyé. »
4. Au retour du lien (fragment #reinitialisation) :
     → afficher le formulaire « Nouveau mot de passe »
     → Supabase : auth.updateUser({ password })
     → message de confirmation
```

**DUC-V2-346.** La réinitialisation ne DOUT pas révéler
l'existence d'un compte.

**DUC-V2-347.** Le lien de réinitialisation DOUT rediriger
vers l'origine de l'application, avec un fragment `#reinitialisation` permettant
d'afficher le bon formulaire.

## 6. Session et rôle

Le rôle est lu depuis `profiles` et mis en cache en mémoire pour la durée de
la session navigateur.

| Rôle | Capacités |
|---|---|
| `etudiant` | Révision, sessions, signalements, synchronisation |
| `admin` | Tout ce qui précède + espace de gestion |

**DUC-V2-348.** Le rôle DOUT être relu depuis la base à chaque
changement de contexte, afin de prendre en compte une révocation sans
rechargement complet.

**DUC-V2-012** (alias). Un utilisateur non-admin DOUT voir l'espace
de gestion inaccessible, et l'interface d'administration ne DOIT pas exposer
de fonctionnalité destructive hors RLS.

## 7. Espace d'administration

### 7.1 Accès

- Le lien « Administration » n'est visible que pour `role === 'admin'`.
- L'accès direct à l'écran d'administration par URL ou par appel de fonction
  doit être refusé pour un non-admin.
- La base applique la RLS : un non-admin ne peut lire ni écrire les signalements
  ni les autres comptes.

**DUC-V2-012** (alias). Un utilisateur non-admin DOUT être refusé à
l'espace de gestion, côté client **et** côté base.

### 7.2 Indicateurs

| Indicateur | Requête |
|---|---|
| Comptes autorisés | `count(profiles where est_autorise)` |
| Candidats actifs | `count(exam_sessions where date_passage > now() - 30j, distinct user_id)` |
| Score moyen | `avg(score_total / total_questions)` sur les sessions des 24 dernières heures |
| Signalements en attente | `count(question_reports where statut = 'nouveau')` |

### 7.3 Graphique des sessions

Graphique en barres des sessions des **24 dernières heures**, par heure.

- Bibliothèque : Chart.js, **servi localement** (`assets/vendor/chart.umd.min.js`).
- Si la bibliothèque est indisponible, le graphique est remplacé par une
  **représentation textuelle** (tableau des compteurs par heure) — jamais par
  un espace vide.

**DUC-V2-349.** Le graphique des sessions DOUT couvrir les
24 dernières heures, regroupées par heure.

**DUC-V2-350.** Si la bibliothèque de graphique est
indisponible, une représentation textuelle de remplacement DOIT être affichée.

### 7.4 Table des comptes

Colonnes : nom, courriel, rôle, statut d'autorisation, sessions, dernière
activité.

Actions :
- **Rechercher** (nom ou courriel).
- **Filtrer** : tous / autorisés / en attente / actifs (session dans les
  30 derniers jours).
- **Autoriser / Désautoriser** un compte.
- **Exporter en CSV**.

**DUC-V2-351.** La table des comptes DOUT permettre la
recherche par nom ou courriel.

**DUC-V2-352.** La table des comptes DOUT permettre de filtrer
par état d'autorisation et par activité.

**DUC-V2-353.** L'export CSV DOUT produire un fichier UTF-8 **avec
BOM**, afin que les tableurs français lisent correctement les accents.

**DUC-V2-354.** Le CSV exporté DOUT échapper les caractères
qui rompent le format : virgule, point-virgule, guillemet, saut de ligne.

**DUC-V2-355.** L'export CSV DOUT être déclenché côté client, sans
exposer de clé d'API.

### 7.5 Détail d'activité d'un membre

Clic sur une ligne → panneau détaillant :
- identité du membre ;
- **50 dernières séances** (date, mode, matière, score, durée) ;
- bouton de retour.

**DUC-V2-356.** Le détail d'activité d'un membre DOUT
afficher ses 50 dernières séances.

**DUC-V2-357.** L'espace de gestion DOUT respecter la RLS : toutes les
requêtes passent par les politiques, jamais par un accès direct non filtré.

## 8. Présence d'une configuration cloud

Le client Supabase est initialisé à partir de la configuration runtime
chargée au démarrage, décrite en [`00-VISION/03-decisions-architecturales.md`](#ch-00-vision-03-decisions-architecturales-md)
§D13 :

```js
window.__DUC_CONFIG__ = {
  version: "2.0.0",
  env: "production",
  supabaseUrl: "https://<projet>.supabase.co",
  supabaseAnonKey: "sb_publishable_…"
};
```

Ce fichier `config.js` est un script classique chargé par `index.html`
**avant** le point d'entrée de l'application : la configuration est donc
disponible de façon synchrone, sans requête réseau ni étape de build.

Si `supabaseUrl` ou `supabaseAnonKey` est absent ou vide, l'application
démarre **sans** fonction cloud : pas de connexion, pas de synchronisation,
pas d'espace de gestion. Un bandeau l'indique.

**DUC-V2-358.** L'application DOUT démarrer sans
configuration cloud, avec un bandeau explicite indiquant que les fonctions en
ligne sont indisponibles.

**DUC-V2-359.** La clé publique Supabase ne DOUT jamais
être confondue avec une clé secrète ; elle est destinée à être exposée.

**DUC-V2-413.** Le mode cloud ne DOUT être activé que si la configuration
runtime fournit une URL Supabase et une clé `anon` toutes deux valides ; une
configuration absente, incomplète ou mal formée DOIT conduire au mode local
seul, sans erreur bloquante au démarrage.

**DUC-V2-414.** La configuration runtime DOIT être lisible par un humain
depuis un seul fichier, sans dépendre du build, d'un bundler ni d'un
fichier de variables d'environnement compilé.

## 9. Cycle de vie de la session d'authentification

| Événement | Action |
|---|---|
| Démarrage de l'application | Restaurer la session Supabase si existante |
| Onglet actif | Rafraîchir le profil toutes les 5 minutes |
| Onglet masqué | Suspendre le rafraîchissement |
| Onglet visible | Rafraîchir immédiatement le profil et le rôle |
| Déconnexion | Vider le cache du rôle, conserver les données locales |

**DUC-V2-360.** Le profil et le rôle DOIVENT
être rafraîchis à chaque retour au premier plan, afin de prendre en compte
une modification d'autorisation ou de rôle.

## 10. Sécurité du client

| Règle | Mise en œuvre |
|---|---|
| Ne jamais stocker de clé secrète | Seule la clé `anon` est utilisée |
| Ne jamais faire confiance au client pour l'autorisation | La RLS fait autorité |
| Échapper tout contenu inséré dans le DOM | `textContent` plutôt que `innerHTML` pour les données |
| Ne pas journaliser de données personnelles | Aucune donnée de profil dans la console |
| Déconnexion sur changement de compte | `signOut` avant `signIn` si un compte est présent |

**DUC-V2-361.** Aucun contenu provenant du catalogue ou
de la base ne DOUT être inséré via `innerHTML` sans échappement.

**DUC-V2-362.** Les jetons d'authentification ne
DOIVENT PAS être journalisés dans la console.

---

<a id="ch-30-fonctionnel-08-parcours-specialite-md"></a>

# 08 — Parcours de spécialité « Ingénieur en application de l'énergie »

> *Chapitre `30-FONCTIONNEL/08-parcours-specialite.md` — fichier source : `30-FONCTIONNEL/08-parcours-specialite.md`.*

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

Détail dans [`50-CONTENU/01-chaine-production.md`](#ch-50-contenu-01-chaine-production-md) et
[`50-CONTENU/03-regles-validation.md`](#ch-50-contenu-03-regles-validation-md).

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

---

<a id="ch-30-fonctionnel-09-signalements-et-suivi-md"></a>

# 09 — Signalements et suivi administratif

> *Chapitre `30-FONCTIONNEL/09-signalements-et-suivi.md` — fichier source : `30-FONCTIONNEL/09-signalements-et-suivi.md`.*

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

---

<a id="ch-30-fonctionnel-10-synchronisation-cloud-md"></a>

# 10 — Synchronisation cloud

> *Chapitre `30-FONCTIONNEL/10-synchronisation-cloud.md` — fichier source : `30-FONCTIONNEL/10-synchronisation-cloud.md`.*

## 1. Principe

La synchronisation est **différée, asynchrone et idempotente**. Elle ne
bloque jamais l'expérience du candidat.

```
Action utilisateur
   ↓
Écriture locale IndexedDB        ← toujours, immédiatement
   ↓
Ajout à sync_queue                ← toujours, immédiatement
   ↓
(plus tard) vidage de sync_queue  ← si en ligne et authentifié
   ↓
Upsert côté Supabase              ← idempotent
   ↓
Marquage « synchronisé »          ← local
```

**DUC-V2-010** (alias). Toute action synchronisable DOUT être
persistée localement avant toute tentative de synchronisation.

**DUC-V2-395.** L'absence de réseau ou de compte ne
DOUT produire aucune erreur visible ni aucune perte de données.

## 2. File d'attente

Table `sync_queue` (voir `20-MODELE-DONNEES/05` §2.3).

| Type | Charge utile | Cible |
|---|---|---|
| `session` | `{ local_session_id, mode, matiere, epreuve_id, specialite, score_total, total_questions, duree_secondes, date_passage }` | `exam_sessions` |
| `signalement` | `{ question_id, commentaire, motif, date_signalement }` | `question_reports` |

**DUC-V2-396.** La file d'attente DOUT être ordonnée par
horodatage d'insertion.

**DUC-V2-114** (alias). Un échec de synchronisation ne DOUT pas
bloquer les éléments suivants.

**DUC-V2-397.** Un élément ayant échoué plus de 10 fois doit
être marqué `echec` et retiré de la file active, sans être perdu : il reste
consultable dans l'historique local.

## 3. Vidage de la file

```
synchroniserDonnees() :

  1. Si pas de réseau → return (la file reste intacte)
  2. Si pas de session authentifiée → return
  3. Si une synchronisation est déjà en cours → return (pas de parallélisme)
  4. Pour chaque élément de la file, dans l'ordre :
       a. envoyer
       b. succès → marquer 'envoye', puis supprimer l'élément
       c. échec → incrémenter tentatives, enregistrer l'erreur, passer au suivant
  5. Mettre à jour le badge de synchronisation
```

**DUC-V2-398.** La synchronisation ne DOUT jamais
s'exécuter en parallèle avec elle-même.

**DUC-V2-399.** La synchronisation DOIT être déclenchée
automatiquement au retour du réseau (`online`), à la connexion d'un compte, et
après chaque session terminée.

**DUC-V2-400.** La synchronisation DOIT pouvoir être déclenchée
manuellement depuis l'en-tête.

## 4. Idempotence

La clé d'idempotence est `local_session_id` pour les sessions, et
`(user_id, question_id)` pour les signalements.

Côté base :

```sql
constraint unique_user_local_session unique (user_id, local_session_id)
constraint unique_user_question unique (user_id, question_id)
```

Le client utilise `upsert` sur ces clés.

**DUC-V2-401.** La synchronisation d'une session déjà
synchronisée ne DOUT créer aucune seconde ligne.

**DUC-V2-402.** La synchronisation d'un signalement
déjà synchronisé ne DOUT créer aucune seconde ligne.

**DUC-V2-403.** Le client DOUT utiliser `upsert` sur les clés
d'idempotence, et non `insert`.

## 5. Gestion des erreurs

| Erreur | Traitement |
|---|---|
| Réseau indisponible | Stopper, laisser la file intacte |
| 401 (session expirée) | Marquer la session cloud comme expirée, inviter à se reconnecter, **ne pas perdre** la file |
| 403 (non autorisé) | Marquer l'élément en `echec`, message « Compte non autorisé » |
| 409 (conflit d'unicité) | Considérer la synchronisation comme réussie (déjà synchronisé) |
| 5xx | Réessayer au prochain cycle, incrémenter `tentatives` |
| Erreur de schéma (400) | Marquer l'élément en `echec` avec le message, le signaler dans l'interface |

**DUC-V2-404.** Une erreur 401 ne DOUT PAS provoquer la
perte de la file d'attente.

**DUC-V2-405.** Une erreur 409 DOIT être traitée comme une
synchronisation réussie, puisque la donnée est déjà présente.

**DUC-V2-406.** Toute erreur de synchronisation DOIT être
visible dans l'interface (badge d'état), sans être bloquante.

## 6. Badge d'état de synchronisation

L'en-tête affiche un badge :

| État | Affichage |
|---|---|
| Hors ligne | `Hors ligne` + icône, classe `.hors-ligne` |
| En ligne, non connecté | `Local` + icône |
| En ligne, connecté, file vide | `Synchronisé` + coche |
| En ligne, connecté, file non vide | `Synchronisation…` + spinner |
| Erreur | `Sync à vérifier` + point d'exclamation |

**DUC-V2-407.** L'en-tête DOUT afficher l'état de synchronisation
courant.

**DUC-V2-408.** L'état « hors ligne » DOUT être
distinguable visuellement de l'état « local ».

## 7. Conflit entre appareils

Deux appareils peuvent synchroniser des sessions distinctes : pas de
conflit, car `local_session_id` est différent.

Un même appareil réinitialisé et réutilisé peut répliquer des `local_session_id`
identiques : l'`upsert` écrase la ligne existante, ce qui est le comportement
voulu (même session, mêmes données).

Les statistiques d'apprentissage ne sont pas synchronisées : aucun conflit
possible.

**DUC-V2-409.** La synchronisation entre deux appareils ne
DOUT pas générer de conflit sur les sessions.

**DUC-V2-410.** Le rattachement d'un candidat à
un compte sur un second appareil ne DOUT pas écraser ses statistiques
locales.

## 8. Volume et performance

| Élément | Volume attendu |
|---|---|
| Session | ~600 octets JSON |
| Signalement | ~300 octets JSON |
| File après 1 an d'usage modéré | ~200 entrées |

**DUC-V2-411.** La file d'attente DOUT être purgée des éléments
envoyés, afin de ne pas croître indéfiniment.

**DUC-V2-412.** La synchronisation ne DOUT PAS s'exécuter
pendant une session de quiz en cours, afin de ne pas perturber le
chronomètre.

## 9. Limitation assumée

**Les statistiques d'apprentissage ne suivent pas le candidat d'un appareil à
l'autre.** Un candidat qui révise sur téléphone puis sur ordinateur verra sa
couverture repartir de zéro sur le second appareil.

C'est un choix : synchroniser des compteurs incrémentaux Offline-First
introduit des conflits_currents difficiles à résoudre et sans bénéfice
pédagogique fort. Le sujet est documenté ici pour que la décision soit
explicite et révisable.

**DUC-V2-147** (alias). Les statistiques d'apprentissage ne
DOIVENT pas être synchronisées vers le cloud.

---

<a id="ch-40-interface-01-design-system-md"></a>

# 01 — Design system

> *Chapitre `40-INTERFACE/01-design-system.md` — fichier source : `40-INTERFACE/01-design-system.md`.*

## 1. Identité

La direction artistique de la V1 est **conservée à l'identique**. Elle est
cohérente, lisible et distinctive. La V2 ne la redessine pas : elle la
découpe proprement en fichiers et en tokens.

**Référence :** « forestier et archival » — fond papier, en-tête vert forêt
profond, accents argile et laiton, typographie à empattement pour les titres
et sans empattement pour l'interface.

## 2. Tokens

Extraits de `style.css` (V1) et reproduits à l'identique dans
`assets/styles/tokens.css`.

### 2.1 Couleurs

```css
:root {
  /* Forêt — structure, en-tête, actions primaires */
  --forest:       #183b32;
  --forest-deep:  #102b25;
  --forest-mid:   #315b4e;
  --forest-soft:  #e9eee8;

  /* Argile — accents, alertes douces */
  --clay:         #a85840;
  --clay-soft:    #f4e9e2;

  /* Laiton — détails, index, ornements */
  --brass:        #c4a36a;

  /* Papier — fonds */
  --paper:        #f4f2ea;
  --paper-deep:   #ebe8dc;
  --surface:      #fffefa;
  --surface-muted:#f8f7f1;

  /* Encre — texte */
  --ink:          #202a25;
  --ink-soft:     #58645c;
  --ink-muted:    #818981;

  /* Traits */
  --line:         #dedfd6;
  --line-strong:  #c8cec3;

  /* États */
  --success:      #2c714e;
  --success-soft: #e9f3eb;
  --warning:      #896322;
  --warning-soft: #f8f0df;
  --danger:       #a34840;
  --danger-soft:  #f8eae7;

  /* Ombres */
  --shadow-soft:  0 12px 32px rgba(29, 44, 36, .06);
  --shadow-card:  0 3px 12px rgba(29, 44, 36, .045);

  /* Formes */
  --radius:   16px;
  --page-width: 1240px;
}
```

**DUC-V2-461.** Les tokens de couleur de la V1 DOIVENT être
reproduits à l'identique.

**DUC-V2-462.** Aucun composant ne DOUT utiliser une
couleur littérale hors tokens, à l'exception des valeurs de la V1 qui n'ont
pas de token (documentées en §6).

### 2.2 Typographie

| Usage | Police | Charge |
|---|---|---|
| Titres, chiffres clés, mentions | `Georgia, "Times New Roman", serif` | police système |
| Interface, corps de texte | `Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` | Google Fonts, avec repli système |

Le fichier V1 ne déclare **pas** de `@import` Google Fonts : le nom `Inter`
est référencé mais la police n'est chargée que si l'environnement la fournit.
**La V2 charge réellement Inter** via `<link>` avec `preconnect`, et conserve
la pile système en repli.

**DUC-V2-463.** La V2 DOIT charger la police Inter avec
un repli système fonctionnel, et ne DOIT pas devenir inutilisable si la
police est absente.

**DUC-V2-464.** Les titres DOIVENT utiliser la pile serif
(Georgia).

### 2.3 Échelle typographique

| Rôle | Taille | Interligne |
|---|---|---|
| Titre héros | `clamp(2.15rem, 4vw, 3.35rem)` | 1.08 |
| Titre de section | `clamp(1.45rem, 2.4vw, 1.95rem)` | 1.15 |
| Titre de carte | `1.55rem` | 1.15 |
| Titre de bloc | `1.25rem` | 1.25 |
| Chiffre clé | `1.72rem` | 1.1 |
| Corps | `1rem` | 1.6 |
| Texte secondaire | `0.9rem` | 1.5 |
| Légende | `0.88rem` | 1.5 |
| Index / ornement | `0.72rem` italique | 1 |

`text-wrap: balance` est utilisé sur les titres.

### 2.4 Espacements

Base de 4 px : `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80`.

### 2.5 Rayons

| Élément | Rayon |
|---|---|
| Carte | `16px` (`--radius`) |
| Bouton | `5px 15px 5px 15px` (angle asymétrique, signature de la V1) |
| Champ de formulaire | `8px` |
| Badge | `999px` |
| Pastille d'index | `50%` |

**DUC-V2-465.** Le rayon asymétrique `5px 15px 5px 15px` des
boutons DOIT être conservé : c'est un élément signature de l'interface V1.

### 2.6 Ombres

| Usage | Valeur |
|---|---|
| Carte | `--shadow-card` |
| Élément flottant, modale | `--shadow-soft` |

## 3. Structure de `assets/styles/`

| Fichier | Contenu |
|---|---|
| `tokens.css` | Les blocs `:root` ci-dessus |
| `base.css` | Reset, `body`, liens, focus, `.cache`, `.sr-only`, scrollbar |
| `layout.css` | En-tête, conteneur, écrans, barre latérale, pied de page |
| `composants.css` | Boutons, cartes, champs, badges, tableaux, modales, toasts |
| `ecran-accueil.css` | Héros, statistiques, progression, modes, parcours, aide, historique |
| `ecran-session.css` | Chronomètre, question, propositions, explication |
| `ecran-bilan.css` | Score, mention, correction détaillée |
| `ecran-admin.css` | KPI, graphique, tables, modales d'administration |
| `responsive.css` | Points de rupture et `prefers-reduced-motion` |

**DUC-V2-466.** La feuille de style V1 (1 378 lignes) DOUT être
découpée en ces 9 fichiers, sans perte de règle.

**DUC-V2-467.** L'ordre d'import CSS DOUT être : tokens →
base → layout → composants → écrans → responsive.

## 4. Classes utilitaires

| Classe | Rôle |
|---|---|
| `.cache` | Masque un élément (`display: none`) |
| `.sr-only` | Visible au lecteur d'écran, invisible à l'œil |
| `.actif` | État actif d'un onglet ou d'un bouton |
| `.desactive` | État désactivé |
| `.modale-ouverte` | Verrouille le défilement du corps |
| `.badge-*` | Variantes de badges (`succes`, `alerte`, `danger`, `neutre`) |

**DUC-V2-468.** Le masquage des écrans DOUT passer par la classe
`.cache`, et non par `display: none` inline, afin que les transitions restent
possibles.

## 5. Points de rupture

La V1 déclare 13 blocs `@media` avec des seuils incohérents : 480, 560,
600, 720, 768, 820, 960, 1 050 px. La V2 **harmonise** autour de 4 seuils :

| Seuil | Nom | Adaptation |
|---|---|---|
| 1 024 px | `lg` | Bureau large : grille 4 colonnes, barre latérale visible |
| 768 px | `md` | Tablette : grille 2 colonnes, barre latérale masquée |
| 560 px | `sm` | Mobile : tout en 1 colonne, navigation par bouton |
| 400 px | `xs` | Petits mobiles : réduction des marges, typographie réduite |

**DUC-V2-469.** La V2 ne DOUT utiliser que les seuils 400,
560, 768 et 1 024 px.

**DUC-V2-470.** Aucun style ne DOUT être redéfini par une
media query située après une couche de refonte qui le surchargeait en V1 : le
découpage V2 place `responsive.css` en dernier.

## 6. Exceptions documentées

Trois valeurs littérales de la V1 n'ont pas de token et sont conservées telles
quelles :

| Valeur | Usage |
|---|---|
| `#fffdf5` | Texte du titre héros sur fond forêt |
| `#f7efd9` | Marque de l'emblème |
| `rgba(255, 251, 236, .78)` | Sous-titre du héros |

**DUC-V2-471.** Ces trois exceptions DOIVENT être
documentées si elles sont conservées, ou converties en tokens.

## 7. Animations

| Animation | Durée | Courbe |
|---|---|---|
| Apparition d'un écran | 220 ms | `cubic-bezier(.2,.7,.3,1)` |
| Survol d'un bouton | 120 ms | `ease-out` |
| Ouverture de modale | 180 ms | `ease-out` |
| Barre de progression | 400 ms | `ease-out` |

**DUC-V2-285** (alias). Les animations DOIVENT être désactivées sous
`prefers-reduced-motion: reduce`.

## 8. Contrôle du contraste

| Paire | Contraste | Verdict |
|---|---|---|
| `--ink` (#202a25) sur `--paper` (#f4f2ea) | ≈ 13:1 | ✓ |
| `--ink-soft` (#58645c) sur `--surface` (#fffefa) | ≈ 6,4:1 | ✓ |
| `--ink-muted` (#818981) sur `--surface` | ≈ 3,4:1 | ⚠ usage non textuel seulement |
| `--paper` sur `--forest-deep` (#102b25) | ≈ 13:1 | ✓ |
| `--brass` (#c4a36a) sur `--forest-deep` | ≈ 6,1:1 | ✓ |
| `--danger` (#a34840) sur `--surface` | ≈ 5,6:1 | ✓ |
| `--success` (#2c714e) sur `--surface` | ≈ 5,3:1 | ✓ |

**DUC-V2-472.** Le texte informatif DOUT respecter un contraste
d'au moins 4,5:1. `--ink-muted` est réservé aux éléments non textuels
(icônes, ornements) ou aux textes ≥ 18 px semi-grands.

## 9. Direction artistique appliquée aux 4 écrans

| Écran | Traitement dominant |
|---|---|
| Accueil | Fond papier, en-tête vert profond, héros en aplat vert avec emblème laiton, cartes blanches à ombre douce |
| Session | Fond papier, question sur carte blanche, propositions en lignes alternées, chronomètre en pastille |
| Bilan | Score en grand chiffre serif, mention colorée, correction en accordion à bordure gauche verte ou rouge |
| Administration | Plus dense, fond `paper-deep`, tableaux à lignes fines, KPI en tuiles |

**DUC-V2-473.** L'interface d'administration DOUT être
visuellement distincte de l'espace candidat, tout en partageant le même design
system.

---

<a id="ch-40-interface-02-composants-md"></a>

# 02 — Composants

> *Chapitre `40-INTERFACE/02-composants.md` — fichier source : `40-INTERFACE/02-composants.md`.*

## 1. Catalogue des composants

| Composant | Sélecteur | Usage |
|---|---|---|
| Bouton primaire | `.btn-primaire` | Action principale d'un écran |
| Bouton secondaire | `.btn-secondaire` | Action alternative |
| Bouton discret | `.btn-discret` | Action tertiaire, navigation secondaire |
| Bouton icône | `.btn-icone` | Ouvrir un menu, fermer une modale |
| Carte | `.carte` | Conteneur de contenu |
| Carte action | `.carte-action` | Les 3 modes, cliquable |
| Champ | `.champ` | Saisie texte |
| Champ select | `.champ select` | Sélecteur de matière, de longueur |
| Case à cocher | `.case` | Option Leitner |
| Badge | `.badge` + variante | État, matière, statut |
| Tuile statistique | `.stat-chiffre` + carte | Les 4 indicateurs rapides |
| Barre de progression | `.barre` + `.barre-remplissage` | Couverture du catalogue, progression de session |
| Pastille de chronomètre | `.chrono` | Temps restant |
| Proposition | `.option` | Une proposition de réponse |
| Accordéon | `.item-correction` | Entrée de correction détaillée |
| Modale | `.modale` + `.modale-contenu` | Dialogues |
| Tableau | `.tableau` | Comptes, signalements, historique |
| Pastille de notification | `.badge-notif` | Nombre de signalements en attente |
| Toasts | `.toast` | Messages éphémères |
| Bandeau | `.alerte` + variante | Information, avertissement, erreur |

**DUC-V2-474.** Les composants listés ci-dessus DOIVENT
exister et être utilisés de façon cohérente sur les quatre écrans.

**DUC-V2-475.** Un composant de bouton DOIT avoir un état
`:hover`, un état `:focus-visible` et un état `:disabled` visuellement
distincts.

## 2. Boutons

```html
<button class="btn-primaire" type="button">Commencer le concours blanc</button>
```

| Variante | Fond | Texte | Usage |
|---|---|---|---|
| `.btn-primaire` | `--forest` | `--paper` | Action principale unique par écran |
| `.btn-secondaire` | transparent, bordure `--line-strong` | `--forest` | Action alternative |
| `.btn-discret` | transparent | `--ink-soft` | Lien-like (retour, annuler) |
| `.btn-icone` | transparent | `--forest` | Bouton carré, menu, fermeture |

**Règles :**
- Un seul bouton primaire visible par écran.
- Le libellé est un verbe d'action : « Commencer », « Démarrer », « Envoyer ».
- Un bouton désactivé porte l'attribut `disabled` **et** une infobulle
  expliquant pourquoi.

**DUC-V2-476.** Un bouton désactivé DOUT expliquer
la raison de la désactivation dans un texte adjacent.

**DUC-V2-477.** Le libellé d'un bouton principal DOIT être
un verbe d'action.

## 3. Cartes

```html
<article class="carte">
  <h3 class="carte-title">…</h3>
  <p>…</p>
</article>
```

- Fond `--surface`, bordure `1px solid var(--line)`, rayon `--radius`,
  ombre `--shadow-card`.
- Les `.carte-action` sont des `<button>` ou des `<a>` entiers, avec un focus
  visible sur toute la surface.

**DUC-V2-478.** Une carte actionnable DOIT être un élément
natif (`<button>` ou `<a>`), afin d'être atteignable au clavier.

## 4. Champs de formulaire

```html
<label class="champ-label" for="select-matiere-libre">Matière</label>
<select class="champ" id="select-matiere-libre">…</select>
```

| Règle | Détail |
|---|---|
| Libellé | `<label for>` explicite, jamais un placeholder |
| Erreur | Message sous le champ, `role="alert"`, bordure `--danger` |
| Obligatoire | `aria-required="true"` + mention « (obligatoire) » |
| Désactivé | `disabled` + `aria-disabled="true"` |

**DUC-V2-479.** Chaque champ de formulaire DOIT avoir un libellé
associé par `for` / `id`.

**DUC-V2-480.** Les messages d'erreur de formulaire DOIVENT
être associés au champ et annoncés.

## 5. Badges

| Variante | Fond | Texte |
|---|---|---|
| `.badge-succes` | `--success-soft` | `--success` |
| `.badge-alerte` | `--warning-soft` | `--warning` |
| `.badge-danger` | `--danger-soft` | `--danger` |
| `.badge-neutre` | `--forest-soft` | `--forest` |
| `.badge-brass` | transparent, bordure brass | `--brass` |

Usage : état d'un domaine du parcours (`Prêt`, `En préparation`), statut
d'un signalement (`À traiter`, `Corrigé`, `Non retenu`), mode d'une session.

**DUC-V2-481.** Le statut d'un domaine dans le parcours
DOUT être signalé par un badge, en plus d'un texte.

## 6. Bandeaux

```html
<div class="alerte alerte-info" role="status">…</div>
```

| Variante | Usage |
|---|---|
| `.alerte-info` | Information neutre (hors-ligne, reprise) |
| `.alerte-alerte` | Avertissement (compte non autorisé, quota) |
| `.alerte-danger` | Erreur bloquante |
| `.alerte-succes` | Confirmation d'action |

**DUC-V2-482.** Les bandeaux informatifs DOIVENT utiliser
`role="status"`, et les bandeaux d'erreur `role="alert"`.

## 7. Modales

```html
<div class="modale cache" id="modal-signalement" role="dialog"
     aria-modal="true" aria-labelledby="signalement-titre">
  <div class="modale-contenu">…</div>
</div>
```

Comportement :
- ouverture : focus sur le premier élément interactif ;
- `Échap` : fermeture ;
- clic sur l'arrière-plan : fermeture ;
- focus piégé à l'intérieur ;
- à la fermeture : restitution du focus à l'élément déclencheur ;
- `overflow: hidden` sur `body` pendant l'ouverture.

**DUC-V2-266** (alias). Une modale DOUT piéger le focus et le lui
restituer à la fermeture.

**DUC-V2-483.** Une modale DOUT pouvoir être fermée par la
touche `Échap`.

## 8. Tableaux

```html
<table class="tableau">
  <thead><tr><th scope="col">…</th></tr></thead>
  <tbody><tr><td>…</td></tr></tbody>
</table>
```

- `<th scope="col">` obligatoire.
- Ligne survolée : fond `--surface-muted`.
- Sur mobile : conteneur `overflow-x: auto`.

**DUC-V2-484.** Les en-têtes de colonne DOIVENT porter `scope="col"`.

**DUC-V2-283** (alias). Les tableaux DOIVENT être défilables
horizontalement sur mobile.

## 9. Tuiles statistiques

```html
<div class="carte stat">
  <span class="stat-index">01</span>
  <strong class="stat-chiffre">412</strong>
  <span class="stat-label">Questions étudiées</span>
  <span class="stat-symbol">◈</span>
</div>
```

- Chiffre en serif, 1,72 rem, `font-variant-numeric: tabular-nums`.
- Index en italique laiton.
- Symbole décoratif en bas à droite.

**DUC-V2-485.** Les chiffres des tuiles DOIVENT utiliser
des chiffres tabulaires, pour éviter le décalage au changement de valeur.

## 10. Chronomètre

```html
<div id="chrono-container" class="chrono">
  <span id="chrono-temps">42:17</span>
</div>
```

- Pastille à fond `--forest-deep`, texte `--paper`, chiffres tabulaires.
- Passage en `--danger` sous 5 minutes.
- Masqué (`.cache`) en révision libre.

**DUC-V2-313** (alias). Le chronomètre DOUT passer en état d'alerte
visuelle sous 5 minutes restantes.

## 11. Propositions

```html
<ul id="liste-options" class="options">
  <li><button class="option" data-index="0" aria-pressed="false">
    <span class="option-lettre">A</span>
    <span class="option-texte">…</span>
  </button></li>
  …
</ul>
```

États : `vide`, `selectionnee`, `correcte` (vert), `incorrecte` (rouge),
`revelee` (affichée après correction).

**DUC-V2-486.** Les propositions DOIVENT être des `<button>` avec
`aria-pressed` reflétant l'état de sélection.

**DUC-V2-487.** Après correction immédiate, la bonne
réponse DOUT être identifiée visuellement **et** annoncée dans le texte de
l'explication.

## 12. Correction détaillée

```html
<div class="item-correction correcte">
  <div class="correction-titre">Q12. …</div>
  <div class="correction-resultat">Votre réponse : B ❌ | Bonne réponse : A, C</div>
  <div class="correction-explication">Explication : …</div>
</div>
```

Bordure gauche de 5 px : `--success` si juste, `--danger` si fausse.

**DUC-V2-488.** Chaque entrée de correction DOUT signaler
visuellement la justesse par une bordure gauche colorée.

## 13. Toasts

Messages éphémères (3 s) en bas à droite : « Session synchronisée »,
« Signalement envoyé », « Copié dans le presse-papier ».

```html
<div class="toast toast-succes" role="status">…</div>
```

**DUC-V2-489.** Les messages éphémères ne DOIVENT
pas remplacer un message d'erreur persistant.

## 14. Graphique d'administration

Chart.js, barres, 24 points (une par heure).

- Couleurs : `--forest-mid` pour les barres, `--brass` pour la barre mise en
  avant.
- Axe des abscisses : `00h`, `01h`, … `23h`.
- Si Chart.js est indisponible : remplacer par un tableau HTML
  (`#admin-chart-empty`).

**DUC-V2-350** (alias). Le graphique DOUT avoir une alternative
textuelle fonctionnelle.

## 15. Export CSV

Généré côté client, BOM UTF-8, séparateur `;` (convention francophone
Excel), échappement des `"` par doublement.

**DUC-V2-490.** Le CSV exporté DOUT être encodé en UTF-8 avec BOM
et utiliser le point-virgule comme séparateur.

---

<a id="ch-40-interface-03-responsive-et-accessibilite-md"></a>

# 03 — Responsive et accessibilité

> *Chapitre `40-INTERFACE/03-responsive-et-accessibilite.md` — fichier source : `40-INTERFACE/03-responsive-et-accessibilite.md`.*

## 1. Grilles

| Grille | Colonnes | Écart |
|---|---|---|
| Statistiques rapides | 4 | 16 px |
| Cartes de mode | 3 | 20 px |
| Domaines du parcours | 4 (3 en tablette) | 16 px |
| Tableaux admin | pleine largeur | — |

**DUC-V2-491.** La grille des statistiques rapides DOIT passer à
2 colonnes sous 768 px et à 1 colonne sous 560 px.

**DUC-V2-492.** La grille des domaines du parcours DOUT se
réorganiser sans perte d'information, quel que soit le nombre de domaines.

## 2. Comportement par palier

### ≥ 1 024 px — Bureau

- Barre latérale (si présente) visible en permanence.
- Grilles 3 et 4 colonnes.
- Conteneur limité à `--page-width` (1 240 px), centré.
- Tableaux d'administration en pleine largeur.

### 768 – 1 023 px — Tablette

- Grilles 2 colonnes.
- Barre latérale masquée, remplacée par un bouton menu.
- Tableaux défilables horizontalement.
- Cartes de mode sur 2 colonnes, la troisième occupant toute la largeur.

### 560 – 767 px — Mobile large

- Grilles 1 colonne (statistiques sur 2).
- Navigation par bouton `#btn-menu-actions`.
- Chronomètre compact.
- Modales à 90 % de largeur, défilement interne.

### < 560 px — Mobile

- Tout sur 1 colonne.
- Marges latérales réduites à 16 px.
- Boutons pleine largeur dans les flow actions.
- Tuiles de statistiques sur 2 colonnes.
- Sélecteurs à largeur 100 %.

### < 400 px — Petit mobile

- Typographie réduite d'un cran sur les valeurs `clamp()`.
- Chiffres clés à 1,4 rem.

**DUC-V2-281** (alias). L'interface ne DOUT produire aucun débordement
horizontal entre 320 px et 1 924 px de largeur.

**DUC-V2-282** (alias). Tout élément interactif DOIT avoir une cible
tactile d'au moins 44 × 44 px sur les paliers mobiles.

**DUC-V2-493.** La navigation principale DOUT rester accessible
sur mobile par un bouton dédié.

## 3. Accessibilité

### 3.1 Contraste

Voir `01-design-system.md` §8.

**DUC-V2-472** (alias). Le texte informatif DOIT respecter un contraste
d'au moins 4,5:1 sur son fond.

### 3.2 Focus

```css
:focus-visible {
  outline: 2px solid var(--forest);
  outline-offset: 2px;
  border-radius: 4px;
}
```

- L'outline n'est **jamais** supprimé (`outline: none` sans remplacement est
  interdit).
- `:focus-visible` est préféré à `:focus` pour éviter l'anneau au clic
  souris.

**DUC-V2-494.** Le style de focus visible ne DOUT jamais être
supprimé.

### 3.3 Structure

- Un seul `<h1>` par écran.
- Hiérarchie de titres continue (h1 → h2 → h3), sans saut de niveau.
- Les sections ont une `<section aria-labelledby="…">`.
- Les listes de propositions sont des `<ul>`.

**DUC-V2-495.** Chaque écran ne DOUT avoir qu'un seul `<h1>`.

**DUC-V2-496.** La hiérarchie des titres ne DOUT pas sauter de
niveau.

### 3.4 Zones live

| Zone | Attribut | Contenu |
|---|---|---|
| Compteur de questions | `aria-live="polite"` | « Question 7 sur 40 » |
| Score du bilan | `aria-live="polite"` | « 12 bonnes réponses sur 40 » |
| État de synchronisation | `aria-live="polite"` | « Synchronisé » |
| Message de validation | `aria-live="assertive"` | « Réponse enregistrée » |
| Erreur de formulaire | `role="alert"` | message |

**DUC-V2-284** (alias). Le compteur de questions DOIT être annoncé par
un lecteur d'écran à chaque changement.

**DUC-V2-480** (alias). Les messages d'erreur DOIVENT être annoncés de
façon interruptive.

### 3.5 Contrôle des propositions

Les propositions sont des boutons à bascule :
`aria-pressed="false"` → `aria-pressed="true"`.

**DUC-V2-486** (alias). L'état de sélection d'une proposition DOIT être
exposé par `aria-pressed`.

### 3.6 Mouvement

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
```

**DUC-V2-285** (alias). Sous `prefers-reduced-motion: reduce`, toutes
les animations et transitions DOIVENT être désactivées.

### 3.7 Images et décorations

- `icon.svg` est le seul visuel applicatif.
- Tout élément purement décoratif porte `aria-hidden="true"`.
- Le logo porte un texte alternatif.

**DUC-V2-497.** Tout élément décoratif DOUT porter
`aria-hidden="true"`.

## 4. Tests d'accessibilité à automatiser

| Test | Méthode |
|---|---|
| Hiérarchie des titres | Analyse statique du DOM rendu (jsdom) |
| `for`/`id` de chaque champ | Analyse statique |
| `aria-pressed` des propositions | Test DOM après sélection |
| Un seul `h1` par écran | Test DOM par écran |
| Contraste | Calcul WCAG sur les paires de tokens du §8 |
| `alt` des images | Analyse statique |

**DUC-V2-498.** Les tests d'accessibilité DOIVENT
être exécutables sans navigateur.

## 5. Navigation clavier

Ordre de tabulation attendu sur l'écran d'accueil :

1. Lien d'évitement « Aller au contenu principal »
2. Bouton de menu (mobile)
3. Badge réseau (non focusable)
4. Bouton connexion
5. Bouton administration (si admin)
6. Bouton de synchronisation
7. Lien « Reprendre » (si session en cours)
8. Cartes de mode, dans l'ordre
9. Sélecteurs de matière et de longueur
10. Case Leitner
11. Domaines du parcours
12. Bouton du concours de spécialité
13. Historique des sessions
14. Liens de pied de page

**DUC-V2-499.** Un lien d'évitement vers le contenu principal
DOUT être la première cible focusable de la page.

**DUC-V2-500.** L'ordre de tabulation ne DOUT pas être
perturbé par des éléments à `tabindex` positif.

## 6. Mode hors-ligne et accessibilité réseau

Le badge réseau `#badge-reseau` doit être lisible par un lecteur d'écran :

```html
<span id="badge-reseau" role="status" aria-live="polite">
  <span aria-hidden="true">◈</span> En ligne
</span>
```

**DUC-V2-501.** L'état du réseau DOIT être exposé par une
région live, et l'icône seule ne doit pas porter l'information.

---

<a id="ch-50-contenu-01-chaine-production-md"></a>

# 01 — Chaîne de production du contenu

> *Chapitre `50-CONTENU/01-chaine-production.md` — fichier source : `50-CONTENU/01-chaine-production.md`.*

## 1. Vue d'ensemble

```
┌───────────────────────────────────────────────────────────────────┐
│  ÉTAPE 1 — PRODUCTION (hors plateforme)                          │
│  Outil de génération externe + prompt ultime                     │
│  Sortie : JSON, 20 questions, 1 domaine                          │
└────────────────────────────┬──────────────────────────────────────┘
                             │  copie manuelle du fichier
                             ▼
┌───────────────────────────────────────────────────────────────────┐
│  ÉTAPE 2 — CONTRÔLE AUTOMATIQUE                                  │
│  outils/duc_cli.py controler <lot>                                │
│  Sortie : rapport erreurs / avertissements + verdict             │
└────────────────────────────┬──────────────────────────────────────┘
                             │  si REFUSÉ → retour à l'étape 1
                             ▼
┌───────────────────────────────────────────────────────────────────┐
│  ÉTAPE 3 — RELECTURE PÉDAGOGIQUE (humaine)                       │
│  Checklist de 50-CONTENU/03 §10                                  │
│  Sortie : lot annoté "relu OK"                                   │
└────────────────────────────┬──────────────────────────────────────┘
                             ▼
┌───────────────────────────────────────────────────────────────────┐
│  ÉTAPE 4 — INTÉGRATION                                            │
│  outils/duc_cli.py importer <lot> --relue                         │
│  Écriture atomique + archivage du lot                             │
└────────────────────────────┬──────────────────────────────────────┘
                             ▼
┌───────────────────────────────────────────────────────────────────┐
│  ÉTAPE 5 — COMPILATION                                            │
│  outils/duc_cli.py compiler                                      │
│  Validation schéma + empreintes + manifeste                      │
└────────────────────────────┬──────────────────────────────────────┘
                             ▼
┌───────────────────────────────────────────────────────────────────┐
│  ÉTAPE 6 — PUBLICATION                                            │
│  commit → push → CI → déploiement Vercel → service worker        │
└───────────────────────────────────────────────────────────────────┘
```

**DUC-V2-541.** La production de questions
DOUT se faire hors de la plateforme ; l'application ne génère pas de
questions.

**DUC-V2-542.** Un lot ne DOUT franchir l'étape 4
qu'après être passé par les étapes 2 et 3.

**DUC-V2-016** (alias). L'étape 4 DOUT être atomique et non
destructive.

**DUC-V2-543.** L'étape 5 DOUT produire un manifeste à
jour.

## 2. Étape 1 — Production hors plateforme

**Outil.** N'importe quel assistant d'IA ou plateforme de génération. La
plateforme n'impose pas l'outil.

**Prompt.** Le prompt ultime est versionné dans
[`50-CONTENU/04-prompt-generation.md`](#ch-50-contenu-04-prompt-generation-md) et dans
`docs/prompt-generation-questions.md`. Il est **paramétré** : matière,
identifiant, nombre, thèmes à privilégier ou à éviter.

**Format de sortie.** Un unique objet JSON, sans texte autour :

```json
{
  "specialite_concours": "ingenieur_application_energie",
  "matiere": "electrotechnique",
  "questions": [ { … }, { … } ]
}
```

**Contraintes de production.**
- Un lot = **une** matière, **20** questions.
- Équilibre exact : 5 bonnes réponses en A, 5 en B, 5 en C, 5 en D.
- Une seule bonne réponse par question (`type: "single"`).
- Aucune formule interdite, aucun texte de remplissage.
- Les faits techniques sourcés ; les références vérifiables.

**DUC-V2-544.** Un lot de production DOUT contenir
exactement 20 questions appartenant à un seul domaine.

**DUC-V2-545.** Un lot de production DOUT répartir les
bonnes réponses exactement à raison de 5 par lettre.

**DUC-V2-546.** Le prompt de génération DOIT être
versionné dans le dépôt comme un artefact de spécification.

## 3. Étape 2 — Contrôle automatique

Commande :

```bash
python -m outils.duc_cli controler outils/lots/source/electrotechnique_lot1.json
```

Sortie : rapport §7 de `03-regles-validation.md`.

**Règles de rejet immédiat.** Un lot est refusé si :
- une question viole une règle bloquante ;
- le rapport affiche un nombre de questions différent de celui annoncé ;
- le JSON est illisible.

**DUC-V2-547.** Le contrôleur DOUT produire un rapport
lisible en français, listant chaque erreur et chaque avertissement, et un
verdict final.

**DUC-V2-548.** Le contrôleur ne DOUT modifier
aucun fichier.

## 4. Étape 3 — Relecture pédagogique

**Non négociable.** Une génération automatique ne vaut pas validation
pédagogique.

Le lot passe en revue par un relecteur humain, avec la checklist de
`03-regles-validation.md` §10. Le lot annoté porte la mention `relue_par`,
`date_relecture` et le nombre de questions acceptées.

**DUC-V2-379** (alias). L'intégration d'un lot DOUT exiger la
trace d'une relecture humaine.

## 5. Étape 4 — Intégration

Commande :

```bash
python -m outils.duc_cli importer outils/lots/source/electrotechnique_lot1.json --relue
```

Comportement :
1. Re-contrôle du lot en mode strict.
2. Vérification de la présence de la trace de relecture (`--relue`) ou d'un
   fichier `.relecture.json` associé.
3. Ajout au fichier du domaine, dans `data/catalogue/<domaine>.json`.
4. Écriture atomique.
5. Archivage du lot dans `data/catalogue/lots/<lot>.json` avec ses métadonnées.

**DUC-V2-549.** L'import DOUT être refusé si la
trace de relecture est absente, sauf option explicite
`--forcer-sans-relecture` réservée au mainteneur.

**DUC-V2-550.** L'import DOUT archiver le lot et ses
métadonnées.

## 6. Étape 5 — Compilation

```bash
python -m outils.duc_cli compiler
```

Produit : `data/catalogue/catalogue.manifest.json` et vérifie l'ensemble du
catalogue (schéma, unicité, doublons, équilibre, encodage).

**DUC-V2-183** (alias). La compilation DOUT échouer si un
contrôle bloquant échoue, sans modifier le moindre fichier.

## 7. Étape 6 — Publication

```bash
git add data/catalogue
git commit -m "contenu : intégration du lot ELEC-001 (20 questions d'électrotechnique)"
git push origin <branche>
```

La CI vérifie puis Vercel déploie. Le service worker met à jour le cache au
chargement suivant.

**DUC-V2-551.** Une publication de contenu DOUT passer
par la CI, qui rejoue la compilation et la validation du catalogue.

**DUC-V2-552.** Le manifeste du catalogue DOUT être
mis à jour dans la même commit que les questions.

## 8. Déblocage du parcours

Après intégration, le parcours énergie se déverrouille automatiquement si
le seuil de 3 questions par domaine est atteint. Aucune action manuelle n'est
nécessaire : l'état du parcours est dérivé du catalogue.

Voir [`30-FONCTIONNEL/08-parcours-specialite.md`](#ch-30-fonctionnel-08-parcours-specialite-md).

## 9. Ce qui a échoué en V1 et ce que la V2 corrige

| Défaut V1 | Correction V2 |
|---|---|
| `generer_production.py` compile depuis `donnees_validees/`, gitignoré et absent → le catalogue peut être vidé | `data/catalogue/` est versionné ; la compilation fusionne et n'efface jamais |
| 9 scripts Python dispersés, chemins Windows codés en dur | un point d'entrée unique `outils/duc_cli.py`, chemins relatifs |
| `ftfy` utilisé mais non déclaré | `outils/requirements.txt` déclare toutes les dépendances |
| Absence de tests sur le pipeline | `outils/tests/test_pipeline.py` (pytest) |
| Un doublon peut être signalé pour une question rejetée pour un autre motif, en double | détection indépendante, rapport sans doublon d'affichage |
| Contrôleur incapable de dire si un lot est pédagogique | checklist humaine obligatoire, trace exigée |

**DUC-V2-553.** La chaîne de production DOUT être
rejouable depuis le dépôt seul, sans dépendance à un dossier local absent.

**DUC-V2-017** (alias). Le pipeline DOUT disposer d'un point d'entrée
unique et de chemins relatifs.

**DUC-V2-554.** Tous les scripts du pipeline DOIVENT
utiliser des chemins relatifs au dépôt, jamais des chemins absolus ni des
séparateurs Windows codés en dur.

**DUC-V2-555.** Toutes les dépendances Python du
pipeline DOIVENT être déclarées dans `outils/requirements.txt`.

**DUC-V2-556.** Le pipeline DOUT disposer de tests
automatisés.

**DUC-V2-557.** La compilation complète du catalogue
(1 254 questions publiées) DOUT s'exécuter en moins de 5 secondes.

---

<a id="ch-50-contenu-02-format-des-lots-md"></a>

# 02 — Format des lots de questions

> *Chapitre `50-CONTENU/02-format-des-lots.md` — fichier source : `50-CONTENU/02-format-des-lots.md`.*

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

---

<a id="ch-50-contenu-03-regles-validation-md"></a>

# 03 — Règles de validation des lots

> *Chapitre `50-CONTENU/03-regles-validation.md` — fichier source : `50-CONTENU/03-regles-validation.md`.*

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

---

<a id="ch-50-contenu-04-prompt-generation-md"></a>

# 04 — Prompt de génération (prompt ultime)

> *Chapitre `50-CONTENU/04-prompt-generation.md` — fichier source : `50-CONTENU/04-prompt-generation.md`.*

Ce document est **normatif** : c'est le prompt effectivement utilisé pour
produire les lots techniques. Il est versionné dans le dépôt, et toute
modification doit être justifiée par un commit.

Le fichier deployable est `docs/prompt-generation-questions.md`.

---

```text
Tu es un concepteur pédagogique spécialisé dans la création de QCM de concours techniques, et un relecteur rigoureux. Tu rédiges en français clair et naturel, adapté à un concours de recrutement au Burkina Faso.

OBJECTIF
Créer un lot de questions pour le concours :
« Ingénieur en application d'énergie ».

Je vais te donner UNE matière et le nombre de questions à produire. Reste dans cette matière : ne mélange pas plusieurs domaines techniques dans le même lot.

MATIÈRES TECHNIQUES POSSIBLES
- Technologie générale — identifiant : technologie_generale
- Électrotechnique — identifiant : electrotechnique
- Électronique — identifiant : electronique
- Énergies renouvelables — identifiant : energies_renouvelables
- Énergie photovoltaïque — identifiant : energie_photovoltaique
- Moteurs et machines industrielles — identifiant : machines_industrielles
- Transformateurs — identifiant : transformateurs

CULTURE GÉNÉRALE
La plateforme possède déjà des questions de culture générale, dont des questions sur l'AES et de psychotechnique. Ne génère donc pas de questions de culture générale, d'AES, d'actualité ou de psychotechnique, sauf si je te le demande explicitement. Si je demande un lot de ce type, évite les sujets déjà fournis et date précisément toute question portant sur une actualité susceptible d'évoluer.

PARAMÈTRES DE CETTE DEMANDE
- Matière : [ÉCRIRE LA MATIÈRE]
- Identifiant de la matière : [ÉCRIRE L'IDENTIFIANT]
- Nombre de questions : [20]
- Niveau : concours professionnel de technicien supérieur / ingénieur débutant
- Pays et contexte : Burkina Faso, sauf si la question porte sur un principe technique universel
- Thèmes à privilégier ou à éviter : [FACULTATIF]

RÈGLES DE QUALITÉ
1. Produis exactement le nombre de questions demandé.
2. Chaque question doit avoir exactement quatre propositions, dans l'ordre A, B, C, D, et une seule bonne réponse.
3. Les questions doivent être claires, autonomes, utiles pour évaluer une connaissance ou un raisonnement et adaptées au niveau indiqué.
4. Varie les formats : connaissances fondamentales, compréhension, interprétation, calculs simples ou situations professionnelles. Ne produis pas une série de questions qui testent toutes la même définition.
5. Pour une question de calcul, donne toutes les données et unités nécessaires. Vérifie le calcul et la cohérence dimensionnelle avant de répondre, et explique les étapes utiles.
6. Les propositions incorrectes doivent être plausibles, mais clairement fausses. Évite les questions pièges, les formulations ambiguës, « toutes les réponses » et « aucune des réponses ».
7. Ne donne pas d'indice involontaire dans la formulation, la longueur des propositions, la grammaire ou la précision de la bonne réponse.
8. Ne répète pas une question sous une autre formulation.
9. Ne prétends pas qu'un sujet figure au concours officiel si tu n'as pas de source permettant de le confirmer. Ne présente pas une hypothèse comme une règle officielle.
10. Pour les faits techniques, appuie-toi sur des références fiables : organisme officiel, documentation technique reconnue, manuel ou ressource pédagogique sérieuse. N'invente jamais un titre, un auteur, une norme ou une URL. Si tu ne peux pas vérifier une référence, signale-le honnêtement.
11. Pour une norme, une réglementation ou une règle de sécurité, donne une source précise et indique le pays ou le cadre concerné. Ne transforme pas une règle locale en règle universelle.
12. Pour un lot de 20 questions, répartis exactement les bonnes réponses ainsi : 5 en A, 5 en B, 5 en C et 5 en D. Mélange leur ordre : ne crée pas de séquence évidente et ne laisse pas la même lettre revenir en série.
13. Vérifie une dernière fois que l'indice de la bonne réponse correspond bien au texte de la proposition désignée.

FORMAT DE SORTIE
Réponds uniquement avec un objet JSON valide, sans introduction, sans bloc Markdown et sans texte après le JSON. Utilise exactement cette structure :

{
  "specialite_concours": "ingenieur_application_energie",
  "matiere": "IDENTIFIANT_DE_LA_MATIERE",
  "questions": [
    {
      "id_temporaire": "IAE-IDENTIFIANT-001",
      "type": "single",
      "categorie": "specialite",
      "theme": "Nom du sous-thème",
      "difficulte": "facile | intermediaire | avancee",
      "question": "Texte de la question",
      "options": [
        "Proposition A",
        "Proposition B",
        "Proposition C",
        "Proposition D"
      ],
      "bonne_reponse": "A",
      "explication": "Justification de la bonne réponse, en 2 à 5 phrases. Explique le raisonnement ou le calcul, pas seulement la bonne valeur.",
      "references": [
        {
          "titre": "Titre exact de la source",
          "organisme_ou_auteur": "Organisme ou auteur",
          "url": "https://…",
          "date_consultation": "AAAA-MM-JJ"
        }
      ]
    }
  ]
}

CONTRAINTES DE FORMAT (elles seront contrôlées automatiquement)
- Le JSON doit être valide et parsable sans aucun commentaire.
- "options" contient exactement 4 chaînes non vides, toutes différentes.
- "bonne_reponse" vaut "A", "B", "C" ou "D".
- Aucun caractère d'échappement inutile ; pas de retour à la ligne dans une chaîne.
- N'écris jamais « aucune des réponses », « toutes les réponses », « TODO », « Lorem », « XXX », « [à compléter] » ni « exemple de question ».
- Les propositions doivent avoir une longueur comparable : évite que la bonne réponse soit systématiquement la plus longue.
- L'énoncé ne doit pas contenir la réponse.

VÉRIFICATION AVANT SORTIE
Relis chaque question et confirme :
[ ] 4 propositions, toutes différentes, non vides
[ ] une seule bonne réponse, la lettre correspond bien au texte
[ ] l'explication justifie réellement la réponse
[ ] aucune formule interdite, aucun texte de remplissage
[ ] l'énoncé est autonome et ne donne pas la réponse
[ ] les 5/5/5/5 bonnes réponses sont respectées
[ ] le JSON est valide
```

---

## Rappel des règles techniques du prompt

| Règle | Raison |
|---|---|
| 4 propositions, 1 seule bonne réponse | Contrat du schéma `Question` (`type: single`) |
| Équilibre 5/5/5/5 | Évite un indice par la lettre ; contrôlé par le rapport du contrôleur |
| Longueurs comparables | Contrôle A3 du contrôleur (`> 1,6 × moyenne` et `> 40 caractères`) |
| Énoncé autonome | Une question qui dépend du contexte n'est pas auto-évaluable |
| Explication de 2 à 5 phrases | C'est la valeur pédagogique de la plateforme ; le contrôleur refuse une explication absente |
| Références vérifiables | Évite les normes inventées, source d'erreur juridique |
| Interdiction des formules pièges | « Aucune des réponses » rend la question non corrigible |
| Pas de répétition | Le contrôleur refuse les doublons à 85 % de similarité |

## Utilisation

1. Copier le bloc complet.
2. Remplacer `[ÉCRIRE LA MATIÈRE]`, `[ÉCRIRE L'IDENTIFIANT]` et, si besoin,
   la ligne « Thèmes à privilégier ou à éviter ».
3. Coller dans l'outil de génération.
4. Enregistrer la sortie dans `outils/lots/source/<DOMAINE>_lot<N>.json`.
5. Contrôler : `python -m outils.duc_cli controler <fichier>`.
6. Relire manuellement.
7. Intégrer : `python -m outils.duc_cli importer <fichier> --relue`.

**DUC-V2-577.** Le prompt de génération DOIT rester
versionné dans le dépôt et constituer la référence unique de production des
lots techniques.

---

<a id="ch-60-tests-01-strategie-et-plan-md"></a>

# 01 — Stratégie et plan de tests

> *Chapitre `60-TESTS/01-strategie-et-plan.md` — fichier source : `60-TESTS/01-strategie-et-plan.md`.*

## 1. Principe

> **Une exigence sans test n'est pas une exigence : c'est une intention.**

Chaque exigence `DUC-V2-###` a au moins un critère de test référencé dans
[`90-TRACABILITE/02-table-tracabilite.md`](#ch-90-tracabilite-02-table-tracabilite-md). Le script
`SPEC/outils/valider_spec.py` vérifie cette correspondance et échoue si une
exigence n'a pas de critère.

**DUC-V2-021** (alias). Toute exigence `DUC-V2-###` DOIT avoir au
moins un critère de test référencé dans la table de traçabilité.

**DUC-V2-022** (alias). Les tests DOIVENT s'exécuter sans
navigateur et sans accès réseau.

**DUC-V2-621.** Les tests DOIVENT être déterministes : aucune
dépendance à `Math.random()` non injecté, à l'heure système ou à l'ordre
d'exécution.

## 2. Technologies

| Besoin | Outil | Raison |
|---|---|---|
| Exécution | `node --test` | Intégré à Node, aucun runner à installer |
| Assertions | `node:assert/strict` | Intégré |
| DOM | `jsdom` | Seule dépendance de développement |
| Schémas | `ajv` | Validation JSON Schema (développement) |
| Pipeline Python | `pytest` | Standard Python |

**DUC-V2-622.** Le runner de tests DOUT être intégré à Node
(`node --test`), sans dépendance de runner supplémentaire.

**DUC-V2-623.** Le nombre de dépendances de
développement ne DOUT pas dépasser 3 (`jsdom`, `ajv`, et un utilitaire de
rapport facultatif).

## 3. Exécution

```bash
npm test

python -m pytest outils/tests -q

python SPEC/outils/valider_spec.py

npm run verify   # enchaîne les trois
```

**DUC-V2-624.** Une commande unique DOUT exécuter l'ensemble
des tests et la validation de la spécification.

## 4. Organisation

```
tests/
├── helpers/
│   ├── catalogue-fixture.js     # 60 questions déterministes couvrant tous les cas
│   ├── dom-fixture.js           # jsdom minimal : index.html + éléments requis
│   ├── aleatoire.js             # générateur déterministe
│   └── assertions.js            # assertions enrichies
├── test-schemas.test.js
├── test-catalogue.test.js
├── test-moteur-tirage.test.js
├── test-moteur-quiz.test.js
├── test-statistiques.test.js
├── test-base-locale.test.js
├── test-synchronisation.test.js
├── test-interface.test.js
├── test-signalements.test.js
├── test-admin.test.js
├── test-parcours-specialite.test.js
├── test-migration.test.js
├── test-base64.test.js
├── test-strategie.test.js
├── test-pwa.test.js
├── test-configuration.test.js
└── test-securite.test.js
```

## 5. Inventaire des tests

La table complète exigence ↔ test se trouve dans
[`90-TRACABILITE/02-table-tracabilite.md`](#ch-90-tracabilite-02-table-tracabilite-md). Ce chapitre décrit la **nature** des
tests, pas leur détail ligne à ligne.

### 5.1 `test-schemas.test.js`

Valide les JSON Schema, la conformité intégrale du catalogue, le format et
l'unicité des identifiants, la cohérence domaine/thème, le compte exact de
1 254 questions publiées, et la cohérence du manifeste.

### 5.2 `test-catalogue.test.js`

Vérifie la présence des 15 fichiers de domaine, la structure des tableaux, la
cohérence des nombres avec le manifeste, l'équilibre des bonnes réponses et
l'absence de doublon de contenu.

### 5.3 `test-moteur-tirage.test.js`

Vérifie la pureté et la reproductibilité du tirage, le mélange des questions
et des propositions, le recalcul des index, les trois modes de répartition,
l'alternance de la culture générale et la production du rapport de
composition.

### 5.4 `test-moteur-quiz.test.js`

Vérifie la boucle de session, le refus d'une réponse vide, les règles de
justesse `single` et `multiple`, la correction immédiate, le recalcul du
temps restant depuis l'horodatage, la clôture automatique, les mentions, la
persistance et la reprise.

### 5.5 `test-statistiques.test.js`

Vérifie la mise à jour des statistiques, les boîtes de Leitner, le tri
Leitner (priorité, stabilité, taux d'échec), la couverture, la série active,
le score moyen, l'état « acquis » d'un domaine et la réinitialisation.

### 5.6 `test-base-locale.test.js`

Vérifie le schéma Dexie, le stockage décodé, le rechargement partiel, le
remplacement transactionnel d'un domaine, la sauvegarde de reprise et la
garantie que le catalogue survit à une purge.

### 5.7 `test-synchronisation.test.js`

Vérifie la persistance avant synchronisation, le comportement hors-ligne,
l'ordre de la file, l'isolation des échecs, l'idempotence, le traitement des
erreurs 401 et 409, et l'absence de synchronisation des statistiques.

### 5.8 `test-interface.test.js` (jsdom)

Vérifie les quatre écrans, le bandeau de reprise, les statistiques rapides,
la section progression, les sélecteurs dynamiques, l'affichage A/B/C/D, le
verrou de navigation, le comportement des modales et les règles
d'accessibilité (un seul `h1`, `label` associé, `aria-pressed`).

### 5.9 `test-parcours-specialite.test.js`

Vérifie la pureté de l'évaluation de disponibilité, le seuil par domaine,
l'affichage des domaines manquants, la répartition 40/20, le total de 60 et
le verrouillage du bouton.

### 5.10 `test-migration.test.js`

Vérifie le compte exact de 1 360 questions migrées dont 1 254 publiées et
106 réservées, la répartition par domaine, la présence de `origine.v1_id`,
l'exhaustivité de la table de correspondance, l'immuabilité du contenu des
questions, l'idempotence de la migration et la disparition de `categorie` et
`matiere`.

### 5.11 `test-base64.test.js`

Vérifie l'inverse encodeur/décodeur, la préservation de l'UTF-8, la tolérance
aux entrées invalides, les champs encodés, le déterminisme et la
correspondance entre les encodeurs JavaScript et Python.

### 5.12 `test-securite.test.js`

Vérifie l'absence d'`innerHTML` non échappé, l'absence de secret dans le
code client, l'absence de jeton journalisé, le format du CSV exporté et la
présence des en-têtes de sécurité attendus.

### 5.13 `test-signalements.test.js`

Vérifie l'unicité du signalement par couple (candidat, question), la
persistance locale avant synchronisation, l'obligation du motif, la limite
de 1 000 caractères du commentaire, la production d'une entrée de suivi à
chaque changement de statut et la consultation de l'historique des
décisions.

### 5.14 `test-admin.test.js`

Vérifie le refus d'accès à l'espace de gestion pour un non-admin, la
lecture du rôle depuis la base, le refus de l'interface d'administration de
modifier le catalogue, les KPI, la recherche et les filtres de la table des
comptes, l'export CSV avec BOM et échappement, et le repli textuel du
graphique.

### 5.15 `test-strategie.test.js`

Vérifie que la suite de tests elle-même respecte la stratégie : chaque
suite annoncée existe, chaque exigence du cahier des charges a au moins un
critère, aucun test ne dépend d'un accès réseau, et la suite s'exécute en
moins de 20 secondes.

### 5.16 `test-pwa.test.js`

Vérifie l'enregistrement du service worker, la stratégie
stale-while-revalidate appliquée au catalogue, l'absence de mise en cache
des requêtes Supabase, la proposition d'activation immédiate d'une nouvelle
version et la présence du manifeste PWA.

### 5.17 `test-configuration.test.js`

Vérifie le comportement du client face aux quatre états de la configuration
runtime : `config.js` absent, présent mais sans `supabaseUrl`, présent mais
avec une URL mal formée, et présent et valide. Dans les trois premiers cas,
le mode cloud doit rester désactivé, le bandeau prévu par DUC-V2-358 doit
être déclenché, et l'application doit démarrer sans erreur bloquante. Le
cas valide doit produire un client Supabase initialisé. Vérifie également
que `config.js` n'est pas inscrit dans le cache persistant du service
worker.

## 6. Tests du pipeline Python

`outils/tests/test_pipeline.py` couvre l'acceptation d'un lot valide, le
refus d'un lot malformé, la détection des doublons exacts et proches, les
motifs interdits, le mode tolérant, l'unicité d'affichage des anomalies, le
format du rapport, l'atomicité et le caractère non destructif de l'import,
l'archivage, l'exigence de relecture et l'échec de compilation sur un
catalogue vide.

**DUC-V2-625.** Le pipeline DOUT disposer de tests
automatisés couvrant l'acceptation, le refus et l'import.

## 7. Données de test

**DUC-V2-626.** Les tests ne DOIVENT pas dépendre du
catalogue de production pour tester la logique ; ils utilisent une fixture
déterministe.

**DUC-V2-627.** Un test de non-régression DOUT
toutefois valider le catalogue de production contre le schéma, pour garantir
qu'il reste conforme.

La fixture `catalogue-fixture.js` contient 60 questions couvrant :
- les 4 types de questions (`single`, `multiple`) ;
- les 3 niveaux de difficulté ;
- les questions avec et sans références ;
- les questions de chaque domaine ;
- les cas limites : énoncé long, explication longue, propositions de
  longueurs très inégales.

## 8. Critères de qualité des tests

| Critère | Règle |
|---|---|
| Déterminisme | Pas de `Date.now()` non injecté ; horloge injectable |
| Isolation | Chaque test crée son propre état |
| Nommage | `describe('module') > it('comportement attendu')` |
| Message d'échec | Explicite, en français |
| Vitesse | Suite complète < 20 s |

**DUC-V2-628.** Les tests DOIVENT s'exécuter en moins de 20
secondes.

**DUC-V2-629.** Chaque test DOIT avoir un nom décrivant un
comportement observable, et non une fonction interne.

---

<a id="ch-70-deploiement-01-pipeline-ci-md"></a>

# 01 — Déploiement, CI et infrastructure

> *Chapitre `70-DEPLOIEMENT/01-pipeline-ci.md` — fichier source : `70-DEPLOIEMENT/01-pipeline-ci.md`.*

## 1. Cible

| Élément | Valeur |
|---|---|
| Hébergement | Vercel (plan Hobby) |
| Base | Supabase (plan Free) |
| Dépôt | GitHub, branche `main` protégée |
| Domaine | `prepaconcours-<projet>.vercel.app` |
| Build | Aucun (statique) |
| Node | 20 LTS (utilisé par la CI et les tests) |

**DUC-V2-661.** L'application DOUT être déployable en statique,
sans étape de build.

**DUC-V2-662.** Le déploiement DOUT provenir de la branche
`main` du dépôt GitHub, après passage de la CI.

## 2. Arborescence servie

Vercel sert la racine du dépôt. Il faut donc **empêcher** la publication
des dossiers de développement.

`vercel.json` :

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "buildCommand": null,
  "outputDirectory": ".",
  "cleanUrls": true,
  "trailingSlash": false,
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
        { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
        { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; connect-src 'self' https://*.supabase.co; frame-ancestors 'none'; base-uri 'self'; form-action 'self'" }
      ]
    },
    {
      "source": "/sw.js",
      "headers": [
        { "key": "Cache-Control", "value": "no-cache, no-store, must-revalidate" },
        { "key": "Service-Worker-Allowed", "value": "/" }
      ]
    },
    {
      "source": "/data/catalogue/(.*).json",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=300, must-revalidate" }
      ]
    }
  ]
}
```

**Explications des en-têtes :**

| En-tête | Rôle |
|---|---|
| `X-Content-Type-Options: nosniff` | Empêche l'interprétation forcée d'un type MIME |
| `X-Frame-Options: DENY` | Anti-framing (redondant avec `frame-ancestors`) |
| `Referrer-Policy` | Réduit la fuite d'URL vers des tiers |
| `Permissions-Policy` | Coupe les API non utilisées |
| `Strict-Transport-Security` | Force le HTTPS pendant 2 ans |
| `Content-Security-Policy` | Restreint les sources de script, style, police, image et connexion |

**Notes CSP :**
- `'unsafe-inline'` pour les scripts est nécessaire en V1 (scripts inline dans
  `index.html`). **La V2 déplace tous les scripts dans des fichiers
  externes** et supprime `'unsafe-inline'` de `script-src`.
- Chart.js est servi **localement** (`assets/vendor/chart.umd.min.js`) : aucune
  autorisation de CDN n'est nécessaire.
- `https://*.supabase.co` est nécessaire pour l'API cloud.

**DUC-V2-663.** La CSP de production ne DOUT PAS
contenir `unsafe-inline` pour `script-src`.

**DUC-V2-664.** Chart.js DOIT être servi localement, sans
dépendance à un CDN externe.

**DUC-V2-665.** La directive `connect-src` DOUT autoriser
`https://*.supabase.co`.

## 3. Fichiers exclus de la publication

| Chemin | Raison |
|---|---|
| `outils/` | Chaîne de production, jamais servie |
| `tests/` | Tests, jamais servis |
| `SPEC/` | Cahier des charges, jamais servi |
| `scripts/` | Utilitaires de vérification |
| `docs/` | Documentation interne |
| `sql/` | Scripts de base de données |
| `.github/` | CI |

**DUC-V2-063** (alias). `outils/`, `tests/`, `SPEC/`, `scripts/`,
`docs/` et `sql/` ne DOIVENT PAS être exposés en production.

**DUC-V2-666.** Le fichier
`SPEC/outils/valider_spec.py` ne DOIT PAS être accessible en production.

## 4. Intégration continue

`.github/workflows/ci.yml` :

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  securite:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci --omit=optional
      - run: npm audit --audit-level=high
      - name: Audit des secrets
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      - name: Vérification des en-têtes de sécurité
        run: node scripts/verifier-spec.js --en-tetes

  tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npm test
      - run: python -m pytest outils/tests -q

  specification:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.11' }
      - run: python SPEC/outils/valider_spec.py
```

**DUC-V2-667.** La CI DOUT exécuter les tests front, les tests
du pipeline et la validation de la spécification.

**DUC-V2-668.** La CI DOUT effectuer un audit de dépendances et
une recherche de secrets.

**DUC-V2-669.** La CI DOUT vérifier que `vercel.json` déclare
les en-têtes de sécurité attendus.

## 5. Service worker

**Fichier :** `src/pwa/service-worker.js`, enregistré en racine pour
dominer tout le périmètre.

**Stratégies :**

| Ressource | Stratégie |
|---|---|
| `index.html`, `src/**`, `assets/styles/**` | **Network-first**, repli cache |
| `data/catalogue/*.json` | **Stale-while-revalidate** |
| `data/catalogue/catalogue.manifest.json` | **Network-first**, repli cache |
| `icon.svg`, `manifest.json` | **Cache-first** |
| Requêtes vers `*.supabase.co` | **Jamais cachées** |

**Règles :**
- Le `sw.js` lui-même est toujours récupéré réseau (`no-cache`).
- Un message `SKIP_WAITING` permet d'activer une mise à jour.
- L'ancienne version du cache est supprimée à l'activation.

**DUC-V2-670.** Le service worker DOUT servir l'application
hors-ligne complètement, y compris le catalogue.

**DUC-V2-671.** Le service worker ne DOUT PAS mettre en
cache les requêtes vers Supabase.

**DUC-V2-672.** Le catalogue DOUT suivre une
stratégie stale-while-revalidate, afin qu'une mise à jour du contenu soit
visible sans invalidation en dur.

**DUC-V2-673.** Une nouvelle version du service worker
DOUT proposer l'activation immédiate à l'utilisateur.

## 6. Configuration cloud et variables d'environnement

La configuration cloud n'est **pas** injectée au build : l'application est
servie sans étape de build (DUC-V2-001) et reçoit sa configuration par le
fichier statique `config.js` décrit en
[`00-VISION/03-decisions-architecturales.md`](#ch-00-vision-03-decisions-architecturales-md) §D13.

| Source | Contenu | Quand |
|---|---|---|
| `config.js` versionné | URL Supabase + clé `anon` publique | Valeurs par défaut, toujours présentes |
| `api/config.js` (réécriture Vercel) | Mêmes clés, lues dans l'environnement de la plateforme | Prend le dessus sur la version versionnée |

Variables d'environnement **de la plateforme**, lues par `api/config.js` :

| Variable | Où | Valeur |
|---|---|---|
| `SUPABASE_URL` | Environnement Vercel | URL du projet Supabase |
| `SUPABASE_ANON_KEY` | Environnement Vercel | Clé `anon` publique |

**Ce ne sont pas des secrets** : la clé `anon` est conçue pour être exposée
au navigateur, et c'est la RLS qui protège les données.

Les variables de la CI (jetons de service) ne sont nécessaires qu'au
déploiement Vercel, géré par l'intégration GitHub.

**DUC-V2-674.** Aucune clé secrète Supabase ne DOUT être
présente dans le dépôt ni dans le code client.

**DUC-V2-358** (alias). L'application DOUT démarrer sans
variable Supabase, en mode local seul.

**DUC-V2-681.** La CI DOIT échouer si `config.js` ou le code client
contiennent une valeur de type `service_role` ou `sb_secret_`.

**DUC-V2-682.** Le déploiement DOUT publier `config.js` avec un en-tête
`Cache-Control` interdisant le cache périmé, afin qu'un changement
d'environnement soit visible sans redéploiement.

**DUC-V2-683.** Le service worker DOUT exclure `config.js` de son cache
persistant et adopter pour cette ressource une stratégie « réseau d'abord,
repli sur le cache ».

## 7. Configuration Supabase

| Réglage | Valeur |
|---|---|
| Auth > Site URL | `https://prepaconcours-<projet>.vercel.app` |
| Auth > Redirect URLs | idem + `/**` |
| Auth > Email confirmations | **Actives** |
| Database > Policies | celles de `sql/supabase-schema.sql` |

**DUC-V2-675.** La confirmation par courriel DOIT être
activée : c'est la barrière qui empêche l'usage abusif de la plateforme.

## 8. PWA

`manifest.json` :

```json
{
  "name": "DUC Concours",
  "short_name": "DUC",
  "description": "Préparation aux concours professionnels du Burkina Faso",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "background_color": "#f4f2ea",
  "theme_color": "#183b32",
  "lang": "fr",
  "dir": "ltr",
  "icons": [
    { "src": "icon.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any" }
  ]
}
```

**DUC-V2-676.** Le manifeste DOUT déclarer `lang: "fr"` et
`dir: "ltr"`.

**DUC-V2-677.** L'icône DOIT être un SVG unique, distinct et
utilisable à toutes les tailles.

## 9. Déploiement

1. Merge de la PR sur `main`.
2. La CI passe.
3. Vercel détecte le push et déploie.
4. Vérification : `https://prepaconcours-<projet>.vercel.app` charge,
   `#hero-question-total` affiche 1 254.
5. Le service worker sert la version précédente jusqu'à l'activation.

**DUC-V2-678.** Le déploiement DOUT être vérifié
manuellement sur l'URL de production après chaque fusion.

## 10. Sauvegardes

| Donnée | Sauvegarde |
|---|---|
| Catalogue | Versionné dans Git — sauvegarde naturelle |
| Comptes | Sauvegarde Supabase automatique (plan Free) |
| Sessions | Sauvegarde Supabase automatique |
| Statistiques locales | **Aucune** — données de l'appareil, non récupérables |

**DUC-V2-679.** La perte du cache local DOUT être
acceptée et documentée : les statistiques d'apprentissage ne sont pas
synchronisées.

## 11. Repli

Si Supabase est indisponible :
- l'application démarre ;
- toutes les fonctions de révision fonctionnent ;
- l'authentification et l'administration sont désactivées avec un bandeau.

Si le manifeste du catalogue est inaccessible :
- le catalogue local est utilisé ;
- un bandeau « Catalogue non mis à jour » est affiché.

**DUC-V2-680.** L'application DOUT rester pleinement
fonctionnelle pour la révision si Supabase ou le réseau sont indisponibles.

---

<a id="ch-90-tracabilite-01-registre-exigences-md"></a>

# 01 — Registre canonique des exigences

> *Chapitre `90-TRACABILITE/01-registre-exigences.md` — fichier source : `90-TRACABILITE/01-registre-exigences.md`.*

Ce registre est **généré** par `SPEC/outils/construire_registre.py`.
Il ne doit pas être édité à la main : toute modification doit être
faite dans les documents normatifs, puis le registre régénéré.

## 1. Principe

Une exigence est identifiée par son **occurrence de définition
canonique** : l'endroit où elle est énoncée sous la forme
`**DUC-V2-###.**`. Cet endroit est unique dans tout le cahier des
charges.

Les réénoncés dans d'autres documents sont des **alias** : ils portent
le même identifiant suivi de la mention `(alias)`, et sont listés
ci-dessous. Aucun regroupement automatique par similarité n'est
effectué : deux énoncés proches mais distincts restent deux exigences
distinctes, sauf fusion déclarée explicitement.

Les identifiants sont attribués par **bandes réservées** : chaque
couche dispose d'une plage de numéros. Les numéros libres d'une
bande sont des **réserves** : ils ne sont jamais réattribués, afin
que l'identifiant d'une exigence reste stable dans le temps.

## 2. Couverture par couche

| Couche | Titre | Exigences | Bande | Utilisés | Réserves |
|---|---|---|---|---|---|
| `00-VISION` | Vision, périmètre, décisions, glossaire, conventions | 48 | `001`–`060` | 001–048 | 12 |
| `10-ARBORESCENCE` | Arborescence cible du dépôt V2 | 5 | `061`–`090` | 061–065 | 25 |
| `20-MODELE-DONNEES` | Modèle de données, base locale, base cloud | 122 | `091`–`250` | 091–213 | 38 |
| `30-FONCTIONNEL` | Comportements fonctionnels | 164 | `251`–`460` | 251–414 | 46 |
| `40-INTERFACE` | Design system, composants, responsive, accessibilité | 41 | `461`–`540` | 461–501 | 39 |
| `50-CONTENU` | Production et validation du contenu | 37 | `541`–`620` | 541–577 | 43 |
| `60-TESTS` | Stratégie et plan de tests | 9 | `621`–`660` | 621–629 | 31 |
| `70-DEPLOIEMENT` | Déploiement, CI, PWA, sécurité | 23 | `661`–`720` | 661–683 | 37 |
| `90-TRACABILITE` | Registre canonique, traçabilité et recette | 5 | `721`–`760` | 721–725 | 35 |

## 3. Registre

| ID | Couche | Définition canonique | Énoncé | Alias |
|---|---|---|---|---|
| `DUC-V2-001` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:28` | L'application DOUT fonctionner servie en statique, sans étape de build ni bundler. Les navigateurs ES2020+ sont la cible. | — |
| `DUC-V2-002` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:31` | Le nombre total de dépendances externes DOUT rester ≤ 4 (Dexie, Supabase JS, Chart.js, et une bibliothèque de test en développement). | — |
| `DUC-V2-003` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:51` | Le front DOIT être découpé en modules ES d'au plus 400 lignes chacun, un module par domaine fonctionnel. | — |
| `DUC-V2-004` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:54` | Aucun module ne doit accéder à `window` pour lire un élément du DOM : les éléments sont passés en paramètre ou exposés via un registre central typé. | — |
| `DUC-V2-005` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:76` | Le schéma JSON Schema est normatif. Toute divergence du schéma livré est un défaut. | — |
| `DUC-V2-006` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:79` | Un test DOUT valider l'intégralité du catalogue contre le schéma, sans exception. | — |
| `DUC-V2-007` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:101` | Une épreuve nouvelle doit pouvoir être ajoutée sans modifier le moteur de tirage. | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:164`, `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:212` |
| `DUC-V2-008` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:104` | Le plan de composition d'une épreuve DOUT être validable par JSON Schema, et un plan invalide DOUT empêcher l'épreuve d'être proposée. | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:167` |
| `DUC-V2-009` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:125` | Le mode hors-ligne DOUT couvrir l'intégralité des trois modes de révision et le parcours de spécialité. | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:9` |
| `DUC-V2-010` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:128` | Une action utilisateur DOUT être persistée localement avant toute tentative de synchronisation. | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:22` |
| `DUC-V2-011` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:148` | Un candidat non autorisé DOUT être refusé à la connexion, avec un message explicite. | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:251`, `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:53`, `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:82` |
| `DUC-V2-012` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:151` | Un utilisateur non-admin DOUT être refusé à l'espace de gestion, côté client **et** côté base. | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:255`, `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:121`, `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:135`, `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:127` |
| `DUC-V2-013` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:172` | Le catalogue livré DOUT contenir exactement 1 254 questions publiées, issues d'une migration de 1 360 questions V1 dont 106 redondantes ont été réservées ; chacune des questions publiées DOIT rester traçable vers son identifiant V1. | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:368` |
| `DUC-V2-014` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:177` | Le manifeste du catalogue DOUT porter une version sémantique et une empreinte par domaine. | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:117` |
| `DUC-V2-015` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:180` | Le client DOUT pouvoir recharger uniquement les domaines modifiés depuis sa dernière version. | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:69`, `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:275` |
| `DUC-V2-016` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:203` | L'import d'un lot DOUT être atomique et réversible. | `SPEC/50-CONTENU/01-chaine-production.md:51`, `SPEC/50-CONTENU/03-regles-validation.md:259` |
| `DUC-V2-017` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:206` | Le pipeline DOUT disposer d'un point d'entrée unique et de chemins relatifs. | `SPEC/50-CONTENU/01-chaine-production.md:201` |
| `DUC-V2-018` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:209` | La compilation DOUT fusionner les domaines existants et ne JAMAIS produire un catalogue vide sans confirmation explicite. | — |
| `DUC-V2-019` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:233` | Le contrôleur de lot DOUT refuser un lot non conforme, et son rapport doit énumérer chaque rejet avec sa cause. | `SPEC/50-CONTENU/03-regles-validation.md:16` |
| `DUC-V2-020` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:236` | L'intégration d'un lot DOUT préserver l'intégrité des questions déjà présentes. | `SPEC/50-CONTENU/03-regles-validation.md:262` |
| `DUC-V2-021` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:257` | Toute exigence `DUC-V2-###` DOIT avoir au moins un critère de test référencé dans la table de traçabilité. | `SPEC/60-TESTS/01-strategie-et-plan.md:12` |
| `DUC-V2-022` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:260` | La suite de tests DOUT s'exécuter sans navigateur et sans accès réseau. | `SPEC/60-TESTS/01-strategie-et-plan.md:15` |
| `DUC-V2-023` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:282` | La migration DOUT produire une table de correspondance exhaustive identifiant V1 → identifiant V2. | — |
| `DUC-V2-024` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:285` | La migration DOUT être idempotente : l'exécuter deux fois produit le même résultat. | — |
| `DUC-V2-025` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:305` | Le moteur de quiz DOIT être paramétrable entièrement par un plan d'épreuve, sans condition sur le mode. | — |
| `DUC-V2-026` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:308` | Le tirage du concours blanc global DOUT déclarer explicitement les domaines tirés, et ne DOUT plus filtrer sur une catégorie ambiguë. | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:62` |
| `DUC-V2-027` | `00-VISION` | `SPEC/00-VISION/04-glossaire.md:44` | Tout identifiant de question DOUT respecter le format `{PREFIXE}-{DOMAINE}-{NNNN}` et être unique dans le catalogue. | — |
| `DUC-V2-028` | `00-VISION` | `SPEC/00-VISION/04-glossaire.md:47` | Un identifiant retiré du catalogue DOUT être marqué comme réservé dans `data/catalogue/reserved-ids.json`. | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:237` |
| `DUC-V2-029` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:25` | Toute exigence DOUT être énoncée sous la forme `**DUC-V2-###.**` suivie d'un énoncé normatif comportant un verbe d'obligation ou de permission explicite. | — |
| `DUC-V2-030` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:29` | Un énoncé d'exigence ne DOIT PAS employer de verbe non normatif (« devrait », « serait souhaitable », « on peut éventuellement »). | — |
| `DUC-V2-031` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:48` | Une exigence DOUT porter sur un comportement unique et vérifiable. | — |
| `DUC-V2-032` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:51` | Une exigence dont l'application est conditionnelle DOUT énoncer sa condition. | — |
| `DUC-V2-033` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:54` | Une exigence ne DOIT pas prescrire une implémentation interne ; elle décrit un comportement observable. | — |
| `DUC-V2-034` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:57` | L'interface et la spécification DOIVENT être rédigées en français. | — |
| `DUC-V2-035` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:79` | L'identifiant d'une exigence DOUT appartenir à la bande réservée de sa couche, et le validateur ne DOIT accepter aucune exigence hors bande. | — |
| `DUC-V2-036` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:83` | L'attribution d'un identifiant à une nouvelle exigence ne DOUT modifier l'identifiant d'aucune exigence existante. | — |
| `DUC-V2-037` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:87` | Les numéros libres de chaque bande DOIVENT être déclarés comme réserves dans le registre, et ne DOIVENT jamais être attribués à une autre exigence. | — |
| `DUC-V2-038` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:91` | L'attribution des identifiants DOIT être réalisée par un outil, et non à la main. | — |
| `DUC-V2-039` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:103` | Les outils de la spécification DOIVENT être reproductibles : deux exécutions successives sur un dépôt inchangé doivent produire des artefacts identiques. | — |
| `DUC-V2-040` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:107` | Le validateur DOUT sortir avec le code `0` uniquement si l'ensemble des contrôles passe. | — |
| `DUC-V2-041` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:110` | Le validateur DOIT vérifier au minimum : le format et la bande des identifiants, l'unicité des définitions, la résolution de toutes les références, l'absence d'alias orphelin, la couverture de traçabilité, la présence des artefacts obligatoires et la couverture de l'arborescence. | — |
| `DUC-V2-042` | `00-VISION` | `SPEC/00-VISION/05-conventions-normatives.md:128` | Le dépôt V2 ne DOUT pas être créé avant que la validation de la spécification et la recette soient concluantes. | — |
| `DUC-V2-043` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:378` | La configuration cloud DOIT être fournie au navigateur par le fichier statique `config.js` chargé avant le point d'entrée de l'application, et non par substitution de variables d'environnement au moment du build. | — |
| `DUC-V2-044` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:383` | Le fichier `config.js` DOIT définir l'objet global `window.__DUC_CONFIG__` avec au minimum les clés `version`, `env`, `supabaseUrl` et `supabaseAnonKey`, et `index.html` DOUT le charger par un script classique placé avant le script d'entrée de l'application. | — |
| `DUC-V2-045` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:388` | `src/cloud/client-supabase.js` DOIT initialiser le client Supabase seulement si `supabaseUrl` et `supabaseAnonKey` sont tous deux présents et non vides ; dans le cas contraire, l'application DOUT démarrer en mode local seul et afficher le bandeau prévu par DUC-V2-358. | — |
| `DUC-V2-046` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:393` | `config.js` DOIT pouvoir être fourni soit par le fichier versionné du dépôt, soit par la plateforme via la réécriture de `/config.js` décrite en `vercel.json` ; la version servie par la plateforme DOIT primer sur la version versionnée. | — |
| `DUC-V2-047` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:398` | `config.js` DOIT être exempté du cache du service worker, afin qu'une modification de la configuration soit prise en compte sans redéploiement. | — |
| `DUC-V2-048` | `00-VISION` | `SPEC/00-VISION/03-decisions-architecturales.md:402` | Le fichier `config.js` et l'ensemble du dépôt (client inclus) ne DOIVENT contenir aucune clé secrète Supabase : la CI DOIT échouer si une valeur de type `service_role` ou `sb_secret_` y est détectée. | — |
| `DUC-V2-061` | `10-ARBORESCENCE` | `SPEC/10-ARBORESCENCE/01-arborescence-cible.md:223` | L'arborescence ci-dessus est normative : un fichier qui n'y figure pas ne doit pas exister, un fichier qui y figure doit exister. | — |
| `DUC-V2-062` | `10-ARBORESCENCE` | `SPEC/10-ARBORESCENCE/01-arborescence-cible.md:227` | `data/catalogue/` est un **artefact de build versionné**. Il n'est jamais régénéré par une commande destructive : la commande de compilation fusionne, elle ne remplace pas. | — |
| `DUC-V2-063` | `10-ARBORESCENCE` | `SPEC/10-ARBORESCENCE/01-arborescence-cible.md:243` | `outils/`, `tests/`, `scripts/`, `docs/`, `sql/` et `SPEC/` ne sont jamais servis en production. La configuration de déploiement doit les exclure. | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:103` |
| `DUC-V2-064` | `10-ARBORESCENCE` | `SPEC/10-ARBORESCENCE/01-arborescence-cible.md:231` | Un dossier déclaré dans l'arborescence est | — |
| `DUC-V2-065` | `10-ARBORESCENCE` | `SPEC/10-ARBORESCENCE/01-arborescence-cible.md:239` | Les bibliothèques tierces utilisées par l'application (Dexie, Supabase, Chart.js) DOIVENT être servies **localement** depuis `assets/vendor/`, sans aucune dépendance à un CDN externe. | — |
| `DUC-V2-091` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:72` | Toute question DOIT porter un `domaine` explicite et un `theme` non vide. | — |
| `DUC-V2-092` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:75` | Le couple `domaine` / `theme` DOIT être unique dans le catalogue. | — |
| `DUC-V2-093` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:78` | Une question `statut != 'publie'` DOUT être exclue de tout tirage. | — |
| `DUC-V2-094` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:81` | Une question DOIT avoir `statut = 'publie'` pour être comptée dans les compteurs de disponibilité d'une spécialité. | — |
| `DUC-V2-095` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:84` | Une modification du contenu d'une question DOUT incrémenter `version` et mettre à jour `date_derniere_modification`. | — |
| `DUC-V2-096` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:117` | Le référentiel des domaines est une liste fermée de 15 valeurs, identique dans le schéma JSON, dans le code et dans la documentation. | — |
| `DUC-V2-097` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:121` | Un domaine sans question DOIT rester visible dans le référentiel et DOUT être signalé comme « banque vide » plutôt que masqué. | — |
| `DUC-V2-098` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:138` | Un thème DOUT appartenir à exactement un domaine. | — |
| `DUC-V2-099` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:141` | Chaque thème DOIT avoir un libellé affichable, dérivé automatiquement ou déclaré. | — |
| `DUC-V2-100` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:161` | Le total des quotas de `sections` DOUT être exactement égal à la longueur de l'épreuve. | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:66` |
| `DUC-V2-101` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:192` | Une session DOUT persister son état après | — |
| `DUC-V2-102` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:195` | `duree_secondes` DOUT être calculée par différence d'horodatages, jamais par `total_questions × 60 − temps restant`. | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:49`, `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:148`, `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:196` |
| `DUC-V2-103` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:198` | `duree_secondes` doit être nulle ou positive, et ne doit pas dépasser `duree_minutes × 60` majoré d'une tolérance de 30 s (arrondi de l'horloge du navigateur). | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:52` |
| `DUC-V2-104` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:202` | La durée d'une épreuve sans chronomètre (`duree_minutes = null`) DOUT être enregistrée telle quelle, sans plafond. | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:55` |
| `DUC-V2-105` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:216` | Le tri Leitner DOUT placer en tête les questions jamais vues, puis celles ayant le plus fort taux d'échec. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:66` |
| `DUC-V2-106` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:230` | Un candidat DOUT pouvoir signaler une question depuis n'importe quel écran de session. | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:253`, `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:11` |
| `DUC-V2-107` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:233` | Un même candidat DOUT pouvoir signaler une même question **une seule fois** ; une seconde tentative ne crée pas de doublon et informe le candidat. | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:52` |
| `DUC-V2-108` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:237` | Le signalement DOUT être persisté localement avant toute tentative de synchronisation. | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:56` |
| `DUC-V2-109` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:272` | Tout changement de statut d'un signalement DOUT produire une entrée de suivi. | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:124` |
| `DUC-V2-110` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/01-entites-et-liens.md:275` | L'espace de gestion DOUT permettre de consulter l'historique complet d'un signalement. | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:138` |
| `DUC-V2-111` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:66` | Le catalogue DOUT être stocké décodé dans IndexedDB. | — |
| `DUC-V2-112` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:93` | Une session terminée DOUT être conservée au moins 24 mois, puis purgable par une commande de maintenance explicite. | — |
| `DUC-V2-113` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:96` | La liste `questions` d'une session DOIT être figée au tirage : une modification ultérieure du catalogue ne doit pas modifier une session en cours. | — |
| `DUC-V2-114` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:114` | Un élément en échec ne doit jamais bloquer les éléments suivants de la file. | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:40` |
| `DUC-V2-115` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:117` | La synchronisation DOUT être idempotente : réenvoyer une session déjà synchronisée ne doit pas créer de doublon côté cloud. | — |
| `DUC-V2-116` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:132` | Une seule séance en cours peut coexister ; le démarrage d'une nouvelle séance demande confirmation et remplace l'ancienne après sauvegarde. | — |
| `DUC-V2-117` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:147` | Une réponse donnée doit mettre à jour la statistique de la question **avant** la fin de la session, afin qu'une fermeture brutale ne perde pas l'information. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:40` |
| `DUC-V2-118` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:163` | Un même candidat ne DOUT avoir qu'un signalement par question ; la contrainte d'unicité composite `[question_id+user_id]` est déclarée dans le schéma Dexie. | — |
| `DUC-V2-119` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:186` | Le remplacement d'un domaine DOUT s'effectuer dans une transaction Dexie unique : en cas d'échec, l'ancien domaine est intact. | — |
| `DUC-V2-120` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:190` | Un catalogue qui échoue à se charger en ligne ne DOUT pas empêcher l'application de démarrer si un catalogue local existe. | — |
| `DUC-V2-121` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:194` | Un domaine qui échoue à la validation DOUT conserver sa version précédente, et l'erreur doit être visible dans la console **et** dans le journal applicatif. | — |
| `DUC-V2-122` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:221` | Le temps restant DOUT être recalculé depuis un horodatage absolu à chaque affichage, afin de survivre à la mise en veille du téléphone ou à la suspension de l'onglet. | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:144` |
| `DUC-V2-123` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:225` | Une session chronométrée dont le temps est écoulé pendant l'absence du candidat DOIT être clôturée automatiquement et son bilan affiché. | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:171` |
| `DUC-V2-124` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:229` | La reprise DOUT restituer l'état exact : mêmes questions, même ordre des propositions, mêmes réponses déjà données. | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:231` |
| `DUC-V2-125` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:240` | Une purge ne DOUT jamais supprimer le catalogue local. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:196` |
| `DUC-V2-126` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:243` | Aucune action de l'application ne DOUT entraîner la perte d'une donnée locale déjà enregistrée : session, statistique, signalement, reprise ou progression. | — |
| `DUC-V2-127` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:247` | La réinitialisation DOIT demander une confirmation explicite listant ce qui sera effacé. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:192` |
| `DUC-V2-128` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:258` | L'application DOUT détecter l'échec d'écriture IndexedDB (quota ou mode privé) et basculer sur un mode dégradé | — |
| `DUC-V2-129` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md:271` | Le mode dégradé DOUT être annoncé au candidat par un bandeau persistant. | — |
| `DUC-V2-130` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:24` | En mode `single`, une réponse est juste si et seulement si exactement une proposition est sélectionnée et qu'elle est correcte. | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:103` |
| `DUC-V2-131` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:28` | En mode `multiple`, une réponse est juste si et seulement si l'ensemble des propositions sélectionnées est **exactement** l'ensemble des bonnes réponses (ni plus, ni moins). | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:107` |
| `DUC-V2-132` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:40` | Les trois mentions et leurs seuils (80 % et 50 %) DOIVENT être conservés à l'identique par rapport à la V1. | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:200`, `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:46` |
| `DUC-V2-133` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:58` | Une session reprise après une longue absence affiche la durée **réelle** de travail, hors temps d'absence : le temps d'absence est retranché de la durée d'absence cumulée, mais la durée de travail reste la somme des segments actifs. | — |
| `DUC-V2-134` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:73` | Chaque réponse donnée en mode non-entraînement DOUT mettre à jour la statistique de la question concernée. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:31` |
| `DUC-V2-135` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:76` | Une bonne réponse DOUT faire progresser la question d'une boîte de Leitner, plafonnée à 5. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:34` |
| `DUC-V2-136` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:79` | Une mauvaise réponse DOUT ramener la question à la boîte 1. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:37` |
| `DUC-V2-137` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:99` | La couverture DOUT être calculée par rapport au nombre total de questions du catalogue **chargé**, et non par rapport à un nombre figé. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:103` |
| `DUC-V2-138` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:111` | Une valeur « 0 » ne DOUT PAS être affichée comme « — ». | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:125` |
| `DUC-V2-139` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:125` | La série active DOUT être interrompue par un jour sans session, et doit être tolérante au cas où la dernière session date d'hier. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:107` |
| `DUC-V2-140` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:129` | La série active DOUT être calculée sur les dates locales, en tenant compte du fuseau horaire de l'appareil. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:121` |
| `DUC-V2-141` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:140` | Le score moyen DOUT porter sur les sessions terminées, jamais sur les sessions abandonnées. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:111` |
| `DUC-V2-142` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:161` | Le tableau de bord DOUT présenter une progression par domaine, avec le nombre de questions vues et le taux de réussite. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:134` |
| `DUC-V2-143` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:165` | Un domaine DOIT être considéré comme « acquis » lorsque son taux de réussite atteint le seuil défini par le plan d'épreuve (60 % par défaut). | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:138` |
| `DUC-V2-144` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:181` | Le bilan DOUT afficher la progression par rapport à la session précédente de la même épreuve. | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:98` |
| `DUC-V2-145` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:194` | Le tableau d'accueil DOUT proposer au moins un conseil contextuel calculé à partir des statistiques réelles du candidat. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:176` |
| `DUC-V2-146` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:198` | Un conseil ne DOUT jamais être affiché si sa condition n'est pas remplie. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:180` |
| `DUC-V2-147` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:211` | Les statistiques d'apprentissage ne DOIVENT pas être synchronisées vers le cloud. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:13`, `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:178` |
| `DUC-V2-148` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md:214` | La synchronisation cloud DOUT porter sur les sessions et les signalements, et ne doit porter sur aucune statistique d'apprentissage. | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:209` |
| `DUC-V2-149` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:36` | La taxonomie V2 ne comporte qu'un axe de vérité (`domaine`) ; `categorie` devient un attribut dérivé, jamais utilisé comme filtre de tirage. | — |
| `DUC-V2-150` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:67` | La migration DOUT suivre la table du §4 sans exception, et toute question non couverte doit faire l'objet d'une décision explicite enregistrée dans `rapport-audit-v1.json`. | — |
| `DUC-V2-151` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:71` | Une question migrée DOUT conserver son énoncé, ses quatre propositions, sa réponse et son explication | — |
| `DUC-V2-152` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:76` | Le nombre de questions migrées DOUT être exactement 1 360. | — |
| `DUC-V2-153` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:156` | Un identifiant V1 DOIT être conservé dans `Question.origine.v1_id`, et la migration DOUT produire une table de correspondance exhaustive dans `data/migrations/table-correspondance-v1-v2.json`. | — |
| `DUC-V2-154` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:161` | Un identifiant V1 retiré du catalogue DOUT figurer dans `data/catalogue/reserved-ids.json` avec la raison du retrait, et ne DOUT jamais être réattribué. | `SPEC/50-CONTENU/02-format-des-lots.md:133` |
| `DUC-V2-155` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:327` | Les 460 questions `general`/`general` de la V1 DOIVENT être regroupées sous le domaine explicite `questions_mixtes`, et ne PLUS servir de source implicite de questions de spécialité. | — |
| `DUC-V2-156` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:374` | `data/migrations/rapport-audit-v1.json` DOIT consigner le détail du rattachement des 225 questions `culture_generale` × `burkinafaso` (dont 150 `FR_` et 75 `NEW_BUR_`), la fusion des 5 couples de thèmes synonymes, et la décision de retrait de `questions_prod_backup.json`. | — |
| `DUC-V2-157` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:380` | `questions_prod_backup.json` et ses 2 550 questions ne DOIVENT pas faire partie du catalogue V2. | — |
| `DUC-V2-158` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:416` | Toute question migrée DOUT avoir `statut = 'publie'`, sauf celle explicitement listée comme retirée dans le rapport d'audit. | — |
| `DUC-V2-159` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:420` | Une question migrée DOUT recevoir une `difficulte` ; si la valeur est absente en V1, la valeur par défaut `intermediaire` est affectée et l'affectation est consignée dans `migration_note`. | — |
| `DUC-V2-160` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:425` | Les 20 questions énergie DOIVENT conserver leurs `references` et leur `difficulte` d'origine. | — |
| `DUC-V2-161` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:437` | Les points listés au §7 DOIVENT être résolus ou explicitement assumés dans le rapport d'audit avant la publication de la V2. | — |
| `DUC-V2-162` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:26` | Le catalogue livré DOUT encoder en Base64 les champs `reponses_correctes` et `explication`, et les décoder au chargement. | — |
| `DUC-V2-163` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:30` | La documentation DOUT présenter cet encodage comme une obfuscation sans valeur de sécurité. | — |
| `DUC-V2-164` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:33` | Aucune donnée personnelle ne doit résider dans un fichier encodé de cette manière : l'encodage ne remplace pas un contrôle d'accès. | — |
| `DUC-V2-165` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:80` | Le décodage DOUT être tolerant : un caractère Base64 invalide ou un padding absent ne doit pas faire échouer le chargement entier du catalogue. | — |
| `DUC-V2-166` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:84` | Un décodage en échec doit produire une question marquée `statut = 'suspendue'` et non une exception qui bloque l'application. | — |
| `DUC-V2-167` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:103` | Seuls `reponses_correctes` et `explication` doivent être encodés dans le format livré. | — |
| `DUC-V2-168` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:126` | L'encodage UTF-8 DOUT passer par `TextEncoder`, jamais par `unescape(encodeURIComponent(...))`. | — |
| `DUC-V2-169` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:144` | Le décodeur DOUT accepter les variantes URL-safe (`-`/`_`) par tolérance, tout en émettant le format standard. | — |
| `DUC-V2-170` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:167` | Le pipeline DOUT produire un Base64 déterministe, reproductible bit à bit entre deux exécutions sur la même entrée. | — |
| `DUC-V2-171` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:171` | Un test de non-régression DOUT vérifier que l'encodeur JavaScript et l'encodeur Python produisent la **même chaîne** pour un jeu d'échantillon. | — |
| `DUC-V2-172` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:185` | Aucune fonctionnalité de la V2 ne doit reposer sur l'obfuscation pour garantir une intégrité ou un secret. | — |
| `DUC-V2-173` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:188` | Les scores affichés au candidat DOIVENT être présentés comme des indicateurs d'apprentissage, jamais comme une attestation d'intégrité. | — |
| `DUC-V2-174` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:209` | L'empreinte d'un domaine DOUT être calculée sur le contenu décodé canonique, et non sur le fichier livré. | — |
| `DUC-V2-175` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md:212` | Le manifeste DOUT permettre de détecter un domaine modifié sans recharger le catalogue entier. | — |
| `DUC-V2-176` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:37` | Tous les 15 domaines doivent avoir un fichier, même vide. Un domaine sans fichier est traité comme un domaine sans question. | — |
| `DUC-V2-177` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:41` | Chaque fichier de domaine DOUT contenir un tableau JSON d'objets Question, et rien d'autre. | — |
| `DUC-V2-178` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:121` | La somme des `nombre` par domaine doit être exactement égale à `nombre_questions`. | — |
| `DUC-V2-179` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:165` | Le `slug` de chaque entrée du manifeste DOUT être obtenu par la règle `slug = domaine.replace('_', '-')`, et le champ `fichier` DOUT valoir `slug + '.json'`. | — |
| `DUC-V2-180` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:169` | Le client DOUT résoudre le fichier d'un domaine par cette même règle, et ne DOUT maintenir aucune table de correspondance séparée. | — |
| `DUC-V2-181` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:173` | Le `domaine` porté par chaque question d'un fichier DOUT être exactement le domaine dont le nom dérive ce fichier, vérifié par la règle inverse `fichier.removesuffix('.json').replace('-', '_')`. | — |
| `DUC-V2-182` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:177` | La version du manifeste doit suivre le semver : | — |
| `DUC-V2-183` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:206` | La compilation DOUT être atomique : en cas d'erreur, aucun fichier du catalogue n'est modifié. | `SPEC/50-CONTENU/01-chaine-production.md:159` |
| `DUC-V2-184` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:209` | La compilation DOUT échouer si le catalogue est vide, et refuser de publier un catalogue de moins de 1 000 questions sans `--force-explicite` et une raison fournie. | — |
| `DUC-V2-185` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:213` | La compilation DOUT échouer si un domaine contient moins de 3 questions `publie` alors que le domaine est listé comme actif dans une épreuve. | — |
| `DUC-V2-186` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:217` | Le manifeste ne DOUT être écrit que si tous les contrôles préalables passent. | — |
| `DUC-V2-187` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:240` | La compilation DOUT échouer si un identifiant figure à la fois dans le catalogue et dans la liste des réservés. | — |
| `DUC-V2-188` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:260` | Les contrôles bloquants DOIVENT faire échouer la compilation. | — |
| `DUC-V2-189` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:263` | Les avertissements DOIVENT être listés dans le rapport de compilation, avec le compte par type. | — |
| `DUC-V2-190` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:266` | La distribution des bonnes réponses sur les 1 360 questions DOUT être vérifiée à la compilation, et l'écart entre l'indice le plus et le moins fréquent doit être ≤ 1 pour 1 000 questions. | — |
| `DUC-V2-191` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:272` | Le client DOUT comparer la version du manifeste distant à la version locale avant tout téléchargement. | — |
| `DUC-V2-192` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:278` | Un domaine dont le téléchargement échoue DOUT conserver sa version locale, et l'échec ne doit pas empêcher l'utilisation du reste du catalogue. | — |
| `DUC-V2-193` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:282` | Le manifeste DOIT être mis en cache par le service worker, afin que la comparaison de version fonctionne hors-ligne. | — |
| `DUC-V2-194` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:11` | Le fichier `sql/supabase-schema.sql` du dépôt V2 DOUT être une copie exacte du fichier normatif `SPEC/20-MODELE-DONNEES/04-sql-supabase.sql`, régénérée par la chaîne d'outils. | — |
| `DUC-V2-195` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:16` | Un seul chemin d'exécution du DDL cloud ne DOIT être cité dans la documentation : `sql/supabase-schema.sql`. | — |
| `DUC-V2-196` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:41` | Les énumérations DOIVENT être représentées par des tables de référence, et non par des types `enum` : ajouter une valeur ne doit pas nécessiter une migration destructrice. | — |
| `DUC-V2-197` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:45` | La table `modes_session` DOIT contenir exactement les quatre modes `standard`, `unidisciplinaire`, `entrainement` et `specialite`, et la contrainte de clé étrangère sur `exam_sessions.mode` DOIT les accepter tous les quatre. | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:196` |
| `DUC-V2-198` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:96` | La colonne `question_id` DOIT être en `varchar(64)` — et non `varchar(32)` comme en V1 — afin d'accepter les identifiants normalisés `{PREFIXE}-{DOMAINE}-{NNNN}`, et la contrainte `unique (user_id, question_id)` DOUT exister. | — |
| `DUC-V2-199` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:123` | `est_admin()` DOIT être une fonction `SECURITY DEFINER` avec `search_path` fixé, et EXÉCUTE DOIT être révoqué à `anon` et `public`, accordé à `authenticated`. | — |
| `DUC-V2-200` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:127` | Le profil `profiles` DOIT être créé automatiquement à l'inscription, par un déclencheur `AFTER INSERT ON auth.users`, et non par le client. | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:57` |
| `DUC-V2-201` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:140` | La RLS DOIT être activée sur les quatre tables `profiles`, `exam_sessions`, `question_reports` et `report_reviews`. | — |
| `DUC-V2-202` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:143` | Toutes les politiques d'administration DOIVENT s'appuyer sur `public.est_admin()`, et non sur une comparaison directe de rôle dans chaque politique. | — |
| `DUC-V2-203` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:147` | Un utilisateur non-admin ne DOIT pouvoir lire que la ligne de profil qui le concerne. | — |
| `DUC-V2-204` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:150` | La mise à jour de `est_autorise` DOIT être réservée : `UPDATE` global révoqué à `authenticated`, seul `UPDATE (est_autorise)` accordé, et la politique vérifie `est_admin()`. | — |
| `DUC-V2-205` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:165` | Le rôle `anon` ne DOIT recevoir aucun droit en lecture ni en écriture sur les tables de la plateforme. | — |
| `DUC-V2-206` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:178` | Le schéma cloud ne DOIT pas contenir de table `questions` : le catalogue est un artefact versionné dans le dépôt, embarqué dans l'application. | — |
| `DUC-V2-207` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/10-base-cloud.md:198` | La promotion d'un compte en administrateur DOIT se faire par une instruction SQL explicite, jamais par l'interface. | — |
| `DUC-V2-208` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:97` | Le catalogue publié DOUT être obtenu de la population migrée par retrait des seules questions redondantes au sens du §2.1 ; chaque question retirée DOUT recevoir le statut `retire` et figurer dans `data/catalogue/reserved-ids.json` avec son motif, afin de ne jamais être réattribuée ni tirée dans une épreuve. | — |
| `DUC-V2-209` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:103` | Sur la population migrée de 1 360 questions, le dédoublonnage intra-domaine retire **106** questions — 105 doublons exacts à 100 % et un doublon à 88,89 % — et laisse **1 254** questions publiées. | — |
| `DUC-V2-210` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md:122` | Les trois nombres — 1 360 migrées, 106 réservées, 1 254 publiées — DOIVENT être cohérents entre eux : 1 360 − 106 = 1 254, et le nombre publié DOUT être égal à la somme des questions publiées par domaine au §4.10. | — |
| `DUC-V2-212` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:124` | Le manifeste DOIT porter le nombre de questions | — |
| `DUC-V2-213` | `20-MODELE-DONNEES` | `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md:131` | Le manifeste DOIT exposer le nombre de questions réservées (`nombre_questions_reservees`, valeur 106) afin que le client puisse rendre compte de l'écart entre le corpus migré et le catalogue publié sans avoir à lire le fichier de correspondance. | — |
| `DUC-V2-251` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:84` | L'entraînement par matière DOUT proposer uniquement les matières disposant d'au moins 3 questions publiées. | — |
| `DUC-V2-252` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:87` | L'entraînement par matière DOUT tirer 40 questions de la matière choisie et durer 40 minutes. | — |
| `DUC-V2-253` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:125` | Le mode révision libre ne DOIT PAS alimenter les statistiques par question. | — |
| `DUC-V2-254` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:128` | Le mode révision libre ne DOUT PAS créer d'entrée de reprise de séance. | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:245` |
| `DUC-V2-255` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:131` | Une session de révision libre DOUT être enregistrée dans l'historique local. | — |
| `DUC-V2-256` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:134` | Une session de révision libre DOUT être mise en file de synchronisation cloud comme toute autre session. | — |
| `DUC-V2-257` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:137` | En révision libre, l'explication et la bonne réponse DOIVENT s'afficher immédiatement après la validation de la question. | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:111` |
| `DUC-V2-258` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:141` | En révision libre, le chronomètre DOUT être absent. | — |
| `DUC-V2-259` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:144` | La longueur par défaut de la révision libre est de 20 questions. | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:168` |
| `DUC-V2-260` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:181` | Toutes les épreuves DOIVENT mélanger l'ordre des questions et l'ordre des propositions. | — |
| `DUC-V2-261` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md:184` | Après validation d'une réponse, le candidat ne DOUT PAS pouvoir revenir à la question précédente. | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:210` |
| `DUC-V2-262` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:28` | L'application DOUT comporter exactement quatre écrans : accueil, session, bilan et administration. | — |
| `DUC-V2-263` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:31` | L'affichage d'un écran DOUT remonter la page en haut. | — |
| `DUC-V2-264` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:34` | Un écran non autorisé (administration pour un non-admin) ne DOUT pas être rendu. | — |
| `DUC-V2-265` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:47` | Chaque modale DOUT pouvoir être fermée par le bouton de fermeture, par la touche `Échap` et par un clic sur l'arrière-plan. | — |
| `DUC-V2-266` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:51` | Une modale ouverte DOUT piéger le focus et le renvoyer à la fermeture. | `SPEC/40-INTERFACE/02-composants.md:146` |
| `DUC-V2-267` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:111` | Le bandeau de reprise DOUT être visible sur l'écran d'accueil lorsqu'une session est en cours. | — |
| `DUC-V2-268` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:114` | Le bandeau de reprise DOUT afficher la position, la matière et le nombre total de questions. | — |
| `DUC-V2-269` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:122` | Les quatre statistiques rapides DOIVENT être calculées à partir des données locales réelles. | — |
| `DUC-V2-270` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:139` | La section progression DOUT afficher la couverture, la barre, le décompte, le détail par matière, l'évolution et les conseils. | — |
| `DUC-V2-271` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:143` | Le détail par matière ne DOUT afficher que les domaines effectivement travaillés. | — |
| `DUC-V2-272` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:162` | Les sélecteurs de matière DOIVENT être construits à partir du catalogue chargé, jamais d'une liste figée. | — |
| `DUC-V2-273` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:165` | Le sélecteur de matière DOIT exclure les domaines disposant de moins de 3 questions publiées. | — |
| `DUC-V2-274` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:203` | L'écran de session DOUT afficher le chronomètre, la matière, le compteur de questions, la barre de progression, l'énoncé, les quatre propositions et l'action principale. | — |
| `DUC-V2-275` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:207` | Les propositions DOIVENT être identifiées par les lettres A, B, C, D. | — |
| `DUC-V2-276` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:213` | Le bouton de retour à l'accueil DOUT demander confirmation si des réponses ont déjà été données. | — |
| `DUC-V2-277` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:245` | L'écran d'administration DOIT être accessible uniquement à un utilisateur de rôle `admin`. | — |
| `DUC-V2-278` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:248` | L'écran d'administration DOUT présenter les KPI, le graphique, la table des comptes et la table des signalements. | — |
| `DUC-V2-279` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:264` | Chaque navigation DOUT être réversible par une action explicite, à l'exception de la fin de session. | — |
| `DUC-V2-280` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:267` | Toute navigation qui interrompt une session en cours DOUT demander confirmation. | — |
| `DUC-V2-281` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:278` | La mise en page DOUT être utilisable à 360 px de large. | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:54` |
| `DUC-V2-282` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:281` | Aucun élément interactif ne DOUT avoir une cible tactile inférieure à 44 × 44 px sur mobile. | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:57` |
| `DUC-V2-283` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:284` | Les tableaux d'administration DOIVENT être scrollables horizontalement sur mobile, sans tronquer les colonnes. | `SPEC/40-INTERFACE/02-composants.md:167` |
| `DUC-V2-284` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:299` | Le compteur de questions DOIT être annoncé par un lecteur d'écran lors du changement. | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:112` |
| `DUC-V2-285` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:302` | Les animations DOIVENT être désactivées si `prefers-reduced-motion: reduce` est actif. | `SPEC/40-INTERFACE/01-design-system.md:211`, `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:139` |
| `DUC-V2-286` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md:305` | Toute action déclenchable au pointeur DOIT l'être aussi au clavier. | — |
| `DUC-V2-287` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:15` | Le moteur de tirage DOIT être une fonction pure, sans effet de bord, paramétrable par une source d'aléatoire. | — |
| `DUC-V2-288` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:58` | Le tirage doit produire un **rapport de composition** indiquant le nombre de questions effectivement tirées par domaine et par thème, et le déficit éventuel. | — |
| `DUC-V2-289` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:62` | Si le déficit est supérieur à zéro, l'épreuve ne DOIT PAS être proposée au candidat ; un message explicite doit indiquer ce qui manque. | — |
| `DUC-V2-290` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:77` | La répartition proportionnelle DOUT utiliser la formule `max(1, min(disponibles, round(quota × disponibles / total_disponible)))`. | — |
| `DUC-V2-291` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:99` | L'ajustement DOUT garantir que la somme des quotas par section est exactement égale au quota de la section, dès que le total disponible le permet. | — |
| `DUC-V2-292` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:113` | Les trois modes de répartition DOIVENT être implémentés et testés. | — |
| `DUC-V2-293` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:137` | Le mélange des propositions DOUT recalculer les index des bonnes réponses après permutation. | — |
| `DUC-V2-294` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:140` | Une question `multiple` DOUT conserver l'ensemble de ses bonnes réponses après permutation, et l'ordre des propositions ne doit pas changer la justesse. | — |
| `DUC-V2-295` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:144` | Le tirage DOUT produire des questions | — |
| `DUC-V2-296` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:173` | Le tirage de la culture générale DOUT alterner entre les thèmes prioritaires, afin qu'aucun thème ne dépasse 40 % du quota. | — |
| `DUC-V2-297` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:177` | Le tirage de la culture générale DOUT compléter par les thèmes complémentaires si les thèmes prioritaires sont insuffisants. | — |
| `DUC-V2-298` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:181` | Si le quota de culture générale reste impossible à satisfaire, l'épreuve DOUT être refusée avec un message nommant le nombre de questions manquantes. | — |
| `DUC-V2-299` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:189` | L'ordre des questions DOUT être tiré aléatoirement à chaque lancement d'épreuve. | — |
| `DUC-V2-300` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:192` | Deux lancements successifs de la même épreuve sur le même catalogue ne DOIVENT pas produire le même ordre, sauf si la source d'aléatoire est explicitement injectée (cas de test). | — |
| `DUC-V2-301` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:210` | Le moteur de tirage DOUT accepter une source d'aléatoire injectable, afin que les tests soient reproductibles. | — |
| `DUC-V2-302` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:213` | Un tirage avec source déterministe DOUT produire exactement la même liste de questions à chaque exécution. | — |
| `DUC-V2-303` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:220` | Le moteur de tirage DOUT exclure toute question dont le `statut` n'est pas `publie`. | — |
| `DUC-V2-304` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:231` | Le tirage DOUT s'appuyer sur le catalogue local (IndexedDB), jamais sur un appel réseau. | — |
| `DUC-V2-305` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/03-tirage-et-composition.md:248` | Le rapport de composition DOUT être journalisé (console + journal applicatif) à chaque lancement d'épreuve. | — |
| `DUC-V2-306` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:69` | Le démarrage d'une session DOUT être refusé avec un message explicite si la composition est incomplète. | — |
| `DUC-V2-307` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:72` | Une session abandonnée DOUT être enregistrée avec l'état `abandonnee` et ne pas compter dans les scores. | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:228` |
| `DUC-V2-308` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:100` | Une question sans réponse sélectionnée DOUT être refusée, avec un message expliquant pourquoi. | — |
| `DUC-V2-309` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:115` | Une réponse validée ne DOIT PAS pouvoir être modifiée. | — |
| `DUC-V2-310` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:151` | Un dépassement du temps prévu de plus de 30 secondes DOUT être considéré comme une anomalie et journalisé. | — |
| `DUC-V2-311` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:154` | Le chronomètre DOUT être absent des épreuves sans chronomètre. | — |
| `DUC-V2-312` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:157` | Le chronomètre DOUT s'afficher au format `mm:ss`, avec deux chiffres pour les minutes et les secondes. | — |
| `DUC-V2-313` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:160` | Le chronomètre DOUT passer en état visuel « urgent » sous 5 minutes restantes. | `SPEC/40-INTERFACE/02-composants.md:200` |
| `DUC-V2-314` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:168` | Le retour au premier plan DOUT déclencher un recalcul immédiat du temps restant. | — |
| `DUC-V2-315` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:203` | Une session terminée DOUT être enregistrée localement et mise en file de synchronisation cloud. | — |
| `DUC-V2-316` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:206` | La clôture DOUT exempler la feuille de correction et afficher l'écran de bilan. | — |
| `DUC-V2-317` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:209` | La synchronisation cloud ne DOUT PAS bloquer l'affichage du bilan. | — |
| `DUC-V2-318` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:225` | L'écran d'accueil DOUT proposer la reprise d'une session en cours, avec la position et la matière. | — |
| `DUC-V2-319` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:242` | L'état de reprise DOUT être sauvegardé après **chaque** validation de réponse. | — |
| `DUC-V2-320` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:256` | Le signalement ne DOUT PAS interrompre la session ni perdre la réponse déjà validée. | — |
| `DUC-V2-321` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/04-session-et-chronometre.md:269` | La clôture d'une session DOUT être idempotente : un double déclenchement ne doit créer qu'une seule entrée dans l'historique. | — |
| `DUC-V2-322` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:32` | Le bilan DOUT afficher le score, le maximum, le pourcentage, la durée, la matière, le mode et la date de la session. | — |
| `DUC-V2-323` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:35` | Le pourcentage DOIT être arrondi à l'entier le plus proche. | — |
| `DUC-V2-324` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:49` | La mention DOUT utiliser la couleur de la variable CSS correspondante, appliquée via une classe (et non un style inline), afin que le thème reste pilotable. | — |
| `DUC-V2-325` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:77` | La correction DOUT afficher, pour chaque question, la réponse du candidat, la bonne réponse et l'explication. | — |
| `DUC-V2-326` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:80` | Une question omise DOUT afficher « Aucune » comme réponse du candidat. | — |
| `DUC-V2-327` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:83` | Chaque entrée de correction DOUT permettre au candidat de signaler la question. | — |
| `DUC-V2-328` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:86` | La feuille de correction DOUT présenter les questions dans l'ordre de la session. | — |
| `DUC-V2-329` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:109` | Le bilan DOUT proposer « Refaire une session » et « Revoir les questions ratées ». | — |
| `DUC-V2-330` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:112` | « Revoir les questions ratées » DOUT ouvrir une session de révision libre ne contenant que les questions ratées, dans la limite de la longueur maximale. | — |
| `DUC-V2-331` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:122` | Le bilan DOUT être reconstruit depuis la session enregistrée. | — |
| `DUC-V2-332` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:125` | Un historique de sessions consultable DOUT permettre de revoir le bilan d'une session passée. | — |
| `DUC-V2-333` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:137` | La correction DOUT utiliser la copie des questions figée dans la session, afin qu'une modification ultérieure du catalogue ne modifie pas un bilan déjà rendu. | — |
| `DUC-V2-334` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/05-correction-et-bilan.md:141` | Une session reprise après une longue absence DOUT afficher la durée **réelle** de travail, hors temps d'absence. | — |
| `DUC-V2-335` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:69` | Le tri DOIT être **stable** : à taux d'échec égal, l'ordre d'origine est conservé. En JavaScript, `Array.prototype.sort` est stable depuis ES2019 — le tri V1 n'a pas à être modifié, mais le comportement doit être verrouillé par un test. | — |
| `DUC-V2-336` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:74` | Le tri Leitner ne DOIT s'appliquer qu'au mode révision libre ; les autres épreuves sont tirées au hasard. | — |
| `DUC-V2-337` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:99` | Le tableau de bord DOUT afficher : questions vues, couverture, taux de réussite, série active, nombre de sessions, score moyen et temps de travail. | — |
| `DUC-V2-338` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:156` | Le tableau de bord DOUT présenter l'historique des sessions terminées, avec score et durée, et permettre d'en rouvrir le bilan. | — |
| `DUC-V2-339` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md:160` | Les sessions abandonnées ne DOIVENT PAS apparaître dans l'historique par défaut ; un filtre DOUT permettre de les inclure. | — |
| `DUC-V2-340` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:13` | L'application DOUT être pleinement utilisable sans compte. | — |
| `DUC-V2-341` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:16` | Aucune fonctionnalité de révision ne DOIT dépendre d'un compte. | — |
| `DUC-V2-342` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:50` | La validation du mot de passe DOUT exiger au moins 8 caractères, une lettre et un chiffre. | — |
| `DUC-V2-343` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:61` | L'inscription ne DOUT pas révéler si un courriel existe déjà (codes d'erreur de Supabase neutralisés en un message unique). | — |
| `DUC-V2-344` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:79` | Un échec d'authentification DOUT afficher un message unique, sans révéler si le courriel ou le mot de passe est en cause. | — |
| `DUC-V2-345` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:85` | La connexion DOUT déclencher la synchronisation de la file d'attente locale. | — |
| `DUC-V2-346` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:100` | La réinitialisation ne DOUT pas révéler l'existence d'un compte. | — |
| `DUC-V2-347` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:103` | Le lien de réinitialisation DOUT rediriger vers l'origine de l'application, avec un fragment `#reinitialisation` permettant d'afficher le bon formulaire. | — |
| `DUC-V2-348` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:117` | Le rôle DOUT être relu depuis la base à chaque changement de contexte, afin de prendre en compte une révocation sans rechargement complet. | — |
| `DUC-V2-349` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:156` | Le graphique des sessions DOUT couvrir les 24 dernières heures, regroupées par heure. | — |
| `DUC-V2-350` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:159` | Si la bibliothèque de graphique est indisponible, une représentation textuelle de remplacement DOIT être affichée. | `SPEC/40-INTERFACE/02-composants.md:262` |
| `DUC-V2-351` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:174` | La table des comptes DOUT permettre la recherche par nom ou courriel. | — |
| `DUC-V2-352` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:177` | La table des comptes DOUT permettre de filtrer par état d'autorisation et par activité. | — |
| `DUC-V2-353` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:180` | L'export CSV DOUT produire un fichier UTF-8 **avec BOM**, afin que les tableurs français lisent correctement les accents. | — |
| `DUC-V2-354` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:183` | Le CSV exporté DOUT échapper les caractères qui rompent le format : virgule, point-virgule, guillemet, saut de ligne. | — |
| `DUC-V2-355` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:186` | L'export CSV DOUT être déclenché côté client, sans exposer de clé d'API. | — |
| `DUC-V2-356` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:196` | Le détail d'activité d'un membre DOUT afficher ses 50 dernières séances. | — |
| `DUC-V2-357` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:199` | L'espace de gestion DOUT respecter la RLS : toutes les requêtes passent par les politiques, jamais par un accès direct non filtré. | — |
| `DUC-V2-358` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:225` | L'application DOUT démarrer sans configuration cloud, avec un bandeau explicite indiquant que les fonctions en ligne sont indisponibles. | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:227` |
| `DUC-V2-359` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:229` | La clé publique Supabase ne DOUT jamais être confondue avec une clé secrète ; elle est destinée à être exposée. | — |
| `DUC-V2-360` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:251` | Le profil et le rôle DOIVENT être rafraîchis à chaque retour au premier plan, afin de prendre en compte une modification d'autorisation ou de rôle. | — |
| `DUC-V2-361` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:265` | Aucun contenu provenant du catalogue ou de la base ne DOUT être inséré via `innerHTML` sans échappement. | — |
| `DUC-V2-362` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:268` | Les jetons d'authentification ne DOIVENT PAS être journalisés dans la console. | — |
| `DUC-V2-363` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:35` | Une spécialité DOIT déclarer ses domaines techniques, son libellé et son résumé. | — |
| `DUC-V2-364` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:116` | La disponibilité d'un concours de spécialité DOUT exiger que **chaque** domaine déclare atteigne le seuil de 3 questions publiées. | — |
| `DUC-V2-365` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:120` | Un concours de spécialité indisponible DOUT afficher la liste des domaines encore en préparation. | — |
| `DUC-V2-366` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:123` | Le nombre de questions techniques disponibles DOUT être comparé au quota technique du plan. | — |
| `DUC-V2-367` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:126` | La fonction d'évaluation de disponibilité DOIT être une fonction pure, testable sans DOM. | — |
| `DUC-V2-368` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:159` | Chaque domaine du parcours DOUT afficher son nombre de questions disponibles et son état de préparation. | — |
| `DUC-V2-369` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:162` | Le bouton du concours blanc de spécialité DOUT être désactivé tant que le parcours n'est pas prêt. | — |
| `DUC-V2-370` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:165` | Un motif de désactivation DOUT être affiché sous le bouton. | — |
| `DUC-V2-371` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:168` | Le parcours DOUT être rendu à partir des données du catalogue, sans donnée codée en dur dans l'interface. | — |
| `DUC-V2-372` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:183` | Le concours de spécialité DOUT tirer 40 questions techniques réparties proportionnellement sur les domaines de la spécialité. | — |
| `DUC-V2-373` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:187` | Le concours de spécialité DOUT tirer 20 questions de culture générale en alternance entre les thèmes prioritaires. | — |
| `DUC-V2-374` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:190` | Le concours de spécialité DOUT totaliser 60 questions. | — |
| `DUC-V2-375` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:193` | La répartition proportionnelle doit être **au moins égale à 1 question par domaine** disposant de questions (formule `max(1, …)`). | — |
| `DUC-V2-376` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:208` | La quantité minimale de questions techniques pour débloquer le concours est de 40 réparties sur 7 domaines, chacun ayant au moins 3 questions. En pratique, il faut au moins 44 questions au total pour que la répartition proportionnelle reste possible avec 40 tirées. | — |
| `DUC-V2-377` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:214` | L'écran de parcours DOUT afficher le nombre total de questions techniques disponibles, en plus du détail par domaine. | — |
| `DUC-V2-378` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:234` | Un lot ne peut être intégré au catalogue qu'après avoir été validé par le contrôleur. | `SPEC/50-CONTENU/03-regles-validation.md:19` |
| `DUC-V2-379` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:237` | Un lot ne peut être considéré comme validé pédagogiquement qu'après relecture manuelle ; la validation automatique ne vaut pas validation pédagogique. | `SPEC/50-CONTENU/01-chaine-production.md:124`, `SPEC/50-CONTENU/03-regles-validation.md:22` |
| `DUC-V2-380` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:253` | L'état de préparation des domaines DOUT être dérivé du catalogue, sans état stocké. | — |
| `DUC-V2-381` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:256` | La progression personnelle du candidat dans le parcours DOUT être dérivée des statistiques locales. | — |
| `DUC-V2-382` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:267` | L'affichage des parcours DOUT itérer sur les spécialités déclarées en données, sans code spécifique par spécialité. | — |
| `DUC-V2-383` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/08-parcours-specialite.md:271` | L'ajout d'une spécialité ne DOIT PAS nécessiter de modification du moteur de tirage ni du moteur de quiz. | — |
| `DUC-V2-384` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:59` | Le signalement DOUT être synchronisé immédiatement si le candidat est connecté et en ligne, et rester en file d'attente sinon. | — |
| `DUC-V2-385` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:69` | Le motif du signalement DOUT être obligatoire. | — |
| `DUC-V2-386` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:72` | Le commentaire du signalement ne DOUT pas dépasser 1 000 caractères. | — |
| `DUC-V2-387` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:87` | La détection de doublon DOUT être effectuée indépendamment de la validation des autres critères d'un lot. | `SPEC/50-CONTENU/03-regles-validation.md:105` |
| `DUC-V2-388` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:90` | Chaque anomalie DOUT être signalée | `SPEC/50-CONTENU/03-regles-validation.md:108`, `SPEC/50-CONTENU/03-regles-validation.md:237` |
| `DUC-V2-389` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:93` | Le rapport de contrôle d'un lot DOUT énumérer chaque rejet avec sa cause, sans doublon d'affichage. | — |
| `DUC-V2-390` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:110` | L'espace de gestion DOUT présenter les signalements dans une table filtrable par statut. | — |
| `DUC-V2-391` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:154` | Un signalement marqué « corrigé » DOUT être accompagné d'une note décrivant la correction apportée. | — |
| `DUC-V2-392` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:157` | L'interface d'administration ne DOIT PAS prétendre modifier le catalogue en production ; le suivi doit renvoyer à la chaîne de publication. | — |
| `DUC-V2-393` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:168` | Le compteur de signalements en attente DOUT être visible dans l'en-tête de l'espace de gestion. | — |
| `DUC-V2-394` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md:176` | Les signalements et leur historique de décisions ne DOIVENT pas être purgés par la commande de purge des sessions. | — |
| `DUC-V2-395` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:25` | L'absence de réseau ou de compte ne DOUT produire aucune erreur visible ni aucune perte de données. | — |
| `DUC-V2-396` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:37` | La file d'attente DOUT être ordonnée par horodatage d'insertion. | — |
| `DUC-V2-397` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:43` | Un élément ayant échoué plus de 10 fois doit être marqué `echec` et retiré de la file active, sans être perdu : il reste consultable dans l'historique local. | — |
| `DUC-V2-398` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:62` | La synchronisation ne DOUT jamais s'exécuter en parallèle avec elle-même. | — |
| `DUC-V2-399` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:65` | La synchronisation DOIT être déclenchée automatiquement au retour du réseau (`online`), à la connexion d'un compte, et après chaque session terminée. | — |
| `DUC-V2-400` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:69` | La synchronisation DOIT pouvoir être déclenchée manuellement depuis l'en-tête. | — |
| `DUC-V2-401` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:86` | La synchronisation d'une session déjà synchronisée ne DOUT créer aucune seconde ligne. | — |
| `DUC-V2-402` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:89` | La synchronisation d'un signalement déjà synchronisé ne DOUT créer aucune seconde ligne. | — |
| `DUC-V2-403` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:92` | Le client DOUT utiliser `upsert` sur les clés d'idempotence, et non `insert`. | — |
| `DUC-V2-404` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:106` | Une erreur 401 ne DOUT PAS provoquer la perte de la file d'attente. | — |
| `DUC-V2-405` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:109` | Une erreur 409 DOIT être traitée comme une synchronisation réussie, puisque la donnée est déjà présente. | — |
| `DUC-V2-406` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:112` | Toute erreur de synchronisation DOIT être visible dans l'interface (badge d'état), sans être bloquante. | — |
| `DUC-V2-407` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:127` | L'en-tête DOUT afficher l'état de synchronisation courant. | — |
| `DUC-V2-408` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:130` | L'état « hors ligne » DOUT être distinguable visuellement de l'état « local ». | — |
| `DUC-V2-409` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:145` | La synchronisation entre deux appareils ne DOUT pas générer de conflit sur les sessions. | — |
| `DUC-V2-410` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:148` | Le rattachement d'un candidat à un compte sur un second appareil ne DOUT pas écraser ses statistiques locales. | — |
| `DUC-V2-411` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:160` | La file d'attente DOUT être purgée des éléments envoyés, afin de ne pas croître indéfiniment. | — |
| `DUC-V2-412` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md:163` | La synchronisation ne DOUT PAS s'exécuter pendant une session de quiz en cours, afin de ne pas perturber le chronomètre. | — |
| `DUC-V2-413` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:232` | Le mode cloud ne DOUT être activé que si la configuration runtime fournit une URL Supabase et une clé `anon` toutes deux valides ; une configuration absente, incomplète ou mal formée DOIT conduire au mode local seul, sans erreur bloquante au démarrage. | — |
| `DUC-V2-414` | `30-FONCTIONNEL` | `SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md:237` | La configuration runtime DOIT être lisible par un humain depuis un seul fichier, sans dépendre du build, d'un bundler ni d'un fichier de variables d'environnement compilé. | — |
| `DUC-V2-461` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:68` | Les tokens de couleur de la V1 DOIVENT être reproduits à l'identique. | — |
| `DUC-V2-462` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:71` | Aucun composant ne DOUT utiliser une couleur littérale hors tokens, à l'exception des valeurs de la V1 qui n'ont pas de token (documentées en §6). | — |
| `DUC-V2-463` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:87` | La V2 DOIT charger la police Inter avec un repli système fonctionnel, et ne DOIT pas devenir inutilisable si la police est absente. | — |
| `DUC-V2-464` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:91` | Les titres DOIVENT utiliser la pile serif (Georgia). | — |
| `DUC-V2-465` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:124` | Le rayon asymétrique `5px 15px 5px 15px` des boutons DOIT être conservé : c'est un élément signature de l'interface V1. | — |
| `DUC-V2-466` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:148` | La feuille de style V1 (1 378 lignes) DOUT être découpée en ces 9 fichiers, sans perte de règle. | — |
| `DUC-V2-467` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:151` | L'ordre d'import CSS DOUT être : tokens → base → layout → composants → écrans → responsive. | — |
| `DUC-V2-468` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:165` | Le masquage des écrans DOUT passer par la classe `.cache`, et non par `display: none` inline, afin que les transitions restent possibles. | — |
| `DUC-V2-469` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:181` | La V2 ne DOUT utiliser que les seuils 400, 560, 768 et 1 024 px. | — |
| `DUC-V2-470` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:184` | Aucun style ne DOUT être redéfini par une media query située après une couche de refonte qui le surchargeait en V1 : le découpage V2 place `responsive.css` en dernier. | — |
| `DUC-V2-471` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:199` | Ces trois exceptions DOIVENT être documentées si elles sont conservées, ou converties en tokens. | — |
| `DUC-V2-472` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:226` | Le texte informatif DOUT respecter un contraste d'au moins 4,5:1. `--ink-muted` est réservé aux éléments non textuels (icônes, ornements) ou aux textes ≥ 18 px semi-grands. | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:69` |
| `DUC-V2-473` | `40-INTERFACE` | `SPEC/40-INTERFACE/01-design-system.md:239` | L'interface d'administration DOUT être visuellement distincte de l'espace candidat, tout en partageant le même design system. | — |
| `DUC-V2-474` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:28` | Les composants listés ci-dessus DOIVENT exister et être utilisés de façon cohérente sur les quatre écrans. | — |
| `DUC-V2-475` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:31` | Un composant de bouton DOIT avoir un état `:hover`, un état `:focus-visible` et un état `:disabled` visuellement distincts. | — |
| `DUC-V2-476` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:54` | Un bouton désactivé DOUT expliquer la raison de la désactivation dans un texte adjacent. | — |
| `DUC-V2-477` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:57` | Le libellé d'un bouton principal DOIT être un verbe d'action. | — |
| `DUC-V2-478` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:74` | Une carte actionnable DOIT être un élément natif (`<button>` ou `<a>`), afin d'être atteignable au clavier. | — |
| `DUC-V2-479` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:91` | Chaque champ de formulaire DOIT avoir un libellé associé par `for` / `id`. | — |
| `DUC-V2-480` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:94` | Les messages d'erreur de formulaire DOIVENT être associés au champ et annoncés. | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:115` |
| `DUC-V2-481` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:110` | Le statut d'un domaine dans le parcours DOUT être signalé par un badge, en plus d'un texte. | — |
| `DUC-V2-482` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:126` | Les bandeaux informatifs DOIVENT utiliser `role="status"`, et les bandeaux d'erreur `role="alert"`. | — |
| `DUC-V2-483` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:149` | Une modale DOUT pouvoir être fermée par la touche `Échap`. | — |
| `DUC-V2-484` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:165` | Les en-têtes de colonne DOIVENT porter `scope="col"`. | — |
| `DUC-V2-485` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:185` | Les chiffres des tuiles DOIVENT utiliser des chiffres tabulaires, pour éviter le décalage au changement de valeur. | — |
| `DUC-V2-486` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:218` | Les propositions DOIVENT être des `<button>` avec `aria-pressed` reflétant l'état de sélection. | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:123` |
| `DUC-V2-487` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:221` | Après correction immédiate, la bonne réponse DOUT être identifiée visuellement **et** annoncée dans le texte de l'explication. | — |
| `DUC-V2-488` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:237` | Chaque entrée de correction DOUT signaler visuellement la justesse par une bordure gauche colorée. | — |
| `DUC-V2-489` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:249` | Les messages éphémères ne DOIVENT pas remplacer un message d'erreur persistant. | — |
| `DUC-V2-490` | `40-INTERFACE` | `SPEC/40-INTERFACE/02-composants.md:270` | Le CSV exporté DOUT être encodé en UTF-8 avec BOM et utiliser le point-virgule comme séparateur. | — |
| `DUC-V2-491` | `40-INTERFACE` | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:12` | La grille des statistiques rapides DOIT passer à 2 colonnes sous 768 px et à 1 colonne sous 560 px. | — |
| `DUC-V2-492` | `40-INTERFACE` | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:15` | La grille des domaines du parcours DOUT se réorganiser sans perte d'information, quel que soit le nombre de domaines. | — |
| `DUC-V2-493` | `40-INTERFACE` | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:60` | La navigation principale DOUT rester accessible sur mobile par un bouton dédié. | — |
| `DUC-V2-494` | `40-INTERFACE` | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:87` | Le style de focus visible ne DOUT jamais être supprimé. | — |
| `DUC-V2-495` | `40-INTERFACE` | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:97` | Chaque écran ne DOUT avoir qu'un seul `<h1>`. | — |
| `DUC-V2-496` | `40-INTERFACE` | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:99` | La hiérarchie des titres ne DOUT pas sauter de niveau. | — |
| `DUC-V2-497` | `40-INTERFACE` | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:148` | Tout élément décoratif DOUT porter `aria-hidden="true"`. | — |
| `DUC-V2-498` | `40-INTERFACE` | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:162` | Les tests d'accessibilité DOIVENT être exécutables sans navigateur. | — |
| `DUC-V2-499` | `40-INTERFACE` | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:184` | Un lien d'évitement vers le contenu principal DOUT être la première cible focusable de la page. | — |
| `DUC-V2-500` | `40-INTERFACE` | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:187` | L'ordre de tabulation ne DOUT pas être perturbé par des éléments à `tabindex` positif. | — |
| `DUC-V2-501` | `40-INTERFACE` | `SPEC/40-INTERFACE/03-responsive-et-accessibilite.md:200` | L'état du réseau DOIT être exposé par une région live, et l'icône seule ne doit pas porter l'information. | — |
| `DUC-V2-541` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:44` | La production de questions DOUT se faire hors de la plateforme ; l'application ne génère pas de questions. | — |
| `DUC-V2-542` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:48` | Un lot ne DOUT franchir l'étape 4 qu'après être passé par les étapes 2 et 3. | — |
| `DUC-V2-543` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:54` | L'étape 5 DOUT produire un manifeste à jour. | — |
| `DUC-V2-544` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:84` | Un lot de production DOUT contenir exactement 20 questions appartenant à un seul domaine. | — |
| `DUC-V2-545` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:87` | Un lot de production DOUT répartir les bonnes réponses exactement à raison de 5 par lettre. | — |
| `DUC-V2-546` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:90` | Le prompt de génération DOIT être versionné dans le dépôt comme un artefact de spécification. | — |
| `DUC-V2-547` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:108` | Le contrôleur DOUT produire un rapport lisible en français, listant chaque erreur et chaque avertissement, et un verdict final. | — |
| `DUC-V2-548` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:112` | Le contrôleur ne DOUT modifier aucun fichier. | — |
| `DUC-V2-549` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:143` | L'import DOUT être refusé si la trace de relecture est absente, sauf option explicite `--forcer-sans-relecture` réservée au mainteneur. | — |
| `DUC-V2-550` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:147` | L'import DOUT archiver le lot et ses métadonnées. | `SPEC/50-CONTENU/03-regles-validation.md:268` |
| `DUC-V2-551` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:173` | Une publication de contenu DOUT passer par la CI, qui rejoue la compilation et la validation du catalogue. | — |
| `DUC-V2-552` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:176` | Le manifeste du catalogue DOUT être mis à jour dans la même commit que les questions. | — |
| `DUC-V2-553` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:198` | La chaîne de production DOUT être rejouable depuis le dépôt seul, sans dépendance à un dossier local absent. | — |
| `DUC-V2-554` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:204` | Tous les scripts du pipeline DOIVENT utiliser des chemins relatifs au dépôt, jamais des chemins absolus ni des séparateurs Windows codés en dur. | — |
| `DUC-V2-555` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:208` | Toutes les dépendances Python du pipeline DOIVENT être déclarées dans `outils/requirements.txt`. | — |
| `DUC-V2-556` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:211` | Le pipeline DOUT disposer de tests automatisés. | — |
| `DUC-V2-557` | `50-CONTENU` | `SPEC/50-CONTENU/01-chaine-production.md:214` | La compilation complète du catalogue (1 254 questions publiées) DOUT s'exécuter en moins de 5 secondes. | — |
| `DUC-V2-558` | `50-CONTENU` | `SPEC/50-CONTENU/02-format-des-lots.md:63` | Le contrôleur DOUT accepter les alias de clés listés ci-dessus. | `SPEC/50-CONTENU/03-regles-validation.md:147` |
| `DUC-V2-559` | `50-CONTENU` | `SPEC/50-CONTENU/02-format-des-lots.md:78` | Le contrôleur DOUT refuser une désignation ambiguë de la bonne réponse. | — |
| `DUC-V2-560` | `50-CONTENU` | `SPEC/50-CONTENU/02-format-des-lots.md:81` | Le contrôleur DOUT accepter les trois formes de désignation de la bonne réponse : index, lettre et texte exact. | `SPEC/50-CONTENU/03-regles-validation.md:157` |
| `DUC-V2-561` | `50-CONTENU` | `SPEC/50-CONTENU/02-format-des-lots.md:85` | Si le texte désigné ne correspond à aucune proposition exactement, une correspondance normalisée est tentée ; en cas d'échec toujours, la question est rejetée. | `SPEC/50-CONTENU/03-regles-validation.md:161` |
| `DUC-V2-562` | `50-CONTENU` | `SPEC/50-CONTENU/02-format-des-lots.md:129` | L'identifiant final DOUT respecter le format `{PREFIXE}-{DOMAINE}-{NNNN}` et ne doit jamais entrer en collision avec un identifiant existant. | — |
| `DUC-V2-563` | `50-CONTENU` | `SPEC/50-CONTENU/02-format-des-lots.md:161` | La trace de relecture DOUT accompagner le lot archivé. | `SPEC/50-CONTENU/03-regles-validation.md:307` |
| `DUC-V2-564` | `50-CONTENU` | `SPEC/50-CONTENU/02-format-des-lots.md:178` | La source brute d'un lot et l'archive validée DOIVENT être conservées séparément. | — |
| `DUC-V2-565` | `50-CONTENU` | `SPEC/50-CONTENU/03-regles-validation.md:58` | Un lot contenant un motif interdit DOUT être rejeté. | — |
| `DUC-V2-566` | `50-CONTENU` | `SPEC/50-CONTENU/03-regles-validation.md:61` | La détection de motif interdit DOUT s'appliquer à l'énoncé **et** à chacune des quatre propositions. | — |
| `DUC-V2-567` | `50-CONTENU` | `SPEC/50-CONTENU/03-regles-validation.md:80` | Les avertissements DOIVENT tous figurer dans le rapport de contrôle et exigent une relecture ciblée. | — |
| `DUC-V2-568` | `50-CONTENU` | `SPEC/50-CONTENU/03-regles-validation.md:127` | La comparaison de similarité DOUT exclure la question courante de la liste des questions du lot. | — |
| `DUC-V2-569` | `50-CONTENU` | `SPEC/50-CONTENU/03-regles-validation.md:171` | La matière DOIT être normalisée avant contrôle, et les libellés accents/casse/espaces doivent être acceptés. | — |
| `DUC-V2-570` | `50-CONTENU` | `SPEC/50-CONTENU/03-regles-validation.md:184` | Le mode tolérant DOUT substituer un texte de relance explicite et DOUT émettre un avertissement correspondant. | — |
| `DUC-V2-571` | `50-CONTENU` | `SPEC/50-CONTENU/03-regles-validation.md:187` | Le mode tolérant ne DOUT jamais assouplir les règles de structure, de doublon ni de motif interdit. | — |
| `DUC-V2-572` | `50-CONTENU` | `SPEC/50-CONTENU/03-regles-validation.md:193` | L'intégration au catalogue DOUT se faire en mode strict. | — |
| `DUC-V2-573` | `50-CONTENU` | `SPEC/50-CONTENU/03-regles-validation.md:240` | Le rapport DOUT distinguer erreurs bloquantes et avertissements, et DOUT afficher la répartition des bonnes réponses. | — |
| `DUC-V2-574` | `50-CONTENU` | `SPEC/50-CONTENU/03-regles-validation.md:244` | Le rapport DOUT se terminer par un verdict explicite : « LOT VALIDÉ » ou « LOT REFUSÉ ». | — |
| `DUC-V2-575` | `50-CONTENU` | `SPEC/50-CONTENU/03-regles-validation.md:265` | Le fichier du catalogue ne DOIT être remplacé qu'après validation complète du contenu temporaire. | — |
| `DUC-V2-576` | `50-CONTENU` | `SPEC/50-CONTENU/03-regles-validation.md:285` | Chaque lot DOIT porter un identifiant conforme au format `{PREFIXE}-{DOMAINE}-{VERSION}`, avec un préfixe unique par domaine. | — |
| `DUC-V2-577` | `50-CONTENU` | `SPEC/50-CONTENU/04-prompt-generation.md:135` | Le prompt de génération DOIT rester versionné dans le dépôt et constituer la référence unique de production des lots techniques. | — |
| `DUC-V2-621` | `60-TESTS` | `SPEC/60-TESTS/01-strategie-et-plan.md:18` | Les tests DOIVENT être déterministes : aucune dépendance à `Math.random()` non injecté, à l'heure système ou à l'ordre d'exécution. | — |
| `DUC-V2-622` | `60-TESTS` | `SPEC/60-TESTS/01-strategie-et-plan.md:32` | Le runner de tests DOUT être intégré à Node (`node --test`), sans dépendance de runner supplémentaire. | — |
| `DUC-V2-623` | `60-TESTS` | `SPEC/60-TESTS/01-strategie-et-plan.md:35` | Le nombre de dépendances de développement ne DOUT pas dépasser 3 (`jsdom`, `ajv`, et un utilitaire de rapport facultatif). | — |
| `DUC-V2-624` | `60-TESTS` | `SPEC/60-TESTS/01-strategie-et-plan.md:55` | Une commande unique DOUT exécuter l'ensemble des tests et la validation de la spécification. | — |
| `DUC-V2-625` | `60-TESTS` | `SPEC/60-TESTS/01-strategie-et-plan.md:219` | Le pipeline DOUT disposer de tests automatisés couvrant l'acceptation, le refus et l'import. | — |
| `DUC-V2-626` | `60-TESTS` | `SPEC/60-TESTS/01-strategie-et-plan.md:224` | Les tests ne DOIVENT pas dépendre du catalogue de production pour tester la logique ; ils utilisent une fixture déterministe. | — |
| `DUC-V2-627` | `60-TESTS` | `SPEC/60-TESTS/01-strategie-et-plan.md:228` | Un test de non-régression DOUT toutefois valider le catalogue de production contre le schéma, pour garantir qu'il reste conforme. | — |
| `DUC-V2-628` | `60-TESTS` | `SPEC/60-TESTS/01-strategie-et-plan.md:250` | Les tests DOIVENT s'exécuter en moins de 20 secondes. | — |
| `DUC-V2-629` | `60-TESTS` | `SPEC/60-TESTS/01-strategie-et-plan.md:253` | Chaque test DOIT avoir un nom décrivant un comportement observable, et non une fonction interne. | — |
| `DUC-V2-661` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:14` | L'application DOUT être déployable en statique, sans étape de build. | — |
| `DUC-V2-662` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:17` | Le déploiement DOUT provenir de la branche `main` du dépôt GitHub, après passage de la CI. | — |
| `DUC-V2-663` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:82` | La CSP de production ne DOUT PAS contenir `unsafe-inline` pour `script-src`. | — |
| `DUC-V2-664` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:85` | Chart.js DOIT être servi localement, sans dépendance à un CDN externe. | — |
| `DUC-V2-665` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:88` | La directive `connect-src` DOUT autoriser `https://*.supabase.co`. | — |
| `DUC-V2-666` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:106` | Le fichier `SPEC/outils/valider_spec.py` ne DOIT PAS être accessible en production. | — |
| `DUC-V2-667` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:157` | La CI DOUT exécuter les tests front, les tests du pipeline et la validation de la spécification. | — |
| `DUC-V2-668` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:160` | La CI DOUT effectuer un audit de dépendances et une recherche de secrets. | — |
| `DUC-V2-669` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:163` | La CI DOUT vérifier que `vercel.json` déclare les en-têtes de sécurité attendus. | — |
| `DUC-V2-670` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:186` | Le service worker DOUT servir l'application hors-ligne complètement, y compris le catalogue. | — |
| `DUC-V2-671` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:189` | Le service worker ne DOUT PAS mettre en cache les requêtes vers Supabase. | — |
| `DUC-V2-672` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:192` | Le catalogue DOUT suivre une stratégie stale-while-revalidate, afin qu'une mise à jour du contenu soit visible sans invalidation en dur. | — |
| `DUC-V2-673` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:196` | Une nouvelle version du service worker DOUT proposer l'activation immédiate à l'utilisateur. | — |
| `DUC-V2-674` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:224` | Aucune clé secrète Supabase ne DOUT être présente dans le dépôt ni dans le code client. | — |
| `DUC-V2-675` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:250` | La confirmation par courriel DOIT être activée : c'est la barrière qui empêche l'usage abusif de la plateforme. | — |
| `DUC-V2-676` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:275` | Le manifeste DOUT déclarer `lang: "fr"` et `dir: "ltr"`. | — |
| `DUC-V2-677` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:278` | L'icône DOIT être un SVG unique, distinct et utilisable à toutes les tailles. | — |
| `DUC-V2-678` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:290` | Le déploiement DOUT être vérifié manuellement sur l'URL de production après chaque fusion. | — |
| `DUC-V2-679` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:302` | La perte du cache local DOUT être acceptée et documentée : les statistiques d'apprentissage ne sont pas synchronisées. | — |
| `DUC-V2-680` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:317` | L'application DOUT rester pleinement fonctionnelle pour la révision si Supabase ou le réseau sont indisponibles. | — |
| `DUC-V2-681` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:230` | La CI DOIT échouer si `config.js` ou le code client contiennent une valeur de type `service_role` ou `sb_secret_`. | — |
| `DUC-V2-682` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:233` | Le déploiement DOUT publier `config.js` avec un en-tête `Cache-Control` interdisant le cache périmé, afin qu'un changement d'environnement soit visible sans redéploiement. | — |
| `DUC-V2-683` | `70-DEPLOIEMENT` | `SPEC/70-DEPLOIEMENT/01-pipeline-ci.md:237` | Le service worker DOUT exclure `config.js` de son cache persistant et adopter pour cette ressource une stratégie « réseau d'abord, repli sur le cache ». | — |
| `DUC-V2-721` | `90-TRACABILITE` | `SPEC/90-TRACABILITE/03-checklist-recette.md:12` | Les scénarios de cette checklist DOIVENT être exécutés manuellement et validés avant toute livraison. | — |
| `DUC-V2-722` | `90-TRACABILITE` | `SPEC/90-TRACABILITE/03-checklist-recette.md:15` | Les scénarios DOIVENT être exécutés dans l'ordre indiqué, chaque scénario partant de l'état laissé par le précédent. | — |
| `DUC-V2-723` | `90-TRACABILITE` | `SPEC/90-TRACABILITE/03-checklist-recette.md:19` | Chaque scénario DOUT indiquer le résultat attendu et le résultat observé, en cas d'échec. | — |
| `DUC-V2-724` | `90-TRACABILITE` | `SPEC/90-TRACABILITE/03-checklist-recette.md:32` | Les cinq conditions préalables DOIVENT être vérifiées et satisfaites avant l'exécution des scénarios. | — |
| `DUC-V2-725` | `90-TRACABILITE` | `SPEC/90-TRACABILITE/03-checklist-recette.md:135` | La recette n'est validée que si les douze scénarios ont été exécutés, que leur résultat observé est conforme au résultat attendu, et que le tableau de la §5 est entièrement rempli. | — |

## 4. Réserves

Numéros libres, jamais réattribués. Ils sont disponibles pour des
exigences futures de la couche concernée.

| Couche | Réserves |
|---|---|
| `00-VISION` | `DUC-V2-049`, `DUC-V2-050`, `DUC-V2-051`, `DUC-V2-052`, `DUC-V2-053`, `DUC-V2-054`, `DUC-V2-055`, `DUC-V2-056`, `DUC-V2-057`, `DUC-V2-058`, `DUC-V2-059`, `DUC-V2-060` |
| `10-ARBORESCENCE` | `DUC-V2-066`, `DUC-V2-067`, `DUC-V2-068`, `DUC-V2-069`, `DUC-V2-070`, `DUC-V2-071`, `DUC-V2-072`, `DUC-V2-073`, `DUC-V2-074`, `DUC-V2-075`, `DUC-V2-076`, `DUC-V2-077`, `DUC-V2-078`, `DUC-V2-079`, `DUC-V2-080`, `DUC-V2-081`, `DUC-V2-082`, `DUC-V2-083`, `DUC-V2-084`, `DUC-V2-085`, `DUC-V2-086`, `DUC-V2-087`, `DUC-V2-088`, `DUC-V2-089`, `DUC-V2-090` |
| `20-MODELE-DONNEES` | `DUC-V2-211`, `DUC-V2-214`, `DUC-V2-215`, `DUC-V2-216`, `DUC-V2-217`, `DUC-V2-218`, `DUC-V2-219`, `DUC-V2-220`, `DUC-V2-221`, `DUC-V2-222`, `DUC-V2-223`, `DUC-V2-224`, `DUC-V2-225`, `DUC-V2-226`, `DUC-V2-227`, `DUC-V2-228`, `DUC-V2-229`, `DUC-V2-230`, `DUC-V2-231`, `DUC-V2-232`, `DUC-V2-233`, `DUC-V2-234`, `DUC-V2-235`, `DUC-V2-236`, `DUC-V2-237`, `DUC-V2-238`, `DUC-V2-239`, `DUC-V2-240`, `DUC-V2-241`, `DUC-V2-242`, `DUC-V2-243`, `DUC-V2-244`, `DUC-V2-245`, `DUC-V2-246`, `DUC-V2-247`, `DUC-V2-248`, `DUC-V2-249`, `DUC-V2-250` |
| `30-FONCTIONNEL` | `DUC-V2-415`, `DUC-V2-416`, `DUC-V2-417`, `DUC-V2-418`, `DUC-V2-419`, `DUC-V2-420`, `DUC-V2-421`, `DUC-V2-422`, `DUC-V2-423`, `DUC-V2-424`, `DUC-V2-425`, `DUC-V2-426`, `DUC-V2-427`, `DUC-V2-428`, `DUC-V2-429`, `DUC-V2-430`, `DUC-V2-431`, `DUC-V2-432`, `DUC-V2-433`, `DUC-V2-434`, `DUC-V2-435`, `DUC-V2-436`, `DUC-V2-437`, `DUC-V2-438`, `DUC-V2-439`, `DUC-V2-440`, `DUC-V2-441`, `DUC-V2-442`, `DUC-V2-443`, `DUC-V2-444`, `DUC-V2-445`, `DUC-V2-446`, `DUC-V2-447`, `DUC-V2-448`, `DUC-V2-449`, `DUC-V2-450`, `DUC-V2-451`, `DUC-V2-452`, `DUC-V2-453`, `DUC-V2-454`, `DUC-V2-455`, `DUC-V2-456`, `DUC-V2-457`, `DUC-V2-458`, `DUC-V2-459`, `DUC-V2-460` |
| `40-INTERFACE` | `DUC-V2-502`, `DUC-V2-503`, `DUC-V2-504`, `DUC-V2-505`, `DUC-V2-506`, `DUC-V2-507`, `DUC-V2-508`, `DUC-V2-509`, `DUC-V2-510`, `DUC-V2-511`, `DUC-V2-512`, `DUC-V2-513`, `DUC-V2-514`, `DUC-V2-515`, `DUC-V2-516`, `DUC-V2-517`, `DUC-V2-518`, `DUC-V2-519`, `DUC-V2-520`, `DUC-V2-521`, `DUC-V2-522`, `DUC-V2-523`, `DUC-V2-524`, `DUC-V2-525`, `DUC-V2-526`, `DUC-V2-527`, `DUC-V2-528`, `DUC-V2-529`, `DUC-V2-530`, `DUC-V2-531`, `DUC-V2-532`, `DUC-V2-533`, `DUC-V2-534`, `DUC-V2-535`, `DUC-V2-536`, `DUC-V2-537`, `DUC-V2-538`, `DUC-V2-539`, `DUC-V2-540` |
| `50-CONTENU` | `DUC-V2-578`, `DUC-V2-579`, `DUC-V2-580`, `DUC-V2-581`, `DUC-V2-582`, `DUC-V2-583`, `DUC-V2-584`, `DUC-V2-585`, `DUC-V2-586`, `DUC-V2-587`, `DUC-V2-588`, `DUC-V2-589`, `DUC-V2-590`, `DUC-V2-591`, `DUC-V2-592`, `DUC-V2-593`, `DUC-V2-594`, `DUC-V2-595`, `DUC-V2-596`, `DUC-V2-597`, `DUC-V2-598`, `DUC-V2-599`, `DUC-V2-600`, `DUC-V2-601`, `DUC-V2-602`, `DUC-V2-603`, `DUC-V2-604`, `DUC-V2-605`, `DUC-V2-606`, `DUC-V2-607`, `DUC-V2-608`, `DUC-V2-609`, `DUC-V2-610`, `DUC-V2-611`, `DUC-V2-612`, `DUC-V2-613`, `DUC-V2-614`, `DUC-V2-615`, `DUC-V2-616`, `DUC-V2-617`, `DUC-V2-618`, `DUC-V2-619`, `DUC-V2-620` |
| `60-TESTS` | `DUC-V2-630`, `DUC-V2-631`, `DUC-V2-632`, `DUC-V2-633`, `DUC-V2-634`, `DUC-V2-635`, `DUC-V2-636`, `DUC-V2-637`, `DUC-V2-638`, `DUC-V2-639`, `DUC-V2-640`, `DUC-V2-641`, `DUC-V2-642`, `DUC-V2-643`, `DUC-V2-644`, `DUC-V2-645`, `DUC-V2-646`, `DUC-V2-647`, `DUC-V2-648`, `DUC-V2-649`, `DUC-V2-650`, `DUC-V2-651`, `DUC-V2-652`, `DUC-V2-653`, `DUC-V2-654`, `DUC-V2-655`, `DUC-V2-656`, `DUC-V2-657`, `DUC-V2-658`, `DUC-V2-659`, `DUC-V2-660` |
| `70-DEPLOIEMENT` | `DUC-V2-684`, `DUC-V2-685`, `DUC-V2-686`, `DUC-V2-687`, `DUC-V2-688`, `DUC-V2-689`, `DUC-V2-690`, `DUC-V2-691`, `DUC-V2-692`, `DUC-V2-693`, `DUC-V2-694`, `DUC-V2-695`, `DUC-V2-696`, `DUC-V2-697`, `DUC-V2-698`, `DUC-V2-699`, `DUC-V2-700`, `DUC-V2-701`, `DUC-V2-702`, `DUC-V2-703`, `DUC-V2-704`, `DUC-V2-705`, `DUC-V2-706`, `DUC-V2-707`, `DUC-V2-708`, `DUC-V2-709`, `DUC-V2-710`, `DUC-V2-711`, `DUC-V2-712`, `DUC-V2-713`, `DUC-V2-714`, `DUC-V2-715`, `DUC-V2-716`, `DUC-V2-717`, `DUC-V2-718`, `DUC-V2-719`, `DUC-V2-720` |
| `90-TRACABILITE` | `DUC-V2-726`, `DUC-V2-727`, `DUC-V2-728`, `DUC-V2-729`, `DUC-V2-730`, `DUC-V2-731`, `DUC-V2-732`, `DUC-V2-733`, `DUC-V2-734`, `DUC-V2-735`, `DUC-V2-736`, `DUC-V2-737`, `DUC-V2-738`, `DUC-V2-739`, `DUC-V2-740`, `DUC-V2-741`, `DUC-V2-742`, `DUC-V2-743`, `DUC-V2-744`, `DUC-V2-745`, `DUC-V2-746`, `DUC-V2-747`, `DUC-V2-748`, `DUC-V2-749`, `DUC-V2-750`, `DUC-V2-751`, `DUC-V2-752`, `DUC-V2-753`, `DUC-V2-754`, `DUC-V2-755`, `DUC-V2-756`, `DUC-V2-757`, `DUC-V2-758`, `DUC-V2-759`, `DUC-V2-760` |

---

<a id="ch-90-tracabilite-02-table-tracabilite-md"></a>

# 02 — Table de traçabilité exigence → test

> *Chapitre `90-TRACABILITE/02-table-tracabilite.md` — fichier source : `90-TRACABILITE/02-table-tracabilite.md`.*

Cette table est **générée** par `SPEC/outils/construire_registre.py`.
Elle associe chaque exigence à au moins un artefact de test.

| ID | Couche | Énoncé | Artefact de test |
|---|---|---|---|
| `DUC-V2-001` | `00-VISION` | L'application DOUT fonctionner servie en statique, sans étape de build ni bundler. Les navigateurs ES2020+ sont la cible. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-002` | `00-VISION` | Le nombre total de dépendances externes DOUT rester ≤ 4 (Dexie, Supabase JS, Chart.js, et une bibliothèque de test en développement). | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-003` | `00-VISION` | Le front DOIT être découpé en modules ES d'au plus 400 lignes chacun, un module par domaine fonctionnel. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-004` | `00-VISION` | Aucun module ne doit accéder à `window` pour lire un élément du DOM : les éléments sont passés en paramètre ou exposés via un registre central typé. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-005` | `00-VISION` | Le schéma JSON Schema est normatif. Toute divergence du schéma livré est un défaut. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-006` | `00-VISION` | Un test DOUT valider l'intégralité du catalogue contre le schéma, sans exception. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-007` | `00-VISION` | Une épreuve nouvelle doit pouvoir être ajoutée sans modifier le moteur de tirage. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-008` | `00-VISION` | Le plan de composition d'une épreuve DOUT être validable par JSON Schema, et un plan invalide DOUT empêcher l'épreuve d'être proposée. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-009` | `00-VISION` | Le mode hors-ligne DOUT couvrir l'intégralité des trois modes de révision et le parcours de spécialité. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-010` | `00-VISION` | Une action utilisateur DOUT être persistée localement avant toute tentative de synchronisation. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-011` | `00-VISION` | Un candidat non autorisé DOUT être refusé à la connexion, avec un message explicite. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-012` | `00-VISION` | Un utilisateur non-admin DOUT être refusé à l'espace de gestion, côté client **et** côté base. | `tests/test-admin.test.js`, `tests/test-securite.test.js` |
| `DUC-V2-013` | `00-VISION` | Le catalogue livré DOUT contenir exactement 1 254 questions publiées, issues d'une migration de 1 360 questions V1 dont 106 redondantes ont été réservées ; chacune des questions publiées DOIT rester traçable vers son identifiant V1. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-014` | `00-VISION` | Le manifeste du catalogue DOUT porter une version sémantique et une empreinte par domaine. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-015` | `00-VISION` | Le client DOUT pouvoir recharger uniquement les domaines modifiés depuis sa dernière version. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-016` | `00-VISION` | L'import d'un lot DOUT être atomique et réversible. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-017` | `00-VISION` | Le pipeline DOUT disposer d'un point d'entrée unique et de chemins relatifs. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-018` | `00-VISION` | La compilation DOUT fusionner les domaines existants et ne JAMAIS produire un catalogue vide sans confirmation explicite. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-019` | `00-VISION` | Le contrôleur de lot DOUT refuser un lot non conforme, et son rapport doit énumérer chaque rejet avec sa cause. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-020` | `00-VISION` | L'intégration d'un lot DOUT préserver l'intégrité des questions déjà présentes. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-021` | `00-VISION` | Toute exigence `DUC-V2-###` DOIT avoir au moins un critère de test référencé dans la table de traçabilité. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-022` | `00-VISION` | La suite de tests DOUT s'exécuter sans navigateur et sans accès réseau. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-023` | `00-VISION` | La migration DOUT produire une table de correspondance exhaustive identifiant V1 → identifiant V2. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-024` | `00-VISION` | La migration DOUT être idempotente : l'exécuter deux fois produit le même résultat. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-025` | `00-VISION` | Le moteur de quiz DOIT être paramétrable entièrement par un plan d'épreuve, sans condition sur le mode. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-026` | `00-VISION` | Le tirage du concours blanc global DOUT déclarer explicitement les domaines tirés, et ne DOUT plus filtrer sur une catégorie ambiguë. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-027` | `00-VISION` | Tout identifiant de question DOUT respecter le format `{PREFIXE}-{DOMAINE}-{NNNN}` et être unique dans le catalogue. | `tests/test-schemas.test.js` |
| `DUC-V2-028` | `00-VISION` | Un identifiant retiré du catalogue DOUT être marqué comme réservé dans `data/catalogue/reserved-ids.json`. | `tests/test-schemas.test.js` |
| `DUC-V2-029` | `00-VISION` | Toute exigence DOUT être énoncée sous la forme `**DUC-V2-###.**` suivie d'un énoncé normatif comportant un verbe d'obligation ou de permission explicite. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-030` | `00-VISION` | Un énoncé d'exigence ne DOIT PAS employer de verbe non normatif (« devrait », « serait souhaitable », « on peut éventuellement »). | `SPEC/outils/valider_spec.py` |
| `DUC-V2-031` | `00-VISION` | Une exigence DOUT porter sur un comportement unique et vérifiable. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-032` | `00-VISION` | Une exigence dont l'application est conditionnelle DOUT énoncer sa condition. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-033` | `00-VISION` | Une exigence ne DOIT pas prescrire une implémentation interne ; elle décrit un comportement observable. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-034` | `00-VISION` | L'interface et la spécification DOIVENT être rédigées en français. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-035` | `00-VISION` | L'identifiant d'une exigence DOUT appartenir à la bande réservée de sa couche, et le validateur ne DOIT accepter aucune exigence hors bande. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-036` | `00-VISION` | L'attribution d'un identifiant à une nouvelle exigence ne DOUT modifier l'identifiant d'aucune exigence existante. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-037` | `00-VISION` | Les numéros libres de chaque bande DOIVENT être déclarés comme réserves dans le registre, et ne DOIVENT jamais être attribués à une autre exigence. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-038` | `00-VISION` | L'attribution des identifiants DOIT être réalisée par un outil, et non à la main. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-039` | `00-VISION` | Les outils de la spécification DOIVENT être reproductibles : deux exécutions successives sur un dépôt inchangé doivent produire des artefacts identiques. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-040` | `00-VISION` | Le validateur DOUT sortir avec le code `0` uniquement si l'ensemble des contrôles passe. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-041` | `00-VISION` | Le validateur DOIT vérifier au minimum : le format et la bande des identifiants, l'unicité des définitions, la résolution de toutes les références, l'absence d'alias orphelin, la couverture de traçabilité, la présence des artefacts obligatoires et la couverture de l'arborescence. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-042` | `00-VISION` | Le dépôt V2 ne DOUT pas être créé avant que la validation de la spécification et la recette soient concluantes. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-043` | `00-VISION` | La configuration cloud DOIT être fournie au navigateur par le fichier statique `config.js` chargé avant le point d'entrée de l'application, et non par substitution de variables d'environnement au moment du build. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-044` | `00-VISION` | Le fichier `config.js` DOIT définir l'objet global `window.__DUC_CONFIG__` avec au minimum les clés `version`, `env`, `supabaseUrl` et `supabaseAnonKey`, et `index.html` DOUT le charger par un script classique placé avant le script d'entrée de l'application. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-045` | `00-VISION` | `src/cloud/client-supabase.js` DOIT initialiser le client Supabase seulement si `supabaseUrl` et `supabaseAnonKey` sont tous deux présents et non vides ; dans le cas contraire, l'application DOUT démarrer en mode local seul et afficher le bandeau prévu par DUC-V2-358. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-046` | `00-VISION` | `config.js` DOIT pouvoir être fourni soit par le fichier versionné du dépôt, soit par la plateforme via la réécriture de `/config.js` décrite en `vercel.json` ; la version servie par la plateforme DOIT primer sur la version versionnée. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-047` | `00-VISION` | `config.js` DOIT être exempté du cache du service worker, afin qu'une modification de la configuration soit prise en compte sans redéploiement. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-048` | `00-VISION` | Le fichier `config.js` et l'ensemble du dépôt (client inclus) ne DOIVENT contenir aucune clé secrète Supabase : la CI DOIT échouer si une valeur de type `service_role` ou `sb_secret_` y est détectée. | `tests/test-schemas.test.js`, `scripts/verifier-spec.js` |
| `DUC-V2-061` | `10-ARBORESCENCE` | L'arborescence ci-dessus est normative : un fichier qui n'y figure pas ne doit pas exister, un fichier qui y figure doit exister. | `scripts/verifier-arborescence.js` |
| `DUC-V2-062` | `10-ARBORESCENCE` | `data/catalogue/` est un **artefact de build versionné**. Il n'est jamais régénéré par une commande destructive : la commande de compilation fusionne, elle ne remplace pas. | `scripts/verifier-arborescence.js` |
| `DUC-V2-063` | `10-ARBORESCENCE` | `outils/`, `tests/`, `scripts/`, `docs/`, `sql/` et `SPEC/` ne sont jamais servis en production. La configuration de déploiement doit les exclure. | `scripts/verifier-arborescence.js` |
| `DUC-V2-064` | `10-ARBORESCENCE` | Un dossier déclaré dans l'arborescence est | `scripts/verifier-arborescence.js` |
| `DUC-V2-065` | `10-ARBORESCENCE` | Les bibliothèques tierces utilisées par l'application (Dexie, Supabase, Chart.js) DOIVENT être servies **localement** depuis `assets/vendor/`, sans aucune dépendance à un CDN externe. | `scripts/verifier-arborescence.js` |
| `DUC-V2-091` | `20-MODELE-DONNEES` | Toute question DOIT porter un `domaine` explicite et un `theme` non vide. | `tests/test-schemas.test.js` |
| `DUC-V2-092` | `20-MODELE-DONNEES` | Le couple `domaine` / `theme` DOIT être unique dans le catalogue. | `tests/test-schemas.test.js` |
| `DUC-V2-093` | `20-MODELE-DONNEES` | Une question `statut != 'publie'` DOUT être exclue de tout tirage. | `tests/test-schemas.test.js` |
| `DUC-V2-094` | `20-MODELE-DONNEES` | Une question DOIT avoir `statut = 'publie'` pour être comptée dans les compteurs de disponibilité d'une spécialité. | `tests/test-schemas.test.js` |
| `DUC-V2-095` | `20-MODELE-DONNEES` | Une modification du contenu d'une question DOUT incrémenter `version` et mettre à jour `date_derniere_modification`. | `tests/test-schemas.test.js` |
| `DUC-V2-096` | `20-MODELE-DONNEES` | Le référentiel des domaines est une liste fermée de 15 valeurs, identique dans le schéma JSON, dans le code et dans la documentation. | `tests/test-schemas.test.js` |
| `DUC-V2-097` | `20-MODELE-DONNEES` | Un domaine sans question DOIT rester visible dans le référentiel et DOUT être signalé comme « banque vide » plutôt que masqué. | `tests/test-schemas.test.js` |
| `DUC-V2-098` | `20-MODELE-DONNEES` | Un thème DOUT appartenir à exactement un domaine. | `tests/test-schemas.test.js` |
| `DUC-V2-099` | `20-MODELE-DONNEES` | Chaque thème DOIT avoir un libellé affichable, dérivé automatiquement ou déclaré. | `tests/test-schemas.test.js` |
| `DUC-V2-100` | `20-MODELE-DONNEES` | Le total des quotas de `sections` DOUT être exactement égal à la longueur de l'épreuve. | `tests/test-schemas.test.js` |
| `DUC-V2-101` | `20-MODELE-DONNEES` | Une session DOUT persister son état après | `tests/test-schemas.test.js` |
| `DUC-V2-102` | `20-MODELE-DONNEES` | `duree_secondes` DOUT être calculée par différence d'horodatages, jamais par `total_questions × 60 − temps restant`. | `tests/test-schemas.test.js` |
| `DUC-V2-103` | `20-MODELE-DONNEES` | `duree_secondes` doit être nulle ou positive, et ne doit pas dépasser `duree_minutes × 60` majoré d'une tolérance de 30 s (arrondi de l'horloge du navigateur). | `tests/test-schemas.test.js` |
| `DUC-V2-104` | `20-MODELE-DONNEES` | La durée d'une épreuve sans chronomètre (`duree_minutes = null`) DOUT être enregistrée telle quelle, sans plafond. | `tests/test-schemas.test.js` |
| `DUC-V2-105` | `20-MODELE-DONNEES` | Le tri Leitner DOUT placer en tête les questions jamais vues, puis celles ayant le plus fort taux d'échec. | `tests/test-schemas.test.js` |
| `DUC-V2-106` | `20-MODELE-DONNEES` | Un candidat DOUT pouvoir signaler une question depuis n'importe quel écran de session. | `tests/test-schemas.test.js` |
| `DUC-V2-107` | `20-MODELE-DONNEES` | Un même candidat DOUT pouvoir signaler une même question **une seule fois** ; une seconde tentative ne crée pas de doublon et informe le candidat. | `tests/test-schemas.test.js` |
| `DUC-V2-108` | `20-MODELE-DONNEES` | Le signalement DOUT être persisté localement avant toute tentative de synchronisation. | `tests/test-schemas.test.js` |
| `DUC-V2-109` | `20-MODELE-DONNEES` | Tout changement de statut d'un signalement DOUT produire une entrée de suivi. | `tests/test-schemas.test.js` |
| `DUC-V2-110` | `20-MODELE-DONNEES` | L'espace de gestion DOUT permettre de consulter l'historique complet d'un signalement. | `tests/test-schemas.test.js` |
| `DUC-V2-111` | `20-MODELE-DONNEES` | Le catalogue DOUT être stocké décodé dans IndexedDB. | `tests/test-base-locale.test.js` |
| `DUC-V2-112` | `20-MODELE-DONNEES` | Une session terminée DOUT être conservée au moins 24 mois, puis purgable par une commande de maintenance explicite. | `tests/test-base-locale.test.js` |
| `DUC-V2-113` | `20-MODELE-DONNEES` | La liste `questions` d'une session DOIT être figée au tirage : une modification ultérieure du catalogue ne doit pas modifier une session en cours. | `tests/test-base-locale.test.js` |
| `DUC-V2-114` | `20-MODELE-DONNEES` | Un élément en échec ne doit jamais bloquer les éléments suivants de la file. | `tests/test-base-locale.test.js` |
| `DUC-V2-115` | `20-MODELE-DONNEES` | La synchronisation DOUT être idempotente : réenvoyer une session déjà synchronisée ne doit pas créer de doublon côté cloud. | `tests/test-base-locale.test.js` |
| `DUC-V2-116` | `20-MODELE-DONNEES` | Une seule séance en cours peut coexister ; le démarrage d'une nouvelle séance demande confirmation et remplace l'ancienne après sauvegarde. | `tests/test-base-locale.test.js` |
| `DUC-V2-117` | `20-MODELE-DONNEES` | Une réponse donnée doit mettre à jour la statistique de la question **avant** la fin de la session, afin qu'une fermeture brutale ne perde pas l'information. | `tests/test-base-locale.test.js` |
| `DUC-V2-118` | `20-MODELE-DONNEES` | Un même candidat ne DOUT avoir qu'un signalement par question ; la contrainte d'unicité composite `[question_id+user_id]` est déclarée dans le schéma Dexie. | `tests/test-base-locale.test.js` |
| `DUC-V2-119` | `20-MODELE-DONNEES` | Le remplacement d'un domaine DOUT s'effectuer dans une transaction Dexie unique : en cas d'échec, l'ancien domaine est intact. | `tests/test-base-locale.test.js` |
| `DUC-V2-120` | `20-MODELE-DONNEES` | Un catalogue qui échoue à se charger en ligne ne DOUT pas empêcher l'application de démarrer si un catalogue local existe. | `tests/test-base-locale.test.js` |
| `DUC-V2-121` | `20-MODELE-DONNEES` | Un domaine qui échoue à la validation DOUT conserver sa version précédente, et l'erreur doit être visible dans la console **et** dans le journal applicatif. | `tests/test-base-locale.test.js` |
| `DUC-V2-122` | `20-MODELE-DONNEES` | Le temps restant DOUT être recalculé depuis un horodatage absolu à chaque affichage, afin de survivre à la mise en veille du téléphone ou à la suspension de l'onglet. | `tests/test-base-locale.test.js` |
| `DUC-V2-123` | `20-MODELE-DONNEES` | Une session chronométrée dont le temps est écoulé pendant l'absence du candidat DOIT être clôturée automatiquement et son bilan affiché. | `tests/test-base-locale.test.js` |
| `DUC-V2-124` | `20-MODELE-DONNEES` | La reprise DOUT restituer l'état exact : mêmes questions, même ordre des propositions, mêmes réponses déjà données. | `tests/test-base-locale.test.js` |
| `DUC-V2-125` | `20-MODELE-DONNEES` | Une purge ne DOUT jamais supprimer le catalogue local. | `tests/test-base-locale.test.js` |
| `DUC-V2-126` | `20-MODELE-DONNEES` | Aucune action de l'application ne DOUT entraîner la perte d'une donnée locale déjà enregistrée : session, statistique, signalement, reprise ou progression. | `tests/test-base-locale.test.js` |
| `DUC-V2-127` | `20-MODELE-DONNEES` | La réinitialisation DOIT demander une confirmation explicite listant ce qui sera effacé. | `tests/test-base-locale.test.js` |
| `DUC-V2-128` | `20-MODELE-DONNEES` | L'application DOUT détecter l'échec d'écriture IndexedDB (quota ou mode privé) et basculer sur un mode dégradé | `tests/test-base-locale.test.js` |
| `DUC-V2-129` | `20-MODELE-DONNEES` | Le mode dégradé DOUT être annoncé au candidat par un bandeau persistant. | `tests/test-base-locale.test.js` |
| `DUC-V2-130` | `20-MODELE-DONNEES` | En mode `single`, une réponse est juste si et seulement si exactement une proposition est sélectionnée et qu'elle est correcte. | `tests/test-statistiques.test.js` |
| `DUC-V2-131` | `20-MODELE-DONNEES` | En mode `multiple`, une réponse est juste si et seulement si l'ensemble des propositions sélectionnées est **exactement** l'ensemble des bonnes réponses (ni plus, ni moins). | `tests/test-statistiques.test.js` |
| `DUC-V2-132` | `20-MODELE-DONNEES` | Les trois mentions et leurs seuils (80 % et 50 %) DOIVENT être conservés à l'identique par rapport à la V1. | `tests/test-statistiques.test.js` |
| `DUC-V2-133` | `20-MODELE-DONNEES` | Une session reprise après une longue absence affiche la durée **réelle** de travail, hors temps d'absence : le temps d'absence est retranché de la durée d'absence cumulée, mais la durée de travail reste la somme des segments actifs. | `tests/test-statistiques.test.js` |
| `DUC-V2-134` | `20-MODELE-DONNEES` | Chaque réponse donnée en mode non-entraînement DOUT mettre à jour la statistique de la question concernée. | `tests/test-statistiques.test.js` |
| `DUC-V2-135` | `20-MODELE-DONNEES` | Une bonne réponse DOUT faire progresser la question d'une boîte de Leitner, plafonnée à 5. | `tests/test-statistiques.test.js` |
| `DUC-V2-136` | `20-MODELE-DONNEES` | Une mauvaise réponse DOUT ramener la question à la boîte 1. | `tests/test-statistiques.test.js` |
| `DUC-V2-137` | `20-MODELE-DONNEES` | La couverture DOUT être calculée par rapport au nombre total de questions du catalogue **chargé**, et non par rapport à un nombre figé. | `tests/test-statistiques.test.js` |
| `DUC-V2-138` | `20-MODELE-DONNEES` | Une valeur « 0 » ne DOUT PAS être affichée comme « — ». | `tests/test-statistiques.test.js` |
| `DUC-V2-139` | `20-MODELE-DONNEES` | La série active DOUT être interrompue par un jour sans session, et doit être tolérante au cas où la dernière session date d'hier. | `tests/test-statistiques.test.js` |
| `DUC-V2-140` | `20-MODELE-DONNEES` | La série active DOUT être calculée sur les dates locales, en tenant compte du fuseau horaire de l'appareil. | `tests/test-statistiques.test.js` |
| `DUC-V2-141` | `20-MODELE-DONNEES` | Le score moyen DOUT porter sur les sessions terminées, jamais sur les sessions abandonnées. | `tests/test-statistiques.test.js` |
| `DUC-V2-142` | `20-MODELE-DONNEES` | Le tableau de bord DOUT présenter une progression par domaine, avec le nombre de questions vues et le taux de réussite. | `tests/test-statistiques.test.js` |
| `DUC-V2-143` | `20-MODELE-DONNEES` | Un domaine DOIT être considéré comme « acquis » lorsque son taux de réussite atteint le seuil défini par le plan d'épreuve (60 % par défaut). | `tests/test-statistiques.test.js` |
| `DUC-V2-144` | `20-MODELE-DONNEES` | Le bilan DOUT afficher la progression par rapport à la session précédente de la même épreuve. | `tests/test-statistiques.test.js` |
| `DUC-V2-145` | `20-MODELE-DONNEES` | Le tableau d'accueil DOUT proposer au moins un conseil contextuel calculé à partir des statistiques réelles du candidat. | `tests/test-statistiques.test.js` |
| `DUC-V2-146` | `20-MODELE-DONNEES` | Un conseil ne DOUT jamais être affiché si sa condition n'est pas remplie. | `tests/test-statistiques.test.js` |
| `DUC-V2-147` | `20-MODELE-DONNEES` | Les statistiques d'apprentissage ne DOIVENT pas être synchronisées vers le cloud. | `tests/test-statistiques.test.js` |
| `DUC-V2-148` | `20-MODELE-DONNEES` | La synchronisation cloud DOUT porter sur les sessions et les signalements, et ne doit porter sur aucune statistique d'apprentissage. | `tests/test-statistiques.test.js` |
| `DUC-V2-149` | `20-MODELE-DONNEES` | La taxonomie V2 ne comporte qu'un axe de vérité (`domaine`) ; `categorie` devient un attribut dérivé, jamais utilisé comme filtre de tirage. | `tests/test-migration.test.js` |
| `DUC-V2-150` | `20-MODELE-DONNEES` | La migration DOUT suivre la table du §4 sans exception, et toute question non couverte doit faire l'objet d'une décision explicite enregistrée dans `rapport-audit-v1.json`. | `tests/test-migration.test.js` |
| `DUC-V2-151` | `20-MODELE-DONNEES` | Une question migrée DOUT conserver son énoncé, ses quatre propositions, sa réponse et son explication | `tests/test-migration.test.js` |
| `DUC-V2-152` | `20-MODELE-DONNEES` | Le nombre de questions migrées DOUT être exactement 1 360. | `tests/test-migration.test.js` |
| `DUC-V2-153` | `20-MODELE-DONNEES` | Un identifiant V1 DOIT être conservé dans `Question.origine.v1_id`, et la migration DOUT produire une table de correspondance exhaustive dans `data/migrations/table-correspondance-v1-v2.json`. | `tests/test-migration.test.js` |
| `DUC-V2-154` | `20-MODELE-DONNEES` | Un identifiant V1 retiré du catalogue DOUT figurer dans `data/catalogue/reserved-ids.json` avec la raison du retrait, et ne DOUT jamais être réattribué. | `tests/test-migration.test.js` |
| `DUC-V2-155` | `20-MODELE-DONNEES` | Les 460 questions `general`/`general` de la V1 DOIVENT être regroupées sous le domaine explicite `questions_mixtes`, et ne PLUS servir de source implicite de questions de spécialité. | `tests/test-migration.test.js` |
| `DUC-V2-156` | `20-MODELE-DONNEES` | `data/migrations/rapport-audit-v1.json` DOIT consigner le détail du rattachement des 225 questions `culture_generale` × `burkinafaso` (dont 150 `FR_` et 75 `NEW_BUR_`), la fusion des 5 couples de thèmes synonymes, et la décision de retrait de `questions_prod_backup.json`. | `tests/test-migration.test.js` |
| `DUC-V2-157` | `20-MODELE-DONNEES` | `questions_prod_backup.json` et ses 2 550 questions ne DOIVENT pas faire partie du catalogue V2. | `tests/test-migration.test.js` |
| `DUC-V2-158` | `20-MODELE-DONNEES` | Toute question migrée DOUT avoir `statut = 'publie'`, sauf celle explicitement listée comme retirée dans le rapport d'audit. | `tests/test-migration.test.js` |
| `DUC-V2-159` | `20-MODELE-DONNEES` | Une question migrée DOUT recevoir une `difficulte` ; si la valeur est absente en V1, la valeur par défaut `intermediaire` est affectée et l'affectation est consignée dans `migration_note`. | `tests/test-migration.test.js` |
| `DUC-V2-160` | `20-MODELE-DONNEES` | Les 20 questions énergie DOIVENT conserver leurs `references` et leur `difficulte` d'origine. | `tests/test-migration.test.js` |
| `DUC-V2-161` | `20-MODELE-DONNEES` | Les points listés au §7 DOIVENT être résolus ou explicitement assumés dans le rapport d'audit avant la publication de la V2. | `tests/test-migration.test.js` |
| `DUC-V2-162` | `20-MODELE-DONNEES` | Le catalogue livré DOUT encoder en Base64 les champs `reponses_correctes` et `explication`, et les décoder au chargement. | `tests/test-base64.test.js` |
| `DUC-V2-163` | `20-MODELE-DONNEES` | La documentation DOUT présenter cet encodage comme une obfuscation sans valeur de sécurité. | `tests/test-base64.test.js` |
| `DUC-V2-164` | `20-MODELE-DONNEES` | Aucune donnée personnelle ne doit résider dans un fichier encodé de cette manière : l'encodage ne remplace pas un contrôle d'accès. | `tests/test-base64.test.js` |
| `DUC-V2-165` | `20-MODELE-DONNEES` | Le décodage DOUT être tolerant : un caractère Base64 invalide ou un padding absent ne doit pas faire échouer le chargement entier du catalogue. | `tests/test-base64.test.js` |
| `DUC-V2-166` | `20-MODELE-DONNEES` | Un décodage en échec doit produire une question marquée `statut = 'suspendue'` et non une exception qui bloque l'application. | `tests/test-base64.test.js` |
| `DUC-V2-167` | `20-MODELE-DONNEES` | Seuls `reponses_correctes` et `explication` doivent être encodés dans le format livré. | `tests/test-base64.test.js` |
| `DUC-V2-168` | `20-MODELE-DONNEES` | L'encodage UTF-8 DOUT passer par `TextEncoder`, jamais par `unescape(encodeURIComponent(...))`. | `tests/test-base64.test.js` |
| `DUC-V2-169` | `20-MODELE-DONNEES` | Le décodeur DOUT accepter les variantes URL-safe (`-`/`_`) par tolérance, tout en émettant le format standard. | `tests/test-base64.test.js` |
| `DUC-V2-170` | `20-MODELE-DONNEES` | Le pipeline DOUT produire un Base64 déterministe, reproductible bit à bit entre deux exécutions sur la même entrée. | `tests/test-base64.test.js` |
| `DUC-V2-171` | `20-MODELE-DONNEES` | Un test de non-régression DOUT vérifier que l'encodeur JavaScript et l'encodeur Python produisent la **même chaîne** pour un jeu d'échantillon. | `tests/test-base64.test.js` |
| `DUC-V2-172` | `20-MODELE-DONNEES` | Aucune fonctionnalité de la V2 ne doit reposer sur l'obfuscation pour garantir une intégrité ou un secret. | `tests/test-base64.test.js` |
| `DUC-V2-173` | `20-MODELE-DONNEES` | Les scores affichés au candidat DOIVENT être présentés comme des indicateurs d'apprentissage, jamais comme une attestation d'intégrité. | `tests/test-base64.test.js` |
| `DUC-V2-174` | `20-MODELE-DONNEES` | L'empreinte d'un domaine DOUT être calculée sur le contenu décodé canonique, et non sur le fichier livré. | `tests/test-base64.test.js` |
| `DUC-V2-175` | `20-MODELE-DONNEES` | Le manifeste DOUT permettre de détecter un domaine modifié sans recharger le catalogue entier. | `tests/test-base64.test.js` |
| `DUC-V2-176` | `20-MODELE-DONNEES` | Tous les 15 domaines doivent avoir un fichier, même vide. Un domaine sans fichier est traité comme un domaine sans question. | `tests/test-catalogue.test.js` |
| `DUC-V2-177` | `20-MODELE-DONNEES` | Chaque fichier de domaine DOUT contenir un tableau JSON d'objets Question, et rien d'autre. | `tests/test-catalogue.test.js` |
| `DUC-V2-178` | `20-MODELE-DONNEES` | La somme des `nombre` par domaine doit être exactement égale à `nombre_questions`. | `tests/test-catalogue.test.js` |
| `DUC-V2-179` | `20-MODELE-DONNEES` | Le `slug` de chaque entrée du manifeste DOUT être obtenu par la règle `slug = domaine.replace('_', '-')`, et le champ `fichier` DOUT valoir `slug + '.json'`. | `tests/test-catalogue.test.js` |
| `DUC-V2-180` | `20-MODELE-DONNEES` | Le client DOUT résoudre le fichier d'un domaine par cette même règle, et ne DOUT maintenir aucune table de correspondance séparée. | `tests/test-catalogue.test.js` |
| `DUC-V2-181` | `20-MODELE-DONNEES` | Le `domaine` porté par chaque question d'un fichier DOUT être exactement le domaine dont le nom dérive ce fichier, vérifié par la règle inverse `fichier.removesuffix('.json').replace('-', '_')`. | `tests/test-catalogue.test.js` |
| `DUC-V2-182` | `20-MODELE-DONNEES` | La version du manifeste doit suivre le semver : | `tests/test-catalogue.test.js` |
| `DUC-V2-183` | `20-MODELE-DONNEES` | La compilation DOUT être atomique : en cas d'erreur, aucun fichier du catalogue n'est modifié. | `tests/test-catalogue.test.js` |
| `DUC-V2-184` | `20-MODELE-DONNEES` | La compilation DOUT échouer si le catalogue est vide, et refuser de publier un catalogue de moins de 1 000 questions sans `--force-explicite` et une raison fournie. | `tests/test-catalogue.test.js` |
| `DUC-V2-185` | `20-MODELE-DONNEES` | La compilation DOUT échouer si un domaine contient moins de 3 questions `publie` alors que le domaine est listé comme actif dans une épreuve. | `tests/test-catalogue.test.js` |
| `DUC-V2-186` | `20-MODELE-DONNEES` | Le manifeste ne DOUT être écrit que si tous les contrôles préalables passent. | `tests/test-catalogue.test.js` |
| `DUC-V2-187` | `20-MODELE-DONNEES` | La compilation DOUT échouer si un identifiant figure à la fois dans le catalogue et dans la liste des réservés. | `tests/test-catalogue.test.js` |
| `DUC-V2-188` | `20-MODELE-DONNEES` | Les contrôles bloquants DOIVENT faire échouer la compilation. | `tests/test-catalogue.test.js` |
| `DUC-V2-189` | `20-MODELE-DONNEES` | Les avertissements DOIVENT être listés dans le rapport de compilation, avec le compte par type. | `tests/test-catalogue.test.js` |
| `DUC-V2-190` | `20-MODELE-DONNEES` | La distribution des bonnes réponses sur les 1 360 questions DOUT être vérifiée à la compilation, et l'écart entre l'indice le plus et le moins fréquent doit être ≤ 1 pour 1 000 questions. | `tests/test-catalogue.test.js` |
| `DUC-V2-191` | `20-MODELE-DONNEES` | Le client DOUT comparer la version du manifeste distant à la version locale avant tout téléchargement. | `tests/test-catalogue.test.js` |
| `DUC-V2-192` | `20-MODELE-DONNEES` | Un domaine dont le téléchargement échoue DOUT conserver sa version locale, et l'échec ne doit pas empêcher l'utilisation du reste du catalogue. | `tests/test-catalogue.test.js` |
| `DUC-V2-193` | `20-MODELE-DONNEES` | Le manifeste DOIT être mis en cache par le service worker, afin que la comparaison de version fonctionne hors-ligne. | `tests/test-catalogue.test.js` |
| `DUC-V2-194` | `20-MODELE-DONNEES` | Le fichier `sql/supabase-schema.sql` du dépôt V2 DOUT être une copie exacte du fichier normatif `SPEC/20-MODELE-DONNEES/04-sql-supabase.sql`, régénérée par la chaîne d'outils. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-195` | `20-MODELE-DONNEES` | Un seul chemin d'exécution du DDL cloud ne DOIT être cité dans la documentation : `sql/supabase-schema.sql`. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-196` | `20-MODELE-DONNEES` | Les énumérations DOIVENT être représentées par des tables de référence, et non par des types `enum` : ajouter une valeur ne doit pas nécessiter une migration destructrice. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-197` | `20-MODELE-DONNEES` | La table `modes_session` DOIT contenir exactement les quatre modes `standard`, `unidisciplinaire`, `entrainement` et `specialite`, et la contrainte de clé étrangère sur `exam_sessions.mode` DOIT les accepter tous les quatre. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-198` | `20-MODELE-DONNEES` | La colonne `question_id` DOIT être en `varchar(64)` — et non `varchar(32)` comme en V1 — afin d'accepter les identifiants normalisés `{PREFIXE}-{DOMAINE}-{NNNN}`, et la contrainte `unique (user_id, question_id)` DOUT exister. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-199` | `20-MODELE-DONNEES` | `est_admin()` DOIT être une fonction `SECURITY DEFINER` avec `search_path` fixé, et EXÉCUTE DOIT être révoqué à `anon` et `public`, accordé à `authenticated`. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-200` | `20-MODELE-DONNEES` | Le profil `profiles` DOIT être créé automatiquement à l'inscription, par un déclencheur `AFTER INSERT ON auth.users`, et non par le client. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-201` | `20-MODELE-DONNEES` | La RLS DOIT être activée sur les quatre tables `profiles`, `exam_sessions`, `question_reports` et `report_reviews`. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-202` | `20-MODELE-DONNEES` | Toutes les politiques d'administration DOIVENT s'appuyer sur `public.est_admin()`, et non sur une comparaison directe de rôle dans chaque politique. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-203` | `20-MODELE-DONNEES` | Un utilisateur non-admin ne DOIT pouvoir lire que la ligne de profil qui le concerne. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-204` | `20-MODELE-DONNEES` | La mise à jour de `est_autorise` DOIT être réservée : `UPDATE` global révoqué à `authenticated`, seul `UPDATE (est_autorise)` accordé, et la politique vérifie `est_admin()`. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-205` | `20-MODELE-DONNEES` | Le rôle `anon` ne DOIT recevoir aucun droit en lecture ni en écriture sur les tables de la plateforme. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-206` | `20-MODELE-DONNEES` | Le schéma cloud ne DOIT pas contenir de table `questions` : le catalogue est un artefact versionné dans le dépôt, embarqué dans l'application. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-207` | `20-MODELE-DONNEES` | La promotion d'un compte en administrateur DOIT se faire par une instruction SQL explicite, jamais par l'interface. | `tests/test-securite.test.js`, `tests/test-synchronisation.test.js` |
| `DUC-V2-208` | `20-MODELE-DONNEES` | Le catalogue publié DOUT être obtenu de la population migrée par retrait des seules questions redondantes au sens du §2.1 ; chaque question retirée DOUT recevoir le statut `retire` et figurer dans `data/catalogue/reserved-ids.json` avec son motif, afin de ne jamais être réattribuée ni tirée dans une épreuve. | `tests/test-migration.test.js` |
| `DUC-V2-209` | `20-MODELE-DONNEES` | Sur la population migrée de 1 360 questions, le dédoublonnage intra-domaine retire **106** questions — 105 doublons exacts à 100 % et un doublon à 88,89 % — et laisse **1 254** questions publiées. | `tests/test-migration.test.js` |
| `DUC-V2-210` | `20-MODELE-DONNEES` | Les trois nombres — 1 360 migrées, 106 réservées, 1 254 publiées — DOIVENT être cohérents entre eux : 1 360 − 106 = 1 254, et le nombre publié DOUT être égal à la somme des questions publiées par domaine au §4.10. | `tests/test-migration.test.js` |
| `DUC-V2-212` | `20-MODELE-DONNEES` | Le manifeste DOIT porter le nombre de questions | `tests/test-catalogue.test.js` |
| `DUC-V2-213` | `20-MODELE-DONNEES` | Le manifeste DOIT exposer le nombre de questions réservées (`nombre_questions_reservees`, valeur 106) afin que le client puisse rendre compte de l'écart entre le corpus migré et le catalogue publié sans avoir à lire le fichier de correspondance. | `tests/test-catalogue.test.js` |
| `DUC-V2-251` | `30-FONCTIONNEL` | L'entraînement par matière DOUT proposer uniquement les matières disposant d'au moins 3 questions publiées. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-252` | `30-FONCTIONNEL` | L'entraînement par matière DOUT tirer 40 questions de la matière choisie et durer 40 minutes. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-253` | `30-FONCTIONNEL` | Le mode révision libre ne DOIT PAS alimenter les statistiques par question. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-254` | `30-FONCTIONNEL` | Le mode révision libre ne DOUT PAS créer d'entrée de reprise de séance. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-255` | `30-FONCTIONNEL` | Une session de révision libre DOUT être enregistrée dans l'historique local. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-256` | `30-FONCTIONNEL` | Une session de révision libre DOUT être mise en file de synchronisation cloud comme toute autre session. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-257` | `30-FONCTIONNEL` | En révision libre, l'explication et la bonne réponse DOIVENT s'afficher immédiatement après la validation de la question. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-258` | `30-FONCTIONNEL` | En révision libre, le chronomètre DOUT être absent. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-259` | `30-FONCTIONNEL` | La longueur par défaut de la révision libre est de 20 questions. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-260` | `30-FONCTIONNEL` | Toutes les épreuves DOIVENT mélanger l'ordre des questions et l'ordre des propositions. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-261` | `30-FONCTIONNEL` | Après validation d'une réponse, le candidat ne DOUT PAS pouvoir revenir à la question précédente. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-262` | `30-FONCTIONNEL` | L'application DOUT comporter exactement quatre écrans : accueil, session, bilan et administration. | `tests/test-interface.test.js` |
| `DUC-V2-263` | `30-FONCTIONNEL` | L'affichage d'un écran DOUT remonter la page en haut. | `tests/test-interface.test.js` |
| `DUC-V2-264` | `30-FONCTIONNEL` | Un écran non autorisé (administration pour un non-admin) ne DOUT pas être rendu. | `tests/test-interface.test.js` |
| `DUC-V2-265` | `30-FONCTIONNEL` | Chaque modale DOUT pouvoir être fermée par le bouton de fermeture, par la touche `Échap` et par un clic sur l'arrière-plan. | `tests/test-interface.test.js` |
| `DUC-V2-266` | `30-FONCTIONNEL` | Une modale ouverte DOUT piéger le focus et le renvoyer à la fermeture. | `tests/test-interface.test.js` |
| `DUC-V2-267` | `30-FONCTIONNEL` | Le bandeau de reprise DOUT être visible sur l'écran d'accueil lorsqu'une session est en cours. | `tests/test-interface.test.js` |
| `DUC-V2-268` | `30-FONCTIONNEL` | Le bandeau de reprise DOUT afficher la position, la matière et le nombre total de questions. | `tests/test-interface.test.js` |
| `DUC-V2-269` | `30-FONCTIONNEL` | Les quatre statistiques rapides DOIVENT être calculées à partir des données locales réelles. | `tests/test-interface.test.js` |
| `DUC-V2-270` | `30-FONCTIONNEL` | La section progression DOUT afficher la couverture, la barre, le décompte, le détail par matière, l'évolution et les conseils. | `tests/test-interface.test.js` |
| `DUC-V2-271` | `30-FONCTIONNEL` | Le détail par matière ne DOUT afficher que les domaines effectivement travaillés. | `tests/test-interface.test.js` |
| `DUC-V2-272` | `30-FONCTIONNEL` | Les sélecteurs de matière DOIVENT être construits à partir du catalogue chargé, jamais d'une liste figée. | `tests/test-interface.test.js` |
| `DUC-V2-273` | `30-FONCTIONNEL` | Le sélecteur de matière DOIT exclure les domaines disposant de moins de 3 questions publiées. | `tests/test-interface.test.js` |
| `DUC-V2-274` | `30-FONCTIONNEL` | L'écran de session DOUT afficher le chronomètre, la matière, le compteur de questions, la barre de progression, l'énoncé, les quatre propositions et l'action principale. | `tests/test-interface.test.js` |
| `DUC-V2-275` | `30-FONCTIONNEL` | Les propositions DOIVENT être identifiées par les lettres A, B, C, D. | `tests/test-interface.test.js` |
| `DUC-V2-276` | `30-FONCTIONNEL` | Le bouton de retour à l'accueil DOUT demander confirmation si des réponses ont déjà été données. | `tests/test-interface.test.js` |
| `DUC-V2-277` | `30-FONCTIONNEL` | L'écran d'administration DOIT être accessible uniquement à un utilisateur de rôle `admin`. | `tests/test-interface.test.js` |
| `DUC-V2-278` | `30-FONCTIONNEL` | L'écran d'administration DOUT présenter les KPI, le graphique, la table des comptes et la table des signalements. | `tests/test-interface.test.js` |
| `DUC-V2-279` | `30-FONCTIONNEL` | Chaque navigation DOUT être réversible par une action explicite, à l'exception de la fin de session. | `tests/test-interface.test.js` |
| `DUC-V2-280` | `30-FONCTIONNEL` | Toute navigation qui interrompt une session en cours DOUT demander confirmation. | `tests/test-interface.test.js` |
| `DUC-V2-281` | `30-FONCTIONNEL` | La mise en page DOUT être utilisable à 360 px de large. | `tests/test-interface.test.js` |
| `DUC-V2-282` | `30-FONCTIONNEL` | Aucun élément interactif ne DOUT avoir une cible tactile inférieure à 44 × 44 px sur mobile. | `tests/test-interface.test.js` |
| `DUC-V2-283` | `30-FONCTIONNEL` | Les tableaux d'administration DOIVENT être scrollables horizontalement sur mobile, sans tronquer les colonnes. | `tests/test-interface.test.js` |
| `DUC-V2-284` | `30-FONCTIONNEL` | Le compteur de questions DOIT être annoncé par un lecteur d'écran lors du changement. | `tests/test-interface.test.js` |
| `DUC-V2-285` | `30-FONCTIONNEL` | Les animations DOIVENT être désactivées si `prefers-reduced-motion: reduce` est actif. | `tests/test-interface.test.js` |
| `DUC-V2-286` | `30-FONCTIONNEL` | Toute action déclenchable au pointeur DOIT l'être aussi au clavier. | `tests/test-interface.test.js` |
| `DUC-V2-287` | `30-FONCTIONNEL` | Le moteur de tirage DOIT être une fonction pure, sans effet de bord, paramétrable par une source d'aléatoire. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-288` | `30-FONCTIONNEL` | Le tirage doit produire un **rapport de composition** indiquant le nombre de questions effectivement tirées par domaine et par thème, et le déficit éventuel. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-289` | `30-FONCTIONNEL` | Si le déficit est supérieur à zéro, l'épreuve ne DOIT PAS être proposée au candidat ; un message explicite doit indiquer ce qui manque. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-290` | `30-FONCTIONNEL` | La répartition proportionnelle DOUT utiliser la formule `max(1, min(disponibles, round(quota × disponibles / total_disponible)))`. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-291` | `30-FONCTIONNEL` | L'ajustement DOUT garantir que la somme des quotas par section est exactement égale au quota de la section, dès que le total disponible le permet. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-292` | `30-FONCTIONNEL` | Les trois modes de répartition DOIVENT être implémentés et testés. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-293` | `30-FONCTIONNEL` | Le mélange des propositions DOUT recalculer les index des bonnes réponses après permutation. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-294` | `30-FONCTIONNEL` | Une question `multiple` DOUT conserver l'ensemble de ses bonnes réponses après permutation, et l'ordre des propositions ne doit pas changer la justesse. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-295` | `30-FONCTIONNEL` | Le tirage DOUT produire des questions | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-296` | `30-FONCTIONNEL` | Le tirage de la culture générale DOUT alterner entre les thèmes prioritaires, afin qu'aucun thème ne dépasse 40 % du quota. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-297` | `30-FONCTIONNEL` | Le tirage de la culture générale DOUT compléter par les thèmes complémentaires si les thèmes prioritaires sont insuffisants. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-298` | `30-FONCTIONNEL` | Si le quota de culture générale reste impossible à satisfaire, l'épreuve DOUT être refusée avec un message nommant le nombre de questions manquantes. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-299` | `30-FONCTIONNEL` | L'ordre des questions DOUT être tiré aléatoirement à chaque lancement d'épreuve. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-300` | `30-FONCTIONNEL` | Deux lancements successifs de la même épreuve sur le même catalogue ne DOIVENT pas produire le même ordre, sauf si la source d'aléatoire est explicitement injectée (cas de test). | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-301` | `30-FONCTIONNEL` | Le moteur de tirage DOUT accepter une source d'aléatoire injectable, afin que les tests soient reproductibles. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-302` | `30-FONCTIONNEL` | Un tirage avec source déterministe DOUT produire exactement la même liste de questions à chaque exécution. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-303` | `30-FONCTIONNEL` | Le moteur de tirage DOUT exclure toute question dont le `statut` n'est pas `publie`. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-304` | `30-FONCTIONNEL` | Le tirage DOUT s'appuyer sur le catalogue local (IndexedDB), jamais sur un appel réseau. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-305` | `30-FONCTIONNEL` | Le rapport de composition DOUT être journalisé (console + journal applicatif) à chaque lancement d'épreuve. | `tests/test-moteur-tirage.test.js` |
| `DUC-V2-306` | `30-FONCTIONNEL` | Le démarrage d'une session DOUT être refusé avec un message explicite si la composition est incomplète. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-307` | `30-FONCTIONNEL` | Une session abandonnée DOUT être enregistrée avec l'état `abandonnee` et ne pas compter dans les scores. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-308` | `30-FONCTIONNEL` | Une question sans réponse sélectionnée DOUT être refusée, avec un message expliquant pourquoi. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-309` | `30-FONCTIONNEL` | Une réponse validée ne DOIT PAS pouvoir être modifiée. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-310` | `30-FONCTIONNEL` | Un dépassement du temps prévu de plus de 30 secondes DOUT être considéré comme une anomalie et journalisé. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-311` | `30-FONCTIONNEL` | Le chronomètre DOUT être absent des épreuves sans chronomètre. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-312` | `30-FONCTIONNEL` | Le chronomètre DOUT s'afficher au format `mm:ss`, avec deux chiffres pour les minutes et les secondes. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-313` | `30-FONCTIONNEL` | Le chronomètre DOUT passer en état visuel « urgent » sous 5 minutes restantes. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-314` | `30-FONCTIONNEL` | Le retour au premier plan DOUT déclencher un recalcul immédiat du temps restant. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-315` | `30-FONCTIONNEL` | Une session terminée DOUT être enregistrée localement et mise en file de synchronisation cloud. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-316` | `30-FONCTIONNEL` | La clôture DOUT exempler la feuille de correction et afficher l'écran de bilan. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-317` | `30-FONCTIONNEL` | La synchronisation cloud ne DOUT PAS bloquer l'affichage du bilan. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-318` | `30-FONCTIONNEL` | L'écran d'accueil DOUT proposer la reprise d'une session en cours, avec la position et la matière. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-319` | `30-FONCTIONNEL` | L'état de reprise DOUT être sauvegardé après **chaque** validation de réponse. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-320` | `30-FONCTIONNEL` | Le signalement ne DOUT PAS interrompre la session ni perdre la réponse déjà validée. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-321` | `30-FONCTIONNEL` | La clôture d'une session DOUT être idempotente : un double déclenchement ne doit créer qu'une seule entrée dans l'historique. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-322` | `30-FONCTIONNEL` | Le bilan DOUT afficher le score, le maximum, le pourcentage, la durée, la matière, le mode et la date de la session. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-323` | `30-FONCTIONNEL` | Le pourcentage DOIT être arrondi à l'entier le plus proche. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-324` | `30-FONCTIONNEL` | La mention DOUT utiliser la couleur de la variable CSS correspondante, appliquée via une classe (et non un style inline), afin que le thème reste pilotable. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-325` | `30-FONCTIONNEL` | La correction DOUT afficher, pour chaque question, la réponse du candidat, la bonne réponse et l'explication. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-326` | `30-FONCTIONNEL` | Une question omise DOUT afficher « Aucune » comme réponse du candidat. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-327` | `30-FONCTIONNEL` | Chaque entrée de correction DOUT permettre au candidat de signaler la question. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-328` | `30-FONCTIONNEL` | La feuille de correction DOUT présenter les questions dans l'ordre de la session. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-329` | `30-FONCTIONNEL` | Le bilan DOUT proposer « Refaire une session » et « Revoir les questions ratées ». | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-330` | `30-FONCTIONNEL` | « Revoir les questions ratées » DOUT ouvrir une session de révision libre ne contenant que les questions ratées, dans la limite de la longueur maximale. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-331` | `30-FONCTIONNEL` | Le bilan DOUT être reconstruit depuis la session enregistrée. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-332` | `30-FONCTIONNEL` | Un historique de sessions consultable DOUT permettre de revoir le bilan d'une session passée. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-333` | `30-FONCTIONNEL` | La correction DOUT utiliser la copie des questions figée dans la session, afin qu'une modification ultérieure du catalogue ne modifie pas un bilan déjà rendu. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-334` | `30-FONCTIONNEL` | Une session reprise après une longue absence DOUT afficher la durée **réelle** de travail, hors temps d'absence. | `tests/test-moteur-quiz.test.js` |
| `DUC-V2-335` | `30-FONCTIONNEL` | Le tri DOIT être **stable** : à taux d'échec égal, l'ordre d'origine est conservé. En JavaScript, `Array.prototype.sort` est stable depuis ES2019 — le tri V1 n'a pas à être modifié, mais le comportement doit être verrouillé par un test. | `tests/test-statistiques.test.js` |
| `DUC-V2-336` | `30-FONCTIONNEL` | Le tri Leitner ne DOIT s'appliquer qu'au mode révision libre ; les autres épreuves sont tirées au hasard. | `tests/test-statistiques.test.js` |
| `DUC-V2-337` | `30-FONCTIONNEL` | Le tableau de bord DOUT afficher : questions vues, couverture, taux de réussite, série active, nombre de sessions, score moyen et temps de travail. | `tests/test-statistiques.test.js` |
| `DUC-V2-338` | `30-FONCTIONNEL` | Le tableau de bord DOUT présenter l'historique des sessions terminées, avec score et durée, et permettre d'en rouvrir le bilan. | `tests/test-statistiques.test.js` |
| `DUC-V2-339` | `30-FONCTIONNEL` | Les sessions abandonnées ne DOIVENT PAS apparaître dans l'historique par défaut ; un filtre DOUT permettre de les inclure. | `tests/test-statistiques.test.js` |
| `DUC-V2-340` | `30-FONCTIONNEL` | L'application DOUT être pleinement utilisable sans compte. | `tests/test-securite.test.js` |
| `DUC-V2-341` | `30-FONCTIONNEL` | Aucune fonctionnalité de révision ne DOIT dépendre d'un compte. | `tests/test-securite.test.js` |
| `DUC-V2-342` | `30-FONCTIONNEL` | La validation du mot de passe DOUT exiger au moins 8 caractères, une lettre et un chiffre. | `tests/test-securite.test.js` |
| `DUC-V2-343` | `30-FONCTIONNEL` | L'inscription ne DOUT pas révéler si un courriel existe déjà (codes d'erreur de Supabase neutralisés en un message unique). | `tests/test-securite.test.js` |
| `DUC-V2-344` | `30-FONCTIONNEL` | Un échec d'authentification DOUT afficher un message unique, sans révéler si le courriel ou le mot de passe est en cause. | `tests/test-securite.test.js` |
| `DUC-V2-345` | `30-FONCTIONNEL` | La connexion DOUT déclencher la synchronisation de la file d'attente locale. | `tests/test-securite.test.js` |
| `DUC-V2-346` | `30-FONCTIONNEL` | La réinitialisation ne DOUT pas révéler l'existence d'un compte. | `tests/test-securite.test.js` |
| `DUC-V2-347` | `30-FONCTIONNEL` | Le lien de réinitialisation DOUT rediriger vers l'origine de l'application, avec un fragment `#reinitialisation` permettant d'afficher le bon formulaire. | `tests/test-securite.test.js` |
| `DUC-V2-348` | `30-FONCTIONNEL` | Le rôle DOUT être relu depuis la base à chaque changement de contexte, afin de prendre en compte une révocation sans rechargement complet. | `tests/test-securite.test.js` |
| `DUC-V2-349` | `30-FONCTIONNEL` | Le graphique des sessions DOUT couvrir les 24 dernières heures, regroupées par heure. | `tests/test-admin.test.js` |
| `DUC-V2-350` | `30-FONCTIONNEL` | Si la bibliothèque de graphique est indisponible, une représentation textuelle de remplacement DOIT être affichée. | `tests/test-admin.test.js` |
| `DUC-V2-351` | `30-FONCTIONNEL` | La table des comptes DOUT permettre la recherche par nom ou courriel. | `tests/test-admin.test.js` |
| `DUC-V2-352` | `30-FONCTIONNEL` | La table des comptes DOUT permettre de filtrer par état d'autorisation et par activité. | `tests/test-admin.test.js` |
| `DUC-V2-353` | `30-FONCTIONNEL` | L'export CSV DOUT produire un fichier UTF-8 **avec BOM**, afin que les tableurs français lisent correctement les accents. | `tests/test-admin.test.js` |
| `DUC-V2-354` | `30-FONCTIONNEL` | Le CSV exporté DOUT échapper les caractères qui rompent le format : virgule, point-virgule, guillemet, saut de ligne. | `tests/test-admin.test.js` |
| `DUC-V2-355` | `30-FONCTIONNEL` | L'export CSV DOUT être déclenché côté client, sans exposer de clé d'API. | `tests/test-admin.test.js` |
| `DUC-V2-356` | `30-FONCTIONNEL` | Le détail d'activité d'un membre DOUT afficher ses 50 dernières séances. | `tests/test-admin.test.js` |
| `DUC-V2-357` | `30-FONCTIONNEL` | L'espace de gestion DOUT respecter la RLS : toutes les requêtes passent par les politiques, jamais par un accès direct non filtré. | `tests/test-admin.test.js`, `tests/test-securite.test.js` |
| `DUC-V2-358` | `30-FONCTIONNEL` | L'application DOUT démarrer sans configuration cloud, avec un bandeau explicite indiquant que les fonctions en ligne sont indisponibles. | `tests/test-securite.test.js` |
| `DUC-V2-359` | `30-FONCTIONNEL` | La clé publique Supabase ne DOUT jamais être confondue avec une clé secrète ; elle est destinée à être exposée. | `tests/test-securite.test.js` |
| `DUC-V2-360` | `30-FONCTIONNEL` | Le profil et le rôle DOIVENT être rafraîchis à chaque retour au premier plan, afin de prendre en compte une modification d'autorisation ou de rôle. | `tests/test-securite.test.js` |
| `DUC-V2-361` | `30-FONCTIONNEL` | Aucun contenu provenant du catalogue ou de la base ne DOUT être inséré via `innerHTML` sans échappement. | `tests/test-securite.test.js` |
| `DUC-V2-362` | `30-FONCTIONNEL` | Les jetons d'authentification ne DOIVENT PAS être journalisés dans la console. | `tests/test-securite.test.js` |
| `DUC-V2-363` | `30-FONCTIONNEL` | Une spécialité DOIT déclarer ses domaines techniques, son libellé et son résumé. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-364` | `30-FONCTIONNEL` | La disponibilité d'un concours de spécialité DOUT exiger que **chaque** domaine déclare atteigne le seuil de 3 questions publiées. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-365` | `30-FONCTIONNEL` | Un concours de spécialité indisponible DOUT afficher la liste des domaines encore en préparation. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-366` | `30-FONCTIONNEL` | Le nombre de questions techniques disponibles DOUT être comparé au quota technique du plan. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-367` | `30-FONCTIONNEL` | La fonction d'évaluation de disponibilité DOIT être une fonction pure, testable sans DOM. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-368` | `30-FONCTIONNEL` | Chaque domaine du parcours DOUT afficher son nombre de questions disponibles et son état de préparation. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-369` | `30-FONCTIONNEL` | Le bouton du concours blanc de spécialité DOUT être désactivé tant que le parcours n'est pas prêt. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-370` | `30-FONCTIONNEL` | Un motif de désactivation DOUT être affiché sous le bouton. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-371` | `30-FONCTIONNEL` | Le parcours DOUT être rendu à partir des données du catalogue, sans donnée codée en dur dans l'interface. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-372` | `30-FONCTIONNEL` | Le concours de spécialité DOUT tirer 40 questions techniques réparties proportionnellement sur les domaines de la spécialité. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-373` | `30-FONCTIONNEL` | Le concours de spécialité DOUT tirer 20 questions de culture générale en alternance entre les thèmes prioritaires. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-374` | `30-FONCTIONNEL` | Le concours de spécialité DOUT totaliser 60 questions. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-375` | `30-FONCTIONNEL` | La répartition proportionnelle doit être **au moins égale à 1 question par domaine** disposant de questions (formule `max(1, …)`). | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-376` | `30-FONCTIONNEL` | La quantité minimale de questions techniques pour débloquer le concours est de 40 réparties sur 7 domaines, chacun ayant au moins 3 questions. En pratique, il faut au moins 44 questions au total pour que la répartition proportionnelle reste possible avec 40 tirées. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-377` | `30-FONCTIONNEL` | L'écran de parcours DOUT afficher le nombre total de questions techniques disponibles, en plus du détail par domaine. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-378` | `30-FONCTIONNEL` | Un lot ne peut être intégré au catalogue qu'après avoir été validé par le contrôleur. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-379` | `30-FONCTIONNEL` | Un lot ne peut être considéré comme validé pédagogiquement qu'après relecture manuelle ; la validation automatique ne vaut pas validation pédagogique. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-380` | `30-FONCTIONNEL` | L'état de préparation des domaines DOUT être dérivé du catalogue, sans état stocké. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-381` | `30-FONCTIONNEL` | La progression personnelle du candidat dans le parcours DOUT être dérivée des statistiques locales. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-382` | `30-FONCTIONNEL` | L'affichage des parcours DOUT itérer sur les spécialités déclarées en données, sans code spécifique par spécialité. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-383` | `30-FONCTIONNEL` | L'ajout d'une spécialité ne DOIT PAS nécessiter de modification du moteur de tirage ni du moteur de quiz. | `tests/test-parcours-specialite.test.js` |
| `DUC-V2-384` | `30-FONCTIONNEL` | Le signalement DOUT être synchronisé immédiatement si le candidat est connecté et en ligne, et rester en file d'attente sinon. | `tests/test-signalements.test.js` |
| `DUC-V2-385` | `30-FONCTIONNEL` | Le motif du signalement DOUT être obligatoire. | `tests/test-signalements.test.js` |
| `DUC-V2-386` | `30-FONCTIONNEL` | Le commentaire du signalement ne DOUT pas dépasser 1 000 caractères. | `tests/test-signalements.test.js` |
| `DUC-V2-387` | `30-FONCTIONNEL` | La détection de doublon DOUT être effectuée indépendamment de la validation des autres critères d'un lot. | `tests/test-signalements.test.js` |
| `DUC-V2-388` | `30-FONCTIONNEL` | Chaque anomalie DOUT être signalée | `tests/test-signalements.test.js` |
| `DUC-V2-389` | `30-FONCTIONNEL` | Le rapport de contrôle d'un lot DOUT énumérer chaque rejet avec sa cause, sans doublon d'affichage. | `tests/test-signalements.test.js` |
| `DUC-V2-390` | `30-FONCTIONNEL` | L'espace de gestion DOUT présenter les signalements dans une table filtrable par statut. | `tests/test-signalements.test.js`, `tests/test-admin.test.js` |
| `DUC-V2-391` | `30-FONCTIONNEL` | Un signalement marqué « corrigé » DOUT être accompagné d'une note décrivant la correction apportée. | `tests/test-signalements.test.js` |
| `DUC-V2-392` | `30-FONCTIONNEL` | L'interface d'administration ne DOIT PAS prétendre modifier le catalogue en production ; le suivi doit renvoyer à la chaîne de publication. | `tests/test-admin.test.js` |
| `DUC-V2-393` | `30-FONCTIONNEL` | Le compteur de signalements en attente DOUT être visible dans l'en-tête de l'espace de gestion. | `tests/test-admin.test.js` |
| `DUC-V2-394` | `30-FONCTIONNEL` | Les signalements et leur historique de décisions ne DOIVENT pas être purgés par la commande de purge des sessions. | `tests/test-signalements.test.js` |
| `DUC-V2-395` | `30-FONCTIONNEL` | L'absence de réseau ou de compte ne DOUT produire aucune erreur visible ni aucune perte de données. | `tests/test-synchronisation.test.js` |
| `DUC-V2-396` | `30-FONCTIONNEL` | La file d'attente DOUT être ordonnée par horodatage d'insertion. | `tests/test-synchronisation.test.js` |
| `DUC-V2-397` | `30-FONCTIONNEL` | Un élément ayant échoué plus de 10 fois doit être marqué `echec` et retiré de la file active, sans être perdu : il reste consultable dans l'historique local. | `tests/test-synchronisation.test.js` |
| `DUC-V2-398` | `30-FONCTIONNEL` | La synchronisation ne DOUT jamais s'exécuter en parallèle avec elle-même. | `tests/test-synchronisation.test.js` |
| `DUC-V2-399` | `30-FONCTIONNEL` | La synchronisation DOIT être déclenchée automatiquement au retour du réseau (`online`), à la connexion d'un compte, et après chaque session terminée. | `tests/test-synchronisation.test.js` |
| `DUC-V2-400` | `30-FONCTIONNEL` | La synchronisation DOIT pouvoir être déclenchée manuellement depuis l'en-tête. | `tests/test-synchronisation.test.js` |
| `DUC-V2-401` | `30-FONCTIONNEL` | La synchronisation d'une session déjà synchronisée ne DOUT créer aucune seconde ligne. | `tests/test-synchronisation.test.js` |
| `DUC-V2-402` | `30-FONCTIONNEL` | La synchronisation d'un signalement déjà synchronisé ne DOUT créer aucune seconde ligne. | `tests/test-synchronisation.test.js` |
| `DUC-V2-403` | `30-FONCTIONNEL` | Le client DOUT utiliser `upsert` sur les clés d'idempotence, et non `insert`. | `tests/test-synchronisation.test.js` |
| `DUC-V2-404` | `30-FONCTIONNEL` | Une erreur 401 ne DOUT PAS provoquer la perte de la file d'attente. | `tests/test-synchronisation.test.js` |
| `DUC-V2-405` | `30-FONCTIONNEL` | Une erreur 409 DOIT être traitée comme une synchronisation réussie, puisque la donnée est déjà présente. | `tests/test-synchronisation.test.js` |
| `DUC-V2-406` | `30-FONCTIONNEL` | Toute erreur de synchronisation DOIT être visible dans l'interface (badge d'état), sans être bloquante. | `tests/test-synchronisation.test.js` |
| `DUC-V2-407` | `30-FONCTIONNEL` | L'en-tête DOUT afficher l'état de synchronisation courant. | `tests/test-synchronisation.test.js` |
| `DUC-V2-408` | `30-FONCTIONNEL` | L'état « hors ligne » DOUT être distinguable visuellement de l'état « local ». | `tests/test-synchronisation.test.js` |
| `DUC-V2-409` | `30-FONCTIONNEL` | La synchronisation entre deux appareils ne DOUT pas générer de conflit sur les sessions. | `tests/test-synchronisation.test.js` |
| `DUC-V2-410` | `30-FONCTIONNEL` | Le rattachement d'un candidat à un compte sur un second appareil ne DOUT pas écraser ses statistiques locales. | `tests/test-synchronisation.test.js` |
| `DUC-V2-411` | `30-FONCTIONNEL` | La file d'attente DOUT être purgée des éléments envoyés, afin de ne pas croître indéfiniment. | `tests/test-synchronisation.test.js` |
| `DUC-V2-412` | `30-FONCTIONNEL` | La synchronisation ne DOUT PAS s'exécuter pendant une session de quiz en cours, afin de ne pas perturber le chronomètre. | `tests/test-synchronisation.test.js` |
| `DUC-V2-413` | `30-FONCTIONNEL` | Le mode cloud ne DOUT être activé que si la configuration runtime fournit une URL Supabase et une clé `anon` toutes deux valides ; une configuration absente, incomplète ou mal formée DOIT conduire au mode local seul, sans erreur bloquante au démarrage. | `tests/test-securite.test.js` |
| `DUC-V2-414` | `30-FONCTIONNEL` | La configuration runtime DOIT être lisible par un humain depuis un seul fichier, sans dépendre du build, d'un bundler ni d'un fichier de variables d'environnement compilé. | `tests/test-securite.test.js` |
| `DUC-V2-461` | `40-INTERFACE` | Les tokens de couleur de la V1 DOIVENT être reproduits à l'identique. | `tests/test-interface.test.js` |
| `DUC-V2-462` | `40-INTERFACE` | Aucun composant ne DOUT utiliser une couleur littérale hors tokens, à l'exception des valeurs de la V1 qui n'ont pas de token (documentées en §6). | `tests/test-interface.test.js` |
| `DUC-V2-463` | `40-INTERFACE` | La V2 DOIT charger la police Inter avec un repli système fonctionnel, et ne DOIT pas devenir inutilisable si la police est absente. | `tests/test-interface.test.js` |
| `DUC-V2-464` | `40-INTERFACE` | Les titres DOIVENT utiliser la pile serif (Georgia). | `tests/test-interface.test.js` |
| `DUC-V2-465` | `40-INTERFACE` | Le rayon asymétrique `5px 15px 5px 15px` des boutons DOIT être conservé : c'est un élément signature de l'interface V1. | `tests/test-interface.test.js` |
| `DUC-V2-466` | `40-INTERFACE` | La feuille de style V1 (1 378 lignes) DOUT être découpée en ces 9 fichiers, sans perte de règle. | `tests/test-interface.test.js` |
| `DUC-V2-467` | `40-INTERFACE` | L'ordre d'import CSS DOUT être : tokens → base → layout → composants → écrans → responsive. | `tests/test-interface.test.js` |
| `DUC-V2-468` | `40-INTERFACE` | Le masquage des écrans DOUT passer par la classe `.cache`, et non par `display: none` inline, afin que les transitions restent possibles. | `tests/test-interface.test.js` |
| `DUC-V2-469` | `40-INTERFACE` | La V2 ne DOUT utiliser que les seuils 400, 560, 768 et 1 024 px. | `tests/test-interface.test.js` |
| `DUC-V2-470` | `40-INTERFACE` | Aucun style ne DOUT être redéfini par une media query située après une couche de refonte qui le surchargeait en V1 : le découpage V2 place `responsive.css` en dernier. | `tests/test-interface.test.js` |
| `DUC-V2-471` | `40-INTERFACE` | Ces trois exceptions DOIVENT être documentées si elles sont conservées, ou converties en tokens. | `tests/test-interface.test.js` |
| `DUC-V2-472` | `40-INTERFACE` | Le texte informatif DOUT respecter un contraste d'au moins 4,5:1. `--ink-muted` est réservé aux éléments non textuels (icônes, ornements) ou aux textes ≥ 18 px semi-grands. | `tests/test-interface.test.js` |
| `DUC-V2-473` | `40-INTERFACE` | L'interface d'administration DOUT être visuellement distincte de l'espace candidat, tout en partageant le même design system. | `tests/test-interface.test.js` |
| `DUC-V2-474` | `40-INTERFACE` | Les composants listés ci-dessus DOIVENT exister et être utilisés de façon cohérente sur les quatre écrans. | `tests/test-interface.test.js` |
| `DUC-V2-475` | `40-INTERFACE` | Un composant de bouton DOIT avoir un état `:hover`, un état `:focus-visible` et un état `:disabled` visuellement distincts. | `tests/test-interface.test.js` |
| `DUC-V2-476` | `40-INTERFACE` | Un bouton désactivé DOUT expliquer la raison de la désactivation dans un texte adjacent. | `tests/test-interface.test.js` |
| `DUC-V2-477` | `40-INTERFACE` | Le libellé d'un bouton principal DOIT être un verbe d'action. | `tests/test-interface.test.js` |
| `DUC-V2-478` | `40-INTERFACE` | Une carte actionnable DOIT être un élément natif (`<button>` ou `<a>`), afin d'être atteignable au clavier. | `tests/test-interface.test.js` |
| `DUC-V2-479` | `40-INTERFACE` | Chaque champ de formulaire DOIT avoir un libellé associé par `for` / `id`. | `tests/test-interface.test.js` |
| `DUC-V2-480` | `40-INTERFACE` | Les messages d'erreur de formulaire DOIVENT être associés au champ et annoncés. | `tests/test-interface.test.js` |
| `DUC-V2-481` | `40-INTERFACE` | Le statut d'un domaine dans le parcours DOUT être signalé par un badge, en plus d'un texte. | `tests/test-interface.test.js` |
| `DUC-V2-482` | `40-INTERFACE` | Les bandeaux informatifs DOIVENT utiliser `role="status"`, et les bandeaux d'erreur `role="alert"`. | `tests/test-interface.test.js` |
| `DUC-V2-483` | `40-INTERFACE` | Une modale DOUT pouvoir être fermée par la touche `Échap`. | `tests/test-interface.test.js` |
| `DUC-V2-484` | `40-INTERFACE` | Les en-têtes de colonne DOIVENT porter `scope="col"`. | `tests/test-interface.test.js` |
| `DUC-V2-485` | `40-INTERFACE` | Les chiffres des tuiles DOIVENT utiliser des chiffres tabulaires, pour éviter le décalage au changement de valeur. | `tests/test-interface.test.js` |
| `DUC-V2-486` | `40-INTERFACE` | Les propositions DOIVENT être des `<button>` avec `aria-pressed` reflétant l'état de sélection. | `tests/test-interface.test.js` |
| `DUC-V2-487` | `40-INTERFACE` | Après correction immédiate, la bonne réponse DOUT être identifiée visuellement **et** annoncée dans le texte de l'explication. | `tests/test-interface.test.js` |
| `DUC-V2-488` | `40-INTERFACE` | Chaque entrée de correction DOUT signaler visuellement la justesse par une bordure gauche colorée. | `tests/test-interface.test.js` |
| `DUC-V2-489` | `40-INTERFACE` | Les messages éphémères ne DOIVENT pas remplacer un message d'erreur persistant. | `tests/test-interface.test.js` |
| `DUC-V2-490` | `40-INTERFACE` | Le CSV exporté DOUT être encodé en UTF-8 avec BOM et utiliser le point-virgule comme séparateur. | `tests/test-admin.test.js` |
| `DUC-V2-491` | `40-INTERFACE` | La grille des statistiques rapides DOIT passer à 2 colonnes sous 768 px et à 1 colonne sous 560 px. | `tests/test-interface.test.js` |
| `DUC-V2-492` | `40-INTERFACE` | La grille des domaines du parcours DOUT se réorganiser sans perte d'information, quel que soit le nombre de domaines. | `tests/test-interface.test.js` |
| `DUC-V2-493` | `40-INTERFACE` | La navigation principale DOUT rester accessible sur mobile par un bouton dédié. | `tests/test-interface.test.js` |
| `DUC-V2-494` | `40-INTERFACE` | Le style de focus visible ne DOUT jamais être supprimé. | `tests/test-interface.test.js` |
| `DUC-V2-495` | `40-INTERFACE` | Chaque écran ne DOUT avoir qu'un seul `<h1>`. | `tests/test-interface.test.js` |
| `DUC-V2-496` | `40-INTERFACE` | La hiérarchie des titres ne DOUT pas sauter de niveau. | `tests/test-interface.test.js` |
| `DUC-V2-497` | `40-INTERFACE` | Tout élément décoratif DOUT porter `aria-hidden="true"`. | `tests/test-interface.test.js` |
| `DUC-V2-498` | `40-INTERFACE` | Les tests d'accessibilité DOIVENT être exécutables sans navigateur. | `tests/test-interface.test.js` |
| `DUC-V2-499` | `40-INTERFACE` | Un lien d'évitement vers le contenu principal DOUT être la première cible focusable de la page. | `tests/test-interface.test.js` |
| `DUC-V2-500` | `40-INTERFACE` | L'ordre de tabulation ne DOUT pas être perturbé par des éléments à `tabindex` positif. | `tests/test-interface.test.js` |
| `DUC-V2-501` | `40-INTERFACE` | L'état du réseau DOIT être exposé par une région live, et l'icône seule ne doit pas porter l'information. | `tests/test-interface.test.js` |
| `DUC-V2-541` | `50-CONTENU` | La production de questions DOUT se faire hors de la plateforme ; l'application ne génère pas de questions. | `outils/tests/test_pipeline.py` |
| `DUC-V2-542` | `50-CONTENU` | Un lot ne DOUT franchir l'étape 4 qu'après être passé par les étapes 2 et 3. | `outils/tests/test_pipeline.py` |
| `DUC-V2-543` | `50-CONTENU` | L'étape 5 DOUT produire un manifeste à jour. | `outils/tests/test_pipeline.py` |
| `DUC-V2-544` | `50-CONTENU` | Un lot de production DOUT contenir exactement 20 questions appartenant à un seul domaine. | `outils/tests/test_pipeline.py` |
| `DUC-V2-545` | `50-CONTENU` | Un lot de production DOUT répartir les bonnes réponses exactement à raison de 5 par lettre. | `outils/tests/test_pipeline.py` |
| `DUC-V2-546` | `50-CONTENU` | Le prompt de génération DOIT être versionné dans le dépôt comme un artefact de spécification. | `outils/tests/test_pipeline.py` |
| `DUC-V2-547` | `50-CONTENU` | Le contrôleur DOUT produire un rapport lisible en français, listant chaque erreur et chaque avertissement, et un verdict final. | `outils/tests/test_pipeline.py` |
| `DUC-V2-548` | `50-CONTENU` | Le contrôleur ne DOUT modifier aucun fichier. | `outils/tests/test_pipeline.py` |
| `DUC-V2-549` | `50-CONTENU` | L'import DOUT être refusé si la trace de relecture est absente, sauf option explicite `--forcer-sans-relecture` réservée au mainteneur. | `outils/tests/test_pipeline.py` |
| `DUC-V2-550` | `50-CONTENU` | L'import DOUT archiver le lot et ses métadonnées. | `outils/tests/test_pipeline.py` |
| `DUC-V2-551` | `50-CONTENU` | Une publication de contenu DOUT passer par la CI, qui rejoue la compilation et la validation du catalogue. | `outils/tests/test_pipeline.py` |
| `DUC-V2-552` | `50-CONTENU` | Le manifeste du catalogue DOUT être mis à jour dans la même commit que les questions. | `outils/tests/test_pipeline.py` |
| `DUC-V2-553` | `50-CONTENU` | La chaîne de production DOUT être rejouable depuis le dépôt seul, sans dépendance à un dossier local absent. | `outils/tests/test_pipeline.py` |
| `DUC-V2-554` | `50-CONTENU` | Tous les scripts du pipeline DOIVENT utiliser des chemins relatifs au dépôt, jamais des chemins absolus ni des séparateurs Windows codés en dur. | `outils/tests/test_pipeline.py` |
| `DUC-V2-555` | `50-CONTENU` | Toutes les dépendances Python du pipeline DOIVENT être déclarées dans `outils/requirements.txt`. | `outils/tests/test_pipeline.py` |
| `DUC-V2-556` | `50-CONTENU` | Le pipeline DOUT disposer de tests automatisés. | `outils/tests/test_pipeline.py` |
| `DUC-V2-557` | `50-CONTENU` | La compilation complète du catalogue (1 254 questions publiées) DOUT s'exécuter en moins de 5 secondes. | `outils/tests/test_pipeline.py` |
| `DUC-V2-558` | `50-CONTENU` | Le contrôleur DOUT accepter les alias de clés listés ci-dessus. | `outils/tests/test_pipeline.py` |
| `DUC-V2-559` | `50-CONTENU` | Le contrôleur DOUT refuser une désignation ambiguë de la bonne réponse. | `outils/tests/test_pipeline.py` |
| `DUC-V2-560` | `50-CONTENU` | Le contrôleur DOUT accepter les trois formes de désignation de la bonne réponse : index, lettre et texte exact. | `outils/tests/test_pipeline.py` |
| `DUC-V2-561` | `50-CONTENU` | Si le texte désigné ne correspond à aucune proposition exactement, une correspondance normalisée est tentée ; en cas d'échec toujours, la question est rejetée. | `outils/tests/test_pipeline.py` |
| `DUC-V2-562` | `50-CONTENU` | L'identifiant final DOUT respecter le format `{PREFIXE}-{DOMAINE}-{NNNN}` et ne doit jamais entrer en collision avec un identifiant existant. | `outils/tests/test_pipeline.py` |
| `DUC-V2-563` | `50-CONTENU` | La trace de relecture DOUT accompagner le lot archivé. | `outils/tests/test_pipeline.py` |
| `DUC-V2-564` | `50-CONTENU` | La source brute d'un lot et l'archive validée DOIVENT être conservées séparément. | `outils/tests/test_pipeline.py` |
| `DUC-V2-565` | `50-CONTENU` | Un lot contenant un motif interdit DOUT être rejeté. | `outils/tests/test_pipeline.py` |
| `DUC-V2-566` | `50-CONTENU` | La détection de motif interdit DOUT s'appliquer à l'énoncé **et** à chacune des quatre propositions. | `outils/tests/test_pipeline.py` |
| `DUC-V2-567` | `50-CONTENU` | Les avertissements DOIVENT tous figurer dans le rapport de contrôle et exigent une relecture ciblée. | `outils/tests/test_pipeline.py` |
| `DUC-V2-568` | `50-CONTENU` | La comparaison de similarité DOUT exclure la question courante de la liste des questions du lot. | `outils/tests/test_pipeline.py` |
| `DUC-V2-569` | `50-CONTENU` | La matière DOIT être normalisée avant contrôle, et les libellés accents/casse/espaces doivent être acceptés. | `outils/tests/test_pipeline.py` |
| `DUC-V2-570` | `50-CONTENU` | Le mode tolérant DOUT substituer un texte de relance explicite et DOUT émettre un avertissement correspondant. | `outils/tests/test_pipeline.py` |
| `DUC-V2-571` | `50-CONTENU` | Le mode tolérant ne DOUT jamais assouplir les règles de structure, de doublon ni de motif interdit. | `outils/tests/test_pipeline.py` |
| `DUC-V2-572` | `50-CONTENU` | L'intégration au catalogue DOUT se faire en mode strict. | `outils/tests/test_pipeline.py` |
| `DUC-V2-573` | `50-CONTENU` | Le rapport DOUT distinguer erreurs bloquantes et avertissements, et DOUT afficher la répartition des bonnes réponses. | `outils/tests/test_pipeline.py` |
| `DUC-V2-574` | `50-CONTENU` | Le rapport DOUT se terminer par un verdict explicite : « LOT VALIDÉ » ou « LOT REFUSÉ ». | `outils/tests/test_pipeline.py` |
| `DUC-V2-575` | `50-CONTENU` | Le fichier du catalogue ne DOIT être remplacé qu'après validation complète du contenu temporaire. | `outils/tests/test_pipeline.py` |
| `DUC-V2-576` | `50-CONTENU` | Chaque lot DOIT porter un identifiant conforme au format `{PREFIXE}-{DOMAINE}-{VERSION}`, avec un préfixe unique par domaine. | `outils/tests/test_pipeline.py` |
| `DUC-V2-577` | `50-CONTENU` | Le prompt de génération DOIT rester versionné dans le dépôt et constituer la référence unique de production des lots techniques. | `outils/tests/test_pipeline.py` |
| `DUC-V2-621` | `60-TESTS` | Les tests DOIVENT être déterministes : aucune dépendance à `Math.random()` non injecté, à l'heure système ou à l'ordre d'exécution. | `tests/test-strategie.test.js` |
| `DUC-V2-622` | `60-TESTS` | Le runner de tests DOUT être intégré à Node (`node --test`), sans dépendance de runner supplémentaire. | `tests/test-strategie.test.js` |
| `DUC-V2-623` | `60-TESTS` | Le nombre de dépendances de développement ne DOUT pas dépasser 3 (`jsdom`, `ajv`, et un utilitaire de rapport facultatif). | `tests/test-strategie.test.js` |
| `DUC-V2-624` | `60-TESTS` | Une commande unique DOUT exécuter l'ensemble des tests et la validation de la spécification. | `tests/test-strategie.test.js` |
| `DUC-V2-625` | `60-TESTS` | Le pipeline DOUT disposer de tests automatisés couvrant l'acceptation, le refus et l'import. | `tests/test-strategie.test.js` |
| `DUC-V2-626` | `60-TESTS` | Les tests ne DOIVENT pas dépendre du catalogue de production pour tester la logique ; ils utilisent une fixture déterministe. | `tests/test-strategie.test.js` |
| `DUC-V2-627` | `60-TESTS` | Un test de non-régression DOUT toutefois valider le catalogue de production contre le schéma, pour garantir qu'il reste conforme. | `tests/test-strategie.test.js` |
| `DUC-V2-628` | `60-TESTS` | Les tests DOIVENT s'exécuter en moins de 20 secondes. | `tests/test-strategie.test.js` |
| `DUC-V2-629` | `60-TESTS` | Chaque test DOIT avoir un nom décrivant un comportement observable, et non une fonction interne. | `tests/test-strategie.test.js` |
| `DUC-V2-661` | `70-DEPLOIEMENT` | L'application DOUT être déployable en statique, sans étape de build. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-662` | `70-DEPLOIEMENT` | Le déploiement DOUT provenir de la branche `main` du dépôt GitHub, après passage de la CI. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-663` | `70-DEPLOIEMENT` | La CSP de production ne DOUT PAS contenir `unsafe-inline` pour `script-src`. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-664` | `70-DEPLOIEMENT` | Chart.js DOIT être servi localement, sans dépendance à un CDN externe. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-665` | `70-DEPLOIEMENT` | La directive `connect-src` DOUT autoriser `https://*.supabase.co`. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-666` | `70-DEPLOIEMENT` | Le fichier `SPEC/outils/valider_spec.py` ne DOIT PAS être accessible en production. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-667` | `70-DEPLOIEMENT` | La CI DOUT exécuter les tests front, les tests du pipeline et la validation de la spécification. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-668` | `70-DEPLOIEMENT` | La CI DOUT effectuer un audit de dépendances et une recherche de secrets. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-669` | `70-DEPLOIEMENT` | La CI DOUT vérifier que `vercel.json` déclare les en-têtes de sécurité attendus. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-670` | `70-DEPLOIEMENT` | Le service worker DOUT servir l'application hors-ligne complètement, y compris le catalogue. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-671` | `70-DEPLOIEMENT` | Le service worker ne DOUT PAS mettre en cache les requêtes vers Supabase. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-672` | `70-DEPLOIEMENT` | Le catalogue DOUT suivre une stratégie stale-while-revalidate, afin qu'une mise à jour du contenu soit visible sans invalidation en dur. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-673` | `70-DEPLOIEMENT` | Une nouvelle version du service worker DOUT proposer l'activation immédiate à l'utilisateur. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-674` | `70-DEPLOIEMENT` | Aucune clé secrète Supabase ne DOUT être présente dans le dépôt ni dans le code client. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-675` | `70-DEPLOIEMENT` | La confirmation par courriel DOIT être activée : c'est la barrière qui empêche l'usage abusif de la plateforme. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-676` | `70-DEPLOIEMENT` | Le manifeste DOUT déclarer `lang: "fr"` et `dir: "ltr"`. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-677` | `70-DEPLOIEMENT` | L'icône DOIT être un SVG unique, distinct et utilisable à toutes les tailles. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-678` | `70-DEPLOIEMENT` | Le déploiement DOUT être vérifié manuellement sur l'URL de production après chaque fusion. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-679` | `70-DEPLOIEMENT` | La perte du cache local DOUT être acceptée et documentée : les statistiques d'apprentissage ne sont pas synchronisées. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-680` | `70-DEPLOIEMENT` | L'application DOUT rester pleinement fonctionnelle pour la révision si Supabase ou le réseau sont indisponibles. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-681` | `70-DEPLOIEMENT` | La CI DOIT échouer si `config.js` ou le code client contiennent une valeur de type `service_role` ou `sb_secret_`. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-682` | `70-DEPLOIEMENT` | Le déploiement DOUT publier `config.js` avec un en-tête `Cache-Control` interdisant le cache périmé, afin qu'un changement d'environnement soit visible sans redéploiement. | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-683` | `70-DEPLOIEMENT` | Le service worker DOUT exclure `config.js` de son cache persistant et adopter pour cette ressource une stratégie « réseau d'abord, repli sur le cache ». | `scripts/verifier-spec.js`, `tests/test-securite.test.js` |
| `DUC-V2-721` | `90-TRACABILITE` | Les scénarios de cette checklist DOIVENT être exécutés manuellement et validés avant toute livraison. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-722` | `90-TRACABILITE` | Les scénarios DOIVENT être exécutés dans l'ordre indiqué, chaque scénario partant de l'état laissé par le précédent. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-723` | `90-TRACABILITE` | Chaque scénario DOUT indiquer le résultat attendu et le résultat observé, en cas d'échec. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-724` | `90-TRACABILITE` | Les cinq conditions préalables DOIVENT être vérifiées et satisfaites avant l'exécution des scénarios. | `SPEC/outils/valider_spec.py` |
| `DUC-V2-725` | `90-TRACABILITE` | La recette n'est validée que si les douze scénarios ont été exécutés, que leur résultat observé est conforme au résultat attendu, et que le tableau de la §5 est entièrement rempli. | `SPEC/outils/valider_spec.py` |

## Couverture

Toutes les exigences ont au moins un artefact de test.

---

<a id="ch-90-tracabilite-03-checklist-recette-md"></a>

# 03 — Checklist de recette

> *Chapitre `90-TRACABILITE/03-checklist-recette.md` — fichier source : `90-TRACABILITE/03-checklist-recette.md`.*

## 1. Objet

Ce document est la **recette manuelle** de la V2. Il décrit ce qu'un humain
doit vérifier dans le navigateur avant de déclarer la livraison acceptable.

Il ne remplace pas la suite automatisée (`60-TESTS`) : il vérifie ce qu'une
automatisation ne vérifie pas — le ressenti, la cohérence visuelle, la
compréhension des messages.

**DUC-V2-721.** Les scénarios de cette checklist DOIVENT
être exécutés manuellement et validés avant toute livraison.

**DUC-V2-722.** Les scénarios DOIVENT être exécutés
dans l'ordre indiqué, chaque scénario partant de l'état laissé par le
précédent.

**DUC-V2-723.** Chaque scénario DOUT indiquer le
résultat attendu et le résultat observé, en cas d'échec.

## 2. Conditions préalables

| # | Condition | Vérification |
|---|---|---|
| P1 | Application servie en statique | `python3 -m http.server` sur la racine, page chargée sans erreur console |
| P2 | Base Supabase configurée | `config.js` est servi et définit `window.__DUC_CONFIG__` avec `supabaseUrl` et `supabaseAnonKey` non vides |
| P3 | Catalogue complet | `#hero-question-total` affiche `1254` |
| P4 | Compte administrateur | Au moins un profil `role = 'admin'` et `est_autorise = true` |
| P5 | Navigateur de référence | Chrome ou Firefox, dernières 2 versions |

**DUC-V2-724.** Les cinq conditions préalables
DOIVENT être vérifiées et satisfaites avant l'exécution des scénarios.

## 3. Scénarios

### S1 — Premier lancement, hors-ligne

| | |
|---|---|
| **Action** | Ouvrir l'application, puis passer en mode hors-ligne (DevTools → Network → Offline) |
| **Attendu** | L'accueil s'affiche ; le total des questions est 1 254 ; les modes sont disponibles ; aucun bandeau d'erreur |
| **Observation** | _à compléter_ |

### S2 — Concours blanc global

| | |
|---|---|
| **Action** | Lancer un concours blanc global |
| **Attendu** | 60 questions, chronomètre à 60:00 ; les questions et les propositions sont mélangées ; le compteur « Question 1 sur 60 » |
| **Observation** | _à compléter_ |

### S3 — Chronomètre et clôture

| | |
|---|---|
| **Action** | En cours d'épreuve, mettre l'onglet en veille 2 minutes, puis revenir |
| **Attendu** | Le temps restant a diminué de 2 minutes (recalculé depuis l'horodatage, pas par décrément) ; l'onglet mis en veille ne fige pas le temps |
| **Observation** | _à compléter_ |

### S4 — Fin d'épreuve et bilan

| | |
|---|---|
| **Action** | Terminer l'épreuve (répondre à la dernière question) |
| **Attendu** | Le bilan affiche le score, le maximum, le pourcentage, la durée, la mention colorée ; la feuille de correction liste chaque question avec réponse du candidat, bonne réponse et explication |
| **Observation** | _à compléter_ |

### S5 — Révision libre avec Leitner

| | |
|---|---|
| **Action** | Lancer une révision libre de 20 questions avec l'option Leitner, après avoir raté 5 questions d'une session précédente |
| **Attendu** | Aucune explication avant validation ; après validation, l'explication s'affiche ; les questions jamais vues ou les plus souvent ratées apparaissent en premier |
| **Observation** | _à compléter_ |

### S6 — Reprise de session

| | |
|---|---|
| **Action** | Interrompre une épreuve (fermer l'onglet), rouvrir l'application |
| **Attendu** | Un bandeau « Reprendre » est proposé ; la reprise restitue les mêmes questions, le même ordre des propositions et les réponses déjà données |
| **Observation** | _à compléter_ |

### S7 — Signalement d'une question

| | |
|---|---|
| **Action** | Depuis le bilan, signaler une question avec un motif et une précision |
| **Attendu** | La modale s'ouvre, le motif est obligatoire, l'enregistrement est confirmé ; un second signalement de la même question est refusé avec un message explicite |
| **Observation** | _à compléter_ |

### S8 — Inscription et refus d'autorisation

| | |
|---|---|
| **Action** | S'inscrire avec une nouvelle adresse, puis se connecter avec un compte dont `est_autorise` est `false` |
| **Attendu** | L'inscription demande une confirmation par courriel ; un compte non autorisé reçoit un message distinct « Votre compte n'est pas encore autorisé » et reste déconnecté |
| **Observation** | _à compléter_ |

### S9 — Synchronisation différée

| | |
|---|---|
| **Action** | Terminer une session hors-ligne, puis rétablir la connexion |
| **Attendu** | Le badge passe de « Hors ligne » à « Synchronisé » ; la session apparaît dans l'espace d'administration |
| **Observation** | _à compléter_ |

### S10 — Espace d'administration

| | |
|---|---|
| **Action** | Se connecter en administrateur, ouvrir l'espace de gestion |
| **Attendu** | Les KPI sont affichés ; le graphique des 24 dernières heures est rendu ; la table des comptes permet recherche et filtre ; l'export CSV s'ouvre dans un tableur avec les accents corrects |
| **Observation** | _à compléter_ |

### S11 — Parcours de spécialité verrouillé

| | |
|---|---|
| **Action** | Ouvrir l'accueil sans compte, faire défiler jusqu'à la section « Parcours » |
| **Attendu** | Les 7 domaines sont listés avec leur compteur ; les 6 domaines vides sont en « préparation » ; le bouton du concours blanc est désactivé avec un motif explicite |
| **Observation** | _à compléter_ |

### S12 — Responsive et accessibilité

| | |
|---|---|
| **Action** | Réduire la fenêtre à 360 px ; naviguer entièrement au clavier |
| **Attendu** | Aucun débordement horizontal ; les onglets sont parcourus dans un ordre logique ; le focus est visible ; chaque écran n'a qu'un seul `h1` |
| **Observation** | _à compléter_ |

## 4. Critère de sortie de recette

**DUC-V2-725.** La recette n'est validée que si les douze
scénarios ont été exécutés, que leur résultat observé est conforme au
résultat attendu, et que le tableau de la §5 est entièrement rempli.

## 5. Tableau de synthèse

| Scénario | Résultat attendu | Conforme | Écart | Ticket |
|---|---|---|---|---|
| S1 | | ☐ | | |
| S2 | | ☐ | | |
| S3 | | ☐ | | |
| S4 | | ☐ | | |
| S5 | | ☐ | | |
| S6 | | ☐ | | |
| S7 | | ☐ | | |
| S8 | | ☐ | | |
| S9 | | ☐ | | |
| S10 | | ☐ | | |
| S11 | | ☐ | | |
| S12 | | ☐ | | |

---

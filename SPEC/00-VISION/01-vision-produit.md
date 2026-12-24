# 01 — Vision produit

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
`30-FONCTIONNEL/08-parcours-specialite.md`.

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

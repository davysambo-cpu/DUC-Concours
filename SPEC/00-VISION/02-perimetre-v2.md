# 02 — Périmètre de la version 2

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
| Génération de questions par IA *dans* la plateforme | La génération se fait hors plateforme, par outil externe, puis rentre en JSON contrôlé. C'est un choix assumé : voir `50-CONTENU/01-chaine-production.md`. |
| Migration du contenu de `questions_prod_backup.json` (2 550 questions) | Archive obsolète, jamais utilisée en production. Décision documentée en `20-MODELE-DONNEES/07-taxonomie-et-migration.md` §5. |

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
  catalogue livré (voir `20-MODELE-DONNEES/08-base64-et-obfuscation.md` pour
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
| Interdiction | Interdiction d'introduire une dépendance non listée en §3 de `00-VISION/03-decisions-architecturales.md` | Reproductibilité |

## 7. Critère de recette finale

La V2 est livrable quand **tous** les critères suivants sont satisfaits :

1. `SPEC/outils/valider_spec.py` sort avec le code 0.
2. La suite `tests/` passe intégralement (couche 60).
3. La migration du catalogue produit exactement 1 360 questions, chacune
   traçable vers son identifiant V1, dont 1 254 publiées après dédoublonnage.
4. Les scénarios de recette de `90-TRACABILITE/03-checklist-recette.md`
   sont exécutés manuellement et validés.
5. Aucune régression sur les 4 parcours de référence décrits en
   `30-FONCTIONNEL/02-navigation-et-ecrans.md` §7.

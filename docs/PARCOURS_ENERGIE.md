# Parcours « Ingénieur en application de l'énergie »

Document de travail du parcours ajouté à la plateforme. Il décrit les matières,
la chaîne de production des questions et l'état d'avancement.

## 1. Les sept matières

| Matière affichée            | Clé technique              | Statut de la banque |
|-----------------------------|----------------------------|---------------------|
| Technologie générale        | `technologie_generale`     | À constituer        |
| Électrotechnique            | `electrotechnique`         | **20 questions**    |
| Électronique                | `electronique`             | À constituer        |
| Énergies renouvelables       | `energies_renouvelables`   | À constituer        |
| Énergie photovoltaïque      | `energie_photovoltaique`   | À constituer        |
| Moteurs et machines industrielles | `machines_industrielles` | À constituer    |
| Transformateurs             | `transformateurs`          | À constituer        |

Les matières sans question apparaissent **désactivées** dans les menus de
révision, avec la mention « questions à venir ».

## 2. Chaîne de production d'un lot de questions

Les questions sont rédigées **hors de la plateforme** avec le prompt de
génération (`docs/PROMPT_GENERATION_QUESTIONS.md`), puis ramenées ici sous forme
de fichier JSON.

```
1. Générer le lot ailleurs        → fichier JSON (ex : lots_energie/electronique_lot1.json)
2. Contrôler le lot                → python3 importer_questions_energie.py <fichier>
3. Intégrer au catalogue           → python3 importer_questions_energie.py <fichier> --appliquer
4. Relire et corriger              → les questions retenues sont dans donnees_validees/<matiere>.json
5. Mettre en ligne                 → commit + pull request
```

Le contrôle (étape 2) n'écrit rien : c'est le mode par défaut. L'étape 3 est la
seule qui modifie `questions_prod.json`, et elle **n'efface jamais** les
questions déjà publiées.

### Ce que le contrôle refuse

- un nombre de propositions différent de 4 ;
- un index de bonne réponse absent, hors limites ou ambigu ;
- une question sans explication (une explication vide est signalée, pas acceptée) ;
- une proposition vide ou en double ;
- une formule interdite (« aucune des réponses », « toutes les réponses ») ;
- un doublon, exact ou à plus de 85 % de similarité, dans le lot ou le catalogue ;
- une question hors des sept matières du parcours.

### Ce que le contrôle signale (sans bloquer)

- un lot déséquilibré (trop de bonnes réponses sur une même lettre) ;
- une bonne réponse nettement plus longue que les distracteurs (indice involontaire) ;
- un énoncé qui contient déjà sa bonne réponse ;
- une explication trop courte.

### Formats acceptés

- l'objet enveloppe du prompt de génération ;
- une liste nue de questions ;
- des questions déjà au format plateforme.

Le JSON peut être collé tel quel dans un fichier, avec ou sans bloc Markdown
autour.

## 3. Concours blanc de la spécialité

Le plan de composition est défini dans `constants.js`
(`CONCOURS_SPECIALITES.ingenieur_application_energie`) :

- **60 questions en 60 minutes** ;
- **40 questions techniques**, réparties sur les sept domaines au prorata des
  banques disponibles ;
- **20 questions de culture générale**, tirées en alternance entre AES,
  psychotechnique et actualité, afin qu'aucune source ne monopolise le quota.

Le concours n'est proposé que lorsque **chaque domaine** dispose d'au moins
3 questions. En dessous, le bouton reste désactivé et la plateforme explique
quels domaines manquent.

> Les questions AES (45) et psychotechniques (17) déjà présentes dans le
> catalogue sont réutilisées ici à titre provisoire. Leur adéquation au
> concours reste à vérifier, domaine par domaine, avec le candidat.

## 4. Vérifications automatisées

```
node tests/banc_essai_concours_specialite.js   # composition du concours
node tests/banc_essai_interface_parcours.js     # affichage de la section parcours
```

Le second banc d'essai a besoin de `jsdom` (`npm install --no-save jsdom`).

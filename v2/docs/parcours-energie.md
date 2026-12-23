# Le parcours « Ingénieur en application de l'énergie »

> État du parcours de spécialité, ce qui manque, et ce qu'il faut pour
> l'ouvrir.

## 1. Ce qu'est le parcours

Le parcours « Ingénieur en application de l'énergie » est un **mode
d'épreuve spécial** : 60 questions, dont **40 questions techniques** et
**20 questions de culture générale**, tirées proportionnellement dans
sept domaines techniques.

| Domaine | Identifiant | Questions publiées |
|---|---|---|
| Technologie générale | `technologie_generale` | 0 |
| Électrotechnique | `electrotechnique` | 20 |
| Électronique | `electronique` | 0 |
| Énergies renouvelables | `energies_renouvelables` | 0 |
| Énergie photovoltaïque | `energie_photovoltaique` | 0 |
| Machines industrielles | `machines_industrielles` | 0 |
| Transformateurs | `transformateurs` | 0 |
| **Total technique** | | **20** |

La culture générale (20 questions) est déjà disponible : elle vient du
catalogue commun.

## 2. Pourquoi il est verrouillé

Le parcours est **volontairement verrouillé**. La règle de disponibilité
est explicite :

> Un domaine est disponible s'il publie **au moins 3 questions**.

Six domaines sur sept n'en publient aucune. Le parcours est donc déclaré
`pret = false` et le bouton de lancement est désactivé, avec la liste des
domaines manquants affichée à l'écran.

C'est un choix de rigueur, pas une oxide : ouvrir un parcours où cinq
domaines sur sept tireraient dans le vide produirait une épreuve dont la
répartition n'a aucun sens — et le candidat croirait à un bug.

## 3. La règle de répartition

Quand le parcours sera ouvert, la répartition des 40 questions techniques
sera proportionnelle au nombre de questions publiées par domaine, ajustée
pour tomber juste :

| Situation | Répartition |
|---|---|
| 44 questions publiées au total (6 + 4 × 6) | 40 × 44/20 ≈ 18 pour le premier domaine, ≈ 4 pour les autres |
| 60 questions publiées | 40 × 60/20 = 12 pour le premier domaine, 4 pour les autres |

La répartition proportionnelle est calculée par `src/metier/moteur-tirage.js`,
puis ajustée pour que la somme soit exactement 40. Le plan
`data/epreuves/concours-specialite-energie.json` porte les quotas.

**Conséquence pratique** : le minimum à publier pour ouvrir le parcours
n'est pas 40 questions, mais **44**. Avec 40 questions publiées, un domaine
reste sous le seuil de 3 et le parcours reste verrouillé. La règle des
quotas (40 techniques + 20 de culture générale) et la règle de disponibilité
(3 questions par domaine) ne s'accordent qu'à partir de 44.

## 4. Ce qu'il faut pour ouvrir le parcours

Pour chaque domaine manquant, **au moins 3 questions** publiées, issues de
lots contrôlés et relus.

Ordre de grandeur réaliste : 4 questions par domaine × 6 domaines manquants
= 24 questions de plus, ce qui porte le total technique à 44 et débloque le
parcours.

### Marche à suivre

1. Générer un lot par domaine, avec le prompt versionné
   ([`prompt-generation-questions.md`](prompt-generation-questions.md)).
2. Contrôler : `python -m outils.duc_cli controler <lot>`.
3. Relire humainement, en vérifiant la justesse technique.
4. Intégrer : `python -m outils.duc_cli importer <lot> --relue`.
5. Recompiler : `python -m outils.duc_cli compiler`.
6. Vérifier : `src/metier/parcours-specialite.js` calcule `pret = true` et
   l'interface affiche le parcours.

## 5. Le plan d'épreuve

`data/epreuves/concours-specialite-energie.json` porte :

- 40 questions techniques, réparties proportionnellement sur les 7 domaines ;
- 20 questions de culture générale ;
- une durée de 60 minutes ;
- le comportement de correction correspondant au concours blanc.

Le moteur de tirage ne sait rien du parcours énergie : il ne connaît que
les sections et les quotas du plan. C'est ce qui permet au parcours
d'évoluer sans toucher au code.

## 6. Ce qui reste ouvert

| Question | État |
|---|---|
| Contenu des six domaines | À produire (24 questions minimum) |
| Domaines prioritaires | Électrotechnique et énergie photovoltaïque d'abord |
| Relecture | Obligatoire pour chaque lot |
| Traçabilité | Chaque lot archivé dans `data/catalogue/lots/` avec sa relecture |

Le parcours reste derrière une fonctionnalité : le bouton est visible mais
désactivé, et l'écran affiche ce qu'il manque. C'est plus honnête qu'un
bouton qui échoue au clic.

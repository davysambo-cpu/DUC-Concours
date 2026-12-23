# 06 — Session et statistiques : règles de calcul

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

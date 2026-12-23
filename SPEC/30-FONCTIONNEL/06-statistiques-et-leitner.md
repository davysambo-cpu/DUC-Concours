# 06 — Statistiques, Leitner et tableau de bord

> Les **formules** de calcul sont fixées dans
> `20-MODELE-DONNEES/06-session-et-statistiques.md`. Ce document décrit le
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

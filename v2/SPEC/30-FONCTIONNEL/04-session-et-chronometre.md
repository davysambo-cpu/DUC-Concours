# 04 — Déroulement d'une session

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

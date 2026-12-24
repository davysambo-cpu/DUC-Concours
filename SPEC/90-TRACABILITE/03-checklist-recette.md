# 03 — Checklist de recette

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

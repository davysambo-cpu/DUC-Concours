# 02 — Table de traçabilité exigence → test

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

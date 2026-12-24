# 03 — Décisions architecturales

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
  choix assumé, documenté en `30-FONCTIONNEL/06-statistiques-et-leitner.md` §9.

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
  (`50-CONTENU/04-prompt-generation.md`).
- Le contrôleur (`50-CONTENU/03-regles-validation.md`) est normatif : ses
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

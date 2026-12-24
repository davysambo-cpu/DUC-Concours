# 07 — Authentification, comptes et administration

## 1. Principe

L'authentification est **optionnelle**. Le cœur du produit — réviser,
s'entraîner, faire un concours blanc — fonctionne sans compte. Le compte
apporte trois choses :

1. la **synchronisation cloud** des sessions et des signalements ;
2. l'accès à l'**espace d'administration** (réservé aux administrateurs) ;
3. la **persistance multi-appareils** de l'historique.

**DUC-V2-340.** L'application DOUT être pleinement
utilisable sans compte.

**DUC-V2-341.** Aucune fonctionnalité de révision ne
DOIT dépendre d'un compte.

## 2. Modes d'authentification

| Écran | Action | Effet |
|---|---|---|
| Modale de connexion | onglet « Connexion » | connexion par courriel + mot de passe |
| Modale de connexion | onglet « Inscription » | création de compte |
| Modale de connexion | lien « Mot de passe oublié ? » | réinitialisation par courriel |
| Modale de connexion | bouton « Continuer sans compte » | fermeture de la modale, usage local |

## 3. Inscription

```
inscription({ email, mot_de_passe, nom_complet }) :

  1. Valider côté client :
       - email non vide, format valide
       - mot de passe ≥ 8 caractères, contenant au moins une lettre et un chiffre
       - nom complet non vide
  2. Supabase : auth.signUp({ email, password, options: { data: { nom_complet } } })
  3. Si la confirmation par courriel est requise :
       → afficher « Un courriel de confirmation vous a été envoyé. »
       → ne pas tenter de connecter avant confirmation
  4. Si la confirmation n'est pas requise :
       → tenter une connexion automatique
  5. Après connexion réussie :
       → lire le profil (profiles)
       → si est_autorise === false :
           déconnecter et afficher « Votre compte n'est pas encore autorisé. »
       → sinon : afficher le bandeau « Connecté en tant que … »
```

**DUC-V2-342.** La validation du mot de passe DOUT exiger
au moins 8 caractères, une lettre et un chiffre.

**DUC-V2-011** (alias). Un message distinct DOUT informer
le candidat que son compte n'est pas encore autorisé, par rapport au message
d'identifiants invalides.

**DUC-V2-200** (alias). Le profil `profiles` DOIT être créé
automatiquement à l'inscription, via le déclencheur
`apres_creation_utilisateur`.

**DUC-V2-343.** L'inscription ne DOUT pas révéler
si un courriel existe déjà (codes d'erreur de Supabase neutralisés en un
message unique).

## 4. Connexion

```
connexion({ email, mot_de_passe }) :
  1. Supabase : auth.signInWithPassword
  2. En cas d'échec → message unique : « Identifiants invalides. »
  3. Lire le profil
  4. Si est_autorise === false :
       → auth.signOut()
       → message : « Votre compte n'est pas encore autorisé. »
  5. Si role === 'admin' → afficher l'accès à l'espace de gestion
  6. Synchroniser immédiatement la file d'attente locale
```

**DUC-V2-344.** Un échec d'authentification DOUT afficher un
message unique, sans révéler si le courriel ou le mot de passe est en cause.

**DUC-V2-011** (alias). Un compte non autorisé ne DOUT
jamais rester connecté.

**DUC-V2-345.** La connexion DOUT déclencher la
synchronisation de la file d'attente locale.

## 5. Réinitialisation du mot de passe

```
1. Saisie du courriel
2. Supabase : auth.resetPasswordForEmail(email, { redirectTo: <origine + '#reinitialisation'> })
3. Message : « Si un compte existe pour cette adresse, un lien a été envoyé. »
4. Au retour du lien (fragment #reinitialisation) :
     → afficher le formulaire « Nouveau mot de passe »
     → Supabase : auth.updateUser({ password })
     → message de confirmation
```

**DUC-V2-346.** La réinitialisation ne DOUT pas révéler
l'existence d'un compte.

**DUC-V2-347.** Le lien de réinitialisation DOUT rediriger
vers l'origine de l'application, avec un fragment `#reinitialisation` permettant
d'afficher le bon formulaire.

## 6. Session et rôle

Le rôle est lu depuis `profiles` et mis en cache en mémoire pour la durée de
la session navigateur.

| Rôle | Capacités |
|---|---|
| `etudiant` | Révision, sessions, signalements, synchronisation |
| `admin` | Tout ce qui précède + espace de gestion |

**DUC-V2-348.** Le rôle DOUT être relu depuis la base à chaque
changement de contexte, afin de prendre en compte une révocation sans
rechargement complet.

**DUC-V2-012** (alias). Un utilisateur non-admin DOUT voir l'espace
de gestion inaccessible, et l'interface d'administration ne DOIT pas exposer
de fonctionnalité destructive hors RLS.

## 7. Espace d'administration

### 7.1 Accès

- Le lien « Administration » n'est visible que pour `role === 'admin'`.
- L'accès direct à l'écran d'administration par URL ou par appel de fonction
  doit être refusé pour un non-admin.
- La base applique la RLS : un non-admin ne peut lire ni écrire les signalements
  ni les autres comptes.

**DUC-V2-012** (alias). Un utilisateur non-admin DOUT être refusé à
l'espace de gestion, côté client **et** côté base.

### 7.2 Indicateurs

| Indicateur | Requête |
|---|---|
| Comptes autorisés | `count(profiles where est_autorise)` |
| Candidats actifs | `count(exam_sessions where date_passage > now() - 30j, distinct user_id)` |
| Score moyen | `avg(score_total / total_questions)` sur les sessions des 24 dernières heures |
| Signalements en attente | `count(question_reports where statut = 'nouveau')` |

### 7.3 Graphique des sessions

Graphique en barres des sessions des **24 dernières heures**, par heure.

- Bibliothèque : Chart.js, **servi localement** (`assets/vendor/chart.umd.min.js`).
- Si la bibliothèque est indisponible, le graphique est remplacé par une
  **représentation textuelle** (tableau des compteurs par heure) — jamais par
  un espace vide.

**DUC-V2-349.** Le graphique des sessions DOUT couvrir les
24 dernières heures, regroupées par heure.

**DUC-V2-350.** Si la bibliothèque de graphique est
indisponible, une représentation textuelle de remplacement DOIT être affichée.

### 7.4 Table des comptes

Colonnes : nom, courriel, rôle, statut d'autorisation, sessions, dernière
activité.

Actions :
- **Rechercher** (nom ou courriel).
- **Filtrer** : tous / autorisés / en attente / actifs (session dans les
  30 derniers jours).
- **Autoriser / Désautoriser** un compte.
- **Exporter en CSV**.

**DUC-V2-351.** La table des comptes DOUT permettre la
recherche par nom ou courriel.

**DUC-V2-352.** La table des comptes DOUT permettre de filtrer
par état d'autorisation et par activité.

**DUC-V2-353.** L'export CSV DOUT produire un fichier UTF-8 **avec
BOM**, afin que les tableurs français lisent correctement les accents.

**DUC-V2-354.** Le CSV exporté DOUT échapper les caractères
qui rompent le format : virgule, point-virgule, guillemet, saut de ligne.

**DUC-V2-355.** L'export CSV DOUT être déclenché côté client, sans
exposer de clé d'API.

### 7.5 Détail d'activité d'un membre

Clic sur une ligne → panneau détaillant :
- identité du membre ;
- **50 dernières séances** (date, mode, matière, score, durée) ;
- bouton de retour.

**DUC-V2-356.** Le détail d'activité d'un membre DOUT
afficher ses 50 dernières séances.

**DUC-V2-357.** L'espace de gestion DOUT respecter la RLS : toutes les
requêtes passent par les politiques, jamais par un accès direct non filtré.

## 8. Présence d'une configuration cloud

Le client Supabase est initialisé à partir de la configuration runtime
chargée au démarrage, décrite en `00-VISION/03-decisions-architecturales.md`
§D13 :

```js
window.__DUC_CONFIG__ = {
  version: "2.0.0",
  env: "production",
  supabaseUrl: "https://<projet>.supabase.co",
  supabaseAnonKey: "sb_publishable_…"
};
```

Ce fichier `config.js` est un script classique chargé par `index.html`
**avant** le point d'entrée de l'application : la configuration est donc
disponible de façon synchrone, sans requête réseau ni étape de build.

Si `supabaseUrl` ou `supabaseAnonKey` est absent ou vide, l'application
démarre **sans** fonction cloud : pas de connexion, pas de synchronisation,
pas d'espace de gestion. Un bandeau l'indique.

**DUC-V2-358.** L'application DOUT démarrer sans
configuration cloud, avec un bandeau explicite indiquant que les fonctions en
ligne sont indisponibles.

**DUC-V2-359.** La clé publique Supabase ne DOUT jamais
être confondue avec une clé secrète ; elle est destinée à être exposée.

**DUC-V2-413.** Le mode cloud ne DOUT être activé que si la configuration
runtime fournit une URL Supabase et une clé `anon` toutes deux valides ; une
configuration absente, incomplète ou mal formée DOIT conduire au mode local
seul, sans erreur bloquante au démarrage.

**DUC-V2-414.** La configuration runtime DOIT être lisible par un humain
depuis un seul fichier, sans dépendre du build, d'un bundler ni d'un
fichier de variables d'environnement compilé.

## 9. Cycle de vie de la session d'authentification

| Événement | Action |
|---|---|
| Démarrage de l'application | Restaurer la session Supabase si existante |
| Onglet actif | Rafraîchir le profil toutes les 5 minutes |
| Onglet masqué | Suspendre le rafraîchissement |
| Onglet visible | Rafraîchir immédiatement le profil et le rôle |
| Déconnexion | Vider le cache du rôle, conserver les données locales |

**DUC-V2-360.** Le profil et le rôle DOIVENT
être rafraîchis à chaque retour au premier plan, afin de prendre en compte
une modification d'autorisation ou de rôle.

## 10. Sécurité du client

| Règle | Mise en œuvre |
|---|---|
| Ne jamais stocker de clé secrète | Seule la clé `anon` est utilisée |
| Ne jamais faire confiance au client pour l'autorisation | La RLS fait autorité |
| Échapper tout contenu inséré dans le DOM | `textContent` plutôt que `innerHTML` pour les données |
| Ne pas journaliser de données personnelles | Aucune donnée de profil dans la console |
| Déconnexion sur changement de compte | `signOut` avant `signIn` si un compte est présent |

**DUC-V2-361.** Aucun contenu provenant du catalogue ou
de la base ne DOUT être inséré via `innerHTML` sans échappement.

**DUC-V2-362.** Les jetons d'authentification ne
DOIVENT PAS être journalisés dans la console.

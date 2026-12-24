# 02 — Navigation et écrans

## 1. Les quatre écrans

L'application est un document unique avec **quatre écrans** et **plusieurs
modales**. Les identifiants sont conservés à l'identique depuis la V1 : la
migration du HTML est alors mécanique et le risque de régression est faible.

| Écran | `id` | Rôle |
|---|---|---|
| Accueil | `ecran-dashboard` | Tableau de bord, modes, parcours, aide |
| Session | `ecran-quiz` | Question en cours |
| Bilan | `ecran-bilan` | Score et correction |
| Administration | `ecran-admin` | Back-office |

Le changement d'écran se fait par la classe `.cache` (masqué) :

```js
export function afficherEcran(nom) {
  ['dashboard', 'quiz', 'bilan', 'admin'].forEach(n => {
    const el = document.getElementById(`ecran-${n}`);
    if (el) el.classList.toggle('cache', n !== nom);
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
}
```

**DUC-V2-262.** L'application DOUT comporter exactement quatre
écrans : accueil, session, bilan et administration.

**DUC-V2-263.** L'affichage d'un écran DOUT remonter la page en
haut.

**DUC-V2-264.** Un écran non autorisé (administration pour
un non-admin) ne DOUT pas être rendu.

## 2. Modales

| Modale | `id` | Contenu |
|---|---|---|
| Authentification | `modal-auth` | Connexion / Inscription / Réinitialisation |
| Signalement | `modal-signalement` | Motif + commentaire |
| Activité (admin) | `admin-activity-modal` | Détail d'activité d'un membre |
| Signalement (admin) | `admin-report-modal` | Détail d'un signalement + suivi |
| Réinitialisation (admin) | `admin-alerte-securite` | Confirmation d'une action sensible |

**DUC-V2-265.** Chaque modale DOUT pouvoir être fermée
par le bouton de fermeture, par la touche `Échap` et par un clic sur
l'arrière-plan.

**DUC-V2-266.** Une modale ouverte DOUT piéger le focus et le
renvoyer à la fermeture.

## 3. Écran d'accueil (`ecran-dashboard`)

### 3.1 Structure

```
<header class="entete">
  #top
  ├── logo + titre
  ├── #badge-reseau            état réseau / synchronisation
  ├── #btn-ouvrir-connexion    ou #btn-deconnexion
  ├── #btn-ouvrir-admin        visible si role = admin
  ├── #btn-sync-manuelle
  └── #btn-menu-actions        (menu compact sur mobile)
</header>

<main>
  ├── .banniere-bienvenue
  │     ├── h1  « Bienvenue, <prénom>. »
  │     └── #hero-sous-titre
  ├── #alerte-reprise          bandeau de reprise de session
  │     ├── #btn-reprendre-quiz
  │     └── #btn-retour-dashboard
  ├── .statistiques-rapides
  │     ├── #stat-questions-etudiees
  │     ├── #stat-quiz-termines
  │     ├── #stat-serie-active
  │     └── #stat-taux-reussite
  ├── #section-progression
  │     ├── #progression-pourcentage
  │     ├── #progression-barre-catalogue
  │     ├── #progression-questions-vues / #progression-total
  │     ├── #progression-matieres
  │     ├── #progression-evolution
  │     └── #progression-conseils
  ├── #section-formats           les 3 cartes de mode
  │     ├── #btn-mode-standard
  │     ├── #btn-mode-unidisciplinaire  + #select-matiere-unidisciplinaire
  │     ├── #btn-lancer-entrainement    + #select-matiere-libre
  │     │                              + #select-nombre-libre + #check-leitner
  │     └── #btn-concours-specialite-energie + #etat-concours-specialite-energie
  ├── #titre-specialite-parcours / #specialite-etat / #liste-domaines-energie
  ├── #section-aide / #titre-section-aide
  └── #historique-sessions
</main>

<footer>
```

### 3.2 Bandeau de reprise

Visible uniquement si une session est en cours (`quiz_en_cours` non vide).

Texte : **« Vous avez une séance en cours — Question 12 / 40 ·
Électrotechnique »**

Actions : « Reprendre » (`#btn-reprendre-quiz`) et « Abandonner ».

**DUC-V2-267.** Le bandeau de reprise DOUT être visible sur
l'écran d'accueil lorsqu'une session est en cours.

**DUC-V2-268.** Le bandeau de reprise DOUT afficher la
position, la matière et le nombre total de questions.

### 3.3 Statistiques rapides

Quatre tuiles : questions étudiées, quiz terminés, série active, taux de
réussite.

**DUC-V2-269.** Les quatre statistiques rapides DOIVENT
être calculées à partir des données locales réelles.

**DUC-V2-138** (alias). Une valeur « 0 » ne DOUT PAS être affichée
comme « — ».

### 3.4 Section progression

| Élément | Contenu |
|---|---|
| `#progression-pourcentage` | Couverture en % |
| `#progression-barre-catalogue` | Barre de progression |
| `#progression-questions-vues` / `#progression-total` | « 412 / 1 254 » |
| `#progression-matieres` | Une ligne par domaine travaillé : libellé, vues, taux |
| `#progression-evolution` | Évolution du score sur les 5 dernières sessions |
| `#progression-conseils` | Conseils contextuels |

**DUC-V2-270.** La section progression DOUT afficher la
couverture, la barre, le décompte, le détail par matière, l'évolution et les
conseils.

**DUC-V2-271.** Le détail par matière ne DOUT
afficher que les domaines effectivement travaillés.

### 3.5 Les trois cartes de mode

| Carte | Bouton | Sélecteurs associés |
|---|---|---|
| Concours blanc | `#btn-mode-standard` | aucun |
| Entraînement par matière | `#btn-mode-unidisciplinaire` | `#select-matiere-unidisciplinaire` |
| Révision libre | `#btn-lancer-entrainement` | `#select-matiere-libre`, `#select-nombre-libre`, `#check-leitner` |

**Sélecteur de matière.** Liste déroulante construite à partir des domaines
disposant d'au moins 3 questions publiées. L'option « Toutes les matières »
n'est proposée que dans la révision libre.

**Sélecteur de longueur.** 10 / 20 / 30 / 40, avec 20 par défaut.

**Case Leitner.** Présente uniquement dans la révision libre.

**DUC-V2-272.** Les sélecteurs de matière DOIVENT
être construits à partir du catalogue chargé, jamais d'une liste figée.

**DUC-V2-273.** Le sélecteur de matière DOIT exclure les
domaines disposant de moins de 3 questions publiées.

**DUC-V2-259** (alias). La longueur de révision libre par
défaut est de 20.

### 3.6 Parcours de spécialité

Bloc `#titre-specialite-parcours` / `#specialite-etat` /
`#liste-domaines-energie`, puis le bouton
`#btn-concours-specialite-energie` avec son état
`#etat-concours-specialite-energie`.

Voir `08-parcours-specialite.md`.

### 3.7 Historique des sessions

`#historique-sessions` : liste des sessions terminées, avec score et durée.
Voir `06-statistiques-et-leitner.md` §6.

## 4. Écran de session (`ecran-quiz`)

```
#ecran-quiz
├── #chrono-container > #chrono-temps          (mm:ss)
├── #badge-matiere                              (libellé de la matière)
├── #compteur-questions                         (« Question 7 / 40 »)
├── #barre-progression-remplissage              (barre de progression)
├── #texte-question                             (énoncé)
├── #liste-options                              (4 propositions cliquables)
├── #bloc-explication-directe                   (mode révision libre)
│     ├── #texte-explication-directe
│     └── #btn-action-quiz                      (« Suivant » / « Valider »)
├── #btn-signaler-menu                          (signaler la question)
├── #btn-retour-dashboard                      (quitter)
└── #texte-statut                               (message contextuel)
```

**DUC-V2-274.** L'écran de session DOUT afficher le chronomètre,
la matière, le compteur de questions, la barre de progression, l'énoncé, les
quatre propositions et l'action principale.

**DUC-V2-275.** Les propositions DOIVENT être identifiées
par les lettres A, B, C, D.

**DUC-V2-261** (alias). L'écran de session ne DOUT PAS
permettre de revenir en arrière après validation d'une réponse.

**DUC-V2-276.** Le bouton de retour à l'accueil DOUT demander
confirmation si des réponses ont déjà été données.

## 5. Écran de bilan (`ecran-bilan`)

Voir `05-correction-et-bilan.md`.

## 6. Écran d'administration (`ecran-admin`)

```
#ecran-admin
├── #admin-titre
├── #admin-feedback                             (messages)
├── .admin-kpi
│     ├── #admin-kpi-total
│     ├── #admin-kpi-actifs
│     └── #admin-kpi-completion
├── #admin-activity-chart / #admin-chart-empty  (graphique 24 h)
├── Table des comptes
│     ├── #admin-actualiser
│     ├── #admin-filtre-activite
│     ├── #admin-export-csv
│     └── #admin-inscriptions-title
├── Table des signalements
│     ├── #admin-signalements-badge
│     ├── #admin-filtre-signalement
│     ├── #admin-filtre-moderation
│     ├── #admin-moderation-table
│     └── #admin-report-*
└── #btn-retour-dashboard-admin
```

**DUC-V2-277.** L'écran d'administration DOIT être accessible
uniquement à un utilisateur de rôle `admin`.

**DUC-V2-278.** L'écran d'administration DOUT présenter les
KPI, le graphique, la table des comptes et la table des signalements.

## 7. Navigation entre écrans

| Depuis | Vers | Déclencheur |
|---|---|---|
| Accueil | Session | clic sur une carte de mode ou sur « Lancer » |
| Accueil | Session | « Reprendre » dans le bandeau de reprise |
| Session | Bilan | dernière question validée ou temps écoulé |
| Session | Accueil | « Quitter » (avec confirmation) |
| Bilan | Accueil | « Retour à l'accueil » |
| Bilan | Session | « Refaire une session » ou « Revoir les questions ratées » |
| Accueil | Administration | « Administration » (admin uniquement) |
| Administration | Accueil | « Retour » |

**DUC-V2-279.** Chaque navigation DOUT être réversible
par une action explicite, à l'exception de la fin de session.

**DUC-V2-280.** Toute navigation qui interrompt une
session en cours DOUT demander confirmation.

## 8. Responsive

| Palier | Largeur | Adaptation |
|---|---|---|
| Mobile | < 640 px | Barre latérale masquée derrière un bouton ; cartes de mode empilées ; statistiques en 2 colonnes |
| Tablette | 640–960 px | Grilles à 2 colonnes ; tableau d'administration scrollable horizontalement |
| Bureau | > 960 px | Grilles à 4 colonnes ; barre latérale visible |

**DUC-V2-281.** La mise en page DOUT être utilisable à 360 px
de large.

**DUC-V2-282.** Aucun élément interactif ne DOUT avoir une cible
tactile inférieure à 44 × 44 px sur mobile.

**DUC-V2-283.** Les tableaux d'administration DOIVENT être
scrollables horizontalement sur mobile, sans tronquer les colonnes.

## 9. Accessibilité

| Élément | Exigence |
|---|---|
| Contraste | ≥ 4,5:1 pour le texte normal |
| Focus | Visible au clavier, jamais supprimé |
| Navigation clavier | Toutes les actions accessibles sans souris |
| `aria-live` | Compteur de questions, messages de score, état de synchronisation |
| `aria-pressed` | Boutons de mode, case Leitner |
| `role="dialog"` + `aria-modal` | Modales |
| `prefers-reduced-motion` | Animations désactivées |

**DUC-V2-284.** Le compteur de questions DOIT être annoncé par
un lecteur d'écran lors du changement.

**DUC-V2-285.** Les animations DOIVENT être désactivées si
`prefers-reduced-motion: reduce` est actif.

**DUC-V2-286.** Toute action déclenchable au pointeur DOIT
l'être aussi au clavier.

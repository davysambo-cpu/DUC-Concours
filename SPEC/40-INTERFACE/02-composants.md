# 02 — Composants

## 1. Catalogue des composants

| Composant | Sélecteur | Usage |
|---|---|---|
| Bouton primaire | `.btn-primaire` | Action principale d'un écran |
| Bouton secondaire | `.btn-secondaire` | Action alternative |
| Bouton discret | `.btn-discret` | Action tertiaire, navigation secondaire |
| Bouton icône | `.btn-icone` | Ouvrir un menu, fermer une modale |
| Carte | `.carte` | Conteneur de contenu |
| Carte action | `.carte-action` | Les 3 modes, cliquable |
| Champ | `.champ` | Saisie texte |
| Champ select | `.champ select` | Sélecteur de matière, de longueur |
| Case à cocher | `.case` | Option Leitner |
| Badge | `.badge` + variante | État, matière, statut |
| Tuile statistique | `.stat-chiffre` + carte | Les 4 indicateurs rapides |
| Barre de progression | `.barre` + `.barre-remplissage` | Couverture du catalogue, progression de session |
| Pastille de chronomètre | `.chrono` | Temps restant |
| Proposition | `.option` | Une proposition de réponse |
| Accordéon | `.item-correction` | Entrée de correction détaillée |
| Modale | `.modale` + `.modale-contenu` | Dialogues |
| Tableau | `.tableau` | Comptes, signalements, historique |
| Pastille de notification | `.badge-notif` | Nombre de signalements en attente |
| Toasts | `.toast` | Messages éphémères |
| Bandeau | `.alerte` + variante | Information, avertissement, erreur |

**DUC-V2-474.** Les composants listés ci-dessus DOIVENT
exister et être utilisés de façon cohérente sur les quatre écrans.

**DUC-V2-475.** Un composant de bouton DOIT avoir un état
`:hover`, un état `:focus-visible` et un état `:disabled` visuellement
distincts.

## 2. Boutons

```html
<button class="btn-primaire" type="button">Commencer le concours blanc</button>
```

| Variante | Fond | Texte | Usage |
|---|---|---|---|
| `.btn-primaire` | `--forest` | `--paper` | Action principale unique par écran |
| `.btn-secondaire` | transparent, bordure `--line-strong` | `--forest` | Action alternative |
| `.btn-discret` | transparent | `--ink-soft` | Lien-like (retour, annuler) |
| `.btn-icone` | transparent | `--forest` | Bouton carré, menu, fermeture |

**Règles :**
- Un seul bouton primaire visible par écran.
- Le libellé est un verbe d'action : « Commencer », « Démarrer », « Envoyer ».
- Un bouton désactivé porte l'attribut `disabled` **et** une infobulle
  expliquant pourquoi.

**DUC-V2-476.** Un bouton désactivé DOUT expliquer
la raison de la désactivation dans un texte adjacent.

**DUC-V2-477.** Le libellé d'un bouton principal DOIT être
un verbe d'action.

## 3. Cartes

```html
<article class="carte">
  <h3 class="carte-title">…</h3>
  <p>…</p>
</article>
```

- Fond `--surface`, bordure `1px solid var(--line)`, rayon `--radius`,
  ombre `--shadow-card`.
- Les `.carte-action` sont des `<button>` ou des `<a>` entiers, avec un focus
  visible sur toute la surface.

**DUC-V2-478.** Une carte actionnable DOIT être un élément
natif (`<button>` ou `<a>`), afin d'être atteignable au clavier.

## 4. Champs de formulaire

```html
<label class="champ-label" for="select-matiere-libre">Matière</label>
<select class="champ" id="select-matiere-libre">…</select>
```

| Règle | Détail |
|---|---|
| Libellé | `<label for>` explicite, jamais un placeholder |
| Erreur | Message sous le champ, `role="alert"`, bordure `--danger` |
| Obligatoire | `aria-required="true"` + mention « (obligatoire) » |
| Désactivé | `disabled` + `aria-disabled="true"` |

**DUC-V2-479.** Chaque champ de formulaire DOIT avoir un libellé
associé par `for` / `id`.

**DUC-V2-480.** Les messages d'erreur de formulaire DOIVENT
être associés au champ et annoncés.

## 5. Badges

| Variante | Fond | Texte |
|---|---|---|
| `.badge-succes` | `--success-soft` | `--success` |
| `.badge-alerte` | `--warning-soft` | `--warning` |
| `.badge-danger` | `--danger-soft` | `--danger` |
| `.badge-neutre` | `--forest-soft` | `--forest` |
| `.badge-brass` | transparent, bordure brass | `--brass` |

Usage : état d'un domaine du parcours (`Prêt`, `En préparation`), statut
d'un signalement (`À traiter`, `Corrigé`, `Non retenu`), mode d'une session.

**DUC-V2-481.** Le statut d'un domaine dans le parcours
DOUT être signalé par un badge, en plus d'un texte.

## 6. Bandeaux

```html
<div class="alerte alerte-info" role="status">…</div>
```

| Variante | Usage |
|---|---|
| `.alerte-info` | Information neutre (hors-ligne, reprise) |
| `.alerte-alerte` | Avertissement (compte non autorisé, quota) |
| `.alerte-danger` | Erreur bloquante |
| `.alerte-succes` | Confirmation d'action |

**DUC-V2-482.** Les bandeaux informatifs DOIVENT utiliser
`role="status"`, et les bandeaux d'erreur `role="alert"`.

## 7. Modales

```html
<div class="modale cache" id="modal-signalement" role="dialog"
     aria-modal="true" aria-labelledby="signalement-titre">
  <div class="modale-contenu">…</div>
</div>
```

Comportement :
- ouverture : focus sur le premier élément interactif ;
- `Échap` : fermeture ;
- clic sur l'arrière-plan : fermeture ;
- focus piégé à l'intérieur ;
- à la fermeture : restitution du focus à l'élément déclencheur ;
- `overflow: hidden` sur `body` pendant l'ouverture.

**DUC-V2-266** (alias). Une modale DOUT piéger le focus et le lui
restituer à la fermeture.

**DUC-V2-483.** Une modale DOUT pouvoir être fermée par la
touche `Échap`.

## 8. Tableaux

```html
<table class="tableau">
  <thead><tr><th scope="col">…</th></tr></thead>
  <tbody><tr><td>…</td></tr></tbody>
</table>
```

- `<th scope="col">` obligatoire.
- Ligne survolée : fond `--surface-muted`.
- Sur mobile : conteneur `overflow-x: auto`.

**DUC-V2-484.** Les en-têtes de colonne DOIVENT porter `scope="col"`.

**DUC-V2-283** (alias). Les tableaux DOIVENT être défilables
horizontalement sur mobile.

## 9. Tuiles statistiques

```html
<div class="carte stat">
  <span class="stat-index">01</span>
  <strong class="stat-chiffre">412</strong>
  <span class="stat-label">Questions étudiées</span>
  <span class="stat-symbol">◈</span>
</div>
```

- Chiffre en serif, 1,72 rem, `font-variant-numeric: tabular-nums`.
- Index en italique laiton.
- Symbole décoratif en bas à droite.

**DUC-V2-485.** Les chiffres des tuiles DOIVENT utiliser
des chiffres tabulaires, pour éviter le décalage au changement de valeur.

## 10. Chronomètre

```html
<div id="chrono-container" class="chrono">
  <span id="chrono-temps">42:17</span>
</div>
```

- Pastille à fond `--forest-deep`, texte `--paper`, chiffres tabulaires.
- Passage en `--danger` sous 5 minutes.
- Masqué (`.cache`) en révision libre.

**DUC-V2-313** (alias). Le chronomètre DOUT passer en état d'alerte
visuelle sous 5 minutes restantes.

## 11. Propositions

```html
<ul id="liste-options" class="options">
  <li><button class="option" data-index="0" aria-pressed="false">
    <span class="option-lettre">A</span>
    <span class="option-texte">…</span>
  </button></li>
  …
</ul>
```

États : `vide`, `selectionnee`, `correcte` (vert), `incorrecte` (rouge),
`revelee` (affichée après correction).

**DUC-V2-486.** Les propositions DOIVENT être des `<button>` avec
`aria-pressed` reflétant l'état de sélection.

**DUC-V2-487.** Après correction immédiate, la bonne
réponse DOUT être identifiée visuellement **et** annoncée dans le texte de
l'explication.

## 12. Correction détaillée

```html
<div class="item-correction correcte">
  <div class="correction-titre">Q12. …</div>
  <div class="correction-resultat">Votre réponse : B ❌ | Bonne réponse : A, C</div>
  <div class="correction-explication">Explication : …</div>
</div>
```

Bordure gauche de 5 px : `--success` si juste, `--danger` si fausse.

**DUC-V2-488.** Chaque entrée de correction DOUT signaler
visuellement la justesse par une bordure gauche colorée.

## 13. Toasts

Messages éphémères (3 s) en bas à droite : « Session synchronisée »,
« Signalement envoyé », « Copié dans le presse-papier ».

```html
<div class="toast toast-succes" role="status">…</div>
```

**DUC-V2-489.** Les messages éphémères ne DOIVENT
pas remplacer un message d'erreur persistant.

## 14. Graphique d'administration

Chart.js, barres, 24 points (une par heure).

- Couleurs : `--forest-mid` pour les barres, `--brass` pour la barre mise en
  avant.
- Axe des abscisses : `00h`, `01h`, … `23h`.
- Si Chart.js est indisponible : remplacer par un tableau HTML
  (`#admin-chart-empty`).

**DUC-V2-350** (alias). Le graphique DOUT avoir une alternative
textuelle fonctionnelle.

## 15. Export CSV

Généré côté client, BOM UTF-8, séparateur `;` (convention francophone
Excel), échappement des `"` par doublement.

**DUC-V2-490.** Le CSV exporté DOUT être encodé en UTF-8 avec BOM
et utiliser le point-virgule comme séparateur.

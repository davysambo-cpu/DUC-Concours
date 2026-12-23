# 03 — Responsive et accessibilité

## 1. Grilles

| Grille | Colonnes | Écart |
|---|---|---|
| Statistiques rapides | 4 | 16 px |
| Cartes de mode | 3 | 20 px |
| Domaines du parcours | 4 (3 en tablette) | 16 px |
| Tableaux admin | pleine largeur | — |

**DUC-V2-491.** La grille des statistiques rapides DOIT passer à
2 colonnes sous 768 px et à 1 colonne sous 560 px.

**DUC-V2-492.** La grille des domaines du parcours DOUT se
réorganiser sans perte d'information, quel que soit le nombre de domaines.

## 2. Comportement par palier

### ≥ 1 024 px — Bureau

- Barre latérale (si présente) visible en permanence.
- Grilles 3 et 4 colonnes.
- Conteneur limité à `--page-width` (1 240 px), centré.
- Tableaux d'administration en pleine largeur.

### 768 – 1 023 px — Tablette

- Grilles 2 colonnes.
- Barre latérale masquée, remplacée par un bouton menu.
- Tableaux défilables horizontalement.
- Cartes de mode sur 2 colonnes, la troisième occupant toute la largeur.

### 560 – 767 px — Mobile large

- Grilles 1 colonne (statistiques sur 2).
- Navigation par bouton `#btn-menu-actions`.
- Chronomètre compact.
- Modales à 90 % de largeur, défilement interne.

### < 560 px — Mobile

- Tout sur 1 colonne.
- Marges latérales réduites à 16 px.
- Boutons pleine largeur dans les flow actions.
- Tuiles de statistiques sur 2 colonnes.
- Sélecteurs à largeur 100 %.

### < 400 px — Petit mobile

- Typographie réduite d'un cran sur les valeurs `clamp()`.
- Chiffres clés à 1,4 rem.

**DUC-V2-281** (alias). L'interface ne DOUT produire aucun débordement
horizontal entre 320 px et 1 924 px de largeur.

**DUC-V2-282** (alias). Tout élément interactif DOIT avoir une cible
tactile d'au moins 44 × 44 px sur les paliers mobiles.

**DUC-V2-493.** La navigation principale DOUT rester accessible
sur mobile par un bouton dédié.

## 3. Accessibilité

### 3.1 Contraste

Voir `01-design-system.md` §8.

**DUC-V2-472** (alias). Le texte informatif DOIT respecter un contraste
d'au moins 4,5:1 sur son fond.

### 3.2 Focus

```css
:focus-visible {
  outline: 2px solid var(--forest);
  outline-offset: 2px;
  border-radius: 4px;
}
```

- L'outline n'est **jamais** supprimé (`outline: none` sans remplacement est
  interdit).
- `:focus-visible` est préféré à `:focus` pour éviter l'anneau au clic
  souris.

**DUC-V2-494.** Le style de focus visible ne DOUT jamais être
supprimé.

### 3.3 Structure

- Un seul `<h1>` par écran.
- Hiérarchie de titres continue (h1 → h2 → h3), sans saut de niveau.
- Les sections ont une `<section aria-labelledby="…">`.
- Les listes de propositions sont des `<ul>`.

**DUC-V2-495.** Chaque écran ne DOUT avoir qu'un seul `<h1>`.

**DUC-V2-496.** La hiérarchie des titres ne DOUT pas sauter de
niveau.

### 3.4 Zones live

| Zone | Attribut | Contenu |
|---|---|---|
| Compteur de questions | `aria-live="polite"` | « Question 7 sur 40 » |
| Score du bilan | `aria-live="polite"` | « 12 bonnes réponses sur 40 » |
| État de synchronisation | `aria-live="polite"` | « Synchronisé » |
| Message de validation | `aria-live="assertive"` | « Réponse enregistrée » |
| Erreur de formulaire | `role="alert"` | message |

**DUC-V2-284** (alias). Le compteur de questions DOIT être annoncé par
un lecteur d'écran à chaque changement.

**DUC-V2-480** (alias). Les messages d'erreur DOIVENT être annoncés de
façon interruptive.

### 3.5 Contrôle des propositions

Les propositions sont des boutons à bascule :
`aria-pressed="false"` → `aria-pressed="true"`.

**DUC-V2-486** (alias). L'état de sélection d'une proposition DOIT être
exposé par `aria-pressed`.

### 3.6 Mouvement

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
```

**DUC-V2-285** (alias). Sous `prefers-reduced-motion: reduce`, toutes
les animations et transitions DOIVENT être désactivées.

### 3.7 Images et décorations

- `icon.svg` est le seul visuel applicatif.
- Tout élément purement décoratif porte `aria-hidden="true"`.
- Le logo porte un texte alternatif.

**DUC-V2-497.** Tout élément décoratif DOUT porter
`aria-hidden="true"`.

## 4. Tests d'accessibilité à automatiser

| Test | Méthode |
|---|---|
| Hiérarchie des titres | Analyse statique du DOM rendu (jsdom) |
| `for`/`id` de chaque champ | Analyse statique |
| `aria-pressed` des propositions | Test DOM après sélection |
| Un seul `h1` par écran | Test DOM par écran |
| Contraste | Calcul WCAG sur les paires de tokens du §8 |
| `alt` des images | Analyse statique |

**DUC-V2-498.** Les tests d'accessibilité DOIVENT
être exécutables sans navigateur.

## 5. Navigation clavier

Ordre de tabulation attendu sur l'écran d'accueil :

1. Lien d'évitement « Aller au contenu principal »
2. Bouton de menu (mobile)
3. Badge réseau (non focusable)
4. Bouton connexion
5. Bouton administration (si admin)
6. Bouton de synchronisation
7. Lien « Reprendre » (si session en cours)
8. Cartes de mode, dans l'ordre
9. Sélecteurs de matière et de longueur
10. Case Leitner
11. Domaines du parcours
12. Bouton du concours de spécialité
13. Historique des sessions
14. Liens de pied de page

**DUC-V2-499.** Un lien d'évitement vers le contenu principal
DOUT être la première cible focusable de la page.

**DUC-V2-500.** L'ordre de tabulation ne DOUT pas être
perturbé par des éléments à `tabindex` positif.

## 6. Mode hors-ligne et accessibilité réseau

Le badge réseau `#badge-reseau` doit être lisible par un lecteur d'écran :

```html
<span id="badge-reseau" role="status" aria-live="polite">
  <span aria-hidden="true">◈</span> En ligne
</span>
```

**DUC-V2-501.** L'état du réseau DOIT être exposé par une
région live, et l'icône seule ne doit pas porter l'information.

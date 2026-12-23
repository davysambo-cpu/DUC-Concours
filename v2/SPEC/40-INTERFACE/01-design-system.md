# 01 — Design system

## 1. Identité

La direction artistique de la V1 est **conservée à l'identique**. Elle est
cohérente, lisible et distinctive. La V2 ne la redessine pas : elle la
découpe proprement en fichiers et en tokens.

**Référence :** « forestier et archival » — fond papier, en-tête vert forêt
profond, accents argile et laiton, typographie à empattement pour les titres
et sans empattement pour l'interface.

## 2. Tokens

Extraits de `style.css` (V1) et reproduits à l'identique dans
`assets/styles/tokens.css`.

### 2.1 Couleurs

```css
:root {
  /* Forêt — structure, en-tête, actions primaires */
  --forest:       #183b32;
  --forest-deep:  #102b25;
  --forest-mid:   #315b4e;
  --forest-soft:  #e9eee8;

  /* Argile — accents, alertes douces */
  --clay:         #a85840;
  --clay-soft:    #f4e9e2;

  /* Laiton — détails, index, ornements */
  --brass:        #c4a36a;

  /* Papier — fonds */
  --paper:        #f4f2ea;
  --paper-deep:   #ebe8dc;
  --surface:      #fffefa;
  --surface-muted:#f8f7f1;

  /* Encre — texte */
  --ink:          #202a25;
  --ink-soft:     #58645c;
  --ink-muted:    #818981;

  /* Traits */
  --line:         #dedfd6;
  --line-strong:  #c8cec3;

  /* États */
  --success:      #2c714e;
  --success-soft: #e9f3eb;
  --warning:      #896322;
  --warning-soft: #f8f0df;
  --danger:       #a34840;
  --danger-soft:  #f8eae7;

  /* Ombres */
  --shadow-soft:  0 12px 32px rgba(29, 44, 36, .06);
  --shadow-card:  0 3px 12px rgba(29, 44, 36, .045);

  /* Formes */
  --radius:   16px;
  --page-width: 1240px;
}
```

**DUC-V2-461.** Les tokens de couleur de la V1 DOIVENT être
reproduits à l'identique.

**DUC-V2-462.** Aucun composant ne DOUT utiliser une
couleur littérale hors tokens, à l'exception des valeurs de la V1 qui n'ont
pas de token (documentées en §6).

### 2.2 Typographie

| Usage | Police | Charge |
|---|---|---|
| Titres, chiffres clés, mentions | `Georgia, "Times New Roman", serif` | police système |
| Interface, corps de texte | `Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` | Google Fonts, avec repli système |

Le fichier V1 ne déclare **pas** de `@import` Google Fonts : le nom `Inter`
est référencé mais la police n'est chargée que si l'environnement la fournit.
**La V2 charge réellement Inter** via `<link>` avec `preconnect`, et conserve
la pile système en repli.

**DUC-V2-463.** La V2 DOIT charger la police Inter avec
un repli système fonctionnel, et ne DOIT pas devenir inutilisable si la
police est absente.

**DUC-V2-464.** Les titres DOIVENT utiliser la pile serif
(Georgia).

### 2.3 Échelle typographique

| Rôle | Taille | Interligne |
|---|---|---|
| Titre héros | `clamp(2.15rem, 4vw, 3.35rem)` | 1.08 |
| Titre de section | `clamp(1.45rem, 2.4vw, 1.95rem)` | 1.15 |
| Titre de carte | `1.55rem` | 1.15 |
| Titre de bloc | `1.25rem` | 1.25 |
| Chiffre clé | `1.72rem` | 1.1 |
| Corps | `1rem` | 1.6 |
| Texte secondaire | `0.9rem` | 1.5 |
| Légende | `0.88rem` | 1.5 |
| Index / ornement | `0.72rem` italique | 1 |

`text-wrap: balance` est utilisé sur les titres.

### 2.4 Espacements

Base de 4 px : `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80`.

### 2.5 Rayons

| Élément | Rayon |
|---|---|
| Carte | `16px` (`--radius`) |
| Bouton | `5px 15px 5px 15px` (angle asymétrique, signature de la V1) |
| Champ de formulaire | `8px` |
| Badge | `999px` |
| Pastille d'index | `50%` |

**DUC-V2-465.** Le rayon asymétrique `5px 15px 5px 15px` des
boutons DOIT être conservé : c'est un élément signature de l'interface V1.

### 2.6 Ombres

| Usage | Valeur |
|---|---|
| Carte | `--shadow-card` |
| Élément flottant, modale | `--shadow-soft` |

## 3. Structure de `assets/styles/`

| Fichier | Contenu |
|---|---|
| `tokens.css` | Les blocs `:root` ci-dessus |
| `base.css` | Reset, `body`, liens, focus, `.cache`, `.sr-only`, scrollbar |
| `layout.css` | En-tête, conteneur, écrans, barre latérale, pied de page |
| `composants.css` | Boutons, cartes, champs, badges, tableaux, modales, toasts |
| `ecran-accueil.css` | Héros, statistiques, progression, modes, parcours, aide, historique |
| `ecran-session.css` | Chronomètre, question, propositions, explication |
| `ecran-bilan.css` | Score, mention, correction détaillée |
| `ecran-admin.css` | KPI, graphique, tables, modales d'administration |
| `responsive.css` | Points de rupture et `prefers-reduced-motion` |

**DUC-V2-466.** La feuille de style V1 (1 378 lignes) DOUT être
découpée en ces 9 fichiers, sans perte de règle.

**DUC-V2-467.** L'ordre d'import CSS DOUT être : tokens →
base → layout → composants → écrans → responsive.

## 4. Classes utilitaires

| Classe | Rôle |
|---|---|
| `.cache` | Masque un élément (`display: none`) |
| `.sr-only` | Visible au lecteur d'écran, invisible à l'œil |
| `.actif` | État actif d'un onglet ou d'un bouton |
| `.desactive` | État désactivé |
| `.modale-ouverte` | Verrouille le défilement du corps |
| `.badge-*` | Variantes de badges (`succes`, `alerte`, `danger`, `neutre`) |

**DUC-V2-468.** Le masquage des écrans DOUT passer par la classe
`.cache`, et non par `display: none` inline, afin que les transitions restent
possibles.

## 5. Points de rupture

La V1 déclare 13 blocs `@media` avec des seuils incohérents : 480, 560,
600, 720, 768, 820, 960, 1 050 px. La V2 **harmonise** autour de 4 seuils :

| Seuil | Nom | Adaptation |
|---|---|---|
| 1 024 px | `lg` | Bureau large : grille 4 colonnes, barre latérale visible |
| 768 px | `md` | Tablette : grille 2 colonnes, barre latérale masquée |
| 560 px | `sm` | Mobile : tout en 1 colonne, navigation par bouton |
| 400 px | `xs` | Petits mobiles : réduction des marges, typographie réduite |

**DUC-V2-469.** La V2 ne DOUT utiliser que les seuils 400,
560, 768 et 1 024 px.

**DUC-V2-470.** Aucun style ne DOUT être redéfini par une
media query située après une couche de refonte qui le surchargeait en V1 : le
découpage V2 place `responsive.css` en dernier.

## 6. Exceptions documentées

Trois valeurs littérales de la V1 n'ont pas de token et sont conservées telles
quelles :

| Valeur | Usage |
|---|---|
| `#fffdf5` | Texte du titre héros sur fond forêt |
| `#f7efd9` | Marque de l'emblème |
| `rgba(255, 251, 236, .78)` | Sous-titre du héros |

**DUC-V2-471.** Ces trois exceptions DOIVENT être
documentées si elles sont conservées, ou converties en tokens.

## 7. Animations

| Animation | Durée | Courbe |
|---|---|---|
| Apparition d'un écran | 220 ms | `cubic-bezier(.2,.7,.3,1)` |
| Survol d'un bouton | 120 ms | `ease-out` |
| Ouverture de modale | 180 ms | `ease-out` |
| Barre de progression | 400 ms | `ease-out` |

**DUC-V2-285** (alias). Les animations DOIVENT être désactivées sous
`prefers-reduced-motion: reduce`.

## 8. Contrôle du contraste

| Paire | Contraste | Verdict |
|---|---|---|
| `--ink` (#202a25) sur `--paper` (#f4f2ea) | ≈ 13:1 | ✓ |
| `--ink-soft` (#58645c) sur `--surface` (#fffefa) | ≈ 6,4:1 | ✓ |
| `--ink-muted` (#818981) sur `--surface` | ≈ 3,4:1 | ⚠ usage non textuel seulement |
| `--paper` sur `--forest-deep` (#102b25) | ≈ 13:1 | ✓ |
| `--brass` (#c4a36a) sur `--forest-deep` | ≈ 6,1:1 | ✓ |
| `--danger` (#a34840) sur `--surface` | ≈ 5,6:1 | ✓ |
| `--success` (#2c714e) sur `--surface` | ≈ 5,3:1 | ✓ |

**DUC-V2-472.** Le texte informatif DOUT respecter un contraste
d'au moins 4,5:1. `--ink-muted` est réservé aux éléments non textuels
(icônes, ornements) ou aux textes ≥ 18 px semi-grands.

## 9. Direction artistique appliquée aux 4 écrans

| Écran | Traitement dominant |
|---|---|
| Accueil | Fond papier, en-tête vert profond, héros en aplat vert avec emblème laiton, cartes blanches à ombre douce |
| Session | Fond papier, question sur carte blanche, propositions en lignes alternées, chronomètre en pastille |
| Bilan | Score en grand chiffre serif, mention colorée, correction en accordion à bordure gauche verte ou rouge |
| Administration | Plus dense, fond `paper-deep`, tableaux à lignes fines, KPI en tuiles |

**DUC-V2-473.** L'interface d'administration DOUT être
visuellement distincte de l'espace candidat, tout en partageant le même design
system.

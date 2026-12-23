/**
 * composants.js — Fabrique de composants DOM réutilisables.
 *
 * Tous les composants reçoivent le `document` en paramètre : aucun module
 * ne lit `window`. Le rendu est donc testable sous jsdom.
 *
 * Les noms de classes suivent le catalogue de composants normatif
 * (`SPEC/40-INTERFACE/02-composants.md`).
 */

import { creerElement, creerBouton } from '../utilitaires/dom.js';

/** Carte générique. */
export function carte(document, titre, contenu, options = {}) {
  return creerElement(
    document,
    'article',
    { class: `carte ${options.class ?? ''}`.trim(), id: options.id ?? null },
    [
      titre
        ? creerElement(document, 'h3', { class: 'carte-title' }, titre)
        : null,
      creerElement(document, 'div', { class: 'carte-contenu' }, contenu),
    ],
  );
}

/** Tuile statistique. */
export function statistique(document, libelle, valeur, options = {}) {
  return creerElement(
    document,
    'article',
    { class: 'carte stat', id: options.id ?? null },
    [
      creerElement(document, 'span', { class: 'stat-index' }, options.index ?? ''),
      creerElement(document, 'strong', { class: 'stat-chiffre' }, String(valeur)),
      creerElement(document, 'span', { class: 'stat-label' }, libelle),
    ],
  );
}

/** Badge. */
export function badge(document, texte, variante = 'neutre') {
  return creerElement(
    document,
    'span',
    { class: `badge badge-${variante}` },
    texte,
  );
}

/** Barre de progression. */
export function barreProgression(document, ratio, options = {}) {
  const valeur = Math.max(0, Math.min(1, Number(ratio) || 0));
  return creerElement(
    document,
    'div',
    {
      class: 'barre',
      role: 'progressbar',
      'aria-valuenow': String(Math.round(valeur * 100)),
      'aria-valuemin': '0',
      'aria-valuemax': '100',
      'aria-label': options.libelle ?? 'Progression',
    },
    [
      creerElement(document, 'span', {
        class: 'barre-remplissage',
        style: `width:${Math.round(valeur * 100)}%`,
      }),
    ],
  );
}

/** Tableau accessible : les en-têtes portent `scope="col"`. */
export function tableau(document, entetes, lignes, options = {}) {
  return creerElement(document, 'div', { class: 'tableau-conteneur' }, [
    creerElement(document, 'table', { class: 'tableau', id: options.id ?? null }, [
      creerElement(
        document,
        'thead',
        {},
        creerElement(
          document,
          'tr',
          {},
          entetes.map((entete) =>
            creerElement(document, 'th', { scope: 'col' }, entete),
          ),
        ),
      ),
      creerElement(
        document,
        'tbody',
        { id: options.corpsId ?? null },
        lignes.map((ligne) =>
          creerElement(
            document,
            'tr',
            {},
            ligne.map((cellule) => creerElement(document, 'td', {}, cellule)),
          ),
        ),
      ),
    ]),
  ]);
}

/** Champ de formulaire avec libellé associé par `for`/`id`. */
export function champ(document, options = {}) {
  const identifiant = options.id ?? options.nom ?? 'champ';
  return creerElement(document, 'div', { class: 'form-groupe' }, [
    creerElement(
      document,
      'label',
      { class: 'champ-label', for: identifiant },
      options.libelle,
    ),
    creerElement(document, 'input', {
      class: 'champ',
      id: identifiant,
      name: options.nom ?? identifiant,
      type: options.type ?? 'text',
      value: options.valeur ?? '',
      required: options.requis ?? false,
      autocomplete: options.autocomplete ?? null,
    }),
  ]);
}

/** Liste déroulante avec libellé associé. */
export function listeChoix(document, options = {}) {
  const identifiant = options.id ?? options.nom ?? 'choix';
  return creerElement(document, 'div', { class: 'form-groupe' }, [
    creerElement(
      document,
      'label',
      { class: 'champ-label', for: identifiant },
      options.libelle,
    ),
    creerElement(
      document,
      'select',
      {
        class: 'champ',
        id: identifiant,
        name: options.nom ?? identifiant,
      },
      (options.valeurs ?? []).map((valeur) =>
        creerElement(document, 'option', { value: valeur.valeur }, valeur.libelle),
      ),
    ),
  ]);
}

/** Bandeau. */
export function bandeau(document, texte, variante = 'info', role = 'status') {
  return creerElement(
    document,
    'div',
    { class: `alerte alerte-${variante}`, role },
    texte,
  );
}

/** Toast éphémère. */
export function toast(document, texte, variante = 'succes') {
  return creerElement(
    document,
    'div',
    { class: `toast toast-${variante}`, role: 'status' },
    texte,
  );
}

export { creerBouton };

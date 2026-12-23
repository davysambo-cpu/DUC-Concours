/**
 * navigation.js — Barre latérale, état actif, défilement.
 */

import { marquerActif } from '../utilitaires/dom.js';

/** Initialise la navigation : chaque entrée porte `data-navigation`. */
export function initialiserNavigation(document, onNaviguer = () => {}) {
  const liens = [...document.querySelectorAll('[data-navigation]')];
  for (const lien of liens) {
    lien.addEventListener('click', (evenement) => {
      const cible = lien.dataset.cible ?? lien.getAttribute('href');
      if (!cible || cible.startsWith('#')) return;
      evenement.preventDefault();
      marquerNavigation(document, lien.dataset.navigation);
      onNaviguer(cible);
    });
  }
  return liens.length;
}

/** Met en évidence l'entrée active de la barre latérale. */
export function marquerNavigation(document, cible) {
  for (const lien of document.querySelectorAll('[data-navigation]')) {
    marquerActif(lien, lien.dataset.navigation === cible);
  }
}

/** Fait défiler la barre latérale jusqu'à l'entrée active. */
export function defilerVersActif(document) {
  const actif = document.querySelector('[data-navigation][aria-current="page"]');
  if (!actif || typeof actif.scrollIntoView !== 'function') return false;
  actif.scrollIntoView({ block: 'nearest' });
  return true;
}

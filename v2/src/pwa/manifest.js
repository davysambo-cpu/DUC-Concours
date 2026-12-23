/**
 * manifest.js — Lecture et application du manifeste PWA.
 */

/** Manifeste livré avec l'application. */
export const MANIFESTE = Object.freeze({
  nom: 'DUC Concours',
  nom_court: 'DUC',
  description: 'Révision par concours blancs et entraînement disciplinaire.',
  couleur_de_fond: '#ffffff',
  couleur_theme: '#1b5e20',
  affichage: 'standalone',
  point_de_ference: './index.html',
  icones: [
    { src: './icon.svg', tailles: 'any', type: 'image/svg+xml', purpose: 'maskable' },
  ],
});

/** Applique le manifeste à un document. */
export function appliquerManifeste(document, manifeste = MANIFESTE) {
  const element = document.createElement('link');
  element.rel = 'manifest';
  element.href = manifeste.manifeste ?? './manifest.json';
  document.head.appendChild(element);

  const theme = document.createElement('meta');
  theme.name = 'theme-color';
  theme.content = manifeste.couleur_theme;
  document.head.appendChild(theme);
  return manifeste;
}

/** Vérifie que le manifeste est exploitable. */
export function validerManifeste(manifeste) {
  const erreurs = [];
  if (!manifeste?.nom) erreurs.push('nom manquant');
  if (!manifeste?.couleur_theme) erreurs.push('couleur de thème manquante');
  if (!manifeste?.icones?.length) erreurs.push('aucune icône déclarée');
  return erreurs;
}

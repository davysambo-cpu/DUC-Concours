/**
 * dom-fixture.js — Document jsdom minimal, sans navigateur.
 *
 * Le HTML de la fixture reprend la structure de `index.html` : les mêmes
 * identifiants, donc les mêmes sélecteurs que la production.
 */

import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ici = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ici, '..', '..');

/** Construit un document jsdom à partir d'un fragment HTML. */
export function creerDocument(html = '') {
  const dom = new JSDOM(`<!doctype html><html lang="fr"><body>${html}</body></html>`, {
    url: 'https://duc-concours.test/',
  });
  return dom.window.document;
}

/** Lit le `index.html` réel du dépôt. */
export function lireIndexHtml() {
  return readFileSync(join(RACINE, 'index.html'), 'utf8');
}

/** Extrait le `<body>` du `index.html` réel. */
export function corpsDuIndexHtml() {
  const html = lireIndexHtml();
  const debut = html.indexOf('<body');
  const fin = html.indexOf('</body>');
  return html.slice(html.indexOf('>', debut) + 1, fin);
}

/**
 * Document jsdom construit à partir du **vrai** `index.html` : c'est ce qui
 * permet de vérifier que l'interface et les tests partagent la même
 * structure.
 */
export function documentDeProduction(options = {}) {
  const dom = new JSDOM(lireIndexHtml(), {
    url: 'https://duc-concours.test/',
    pretendToBeVisual: true,
    ...options,
  });
  return dom.window.document;
}

/** Fenêtre jsdom associée à un document. */
export function fenetreDe(document) {
  return document.defaultView;
}

/** Déclenche un clic sur un élément. */
export function cliquer(element) {
  if (!element) throw new Error('Élément absent : impossible de cliquer.');
  element.dispatchEvent(new element.ownerDocument.defaultView.Event('click', { bubbles: true }));
  return element;
}

/** Renseigne un champ etNotifie. */
export function saisir(element, valeur) {
  if (!element) throw new Error('Élément absent : impossible de saisir.');
  element.value = valeur;
  element.dispatchEvent(new element.ownerDocument.defaultView.Event('input', { bubbles: true }));
  return element;
}

/** Ferme proprement un document jsdom. */
export function fermer(document) {
  document.defaultView?.close?.();
}

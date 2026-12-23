/**
 * dom.js — Aides à la création d'éléments du DOM.
 *
 * Aucune fonction ne lit `window` : le document est toujours reçu en
 * paramètre. C'est ce qui rend le rendu testable sous jsdom, sans
 * navigateur.
 *
 * Le contenu est toujours écrit par `textContent` : `innerHTML` n'est
 * utilisé nulle part dans l'application, ce qui exclut toute injection de
 * HTML depuis le contenu du catalogue ou les saisies de l'utilisateur.
 */

/** Crée un élément avec ses attributs et ses enfants. */
export function creerElement(document, balise, attributs = {}, enfants = []) {
  const element = document.createElement(balise);
  for (const [nom, valeur] of Object.entries(attributs)) {
    if (valeur === null || valeur === undefined || valeur === false) continue;
    if (nom === 'class') element.className = valeur;
    else if (nom === 'text') element.textContent = valeur;
    else if (nom.startsWith('on') && typeof valeur === 'function') {
      element.addEventListener(nom.slice(2).toLowerCase(), valeur);
    } else if (valeur === true) element.setAttribute(nom, '');
    else element.setAttribute(nom, String(valeur));
  }
  for (const enfant of [].concat(enfants)) {
    if (enfant === null || enfant === undefined) continue;
    element.appendChild(
      typeof enfant === 'string' ? document.createTextNode(enfant) : enfant,
    );
  }
  return element;
}

/** Vide un élément de tous ses enfants. */
export function vider(element) {
  while (element && element.firstChild) element.removeChild(element.firstChild);
  return element;
}

/** Remplace le contenu d'un élément par une liste d'enfants. */
export function remplir(element, enfants) {
  vider(element);
  for (const enfant of [].concat(enfants)) {
    if (enfant === null || enfant === undefined) continue;
    element.appendChild(
      typeof enfant === 'string' ? element.ownerDocument.createTextNode(enfant) : enfant,
    );
  }
  return element;
}

/** Crée un élément de type « bouton » accessible. */
export function creerBouton(document, libelle, options = {}) {
  return creerElement(
    document,
    'button',
    {
      type: options.type ?? 'button',
      class: options.class ?? 'bouton',
      'data-action': options.action ?? null,
      'aria-label': options.ariaLabel ?? null,
      disabled: options.disabled ?? false,
      onclick: options.onClick ?? null,
    },
    libelle,
  );
}

/** Ajoute une classe à un élément, de façon idempotente. */
export function ajouterClasse(element, nom) {
  if (element && !element.classList.contains(nom)) element.classList.add(nom);
  return element;
}

/** Retire une classe d'un élément. */
export function retirerClasse(element, nom) {
  if (element && element.classList.contains(nom)) element.classList.remove(nom);
  return element;
}

/** Bascule l'état actif d'un élément de navigation. */
export function marquerActif(element, actif) {
  if (!element) return element;
  if (actif) {
    element.setAttribute('aria-current', 'page');
    ajouterClasse(element, 'est-actif');
  } else {
    element.removeAttribute('aria-current');
    retirerClasse(element, 'est-actif');
  }
  return element;
}

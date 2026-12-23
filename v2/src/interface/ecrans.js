/**
 * ecrans.js — Affichage et masquage des quatre écrans.
 *
 * Les identifiants sont conservés à l'identique depuis la V1 :
 * `ecran-dashboard`, `ecran-quiz`, `ecran-bilan`, `ecran-admin`.
 *
 * Le masquage passe par la classe `.cache`, et non par `display: none`
 * inline : les transitions restent possibles.
 */

export const ECRANS = Object.freeze(['dashboard', 'quiz', 'bilan', 'admin']);

/** Affiche un écran, masque les autres et remonte la page. */
export function afficherEcran(document, nom, fenetre = null) {
  if (!ECRANS.includes(nom)) throw new Error(`Écran inconnu : ${nom}`);
  for (const ecran of ECRANS) {
    const element = document.getElementById(`ecran-${ecran}`);
    if (!element) continue;
    element.classList.toggle('cache', ecran !== nom);
    element.setAttribute('aria-hidden', ecran === nom ? 'false' : 'true');
  }
  const vue = fenetre ?? document.defaultView ?? null;
  if (vue && typeof vue.scrollTo === 'function') {
    vue.scrollTo({ top: 0, behavior: 'instant' });
  }
  return nom;
}

/** Écran actuellement affiché. */
export function ecranActif(document) {
  for (const ecran of ECRANS) {
    const element = document.getElementById(`ecran-${ecran}`);
    if (element && !element.classList.contains('cache')) return ecran;
  }
  return null;
}

/** Masque tous les écrans. */
export function masquerTout(document) {
  for (const ecran of ECRANS) {
    const element = document.getElementById(`ecran-${ecran}`);
    if (element) element.classList.add('cache');
  }
}

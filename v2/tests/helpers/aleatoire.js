/**
 * aleatoire.js — Générateur pseudo-aléatoire déterministe pour les tests.
 *
 * Aucun test ne dépend de `Math.random()` : le générateur est injecté.
 */

/** Générateur déterministe (mulberry32). */
export function generateur(graine = 1) {
  let etat = graine >>> 0;
  return function aleatoire() {
    etat = (etat + 0x6d2b79f5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Générateur qui renvoie toujours la même valeur. */
export function generateurFixe(valeur = 0.5) {
  return () => valeur;
}

/** Générateur qui avance de pas constant. */
export function generateurSequence(valeurs = []) {
  let index = 0;
  return () => {
    const valeur = valeurs[index % valeurs.length];
    index += 1;
    return valeur;
  };
}

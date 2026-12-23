/**
 * aleatoire.js — Générateur pseudo-aléatoire injectable et mélange.
 *
 * Aucun module métier n'appelle `Math.random()` directement : le
 * générateur est injecté. C'est ce qui rend les épreuves reproductibles et
 * les tests déterministes.
 */

/**
 * Crée un générateur déterministe à partir d'une graine.
 * Algorithme mulberry32 : rapide, sans dépendance,assez de qualité pour
 * un tirage d'épreuve.
 */
export function creerAleatoire(graine = 1) {
  let etat = graine >>> 0;
  return function aleatoire() {
    etat = (etat + 0x6d2b79f5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Générateur par défaut : `Math.random`, encapsulé pour être injecté. */
export const aleatoireParDefaut = () => Math.random();

/** Mélange de Fisher-Yates : renvoie une **nouvelle** liste mélangée. */
export function melanger(liste, aleatoire = aleatoireParDefaut) {
  const resultat = [...liste];
  for (let i = resultat.length - 1; i > 0; i -= 1) {
    const j = Math.floor(aleatoire() * (i + 1));
    [resultat[i], resultat[j]] = [resultat[j], resultat[i]];
  }
  return resultat;
}

/** Choisit un élément au hasard. Renvoie `null` si la liste est vide. */
export function choisir(liste, aleatoire = aleatoireParDefaut) {
  if (!liste || liste.length === 0) return null;
  return liste[Math.floor(aleatoire() * liste.length)];
}

/**
 * Mélange les propositions d'une question et renvoie la correspondance
 * entre les anciens et les nouveaux index.
 *
 * @returns {{ options: string[], permutation: number[] }}
 *   `permutation[nouveauIndex] = ancienIndex`
 */
export function melangerOptions(options, aleatoire = aleatoireParDefaut) {
  const permutation = melanger(options.map((_, index) => index), aleatoire);
  return {
    options: permutation.map((ancien) => options[ancien]),
    permutation,
  };
}

/** Convertit des index corrects vers les index corrects après mélange. */
export function remapperIndexCorrects(corrects, permutation) {
  const ancienVersNouveau = new Map();
  permutation.forEach((ancien, nouveau) => ancienVersNouveau.set(ancien, nouveau));
  return corrects
    .map((ancien) => ancienVersNouveau.get(ancien))
    .filter((valeur) => valeur !== undefined)
    .sort((a, b) => a - b);
}

/** Tirage d'un entier dans [0, borne). */
export function entierAleatoire(borne, aleatoire = aleatoireParDefaut) {
  if (borne <= 0) return 0;
  return Math.floor(aleatoire() * borne);
}

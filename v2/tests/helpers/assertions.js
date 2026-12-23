/**
 * assertions.js — Assertions enrichies et rapport lisible.
 *
 * Les messages d'échec sont explicites et en français, comme l'exige la
 * stratégie de test.
 */

import assert from 'node:assert/strict';

/** Compare deux nombres à une tolérance près. */
export function assertProche(obtenu, attendu, tolerance = 1e-9, message = '') {
  assert.ok(
    Math.abs(obtenu - attendu) <= tolerance,
    message || `Valeur attendue ${attendu}, obtenue ${obtenu} (tolérance ${tolerance}).`,
  );
}

/** Vérifie qu'un tableau contient exactement les mêmes éléments, sans ordre. */
export function assertMemeEnsemble(obtenu, attendu, message = '') {
  const a = [...(obtenu ?? [])].map(String).sort();
  const b = [...(attendu ?? [])].map(String).sort();
  assert.deepEqual(a, b, message || `Ensembles différents : ${a} ≠ ${b}.`);
}

/** Vérifie qu'une fonction lève une erreur portant un code donné. */
export function assertLeveCode(fonction, code, message = '') {
  let erreur = null;
  try {
    fonction();
  } catch (e) {
    erreur = e;
  }
  assert.ok(erreur, message || `Aucune erreur levée alors que le code « ${code} » était attendu.`);
  assert.equal(
    erreur.code,
    code,
    message || `Code d’erreur attendu « ${code} », obtenu « ${erreur.code} ».`,
  );
  return erreur;
}

/** Vérifie qu'une promesse est rejetée avec un code donné. */
export async function assertRejeteCode(promesse, code, message = '') {
  let erreur = null;
  try {
    await promesse;
  } catch (e) {
    erreur = e;
  }
  assert.ok(erreur, message || `Aucune erreur levée alors que le code « ${code} » était attendu.`);
  assert.equal(erreur.code, code, message || `Code d’erreur attendu « ${code} », obtenu « ${erreur.code} ».`);
  return erreur;
}

/** Vérifie qu'un nombre est un entier positif. */
export function assertEntierPositif(valeur, message = '') {
  assert.ok(
    Number.isInteger(valeur) && valeur > 0,
    message || `Valeur attendue : entier positif, obtenu ${valeur}.`,
  );
}

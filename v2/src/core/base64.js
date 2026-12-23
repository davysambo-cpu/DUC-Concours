/**
 * base64.js — Encodage Base64 standard, sûr pour l'UTF-8.
 *
 * Le format livré encode deux champs : `reponses_correctes` (tableau
 * d'index) et `explication` (texte). C'est une **obfuscation légère**, sans
 * aucune valeur de sécurité : n'importe qui peut décoder en une ligne.
 *
 * Le décodage est **tolérant** : une valeur illisible ne fait pas échouer
 * le chargement du catalogue ; la question est simplement marquée
 * `suspendu`.
 */

const BASE64 = /^[A-Za-z0-9+/]*={0,2}$/;

/** Encode une chaîne ou une valeur JSON en Base64 standard. */
export function encoderBase64(valeur) {
  const texte =
    typeof valeur === 'string' ? valeur : JSON.stringify(valeur);
  const octets = new TextEncoder().encode(texte);
  let binaire = '';
  for (const octet of octets) binaire += String.fromCharCode(octet);
  return btoa(binaire);
}

/** Encode un tableau d'index de bonnes réponses. */
export function encoderIndex(indices) {
  return encoderBase64(JSON.stringify(indices));
}

/**
 * Décode une valeur Base64 en texte.
 * Renvoie `{ ok, valeur, erreur }` — jamais d'exception.
 */
export function decoderBase64(texte) {
  if (typeof texte !== 'string' || texte.length === 0) {
    return { ok: false, valeur: null, erreur: 'valeur absente' };
  }
  const nettoye = texte.replace(/\s+/g, '');
  if (!BASE64.test(nettoye)) {
    return { ok: false, valeur: null, erreur: 'caractères Base64 invalides' };
  }
  try {
    const binaire = atob(nettoye);
    const octets = new Uint8Array(binaire.length);
    for (let i = 0; i < binaire.length; i += 1) octets[i] = binaire.charCodeAt(i);
    return { ok: true, valeur: new TextDecoder('utf-8', { fatal: false }).decode(octets), erreur: null };
  } catch (erreur) {
    return { ok: false, valeur: null, erreur: `décodage impossible : ${erreur.message}` };
  }
}

/** Décode un tableau d'index de bonnes réponses. */
export function decoderIndex(texte) {
  const resultat = decoderBase64(texte);
  if (!resultat.ok) return { ok: false, valeur: [], erreur: resultat.erreur };
  try {
    const valeur = JSON.parse(resultat.valeur);
    if (!Array.isArray(valeur)) {
      return { ok: false, valeur: [], erreur: 'les index décodés ne sont pas un tableau' };
    }
    return { ok: true, valeur, erreur: null };
  } catch (erreur) {
    return { ok: false, valeur: [], erreur: `JSON invalide : ${erreur.message}` };
  }
}

/**
 * Décode une question livrée en question utilisable.
 * En cas d'échec, la question est marquée `suspendu` et l'erreur conservée.
 */
export function decoderQuestion(question) {
  const copie = { ...question };
  const index = decoderIndex(copie.reponses_correctes);
  const explication = decoderBase64(copie.explication);
  copie.reponses_correctes = index.valeur;
  copie.explication = explication.valeur ?? '';
  if (!index.ok || !explication.ok) {
    copie.statut = 'suspendu';
    copie.erreur_decodage = [index.erreur, explication.erreur].filter(Boolean).join(' ; ');
  }
  return copie;
}

/** Décode un tableau de questions livrées. */
export function decoderQuestions(questions) {
  return (questions || []).map(decoderQuestion);
}

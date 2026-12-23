/**
 * synchronisation.js — File d'attente, envoi idempotent, reprise sur erreur.
 *
 * Seules deux entités sont synchronisées : les **sessions** et les
 * **signalements**. Les statistiques d'apprentissage restent locales.
 *
 * L'envoi est idempotent : la clé d'idempotence est
 * `local_session_id` côté session, `question_id` + `user_id` côté
 * signalement.
 */

import { ErreurCloud } from '../core/erreurs.js';

/** Types d'éléments synchronisables. */
export const TYPES_SYNC = Object.freeze(['session', 'signalement']);

/** États d'un élément de file d'attente. */
export const ETATS_SYNC = Object.freeze({
  local: 'local',
  enAttente: 'en_attente',
  synchronisee: 'synchronisee',
  echec: 'echec',
});

/**
 * Ajoute un élément à la file d'attente.
 *
 * La clé primaire est un entier auto-incrémenté, comme dans le schéma
 * Dexie : elle garantit l'unicité des entrées et l'ordre d'insertion.
 */
export async function enfiler(base, element) {
  const element_ = {
    type: element.type,
    local_session_id: element.local_session_id ?? null,
    entite_id: element.entite_id ?? null,
    payload: element.payload ?? {},
    sync_state: ETATS_SYNC.enAttente,
    id: element.id ?? (await prochainIdentifiant(base)),
  };
  await base.sync_queue.put(element_);
  return element_;
}

/** Prochain identifiant auto-incrémenté de la file d'attente. */
async function prochainIdentifiant(base) {
  const lignes = await base.sync_queue.toArray();
  const max = lignes.reduce((valeur, ligne) => Math.max(valeur, Number(ligne.id) || 0), 0);
  return max + 1;
}

/** Éléments en attente de synchronisation. */
export async function elementsEnAttente(base) {
  const tous = await base.sync_queue.toArray();
  return tous.filter((element) => element.sync_state === ETATS_SYNC.enAttente);
}

/**
 * Envoie un élément. L'envoi est idempotent : un élément déjà synchronisé
 * n'est pas renvoyé.
 */
export async function envoyerElement(base, element, transport) {
  if (element.sync_state === ETATS_SYNC.synchronisee) {
    return { ...element, ignoree: true };
  }
  try {
    await transport(element);
    element.sync_state = ETATS_SYNC.synchronisee;
    element.date_envoi = new Date().toISOString();
    await base.sync_queue.put(element);
    return element;
  } catch (erreur) {
    element.sync_state = ETATS_SYNC.echec;
    element.erreur = erreur?.message ?? String(erreur);
    await base.sync_queue.put(element);
    return element;
  }
}

/** Reprise : les éléments en échec sont remis en attente. */
export async function remettreEnAttente(base) {
  const tous = await base.sync_queue.toArray();
  let nombre = 0;
  for (const element of tous) {
    if (element.sync_state === ETATS_SYNC.echec) {
      element.sync_state = ETATS_SYNC.enAttente;
      await base.sync_queue.put(element);
      nombre += 1;
    }
  }
  return nombre;
}

/**
 * Synchronise la file d'attente. Ne bloque jamais l'affichage : les
 * erreurs sont journalisées, la file reste en place.
 */
export async function synchroniser(base, transport, journal = () => {}) {
  const enAttente = await elementsEnAttente(base);
  let reussis = 0;
  let echecs = 0;
  for (const element of enAttente) {
    const resultat = await envoyerElement(base, element, transport);
    if (resultat.sync_state === ETATS_SYNC.synchronisee) reussis += 1;
    else echecs += 1;
  }
  journal(`synchronisation : ${reussis} réussi(s), ${echecs} échec(s)`);
  return { reussis, echecs, total: enAttente.length };
}

/** Vérifie que le transport est disponible ; sinon, lève une erreur claire. */
export function exigerTransport(transport) {
  if (typeof transport !== 'function') {
    throw new ErreurCloud('Aucun transport de synchronisation disponible.');
  }
  return transport;
}

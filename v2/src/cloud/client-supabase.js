/**
 * client-supabase.js — Création du client Supabase, options d'authentification
 * et garde-fou d'absence.
 *
 * Le cloud est **optionnel** : sans configuration, l'application démarre
 * quand même, en mode dégradé annoncé. Aucun secret n'est écrit en dur :
 * l'URL et la clé publique viennent de la configuration d'exécution.
 */

import { ErreurCloud } from '../core/erreurs.js';

/**
 * Crée un client Supabase, ou renvoie `null` si le cloud n'est pas
 * configuré.
 *
 * @param {object} configuration  `{ cloud: { url, clePublique, actif } }`
 * @param {function} fabrique      `(url, cle) => client` — injectable pour
 *                                  que les tests n'aient besoin d'aucun réseau.
 */
export function creerClient(configuration, fabrique = null) {
  const configurationCloud = configuration?.cloud ?? {};
  if (!configurationCloud.actif || !configurationCloud.url || !configurationCloud.clePublique) {
    return null;
  }
  if (!fabrique) {
    throw new ErreurCloud(
      'Aucune fabrique de client Supabase fournie : le cloud ne peut pas être initialisé.',
    );
  }
  return fabrique(configurationCloud.url, configurationCloud.clePublique, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

/** Le cloud est-il disponible dans cette configuration ? */
export function cloudDisponible(configuration) {
  const configurationCloud = configuration?.cloud ?? {};
  return Boolean(
    configurationCloud.actif && configurationCloud.url && configurationCloud.clePublique,
  );
}

/** Message affiché quand le cloud est absent. */
export const MESSAGE_MODE_DEGRADE =
  'Mode local : vos données restent sur cet appareil et ne sont pas synchronisées.';

/**
 * erreurs.js — Classes d'erreur métier et traduction en messages.
 *
 * Une erreur de domaine porte un code stable : le message destiné au
 * candidat est séparé du message destiné au développeur.
 */

/** Erreur de base du domaine. */
export class ErreurDuc extends Error {
  constructor(message, code = 'ERREUR_DUC', details = {}) {
    super(message);
    this.name = 'ErreurDuc';
    this.code = code;
    this.details = details;
  }
}

/** Le plan d'épreuve est invalide ou incomplet. */
export class ErreurPlan extends ErreurDuc {
  constructor(message, details = {}) {
    super(message, 'PLAN_INVALIDE', details);
    this.name = 'ErreurPlan';
  }
}

/** Le catalogue est absent, illisible ou incomplet. */
export class ErreurCatalogue extends ErreurDuc {
  constructor(message, details = {}) {
    super(message, 'CATALOGUE_INVALIDE', details);
    this.name = 'ErreurCatalogue';
  }
}

/** La base locale est indisponible. */
export class ErreurBaseLocale extends ErreurDuc {
  constructor(message, details = {}) {
    super(message, 'BASE_LOCALE_INDISPONIBLE', details);
    this.name = 'ErreurBaseLocale';
  }
}

/** Le service cloud est absent ou injoignable. */
export class ErreurCloud extends ErreurDuc {
  constructor(message, details = {}) {
    super(message, 'CLOUD_INDISPONIBLE', details);
    this.name = 'ErreurCloud';
  }
}

/** L'utilisateur n'est pas autorisé à l'action demandée. */
export class ErreurAutorisation extends ErreurDuc {
  constructor(message, details = {}) {
    super(message, 'AUTORISATION_REFUSEE', details);
    this.name = 'ErreurAutorisation';
  }
}

/** Messages destinés au candidat. */
const MESSAGES = {
  PLAN_INVALIDE: 'Cette épreuve n’est pas disponible pour le moment.',
  CATALOGUE_INVALIDE: 'Le contenu n’est pas disponible. Rechargez la page.',
  BASE_LOCALE_INDISPONIBLE:
    'Vos données locales sont indisponibles. Rechargez la page.',
  CLOUD_INDISPONIBLE: 'La synchronisation est temporairement indisponible.',
  AUTORISATION_REFUSEE: 'Vous n’avez pas accès à cette action.',
  RESEAU_INDISPONIBLE: 'Vous êtes hors ligne. Vos données restent sur cet appareil.',
  ERREUR_DUC: 'Une erreur est survenue.',
};

/** Traduit une erreur en message affichable. */
export function traduireErreur(erreur) {
  if (!erreur) return MESSAGES.ERREUR_DUC;
  if (typeof erreur === 'string') return erreur;
  return MESSAGES[erreur.code] ?? erreur.message ?? MESSAGES.ERREUR_DUC;
}

/** Indique si l'erreur correspond à un code donné. */
export function estErreur(erreur, code) {
  return Boolean(erreur) && erreur.code === code;
}

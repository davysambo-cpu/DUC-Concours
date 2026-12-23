/**
 * schemas.js — Validateurs légers alignés sur les JSON Schema normatifs.
 *
 * Ces validateurs ne remplacent pas `ajv` (qui est la référence en
 * développement) : ils couvrent les règles bloquantes du catalogue et de
 * l'épreuve, pour que le navigateur puisse refuser un contenu invalide
 * sans dépendance externe.
 */

/** Règles minimales d'une question. */
export function validerQuestion(question) {
  const erreurs = [];
  if (!question || typeof question !== 'object') {
    return ['la question ne doit pas être un objet'];
  }
  if (typeof question.id !== 'string' || !/^[A-Z]{3,6}-[A-Z0-9]{2,12}-[0-9]{4}$/.test(question.id)) {
    erreurs.push(`identifiant invalide : ${question.id}`);
  }
  if (typeof question.domaine !== 'string' || !question.domaine) {
    erreurs.push('domaine manquant');
  }
  if (typeof question.theme !== 'string' || question.theme.length < 2) {
    erreurs.push('thème manquant ou trop court');
  }
  if (!['single', 'multiple'].includes(question.type)) {
    erreurs.push(`type inconnu : ${question.type}`);
  }
  if (typeof question.question !== 'string' || question.question.length < 20) {
    erreurs.push('énoncé trop court');
  }
  if (!Array.isArray(question.options) || question.options.length !== 4) {
    erreurs.push('exactement quatre propositions sont attendues');
  } else if (new Set(question.options).size !== 4) {
    erreurs.push('propositions dupliquées');
  }
  if (!Array.isArray(question.reponses_correctes) || question.reponses_correctes.length === 0) {
    erreurs.push('aucune bonne réponse');
  } else if (
    question.reponses_correctes.some((i) => !Number.isInteger(i) || i < 0 || i > 3)
  ) {
    erreurs.push('index de bonne réponse hors bornes');
  }
  if (question.type === 'single' && question.reponses_correctes?.length !== 1) {
    erreurs.push('une question « single » a exactement une bonne réponse');
  }
  if (typeof question.explication !== 'string' || question.explication.length < 25) {
    erreurs.push('explication trop courte');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(question.date_creation ?? '')) {
    erreurs.push('date de création invalide');
  }
  if (!['publie', 'en_relecture', 'retire', 'suspendu'].includes(question.statut)) {
    erreurs.push(`statut inconnu : ${question.statut}`);
  }
  if (question.statut === 'publie' && !question.difficulte) {
    erreurs.push('une question publiée doit déclarer sa difficulté');
  }
  return erreurs;
}

/** Règles minimales d'un plan d'épreuve. */
export function validerPlan(plan) {
  const erreurs = [];
  if (!plan || typeof plan !== 'object') return ['plan illisible'];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(plan.id ?? '')) {
    erreurs.push(`identifiant de plan invalide : ${plan.id}`);
  }
  if (typeof plan.libelle !== 'string' || plan.libelle.length < 3) {
    erreurs.push('libellé trop court');
  }
  if (!Array.isArray(plan.sections) || plan.sections.length === 0) {
    erreurs.push('au moins une section est requise');
  }
  for (const section of plan.sections) {
    if (!['domaine', 'theme', 'categorie'].includes(section.type)) {
      erreurs.push(`type de section inconnu : ${section.type}`);
    }
    if (typeof section.quota !== 'number' || section.quota < 0) {
      erreurs.push('quota invalide');
    }
    if (section.type !== 'categorie' && (!section.cibles || section.cibles.length === 0)) {
      erreurs.push('section sans cible');
    }
  }
  const comportement = plan.comportement ?? {};
  for (const champ of [
    'correction_immediate',
    'melanger_options',
    'utiliser_leitner',
    'melanger_questions',
  ]) {
    if (typeof comportement[champ] !== 'boolean') {
      erreurs.push(`comportement.${champ} doit être un booléen`);
    }
  }
  return erreurs;
}

/** Règles minimales d'une session. */
export function validerSession(session) {
  const erreurs = [];
  if (!session || typeof session !== 'object') return ['session illisible'];
  if (typeof session.id !== 'string' || !session.id) erreurs.push('identifiant manquant');
  if (!Array.isArray(session.questions)) erreurs.push('liste de questions invalide');
  if (session.duree_secondes !== undefined && typeof session.duree_secondes !== 'number') {
    erreurs.push('durée invalide');
  }
  return erreurs;
}

/** Règles minimales d'un thème. */
export function validerTheme(theme) {
  const erreurs = [];
  if (!theme || typeof theme !== 'object') return ['thème illisible'];
  if (typeof theme.domaine !== 'string') erreurs.push('domaine manquant');
  if (typeof theme.nom !== 'string' || theme.nom.length < 2) erreurs.push('nom invalide');
  return erreurs;
}

/** Règles minimales d'un lot de contenu entrant. */
export function validerLot(lot) {
  const erreurs = [];
  if (!lot || typeof lot !== 'object') return ['lot illisible'];
  if (!Array.isArray(lot.questions) || lot.questions.length === 0) {
    erreurs.push('le lot doit contenir des questions');
  }
  for (const question of lot.questions ?? []) {
    for (const erreur of validerQuestion(question)) {
      erreurs.push(`${question?.id ?? '?'} : ${erreur}`);
    }
  }
  return erreurs;
}

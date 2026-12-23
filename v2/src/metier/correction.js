/**
 * correction.js — Génération de la feuille de correction.
 *
 * La correction utilise la **copie de la question telle qu'elle a été
 * présentée** (propositions mélangées, index recalculés) : c'est la seule
 * façon d'afficher une correction juste quand l'ordre des propositions a
 * changé.
 */

/** Détermine si une réponse est juste. */
export function estJuste(question, choix) {
  const attendus = [...(question.reponses_correctes ?? [])].sort((a, b) => a - b);
  const donnes = [...(choix ?? [])].sort((a, b) => a - b);
  if (donnes.length !== attendus.length) return false;
  return donnes.every((valeur, index) => valeur === attendus[index]);
}

/** Feuille de correction complète d'une session. */
export function corrigerSession(session) {
  const entrees = (session.questions ?? []).map((question) => {
    const reponse = (session.reponses ?? []).find((r) => r.question_id === question.id);
    const correct = reponse ? estJuste(question, reponse.choix) : false;
    return {
      question_id: question.id,
      question: question.question,
      theme: question.theme,
      domaine: question.domaine,
      options: question.options,
      reponses_correctes: question.reponses_correctes,
      explication: question.explication,
      choix: reponse?.choix ?? null,
      reponse: reponse?.choix ? reponse.choix.join(', ') : 'Aucune',
      correct,
      omise: !reponse,
      statut: reponse ? (correct ? 'juste' : 'faux') : 'omise',
    };
  });
  const score = entrees.filter((entree) => entree.correct).length;
  const maximum = entrees.length;
  const pourcentage = maximum > 0 ? Math.round((score / maximum) * 100) : 0;
  return {
    session_id: session.id,
    score,
    maximum,
    pourcentage,
    entrees,
    omises: entrees.filter((entree) => entree.omise).length,
    faux: entrees.filter((entree) => entree.statut === 'faux').length,
  };
}

/** Identifiants des questions ratées d'une correction. */
export function questionsRatees(correction) {
  return correction.entrees.filter((entree) => !entree.correct).map((entree) => entree.question_id);
}

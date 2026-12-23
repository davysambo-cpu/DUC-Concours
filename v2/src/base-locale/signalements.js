/**
 * signalements.js — CRUD des signalements et état de synchronisation.
 *
 * Un même candidat ne signale qu'une fois la même question : la contrainte
 * d'unicité est appliquée par le code et par l'index de la base.
 */

/** États possibles d'un signalement. */
export const STATUTS_SIGNALEMENT = Object.freeze({
  enAttente: 'en_attente',
  accepte: 'accepte',
  rejete: 'rejete',
  traite: 'traite',
});

/** Crée un signalement. */
export function creerSignalement(questionId, motif, details = {}) {
  return {
    id: details.id ?? `sig_${questionId}_${details.user_id ?? 'anon'}`,
    question_id: questionId,
    user_id: details.user_id ?? null,
    motif,
    details: details.details ?? '',
    statut: STATUTS_SIGNALEMENT.enAttente,
    sync_state: 'local',
    date_creation: details.date_creation ?? new Date().toISOString(),
  };
}

/** Un candidat ne signale qu'une fois la même question. */
export function signalementExiste(signalements, questionId, userId = null) {
  return (signalements ?? []).some(
    (signalement) =>
      signalement.question_id === questionId &&
      (userId === null || signalement.user_id === userId),
  );
}

/** Enregistre un signalement, en refusant les doublons. */
export async function enregistrerSignalement(base, signalement) {
  const existants = await base.questions_signalees
    .where('question_id')
    .equals(signalement.question_id)
    .filter((s) => s.user_id === signalement.user_id)
    .first();
  if (existants) return { ...existants, deja_signalee: true };
  await base.questions_signalees.put(signalement);
  return signalement;
}

/** Signalements d'un état donné. */
export async function listerSignalements(base, statut = null) {
  const tous = await base.questions_signalees.toArray();
  return statut ? tous.filter((s) => s.statut === statut) : tous;
}

/** Met à jour le statut d'un signalement. */
export async function majStatutSignalement(base, identifiant, statut) {
  const signalement = await base.questions_signalees.get(identifiant);
  if (!signalement) return null;
  signalement.statut = statut;
  await base.questions_signalees.put(signalement);
  return signalement;
}

/** Motifs acceptés pour un signalement. */
export const MOTIFS = Object.freeze([
  { cle: 'erreur', libelle: 'Réponse ou explication erronée' },
  { cle: 'ambigu', libelle: 'Énoncé ambigu' },
  { cle: 'doublon', libelle: 'Doublon d’une autre question' },
  { cle: 'hors_domaine', libelle: 'Hors du domaine annoncé' },
  { cle: 'autre', libelle: 'Autre motif' },
]);

/**
 * sessions.js — CRUD des sessions, calcul du score et de la durée.
 *
 * La liste de questions d'une session est **figée** au tirage : une
 * modification ultérieure du catalogue ne doit pas modifier une session en
 * cours.
 */

/** Identifiant local de session, unique et stable (clé d'idempotence). */
export function identifiantLocalSession(horodatage = 0) {
  return `sess_${horodatage}`;
}

/** Crée l'enregistrement d'une session terminée. */
export function construireSession(options = {}) {
  const total = options.questions?.length ?? 0;
  const score = options.reponses?.filter((r) => r.correct).length ?? 0;
  return {
    local_session_id: options.local_session_id ?? identifiantLocalSession(options.date_passage ?? 0),
    epreuve_id: options.epreuve_id ?? null,
    mode: options.mode ?? 'standard',
    matiere: options.matiere ?? null,
    specialite: options.specialite ?? null,
    questions: options.questions ?? [],
    reponses: options.reponses ?? [],
    index_courant: options.index_courant ?? 0,
    score_total: score,
    total_questions: total,
    duree_secondes: options.duree_secondes ?? 0,
    date_passage: options.date_passage ?? new Date().toISOString(),
    etat: options.etat ?? 'terminee',
    sync_state: options.sync_state ?? 'local',
  };
}

/** Enregistre une session terminée. */
export async function enregistrerSession(base, session) {
  await base.exam_sessions.put(session);
  await base.quiz_en_cours.delete(session.local_session_id).catch(() => {});
  return session;
}

/** Sessions d'un état donné, les plus récentes d'abord. */
export async function listerSessions(base, filtres = {}) {
  let requete = base.exam_sessions.orderBy('date_passage').reverse();
  if (filtres.etat) requete = requete.filter((s) => s.etat === filtres.etat);
  if (filtres.mode) requete = requete.filter((s) => s.mode === filtres.mode);
  return requete.toArray();
}

/** Retrouve une session par son identifiant local. */
export async function trouverSession(base, localSessionId) {
  return base.exam_sessions.where('local_session_id').equals(localSessionId).first();
}

/** Une seule session en cours peut coexister. */
export async function sessionEnCours(base) {
  return base.quiz_en_cours.toCollection().first();
}

/** Enregistre l'état de reprise d'une session en cours. */
export async function enregistrerReprise(base, etat) {
  await base.quiz_en_cours.put(etat);
  return etat;
}

/** Met à jour la position de reprise. */
export async function majPositionReprise(base, localSessionId, index) {
  const etat = await base.quiz_en_cours.where('local_session_id').equals(localSessionId).first();
  if (!etat) return null;
  etat.index_courant = index;
  etat.maj_levee = Date.now();
  await base.quiz_en_cours.put(etat);
  return etat;
}

/**
 * Enregistre une session close et la propose à la synchronisation.
 *
 * La mise en file est déléguée à l'appelant (`surEnfiler`) : la couche
 * locale ne connaît pas le cloud.
 */
export async function cloturerEtEnregistrer(base, session, { raison = 'terminee', surEnfiler } = {}) {
  if (!base) return null;
  const enregistrement = construireSession({
    id: session.id,
    local_session_id: `sess_${session.debut_levee}`,
    epreuve_id: session.epreuve_id,
    mode: session.mode,
    questions: session.questions,
    reponses: session.reponses.map((reponse) => ({
      question_id: reponse.question_id,
      selection: reponse.choix,
      correct: reponse.correct,
      temps_reponse_ms: reponse.horodatage - (session.debut_levee ?? 0),
    })),
    duree_secondes: session.duree_secondes,
    etat: raison === 'abandonnee' ? 'abandonnee' : 'terminee',
  });
  await enregistrerSession(base, enregistrement);
  if (surEnfiler) {
    await surEnfiler({
      type: 'session',
      local_session_id: enregistrement.local_session_id,
      payload: enregistrement,
    });
  }
  return enregistrement;
}

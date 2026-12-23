/**
 * progression.js — Reprise de session, progression et quota.
 */

/** État de reprise d'une session interrupted. */
export function etatDeReprise(session, indexCourant = 0) {
  if (!session) return null;
  return {
    id: session.local_session_id ?? session.id,
    local_session_id: session.local_session_id,
    epreuve_id: session.epreuve_id ?? null,
    mode: session.mode ?? 'standard',
    questions: session.questions ?? [],
    reponses: session.reponses ?? [],
    index_courant: indexCourant,
    debut_levee: session.debut_levee ?? null,
    duree_prevue_secondes: session.duree_prevue_secondes ?? null,
    chrono: session.chrono !== false,
  };
}

/** Une reprise exclut le mode « concours blanc ». */
export function REPRISE_EXCLUT_MODES() {
  return ['concours_blanc'];
}

/** Une reprise n'est possible que si le mode l'autorise. */
export function repriseAutorisee(mode) {
  return !REPRISE_EXCLUT_MODES().includes(mode);
}

/** Progression globale : questions vues sur total publié. */
export function progression(questions, statistiques) {
  const publiees = (questions ?? []).filter((q) => q.statut === 'publie');
  const vues = new Set((statistiques ?? []).map((s) => s.id));
  const couvertes = publiees.filter((q) => vues.has(q.id)).length;
  return {
    total: publiees.length,
    couvertes,
    ratio: publiees.length > 0 ? couvertes / publiees.length : 0,
  };
}

/** Quota de questions par session, borné par la configuration. */
export function quotaSession(longueurDemandee, maximum = 200) {
  return Math.max(1, Math.min(maximum, longueurDemandee ?? maximum));
}

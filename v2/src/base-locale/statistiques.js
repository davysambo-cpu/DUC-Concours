/**
 * statistiques.js — Statistiques par question, Leitner, couverture, série
 * active.
 *
 * Les statistiques d'apprentissage sont **strictement locales** : elles ne
 * sont jamais synchronisées. Seules les sessions et les signalements le
 * sont.
 */

/** Boîtes de Leitner : intervalle de révision, en jours. */
export const BOITES_LEITNER = Object.freeze([0, 1, 3, 7, 16, 35]);

/** Mise à jour de la statistique d'une question après une réponse. */
export function appliquerReponse(statistique, correct) {
  const base = statistique ?? {
    id: null,
    vues: 0,
    reussies: 0,
    box: 0,
    derniere_voir: null,
  };
  const box = correct
    ? Math.min(BOITES_LEITNER.length - 1, (base.box ?? 0) + 1)
    : 0;
  return {
    ...base,
    vues: (base.vues ?? 0) + 1,
    reussies: (base.reussies ?? 0) + (correct ? 1 : 0),
    box,
    derniere_voir: Date.now(),
  };
}

/** Enregistre les statistiques d'une réponse. */
export async function enregistrerReponse(base, question, correct) {
  const existante = await base.stats_par_question.get(question.id);
  const statistique = appliquerReponse(existante, correct);
  statistique.id = question.id;
  statistique.domaine = question.domaine;
  statistique.theme = question.theme;
  await base.stats_par_question.put(statistique);
  return statistique;
}

/** Statistiques agrégées par thème. */
export async function statistiquesParTheme(base) {
  const toutes = await base.stats_par_question.toArray();
  const parTheme = {};
  for (const statistique of toutes) {
    const cle = statistique.theme ?? '—';
    if (!parTheme[cle]) parTheme[cle] = { vues: 0, reussies: 0 };
    parTheme[cle].vues += statistique.vues ?? 0;
    parTheme[cle].reussies += statistique.reussies ?? 0;
  }
  return parTheme;
}

/** Statistiques agrégées par domaine. */
export async function statistiquesParDomaine(base) {
  const toutes = await base.stats_par_question.toArray();
  const parDomaine = {};
  for (const statistique of toutes) {
    const cle = statistique.domaine ?? '—';
    if (!parDomaine[cle]) parDomaine[cle] = { vues: 0, reussies: 0 };
    parDomaine[cle].vues += statistique.vues ?? 0;
    parDomaine[cle].reussies += statistique.reussies ?? 0;
  }
  return parDomaine;
}

/** Questions jamais vues. */
export async function questionsJamaisVues(base, domaine = null) {
  const vues = await base.stats_par_question.toArray();
  const vuesIds = new Set(vues.map((s) => s.id));
  const questions = await base.questions.toArray();
  return questions.filter(
    (question) =>
      question.statut === 'publie' &&
      !vuesIds.has(question.id) &&
      (domaine === null || question.domaine === domaine),
  );
}

/** Couverture d'un domaine : proportion de questions déjà vues. */
export async function couverture(base, domaine) {
  const questions = await base.questions.where('domaine').equals(domaine).toArray();
  const publiees = questions.filter((q) => q.statut === 'publie');
  const vues = await base.stats_par_question.toArray();
  const vuesIds = new Set(vues.map((s) => s.id));
  const couvertes = publiees.filter((q) => vuesIds.has(q.id)).length;
  return {
    domaine,
    total: publiees.length,
    couvertes,
    ratio: publiees.length > 0 ? couvertes / publiees.length : 0,
  };
}

/** Série de réponses justes consécutives. */
export async function serieActive(base) {
  const sessions = await base.exam_sessions.orderBy('date_passage').reverse().toArray();
  let serie = 0;
  for (const session of sessions) {
    if (session.etat !== 'terminee') continue;
    const total = session.total_questions ?? 0;
    const score = session.score_total ?? 0;
    if (total > 0 && score / total >= 0.6) serie += 1;
    else break;
  }
  return serie;
}

/** Prochaine date de révision d'une question, selon sa boîte de Leitner. */
export function prochaineRevue(statistique, maintenant = Date.now()) {
  const box = Math.min(statistique?.box ?? 0, BOITES_LEITNER.length - 1);
  const jours = BOITES_LEITNER[box];
  return maintenant + jours * 24 * 60 * 60 * 1000;
}

/**
 * recommandations.js — Priorités de révision et évolution des scores.
 *
 * Les recommandations sont **locales** : elles s'appuient sur les
 * statistiques d'apprentissage, qui ne quittent jamais l'appareil.
 */

/** Priorité de révision d'un thème, selon son taux d'échec. */
export function prioriteTheme(statistiques) {
  const vues = statistiques?.vues ?? 0;
  const reussies = statistiques?.reussies ?? 0;
  if (vues === 0) return 1;
  const tauxEchec = 1 - reussies / vues;
  return Math.round((tauxEchec + 1) * 100) / 100;
}

/** Classement des thèmes à réviser en priorité. */
export function classerThemes(parTheme) {
  return Object.entries(parTheme ?? {})
    .map(([theme, statistiques]) => ({
      theme,
      priorite: prioriteTheme(statistiques),
      ...statistiques,
    }))
    .sort((a, b) => b.priorite - a.priorite);
}

/** Taux de maîtrise global d'un ensemble de statistiques. */
export function tauxMaitrise(parQuestion) {
  const entrees = Object.values(parQuestion ?? {});
  const vues = entrees.reduce((total, e) => total + (e.vues ?? 0), 0);
  const reussies = entrees.reduce((total, e) => total + (e.reussies ?? 0), 0);
  if (vues === 0) return 0;
  return reussies / vues;
}

/** Progression entre deux sessions successives. */
export function evolutionScores(historique) {
  const sessions = (historique ?? []).filter((s) => typeof s.pourcentage === 'number');
  if (sessions.length < 2) return { variation: 0, tendance: 'stable' };
  const dernier = sessions[sessions.length - 1].pourcentage;
  const precedent = sessions[sessions.length - 2].pourcentage;
  const variation = Math.round((dernier - precedent) * 100) / 100;
  const tendance = variation > 2 ? 'progression' : variation < -2 ? 'regression' : 'stable';
  return { variation, tendance };
}

/** Questions à revoir : celles jamais vues, puis les plus souvent ratées. */
export function selectionnerRevisions(parQuestion, limite = 10) {
  const entrees = Object.entries(parQuestion ?? {});
  const jamaisVues = entrees.filter(([, s]) => (s.vues ?? 0) === 0).map(([id]) => id);
  const ratees = entrees
    .filter(([, s]) => (s.vues ?? 0) > 0 && (s.reussies ?? 0) < (s.vues ?? 0))
    .sort((a, b) => (b[1].vues - b[1].reussies) - (a[1].vues - a[1].reussies))
    .map(([id]) => id);
  return [...jamaisVues, ...ratees].slice(0, limite);
}

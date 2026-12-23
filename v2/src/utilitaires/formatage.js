/**
 * formatage.js — Formatage des dates, durées, nombres et pourcentages.
 *
 * La locale est le français (`fr-FR`). Aucun module ne lit `window` :
 * toutes les fonctions sont pures et testables.
 */

const LOCALE = 'fr-FR';

/** Formate une date ISO en date lisible. */
export function formaterDate(iso, options = {}) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(LOCALE, {
    dateStyle: options.dateStyle ?? 'short',
    timeStyle: options.timeStyle ?? 'short',
  }).format(date);
}

/** Formate une date ISO en date seule. */
export function formaterDateJour(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium' }).format(date);
}

/** Formate une durée en secondes sous la forme `mm:ss` (ou `h:mm:ss`). */
export function formaterDuree(secondes) {
  const total = Math.max(0, Math.floor(Number(secondes) || 0));
  const heures = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secondesRestantes = total % 60;
  if (heures > 0) {
    return `${heures}:${String(minutes).padStart(2, '0')}:${String(secondesRestantes).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(secondesRestantes).padStart(2, '0')}`;
}

/** Formate une durée en minutes, en français. */
export function formaterDureeCourte(secondes) {
  const minutes = Math.max(1, Math.round((Number(secondes) || 0) / 60));
  return `${minutes} min`;
}

/** Formate un nombre avec séparateur de milliers. */
export function formaterNombre(valeur) {
  return new Intl.NumberFormat(LOCALE).format(Number(valeur) || 0);
}

/** Formate un pourcentage à partir d'une fraction (0..1). */
export function formaterPourcentage(fraction, decimales = 0) {
  const valeur = (Number(fraction) || 0) * 100;
  return `${valeur.toFixed(decimales).replace('.', ',')} %`;
}

/** Formate un score « 12 / 20 ». */
export function formaterScore(obtenu, total) {
  return `${Number(obtenu) || 0} / ${Number(total) || 0}`;
}

/** Rend une mention de score à partir du pourcentage obtenu. */
export function mentionPour(pourcentage) {
  const valeur = Number(pourcentage) || 0;
  if (valeur >= 80) return 'Très bien';
  if (valeur >= 60) return 'Bien';
  if (valeur >= 40) return 'Passable';
  if (valeur >= 20) return 'Insuffisant';
  return 'À reprendre';
}

/** Formate une date ISO en date et heure. */
export function formaterDateHeure(iso) {
  return formaterDate(iso, { dateStyle: 'medium', timeStyle: 'short' });
}

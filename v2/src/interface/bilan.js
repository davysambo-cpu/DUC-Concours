/**
 * bilan.js — Rendu du score, de la mention et de la correction détaillée.
 *
 * La mention est appliquée par une **classe**, jamais par un style inline.
 */

import { formaterDuree, formaterPourcentage } from '../utilitaires/formatage.js';
import { lettre } from './session.js';

/** Classes de mention selon le ratio. */
export const CLASSES_MENTION = Object.freeze({
  excellent: 'mention-excellent',
  bonTravail: 'mention-bon-travail',
  courage: 'mention-courage',
});

/** Mention et classe correspondant au ratio. */
export function mentionPour(ratio) {
  if (ratio >= 0.8) {
    return {
      texte: '🏆 Excellent ! Vous êtes prêt pour le concours !',
      classe: CLASSES_MENTION.excellent,
    };
  }
  if (ratio >= 0.5) {
    return {
      texte: '👍 Bon travail ! Encore quelques révisions.',
      classe: CLASSES_MENTION.bonTravail,
    };
  }
  return {
    texte: '⚠️ Courage ! Révisez les questions signalées ci-dessous.',
    classe: CLASSES_MENTION.courage,
  };
}

/** Rends le score, le maximum, la mention et les statistiques. */
export function rendreScore(document, correction, informations = {}) {
  const note = document.getElementById('bilan-score-note');
  const max = document.getElementById('bilan-score-max');
  const mention = document.getElementById('bilan-mention');
  const statistiques = document.getElementById('bilan-statistiques');

  if (note) note.textContent = String(correction.score);
  if (max) max.textContent = `/ ${correction.maximum}`;

  const ratio = correction.maximum > 0 ? correction.score / correction.maximum : 0;
  const texte = mentionPour(ratio);
  if (mention) {
    mention.textContent = texte.texte;
    mention.className = `bilan-mention ${texte.classe}`;
  }

  if (statistiques) {
    statistiques.textContent = '';
    const lignes = [
      ['Pourcentage', formaterPourcentage(ratio)],
      ['Durée', formaterDuree(informations.duree_secondes ?? 0)],
      ['Matière', informations.matiere ?? 'Toutes les matières'],
      ['Mode', informations.mode ?? '—'],
      ['Date', informations.date_passage ?? '—'],
    ];
    const liste = document.createElement('ul');
    liste.className = 'bilan-statistiques-liste';
    for (const [libelle, valeur] of lignes) {
      const item = document.createElement('li');
      item.textContent = `${libelle} : ${valeur}`;
      liste.appendChild(item);
    }
    statistiques.appendChild(liste);
  }

  return texte;
}

/** Rends la feuille de correction détaillée. */
export function rendreCorrection(document, correction) {
  const conteneur = document.getElementById('liste-accordions-correction');
  if (!conteneur) return null;
  conteneur.textContent = '';
  for (const entree of correction.entrees ?? []) {
    const item = document.createElement('article');
    item.className = `item-correction ${entree.correct ? 'correcte' : 'fausse'}`;

    const titre = document.createElement('p');
    titre.className = 'correction-titre';
    titre.textContent = entree.question;
    item.appendChild(titre);

    const resultat = document.createElement('p');
    resultat.className = 'correction-resultat';
    const bonneReponse = (entree.reponses_correctes ?? []).map(lettre).join(', ');
    resultat.textContent = `Votre réponse : ${entree.reponse ?? 'Aucune'} | Bonne réponse : ${bonneReponse}`;
    item.appendChild(resultat);

    if (entree.explication) {
      const explication = document.createElement('p');
      explication.className = 'correction-explication';
      explication.textContent = `Explication : ${entree.explication}`;
      item.appendChild(explication);
    }
    conteneur.appendChild(item);
  }
  return conteneur;
}

/** Nombre de questions omises. */
export function compterOmises(correction) {
  return (correction.entrees ?? []).filter((entree) => entree.omise).length;
}

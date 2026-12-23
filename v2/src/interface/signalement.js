/**
 * signalement.js — Modale de signalement d'une question.
 */

import { MOTIFS } from '../base-locale/signalements.js';

/** Ouvre la modale de signalement. */
export function ouvrirModaleSignalement(document, { questionId, surEnvoyer } = {}) {
  const modale = document.getElementById('modal-signalement');
  if (!modale) return null;
  modale.classList.remove('cache');
  modale.dataset.questionId = questionId ?? '';

  const champMotif = document.getElementById('signalement-motif');
  if (champMotif) {
    champMotif.textContent = '';
    for (const motif of MOTIFS) {
      const option = document.createElement('option');
      option.value = motif.cle;
      option.textContent = motif.libelle;
      champMotif.appendChild(option);
    }
  }
  const commentaire = document.getElementById('signalement-commentaire');
  if (commentaire) commentaire.value = '';

  const envoyer = document.getElementById('btn-envoyer-signalement');
  if (envoyer) {
    envoyer.onclick = (evenement) => {
      evenement.preventDefault();
      surEnvoyer?.({
        questionId,
        motif: champMotif?.value ?? 'autre',
        commentaire: commentaire?.value ?? '',
      });
    };
  }
  const annuler = document.getElementById('btn-annuler-signalement');
  if (annuler) annuler.onclick = () => fermerModaleSignalement(document);
  return modale;
}

/** Ferme la modale de signalement. */
export function fermerModaleSignalement(document) {
  const modale = document.getElementById('modal-signalement');
  if (!modale) return null;
  modale.classList.add('cache');
  return modale;
}

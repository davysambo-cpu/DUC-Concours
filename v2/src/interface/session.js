/**
 * session.js — Rendu de la question, des propositions, du chronomètre et de
 * l'explication.
 *
 * Les propositions sont des `<button>` portant `aria-pressed`, et sont
 * identifiées par les lettres A, B, C, D.
 */

import { formaterDuree } from '../utilitaires/formatage.js';

/** Lettres des propositions. */
export const LETTRES = Object.freeze(['A', 'B', 'C', 'D', 'E', 'F']);

/** Letter for a given option index. */
export function lettre(index) {
  return LETTRES[index] ?? String(index + 1);
}

/** Rends l'énoncé, le thème et les propositions. */
export function rendreQuestion(document, question, { selection = [], revelee = false } = {}) {
  const enonce = document.getElementById('texte-question');
  const liste = document.getElementById('liste-options');
  const badgeMatiere = document.getElementById('badge-matiere');

  if (badgeMatiere) {
    badgeMatiere.textContent = libelleDomaine(question.domaine);
  }
  if (enonce) enonce.textContent = question.question;

  if (!liste) return null;
  liste.textContent = '';
  question.options.forEach((option, index) => {
    const item = document.createElement('li');
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'option';
    bouton.dataset.index = String(index);
    bouton.setAttribute('aria-pressed', selection.includes(index) ? 'true' : 'false');
    if (revelee) bouton.classList.add('revelee');

    const lettreEl = document.createElement('span');
    lettreEl.className = 'option-lettre';
    lettreEl.textContent = lettre(index);
    const texte = document.createElement('span');
    texte.className = 'option-texte';
    texte.textContent = option;

    bouton.appendChild(lettreEl);
    bouton.appendChild(texte);
    bouton.addEventListener('click', () => selectionnerProposition(document, index, question));
    item.appendChild(bouton);
    liste.appendChild(item);
  });
  return liste;
}

/**
 * Gère le clic sur une proposition.
 *
 * En question à réponse unique, la sélection est **remplacée** : cliquer une
 * autre proposition désélectionne la précédente. En question à réponses
 * multiples, le clic bascule la proposition sans toucher aux autres.
 */
export function selectionnerProposition(document, index, question = {}) {
  const liste = document.getElementById('liste-options');
  if (!liste) return null;
  const bouton = liste.querySelector(`.option[data-index="${index}"]`);
  if (!bouton || bouton.disabled) return null;

  const dejaSelectionnee = bouton.getAttribute('aria-pressed') === 'true';
  const typeQuestion = question.type ?? 'single';
  if (typeQuestion === 'single' && !dejaSelectionnee) {
    for (const autre of liste.querySelectorAll('.option')) {
      autre.setAttribute('aria-pressed', 'false');
    }
  }
  return basculerSelection(document, index, !dejaSelectionnee);
}

/** Libellé lisible d'un domaine (import local pour éviter une dépendance). */
function libelleDomaine(domaine) {
  return String(domaine ?? '')
    .split('_')
    .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
    .join(' ');
}

/** Rends le chronomètre au format `mm:ss`. */
export function rendreChronometre(document, secondesRestants, { urgent = false } = {}) {
  const conteneur = document.getElementById('chrono-container');
  const temps = document.getElementById('chrono-temps');
  if (!conteneur || !temps) return null;
  if (secondesRestants === null || secondesRestants === undefined) {
    conteneur.classList.add('cache');
    return conteneur;
  }
  conteneur.classList.remove('cache');
  conteneur.classList.toggle('est-urgent', urgent);
  temps.textContent = formaterDuree(secondesRestants);
  return conteneur;
}

/** Rends l'explication, après validation. */
export function rendreExplication(document, explication, correct) {
  const bloc = document.getElementById('bloc-explication-directe');
  const texte = document.getElementById('texte-explication-directe');
  if (!bloc || !texte) return null;
  if (!explication) {
    bloc.classList.add('cache');
    return bloc;
  }
  bloc.classList.remove('cache');
  texte.textContent = explication;
  const titre = bloc.querySelector('.explication-titre');
  if (titre) {
    titre.textContent = correct ? 'Bonne réponse — à retenir' : 'À retenir';
  }
  return bloc;
}

/** Marque les propositions correctes et incorrectes après correction. */
export function revelerPropositions(document, question, choix) {
  const liste = document.getElementById('liste-options');
  if (!liste) return null;
  const boutons = [...liste.querySelectorAll('.option')];
  for (const bouton of boutons) {
    const index = Number(bouton.dataset.index);
    const estCorrecte = question.reponses_correctes.includes(index);
    const estChoisie = (choix ?? []).includes(index);
    bouton.classList.add('revelee');
    bouton.classList.toggle('correcte', estCorrecte);
    bouton.classList.toggle('incorrecte', estChoisie && !estCorrecte);
    bouton.disabled = true;
  }
  return boutons;
}

/** Rends le compteur de questions et la barre de progression. */
export function rendreProgressionSession(document, index, total) {
  const compteur = document.getElementById('compteur-questions');
  if (compteur) compteur.textContent = `Question ${index + 1} / ${total}`;
  const barre = document.getElementById('barre-progression-remplissage');
  if (barre) {
    const ratio = total > 0 ? ((index + 1) / total) * 100 : 0;
    barre.style.width = `${Math.round(ratio)}%`;
    barre.parentElement?.setAttribute('aria-valuenow', String(Math.round(ratio)));
  }
  return index;
}

/** Met à jour le message contextuel de l'écran de session. */
export function rendreStatutSession(document, message) {
  const statut = document.getElementById('texte-statut');
  if (statut) statut.textContent = message ?? '';
  return statut;
}

/** Active ou désactive le bouton d'action principal. */
export function rendreActionQuiz(document, { active, libelle }) {
  const bouton = document.getElementById('btn-action-quiz');
  if (!bouton) return null;
  bouton.disabled = !active;
  if (libelle) bouton.textContent = libelle;
  return bouton;
}

/** Collecte les propositions sélectionnées. */
export function selectionsCourantes(document) {
  const liste = document.getElementById('liste-options');
  if (!liste) return [];
  return [...liste.querySelectorAll('.option[aria-pressed="true"]')].map((bouton) =>
    Number(bouton.dataset.index),
  );
}

/** Bascule l'état de sélection d'une proposition. */
export function basculerSelection(document, index, selectionne) {
  const liste = document.getElementById('liste-options');
  if (!liste) return null;
  const bouton = liste.querySelector(`.option[data-index="${index}"]`);
  if (!bouton) return null;
  bouton.setAttribute('aria-pressed', selectionne ? 'true' : 'false');
  return bouton;
}

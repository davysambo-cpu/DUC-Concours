/**
 * test-moteur-quiz.test.js — Boucle de session, score, chronomètre.
 *
 * Exigences couvertes : DUC-V2-306 à DUC-V2-321, DUC-V2-122, DUC-V2-123,
 * DUC-V2-130, DUC-V2-131.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { creerMoteur, creerSession, ETATS } from '../src/metier/moteur-quiz.js';
import { corrigerSession, estJuste, questionsRatees } from '../src/metier/correction.js';
import { mentionPour } from '../src/interface/bilan.js';

function composition(questions) {
  return { questions, rapport: { total_tire: questions.length, couvert: true } };
}

const questions = [
  { id: 'Q-0001', question: 'Question une ?', options: ['A', 'B', 'C', 'D'], reponses_correctes: [0], theme: 't', domaine: 'd' },
  { id: 'Q-0002', question: 'Question deux ?', options: ['A', 'B', 'C', 'D'], reponses_correctes: [1, 3], theme: 't', domaine: 'd' },
  { id: 'Q-0003', question: 'Question trois ?', options: ['A', 'B', 'C', 'D'], reponses_correctes: [2], theme: 't', domaine: 'd' },
];

test('une session est en cours et pointe sur la première question', () => {
  const session = creerSession(composition(questions), { id: 's1', epreuve_id: 'plan' });
  const moteur = creerMoteur(session);
  assert.equal(moteur.etat, ETATS.enCours);
  assert.equal(moteur.index, 0);
  assert.equal(moteur.questionCourante().id, 'Q-0001');
});

test('une réponse vide est refusée avec un message explicite', () => {
  const session = creerSession(composition(questions), { id: 's2' });
  const moteur = creerMoteur(session);
  assert.throws(() => moteur.repondre([]), /Sélectionnez au moins une réponse/);
});

test('une réponse validée ne peut pas être modifiée', () => {
  const session = creerSession(composition(questions), { id: 's3' });
  const moteur = creerMoteur(session);
  moteur.repondre([0]);
  assert.throws(() => moteur.repondre([1]), /déjà été validée/);
});

test('une question simple est juste avec une seule proposition correcte', () => {
  const session = creerSession(composition(questions), { id: 's4' });
  const moteur = creerMoteur(session);
  const reponse = moteur.repondre([0]);
  assert.equal(reponse.correct, true);
});

test('une question multiple est fausse si l’ensemble des réponses est incomplet', () => {
  const session = creerSession(composition(questions), { id: 's5' });
  const moteur = creerMoteur(session);
  moteur.suivant();
  const reponse = moteur.repondre([1]);
  assert.equal(reponse.correct, false, 'Une seule des deux bonnes réponses ne suffit pas.');
});

test('une question multiple est juste avec exactement les bonnes réponses', () => {
  const session = creerSession(composition(questions), { id: 's6' });
  const moteur = creerMoteur(session);
  moteur.suivant();
  const reponse = moteur.repondre([1, 3]);
  assert.equal(reponse.correct, true);
});

test('la navigation avance et recule entre les questions', () => {
  const session = creerSession(composition(questions), { id: 's7' });
  const moteur = creerMoteur(session);
  assert.equal(moteur.suivant().id, 'Q-0002');
  assert.equal(moteur.precedent().id, 'Q-0001');
});

test('le temps restant se recalcule depuis l’horodatage absolu de début', () => {
  let maintenant = 1_000_000;
  const session = creerSession(composition(questions), {
    id: 's8',
    debut_levee: maintenant,
    duree_prevue_secondes: 600,
  });
  const moteur = creerMoteur(session, { maintenant: () => maintenant });
  assert.equal(moteur.tempsRestant(), 600);
  maintenant += 120_000;
  assert.equal(moteur.tempsRestant(), 480, 'Le temps doit être recalculé, pas décrémenté.');
});

test('une épreuve sans chronomètre n’affiche pas de temps restant', () => {
  const session = creerSession(composition(questions), { id: 's9', duree_prevue_secondes: null });
  const moteur = creerMoteur(session);
  assert.equal(moteur.tempsRestant(), null);
});

test('la clôture automatique se déclenche quand le temps est écoulé', () => {
  let maintenant = 2_000_000;
  const session = creerSession(composition(questions), {
    id: 's10',
    debut_levee: maintenant,
    duree_prevue_secondes: 60,
  });
  const moteur = creerMoteur(session, { maintenant: () => maintenant });
  assert.equal(moteur.verifierTempsEcoule(), false);
  maintenant += 61_000;
  assert.equal(moteur.verifierTempsEcoule(), true);
  assert.equal(moteur.etat, ETATS.cloturee);
});

test('la clôture est idempotente', () => {
  const session = creerSession(composition(questions), {
    id: 's11',
    debut_levee: 1000,
    duree_prevue_secondes: 60,
  });
  const moteur = creerMoteur(session, { maintenant: () => 5000 });
  moteur.cloturer();
  const premierFin = moteur.session.fin_levee;
  moteur.cloturer();
  assert.equal(moteur.session.fin_levee, premierFin);
  assert.equal(moteur.session.etat, ETATS.cloturee);
});

test('la durée de session est mesurée par différence d’horodatages', () => {
  const session = creerSession(composition(questions), {
    id: 's12',
    debut_levee: 1_000_000,
    duree_prevue_secondes: 3600,
  });
  const moteur = creerMoteur(session, { maintenant: () => 1_000_000 + 754_000 });
  moteur.cloturer();
  assert.equal(moteur.session.duree_secondes, 754);
});

test('l’abandon est enregistré sans compter dans le score', () => {
  const session = creerSession(composition(questions), { id: 's13' });
  const moteur = creerMoteur(session);
  moteur.abandonner();
  assert.equal(moteur.etat, ETATS.abandonnee);
  const correction = moteur.correction();
  assert.equal(correction.omises, 3);
});

test('la feuille de correction compte les bonnes, mauvaises et omises', () => {
  const session = creerSession(composition(questions), { id: 's14' });
  const moteur = creerMoteur(session);
  moteur.repondre([0]);
  moteur.suivant();
  moteur.repondre([1]);
  const correction = moteur.correction();
  assert.equal(correction.score, 1);
  assert.equal(correction.maximum, 3);
  assert.equal(correction.omises, 1);
  assert.equal(correction.faux, 1);
  assert.equal(correction.pourcentage, 33);
});

test('les trois mentions et leurs seuils sont conservés', () => {
  assert.match(mentionPour(0.8).texte, /Excellent/);
  assert.match(mentionPour(0.5).texte, /Bon travail/);
  assert.match(mentionPour(0.49).texte, /Courage/);
});

test('questionsRatees renvoie les identifiants des questions non justes', () => {
  const session = creerSession(composition(questions), { id: 's15' });
  const moteur = creerMoteur(session);
  moteur.repondre([0]);
  moteur.suivant();
  moteur.repondre([0]);
  const correction = moteur.correction();
  assert.deepEqual(questionsRatees(correction), ['Q-0002', 'Q-0003']);
});

test('estJuste compare des ensembles de propositions', () => {
  assert.equal(estJuste({ reponses_correctes: [1, 3] }, [3, 1]), true);
  assert.equal(estJuste({ reponses_correctes: [1, 3] }, [1]), false);
  assert.equal(estJuste({ reponses_correctes: [1, 3] }, [1, 2, 3]), false);
});

test('corrigerSession sur une session vide ne lève pas d’erreur', () => {
  const correction = corrigerSession({ id: 'vide', questions: [], reponses: [] });
  assert.equal(correction.score, 0);
  assert.equal(correction.maximum, 0);
  assert.equal(correction.pourcentage, 0);
});

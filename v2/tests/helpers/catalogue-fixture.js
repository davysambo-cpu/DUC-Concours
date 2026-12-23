/**
 * catalogue-fixture.js — Catalogue réduit et déterministe.
 *
 * 60 questions couvrant :
 * - les types `single` et `multiple` ;
 * - les trois niveaux de difficulté ;
 * - des questions avec et sans références ;
 * - tous les domaines ;
 * - les cas limites (énoncé long, explication longue, propositions de
 *   longueurs très inégales).
 *
 * Les tests ne dépendent **pas** du catalogue de production pour tester la
 * logique : ils utilisent cette fixture.
 */

import { encoderBase64, encoderIndex } from '../../src/core/base64.js';

/** Domaines de la fixture. */
export const DOMAINES = Object.freeze([
  'mathematiques',
  'physique',
  'chimie',
  'biologie',
  'svt',
  'culture_generale',
  'burkina_faso',
]);

/** Thèmes par domaine. */
export const THEMES = Object.freeze({
  mathematiques: ['algebre', 'geometrie', 'calcul_integral'],
  physique: ['mecanique', 'electricite'],
  chimie: ['acides_bases', 'oxydoreduction'],
  biologie: ['genetique', 'cellule'],
  svt: ['ecosystemes'],
  culture_generale: ['aes', 'psychotechnique', 'actualite', 'logique'],
  burkina_faso: ['histoire', 'geographie'],
});

/** Genres de questions. */
export const GENRES = Object.freeze(['single', 'multiple']);

/** Niveaux de difficulté. */
export const DIFFICULTES = Object.freeze(['facile', 'moyen', 'difficile']);

/** Crée une question de fixture. */
export function creerQuestion(options = {}) {
  const index = options.index ?? 1;
  const reponses = options.reponses ?? [0];
  return {
    id: options.id ?? `FIX-${options.domaine ?? 'mathematiques'}-${String(index).padStart(4, '0')}`,
    domaine: options.domaine ?? 'mathematiques',
    theme: options.theme ?? 'algebre',
    matiere: (options.domaine ?? 'mathematiques').replace(/_/g, ' '),
    statut: options.statut ?? 'publie',
    difficulte: options.difficulte ?? DIFFICULTES[index % 3],
    question: options.question ?? `Question de fixture numéro ${index} ?`,
    options: options.options ?? ['Option A', 'Option B', 'Option C', 'Option D'],
    reponses_correctes: encoderIndex(reponses),
    explication: encoderBase64(options.explication ?? `Explication de la question ${index}.`),
    type: options.type ?? 'single',
    version: 1,
    references: options.references ?? [],
    date_creation: '2026-01-01T00:00:00.000Z',
    date_derniere_modification: '2026-01-01T00:00:00.000Z',
  };
}

/** Question dont l'énoncé est très long. */
export function questionEnonceLong(index = 1) {
  return creerQuestion({
    index,
    question: `Dans le cadre de la préparation ${'au concours blanc '.repeat(40)}quelle est la réponse ?`,
  });
}

/** Question dont l'explication est très longue. */
export function questionExplicationLongue(index = 1) {
  return creerQuestion({
    index,
    explication: `Développement détaillé ${'avec de nombreuses étapes '.repeat(40)}final.`,
  });
}

/** Question dont les propositions ont des longueurs très inégales. */
export function questionPropositionsInegales(index = 1) {
  return creerQuestion({
    index,
    options: ['A', 'B', 'C', 'D'.repeat(120)],
  });
}

/** Question à réponses multiples. */
export function questionMultiple(index = 1, domaine = 'mathematiques') {
  return creerQuestion({
    index,
    domaine,
    type: 'multiple',
    reponses: [0, 2],
  });
}

/**
 * Construit la fixture complète : 60 questions réparties sur tous les
 * domaines.
 */
export function catalogueFixture(options = {}) {
  const questions = [];
  let index = 1;
  for (const domaine of DOMAINES) {
    const themes = THEMES[domaine];
    for (let i = 0; i < 8; i += 1) {
      const theme = themes[i % themes.length];
      const type = i % 4 === 3 ? 'multiple' : 'single';
      questions.push(
        creerQuestion({
          index,
          domaine,
          theme,
          type,
          reponses: type === 'multiple' ? [0, 2] : [i % 4],
          difficulte: DIFFICULTES[i % 3],
          references: i % 3 === 0 ? [{ source: 'Manuel', page: '12' }] : [],
          question: `Question ${index} — ${domaine} / ${theme} ?`,
          explication: `Explication ${index}.`,
        }),
      );
      index += 1;
    }
  }
  // Cas limites.
  questions.push(questionEnonceLong(index));
  questions.push(questionExplicationLongue(index + 1));
  questions.push(questionPropositionsInegales(index + 2));
  questions.push({ ...creerQuestion({ index: index + 3, statut: 'suspendu' }) });
  return options.questions ?? questions;
}

/** Fixture par domaine, pour les tests de moteur de tirage. */
export function domainesFixture(options = {}) {
  const questions = catalogueFixture(options);
  const domaines = {};
  for (const question of questions) {
    if (!domaines[question.domaine]) domaines[question.domaine] = [];
    domaines[question.domaine].push(question);
  }
  return domaines;
}

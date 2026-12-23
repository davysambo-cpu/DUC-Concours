/**
 * test-statistiques.test.js — Leitner, couverture, série active,
 * recommandations.
 *
 * Exigences couvertes : DUC-V2-135 à DUC-V2-144, DUC-V2-253 à DUC-V2-256.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  BOITES_LEITNER,
  appliquerReponse,
  couverture,
  prochaineRevue,
  questionsJamaisVues,
  serieActive,
  statistiquesParDomaine,
  statistiquesParTheme,
} from '../src/base-locale/statistiques.js';
import {
  classerThemes,
  evolutionScores,
  prioriteTheme,
  selectionnerRevisions,
  tauxMaitrise,
} from '../src/metier/recommandations.js';
import { creerBaseMemoire } from '../src/base-locale/db.js';
import { progression, quotaSession, repriseAutorisee } from '../src/base-locale/progression.js';

test('une bonne réponse fait monter la boîte de Leitner', () => {
  const statistique = appliquerReponse(null, true);
  assert.equal(statistique.box, 1);
  assert.equal(statistique.vues, 1);
  assert.equal(statistique.reussies, 1);
});

test('une mauvaise réponse ramène la boîte à zéro', () => {
  const statistique = appliquerReponse({ box: 4, vues: 5, reussies: 4 }, false);
  assert.equal(statistique.box, 0);
  assert.equal(statistique.vues, 6);
  assert.equal(statistique.reussies, 4);
});

test('la boîte de Leitner ne dépasse pas la dernière', () => {
  let statistique = null;
  for (let i = 0; i < 20; i += 1) statistique = appliquerReponse(statistique, true);
  assert.equal(statistique.box, BOITES_LEITNER.length - 1);
});

test('la prochaine revue est calculée depuis la boîte', () => {
  const maintenant = 1_700_000_000_000;
  const revue = prochaineRevue({ box: 2 }, maintenant);
  assert.equal(revue - maintenant, BOITES_LEITNER[2] * 24 * 3600 * 1000);
});

test('la couverture d’un domaine est un ratio entre 0 et 1', async () => {
  const base = await creerBaseMemoire({
    tables: {
      questions: [
        { id: 'Q1', domaine: 'math', statut: 'publie' },
        { id: 'Q2', domaine: 'math', statut: 'publie' },
        { id: 'Q3', domaine: 'math', statut: 'publie' },
        { id: 'Q4', domaine: 'math', statut: 'publie' },
      ],
      stats_par_question: [
        { id: 'Q1', domaine: 'math', theme: 't', vues: 1, reussies: 1 },
        { id: 'Q2', domaine: 'math', theme: 't', vues: 1, reussies: 0 },
      ],
    },
  });
  const resultat = await couverture(base, 'math');
  assert.equal(resultat.total, 4);
  assert.equal(resultat.couvertes, 2);
  assert.equal(resultat.ratio, 0.5);
});

test('les questions jamais vues sont listées', async () => {
  const base = await creerBaseMemoire({
    tables: {
      questions: [
        { id: 'Q1', domaine: 'math', statut: 'publie' },
        { id: 'Q2', domaine: 'math', statut: 'publie' },
      ],
      stats_par_question: [{ id: 'Q1', domaine: 'math', theme: 't', vues: 1, reussies: 1 }],
    },
  });
  const jamais = await questionsJamaisVues(base, 'math');
  assert.deepEqual(jamais.map((q) => q.id), ['Q2']);
});

test('les statistiques sont agrégées par thème et par domaine', async () => {
  const base = await creerBaseMemoire({
    tables: {
      stats_par_question: [
        { id: 'Q1', domaine: 'math', theme: 'algebre', vues: 2, reussies: 1 },
        { id: 'Q2', domaine: 'math', theme: 'algebre', vues: 2, reussies: 2 },
        { id: 'Q3', domaine: 'physique', theme: 'mecanique', vues: 1, reussies: 0 },
      ],
    },
  });
  const parTheme = await statistiquesParTheme(base);
  assert.equal(parTheme.algebre.vues, 4);
  assert.equal(parTheme.algebre.reussies, 3);
  const parDomaine = await statistiquesParDomaine(base);
  assert.equal(parDomaine.math.vues, 4);
  assert.equal(parDomaine.physique.vues, 1);
});

test('la série active compte les sessions réussies consécutives', async () => {
  const base = await creerBaseMemoire({
    tables: {
      exam_sessions: [
        { id: 1, date_passage: '2026-03-03', etat: 'terminee', score_total: 9, total_questions: 10 },
        { id: 2, date_passage: '2026-03-02', etat: 'terminee', score_total: 8, total_questions: 10 },
        { id: 3, date_passage: '2026-03-01', etat: 'terminee', score_total: 2, total_questions: 10 },
      ],
    },
  });
  assert.equal(await serieActive(base), 2);
});

test('la priorité d’un thème augmente avec son taux d’échec', () => {
  const bonne = prioriteTheme({ vues: 10, reussies: 10 });
  const mauvaise = prioriteTheme({ vues: 10, reussies: 0 });
  assert.ok(mauvaise > bonne);
});

test('le classement des thèmes est trié par priorité décroissante', () => {
  const classement = classerThemes({
    a: { vues: 10, reussies: 10 },
    b: { vues: 10, reussies: 0 },
    c: { vues: 5, reussies: 1 },
  });
  assert.equal(classement[0].theme, 'b');
  assert.equal(classement.at(-1).theme, 'a');
});

test('le taux de maîtrise global est la proportion de bonnes réponses', () => {
  assert.equal(tauxMaitrise({ a: { vues: 4, reussies: 2 } }), 0.5);
  assert.equal(tauxMaitrise({}), 0);
});

test('l’évolution des scores distingue progression, régression et stabilité', () => {
  assert.equal(evolutionScores([{ pourcentage: 50 }, { pourcentage: 70 }]).tendance, 'progression');
  assert.equal(evolutionScores([{ pourcentage: 70 }, { pourcentage: 40 }]).tendance, 'regression');
  assert.equal(evolutionScores([{ pourcentage: 60 }, { pourcentage: 61 }]).tendance, 'stable');
  assert.equal(evolutionScores([]).variation, 0);
});

test('la sélection de révision propose d’abord les questions jamais vues', () => {
  const selection = selectionnerRevisions(
    {
      A: { vues: 0, reussies: 0 },
      B: { vues: 5, reussies: 0 },
      C: { vues: 5, reussies: 5 },
    },
    10,
  );
  assert.equal(selection[0], 'A');
  assert.ok(selection.includes('B'));
  assert.ok(!selection.includes('C'));
});

test('la progression globale mesure la couverture du catalogue', () => {
  const resultat = progression(
    [
      { id: 'Q1', statut: 'publie' },
      { id: 'Q2', statut: 'publie' },
      { id: 'Q3', statut: 'suspendu' },
    ],
    [{ id: 'Q1' }],
  );
  assert.equal(resultat.total, 2);
  assert.equal(resultat.couvertes, 1);
  assert.equal(resultat.ratio, 0.5);
});

test('le quota de session est borné', () => {
  assert.equal(quotaSession(10), 10);
  assert.equal(quotaSession(1000), 200);
  assert.equal(quotaSession(0), 1);
});

test('la reprise exclut le mode « concours blanc »', () => {
  assert.equal(repriseAutorisee('concours_blanc'), false);
  assert.equal(repriseAutorisee('entrainement'), true);
});

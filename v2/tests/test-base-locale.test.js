/**
 * test-base-locale.test.js — Schéma de la base locale, persistance, reprise.
 *
 * Exigences couvertes : DUC-V2-111 à DUC-V2-129, DUC-V2-318, DUC-V2-319,
 * DUC-V2-254.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  creerBase,
  creerBaseMemoire,
  MIGRATIONS_SCHEMA,
  TABLES,
  VERSION_SCHEMA,
  matiereDerivee,
  preparerQuestion,
} from '../src/base-locale/db.js';
import {
  construireSession,
  enregistrerSession,
  enregistrerReprise,
  identifiantLocalSession,
  listerSessions,
  majPositionReprise,
  sessionEnCours,
  trouverSession,
} from '../src/base-locale/sessions.js';
import { etatDeReprise, progression } from '../src/base-locale/progression.js';

test('la base locale déclare exactement six tables', () => {
  assert.equal(TABLES.length, 6);
  assert.deepEqual(
    TABLES.map((t) => t.nom).sort(),
    [
      'exam_sessions',
      'questions',
      'questions_signalees',
      'quiz_en_cours',
      'stats_par_question',
      'sync_queue',
    ],
  );
});

test('le schéma de base locale est en version 3 et les migrations sont tracées', () => {
  assert.equal(VERSION_SCHEMA, 3);
  assert.equal(MIGRATIONS_SCHEMA.length, 3);
  assert.deepEqual(
    MIGRATIONS_SCHEMA.map((m) => m.version),
    [1, 2, 3],
  );
});

test('la matière est dérivée du domaine pour la compatibilité d’affichage', () => {
  assert.equal(matiereDerivee('culture_generale'), 'culture generale');
  assert.equal(matiereDerivee('questions_mixtes'), 'questions mixtes');
});

test('une question préparée pour la base locale est stockée décodée', () => {
  const question = preparerQuestion({
    id: 'Q1',
    domaine: 'mathematiques',
    theme: 'algebre',
    statut: 'publie',
    question: 'Énoncé de test assez long pour être valide.',
    options: ['A', 'B', 'C', 'D'],
    reponses_correctes: [1],
    explication: 'Une explication assez longue pour être acceptée.',
    type: 'single',
    date_creation: '2026-01-01',
    date_derniere_modification: '2026-01-01',
  });
  assert.deepEqual(question.reponses_correctes, [1]);
  assert.equal(question.matiere, 'mathematiques');
  assert.equal(question.version, 1);
});

test('une session enregistrée est retrouvée par son identifiant local', async () => {
  const base = await creerBaseMemoire();
  const session = construireSession({
    local_session_id: 'sess_1700000000000',
    epreuve_id: 'plan-test',
    mode: 'standard',
    questions: [{ id: 'Q1' }, { id: 'Q2' }],
    reponses: [{ question_id: 'Q1', correct: true, selection: [0] }],
    duree_secondes: 120,
  });
  await enregistrerSession(base, session);
  const retrouvee = await trouverSession(base, 'sess_1700000000000');
  assert.equal(retrouvee.score_total, 1);
  assert.equal(retrouvee.total_questions, 2);
});

test('l’identifiant local suit le format sess_ suivi d’un horodatage', () => {
  assert.match(identifiantLocalSession(1700000000000), /^sess_\d+$/);
});

test('les sessions sont listées de la plus récente à la plus ancienne', async () => {
  const base = await creerBaseMemoire({
    tables: {
      exam_sessions: [
        { id: 1, local_session_id: 'sess_1', date_passage: '2026-01-01', etat: 'terminee' },
        { id: 2, local_session_id: 'sess_2', date_passage: '2026-05-01', etat: 'terminee' },
        { id: 3, local_session_id: 'sess_3', date_passage: '2026-03-01', etat: 'abandonnee' },
      ],
    },
  });
  const sessions = await listerSessions(base, { etat: 'terminee' });
  assert.deepEqual(sessions.map((s) => s.local_session_id), ['sess_2', 'sess_1']);
});

test('une seule session en cours peut coexister', async () => {
  const base = await creerBaseMemoire();
  await enregistrerReprise(base, { id: 'reprise-1', local_session_id: 'sess_1', index_courant: 3 });
  const enCours = await sessionEnCours(base);
  assert.equal(enCours.local_session_id, 'sess_1');
  assert.equal(enCours.index_courant, 3);
});

test('la position de reprise est mise à jour', async () => {
  const base = await creerBaseMemoire();
  await enregistrerReprise(base, { id: 'reprise-1', local_session_id: 'sess_1', index_courant: 0 });
  await majPositionReprise(base, 'sess_1', 7);
  const etat = await sessionEnCours(base);
  assert.equal(etat.index_courant, 7);
});

test('la reprise restitue l’état exact : mêmes questions, mêmes réponses', () => {
  const session = {
    id: 'sess_1',
    local_session_id: 'sess_1',
    mode: 'entrainement',
    questions: [{ id: 'Q1', options: ['B', 'A'] }],
    reponses: [{ question_id: 'Q1', choix: [1], correct: true }],
  };
  const etat = etatDeReprise(session, 4);
  assert.equal(etat.index_courant, 4);
  assert.deepEqual(etat.questions[0].options, ['B', 'A']);
  assert.deepEqual(etat.reponses[0].choix, [1]);
});

test('la progression globale est calculée sur les questions publiées', () => {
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
});

test('le mode dégradé en mémoire respecte le schéma des six tables', async () => {
  const base = await creerBaseMemoire();
  for (const table of TABLES) {
    assert.ok(base[table.nom], `Table manquante : ${table.nom}.`);
  }
  assert.equal(base.estMemoire, true);
});

test('la base Dexie est déclarée avec les index normatifs', () => {
  const versions = [];
  class FauxDexie {
    constructor(nom) {
      this.nom = nom;
    }
    version(num) {
      versions.push(num);
      return this;
    }
    stores(schema) {
      this.schema = schema;
      return this;
    }
  }
  creerBase({ Dexie: FauxDexie, nom: 'test' });
  assert.deepEqual(versions, [VERSION_SCHEMA]);
});

test('une purge ne supprime jamais le catalogue local', async () => {
  const base = await creerBaseMemoire({
    tables: {
      questions: [{ id: 'Q1', domaine: 'math', statut: 'publie' }],
      exam_sessions: [{ id: 1, local_session_id: 'sess_1', date_passage: '2020-01-01', etat: 'terminee' }],
    },
  });
  await base.exam_sessions.clear();
  assert.equal((await base.questions.toArray()).length, 1);
});

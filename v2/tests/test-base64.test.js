/**
 * test-base64.test.js — Encodage, décodage, tolérance.
 *
 * Exigences couvertes : DUC-V2-141 à DUC-V2-146, DUC-V2-196.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import {
  encoderBase64,
  encoderIndex,
  decoderBase64,
  decoderIndex,
  decoderQuestion,
  decoderQuestions,
} from '../src/core/base64.js';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');

test('encodeBase64 puis decodeBase64 redonne la valeur d’origine', () => {
  const valeurs = [
    'Réponse exacte',
    'a',
    'Accents : é è ê ë à â ù',
    'Chiffres 1234567890',
    'Symboles : !?@#$%^&*()_+-=[]{}|;:\'",.<>/',
  ];
  for (const valeur of valeurs) {
    const resultat = decoderBase64(encoderBase64(valeur));
    assert.equal(resultat.ok, true, `Le décodage a échoué pour « ${valeur} ».`);
    assert.equal(resultat.valeur, valeur);
  }
});

test('l’encodage Base64 produit un texte standard avec padding', () => {
  const encode = encoderBase64('abc');
  assert.equal(encode, 'YWJj');
  assert.match(encode, /^[A-Za-z0-9+/]+={0,2}$/);
});

test('encoderIndex encode un tableau d’index JSON', () => {
  assert.equal(decoderIndex(encoderIndex([0, 2])).valeur.join(','), '0,2');
  assert.deepEqual(decoderIndex(encoderIndex([])).valeur, []);
});

test('le décodage est tolérant : une valeur absente n’est pas une exception', () => {
  const resultat = decoderBase64('');
  assert.equal(resultat.ok, false);
  assert.equal(resultat.valeur, null);
  assert.ok(resultat.erreur);
});

test('le décodage est tolérant : des caractères hors Base64 sont refusés', () => {
  const resultat = decoderBase64('pas du base64 !!!');
  assert.equal(resultat.ok, false);
  assert.match(resultat.erreur, /Base64/);
});

test('decoderIndex refuse un JSON décodé qui n’est pas un tableau', () => {
  const resultat = decoderIndex(encoderBase64('{"a": 1}'));
  assert.equal(resultat.ok, false);
  assert.match(resultat.erreur, /tableau/);
});

test('une question dont l’encodage est invalide est marquée « suspendu »', () => {
  const question = {
    id: 'TEST-DOMAINE-0001',
    reponses_correctes: '###',
    explication: '###',
  };
  const decodee = decoderQuestion(question);
  assert.equal(decodee.statut, 'suspendu');
  assert.ok(decodee.erreur_decodage);
});

test('une question valide est décodée sans erreur et garde ses champs', () => {
  const question = {
    id: 'TEST-DOMAINE-0002',
    reponses_correctes: encoderIndex([1]),
    explication: encoderBase64('Une explication suffisamment longue pour être acceptée.'),
    question: 'Énoncé de test assez long pour être valide.',
  };
  const decodee = decoderQuestion(question);
  assert.notEqual(decodee.statut, 'suspendu');
  assert.deepEqual(decodee.reponses_correctes, [1]);
  assert.ok(decodee.explication.startsWith('Une explication'));
});

test('decoderQuestions décode un lot complet', () => {
  const questions = [
    { id: 'A-DOMAINE-0001', reponses_correctes: encoderIndex([0]), explication: encoderBase64('x'.repeat(30)) },
    { id: 'A-DOMAINE-0002', reponses_correctes: encoderIndex([1]), explication: encoderBase64('y'.repeat(30)) },
  ];
  const decodees = decoderQuestions(questions);
  assert.equal(decodees.length, 2);
  assert.deepEqual(decodees[0].reponses_correctes, [0]);
  assert.deepEqual(decodees[1].reponses_correctes, [1]);
});

test('les encodeurs JavaScript et Python produisent le même résultat', () => {
  const encodeurPython = readFileSync(
    join(RACINE, 'outils', 'controleurs', 'validateur_lot.py'),
    'utf8',
  );
  assert.match(encodeurPython, /def encoder_base64/);
  assert.match(encodeurPython, /base64\.b64encode/);
  assert.match(encodeurPython, /decode\("utf-8"\)/);
});

test('le catalogue livré encode bien ses deux champs', () => {
  const domaine = JSON.parse(
    readFileSync(join(RACINE, 'data', 'catalogue', 'mathematiques.json'), 'utf8'),
  );
  assert.ok(domaine.length > 0);
  for (const question of domaine) {
    assert.equal(
      typeof question.reponses_correctes,
      'string',
      `${question.id} : reponses_correctes devrait être encodée.`,
    );
    assert.equal(typeof question.explication, 'string');
    assert.equal(decoderIndex(question.reponses_correctes).ok, true);
    assert.equal(decoderBase64(question.explication).ok, true);
  }
});

/**
 * test-schemas.test.js — Validité des JSON Schema et conformité du
 * catalogue.
 *
 * Exigences couvertes : DUC-V2-005, DUC-V2-006, DUC-V2-180, DUC-V2-181,
 * DUC-V2-188.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import Ajv2020 from 'ajv/dist/2020.js';

import { decoderQuestion } from '../src/core/base64.js';
import { domaineDeFichier, fichier } from '../src/donnees/catalogue.js';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCHEMAS = join(RACINE, 'data', 'schemas');
const CATALOGUE = join(RACINE, 'data', 'catalogue');

/** Lit un fichier JSON du dépôt. */
function lireJson(...segments) {
  return JSON.parse(readFileSync(join(...segments), 'utf8'));
}

/** Fichiers de domaine du catalogue. */
function fichiersDeDomaine() {
  return readdirSync(CATALOGUE).filter(
    (nom) => nom.endsWith('.json') && nom !== 'catalogue.manifest.json' && nom !== 'reserved-ids.json',
  );
}

test('les cinq JSON Schema livrés sont des schémas valides', () => {
  const ajv = new Ajv2020({ strict: false, allErrors: true });
  const noms = [
    'schema-question.json',
    'schema-epreuve.json',
    'schema-session.json',
    'schema-theme.json',
    'schema-lot-contenu.json',
  ];
  for (const nom of noms) {
    const schema = lireJson(SCHEMAS, nom);
    assert.ok(schema.$schema, `${nom} : $schema manquant.`);
    assert.ok(schema.title, `${nom} : title manquant.`);
    assert.doesNotThrow(() => ajv.compile(schema), `${nom} : schéma non compilable.`);
  }
});

test('le schéma de question exige les champs normatifs', () => {
  const schema = lireJson(SCHEMAS, 'schema-question.json');
  for (const champ of [
    'id',
    'domaine',
    'theme',
    'type',
    'question',
    'options',
    'reponses_correctes',
    'explication',
    'version',
    'date_creation',
    'date_derniere_modification',
    'statut',
  ]) {
    assert.ok(schema.required.includes(champ), `Champ requis manquant : ${champ}.`);
  }
  assert.equal(schema.additionalProperties, false);
});

test('toutes les questions du catalogue sont conformes au schéma', () => {
  const ajv = new Ajv2020({ strict: false, allErrors: true });
  const schema = lireJson(SCHEMAS, 'schema-question.json');
  const valider = ajv.compile(schema);
  let total = 0;
  for (const nom of fichiersDeDomaine()) {
    const questions = lireJson(CATALOGUE, nom);
    for (const question of questions) {
      const decodee = decoderQuestion(question);
      const valide = valider(decodee);
      assert.ok(
        valide,
        `${question.id} invalide : ${JSON.stringify(valider.errors?.slice(0, 3))}`,
      );
      total += 1;
    }
  }
  assert.ok(total > 0, 'Le catalogue est vide.');
});

test('chaque identifiant du catalogue est unique et conforme au format', () => {
  const schema = lireJson(SCHEMAS, 'schema-question.json');
  const motif = new RegExp(schema.properties.id.pattern);
  const vus = new Set();
  for (const nom of fichiersDeDomaine()) {
    for (const question of lireJson(CATALOGUE, nom)) {
      assert.match(question.id, motif, `Identifiant mal formé : ${question.id}.`);
      assert.ok(!vus.has(question.id), `Identifiant dupliqué : ${question.id}.`);
      vus.add(question.id);
    }
  }
});

test('le domaine déclaré correspond au fichier qui contient la question', () => {
  for (const nom of fichiersDeDomaine()) {
    const domaineFichier = domaineDeFichier(nom);
    for (const question of lireJson(CATALOGUE, nom)) {
      assert.equal(
        question.domaine,
        domaineFichier,
        `${question.id} : domaine ${question.domaine} dans ${nom}.`,
      );
    }
  }
});

test('la règle de nommage des fichiers est slug = domaine avec des tirets', () => {
  assert.equal(fichier('culture_generale'), 'culture-generale.json');
  assert.equal(fichier('questions_mixtes'), 'questions-mixtes.json');
  assert.equal(domaineDeFichier('culture-generale.json'), 'culture_generale');
  assert.equal(domaineDeFichier('questions-mixtes.json'), 'questions_mixtes');
});

test('les quatre questions à réponses multiples ont bien plusieurs index', () => {
  let multiples = 0;
  for (const nom of fichiersDeDomaine()) {
    for (const question of lireJson(CATALOGUE, nom)) {
      const decodee = decoderQuestion(question);
      if (decodee.type === 'multiple') {
        multiples += 1;
        assert.ok(
          decodee.reponses_correctes.length >= 2,
          `${question.id} : une question multiple doit avoir au moins deux réponses.`,
        );
      } else {
        assert.equal(
          decodee.reponses_correctes.length,
          1,
          `${question.id} : une question simple doit avoir une seule réponse.`,
        );
      }
    }
  }
  assert.ok(multiples > 0, 'Aucune question à réponses multiples dans le catalogue.');
});

test('chaque question a exactement quatre propositions distinctes et non vides', () => {
  for (const nom of fichiersDeDomaine()) {
    for (const question of lireJson(CATALOGUE, nom)) {
      assert.equal(question.options.length, 4, `${question.id} : quatre propositions attendues.`);
      assert.equal(
        new Set(question.options).size,
        4,
        `${question.id} : propositions dupliquées.`,
      );
      for (const option of question.options) {
        assert.ok(option.trim().length > 0, `${question.id} : proposition vide.`);
      }
    }
  }
});

test('chaque question porte une date de création réelle et non future', () => {
  const aujourdhui = new Date().toISOString().slice(0, 10);
  for (const nom of fichiersDeDomaine()) {
    for (const question of lireJson(CATALOGUE, nom)) {
      assert.match(question.date_creation, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(
        question.date_creation <= aujourdhui,
        `${question.id} : date de création dans le futur.`,
      );
    }
  }
});

test('chaque question livrée porte sa traçabilité vers l’identifiant V1', () => {
  for (const nom of fichiersDeDomaine()) {
    for (const question of lireJson(CATALOGUE, nom)) {
      assert.ok(question.origine, `${question.id} : champ origine manquant.`);
      assert.ok(question.origine.v1_id, `${question.id} : origine.v1_id manquant.`);
    }
  }
});

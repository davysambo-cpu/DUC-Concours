/**
 * test-catalogue.test.js — Cohérence du manifeste et du catalogue livré.
 *
 * Exigences couvertes : DUC-V2-179, DUC-V2-182, DUC-V2-190, DUC-V2-193,
 * DUC-V2-015, DUC-V2-192.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { decoderQuestions } from '../src/core/base64.js';
import { creerCatalogue, domaineDeFichier } from '../src/donnees/catalogue.js';
import { construireIndex, publiees } from '../src/donnees/questions.js';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const CATALOGUE = join(RACINE, 'data', 'catalogue');

function lireJson(...segments) {
  return JSON.parse(readFileSync(join(...segments), 'utf8'));
}

function fichiersDeDomaine() {
  return readdirSync(CATALOGUE).filter(
    (nom) => nom.endsWith('.json') && nom !== 'catalogue.manifest.json' && nom !== 'reserved-ids.json',
  );
}

const manifeste = lireJson(CATALOGUE, 'catalogue.manifest.json');

test('le manifeste déclare quinze domaines et un compte de questions', () => {
  assert.equal(manifeste.domaines.length, 15);
  assert.equal(
    manifeste.nombre_questions,
    manifeste.domaines.reduce((total, d) => total + d.nombre, 0),
  );
  assert.ok(manifeste.nombre_questions >= 1000);
});

test('le manifeste suit le semver', () => {
  assert.match(manifeste.version, /^\d+\.\d+\.\d+$/);
});

test('chaque fichier de domaine du dépôt est déclaré dans le manifeste', () => {
  const declares = new Set(manifeste.domaines.map((d) => d.fichier));
  for (const nom of fichiersDeDomaine()) {
    assert.ok(declares.has(nom), `${nom} absent du manifeste.`);
  }
  assert.equal(declares.size, fichiersDeDomaine().length);
});

test('le compte de questions du manifeste correspond au contenu des fichiers', () => {
  for (const entree of manifeste.domaines) {
    const questions = lireJson(CATALOGUE, entree.fichier);
    assert.equal(
      questions.length,
      entree.nombre,
      `${entree.fichier} : ${questions.length} questions, manifeste ${entree.nombre}.`,
    );
  }
});

test('l’empreinte de chaque domaine correspond au contenu du fichier', () => {
  for (const entree of manifeste.domaines) {
    const brut = readFileSync(join(CATALOGUE, entree.fichier));
    const empreinte = `sha256:${createHash('sha256').update(brut).digest('hex')}`;
    assert.equal(empreinte, entree.empreinte, `${entree.fichier} : empreinte fausse.`);
  }
});

test('la distribution des bonnes réponses est équilibrée', () => {
  const compte = [0, 0, 0, 0];
  let total = 0;
  for (const nom of fichiersDeDomaine()) {
    for (const question of decoderQuestions(lireJson(CATALOGUE, nom))) {
      // Règle normative : la distribution porte sur la **première** bonne
      // réponse de chaque question (une question à réponses multiples
      // compte une fois).
      const premier = question.reponses_correctes[0];
      compte[premier] += 1;
      total += 1;
    }
  }
  const ecart = Math.max(...compte) - Math.min(...compte);
  const tolerance = (total / 1000) * 1;
  assert.ok(
    ecart <= tolerance,
    `Écart de ${ecart} entre les index de bonnes réponses (tolérance ${tolerance}).`,
  );
});

test('les quatre index de bonne réponse sont tous représentés', () => {
  const vus = new Set();
  for (const nom of fichiersDeDomaine()) {
    for (const question of decoderQuestions(lireJson(CATALOGUE, nom))) {
      for (const index of question.reponses_correctes) vus.add(index);
    }
  }
  assert.deepEqual([...vus].sort(), [0, 1, 2, 3]);
});

test('aucun doublon de contenu exact n’existe dans un domaine', () => {
  const normaliser = (texte) =>
    String(texte ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  for (const nom of fichiersDeDomaine()) {
    const vus = new Set();
    for (const question of lireJson(CATALOGUE, nom)) {
      const cle = normaliser(question.question);
      assert.ok(!vus.has(cle), `${nom} : doublon exact — ${question.id}.`);
      vus.add(cle);
    }
  }
});

test('le manifeste peut être lu et les domaines chargés un par un', async () => {
  const demandes = [];
  const catalogue = creerCatalogue({
    baseUrl: './',
    chargerJson: async (url) => {
      demandes.push(url);
      const nom = url.split('/').pop();
      if (nom === 'catalogue.manifest.json') return manifeste;
      try {
        return lireJson(CATALOGUE, nom);
      } catch {
        return null;
      }
    },
  });
  const lu = await catalogue.lireManifeste();
  assert.equal(lu.version, manifeste.version);
  await catalogue.chargerDomaine('mathematiques');
  assert.ok(demandes.some((url) => url.endsWith('mathematiques.json')));
});

test('un domaine en échec conserve la version locale sans empêcher le reste', async () => {
  const catalogue = creerCatalogue({
    baseUrl: './',
    chargerJson: async (url) => {
      const nom = url.split('/').pop();
      if (nom === 'catalogue.manifest.json') return manifeste;
      if (nom === 'mathematiques.json') return lireJson(CATALOGUE, nom);
      return null;
    },
    journal: () => {},
  });
  await catalogue.chargerDomaine('mathematiques');
  const echec = await catalogue.chargerDomaine('physique');
  assert.deepEqual(echec, []);
  const autres = await catalogue.chargerDomaine('chimie');
  assert.deepEqual(autres, []);
});

test('le catalogue est indexé par domaine et par thème', () => {
  const domaines = {};
  for (const nom of fichiersDeDomaine()) {
    domaines[domaineDeFichier(nom)] = decoderQuestions(lireJson(CATALOGUE, nom));
  }
  const index = construireIndex(domaines);
  assert.equal(index.toutes.length, manifeste.nombre_questions);
  assert.equal(index.parDomaine.size, 15);
  assert.ok(index.parTheme.size > 0);
  const publieesTotal = publiees(index.toutes).length;
  assert.equal(publieesTotal, manifeste.nombre_questions);
});

test('les identifiants réservés ne figurent pas dans le catalogue', () => {
  const reserves = lireJson(CATALOGUE, 'reserved-ids.json').reserves;
  const vus = new Set();
  for (const nom of fichiersDeDomaine()) {
    for (const question of lireJson(CATALOGUE, nom)) vus.add(question.id);
  }
  for (const reserve of reserves) {
    assert.ok(!vus.has(reserve.id), `${reserve.id} est à la fois publié et réservé.`);
    assert.ok(reserve.raison, `${reserve.id} : raison de retrait manquante.`);
  }
});

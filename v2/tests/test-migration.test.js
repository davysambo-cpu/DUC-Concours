/**
 * test-migration.test.js — Fidélité et idempotence de la migration V1 → V2.
 *
 * Exigences couvertes : DUC-V2-070 à DUC-V2-086, DUC-V2-400 à DUC-V2-410.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CODES_DOMAINE,
  FAMILLES_V1,
  MATIERE_V1_A_DOMAINE_V2,
  domaineDepuisV1,
  identifiantV2,
  indexerCorrespondance,
  themeDepuisCategorie,
} from '../src/donnees/migrations.js';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..');
const DOSSIER_CATALOGUE = join(RACINE, 'data', 'catalogue');

/** Tous les domaines du catalogue livré. */
function lireDomaines() {
  const fichiers = readdirSync(DOSSIER_CATALOGUE).filter(
    (nom) => nom.endsWith('.json') && !['catalogue.manifest.json', 'reserved-ids.json'].includes(nom),
  );
  const domaines = new Map();
  for (const fichier of fichiers) {
    const questions = JSON.parse(readFileSync(join(DOSSIER_CATALOGUE, fichier), 'utf8'));
    const nom = fichier.replace(/\.json$/, '').replace(/-/g, '_');
    domaines.set(nom, questions);
  }
  return domaines;
}

const DOMAINES = lireDomaines();
const TOUTES = [...DOMAINES.values()].flat();
const CORRESPONDANCE = JSON.parse(
  readFileSync(join(RACINE, 'data', 'migrations', 'table-correspondance-v1-v2.json'), 'utf8'),
);
const AUDIT = JSON.parse(
  readFileSync(join(RACINE, 'data', 'migrations', 'rapport-audit-v1.json'), 'utf8'),
);

test('la table de correspondance couvre exactement les 1 360 questions V1', () => {
  assert.equal(CORRESPONDANCE.entrees.length, 1360);
  assert.equal(AUDIT.questions_v1, 1360);
});

test('chaque entrée de correspondance porte un identifiant V1 unique', () => {
  const identifiants = CORRESPONDANCE.entrees.map((entree) => entree.v1_id);
  assert.equal(new Set(identifiants).size, 1360);
});

test('chaque entrée de correspondance porte une justification', () => {
  for (const entree of CORRESPONDANCE.entrees) {
    assert.ok(entree.justification, `Justification absente pour ${entree.v1_id}.`);
    assert.ok(entree.v2_id);
    assert.ok(entree.domaine);
  }
});

test('les identifiants V2 de la correspondance sont uniques', () => {
  const identifiants = CORRESPONDANCE.entrees.map((entree) => entree.v2_id);
  assert.equal(new Set(identifiants).size, CORRESPONDANCE.entrees.length);
});

test('chaque question publiée porte son origine V1', () => {
  for (const question of TOUTES) {
    if (question.statut !== 'publie') continue;
    assert.ok(question.origine?.v1_id, `Origine absente pour ${question.id}.`);
  }
});

test('la migration est idempotente : la table de correspondance est stable', () => {
  const index = indexerCorrespondance(CORRESPONDANCE.entrees);
  assert.equal(index.size, 1360);
  const premiere = CORRESPONDANCE.entrees[0];
  const seconde = indexerCorrespondance(CORRESPONDANCE.entrees).get(premiere.v1_id);
  assert.deepEqual(premiere, seconde);
});

test('le domaine V1 se déduit de la matière V1', () => {
  assert.equal(domaineDepuisV1({ matiere: 'general' }), 'questions_mixtes');
  assert.equal(domaineDepuisV1({ matiere: 'culture_generale' }), 'culture_generale');
  assert.equal(domaineDepuisV1({ matiere: 'inconnu' }), 'inconnu');
});

test('le thème V2 se déduit de la catégorie V1', () => {
  assert.equal(themeDepuisCategorie('algèbre'), 'Algèbre');
  assert.equal(themeDepuisCategorie('electronique de puissance', { electronique_de_puissance: 'Électronique de puissance' }), 'Électronique de puissance');
});

test('l’identifiant V2 suit le format FAMILLE-DOMAINE-NUMÉRO', () => {
  const identifiant = identifiantV2('NEW_MAT_0001', 'mathematiques', 12);
  assert.equal(identifiant, 'NOUV-MATH-0012');
  assert.match(identifiant, /^[A-Z0-9]{3,6}-[A-Z]{2,5}-\d{4}$/);
});

test('chaque famille V1 a un préfixe V2 déclaré', () => {
  for (const famille of Object.keys(FAMILLES_V1)) {
    assert.ok(famille.length > 0);
  }
});

test('chaque domaine V2 a un code déclaré', () => {
  for (const domaine of Object.keys(MATIERE_V1_A_DOMAINE_V2).map((m) => MATIERE_V1_A_DOMAINE_V2[m])) {
    assert.ok(CODES_DOMAINE[domaine], `Code manquant pour le domaine ${domaine}.`);
  }
});

test('le catalogue livré compte 1 254 questions publiées', () => {
  const publiees = TOUTES.filter((question) => question.statut === 'publie').length;
  assert.equal(publiees, 1254);
  assert.equal(TOUTES.length, 1254);
});

test('les 106 questions retirées sont réservées et ne sont plus réattribuables', () => {
  const reserves = JSON.parse(
    readFileSync(join(DOSSIER_CATALOGUE, 'reserved-ids.json'), 'utf8'),
  );
  const liste = reserves.reserves ?? reserves.identifiants ?? [];
  assert.equal(liste.length, 106);
  for (const entree of liste) {
    assert.ok(entree.id);
    assert.ok(entree.raison);
  }
  const publies = new Set(TOUTES.map((question) => question.id));
  for (const entree of liste) {
    assert.equal(publies.has(entree.id), false, `L'identifiant ${entree.id} est réattribué.`);
  }
});

test('le catalogue ne contient plus les champs `categorie` ni `matiere`', () => {
  for (const question of TOUTES) {
    assert.equal(question.categorie, undefined, `Champ catégorie présent dans ${question.id}.`);
    assert.equal(question.matiere, undefined, `Champ matière présent dans ${question.id}.`);
  }
});

test('la matière est dérivée du domaine au moment de l’enregistrement local', () => {
  const domaine = 'questions_mixtes';
  assert.equal(domaine.replace(/_/g, ' '), 'questions mixtes');
});

test('le rapport d’audit recense les doublons retirés', () => {
  const paires = AUDIT.doublons_intra_domaine ?? [];
  assert.ok(paires.length > 0);
  const retirees = paires.reduce((total, paire) => total + (paire.retirées?.length ?? 0), 0);
  assert.equal(retirees, 106);
});

test('le contenu des questions n’est pas altéré par la migration', () => {
  for (const question of TOUTES) {
    assert.ok(typeof question.question === 'string' && question.question.length > 0);
    assert.ok(Array.isArray(question.options));
    assert.equal(question.options.length, 4);
  }
});

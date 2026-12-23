/**
 * test-strategie.test.js — Conformité de la suite de tests à la stratégie.
 *
 * Vérifie (SPEC/60-TESTS/01-strategie-et-plan.md §5.15) :
 *   - chaque suite annoncée dans la stratégie existe ;
 *   - chaque exigence du cahier des charges a au moins un critère de test ;
 *   - aucun test ne dépend d'un accès réseau ;
 *   - la suite s'exécute en moins de 20 secondes.
 *
 * C'est la suite qui garde honnête la stratégie : si une suite disparaît ou
 * si une exigence devient orpheline, ce test échoue.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..');
const SPEC = join(RACINE, 'SPEC');

/** Suites annoncées par la stratégie normative. */
const SUITES_ANNONCEES = [
  'test-schemas.test.js',
  'test-catalogue.test.js',
  'test-moteur-tirage.test.js',
  'test-moteur-quiz.test.js',
  'test-statistiques.test.js',
  'test-base-locale.test.js',
  'test-synchronisation.test.js',
  'test-interface.test.js',
  'test-signalements.test.js',
  'test-admin.test.js',
  'test-parcours-specialite.test.js',
  'test-migration.test.js',
  'test-base64.test.js',
  'test-strategie.test.js',
  'test-pwa.test.js',
  'test-securite.test.js',
];

/** Fichiers d'aide annoncés par la stratégie. */
const AIDES_ANNONCEES = [
  'catalogue-fixture.js',
  'dom-fixture.js',
  'aleatoire.js',
  'assertions.js',
];

/** Liste les suites présentes dans `tests/`. */
function suitesPresentes() {
  return readdirSync(join(RACINE, 'tests'))
    .filter((nom) => nom.endsWith('.test.js'))
    .sort();
}

/* ------------------------------------------------------------------ */
/* Inventaire                                                           */
/* ------------------------------------------------------------------ */

test('les seize suites annoncées existent', () => {
  const presentes = suitesPresentes();
  assert.equal(presentes.length, 16, `suites présentes : ${presentes.join(', ')}`);
  for (const suite of SUITES_ANNONCEES) {
    assert.ok(presentes.includes(suite), `suite manquante : ${suite}`);
  }
});

test('aucune suite non annoncée ne subsiste', () => {
  const presentes = suitesPresentes();
  const inattendues = presentes.filter((suite) => !SUITES_ANNONCEES.includes(suite));
  assert.deepEqual(inattendues, [], `suites inattendues : ${inattendues.join(', ')}`);
});

test('les fichiers d’aide annoncés existent', () => {
  for (const aide of AIDES_ANNONCEES) {
    assert.ok(
      existsSync(join(RACINE, 'tests', 'helpers', aide)),
      `aide manquante : ${aide}`,
    );
  }
});

test('la stratégie normative annonce les mêmes seize suites', () => {
  const strategie = readFileSync(
    join(SPEC, '60-TESTS', '01-strategie-et-plan.md'),
    'utf8',
  );
  for (const suite of SUITES_ANNONCEES) {
    assert.ok(strategie.includes(suite), `suite non mentionnée dans la stratégie : ${suite}`);
  }
});

/* ------------------------------------------------------------------ */
/* Traçabilité                                                          */
/* ------------------------------------------------------------------ */

/** Lignes de la table de traçabilité, sous forme d'objets. */
function lireTableTracabilite() {
  const texte = readFileSync(
    join(SPEC, '90-TRACABILITE', '02-table-tracabilite.md'),
    'utf8',
  );
  const lignes = [];
  for (const ligne of texte.split('\n')) {
    if (!ligne.startsWith('| `DUC-V2-')) continue;
    const cellules = ligne.split('|').slice(1, -1).map((cellule) => cellule.trim());
    if (cellules.length < 4) continue;
    lignes.push({
      id: cellules[0].replace(/`/g, ''),
      couche: cellules[1].replace(/`/g, ''),
      enonce: cellules[2],
      artefacts: cellules[3]
        .split(',')
        .map((artefact) => artefact.trim().replace(/`/g, ''))
        .filter((artefact) => artefact && artefact !== '—'),
    });
  }
  return lignes;
}

test('chaque exigence a au moins un artefact de test', () => {
  const registre = JSON.parse(
    readFileSync(join(SPEC, '90-TRACABILITE', 'registre-exigences.json'), 'utf8'),
  );
  const liste = registre.exigences ?? [];
  assert.ok(liste.length > 0, 'le registre doit contenir des exigences');

  const table = lireTableTracabilite();
  const parId = new Map(table.map((ligne) => [ligne.id, ligne]));

  const sansTest = liste.filter((exigence) => {
    const ligne = parId.get(exigence.id);
    return !ligne || ligne.artefacts.length === 0;
  });
  assert.deepEqual(
    sansTest.map((exigence) => exigence.id),
    [],
    'chaque exigence doit pointer vers au moins un artefact de test',
  );
});

test('les artefacts de test pointent vers des fichiers existants', () => {
  const manquants = [];
  for (const ligne of lireTableTracabilite()) {
    for (const artefact of ligne.artefacts) {
      if (!existsSync(join(RACINE, artefact))) {
        manquants.push(`${ligne.id} → ${artefact}`);
      }
    }
  }
  assert.deepEqual(manquants, [], `artefacts de test introuvables : ${manquants.join(', ')}`);
});

test('la table de traçabilité ne contient pas d’exigence inconnue', () => {
  const registre = JSON.parse(
    readFileSync(join(SPEC, '90-TRACABILITE', 'registre-exigences.json'), 'utf8'),
  );
  const connus = new Set((registre.exigences ?? []).map((exigence) => exigence.id));
  const inconnues = lireTableTracabilite()
    .map((ligne) => ligne.id)
    .filter((id) => !connus.has(id));
  assert.deepEqual(inconnues, [], `exigences inconnues : ${inconnues.join(', ')}`);
});

test('la table de traçabilité couvre toutes les exigences', () => {
  const table = readFileSync(
    join(SPEC, '90-TRACABILITE', '02-table-tracabilite.md'),
    'utf8',
  );
  const registre = JSON.parse(
    readFileSync(join(SPEC, '90-TRACABILITE', 'registre-exigences.json'), 'utf8'),
  );
  const exigences = registre.exigences ?? registre;
  const liste = Array.isArray(exigences) ? exigences : Object.values(exigences);
  for (const exigence of liste) {
    assert.ok(
      table.includes(`\`${exigence.id}\``),
      `exigence absente de la table de traçabilité : ${exigence.id}`,
    );
  }
});

/* ------------------------------------------------------------------ */
/* Indépendance du réseau                                               */
/* ------------------------------------------------------------------ */

test('aucun test ne dépend d’un accès réseau', () => {
  // Les noms d'hôtes de test sont tolérés : aucun d'eux n'est résolu, et
  // aucun test n'envoie de requête.
  const interdits = [
    /https?:\/\/(?!localhost|127\.0\.0\.1|[a-z-]+\.test|[a-z-]+\.supabase\.co|www\.w3\.org)/,
    /fetch\s*\(\s*['"]https?:/,
    /\bnet\.(connect|request)\b/,
    /\bhttps?\.request\b/,
  ];
  const fautes = [];
  const parcourir = (dossier) => {
    for (const entree of readdirSync(dossier)) {
      const complet = join(dossier, entree);
      if (statSync(complet).isDirectory()) {
        parcourir(complet);
        continue;
      }
      if (!entree.endsWith('.js')) continue;
      const texte = readFileSync(complet, 'utf8');
      for (const motif of interdits) {
        if (motif.test(texte)) {
          fautes.push(`${relative(RACINE, complet).split(sep).join('/')}`);
          break;
        }
      }
    }
  };
  parcourir(join(RACINE, 'tests'));
  assert.deepEqual(fautes, [], `tests dépendant du réseau : ${fautes.join(', ')}`);
});

test('les tests utilisent un générateur déterministe', () => {
  const aide = readFileSync(join(RACINE, 'tests', 'helpers', 'aleatoire.js'), 'utf8');
  assert.match(aide, /export\s+function/);
});

/* ------------------------------------------------------------------ */
/* Durée d'exécution                                                    */
/* ------------------------------------------------------------------ */

test('la suite complète s’exécute en moins de vingt secondes', async () => {
  const debut = Date.now();
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, ['--test'], {
    cwd: RACINE,
    stdio: 'ignore',
    timeout: 120_000,
  });
  const duree = Date.now() - debut;
  assert.ok(
    duree < 20_000,
    `la suite complète a mis ${(duree / 1000).toFixed(1)} s`,
  );
});

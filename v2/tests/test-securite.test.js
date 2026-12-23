/**
 * test-securite.test.js — Échappement, secrets, journalisation, export CSV
 * et en-têtes de sécurité.
 *
 * Vérifie (SPEC/60-TESTS/01-strategie-et-plan.md §5.12) :
 *   - l'absence d'`innerHTML` non échappé ;
 *   - l'absence de secret dans le code client ;
 *   - l'absence de jeton journalisé ;
 *   - le format du CSV exporté ;
 *   - la présence des en-têtes de sécurité attendus.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { echapperCsv, versCsv } from '../src/interface/admin.js';
import { creerElement } from '../src/utilitaires/dom.js';
import { configurationRuntime } from '../src/config/constantes.js';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..');

/** Liste tous les fichiers JavaScript de `src/`. */
function fichiersSource() {
  const fichiers = [];
  const parcourir = (dossier) => {
    for (const entree of readdirSync(dossier)) {
      const complet = join(dossier, entree);
      if (statSync(complet).isDirectory()) parcourir(complet);
      else if (entree.endsWith('.js')) fichiers.push(complet);
    }
  };
  parcourir(join(RACINE, 'src'));
  return fichiers;
}

/** Contenu de tous les fichiers JavaScript de `src/`. */
function sources() {
  return fichiersSource().map((chemin) => ({
    chemin: relative(RACINE, chemin).split(sep).join('/'),
    texte: readFileSync(chemin, 'utf8'),
  }));
}

/* ------------------------------------------------------------------ */
/* Échappement                                                          */
/* ------------------------------------------------------------------ */

test('aucun module n’utilise innerHTML', () => {
  for (const { chemin, texte } of sources()) {
    const occurrences = texte
      .split('\n')
      .filter((ligne) => ligne.includes('innerHTML') && !ligne.trim().startsWith('*'));
    assert.deepEqual(
      occurrences,
      [],
      `${chemin} ne doit pas utiliser innerHTML : ${occurrences.join(' | ')}`,
    );
  }
});

test('le contenu du catalogue est écrit par textContent', () => {
  for (const { chemin, texte } of sources()) {
    assert.doesNotMatch(
      texte,
      /insertAdjacentHTML|outerHTML|document\.write/,
      `${chemin} ne doit pas écrire de HTML brut`,
    );
  }
});

test('un texte hostile est rendu tel quel, sans exécution', () => {
  const elements = [];
  const document = {
    createElement: () => ({
      setAttribute() {},
      addEventListener() {},
      appendChild() {},
    }),
    createTextNode: (texte) => ({ texte }),
  };
  const element = creerElement(document, 'p', {
    text: '<img src=x onerror="alert(1)">',
  });
  elements.push(element);
  assert.equal(element.textContent, '<img src=x onerror="alert(1)">');
  assert.equal(element.innerHTML, undefined);
});

/* ------------------------------------------------------------------ */
/* Secrets                                                              */
/* ------------------------------------------------------------------ */

test('aucun secret n’est écrit en dur dans le code client', () => {
  const interdits = [
    /service_role/i,
    /supabase_service/i,
    /eyJ[A-Za-z0-9_-]{20,}/,
    /sk_live_[A-Za-z0-9]+/,
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  ];
  for (const { chemin, texte } of sources()) {
    for (const motif of interdits) {
      assert.doesNotMatch(texte, motif, `${chemin} contient un secret (${motif})`);
    }
  }
});

test('la configuration cloud ne lit que des variables publiques', () => {
  const configuration = configurationRuntime('production');
  assert.ok(!('service_role' in configuration));
  for (const valeur of Object.values(configuration)) {
    if (typeof valeur === 'string') {
      assert.doesNotMatch(valeur, /service_role/i);
    }
  }
});

test('le dépôt ne contient aucun fichier d’environnement', () => {
  for (const nom of ['.env', '.env.local', '.env.production']) {
    assert.throws(
      () => readFileSync(join(RACINE, nom), 'utf8'),
      `${nom} ne doit pas être versionné`,
    );
  }
});

/* ------------------------------------------------------------------ */
/* Journalisation                                                       */
/* ------------------------------------------------------------------ */

test('aucun jeton ni mot de passe n’est journalisé', () => {
  for (const { chemin, texte } of sources()) {
    for (const ligne of texte.split('\n')) {
      if (!/console\.(log|warn|error|debug|info)/.test(ligne)) continue;
      assert.doesNotMatch(
        ligne,
        /console\.[a-z]+\([^)]*(token|password|motDePasse|secret|jeton|session_key|access_token)/i,
        `${chemin} journalise une donnée sensible : ${ligne.trim()}`,
      );
    }
  }
});

test('le client ne journalise que l’amorçage', () => {
  const journaux = sources().flatMap(({ chemin, texte }) =>
    texte
      .split('\n')
      .filter((ligne) => /console\./.test(ligne))
      .map((ligne) => `${chemin} — ${ligne.trim()}`),
  );
  assert.ok(journaux.length <= 2, `journalisation inattendue : ${journaux.join(' | ')}`);
});

/* ------------------------------------------------------------------ */
/* Export CSV                                                           */
/* ------------------------------------------------------------------ */

test('le CSV est encodé avec un BOM et un séparateur point-virgule', () => {
  const csv = versCsv(['Identifiant', 'Score'], [['IAE-ELEC-0001', 12]]);
  assert.ok(csv.startsWith('﻿'), 'le CSV doit commencer par un BOM');
  assert.ok(csv.includes(';'), 'le séparateur est le point-virgule');
  assert.ok(csv.includes('\r\n'), 'les lignes sont séparées par CRLF');
});

test('les guillemets et séparateurs sont échappés', () => {
  assert.equal(echapperCsv('simple'), 'simple');
  assert.equal(echapperCsv('avec;point-virgule'), '"avec;point-virgule"');
  assert.equal(echapperCsv('avec "guillemets"'), '"avec ""guillemets"""');
  assert.equal(echapperCsv('avec\nsaut de ligne'), '"avec\nsaut de ligne"');
  assert.equal(echapperCsv(null), '');
  assert.equal(echapperCsv(undefined), '');
});

test('une cellule contenant une formule est neutralisée', () => {
  assert.equal(echapperCsv('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(echapperCsv('+1'), "'+1");
  assert.equal(echapperCsv('-42'), "'-42");
  assert.equal(echapperCsv('@SUM(A1)'), "'@SUM(A1)");
  const csv = versCsv(['a'], [['=CMD("calc")']]);
  assert.ok(csv.includes("'=CMD"), 'la formule doit être neutralisée');
});

/* ------------------------------------------------------------------ */
/* En-têtes de sécurité                                                 */
/* ------------------------------------------------------------------ */

test('vercel.json déclare les en-têtes de sécurité attendus', () => {
  const vercel = JSON.parse(readFileSync(join(RACINE, 'vercel.json'), 'utf8'));
  const enTetes = new Map();
  for (const regle of vercel.headers ?? []) {
    for (const entete of regle.headers ?? []) {
      enTetes.set(entete.key, entete.value);
    }
  }

  assert.equal(enTetes.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(enTetes.get('X-Frame-Options'), 'DENY');
  assert.equal(enTetes.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
  assert.match(enTetes.get('Strict-Transport-Security'), /max-age=63072000/);
  assert.match(enTetes.get('Permissions-Policy'), /camera=\(\)/);

  const csp = enTetes.get('Content-Security-Policy');
  assert.ok(csp, 'la CSP est obligatoire');
  assert.match(csp, /script-src 'self'/);
  assert.doesNotMatch(
    csp,
    /script-src[^;]*unsafe-inline/,
    'unsafe-inline ne doit pas être autorisé pour script-src',
  );
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /connect-src[^;]*https:\/\/\*\.supabase\.co/);
});

test('le service worker et le catalogue ont des règles de cache dédiées', () => {
  const vercel = JSON.parse(readFileSync(join(RACINE, 'vercel.json'), 'utf8'));
  const sourcesRules = (vercel.headers ?? []).map((regle) => regle.source);

  assert.ok(
    sourcesRules.some((source) => source.includes('service-worker.js')),
    'le service worker doit avoir un en-tête dédié',
  );
  assert.ok(
    sourcesRules.some((source) => source.includes('data/catalogue')),
    'le catalogue doit avoir un en-tête de cache dédié',
  );

  const regleWorker = (vercel.headers ?? []).find((regle) =>
    regle.source.includes('service-worker.js'),
  );
  const valeurs = Object.fromEntries(
    regleWorker.headers.map((entete) => [entete.key, entete.value]),
  );
  assert.match(valeurs['Cache-Control'], /no-cache|no-store/);
  assert.equal(valeurs['Service-Worker-Allowed'], '/');
});

test('les dossiers de développement ne sont jamais servis', () => {
  const vercel = JSON.parse(readFileSync(join(RACINE, 'vercel.json'), 'utf8'));
  const routes = JSON.stringify(vercel.routes ?? []);
  for (const dossier of ['SPEC', 'outils', 'tests', 'scripts', 'docs', 'sql']) {
    assert.ok(routes.includes(dossier), `${dossier} doit être interdit en production`);
  }
});

test('le déploiement ne comporte aucune étape de build', () => {
  const vercel = JSON.parse(readFileSync(join(RACINE, 'vercel.json'), 'utf8'));
  assert.equal(vercel.buildCommand, null);
  assert.equal(vercel.outputDirectory, '.');
  assert.equal(vercel.cleanUrls, true);
});

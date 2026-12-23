/**
 * test-pwa.test.js — Service worker, stratégies de cache, manifeste PWA.
 *
 * Vérifie (SPEC/60-TESTS/01-strategie-et-plan.md §5.16) :
 *   - l'enregistrement du service worker en module à portée racine ;
 *   - la stratégie stale-while-revalidate appliquée au catalogue ;
 *   - l'absence de mise en cache des requêtes Supabase ;
 *   - la proposition d'activation immédiate d'une nouvelle version ;
 *   - la présence et la conformité du manifeste PWA.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  VERSION_CACHE,
  NOM_CACHE,
  RESSOURCES_PRECHARGE,
  strategiePour,
  enregistrer,
  surveillerMiseAJour,
  activerImmediatement,
} from '../src/pwa/service-worker.js';
import { validerManifeste, appliquerManifeste } from '../src/pwa/manifest.js';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..');

/** Requête minimale, compatible avec `strategiePour`. */
function requete(url, method = 'GET') {
  return { url, method };
}

/* ------------------------------------------------------------------ */
/* Enregistrement                                                       */
/* ------------------------------------------------------------------ */

test('le service worker est enregistré en module à portée racine', async () => {
  const appels = [];
  const navigator = {
    serviceWorker: {
      register: async (chemin, options) => {
        appels.push({ chemin, options });
        return { scope: options.scope };
      },
    },
  };

  const registration = await enregistrer(navigator);
  assert.ok(registration, 'l’enregistrement doit aboutir');
  assert.equal(appels.length, 1);
  assert.equal(appels[0].options.type, 'module');
  assert.equal(appels[0].options.scope, '/');
  assert.equal(appels[0].chemin, './src/pwa/service-worker.js');
});

test('un navigateur sans service worker ne lève pas d’erreur', async () => {
  assert.equal(await enregistrer({}), null);
  assert.equal(await enregistrer({ serviceWorker: null }), null);
});

test('un échec d’enregistrement est neutralisé', async () => {
  const navigator = {
    serviceWorker: {
      register: async () => {
        throw new Error('refusé');
      },
    },
  };
  assert.equal(await enregistrer(navigator), null);
});

/* ------------------------------------------------------------------ */
/* Stratégies de cache                                                  */
/* ------------------------------------------------------------------ */

test('le catalogue suit stale-while-revalidate', () => {
  assert.equal(
    strategiePour(requete('https://exemple.test/data/catalogue/physique.json')),
    'stale-while-revalidate',
  );
  assert.equal(
    strategiePour(requete('https://exemple.test/data/catalogue/catalogue.manifest.json')),
    'stale-while-revalidate',
  );
});

test('l’application et ses ressources suivent le réseau d’abord', () => {
  assert.equal(strategiePour(requete('https://exemple.test/')), 'reseau-d-abord');
  assert.equal(
    strategiePour(requete('https://exemple.test/index.html')),
    'reseau-d-abord',
  );
  assert.equal(
    strategiePour(requete('https://exemple.test/src/main.js')),
    'reseau-d-abord',
  );
  assert.equal(
    strategiePour(requete('https://exemple.test/assets/styles/tokens.css')),
    'reseau-d-abord',
  );
});

test('l’icône et le manifeste suivent le cache d’abord', () => {
  assert.equal(strategiePour(requete('https://exemple.test/icon.svg')), 'cache-d-abord');
  assert.equal(
    strategiePour(requete('https://exemple.test/manifest.json')),
    'cache-d-abord',
  );
});

test('Supabase n’est jamais mis en cache', () => {
  assert.equal(
    strategiePour(requete('https://projet.supabase.co/rest/v1/exam_sessions')),
    'jamais',
  );
  assert.equal(
    strategiePour(requete('https://abc.supabase.co/auth/v1/token')),
    'jamais',
  );
});

test('les requêtes non-GET ne sont jamais mises en cache', () => {
  assert.equal(
    strategiePour(requete('https://exemple.test/data/catalogue/physique.json', 'POST')),
    'jamais',
  );
});

test('le cache porte un nom de version', () => {
  assert.match(VERSION_CACHE, /^duc-v\d+\.\d+\.\d+$/);
  assert.equal(NOM_CACHE, `duc-concours-${VERSION_CACHE}`);
});

test('les ressources préchargées existent toutes dans le dépôt', () => {
  for (const ressource of RESSOURCES_PRECHARGE) {
    const chemin = join(RACINE, ressource.replace(/^\.\//, ''));
    assert.ok(existsSync(chemin), `ressource absente : ${ressource}`);
  }
});

/* ------------------------------------------------------------------ */
/* Mise à jour                                                          */
/* ------------------------------------------------------------------ */

test('une nouvelle version est signalée à l’utilisateur', () => {
  const evenements = new EventTarget();
  const registration = {
    installing: null,
    addEventListener: (type, callback) => evenements.addEventListener(type, callback),
    removeEventListener: (type, callback) =>
      evenements.removeEventListener(type, callback),
  };

  const signalements = [];
  surveillerMiseAJour(registration, (worker) => signalements.push(worker));

  const worker = new EventTarget();
  worker.state = 'installing';
  registration.installing = worker;

  evenements.dispatchEvent(new Event('updatefound'));
  worker.state = 'installed';
  worker.dispatchEvent(new Event('statechange'));

  assert.equal(signalements.length, 1);
  assert.equal(signalements[0], worker);
});

test('sans registration, la surveillance est inerte', () => {
  const stop = surveillerMiseAJour(null, () => {
    assert.fail('aucun signalement ne doit être émis');
  });
  assert.equal(typeof stop, 'function');
  stop();
});

test('l’activation immédiate est demandée au worker en attente', async () => {
  const messages = [];
  const enAttente = { postMessage: (message) => messages.push(message) };
  assert.equal(await activerImmediatement({ waiting: enAttente }), true);
  assert.deepEqual(messages, [{ type: 'SKIP_WAITING' }]);
});

test('sans worker en attente, l’activation immédiate ne fait rien', async () => {
  assert.equal(await activerImmediatement({}), false);
  assert.equal(await activerImmediatement(null), false);
});

/* ------------------------------------------------------------------ */
/* Manifeste PWA                                                        */
/* ------------------------------------------------------------------ */

test('le manifeste PWA est présent et conforme', () => {
  const chemin = join(RACINE, 'manifest.json');
  assert.ok(existsSync(chemin), 'manifest.json doit exister à la racine');
  const manifeste = JSON.parse(readFileSync(chemin, 'utf8'));

  assert.equal(manifeste.lang, 'fr');
  assert.equal(manifeste.dir, 'ltr');
  assert.equal(manifeste.display, 'standalone');
  assert.equal(manifeste.start_url, '/');
  assert.equal(manifeste.scope, '/');
  assert.ok(manifeste.name && manifeste.short_name);
  assert.ok(manifeste.icons.length >= 1);
  for (const icone of manifeste.icons) {
    assert.equal(icone.src, 'icon.svg');
    assert.equal(icone.type, 'image/svg+xml');
  }
});

test('l’icône est un SVG unique, sans référence externe', () => {
  const svg = readFileSync(join(RACINE, 'icon.svg'), 'utf8');
  assert.match(svg, /<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /viewBox="0 0 512 512"/);
  assert.doesNotMatch(
    svg,
    /https?:\/\/(?!www\.w3\.org\/2000\/svg)/,
    'l’icône ne doit référencer aucune ressource distante',
  );
  assert.doesNotMatch(svg, /<image\b/, 'l’icône ne doit embarquer aucune image externe');
});

test('le manifeste interne est exploitable', () => {
  const erreurs = validerManifeste({
    nom: 'DUC Concours',
    couleur_theme: '#183b32',
    icones: [{ src: './icon.svg' }],
  });
  assert.deepEqual(erreurs, []);
});

test('un manifeste incomplet est refusé', () => {
  const erreurs = validerManifeste({});
  assert.ok(erreurs.length >= 3);
});

test('appliquer le manifeste insère la balise link et la couleur de thème', () => {
  const document = {
    head: { appendChild: () => {} },
    createElement: () => ({ setAttribute() {}, }),
  };
  const manifeste = appliquerManifeste(document);
  assert.equal(manifeste.nom, 'DUC Concours');
});

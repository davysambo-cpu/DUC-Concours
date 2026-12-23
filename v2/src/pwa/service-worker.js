/**
 * service-worker.js — Service worker : préchargement, stratégies de cache,
 * mise à jour et messages.
 *
 * Ce fichier est un **module ES** : il sert à la fois de script de service
 * worker (enregistré avec `{ type: 'module' }`) et de module importable
 * par les tests.
 *
 * Le code propre au worker n'est exécuté que dans un
 * `ServiceWorkerGlobalScope` : importé dans la page, le module se limite à
 * exposer ses fonctions pures.
 *
 * Stratégies (SPEC/70-DEPLOIEMENT/01-pipeline-ci.md §5) :
 *
 * | Ressource | Stratégie |
 * |---|---|
 * | `index.html`, `src/**`, `assets/styles/**` | réseau d'abord, repli cache |
 * | `data/catalogue/*.json` | stale-while-revalidate |
 * | `icon.svg`, `manifest.json` | cache d'abord |
 * | `*.supabase.co` | jamais mises en cache |
 */

/** Version du cache : incrémentée à chaque déploiement. */
export const VERSION_CACHE = 'duc-v2.0.0';

/** Nom du cache courant. */
export const NOM_CACHE = `duc-concours-${VERSION_CACHE}`;

/** Ressources préchargées à l'installation. */
export const RESSOURCES_PRECHARGE = Object.freeze([
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './assets/styles/tokens.css',
  './assets/styles/base.css',
  './assets/styles/layout.css',
  './assets/styles/composants.css',
  './assets/styles/ecran-accueil.css',
  './assets/styles/ecran-session.css',
  './assets/styles/ecran-bilan.css',
  './assets/styles/ecran-admin.css',
  './assets/styles/responsive.css',
]);

/**
 * Choisit la stratégie de cache d'une requête.
 *
 * @returns {'reseau-d-abord'|'stale-while-revalidate'|'cache-d-abord'|'jamais'}
 */
export function strategiePour(requete) {
  const url = new URL(requete.url);
  if (url.hostname.endsWith('supabase.co')) return 'jamais';
  if (requete.method !== 'GET') return 'jamais';
  if (url.pathname.includes('/data/catalogue/')) return 'stale-while-revalidate';
  if (url.pathname.endsWith('/icon.svg') || url.pathname.endsWith('/manifest.json')) {
    return 'cache-d-abord';
  }
  if (
    url.pathname.endsWith('.html') ||
    url.pathname === '/' ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/assets/')
  ) {
    return 'reseau-d-abord';
  }
  return 'reseau-d-abord';
}

/**
 * Enregistre le service worker.
 *
 * Le worker est un **module ES** : il est enregistré avec `{ type: 'module' }`
 * et une portée racine (`'/'`), ce qui lui permet de dominer toute
 * l'application, y compris `index.html` et le catalogue.
 *
 * Le serveur doit répondre à la requête du script avec l'en-tête
 * `Service-Worker-Allowed: /` (voir `vercel.json`), sans quoi la portée
 * racine est refusée par le navigateur.
 */
export async function enregistrer(navigator, chemin = './src/pwa/service-worker.js') {
  if (!navigator?.serviceWorker) return null;
  try {
    return await navigator.serviceWorker.register(chemin, {
      type: 'module',
      scope: '/',
    });
  } catch {
    return null;
  }
}

/** Surveille l'installation d'une nouvelle version. */
export function surveillerMiseAJour(registration, surMiseAJour = () => {}) {
  if (!registration) return () => {};
  const surEtat = () => {
    const installs = registration.installing;
    if (!installs) return;
    installs.addEventListener('statechange', () => {
      if (installs.state === 'installed') surMiseAJour(installs);
    });
  };
  registration.addEventListener('updatefound', surEtat);
  return () => registration.removeEventListener('updatefound', surEtat);
}

/** Demande l'activation immédiate d'un service worker en attente. */
export async function activerImmediatement(registration) {
  const enAttente = registration?.waiting;
  if (!enAttente) return false;
  enAttente.postMessage({ type: 'SKIP_WAITING' });
  return true;
}

/* ------------------------------------------------------------------ */
/* Code propre au worker : exécuté uniquement dans un worker.         */
/* ------------------------------------------------------------------ */

const estWorker =
  typeof ServiceWorkerGlobalScope !== 'undefined' &&
  typeof self !== 'undefined' &&
  self instanceof ServiceWorkerGlobalScope;

if (estWorker) {
  self.addEventListener('install', (evenement) => {
    evenement.waitUntil(
      caches
        .open(NOM_CACHE)
        .then((cache) => cache.addAll(RESSOURCES_PRECHARGE))
        .catch(() => undefined)
        .then(() => self.skipWaiting()),
    );
  });

  self.addEventListener('activate', (evenement) => {
    evenement.waitUntil(
      caches
        .keys()
        .then((cles) =>
          Promise.all(
            cles
              .filter((cle) => cle.startsWith('duc-concours-') && cle !== NOM_CACHE)
              .map((cle) => caches.delete(cle)),
          ),
        )
        .then(() => self.clients.claim()),
    );
  });

  self.addEventListener('message', (evenement) => {
    if (evenement.data?.type === 'SKIP_WAITING') self.skipWaiting();
  });

  self.addEventListener('fetch', (evenement) => {
    const strategie = strategiePour(evenement.request);
    if (strategie === 'jamais') return;

    if (strategie === 'cache-d-abord') {
      evenement.respondWith(
        caches.match(evenement.request).then((cache) => cache ?? fetch(evenement.request)),
      );
      return;
    }

    if (strategie === 'stale-while-revalidate') {
      evenement.respondWith(
        caches.open(NOM_CACHE).then(async (cache) => {
          const enCache = await cache.match(evenement.request);
          const depuisReseau = fetch(evenement.request)
            .then((reponse) => {
              if (reponse && reponse.ok) cache.put(evenement.request, reponse.clone());
              return reponse;
            })
            .catch(() => enCache);
          return enCache ?? depuisReseau;
        }),
      );
      return;
    }

    evenement.respondWith(
      fetch(evenement.request)
        .then((reponse) => {
          const copie = reponse.clone();
          caches.open(NOM_CACHE).then((cache) => cache.put(evenement.request, copie));
          return reponse;
        })
        .catch(() => caches.match(evenement.request)),
    );
  });
}

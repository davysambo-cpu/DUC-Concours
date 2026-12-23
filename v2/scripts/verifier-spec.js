/**
 * verifier-spec.js — Vérifie que le dépôt respecte la spécification.
 *
 * Contrôles normatifs :
 *
 *   - DUC-V2-001 — aucune étape de build : le dépôt est servable en statique ;
 *   - DUC-V2-002 — au plus quatre dépendances externes ;
 *   - DUC-V2-003 — des modules ES d'au plus 400 lignes ;
 *   - DUC-V2-004 — aucun module ne lit le DOM par `window` ;
 *   - DUC-V2-661 — déploiement statique ;
 *   - DUC-V2-663 — les dossiers de développement ne sont pas servis ;
 *   - DUC-V2-664 — Chart.js servi localement ;
 *   - DUC-V2-669 — les en-têtes de sécurité attendus sont déclarés ;
 *   - DUC-V2-674 — aucun secret dans le dépôt ni dans le code client.
 *
 * Usage :
 *   node scripts/verifier-spec.js              # tous les contrôles
 *   node scripts/verifier-spec.js --en-tetes   # uniquement les en-têtes
 *   node scripts/verifier-spec.js --json       # sortie machine-readable
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..');

/** Nombre maximal de lignes par module ES. */
export const LIGNES_MAXIMALES = 400;

/** Nombre maximal de dépendances externes. */
export const DEPENDANCES_MAXIMALES = 4;

/** En-têtes de sécurité attendus dans `vercel.json`. */
export const EN_TETES_ATTENDUS = Object.freeze({
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
});

/** Dossiers qui ne doivent jamais être servis en production. */
export const DOSSIERS_INTERDITS = Object.freeze([
  'SPEC',
  'outils',
  'tests',
  'scripts',
  'docs',
  'sql',
]);

/** Liste les fichiers JavaScript de `src/`. */
function fichiersSource(racine) {
  const fichiers = [];
  const parcourir = (dossier) => {
    for (const entree of readdirSync(dossier)) {
      const complet = join(dossier, entree);
      if (statSync(complet).isDirectory()) parcourir(complet);
      else if (entree.endsWith('.js')) fichiers.push(complet);
    }
  };
  parcourir(join(racine, 'src'));
  return fichiers;
}

/* ------------------------------------------------------------------ */
/* Contrôles                                                            */
/* ------------------------------------------------------------------ */

/** DUC-V2-003 — chaque module tient dans la limite de lignes. */
export function verifierLignes(racine = RACINE) {
  const fautes = [];
  for (const chemin of fichiersSource(racine)) {
    const lignes = readFileSync(chemin, 'utf8').split('\n').length;
    if (lignes > LIGNES_MAXIMALES) {
      fautes.push(
        `${relative(racine, chemin).split(sep).join('/')} : ${lignes} lignes ` +
          `(maximum ${LIGNES_MAXIMALES})`,
      );
    }
  }
  return fautes;
}

/** DUC-V2-004 — aucun module ne lit le DOM par `window`. */
export function verifierAccesDom(racine = RACINE) {
  const fautes = [];
  for (const chemin of fichiersSource(racine)) {
    const texte = readFileSync(chemin, 'utf8');
    const lignes = texte.split('\n');
    lignes.forEach((ligne, index) => {
      if (ligne.trim().startsWith('*')) return;
      if (!/window\s*\.\s*(document|getElementById|querySelector)/.test(ligne)) return;
      fautes.push(
        `${relative(racine, chemin).split(sep).join('/')}:${index + 1} — ` +
          `lecture du DOM par window`,
      );
    });
  }
  return fautes;
}

/** DUC-V2-002 — le nombre de dépendances externes reste borné. */
export function verifierDependances(racine = RACINE) {
  const paquet = JSON.parse(readFileSync(join(racine, 'package.json'), 'utf8'));
  const developpement = Object.keys(paquet.devDependencies ?? {});
  const production = Object.keys(paquet.dependencies ?? {});
  const total = developpement.length + production.length;
  if (total > DEPENDANCES_MAXIMALES) {
    return [
      `${total} dépendances déclarées (maximum ${DEPENDANCES_MAXIMALES}) : ` +
        [...developpement, ...production].join(', '),
    ];
  }
  return [];
}

/** DUC-V2-001, DUC-V2-661 — le dépôt est statique, sans étape de build. */
export function verifierStatique(racine = RACINE) {
  const fautes = [];
  const vercel = JSON.parse(readFileSync(join(racine, 'vercel.json'), 'utf8'));
  if (vercel.buildCommand !== null && vercel.buildCommand !== undefined) {
    fautes.push(`vercel.json déclare une étape de build : ${vercel.buildCommand}`);
  }
  if (vercel.outputDirectory !== '.') {
    fautes.push(`vercel.json devrait servir la racine du dépôt, pas ${vercel.outputDirectory}`);
  }
  for (const fichier of ['index.html', 'manifest.json', 'icon.svg', 'robots.txt']) {
    if (!existsSync(join(racine, fichier))) fautes.push(`${fichier} est absent de la racine`);
  }
  return fautes;
}

/** DUC-V2-664 — les bibliothèques tierces sont servies localement. */
export function verifierVendorLocal(racine = RACINE) {
  const fautes = [];
  const index = readFileSync(join(racine, 'index.html'), 'utf8');
  const distants = index.match(/(?:src|href)\s*=\s*["']https?:\/\/[^"']+["']/g) ?? [];
  // Les polices Google sont autorisées par la CSP de production ; les
  // bibliothèques applicatives, elles, sont toutes servies localement.
  const policesAutorisees = ['fonts.googleapis.com', 'fonts.gstatic.com'];
  for (const reference of distants) {
    if (policesAutorisees.some((domaine) => reference.includes(domaine))) continue;
    fautes.push(`référence distante dans index.html : ${reference}`);
  }
  for (const attendu of ['chart.umd.min.js', 'dexie.mjs', 'supabase.umd.js']) {
    if (!existsSync(join(racine, 'assets', 'vendor', attendu))) {
      fautes.push(`assets/vendor/${attendu} est absent`);
    }
  }
  return fautes;
}

/** DUC-V2-663 — les dossiers de développement ne sont pas servis. */
export function verifierDossiersInterdits(racine = RACINE) {
  const vercel = JSON.parse(readFileSync(join(racine, 'vercel.json'), 'utf8'));
  const routes = JSON.stringify(vercel.routes ?? []);
  const fautes = [];
  for (const dossier of DOSSIERS_INTERDITS) {
    if (!routes.includes(dossier)) fautes.push(`${dossier} n'est pas interdit en production`);
  }
  return fautes;
}

/** DUC-V2-669 — les en-têtes de sécurité attendus sont déclarés. */
export function verifierEnTetes(racine = RACINE) {
  const vercel = JSON.parse(readFileSync(join(racine, 'vercel.json'), 'utf8'));
  const enTetes = new Map();
  for (const regle of vercel.headers ?? []) {
    for (const entete of regle.headers ?? []) enTetes.set(entete.key, entete.value);
  }
  const fautes = [];
  for (const [cle, valeur] of Object.entries(EN_TETES_ATTENDUS)) {
    if (enTetes.get(cle) !== valeur) {
      fautes.push(`en-tête ${cle} attendu à « ${valeur} », obtenu « ${enTetes.get(cle) ?? '—'} »`);
    }
  }
  const csp = enTetes.get('Content-Security-Policy');
  if (!csp) fautes.push('en-tête Content-Security-Policy absent');
  else {
    if (/script-src[^;]*unsafe-inline/.test(csp)) {
      fautes.push('la CSP autorise unsafe-inline pour script-src');
    }
    if (!/frame-ancestors 'none'/.test(csp)) fautes.push('la CSP ne bloque pas le framing');
  }
  if (!enTetes.get('Strict-Transport-Security')) fautes.push('en-tête HSTS absent');
  if (!enTetes.get('Permissions-Policy')) fautes.push('en-tête Permissions-Policy absent');
  return fautes;
}

/** DUC-V2-674 — aucun secret dans le dépôt ni dans le code client. */
export function verifierSecrets(racine = RACINE) {
  const fautes = [];
  const interdits = [
    /service_role/i,
    /eyJ[A-Za-z0-9_-]{20,}/,
    /sk_live_[A-Za-z0-9]+/,
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  ];
  // Le scan porte sur ce qui est **exécuté ou publié** : la documentation
  // et les outils de vérification citent volontairement les mots interdits.
  const reperes = ['src', 'assets', 'data', 'sql', 'index.html', 'vercel.json'];
  const parcourir = (chemin) => {
    const complet = join(racine, chemin);
    if (!existsSync(complet)) return;
    if (!statSync(complet).isDirectory()) {
      const texte = readFileSync(complet, 'utf8');
      for (const motif of interdits) {
        if (motif.test(texte)) {
          fautes.push(`${chemin} : motif ${motif}`);
          break;
        }
      }
      return;
    }
    for (const entree of readdirSync(complet)) {
      if (['node_modules', '.git', '__pycache__'].includes(entree)) continue;
      if (!/\.(js|json|html|css|py|sql)$/.test(entree)) continue;
      parcourir(join(chemin, entree));
    }
  };
  for (const repere of reperes) parcourir(repere);
  for (const nom of ['.env', '.env.local', '.env.production']) {
    if (existsSync(join(racine, nom))) fautes.push(`${nom} est présent dans le dépôt`);
  }
  return fautes;
}

/* ------------------------------------------------------------------ */
/* Exécution                                                            */
/* ------------------------------------------------------------------ */

/** Tous les contrôles, sous forme de liste de couples (nom, fautes). */
export function verifierTout(racine = RACINE) {
  return [
    ['statique', verifierStatique(racine)],
    ['dépendances', verifierDependances(racine)],
    ['lignes', verifierLignes(racine)],
    ['accès DOM', verifierAccesDom(racine)],
    ['vendor local', verifierVendorLocal(racine)],
    ['dossiers interdits', verifierDossiersInterdits(racine)],
    ['en-têtes', verifierEnTetes(racine)],
    ['secrets', verifierSecrets(racine)],
  ];
}

if (process.argv[1] && process.argv[1].endsWith('verifier-spec.js')) {
  const argumentsCli = process.argv.slice(2);
  const seulementEnTetes = argumentsCli.includes('--en-tetes');
  const controles = seulementEnTetes
    ? [['en-têtes', verifierEnTetes(RACINE)]]
    : verifierTout(RACINE);

  const rapport = Object.fromEntries(controles.map(([nom, fautes]) => [nom, fautes]));
  const ok = controles.every(([, fautes]) => fautes.length === 0);

  if (argumentsCli.includes('--json')) {
    console.log(JSON.stringify({ ok, controles: rapport }, null, 2));
  } else {
    for (const [nom, fautes] of controles) {
      if (fautes.length === 0) {
        console.log(`  [OK  ] ${nom}`);
        continue;
      }
      console.log(`  [ÉCHEC] ${nom}`);
      for (const faute of fautes) console.log(`      - ${faute}`);
    }
    console.log(ok ? '\nSpécification respectée.' : '\nDes écarts ont été détectés.');
  }
  process.exit(ok ? 0 : 1);
}

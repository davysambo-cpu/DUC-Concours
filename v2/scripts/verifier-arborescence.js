/**
 * verifier-arborescence.js — Vérifie que le dépôt respecte l'arborescence
 * normative de `SPEC/10-ARBORESCENCE/01-arborescence-cible.md`.
 *
 * Deux contrôles (DUC-V2-061) :
 *
 *   1. tout fichier déclaré dans l'arborescence existe ;
 *   2. tout fichier du dépôt est déclaré dans l'arborescence.
 *
 * Un dossier déclaré est **transparent** (DUC-V2-064) : seul son emplacement
 * est normatif, pas le détail de son contenu. Un fichier placé dans un
 * dossier déclaré est donc conforme ; un fichier placé ailleurs ne l'est pas.
 *
 * Usage :
 *   node scripts/verifier-arborescence.js [--racine <chemin>] [--json]
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE_DEFAUT = join(ICI, '..');
const SPEC = join(RACINE_DEFAUT, 'SPEC', '10-ARBORESCENCE', '01-arborescence-cible.md');

/** Dossiers ignorés par le contrôle (développement, installation). */
const IGNORES = new Set([
  'node_modules',
  '.git',
  '__pycache__',
  '.venv',
  'venv',
  '.pytest_cache',
  '.mypy_cache',
  'dist',
  'build',
  'coverage',
  '.DS_Store',
]);

/** Extensions jamais suivies par Git. */
const EXTENSIONS_IGNOREES = new Set(['.pyc', '.log', '.swp']);

/**
 * Reconstruit l'arborescence normative.
 *
 * @returns {{fichiers: Set<string>, dossiers: Set<string>}} chemins relatifs
 *   à la racine du dépôt.
 */
export function lireArborescence(chemin = SPEC) {
  const texte = readFileSync(chemin, 'utf8');
  const bloc = texte.split('```')[1] ?? texte;
  const fichiers = new Set();
  const dossiers = new Set();
  const pile = [];
  for (const ligne of bloc.split('\n')) {
    const trouve = ligne.match(/^([│ ]*)(?:├──|└──) (.+?)(?:\s+#.*)?$/);
    if (!trouve) continue;
    const prefixe = trouve[1];
    const nom = trouve[2].trim();
    const profondeur = prefixe.length / 4;
    pile.length = profondeur;
    const estDossier = nom.endsWith('/');
    const cheminComplet = [...pile, estDossier ? nom.slice(0, -1) : nom].join('/');
    pile.push(estDossier ? nom.slice(0, -1) : nom);
    if (estDossier) dossiers.add(cheminComplet);
    else fichiers.add(cheminComplet);
  }
  return { fichiers, dossiers };
}

/**
 * Liste les fichiers réellement présents dans le dépôt.
 *
 * @returns {string[]} chemins relatifs, séparés par `/`.
 */
export function listerFichiers(racine) {
  const fichiers = [];
  const parcourir = (dossier) => {
    for (const entree of readdirSync(dossier)) {
      if (IGNORES.has(entree)) continue;
      const complet = join(dossier, entree);
      const stats = statSync(complet);
      if (stats.isDirectory()) {
        parcourir(complet);
        continue;
      }
      if (EXTENSIONS_IGNOREES.has(complet.slice(complet.lastIndexOf('.')))) continue;
      fichiers.push(relative(racine, complet).split(sep).join('/'));
    }
  };
  parcourir(racine);
  return fichiers.sort();
}

/**
 * Indique si un chemin se trouve dans un dossier déclaré (dossier
 * transparent, DUC-V2-064).
 *
 * @param {string} chemin chemin relatif, séparé par `/`.
 * @param {Set<string>} dossiers dossiers déclarés.
 * @returns {boolean}
 */
export function dansDossierDeclare(chemin, dossiers) {
  const fragments = chemin.split('/');
  for (let i = 1; i < fragments.length; i += 1) {
    if (dossiers.has(fragments.slice(0, i).join('/'))) return true;
  }
  return false;
}

/**
 * Exécute le contrôle.
 *
 * @returns {{ok: boolean, manquants: string[], dossiersManquants: string[],
 *   enTrop: string[], total: number, totalDossiers: number}}
 */
export function verifier(racine = RACINE_DEFAUT) {
  const { fichiers: declares, dossiers: dossiersDeclares } = lireArborescence(
    join(racine, 'SPEC', '10-ARBORESCENCE', '01-arborescence-cible.md'),
  );
  const presents = new Set(listerFichiers(racine));

  const manquants = [...declares].filter((chemin) => !presents.has(chemin)).sort();
  const dossiersManquants = [...dossiersDeclares]
    .filter((chemin) => !existsSync(join(racine, chemin)))
    .sort();
  const enTrop = [...presents]
    .filter(
      (chemin) =>
        !declares.has(chemin) && !dansDossierDeclare(chemin, dossiersDeclares),
    )
    .sort();

  return {
    ok:
      manquants.length === 0 &&
      dossiersManquants.length === 0 &&
      enTrop.length === 0,
    manquants,
    dossiersManquants,
    enTrop,
    total: declares.size,
    totalDossiers: dossiersDeclares.size,
  };
}

/* ------------------------------------------------------------------ */
/* Exécution en ligne de commande                                       */
/* ------------------------------------------------------------------ */

if (process.argv[1] && process.argv[1].endsWith('verifier-arborescence.js')) {
  const argumentsCli = process.argv.slice(2);
  const indexRacine = argumentsCli.indexOf('--racine');
  const racine =
    indexRacine >= 0 ? join(process.cwd(), argumentsCli[indexRacine + 1]) : RACINE_DEFAUT;
  const resultat = verifier(racine);

  if (argumentsCli.includes('--json')) {
    console.log(JSON.stringify(resultat, null, 2));
  } else {
    console.log(
      `Arborescence normative : ${resultat.total} fichier(s) et ` +
        `${resultat.totalDossiers} dossier(s) déclarés.`,
    );
    if (resultat.manquants.length) {
      console.log(`\n${resultat.manquants.length} fichier(s) déclaré(s) manquant(s) :`);
      for (const chemin of resultat.manquants) console.log(`  - ${chemin}`);
    }
    if (resultat.dossiersManquants.length) {
      console.log(`\n${resultat.dossiersManquants.length} dossier(s) déclaré(s) manquant(s) :`);
      for (const chemin of resultat.dossiersManquants) console.log(`  - ${chemin}/`);
    }
    if (resultat.enTrop.length) {
      console.log(`\n${resultat.enTrop.length} fichier(s) hors arborescence :`);
      for (const chemin of resultat.enTrop) console.log(`  + ${chemin}`);
    }
    if (resultat.ok) console.log('\nArborescence conforme.');
  }
  process.exit(resultat.ok ? 0 : 1);
}

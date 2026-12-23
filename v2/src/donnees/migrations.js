/**
 * migrations.js — Table de correspondance V1 → V2 et règles de dérivation.
 *
 * La migration est **jouable** : la table de correspondance est versionnée
 * dans `data/migrations/table-correspondance-v1-v2.json`, et les règles
 * appliquées sont décrites ici, en code, pour qu'un catalogue puisse être
 * reconstruit à l'identique.
 */

/** Règle de rattachement `matiere` V1 → `domaine` V2. */
export const MATIERE_V1_A_DOMAINE_V2 = Object.freeze({
  general: 'questions_mixtes',
  burkinafaso: 'burkina_faso',
  culture_generale: 'culture_generale',
  biologie: 'biologie',
  mathematiques: 'mathematiques',
  physique: 'physique',
  chimie: 'chimie',
  svt: 'svt',
  electrotechnique: 'electrotechnique',
  technologie_generale: 'technologie_generale',
  electronique: 'electronique',
  energies_renouvelables: 'energies_renouvelables',
  energie_photovoltaique: 'energie_photovoltaique',
  machines_industrielles: 'machines_industrielles',
  transformateurs: 'transformateurs',
});

/**
 * Règle de dérivation : `categorie` V1 → `theme` V2.
 *
 * La table de correspondance est consultée telle quelle, puis avec la
 * catégorie normalisée (espaces et tirets ramenés à des underscores), afin
 * que les deux écritures de la V1 tombent sur la même entrée.
 */
export function themeDepuisCategorie(categorie, table = {}) {
  if (table[categorie]) return table[categorie];
  const normalise = String(categorie ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  for (const [cle, valeur] of Object.entries(table)) {
    if (cle.trim().toLowerCase().replace(/[\s-]+/g, '_') === normalise) return valeur;
  }
  return String(categorie ?? '')
    .replace(/_/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());
}

/** Règle de dérivation : préfixe de famille V1 → préfixe V2. */
export const FAMILLES_V1 = Object.freeze({
  FR: 'FRANC',
  NEW: 'NOUV',
  IAE: 'IAE',
});

/** Code d'identifiant par domaine. */
export const CODES_DOMAINE = Object.freeze({
  mathematiques: 'MATH',
  physique: 'PHYS',
  chimie: 'CHIM',
  biologie: 'BIOL',
  svt: 'SVT',
  culture_generale: 'CULT',
  burkina_faso: 'BFA',
  questions_mixtes: 'MIXT',
  technologie_generale: 'TECH',
  electrotechnique: 'ELEC',
  electronique: 'ELTO',
  energies_renouvelables: 'ENRG',
  energie_photovoltaique: 'PHVT',
  machines_industrielles: 'MACH',
  transformateurs: 'TRAN',
});

/** Dérive le domaine V2 d'une question V1. */
export function domaineDepuisV1(question) {
  return MATIERE_V1_A_DOMAINE_V2[question?.matiere] ?? question?.matiere ?? null;
}

/** Dérive l'identifiant V2 d'une question V1. */
export function identifiantV2(identifiantV1, domaine, numero) {
  const famille = String(identifiantV1 ?? '')
    .replace(/_/g, '-')
    .split('-')[0];
  const prefixe = FAMILLES_V1[famille] ?? String(famille).slice(0, 6).toUpperCase();
  const code = CODES_DOMAINE[domaine] ?? 'MIXT';
  return `${prefixe}-${code}-${String(numero).padStart(4, '0')}`;
}

/** Index de la table de correspondance, par identifiant V1. */
export function indexerCorrespondance(entrees) {
  const index = new Map();
  for (const entree of entrees ?? []) index.set(entree.v1_id, entree);
  return index;
}

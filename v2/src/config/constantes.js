/**
 * constantes.js — Version de build, drapeaux de fonctionnalité, configuration
 * d'exécution.
 *
 * Ce module ne lit pas `window` : il exporte des constantes, ce qui le rend
 * importable en test.
 */

export const VERSION_BUILD = '2.0.0';

/** Drapeaux de fonctionnalité. */
export const DRAPEAUX = Object.freeze({
  synchronisationCloud: true,
  espaceAdministration: true,
  parcoursSpecialite: true,
  statistiquesApprentissage: true,
  modeHorsLigne: true,
});

/** Durées de vie techniques, en millisecondes. */
export const DELAIS = Object.freeze({
  rafraichissementManifeste: 30 * 60 * 1000,
  synchronisationAutomatique: 5 * 60 * 1000,
  dureeToast: 4000,
});

/** Limites du catalogue. */
export const LIMITES = Object.freeze({
  questionsMaxParSession: 200,
  signalementsMaxParSession: 5,
  longueurMaxExplication: 3000,
});

/** Modes de révision disponibles. */
export const MODES = Object.freeze({
  concoursBlanc: 'concours_blanc',
  entrainementMatiere: 'cible',
  revisionLibre: 'libre',
});

/** Libellés des modes. */
export const LIBELLES_MODES = Object.freeze({
  concoursBlanc: 'Concours blanc',
  entrainementMatiere: 'Entraînement par matière',
  revisionLibre: 'Révision libre',
});

/** Parcours de spécialité. */
export const PARCOURS_SPECIALITE = Object.freeze({
  cle: 'ingenieur_application_energie',
  nom: 'Ingénieur en application de l’énergie',
  domaines: Object.freeze([
    'technologie_generale',
    'electrotechnique',
    'electronique',
    'energies_renouvelables',
    'energie_photovoltaique',
    'machines_industrielles',
    'transformateurs',
  ]),
  seuilParDomaine: 3,
  /**
   * Quota technique du plan `concours-specialite-energie` : c'est la
   * quantité de questions techniques à comparer au total disponible
   * (DUC-V2-366 et DUC-V2-376).
   */
  questionsTechniquesMinimales: 40,
  /**
   * En pratique, il faut 44 questions au total pour que la répartition
   * proportionnelle de 40 questions reste possible sur les 7 domaines.
   */
  minimumRepartitionPossible: 44,
});

/** Configuration d'exécution par environnement. */
export function configurationRuntime(environnement = 'production') {
  const base = {
    environnement,
    version: VERSION_BUILD,
    baseUrl: './',
    cloud: {
      url: '',
      clePublique: '',
      actif: false,
    },
  };
  if (environnement === 'test') {
    return { ...base, cloud: { ...base.cloud, actif: false } };
  }
  return base;
}

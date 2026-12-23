/**
 * parcours-specialite.js — État d'avancement d'une spécialité.
 *
 * Un parcours reste **verrouillé** tant que chaque domaine qu'il exige ne
 * dispose pas du nombre minimal de questions publié. Le message affiché
 * dit exactement ce qui manque.
 */

import { PARCOURS_SPECIALITE } from '../config/constantes.js';

/** Nombre de questions publiées par domaine. */
export function compterParDomaine(questions) {
  const compte = new Map();
  for (const question of questions ?? []) {
    if (question.statut !== 'publie') continue;
    compte.set(question.domaine, (compte.get(question.domaine) ?? 0) + 1);
  }
  return compte;
}

/**
 * État d'avancement d'un parcours.
 *
 * @returns {{
 *   cle: string, nom: string, verrouille: boolean,
 *   domaines: {domaine: string, disponible: number, requis: number, ok: boolean}[],
 *   questions_techniques: number, minimum_technique: number,
 *   manquants: string[], message: string | null
 * }}
 */
export function etatParcours(questions, parcours = PARCOURS_SPECIALITE) {
  const compte = compterParDomaine(questions);
  const domaines = parcours.domaines.map((domaine) => {
    const disponible = compte.get(domaine) ?? 0;
    return {
      domaine,
      disponible,
      requis: parcours.seuilParDomaine,
      ok: disponible >= parcours.seuilParDomaine,
    };
  });
  const questionsTechniques = domaines.reduce((total, d) => total + d.disponible, 0);
  const manquants = domaines.filter((d) => !d.ok).map((d) => d.domaine);
  const minimum = parcours.questionsTechniquesMinimales;
  const verrouille =
    manquants.length > 0 || questionsTechniques < minimum;
  let message = null;
  if (manquants.length > 0) {
    message = `${manquants.length} domaine(s) encore en préparation : ${manquants.join(', ')}.`;
  } else if (questionsTechniques < minimum) {
    message = `Seulement ${questionsTechniques} question(s) technique(s) disponibles sur ${minimum} attendues.`;
  }
  return {
    cle: parcours.cle,
    nom: parcours.nom,
    verrouille,
    domaines,
    questions_techniques: questionsTechniques,
    minimum_technique: minimum,
    minimum_repartition: parcours.minimumRepartitionPossible ?? minimum,
    manquants,
    message,
  };
}

/** Décide si un parcours peut être proposé au candidat. */
export function parcoursDisponible(questions, parcours = PARCOURS_SPECIALITE) {
  return !etatParcours(questions, parcours).verrouille;
}

/**
 * plans-epreuves.js — Chargement et indexation des plans d'épreuve.
 *
 * Un plan d'épreuve est **une donnée** (`data/epreuves/*.json`), jamais du
 * code : le moteur de tirage ne connaît que ce document.
 */

import { ErreurPlan } from '../core/erreurs.js';

/** Chemins des plans livrés avec le dépôt. */
export const PLANS_LIVRES = Object.freeze([
  'concours-blanc-global.json',
  'entrainement-matiere.json',
  'revision-libre.json',
  'concours-specialite-energie.json',
]);

/** Indexe une liste de plans par identifiant. */
export function indexerPlans(plans) {
  const index = new Map();
  for (const plan of plans || []) {
    if (!plan || !plan.id) continue;
    index.set(plan.id, plan);
  }
  return index;
}

/** Retrouve un plan par son identifiant. */
export function trouverPlan(index, identifiant) {
  return index.get(identifiant) ?? null;
}

/**
 * Charge un plan depuis une source JSON (fetch, cache disque, ou fixture
 * de test).
 */
export async function chargerPlan(source, identifiant) {
  const brut = await source(identifiant);
  if (!brut) throw new ErreurPlan(`Plan introuvable : ${identifiant}`, { identifiant });
  return normaliserPlan(brut);
}

/** Valide la structure minimale d'un plan et renvoie sa forme normalisée. */
export function normaliserPlan(plan) {
  if (!plan || typeof plan !== 'object') {
    throw new ErreurPlan('Plan illisible');
  }
  for (const champ of ['id', 'libelle', 'sections', 'comportement']) {
    if (!plan[champ]) {
      throw new ErreurPlan(`Champ manquant dans le plan : ${champ}`, {
        champ,
        identifiant: plan.id ?? null,
      });
    }
  }
  const longueur = plan.longueur ?? { mode: 'fixe', valeur: 0 };
  return {
    ...plan,
    duree_minutes: plan.duree_minutes ?? null,
    longueur,
    sections: plan.sections.map((section) => ({
      repartition: 'proportionnelle',
      ...section,
    })),
    comportement: {
      correction_immediate: false,
      melanger_options: true,
      melanger_questions: true,
      utiliser_leitner: false,
      statut_reussi: 60,
      ...plan.comportement,
    },
  };
}

/** Somme des quotas déclarés par les sections d'un plan. */
export function sommeQuotas(plan) {
  return plan.sections.reduce((total, section) => total + (section.quota ?? 0), 0);
}

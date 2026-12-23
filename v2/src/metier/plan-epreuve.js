/**
 * plan-epreuve.js — Lecture, validation et normalisation d'un plan.
 *
 * Le plan est une **donnée**. Cette couche ne knows rien du moteur de
 * tirage : elle vérifie que le plan est cohérent, et dit s'il est
 * servable au regard du catalogue disponible.
 */

import { ErreurPlan } from '../core/erreurs.js';

/** Contrôles de structure d'un plan. */
export function validerStructure(plan) {
  const erreurs = [];
  if (!plan || typeof plan !== 'object') return ['plan illisible'];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(plan.id ?? '')) {
    erreurs.push(`identifiant invalide : ${plan.id}`);
  }
  if (typeof plan.libelle !== 'string' || plan.libelle.length < 3) {
    erreurs.push('libellé trop court');
  }
  if (!Array.isArray(plan.sections) || plan.sections.length === 0) {
    erreurs.push('au moins une section est requise');
  }
  let somme = 0;
  for (const section of plan.sections ?? []) {
    somme += section.quota ?? 0;
  }
  somme += plan.culture_generale?.quota ?? 0;
  const longueur = plan.longueur ?? {};
  if (longueur.mode === 'fixe' && longueur.valeur !== somme) {
    erreurs.push(`la somme des quotas (${somme}) ne vaut pas la longueur (${longueur.valeur})`);
  }
  return erreurs;
}

/** Normalise un plan : valeurs par défaut, sections homogénéisées. */
export function normaliser(plan) {
  const erreurs = validerStructure(plan);
  if (erreurs.length) {
    throw new ErreurPlan(erreurs.join(' ; '), { identifiant: plan?.id ?? null });
  }
  return {
    duree_minutes: null,
    description: '',
    specialite: null,
    ...plan,
    sections: plan.sections.map((section) => ({
      type: 'domaine',
      repartition: 'proportionnelle',
      ...section,
    })),
    comportement: {
      correction_immediate: false,
      melanger_options: true,
      melanger_questions: true,
      utiliser_leitner: false,
      statut_reussi: 60,
      ...(plan.comportement ?? {}),
    },
    disponibilite: {
      seuil_par_cible: 0,
      ...(plan.disponibilite ?? {}),
    },
  };
}

/** Nombre de questions attendues par le plan. */
export function longueurAttendue(plan) {
  const longueur = plan.longueur ?? { mode: 'fixe' };
  if (longueur.mode === 'fixe') return longueur.valeur ?? 0;
  if (longueur.mode === 'tout_le_catalogue') return null;
  return longueur.choix?.[0]?.valeur ?? null;
}

/**
 * Vérifie si le plan est servable au regard des banques disponibles.
 * Renvoie `{ disponible, manquants, message }`.
 */
export function verifierDisponibilite(plan, disponibleParCible) {
  const seuil = plan.disponibilite?.seuil_par_cible ?? 0;
  const manquants = [];
  for (const section of plan.sections ?? []) {
    if (section.type === 'categorie') {
      for (const theme of section.themes ?? []) {
        const nom = `${section.cibles?.[0] ?? '*'}::${theme}`;
        if ((disponibleParCible.get(nom) ?? 0) < seuil) {
          manquants.push({ cible: nom, disponible: disponibleParCible.get(nom) ?? 0, requis: seuil });
        }
      }
      continue;
    }
    for (const cible of section.cibles ?? []) {
      const nom = section.type === 'domaine' ? cible : `${cible}`;
      const disponible = section.type === 'domaine'
        ? disponibleParCible.get(nom) ?? 0
        : disponibleParCible.get(nom) ?? 0;
      if (disponible < seuil) {
        manquants.push({ cible: nom, disponible, requis: seuil });
      }
    }
  }
  if (manquants.length === 0) {
    return { disponible: true, manquants: [], message: null };
  }
  const message =
    plan.disponibilite?.message_si_indisponible ??
    `Épreuve indisponible : ${manquants
      .map((m) => `${m.cible} (${m.disponible}/${m.requis})`)
      .join(', ')}.`;
  return { disponible: false, manquants, message };
}

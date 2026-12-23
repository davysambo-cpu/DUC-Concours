/**
 * moteur-tirage.js — Composition d'une épreuve à partir d'un plan.
 *
 * Le moteur est une **fonction pure** : il reçoit le plan, les banques de
 * questions et une source d'aléatoire injectable ; il ne lit ni `window`,
 * ni le réseau, ni l'heure système.
 *
 * Algorithme de répartition (conservé à l'identique depuis la V1) :
 *
 *   quota(banque) = max(1, min(|banque|, round(quota_section × |banque| / total)))
 *
 * puis une boucle d'ajustement qui garantit que la somme des quotas d'une
 * section vaut exactement son quota, dès que le total disponible le permet.
 */

import { melanger, melangerOptions, remapperIndexCorrects } from '../core/aleatoire.js';
import { ErreurPlan } from '../core/erreurs.js';

/** Indexe les questions par domaine et par thème. */
export function indexerBanques(questions) {
  const parDomaine = new Map();
  const parTheme = new Map();
  for (const question of questions ?? []) {
    if (question.statut !== 'publie') continue;
    if (!parDomaine.has(question.domaine)) parDomaine.set(question.domaine, []);
    parDomaine.get(question.domaine).push(question);
    const cle = `${question.domaine}::${question.theme}`;
    if (!parTheme.has(cle)) parTheme.set(cle, []);
    parTheme.get(cle).push(question);
  }
  return { parDomaine, parTheme };
}

/** Répartition proportionnelle d'un quota de section entre des banques. */
export function repartitionProportionnelle(banques, quotaSection) {
  const totalDisponible = banques.reduce((total, banque) => total + banque.questions.length, 0);
  const quotas = new Map();
  if (totalDisponible === 0) {
    for (const banque of banques) quotas.set(banque.nom, 0);
    return quotas;
  }
  for (const banque of banques) {
    const quota = Math.max(
      1,
      Math.min(
        banque.questions.length,
        Math.round((quotaSection * banque.questions.length) / totalDisponible),
      ),
    );
    quotas.set(banque.nom, quota);
  }
  return quotas;
}

/** Répartition égale d'un quota de section entre des banques. */
export function repartitionEgale(banques, quotaSection) {
  const quotas = new Map();
  if (banques.length === 0) return quotas;
  const base = Math.floor(quotaSection / banques.length);
  let reste = quotaSection - base * banques.length;
  for (const banque of banques) {
    quotas.set(banque.nom, base + (reste > 0 ? 1 : 0));
    if (reste > 0) reste -= 1;
  }
  return quotas;
}

/** Ajuste les quotas pour atteindre exactement le quota de la section. */
export function ajusterQuotas(banques, quotas, quotaSection) {
  const parNom = new Map(banques.map((banque) => [banque.nom, banque]));
  let ecart = quotaSection - [...quotas.values()].reduce((a, b) => a + b, 0);
  let garde = 0;
  while (ecart !== 0 && garde < 10_000) {
    garde += 1;
    if (ecart > 0) {
      const candidats = banques.filter(
        (banque) => quotas.get(banque.nom) < banque.questions.length,
      );
      if (candidats.length === 0) break;
      const choisi = candidats.reduce((meilleur, banque) => {
        const excedentMeilleur =
          parNom.get(meilleur.nom).questions.length - quotas.get(meilleur.nom);
        const excedent = banque.questions.length - quotas.get(banque.nom);
        return excedent > excedentMeilleur ? banque : meilleur;
      });
      quotas.set(choisi.nom, quotas.get(choisi.nom) + 1);
      ecart -= 1;
    } else {
      const candidats = banques.filter((banque) => quotas.get(banque.nom) > 1);
      if (candidats.length === 0) break;
      const choisi = candidats.reduce((meilleur, banque) =>
        quotas.get(banque.nom) > quotas.get(meilleur.nom) ? banque : meilleur,
      );
      quotas.set(choisi.nom, quotas.get(choisi.nom) - 1);
      ecart += 1;
    }
  }
  return quotas;
}

/** Répartition par ordre de priorité : une banque épuisée cède son quota. */
export function repartitionParOrdre(banques, quotaSection) {
  const tries = [...banques].sort(
    (a, b) => (a.priorite ?? 99) - (b.priorite ?? 99),
  );
  const quotas = new Map();
  let restant = quotaSection;
  for (const banque of tries) {
    const attribue = Math.min(restant, banque.questions.length);
    quotas.set(banque.nom, attribue);
    restant -= attribue;
  }
  if (restant > 0) {
    for (const banque of tries) {
      if (restant === 0) break;
      const disponible = banque.questions.length - quotas.get(banque.nom);
      const attribue = Math.min(restant, disponible);
      quotas.set(banque.nom, quotas.get(banque.nom) + attribue);
      restant -= attribue;
    }
  }
  return quotas;
}

/** Répartition selon le mode déclaré par la section. */
export function repartir(section, banques) {
  switch (section.repartition) {
    case 'egale':
      return repartitionEgale(banques, section.quota);
    case 'ordre':
      return repartitionParOrdre(banques, section.quota);
    case 'proportionnelle':
    default:
      return repartitionProportionnelle(banques, section.quota);
  }
}

/** Banques (domaines ou thèmes) ciblées par une section. */
export function banquesDeSection(section, index) {
  const banques = [];
  if (section.type === 'domaine') {
    for (const cible of section.cibles ?? []) {
      banques.push({
        nom: cible,
        questions: index.parDomaine.get(cible) ?? [],
        priorite: section.priorite,
      });
    }
    return banques;
  }
  if (section.type === 'theme') {
    for (const cible of section.cibles ?? []) {
      for (const [cle, questions] of index.parTheme) {
        if (cle.endsWith(`::${cible}`)) {
          banques.push({ nom: cle, questions, priorite: section.priorite });
        }
      }
    }
    return banques;
  }
  for (const theme of section.themes ?? []) {
    const cle = `${section.cibles?.[0] ?? ''}::${theme}`;
    banques.push({ nom: cle, questions: index.parTheme.get(cle) ?? [], priorite: section.priorite });
  }
  return banques;
}

/** Tirage de la culture générale : alternance des thèmes prioritaires. */
export function tirerCultureGenerale(plan, index, quota, aleatoire, dejaPrises) {
  const configuration = plan.culture_generale ?? {};
  const prioritaires = configuration.themes_prioritaires ?? [];
  const complementaires = configuration.themes_complementaires ?? [];
  const plafond = Math.ceil(quota * 0.4);

  // Les questions de culture générale sont réparties par thème, tous
  // domaines confondus : l'index des thèmes est donc agrégé ici.
  const parThemeGlobale = new Map();
  for (const [cle, questions] of index.parTheme) {
    const theme = cle.split('::').pop();
    if (!parThemeGlobale.has(theme)) parThemeGlobale.set(theme, []);
    parThemeGlobale.get(theme).push(...questions);
  }

  const parTheme = new Map();
  for (const theme of prioritaires) {
    parTheme.set(
      theme,
      (parThemeGlobale.get(theme) ?? []).filter((q) => !dejaPrises.has(q.id)),
    );
  }
  for (const theme of complementaires) {
    if (!parTheme.has(theme)) {
      parTheme.set(
        theme,
        (parThemeGlobale.get(theme) ?? []).filter((q) => !dejaPrises.has(q.id)),
      );
    }
  }
  const tirages = [];
  const restants = new Map([...parTheme].map(([theme, questions]) => [theme, [...questions]]));
  let progression = true;
  while (tirages.length < quota && progression) {
    progression = false;
    for (const theme of [...restants.keys()]) {
      if (tirages.length >= quota) break;
      const disponibles = restants.get(theme);
      if (disponibles.length === 0) continue;
      const dejaPrisTheme = tirages.filter((q) => q.theme === theme).length;
      if (dejaPrisTheme >= plafond) continue;
      const question = disponibles.shift();
      tirages.push(question);
      progression = true;
    }
  }
  return tirages;
}

/**
 * Compose une épreuve.
 *
 * @returns {{
 *   questions: object[],
 *   rapport: {
 *     epreuve_id: string,
 *     total_tire: number,
 *     total_attendu: number,
 *     deficit: number,
 *     par_domaine: Record<string, number>,
 *     par_theme: Record<string, number>,
 *     couvert: boolean,
 *     message: string | null
 *   }
 * }}
 */
export function composerEpreuve(plan, questions, aleatoire, options = {}) {
  if (!plan) throw new ErreurPlan('Plan absent');
  const index = indexerBanques(questions);
  const dejaPrises = new Set();
  const longueur =
    options.longueur ??
    (plan.longueur?.mode === 'fixe' ? plan.longueur.valeur : null) ??
    plan.sections.reduce((total, section) => total + (section.quota ?? 0), 0);

  const parDomaine = {};
  const parTheme = {};
  const tires = [];

  for (const section of plan.sections ?? []) {
    const banques = banquesDeSection(section, index);
    const quotas = repartir(section, banques);
    if (section.repartition === 'proportionnelle') {
      ajusterQuotas(banques, quotas, section.quota);
    }
    for (const banque of banques) {
      const quota = quotas.get(banque.nom) ?? 0;
      if (quota <= 0) continue;
      const candidats = banque.questions.filter((q) => !dejaPrises.has(q.id));
      const choisis = melanger(candidats, aleatoire).slice(0, quota);
      for (const question of choisis) {
        dejaPrises.add(question.id);
        tires.push(question);
      }
    }
  }

  const culture = plan.culture_generale;
  if (culture && culture.quota > 0) {
    const supplement = tirerCultureGenerale(plan, index, culture.quota, aleatoire, dejaPrises);
    for (const question of supplement) {
      dejaPrises.add(question.id);
      tires.push(question);
    }
  }

  const distinctes = dedoublonnerParContenu(tires);
  const ordonnees = plan.comportement?.melanger_questions === false
    ? distinctes
    : melanger(distinctes, aleatoire);

  const finales = plan.comportement?.melanger_options === false
    ? ordonnees
    : ordonnees.map((question) => appliquerMelangeOptions(question, aleatoire));

  for (const question of finales) {
    parDomaine[question.domaine] = (parDomaine[question.domaine] ?? 0) + 1;
    parTheme[question.theme] = (parTheme[question.theme] ?? 0) + 1;
  }

  const totalAttendu = longueur ?? finales.length;
  const deficit = Math.max(0, totalAttendu - finales.length);
  const rapport = {
    epreuve_id: plan.id,
    total_tire: finales.length,
    total_attendu: totalAttendu,
    deficit,
    par_domaine: parDomaine,
    par_theme: parTheme,
    couvert: deficit === 0,
    message:
      deficit > 0
        ? `Épreuve incomplète : ${deficit} question(s) manquante(s) sur ${totalAttendu}.`
        : null,
  };
  return { questions: finales, rapport };
}

/** Retire les questions de contenu identique (même énoncé normalisé). */
export function dedoublonnerParContenu(questions) {
  const vues = new Set();
  const resultat = [];
  for (const question of questions ?? []) {
    const cle = normaliserContenu(question.question);
    if (vues.has(cle)) continue;
    vues.add(cle);
    resultat.push(question);
  }
  return resultat;
}

/** Forme normalisée d'un énoncé, pour comparaison de contenu. */
export function normaliserContenu(texte) {
  return String(texte ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Mélange les propositions et recalcule les index des bonnes réponses. */
export function appliquerMelangeOptions(question, aleatoire) {
  const { options, permutation } = melangerOptions(question.options, aleatoire);
  return {
    ...question,
    options,
    reponses_correctes: remapperIndexCorrects(question.reponses_correctes, permutation),
  };
}

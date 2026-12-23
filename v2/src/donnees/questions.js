/**
 * questions.js — Accès, filtrage, recherche et index par thème et domaine.
 *
 * Aucune fonction ne lit `window`. L'index est reconstruit à la demande
 * pour que les tests restent déterministes.
 */

/** Normalise une chaîne pour la recherche : minuscules, sans accents. */
export function normaliserRecherche(texte) {
  return String(texte ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Construit l'index de questions à partir d'une liste de domaines. */
export function construireIndex(domaines) {
  const index = {
    toutes: [],
    parDomaine: new Map(),
    parTheme: new Map(),
    parIdentifiant: new Map(),
  };
  for (const [domaine, questions] of Object.entries(domaines ?? {})) {
    index.parDomaine.set(domaine, questions ?? []);
    for (const question of questions ?? []) {
      index.toutes.push(question);
      index.parIdentifiant.set(question.id, question);
      const cle = `${domaine}::${question.theme}`;
      if (!index.parTheme.has(cle)) index.parTheme.set(cle, []);
      index.parTheme.get(cle).push(question);
    }
  }
  return index;
}

/** Questions publiées d'un domaine. */
export function publiees(questions) {
  return (questions ?? []).filter((q) => q.statut === 'publie');
}

/** Filtre par domaine, thème et statut. */
export function filtrer(questions, filtres = {}) {
  return (questions ?? []).filter((question) => {
    if (filtres.domaine && question.domaine !== filtres.domaine) return false;
    if (filtres.theme && question.theme !== filtres.theme) return false;
    if (filtres.statut && question.statut !== filtres.statut) return false;
    if (filtres.type && question.type !== filtres.type) return false;
    if (filtres.difficulte && question.difficulte !== filtres.difficulte) return false;
    return true;
  });
}

/** Recherche plein texte sur l'énoncé, les propositions et le thème. */
export function rechercher(questions, requete) {
  const cible = normaliserRecherche(requete);
  if (!cible) return [...(questions ?? [])];
  const mots = cible.split(/\s+/).filter(Boolean);
  return (questions ?? []).filter((question) => {
    const foin = normaliserRecherche(
      `${question.question} ${(question.options ?? []).join(' ')} ${question.theme ?? ''}`,
    );
    return mots.every((mot) => foin.includes(mot));
  });
}

/** Thèmes d'un domaine, triés. */
export function themesDe(domaines, domaine) {
  const themes = new Set();
  for (const question of domaines?.[domaine] ?? []) themes.add(question.theme);
  return [...themes].sort((a, b) => a.localeCompare(b, 'fr'));
}

/** Domaines effectivement couverts par une liste de questions. */
export function domainesCouverts(questions) {
  return [...new Set((questions ?? []).map((q) => q.domaine))].sort();
}

/** Retrouve une question par son identifiant. */
export function parIdentifiant(index, identifiant) {
  return index?.parIdentifiant?.get(identifiant) ?? null;
}

/** Empreinte stable d'une question, pour la comparaison de contenu. */
export function empreinteQuestion(question) {
  return normaliserRecherche(question?.question ?? '');
}

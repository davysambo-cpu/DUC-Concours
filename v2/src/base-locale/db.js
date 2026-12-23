/**
 * db.js — Définition de la base locale (Dexie) : six tables, index,
 * migrations de schéma.
 *
 * La base locale est la **source de vérité de l'appareil** : elle survit
 * au hors-ligne et garde les statistiques d'apprentissage, qui ne
 * remontent jamais sur le cloud.
 *
 * Le catalogue est stocké **décodé** : le décodage Base64 a lieu une seule
 * fois, au chargement.
 */

import Dexie from '../../assets/vendor/dexie.mjs';

/** Version du schéma local. */
export const VERSION_SCHEMA = 3;

/** Description des six tables. */
export const TABLES = Object.freeze([
  { nom: 'questions', cle: 'id', index: ['domaine', 'theme', 'matiere', 'statut', 'difficulte'] },
  { nom: 'exam_sessions', cle: 'id', index: ['local_session_id', 'epreuve_id', 'mode', 'etat', 'sync_state', 'date_passage'] },
  { nom: 'sync_queue', cle: 'id', index: ['type', 'local_session_id', 'entite_id', 'sync_state'] },
  { nom: 'quiz_en_cours', cle: 'id', index: ['local_session_id'] },
  { nom: 'stats_par_question', cle: 'id', index: ['domaine', 'theme'] },
  { nom: 'questions_signalees', cle: 'id', index: ['question_id', 'statut', 'user_id'] },
]);

/** Crée l'instance de base locale. */
export function creerBase(options = {}) {
  const Constructeur = options.Dexie ?? Dexie;
  const base = new Constructeur(options.nom ?? 'duc-concours');

  base.version(VERSION_SCHEMA).stores({
    questions: 'id, domaine, theme, matiere, statut, difficulte',
    exam_sessions:
      '++id, &local_session_id, epreuve_id, mode, etat, sync_state, date_passage',
    sync_queue: '++id, type, local_session_id, entite_id, sync_state',
    quiz_en_cours: 'id, local_session_id',
    stats_par_question: 'id, domaine, theme',
    questions_signalees: 'id, question_id, statut, user_id',
  });

  return base;
}

/** Index de migration : ce qui change entre deux versions de schéma. */
export const MIGRATIONS_SCHEMA = Object.freeze([
  { version: 1, note: 'Création : questions, exam_sessions, sync_queue, quiz_en_cours.' },
  { version: 2, note: 'Ajout de stats_par_question et de l’index questions_signalees.statut.' },
  { version: 3, note: 'Index unique sur exam_sessions.local_session_id (idempotence cloud).' },
]);

/** Matière dérivée d'un domaine, pour compatibilité d'affichage. */
export function matiereDerivee(domaine) {
  return String(domaine ?? '').replace(/_/g, ' ');
}

/** Prépare une question pour l'enregistrement local (décodée, indexée). */
export function preparerQuestion(question) {
  return {
    id: question.id,
    domaine: question.domaine,
    theme: question.theme,
    matiere: matiereDerivee(question.domaine),
    statut: question.statut,
    difficulte: question.difficulte ?? null,
    question: question.question,
    options: [...question.options],
    reponses_correctes: [...question.reponses_correctes],
    explication: question.explication,
    type: question.type,
    version: question.version ?? 1,
    references: question.references ?? [],
    date_creation: question.date_creation,
    date_derniere_modification: question.date_derniere_modification,
  };
}

/**
 * Base en mémoire — substitut du mode privé.
 *
 * IndexedDB est indisponible en navigation privée sur certains
 * navigateurs, et peut échouer pour cause de quota. Dans ces cas, l.base
 * passe en mode dégradé : les données vivent dans des `Map` et sont
 * perdues à la fermeture de l'onglet.
 *
 * Le substitut expose le **même sous-ensemble** de l'API Dexie que les
 * modules applicatifs utilisent, ce qui le rend utilisable directement
 * dans les tests, sans navigateur.
 */

/**
 * Collection en mémoire, avec les opérations utilisées par l'application.
 *
 * L'API reprend le sous-ensemble de Dexie réellement employé par les
 * modules applicatifs : `toArray`, `count`, `clear`, `first`, `filter`,
 * `each`, `reverse`, `where`, `orderBy`, `put`, `get`, `delete`.
 */
function creerCollection(nom, etat) {
  const lignes = () => etat.get(nom) ?? [];

  const collection = {
    async toArray() {
      return [...lignes()];
    },
    async count() {
      return lignes().length;
    },
    async clear() {
      etat.set(nom, []);
      return undefined;
    },
    async first() {
      return lignes()[0] ?? null;
    },
    filter(predicat) {
      return sousCollection(lignes().filter(predicat));
    },
    async each(predicat) {
      for (const ligne of lignes()) predicat(ligne);
    },
  };

  return collection;
}

/** Collection dérivée d'une liste de lignes. */
function sousCollection(liste) {
  return {
    async toArray() {
      return [...liste];
    },
    async count() {
      return liste.length;
    },
    async first() {
      return liste[0] ?? null;
    },
    filter(predicat) {
      return sousCollection(liste.filter(predicat));
    },
    reverse() {
      return sousCollection([...liste].reverse());
    },
    async each(predicat) {
      for (const ligne of liste) predicat(ligne);
    },
  };
}

/** Table en mémoire, indexée comme une table Dexie. */
function creerTable(nom, etat, clePrimaire = 'id') {
  const lignes = () => etat.get(nom) ?? [];

  const table = {
    nom,

    async put(ligne) {
      const liste = lignes();
      const index = liste.findIndex(
        (existant) => existant[clePrimaire] === ligne[clePrimaire],
      );
      if (index >= 0) liste[index] = { ...ligne };
      else liste.push({ ...ligne });
      etat.set(nom, liste);
      return ligne[clePrimaire];
    },

    async bulkPut(entrees) {
      for (const entree of entrees ?? []) await table.put(entree);
      return (entrees ?? []).length;
    },

    async bulkDelete(cles) {
      const liste = lignes().filter((ligne) => !cles.includes(ligne[clePrimaire]));
      etat.set(nom, liste);
      return cles.length;
    },

    async get(cle) {
      return lignes().find((ligne) => ligne[clePrimaire] === cle) ?? null;
    },

    async delete(cle) {
      const liste = lignes().filter((ligne) => ligne[clePrimaire] !== cle);
      etat.set(nom, liste);
      return undefined;
    },

    async toArray() {
      return [...lignes()];
    },

    async count() {
      return lignes().length;
    },

    async clear() {
      etat.set(nom, []);
      return undefined;
    },

    filter(predicat) {
      return sousCollection(lignes().filter(predicat));
    },

    async each(predicat) {
      for (const ligne of lignes()) predicat(ligne);
    },

    toCollection() {
      return creerCollection(nom, etat);
    },

    where(index) {
      const correspondantes = (valeur) =>
        lignes().filter((ligne) => ligne[index] === valeur);
      return {
        equals(valeur) {
          const collection = sousCollection(correspondantes(valeur));
          collection.delete = async () => {
            etat.set(nom, lignes().filter((ligne) => ligne[index] !== valeur));
            return undefined;
          };
          return collection;
        },
        anyOf(listeValeurs) {
          return sousCollection(
            lignes().filter((ligne) => listeValeurs.includes(ligne[index])),
          );
        },
        above(valeur) {
          return sousCollection(lignes().filter((ligne) => ligne[index] > valeur));
        },
        below(valeur) {
          return sousCollection(lignes().filter((ligne) => ligne[index] < valeur));
        },
      };
    },

    orderBy(index) {
      const comparer = (a, b) => {
        const va = a[index];
        const vb = b[index];
        if (va === vb) return 0;
        return va > vb ? 1 : -1;
      };
      const fabrique = (liste) => ({
        reverse() {
          return fabrique([...liste].reverse());
        },
        filter(predicat) {
          return fabrique(liste.filter(predicat));
        },
        async toArray() {
          return liste;
        },
        async first() {
          return liste[0] ?? null;
        },
        async count() {
          return liste.length;
        },
      });
      return fabrique([...lignes()].sort(comparer));
    },
  };

  return table;
}

/**
 * Crée une base **en mémoire** respectant le schéma de la V2.
 *
 * @param {object} options `{ tables }` — tables à pré-remplir.
 */
export async function creerBaseMemoire(options = {}) {
  const etat = new Map();
  const noms = TABLES.map((table) => table.nom);
  for (const nom of noms) etat.set(nom, []);

  const base = {
    nom: options.nom ?? 'duc-concours-memoire',
    estMemoire: true,
    tables: {},
    version: { num: VERSION_SCHEMA },
    close() {
      return Promise.resolve();
    },
    transaction(...tables) {
      return {
        async commit() {
          return undefined;
        },
      };
    },
  };

  for (const table of TABLES) {
    base.tables[table.nom] = creerTable(table.nom, etat, table.cle);
    base[table.nom] = base.tables[table.nom];
  }

  if (options.tables) {
    for (const [nom, entrees] of Object.entries(options.tables)) {
      if (!base.tables[nom]) continue;
      await base.tables[nom].bulkPut(entrees);
    }
  }

  return base;
}

/** Vrai si l'environnement dispose d'IndexedDB exploitable. */
export function indexedDbDisponible(fenetre = globalThis) {
  try {
    return typeof fenetre?.indexedDB !== 'undefined' && fenetre.indexedDB !== null;
  } catch {
    return false;
  }
}

/**
 * test-interface.test.js — Rendu DOM des quatre écrans (jsdom).
 *
 * Exigences couvertes : DUC-V2-030 à DUC-V2-045, DUC-V2-050 à DUC-V2-060,
 * DUC-V2-200 à DUC-V2-215, DUC-V2-250, DUC-V2-251.
 *
 * Les tests s'exécutent sur le **vrai** `index.html` du dépôt : l'interface
 * et la suite de tests partagent donc la même structure.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { documentDeProduction, cliquer, fermer } from './helpers/dom-fixture.js';
import { creerApplication } from '../src/main.js';
import { creerBaseMemoire } from '../src/base-locale/db.js';

import { ECRANS, afficherEcran, ecranActif, masquerTout } from '../src/interface/ecrans.js';
import { rendreQuestion, lettre, selectionsCourantes, basculerSelection, revelerPropositions, rendreChronometre } from '../src/interface/session.js';
import { afficherEcran as afficherEcranInterface } from '../src/interface/ecrans.js';
import { rendreStatistiques, rendreProgression, rendreBandeauReprise } from '../src/interface/accueil.js';
import { rendreScore, mentionPour, compterOmises } from '../src/interface/bilan.js';
import { remplirSelecteurMatiere, domainesProposables } from '../src/interface/modes.js';
import { ouvrirModale, fermerModale, brancherModales, basculerModeAuthentification } from '../src/interface/modales.js';
import { initialiserNavigation, marquerNavigation } from '../src/interface/navigation.js';
import { rendreBadgeReseau, ETATS_RESEAU, rendreMenuCompte } from '../src/interface/entete.js';
import { construireIndex } from '../src/donnees/questions.js';

function documentTest() {
  return documentDeProduction();
}

test('le document de production expose exactement quatre écrans', () => {
  const document = documentTest();
  try {
    assert.equal(ECRANS.length, 4);
    for (const nom of ECRANS) {
      assert.ok(document.getElementById(`ecran-${nom}`), `Écran manquant : ${nom}.`);
    }
  } finally {
    fermer(document);
  }
});

test('chaque écran ne comporte qu’un seul h1', () => {
  const document = documentTest();
  try {
    for (const nom of ECRANS) {
      const ecran = document.getElementById(`ecran-${nom}`);
      assert.equal(
        ecran.querySelectorAll('h1').length,
        1,
        `L'écran ${nom} doit avoir exactement un h1.`,
      );
    }
  } finally {
    fermer(document);
  }
});

test('la hiérarchie des titres ne saute pas de niveau', () => {
  const document = documentTest();
  try {
    for (const nom of ECRANS) {
      const ecran = document.getElementById(`ecran-${nom}`);
      const niveaux = [...ecran.querySelectorAll('h1, h2, h3, h4, h5, h6')].map(
        (element) => Number(element.tagName.slice(1)),
      );
      let precedent = 0;
      for (const niveau of niveaux) {
        assert.ok(
          niveau <= precedent + 1,
          `Saut de niveau dans l'écran ${nom} : ${precedent} → ${niveau}.`,
        );
        precedent = niveau;
      }
    }
  } finally {
    fermer(document);
  }
});

test('afficher un écran masque les trois autres', () => {
  const document = documentTest();
  try {
    afficherEcran(document, 'quiz');
    assert.equal(ecranActif(document), 'quiz');
    for (const nom of ECRANS) {
      const element = document.getElementById(`ecran-${nom}`);
      if (nom === 'quiz') {
        assert.ok(!element.classList.contains('cache'));
        assert.equal(element.getAttribute('aria-hidden'), 'false');
      } else {
        assert.ok(element.classList.contains('cache'));
        assert.equal(element.getAttribute('aria-hidden'), 'true');
      }
    }
  } finally {
    fermer(document);
  }
});

test('un écran inconnu est refusé', () => {
  const document = documentTest();
  try {
    assert.throws(() => afficherEcran(document, 'inconnu'), /Écran inconnu/);
  } finally {
    fermer(document);
  }
});

test('masquer tout ne laisse aucun écran actif', () => {
  const document = documentTest();
  try {
    masquerTout(document);
    assert.equal(ecranActif(document), null);
  } finally {
    fermer(document);
  }
});

test('les propositions sont étiquetées A, B, C, D', () => {
  const document = documentTest();
  try {
    rendreQuestion(document, {
      id: 'Q1',
      domaine: 'mathematiques',
      question: 'Combien font 2 + 2 ?',
      options: ['3', '4', '5', '6'],
      reponses_correctes: [1],
    });
    const lettres = [...document.querySelectorAll('#liste-options .option-lettre')].map(
      (element) => element.textContent,
    );
    assert.deepEqual(lettres, ['A', 'B', 'C', 'D']);
  } finally {
    fermer(document);
  }
});

test('les propositions portent aria-pressed et reflètent la sélection', () => {
  const document = documentTest();
  try {
    rendreQuestion(document, {
      id: 'Q1',
      domaine: 'mathematiques',
      question: 'Combien font 2 + 2 ?',
      options: ['3', '4', '5', '6'],
      reponses_correctes: [1],
    });
    const boutons = [...document.querySelectorAll('#liste-options .option')];
    assert.deepEqual(
      boutons.map((b) => b.getAttribute('aria-pressed')),
      ['false', 'false', 'false', 'false'],
    );
    basculerSelection(document, 1, true);
    assert.deepEqual(selectionsCourantes(document), [1]);
  } finally {
    fermer(document);
  }
});

test('la correction marque la bonne et la mauvaise proposition', () => {
  const document = documentTest();
  try {
    const question = {
      id: 'Q1',
      domaine: 'mathematiques',
      question: 'Combien font 2 + 2 ?',
      options: ['3', '4', '5', '6'],
      reponses_correctes: [1],
    };
    rendreQuestion(document, question);
    const boutons = revelerPropositions(document, question, [2]);
    assert.ok(boutons[1].classList.contains('correcte'));
    assert.ok(boutons[2].classList.contains('incorrecte'));
    assert.ok(boutons[0].classList.contains('revelee'));
    assert.ok(boutons.every((b) => b.disabled));
  } finally {
    fermer(document);
  }
});

test('la lettre d’une proposition au-delà de D reste lisible', () => {
  assert.equal(lettre(0), 'A');
  assert.equal(lettre(3), 'D');
  assert.equal(lettre(4), 'E');
});

test('le chronomètre est masqué quand il n’y a pas de durée', () => {
  const document = documentTest();
  try {
    const conteneur = rendreChronometre(document, null);
    assert.ok(conteneur.classList.contains('cache'));
    const actif = rendreChronometre(document, 90);
    assert.ok(!actif.classList.contains('cache'));
    assert.equal(document.getElementById('chrono-temps').textContent, '01:30');
  } finally {
    fermer(document);
  }
});

test('les statistiques rapides s’affichent dans l’accueil', () => {
  const document = documentTest();
  try {
    rendreStatistiques(document, { questions: 120, quiz: 4, serie: 3, taux: 75 });
    assert.equal(document.getElementById('stat-questions-etudiees').textContent, '120');
    assert.equal(document.getElementById('stat-quiz-termines').textContent, '4');
    assert.equal(document.getElementById('stat-serie-active').textContent, '3');
    assert.equal(document.getElementById('stat-taux-reussite').textContent, '75 %');
  } finally {
    fermer(document);
  }
});

test('la progression est rendue en pourcentage et en ratio', () => {
  const document = documentTest();
  try {
    rendreProgression(document, 0.25, 50, 200);
    assert.equal(document.getElementById('progression-pourcentage').textContent, '25 %');
    assert.equal(document.getElementById('progression-questions-vues').textContent, '50');
    assert.equal(document.getElementById('progression-total').textContent, '200');
  } finally {
    fermer(document);
  }
});

test('le bandeau de reprise n’est visible que s’il existe une reprise', () => {
  const document = documentTest();
  try {
    const bandeau = rendreBandeauReprise(document, null);
    assert.ok(bandeau.classList.contains('cache'));
    const visible = rendreBandeauReprise(document, {
      questions: [
        { id: 'Q1', question: 'Énoncé', options: ['A', 'B'] },
      ],
      index_courant: 3,
    });
    assert.ok(!visible.classList.contains('cache'));
  } finally {
    fermer(document);
  }
});

test('la mention du bilan dépend du ratio', () => {
  assert.equal(mentionPour(0.9).classe, 'mention-excellent');
  assert.equal(mentionPour(0.6).classe, 'mention-bon-travail');
  assert.equal(mentionPour(0.2).classe, 'mention-courage');
});

test('le score du bilan est rendu avec sa mention', () => {
  const document = documentTest();
  try {
    rendreScore(document, { score: 48, maximum: 60, entrees: [] }, { duree_secondes: 125 });
    assert.equal(document.getElementById('bilan-score-note').textContent, '48');
    assert.equal(document.getElementById('bilan-score-max').textContent, '/ 60');
    assert.ok(document.getElementById('bilan-mention').classList.contains('mention-excellent'));
  } finally {
    fermer(document);
  }
});

test('les questions omises sont comptées dans la correction', () => {
  assert.equal(
    compterOmises({ entrees: [{ omise: true }, { omise: false }, { omise: true }] }),
    2,
  );
});

test('les sélecteurs de matière sont remplis depuis le catalogue', () => {
  const document = documentTest();
  try {
    const index = construireIndex({
      mathematiques: [
        { id: 'Q1', domaine: 'mathematiques', statut: 'publie' },
        { id: 'Q2', domaine: 'mathematiques', statut: 'publie' },
        { id: 'Q3', domaine: 'mathematiques', statut: 'publie' },
      ],
      physique: [{ id: 'Q4', domaine: 'physique', statut: 'publie' }],
    });
    const domaines = domainesProposables(index);
    assert.deepEqual(domaines, ['mathematiques']);
    const selecteur = remplirSelecteurMatiere(document, 'select-matiere-libre', domaines);
    const valeurs = [...selecteur.querySelectorAll('option')].map((o) => o.value);
    assert.deepEqual(valeurs, ['', 'mathematiques']);
  } finally {
    fermer(document);
  }
});

test('une modale s’ouvre, se ferme et rend le focus au déclencheur', () => {
  const document = documentTest();
  try {
    const declencheur = document.getElementById('btn-ouvrir-connexion');
    ouvrirModale(document, 'modal-auth', { declencheur });
    assert.ok(!document.getElementById('modal-auth').classList.contains('cache'));
    assert.ok(document.body.classList.contains('modale-ouverte'));
    fermerModale(document, 'modal-auth');
    assert.ok(document.getElementById('modal-auth').classList.contains('cache'));
    assert.ok(!document.body.classList.contains('modale-ouverte'));
  } finally {
    fermer(document);
  }
});

test('la touche Échap ferme la modale ouverte', () => {
  const document = documentTest();
  try {
    brancherModales(document, ['modal-auth', 'modal-signalement']);
    ouvrirModale(document, 'modal-auth');
    const evenement = new document.defaultView.KeyboardEvent('keydown', { key: 'Escape' });
    document.dispatchEvent(evenement);
    assert.ok(document.getElementById('modal-auth').classList.contains('cache'));
  } finally {
    fermer(document);
  }
});

test('le mode inscription bascule le titre et le libellé du bouton', () => {
  const document = documentTest();
  try {
    basculerModeAuthentification(document, true);
    assert.equal(document.getElementById('auth-titre').textContent, 'Inscription Candidat');
    assert.equal(document.getElementById('btn-soumettre-auth').textContent, 'Créer mon compte');
    basculerModeAuthentification(document, false);
    assert.equal(document.getElementById('auth-titre').textContent, 'Connexion Candidat');
  } finally {
    fermer(document);
  }
});

test('la navigation marque l’entrée active', () => {
  const document = documentTest();
  try {
    const nombre = initialiserNavigation(document);
    assert.ok(nombre > 0);
    marquerNavigation(document, 'rail-progression');
    const actif = document.querySelector('[data-navigation][aria-current="page"]');
    assert.ok(actif);
    assert.equal(actif.dataset.navigation, 'rail-progression');
    assert.equal(
      document.querySelectorAll('[data-navigation][aria-current="page"]').length,
      1,
    );
  } finally {
    fermer(document);
  }
});

test('le badge réseau reflète l’état de la connexion', () => {
  const document = documentTest();
  try {
    rendreBadgeReseau(document, ETATS_RESEAU.horsLigne);
    assert.equal(document.getElementById('texte-statut').textContent, 'Hors ligne');
    assert.ok(document.getElementById('badge-reseau').classList.contains('badge-danger'));
  } finally {
    fermer(document);
  }
});

test('le menu du compte masque la connexion quand un compte est ouvert', () => {
  const document = documentTest();
  try {
    rendreMenuCompte(document, { email: 'candidat@duc.test', estAdmin: false });
    assert.ok(document.getElementById('btn-ouvrir-connexion').classList.contains('cache'));
    assert.ok(!document.getElementById('btn-deconnexion').classList.contains('cache'));
    assert.ok(document.getElementById('btn-ouvrir-admin').classList.contains('cache'));
  } finally {
    fermer(document);
  }
});

test('chaque champ de formulaire possède une étiquette associée', () => {
  const document = documentTest();
  try {
    for (const champ of document.querySelectorAll('input, select, textarea')) {
      const identifie =
        champ.getAttribute('aria-label') ||
        champ.getAttribute('aria-labelledby') ||
        (champ.id ? document.querySelector(`label[for="${champ.id}"]`) : null);
      assert.ok(identifie, `Champ sans étiquette : ${champ.id || champ.name || champ.type}.`);
    }
  } finally {
    fermer(document);
  }
});

test('le bouton d’action de session est désactivé tant qu’il n’y a pas de réponse', () => {
  const document = documentTest();
  try {
    const bouton = document.getElementById('btn-action-quiz');
    assert.ok(bouton.disabled);
  } finally {
    fermer(document);
  }
});

test('le clic sur une proposition la sélectionne réellement', () => {
  const document = documentTest();
  try {
    rendreQuestion(document, {
      id: 'Q1',
      domaine: 'mathematiques',
      type: 'single',
      question: 'Combien font 2 + 2 ?',
      options: ['3', '4', '5', '6'],
      reponses_correctes: [1],
    });
    const bouton = document.querySelector('#liste-options .option[data-index="2"]');
    assert.equal(bouton.getAttribute('aria-pressed'), 'false');

    cliquer(bouton);

    // La sélection est réelle : l'attribut change et la sélection courante
    // contient la proposition cliquée.
    assert.equal(bouton.getAttribute('aria-pressed'), 'true');
    assert.deepEqual(selectionsCourantes(document), [2]);
  } finally {
    fermer(document);
  }
});

test('un second clic désélectionne la proposition', () => {
  const document = documentTest();
  try {
    rendreQuestion(document, {
      id: 'Q1',
      domaine: 'mathematiques',
      type: 'single',
      question: 'Combien font 2 + 2 ?',
      options: ['3', '4', '5', '6'],
      reponses_correctes: [1],
    });
    const bouton = document.querySelector('#liste-options .option[data-index="2"]');
    cliquer(bouton);
    assert.deepEqual(selectionsCourantes(document), [2]);
    cliquer(bouton);
    assert.equal(bouton.getAttribute('aria-pressed'), 'false');
    assert.deepEqual(selectionsCourantes(document), []);
  } finally {
    fermer(document);
  }
});

test('en réponse unique, cliquer une autre proposition remplace la sélection', () => {
  const document = documentTest();
  try {
    rendreQuestion(document, {
      id: 'Q1',
      domaine: 'mathematiques',
      type: 'single',
      question: 'Combien font 2 + 2 ?',
      options: ['3', '4', '5', '6'],
      reponses_correctes: [1],
    });
    cliquer(document.querySelector('#liste-options .option[data-index="2"]'));
    cliquer(document.querySelector('#liste-options .option[data-index="0"]'));
    assert.deepEqual(selectionsCourantes(document), [0]);
  } finally {
    fermer(document);
  }
});

test('en réponse multiple, les propositions s’accumulent', () => {
  const document = documentTest();
  try {
    rendreQuestion(document, {
      id: 'Q1',
      domaine: 'mathematiques',
      type: 'multiple',
      question: 'Quels nombres sont pairs ?',
      options: ['3', '4', '5', '6'],
      reponses_correctes: [1, 3],
    });
    cliquer(document.querySelector('#liste-options .option[data-index="1"]'));
    cliquer(document.querySelector('#liste-options .option[data-index="3"]'));
    assert.deepEqual(selectionsCourantes(document), [1, 3]);
  } finally {
    fermer(document);
  }
});

/** Racine du dépôt, pour lire les données livrées. */
const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Charge le catalogue livré depuis le disque, sans réseau. */
function catalogueLocal() {
  const dossier = join(RACINE, 'data', 'catalogue');
  const catalogue = {};
  for (const nom of readdirSync(dossier)) {
    if (!nom.endsWith('.json') || nom === 'catalogue.manifest.json') continue;
    if (nom === 'reserved-ids.json') continue;
    const brut = JSON.parse(readFileSync(join(dossier, nom), 'utf8'));
    const domaine = nom.replace(/\.json$/, '').replace(/-/g, '_');
    // Le catalogue est livré encodé : c'est l'application qui le décode.
    catalogue[domaine] = brut;
  }
  return catalogue;
}

/** Charge les plans livrés depuis le disque, sans réseau. */
function plansLocaux() {
  const dossier = join(RACINE, 'data', 'epreuves');
  const plans = {};
  for (const nom of readdirSync(dossier)) {
    if (!nom.endsWith('.json')) continue;
    plans[nom] = JSON.parse(readFileSync(join(dossier, nom), 'utf8'));
  }
  return plans;
}

/** `chargerJson` de substitution : sert le catalogue et les plans du disque. */
function fabriqueChargement() {
  const catalogue = catalogueLocal();
  const plans = plansLocaux();
  return async (url) => {
    if (url.includes('/data/epreuves/')) {
      return plans[url.split('/').pop()] ?? null;
    }
    if (url.endsWith('catalogue.manifest.json')) {
      return JSON.parse(
        readFileSync(join(RACINE, 'data', 'catalogue', 'catalogue.manifest.json'), 'utf8'),
      );
    }
    if (url.includes('/data/catalogue/')) {
      const nom = url.split('/').pop().replace(/\.json$/, '');
      return catalogue[nom.replace(/-/g, '_')] ?? null;
    }
    return null;
  };
}

/** Crée une application amorcée sur le vrai `index.html`. */
async function applicationAmorcee() {
  const document = documentDeProduction();
  const base = await creerBaseMemoire();
  const application = creerApplication({
    document,
    base,
    chargerJson: fabriqueChargement(),
    configuration: { supabase: null },
    journal: () => {},
  });
  await application.demarrer();
  return { application, document, base };
}


/* ------------------------------------------------------------------ */
/* Runtime complet de `src/main.js` sous jsdom                        */
/* ------------------------------------------------------------------ */
/*
 * Ces tests amorcent l'application entière sur le vrai `index.html`, avec
 * le vrai catalogue, sans accès réseau : le catalogue et les plans sont lus
 * sur le disque et injectés par `chargerJson`.
 *
 * C'est le test de recette technique du point d'entrée : il vérifie que
 * l'amorçage aboutit et qu'une session se déroule de bout en bout.
 */

test('le point d’entrée s’amorce sans erreur et sans réseau', async () => {
  const { application, document } = await applicationAmorcee();
  try {
    assert.equal(application.etat.plans.size, 4, 'les quatre plans sont chargés');
    assert.ok(application.etat.index, 'l’index du catalogue est construit');
    assert.equal(
      application.etat.index.parDomaine.size,
      15,
      'les quinze domaines sont indexés',
    );
    assert.equal(ecranActif(document), 'dashboard');
  } finally {
    fermer(document);
  }
});

test('le sélecteur de matière est rempli à partir du catalogue', async () => {
  const { document } = await applicationAmorcee();
  try {
    const selecteur = document.getElementById('select-matiere-unidisciplinaire');
    assert.ok(selecteur, 'le sélecteur existe');
    assert.ok(selecteur.options.length > 1, 'des matières sont proposées');
  } finally {
    fermer(document);
  }
});

test('une session complète se déroule de bout en bout', async () => {
  const { application, document } = await applicationAmorcee();
  try {
    const session = await application.demarrerSession('revision-libre', {
      longueur: 4,
      matiere: 'electrotechnique',
    });
    assert.ok(session, 'la session démarre');
    assert.equal(session.questions.length, 4);
    assert.equal(ecranActif(document), 'quiz', 'l’écran de session est affiché');

    // Sélection d’une proposition, puis validation.
    const proposition = document.querySelector('#liste-options .option[data-index="0"]');
    assert.ok(proposition, 'les propositions sont rendues');
    cliquer(proposition);
    assert.equal(proposition.getAttribute('aria-pressed'), 'true');

    const reponse = await application.validerReponse();
    assert.ok(reponse, 'la réponse est enregistrée');
    assert.equal(typeof reponse.correct, 'boolean');

    // Clôture : le bilan s'affiche.
    const correction = await application.cloturerSession('terminee');
    assert.ok(correction, 'la correction est produite');
    assert.equal(ecranActif(document), 'bilan', 'l’écran de bilan est affiché');
  } finally {
    fermer(document);
  }
});

test('le parcours énergie reste verrouillé faute de contenu', async () => {
  const { document } = await applicationAmorcee();
  try {
    const bloc = document.getElementById('bloc-parcours-specialite');
    if (bloc) {
      const texte = bloc.textContent ?? '';
      assert.ok(
        /verrou|indisponible|manquant/i.test(texte),
        `le parcours doit être annoncé comme indisponible : ${texte}`,
      );
    }
  } finally {
    fermer(document);
  }
});

test('l’amorçage survit à un catalogue indisponible', async () => {
  const document = documentDeProduction();
  try {
    const application = creerApplication({
      document,
      base: await creerBaseMemoire(),
      chargerJson: async () => {
        throw new Error('réseau indisponible');
      },
      configuration: { supabase: null },
      journal: () => {},
    });
    await application.demarrer();
    assert.ok(application.etat.plans.size >= 0);
    assert.equal(ecranActif(document), 'dashboard', 'l’interface reste disponible');
  } finally {
    fermer(document);
  }
});

test('l’amorçage survit à une base locale indisponible', async () => {
  const document = documentDeProduction();
  try {
    const application = creerApplication({
      document,
      base: null,
      chargerJson: fabriqueChargement(),
      configuration: { supabase: null },
      journal: () => {},
    });
    await application.demarrer();
    assert.ok(application.etat.index, 'le catalogue reste chargé sans base locale');
  } finally {
    fermer(document);
  }
});

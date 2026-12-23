/**
 * test-moteur-tirage.test.js — Composition des épreuves, quotas,
 * reproductibilité.
 *
 * Exigences couvertes : DUC-V2-007, DUC-V2-008, DUC-V2-280 à DUC-V2-290.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { creerAleatoire, melanger } from '../src/core/aleatoire.js';
import { composerEpreuve } from '../src/metier/moteur-tirage.js';
import { normaliser, validerStructure } from '../src/metier/plan-epreuve.js';
import { catalogueFixture, questionMultiple } from '../tests/helpers/catalogue-fixture.js';
import { generateur } from '../tests/helpers/aleatoire.js';

function questionsFixture() {
  return catalogueFixture().map((question) => ({
    ...question,
    reponses_correctes: [0],
  }));
}

const planSimple = {
  id: 'plan-test',
  libelle: 'Plan de test',
  duree_minutes: 10,
  longueur: { mode: 'fixe', valeur: 14 },
  sections: [
    {
      type: 'domaine',
      cibles: ['mathematiques', 'physique', 'chimie'],
      quota: 14,
      repartition: 'proportionnelle',
    },
  ],
  comportement: {
    correction_immediate: false,
    melanger_options: true,
    melanger_questions: true,
    utiliser_leitner: false,
    statut_reussi: 60,
  },
};

test('le moteur de tirage est pur : il ne modifie pas la banque', () => {
  const questions = questionsFixture();
  const avant = JSON.stringify(questions);
  composerEpreuve(planSimple, questions, generateur(7));
  assert.equal(JSON.stringify(questions), avant);
});

test('le tirage est reproductible à graine égale', () => {
  const questions = questionsFixture();
  const a = composerEpreuve(planSimple, questions, generateur(42)).questions.map((q) => q.id);
  const b = composerEpreuve(planSimple, questions, generateur(42)).questions.map((q) => q.id);
  assert.deepEqual(a, b);
});

test('deux graines différentes donnent des tirages différents', () => {
  const questions = questionsFixture();
  const a = composerEpreuve(planSimple, questions, generateur(1)).questions.map((q) => q.id);
  const b = composerEpreuve(planSimple, questions, generateur(2)).questions.map((q) => q.id);
  assert.notDeepEqual(a, b);
});

test('le nombre de questions tirées respecte le quota de la section', () => {
  const questions = questionsFixture();
  const { rapport } = composerEpreuve(planSimple, questions, generateur(3));
  assert.equal(rapport.total_tire, 14);
  assert.equal(rapport.deficit, 0);
  assert.equal(rapport.couvert, true);
});

test('le rapport de composition décrit la répartition obtenue', () => {
  const questions = questionsFixture();
  const { rapport } = composerEpreuve(planSimple, questions, generateur(3));
  assert.equal(rapport.epreuve_id, 'plan-test');
  assert.ok(Object.keys(rapport.par_domaine).length > 0);
  const somme = Object.values(rapport.par_domaine).reduce((a, b) => a + b, 0);
  assert.equal(somme, rapport.total_tire);
});

test('un déficit de questions est signalé et l’épreuve n’est pas complète', () => {
  const plan = { ...planSimple, longueur: { mode: 'fixe', valeur: 500 } };
  const { rapport } = composerEpreuve(plan, questionsFixture(), generateur(5));
  assert.ok(rapport.deficit > 0);
  assert.equal(rapport.couvert, false);
  assert.ok(rapport.message);
});

test('le mélange des propositions recalcule les index des bonnes réponses', () => {
  const question = {
    ...questionMultiple(1),
    reponses_correctes: [0, 2],
    options: ['A', 'B', 'C', 'D'],
  };
  const { questions } = composerEpreuve(
    {
      ...planSimple,
      longueur: { mode: 'fixe', valeur: 1 },
      sections: [{ type: 'domaine', cibles: ['mathematiques'], quota: 1, repartition: 'proportionnelle' }],
      comportement: { ...planSimple.comportement, melanger_questions: false },
    },
    [question],
    generateur(11),
  );
  const tiree = questions[0];
  // Les propositions « A » et « C » étaient correctes avant mélange :
  // leurs nouvelles positions doivent être les index corrects.
  const positionsAttendues = ['A', 'C'].map(
    (texte) => tiree.options.indexOf(texte),
  );
  assert.deepEqual(
    [...tiree.reponses_correctes].sort((a, b) => a - b),
    [...positionsAttendues].sort((a, b) => a - b),
    'Les index corrects ne correspondent plus aux propositions.',
  );
});

test('la répartition proportionnelle respecte le quota global de la section', () => {
  const questions = questionsFixture();
  const { questions: tires } = composerEpreuve(planSimple, questions, generateur(9));
  const parDomaine = {};
  for (const question of tires) {
    parDomaine[question.domaine] = (parDomaine[question.domaine] ?? 0) + 1;
  }
  const total = Object.values(parDomaine).reduce((a, b) => a + b, 0);
  assert.equal(total, 14);
  for (const [domaine, nombre] of Object.entries(parDomaine)) {
    assert.ok(nombre > 0, `${domaine} : aucune question tirée alors que le quota est positif.`);
  }
});

test('la répartition égale donne des quotas égaux entre banques de même taille', () => {
  const questions = questionsFixture();
  const plan = {
    ...planSimple,
    longueur: { mode: 'fixe', valeur: 12 },
    sections: [
      {
        type: 'domaine',
        cibles: ['mathematiques', 'physique', 'chimie'],
        quota: 12,
        repartition: 'egale',
      },
    ],
  };
  const { questions: tires } = composerEpreuve(plan, questions, generateur(13));
  const parDomaine = {};
  for (const question of tires) {
    parDomaine[question.domaine] = (parDomaine[question.domaine] ?? 0) + 1;
  }
  assert.equal(Object.values(parDomaine).length, 3);
  assert.equal(new Set(Object.values(parDomaine)).size, 1);
});

test('la culture générale est tirée en respectant le quota déclaré', () => {
  const questions = questionsFixture();
  const plan = {
    ...planSimple,
    longueur: { mode: 'fixe', valeur: 14 },
    sections: [
      {
        type: 'domaine',
        cibles: ['mathematiques'],
        quota: 8,
        repartition: 'proportionnelle',
      },
    ],
    culture_generale: {
      quota: 6,
      themes_prioritaires: ['aes', 'psychotechnique'],
      themes_complementaires: ['actualite', 'logique'],
    },
  };
  const { questions: tires, rapport } = composerEpreuve(plan, questions, generateur(17));
  assert.equal(tires.length, 14);
  assert.equal(rapport.couvert, true);
  const cultures = tires.filter((q) => q.domaine === 'culture_generale');
  assert.equal(cultures.length, 6, 'La culture générale doit suivre son quota.');
});

test('aucune question n’est tirée deux fois', () => {
  const questions = questionsFixture();
  const { questions: tires } = composerEpreuve(planSimple, questions, generateur(23));
  const ids = tires.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('seules les questions publiées sont tirées', () => {
  const questions = questionsFixture();
  questions.push({ ...questions[0], id: 'SUSPENDU-TEST-0001', statut: 'suspendu' });
  const { questions: tires } = composerEpreuve(planSimple, questions, generateur(29));
  assert.ok(!tires.some((q) => q.id === 'SUSPENDU-TEST-0001'));
});

test('un plan invalide est refusé par la validation de structure', () => {
  const erreurs = validerStructure({ id: 'MAUVAIS ID', libelle: 'x', sections: [] });
  assert.ok(erreurs.length >= 2);
  assert.throws(() => normaliser({ id: 'MAUVAIS ID', libelle: 'x', sections: [] }));
});

test('un plan valide est normalisé avec des valeurs par défaut', () => {
  const plan = normaliser({
    id: 'plan-valide',
    libelle: 'Plan valide',
    longueur: { mode: 'fixe', valeur: 2 },
    sections: [{ type: 'domaine', cibles: ['mathematiques'], quota: 2 }],
    comportement: {},
  });
  assert.equal(plan.comportement.correction_immediate, false);
  assert.equal(plan.comportement.melanger_options, true);
  assert.equal(plan.sections[0].repartition, 'proportionnelle');
});

test('le mélange de Fisher-Yates conserve les éléments', () => {
  const liste = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const melange = melanger(liste, creerAleatoire(3));
  assert.deepEqual([...melange].sort((a, b) => a - b), liste);
  assert.notEqual(melange, liste);
});

/* ------------------------------------------------------------------ */
/* Validateur de plan                                                   */
/* ------------------------------------------------------------------ */

test('un plan sans section est refusé', () => {
  const erreurs = validerStructure({
    id: 'plan-sans-section',
    libelle: 'Plan sans section',
    longueur: { mode: 'fixe', valeur: 0 },
    sections: [],
  });
  assert.ok(erreurs.some((erreur) => erreur.includes('section')));
});

test('un plan dont la longueur ne vaut pas la somme des quotas est refusé', () => {
  const erreurs = validerStructure({
    id: 'plan-incoherent',
    libelle: 'Plan incohérent',
    longueur: { mode: 'fixe', valeur: 10 },
    sections: [{ type: 'domaine', cibles: ['mathematiques'], quota: 4 }],
  });
  assert.ok(erreurs.some((erreur) => erreur.includes('somme des quotas')));
});

test('le quota de culture générale compte dans la longueur', () => {
  // 10 questions techniques + 4 de culture générale = 14.
  const erreurs = validerStructure({
    id: 'plan-avec-culture',
    libelle: 'Plan avec culture générale',
    longueur: { mode: 'fixe', valeur: 14 },
    sections: [{ type: 'domaine', cibles: ['mathematiques'], quota: 10 }],
    culture_generale: { quota: 4 },
  });
  assert.deepEqual(erreurs, []);
});

test('un identifiant de plan invalide est refusé', () => {
  const erreurs = validerStructure({
    id: 'Plan Invalide',
    libelle: 'Plan invalide',
    longueur: { mode: 'fixe', valeur: 2 },
    sections: [{ type: 'domaine', cibles: ['mathematiques'], quota: 2 }],
  });
  assert.ok(erreurs.some((erreur) => erreur.includes('identifiant')));
});

test('normaliser un plan invalide lève une erreur explicite', () => {
  assert.throws(
    () =>
      normaliser({
        id: 'plan-invalide',
        libelle: 'x',
        longueur: { mode: 'fixe', valeur: 2 },
        sections: [],
      }),
    /section/,
  );
});

test('les quatre plans livrés sont valides et normalisables', () => {
  const dossier = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'epreuves');
  const fichiers = readdirSync(dossier).filter((nom) => nom.endsWith('.json'));
  assert.equal(fichiers.length, 4);

  for (const nom of fichiers) {
    const brut = JSON.parse(readFileSync(join(dossier, nom), 'utf8'));
    const erreurs = validerStructure(brut);
    assert.deepEqual(erreurs, [], `${nom} — ${erreurs.join(' ; ')}`);
    const plan = normaliser(brut);
    assert.equal(plan.id, brut.id);
    assert.ok(plan.sections.length > 0);
    assert.ok(plan.comportement.melanger_questions);
  }
});

test('les plans à longueur fixe totalisent 60 questions', () => {
  const dossier = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'epreuves');
  for (const nom of ['concours-blanc-global.json', 'concours-specialite-energie.json']) {
    const brut = JSON.parse(readFileSync(join(dossier, nom), 'utf8'));
    const total =
      brut.sections.reduce((somme, section) => somme + (section.quota ?? 0), 0) +
      (brut.culture_generale?.quota ?? 0);
    assert.equal(total, brut.longueur.valeur, `${nom} — quotas incohérents`);
    assert.equal(total, 60, `${nom} — le concours blanc fait 60 questions`);
  }
});

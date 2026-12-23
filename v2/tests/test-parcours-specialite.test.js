/**
 * test-parcours-specialite.test.js — Parcours « Ingénieur en application de
 * l'énergie » : verrouillage, compteurs, activation.
 *
 * Exigences couvertes : DUC-V2-363 à DUC-V2-383, DUC-V2-371, DUC-V2-377.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { documentDeProduction, fermer } from './helpers/dom-fixture.js';
import {
  compterParDomaine,
  etatParcours,
  parcoursDisponible,
} from '../src/metier/parcours-specialite.js';
import { rendreParcoursSpecialite } from '../src/interface/modes.js';
import { PARCOURS_SPECIALITE } from '../src/config/constantes.js';
import { generateur } from './helpers/aleatoire.js';
import { composerEpreuve } from '../src/metier/moteur-tirage.js';

/** Construit des questions publiées par domaine. */
function questions(domaines, nombre = 3) {
  const resultat = [];
  for (const [domaine, quantite] of Object.entries(domaines)) {
    for (let index = 0; index < quantite; index += 1) {
      resultat.push({
        id: `${domaine}-${index}`,
        domaine,
        theme: 'theme',
        statut: 'publie',
        question: `Énoncé ${domaine} ${index} suffisamment long pour être valide.`,
        options: ['A', 'B', 'C', 'D'],
        reponses_correctes: [0],
        type: 'single',
      });
    }
  }
  return resultat;
}

test('les sept domaines techniques sont déclarés', () => {
  assert.equal(PARCOURS_SPECIALITE.domaines.length, 7);
  assert.ok(PARCOURS_SPECIALITE.domaines.includes('transformateurs'));
  assert.ok(PARCOURS_SPECIALITE.domaines.includes('energie_photovoltaique'));
});

test('seules les questions publiées sont comptées', () => {
  const compte = compterParDomaine([
    { domaine: 'electronique', statut: 'publie' },
    { domaine: 'electronique', statut: 'suspendu' },
    { domaine: 'electronique', statut: 'publie' },
  ]);
  assert.equal(compte.get('electronique'), 2);
});

test('le parcours est verrouillé tant qu’un domaine manque', () => {
  const etat = etatParcours(questions({ electrotechnique: 20 }));
  assert.equal(etat.verrouille, true);
  assert.equal(etat.manquants.length, 6);
  assert.match(etat.message, /6 domaine\(s\) encore en préparation/);
});

test('le parcours est verrouillé si le total technique est insuffisant', () => {
  const etat = etatParcours(
    questions({
      technologie_generale: 3,
      electrotechnique: 20,
      electronique: 3,
      energies_renouvelables: 3,
      energie_photovoltaique: 3,
      machines_industrielles: 3,
      transformateurs: 3,
    }),
  );
  assert.equal(etat.verrouille, true);
  assert.match(etat.message, /Seulement 38 question\(s\) technique\(s\) disponibles sur 40 attendues/);
});

test('le parcours se débloque quand chaque domaine atteint le seuil', () => {
  const etat = etatParcours(
    questions({
      technologie_generale: 4,
      electrotechnique: 20,
      electronique: 4,
      energies_renouvelables: 4,
      energie_photovoltaique: 4,
      machines_industrielles: 4,
      transformateurs: 4,
    }),
  );
  assert.equal(etat.verrouille, false);
  assert.equal(etat.message, null);
  assert.equal(etat.questions_techniques, 44);
});

test('le parcours est disponible exactement quand il n’est pas verrouillé', () => {
  const etat = etatParcours(questions({ electrotechnique: 20 }));
  assert.equal(parcoursDisponible(questions({ electrotechnique: 20 })), false);
  const complet = questions({
    technologie_generale: 4,
    electrotechnique: 20,
    electronique: 4,
    energies_renouvelables: 4,
    energie_photovoltaique: 4,
    machines_industrielles: 4,
    transformateurs: 4,
  });
  assert.equal(parcoursDisponible(complet), true);
});

test('l’évaluation de disponibilité est pure', () => {
  const catalogue = questions({ electrotechnique: 20 });
  const premier = etatParcours(catalogue);
  const second = etatParcours(catalogue);
  assert.deepEqual(premier, second);
  assert.equal(catalogue.length, 20);
});

test('chaque domaine affiche son nombre de questions et son état', () => {
  const document = documentDeProduction();
  try {
    rendreParcoursSpecialite(document, etatParcours(questions({ electrotechnique: 20 })));
    const items = [...document.querySelectorAll('#liste-domaines-energie li')];
    assert.equal(items.length, 7);
    assert.match(items[0].textContent, /Technologie Generale — 0\/3/);
    assert.match(items[1].textContent, /Electrotechnique — 20\/3/);
    assert.match(items[0].textContent, /En préparation/);
    assert.match(items[1].textContent, /Prêt/);
  } finally {
    fermer(document);
  }
});

test('le bouton du concours est désactivé tant que le parcours est verrouillé', () => {
  const document = documentDeProduction();
  try {
    rendreParcoursSpecialite(document, etatParcours(questions({ electrotechnique: 20 })));
    const bouton = document.getElementById('btn-concours-specialite-energie');
    assert.equal(bouton.disabled, true);
    assert.match(bouton.textContent, /indisponible/);
    const note = document.getElementById('etat-concours-specialite-energie');
    assert.match(note.textContent, /domaine\(s\) encore en préparation/);
  } finally {
    fermer(document);
  }
});

test('le bouton du concours est actif quand le parcours est prêt', () => {
  const document = documentDeProduction();
  try {
    const complet = questions({
      technologie_generale: 4,
      electrotechnique: 20,
      electronique: 4,
      energies_renouvelables: 4,
      energie_photovoltaique: 4,
      machines_industrielles: 4,
      transformateurs: 4,
    });
    rendreParcoursSpecialite(document, etatParcours(complet));
    const bouton = document.getElementById('btn-concours-specialite-energie');
    assert.equal(bouton.disabled, false);
    assert.match(bouton.textContent, /Lancer le concours/);
  } finally {
    fermer(document);
  }
});

test('le clic sur le bouton verrouillé ne lance rien', () => {
  const document = documentDeProduction();
  try {
    let lance = false;
    rendreParcoursSpecialite(
      document,
      etatParcours(questions({ electrotechnique: 20 })),
      () => {
        lance = true;
      },
    );
    document.getElementById('btn-concours-specialite-energie').click();
    assert.equal(lance, false);
  } finally {
    fermer(document);
  }
});

test('le clic sur le bouton actif lance le concours de spécialité', () => {
  const document = documentDeProduction();
  try {
    let lance = null;
    const complet = questions({
      technologie_generale: 4,
      electrotechnique: 20,
      electronique: 4,
      energies_renouvelables: 4,
      energie_photovoltaique: 4,
      machines_industrielles: 4,
      transformateurs: 4,
    });
    rendreParcoursSpecialite(document, etatParcours(complet), (cle) => {
      lance = cle;
    });
    document.getElementById('btn-concours-specialite-energie').click();
    assert.equal(lance, PARCOURS_SPECIALITE.cle);
  } finally {
    fermer(document);
  }
});

test('le concours de spécialité totalise 60 questions : 40 techniques, 20 de culture générale', () => {
  const catalogue = [];
  for (const [domaine, quantite] of Object.entries({
    technologie_generale: 4,
    electrotechnique: 20,
    electronique: 4,
    energies_renouvelables: 4,
    energie_photovoltaique: 4,
    machines_industrielles: 4,
    transformateurs: 4,
  })) {
    for (let index = 0; index < quantite; index += 1) {
      catalogue.push({
        id: `${domaine}-${index}`,
        domaine,
        theme: 'theme',
        statut: 'publie',
        question: `Énoncé ${domaine} ${index} suffisamment long pour être valide.`,
        options: ['A', 'B', 'C', 'D'],
        reponses_correctes: [0],
        type: 'single',
      });
    }
  }
  const themesCulture = ['aes', 'psychotechnique', 'actualite', 'logique', 'histoire'];
  for (let index = 0; index < 50; index += 1) {
    catalogue.push({
      id: `culture-${index}`,
      domaine: 'culture_generale',
      theme: themesCulture[index % themesCulture.length],
      statut: 'publie',
      question: `Énoncé de culture générale ${index} suffisamment long pour être valide.`,
      options: ['A', 'B', 'C', 'D'],
      reponses_correctes: [0],
      type: 'single',
    });
  }
  const plan = {
    id: 'concours-specialite-energie',
    longueur: { mode: 'fixe', valeur: 60 },
    sections: [
      {
        type: 'domaine',
        cibles: PARCOURS_SPECIALITE.domaines,
        quota: 40,
        repartition: 'proportionnelle',
      },
    ],
    culture_generale: {
      quota: 20,
      themes_prioritaires: ['aes', 'psychotechnique', 'actualite'],
      themes_complementaires: ['logique', 'histoire'],
    },
    comportement: { melanger_questions: true, melanger_options: true },
  };
  const { questions: tires, rapport } = composerEpreuve(plan, catalogue, generateur(42));
  assert.equal(tires.length, 60);
  const techniques = tires.filter((q) => q.domaine !== 'culture_generale');
  assert.equal(techniques.length, 40);
  assert.equal(rapport.total_tire, 60);
  assert.equal(rapport.couvert, true);
});

test('chaque domaine technique reçoit au moins une question', () => {
  const catalogue = [];
  for (const [domaine, quantite] of Object.entries({
    technologie_generale: 4,
    electrotechnique: 20,
    electronique: 4,
    energies_renouvelables: 4,
    energie_photovoltaique: 4,
    machines_industrielles: 4,
    transformateurs: 4,
  })) {
    for (let index = 0; index < quantite; index += 1) {
      catalogue.push({
        id: `${domaine}-${index}`,
        domaine,
        theme: 'theme',
        statut: 'publie',
        question: `Énoncé ${domaine} ${index} suffisamment long pour être valide.`,
        options: ['A', 'B', 'C', 'D'],
        reponses_correctes: [0],
        type: 'single',
      });
    }
  }
  const plan = {
    id: 'concours-specialite-energie',
    longueur: { mode: 'fixe', valeur: 40 },
    sections: [
      {
        type: 'domaine',
        cibles: PARCOURS_SPECIALITE.domaines,
        quota: 40,
        repartition: 'proportionnelle',
      },
    ],
    comportement: { melanger_questions: false, melanger_options: false },
  };
  const { questions: tires } = composerEpreuve(plan, catalogue, generateur(7));
  for (const domaine of PARCOURS_SPECIALITE.domaines) {
    const nombre = tires.filter((q) => q.domaine === domaine).length;
    assert.ok(nombre >= 1, `Aucune question tirée pour ${domaine}.`);
  }
  assert.equal(tires.length, 40);
});

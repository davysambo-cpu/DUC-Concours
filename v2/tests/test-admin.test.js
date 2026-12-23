/**
 * test-admin.test.js — Espace de gestion : accès, KPI, tables, exports.
 *
 * Exigences couvertes : DUC-V2-012, DUC-V2-340 à DUC-V2-359, DUC-V2-390 à
 * DUC-V2-394.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { documentDeProduction, fermer } from './helpers/dom-fixture.js';
import {
  echapperCsv,
  filtrerComptes,
  filtrerSignalements,
  rendreActiviteMembre,
  rendreKpi,
  rendreTableComptes,
  rendreTableSignalements,
  refuserAcces,
  tracerGraphique,
  versCsv,
} from '../src/interface/admin.js';
import {
  estAdministrateur,
  estAutorise,
  messageRefus,
  profilParDefaut,
} from '../src/cloud/autorisation.js';

const COMPTES = [
  {
    id: 'u1',
    nom: 'Awa Sawadogo',
    email: 'awa.sawadogo@duc.test',
    role: 'candidat',
    est_autorise: true,
    sessions: 12,
    derniere_connexion: '2026-10-10T08:00:00Z',
  },
  {
    id: 'u2',
    nom: 'Boureima Zongo',
    email: 'boureima.zongo@duc.test',
    role: 'candidat',
    est_autorise: false,
    sessions: 0,
    derniere_connexion: null,
  },
  {
    id: 'u3',
    nom: 'Céline Ouédraogo',
    email: 'celine.ouedraogo@duc.test',
    role: 'admin',
    est_autorise: true,
    sessions: 3,
    derniere_connexion: '2026-01-05T08:00:00Z',
  },
];

test('un profil sans rôle admin n’est pas administrateur', () => {
  assert.equal(estAdministrateur(null), false);
  assert.equal(estAdministrateur({ role: 'candidat' }), false);
  assert.equal(estAdministrateur({ role: 'admin' }), true);
});

test('l’accès à l’espace de gestion est réservé au rôle admin', () => {
  assert.equal(estAutorise({ role: 'candidat' }, 'espace_administration'), false);
  assert.equal(estAutorise({ role: 'admin' }, 'espace_administration'), true);
  assert.equal(estAutorise(null, 'espace_administration'), false);
});

test('un candidat peut synchroniser, un anonymne non', () => {
  assert.equal(estAutorise({ role: 'candidat' }, 'synchroniser'), true);
  assert.equal(estAutorise(null, 'synchroniser'), false);
});

test('le message de refus est explicite', () => {
  assert.match(messageRefus('espace_administration'), /administrateurs/);
  assert.match(messageRefus('autre'), /droits/);
});

test('le profil par défaut est celui d’un candidat', () => {
  const profil = profilParDefaut({ id: 'u9', email: 'x@duc.test' });
  assert.equal(profil.role, 'candidat');
  assert.equal(profil.id, 'u9');
});

test('un non-admin voit l’espace de gestion refusé', () => {
  const document = documentDeProduction();
  try {
    const refuse = refuserAcces(document, { role: 'candidat' });
    assert.equal(refuse, true);
    const contenu = document.getElementById('ecran-admin');
    assert.match(contenu.textContent, /réservé aux administrateurs/);
  } finally {
    fermer(document);
  }
});

test('un admin n’est pas refusé', () => {
  const document = documentDeProduction();
  try {
    assert.equal(refuserAcces(document, { role: 'admin' }), false);
  } finally {
    fermer(document);
  }
});

test('les KPI sont rendus dans l’écran d’administration', () => {
  const document = documentDeProduction();
  try {
    rendreKpi(document, { total: 128, actifs: 42, completion: '87 %' });
    assert.equal(document.getElementById('admin-kpi-total').textContent, '128');
    assert.equal(document.getElementById('admin-kpi-actifs').textContent, '42');
    assert.equal(document.getElementById('admin-kpi-completion').textContent, '87 %');
  } finally {
    fermer(document);
  }
});

test('sans bibliothèque de graphique, un repli textuel est affiché', () => {
  const document = documentDeProduction();
  try {
    tracerGraphique(document, { labels: ['10h'], valeurs: [3] }, null);
    assert.ok(document.getElementById('admin-activity-chart').classList.contains('cache'));
    assert.ok(!document.getElementById('admin-chart-empty').classList.contains('cache'));
  } finally {
    fermer(document);
  }
});

test('avec la bibliothèque, le graphique est tracé sur les 24 dernières heures', () => {
  const document = documentDeProduction();
  try {
    const appels = [];
    const fabrique = (canvas, configuration) => {
      appels.push({ canvas, configuration });
      return { destroy() {} };
    };
    tracerGraphique(document, { labels: ['10h', '11h'], valeurs: [2, 5] }, fabrique);
    assert.equal(appels.length, 1);
    assert.equal(appels[0].configuration.data.labels.length, 2);
    assert.ok(!document.getElementById('admin-activity-chart').classList.contains('cache'));
    assert.ok(document.getElementById('admin-chart-empty').classList.contains('cache'));
  } finally {
    fermer(document);
  }
});

test('la table des comptes se remplit', () => {
  const document = documentDeProduction();
  try {
    rendreTableComptes(document, COMPTES);
    const lignes = document.querySelectorAll('#admin-moderation-table tr');
    assert.equal(lignes.length, 3);
    assert.match(lignes[0].textContent, /Awa Sawadogo/);
    assert.match(lignes[1].textContent, /En attente/);
  } finally {
    fermer(document);
  }
});

test('la recherche porte sur le nom ou le courriel, sans casse ni accents', () => {
  const resultat = filtrerComptes(COMPTES, { recherche: 'awa' });
  assert.equal(resultat.length, 1);
  assert.equal(resultat[0].id, 'u1');
  const accents = filtrerComptes(COMPTES, { recherche: 'celine' });
  assert.equal(accents.length, 1);
  assert.equal(accents[0].id, 'u3');
  const courriel = filtrerComptes(COMPTES, { recherche: 'boureima.zongo' });
  assert.equal(courriel.length, 1);
  assert.equal(courriel[0].id, 'u2');
});

test('le filtre d’autorisation sépare les comptes autorisés des autres', () => {
  assert.equal(filtrerComptes(COMPTES, { autorisation: 'autorises' }).length, 2);
  assert.equal(filtrerComptes(COMPTES, { autorisation: 'en_attente' }).length, 1);
  assert.equal(filtrerComptes(COMPTES, { autorisation: 'tous' }).length, 3);
});

test('le filtre d’activité retient les comptes actifs des 30 derniers jours', () => {
  const maintenant = Date.parse('2026-10-13T00:00:00Z');
  const actifs = filtrerComptes(COMPTES, { activite: 'actifs', maintenant });
  assert.deepEqual(
    actifs.map((compte) => compte.id),
    ['u1'],
  );
});

test('la table des signalements se remplit et compte les retours', () => {
  const document = documentDeProduction();
  try {
    rendreTableSignalements(document, [
      { question_id: 'Q1', commentaire: 'Erreur', date_signalement: '2026-10-01', statut: 'nouveau' },
      { question_id: 'Q2', commentaire: 'Ambigu', date_signalement: '2026-10-02', statut: 'corrige' },
    ]);
    assert.equal(document.querySelectorAll('#admin-signalements-table tr').length, 2);
    assert.equal(
      document.getElementById('admin-signalements-badge').textContent,
      '2 retour(s)',
    );
  } finally {
    fermer(document);
  }
});

test('les signalements sont filtrables par statut', () => {
  const signalements = [
    { question_id: 'Q1', statut: 'nouveau' },
    { question_id: 'Q2', statut: 'corrige' },
    { question_id: 'Q3', statut: 'nouveau' },
  ];
  assert.equal(filtrerSignalements(signalements, 'tous').length, 3);
  assert.equal(filtrerSignalements(signalements, 'nouveau').length, 2);
  assert.equal(filtrerSignalements(signalements, 'corrige').length, 1);
});

test('le détail d’activité liste au plus 50 séances', () => {
  const document = documentDeProduction();
  try {
    const sessions = Array.from({ length: 80 }, (_, index) => ({
      date_passage: `2026-10-${String((index % 28) + 1).padStart(2, '0')}T08:00:00Z`,
      mode: 'standard',
      matiere: null,
      score_total: index % 40,
      total_questions: 40,
      duree_secondes: 600,
    }));
    rendreActiviteMembre(document, sessions);
    const items = document.querySelectorAll('#admin-activite-membre li');
    assert.equal(items.length, 50);
  } finally {
    fermer(document);
  }
});

test('le CSV est encodé en UTF-8 avec BOM', () => {
  const csv = versCsv(['nom', 'valeur'], [['Awa', 1]]);
  assert.ok(csv.startsWith('\uFEFF'));
});

test('le CSV échappe les caractères qui rompent le format', () => {
  assert.equal(echapperCsv('simple'), 'simple');
  assert.equal(echapperCsv('avec, virgule'), '"avec, virgule"');
  assert.equal(echapperCsv('avec; point-virgule'), '"avec; point-virgule"');
  assert.equal(echapperCsv('avec "guillemets"'), '"avec ""guillemets"""');
  assert.equal(echapperCsv('avec\nsaut'), '"avec\nsaut"');
});

test('le CSV produit des lignes séparées par des CRLF', () => {
  const csv = versCsv(['a', 'b'], [['1', '2'], ['3', '4']]);
  const lignes = csv.replace('\uFEFF', '').split('\r\n');
  assert.equal(lignes.length, 3);
  assert.equal(lignes[0], 'a;b');
  assert.equal(lignes[2], '3;4');
});

test('l’export CSV ne dépend d’aucune clé d’API', () => {
  const csv = versCsv(['email'], [['awa@duc.test']]);
  assert.ok(!csv.includes('supabase'));
  assert.ok(!csv.includes('apikey'));
});

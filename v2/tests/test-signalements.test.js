/**
 * test-signalements.test.js — Signalement d'une question : unicité,
 * persistance locale, suivi des décisions.
 *
 * Exigences couvertes : DUC-V2-190 à DUC-V2-199, DUC-V2-340 à DUC-V2-349.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { creerBaseMemoire } from '../src/base-locale/db.js';
import {
  MOTIFS,
  STATUTS_SIGNALEMENT,
  creerSignalement,
  enregistrerSignalement,
  listerSignalements,
  majStatutSignalement,
  signalementExiste,
} from '../src/base-locale/signalements.js';
import { ouvrirModaleSignalement, fermerModaleSignalement } from '../src/interface/signalement.js';
import { documentDeProduction, fermer } from './helpers/dom-fixture.js';
import { enfiler } from '../src/cloud/synchronisation.js';

test('les motifs de signalement sont listés et non vides', () => {
  assert.ok(MOTIFS.length >= 3);
  for (const motif of MOTIFS) {
    assert.ok(motif.cle);
    assert.ok(motif.libelle);
  }
});

test('un signalement naît en attente de traitement et local', () => {
  const signalement = creerSignalement('Q1', 'erreur', { user_id: 'u1' });
  assert.equal(signalement.statut, STATUTS_SIGNALEMENT.enAttente);
  assert.equal(signalement.sync_state, 'local');
  assert.equal(signalement.question_id, 'Q1');
  assert.equal(signalement.motif, 'erreur');
});

test('un candidat ne signale qu’une fois la même question', () => {
  const signalements = [creerSignalement('Q1', 'erreur', { user_id: 'u1' })];
  assert.equal(signalementExiste(signalements, 'Q1', 'u1'), true);
  assert.equal(signalementExiste(signalements, 'Q1', 'u2'), false);
  assert.equal(signalementExiste(signalements, 'Q2', 'u1'), false);
});

test('un doublon de signalement est refusé et n’est pas réenregistré', async () => {
  const base = await creerBaseMemoire();
  const premier = creerSignalement('Q1', 'erreur', { user_id: 'u1' });
  await enregistrerSignalement(base, premier);
  const second = await enregistrerSignalement(
    base,
    creerSignalement('Q1', 'ambigu', { user_id: 'u1' }),
  );
  assert.equal(second.deja_signalee, true);
  assert.equal(second.motif, 'erreur');
  assert.equal((await base.questions_signalees.toArray()).length, 1);
});

test('deux candidats peuvent signaler la même question', async () => {
  const base = await creerBaseMemoire();
  await enregistrerSignalement(base, creerSignalement('Q1', 'erreur', { user_id: 'u1' }));
  await enregistrerSignalement(base, creerSignalement('Q1', 'ambigu', { user_id: 'u2' }));
  assert.equal((await base.questions_signalees.toArray()).length, 2);
});

test('un signalement est persisté localement avant toute synchronisation', async () => {
  const base = await creerBaseMemoire();
  const signalement = creerSignalement('Q1', 'doublon', { user_id: 'u1' });
  await enregistrerSignalement(base, signalement);
  const stockes = await base.questions_signalees.toArray();
  assert.equal(stockes.length, 1);
  assert.equal(stockes[0].sync_state, 'local');
});

test('le signalement rejoint la file d’attente de synchronisation', async () => {
  const base = await creerBaseMemoire();
  const signalement = creerSignalement('Q1', 'erreur', { user_id: 'u1' });
  await enregistrerSignalement(base, signalement);
  await enfiler(base, { type: 'signalement', entite_id: signalement.id, payload: signalement });
  const enAttente = await base.sync_queue.toArray();
  assert.equal(enAttente.length, 1);
  assert.equal(enAttente[0].type, 'signalement');
});

test('les signalements sont listés par statut', async () => {
  const base = await creerBaseMemoire();
  await enregistrerSignalement(base, creerSignalement('Q1', 'erreur', { user_id: 'u1' }));
  await enregistrerSignalement(base, creerSignalement('Q2', 'ambigu', { user_id: 'u1' }));
  await majStatutSignalement(base, 'sig_Q2_u1', STATUTS_SIGNALEMENT.accepte);
  const enAttente = await listerSignalements(base, STATUTS_SIGNALEMENT.enAttente);
  assert.equal(enAttente.length, 1);
  const acceptes = await listerSignalements(base, STATUTS_SIGNALEMENT.accepte);
  assert.equal(acceptes.length, 1);
  assert.equal(acceptes[0].question_id, 'Q2');
});

test('chaque changement de statut produit une entrée de suivi', async () => {
  const base = await creerBaseMemoire();
  const signalement = creerSignalement('Q1', 'erreur', { user_id: 'u1' });
  await enregistrerSignalement(base, signalement);
  for (const statut of [STATUTS_SIGNALEMENT.accepte, STATUTS_SIGNALEMENT.traite]) {
    await majStatutSignalement(base, signalement.id, statut);
    await enfiler(base, {
      type: 'signalement',
      entite_id: signalement.id,
      payload: { id: signalement.id, statut },
    });
  }
  const journal = await base.sync_queue.toArray();
  assert.equal(journal.length, 2);
  assert.deepEqual(
    journal.map((element) => element.payload.statut),
    [STATUTS_SIGNALEMENT.accepte, STATUTS_SIGNALEMENT.traite],
  );
});

test('l’historique des décisions est consultable', async () => {
  const base = await creerBaseMemoire();
  const signalement = creerSignalement('Q1', 'erreur', { user_id: 'u1' });
  await enregistrerSignalement(base, signalement);
  const historique = [STATUTS_SIGNALEMENT.accepte, STATUTS_SIGNALEMENT.rejete];
  for (const statut of historique) {
    await majStatutSignalement(base, signalement.id, statut);
  }
  const final = await base.questions_signalees.get(signalement.id);
  assert.equal(final.statut, STATUTS_SIGNALEMENT.rejete);
});

test('la modale de signalement s’ouvre avec la liste des motifs', () => {
  const document = documentDeProduction();
  try {
    const modale = ouvrirModaleSignalement(document, { questionId: 'Q1' });
    assert.ok(modale);
    assert.ok(!modale.classList.contains('cache'));
    assert.equal(modale.dataset.questionId, 'Q1');
    const options = [...document.querySelectorAll('#signalement-motif option')];
    assert.equal(options.length, MOTIFS.length);
  } finally {
    fermer(document);
  }
});

test('la modale de signalement transmet le motif et le commentaire', () => {
  const document = documentDeProduction();
  try {
    let recu = null;
    ouvrirModaleSignalement(document, {
      questionId: 'Q42',
      surEnvoyer: (donnees) => {
        recu = donnees;
      },
    });
    document.getElementById('signalement-motif').value = 'ambigu';
    document.getElementById('signalement-commentaire').value = 'Énoncé trompeur.';
    document.getElementById('btn-envoyer-signalement').click();
    assert.equal(recu.questionId, 'Q42');
    assert.equal(recu.motif, 'ambigu');
    assert.equal(recu.commentaire, 'Énoncé trompeur.');
  } finally {
    fermer(document);
  }
});

test('la modale de signalement se ferme', () => {
  const document = documentDeProduction();
  try {
    ouvrirModaleSignalement(document, { questionId: 'Q1' });
    const modale = fermerModaleSignalement(document);
    assert.ok(modale.classList.contains('cache'));
  } finally {
    fermer(document);
  }
});

test('le commentaire est limité à 1 000 caractères', () => {
  const document = documentDeProduction();
  try {
    const champ = document.getElementById('signalement-commentaire');
    assert.ok(champ.getAttribute('maxlength') === '1000');
  } finally {
    fermer(document);
  }
});

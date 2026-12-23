/**
 * test-synchronisation.test.js — File d’attente, idempotence, reprise sur
 * erreur.
 *
 * Exigences couvertes : DUC-V2-010, DUC-V2-115, DUC-V2-116, DUC-V2-117,
 * DUC-V2-118, DUC-V2-340 à DUC-V2-349, DUC-V2-359.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { creerBaseMemoire } from '../src/base-locale/db.js';
import {
  ETATS_SYNC,
  TYPES_SYNC,
  elementsEnAttente,
  enfiler,
  envoyerElement,
  exigerTransport,
  remettreEnAttente,
  synchroniser,
} from '../src/cloud/synchronisation.js';
import { ErreurCloud } from '../src/core/erreurs.js';

test('seules deux entités sont synchronisables : session et signalement', () => {
  assert.deepEqual([...TYPES_SYNC], ['session', 'signalement']);
});

test('un élément enfilé est en attente de synchronisation', async () => {
  const base = await creerBaseMemoire();
  const element = await enfiler(base, {
    type: 'session',
    local_session_id: 'sess_1',
    payload: { score_total: 3 },
  });
  assert.equal(element.sync_state, ETATS_SYNC.enAttente);
  const enAttente = await elementsEnAttente(base);
  assert.equal(enAttente.length, 1);
});

test('l’envoi d’un élément le marque comme synchronisé', async () => {
  const base = await creerBaseMemoire();
  const element = await enfiler(base, { type: 'session', local_session_id: 'sess_1' });
  const envoyes = [];
  await envoyerElement(base, element, async (e) => envoyes.push(e));
  assert.equal(envoyes.length, 1);
  assert.equal(element.sync_state, ETATS_SYNC.synchronisee);
});

test('l’envoi est idempotent : un élément déjà synchronisé n’est pas renvoyé', async () => {
  const base = await creerBaseMemoire();
  const element = await enfiler(base, { type: 'session', local_session_id: 'sess_1' });
  const envoyes = [];
  await envoyerElement(base, element, async (e) => envoyes.push(e));
  const second = await envoyerElement(base, element, async (e) => envoyes.push(e));
  assert.equal(envoyes.length, 1);
  assert.equal(second.ignoree, true);
});

test('un échec d’envoi est isolé : l’élément passe en échec, sans jeter les autres', async () => {
  const base = await creerBaseMemoire();
  const ok = await enfiler(base, { type: 'session', local_session_id: 'sess_1' });
  const ko = await enfiler(base, { type: 'session', local_session_id: 'sess_2' });
  const resultat = await synchroniser(base, async (element) => {
    if (element.local_session_id === 'sess_2') throw new Error('réseau indisponible');
  });
  assert.equal(resultat.reussis, 1);
  assert.equal(resultat.echecs, 1);

  const enBase = await base.sync_queue.toArray();
  const parSession = Object.fromEntries(
    enBase.map((element) => [element.local_session_id, element]),
  );
  assert.equal(parSession.sess_1.sync_state, ETATS_SYNC.synchronisee);
  assert.equal(parSession.sess_2.sync_state, ETATS_SYNC.echec);
  assert.ok(parSession.sess_2.erreur);
  assert.ok(ok.local_session_id);
  assert.ok(ko.local_session_id);
});

test('les éléments en échec sont remis en attente', async () => {
  const base = await creerBaseMemoire();
  await enfiler(base, { type: 'session', local_session_id: 'sess_1' });
  await synchroniser(base, async () => {
    throw new Error('hors ligne');
  });
  const nombre = await remettreEnAttente(base);
  assert.equal(nombre, 1);
  assert.equal((await elementsEnAttente(base)).length, 1);
});

test('la file d’attente conserve l’ordre d’insertion', async () => {
  const base = await creerBaseMemoire();
  for (const identifiant of ['sess_1', 'sess_2', 'sess_3']) {
    await enfiler(base, { type: 'session', local_session_id: identifiant });
  }
  const enAttente = await elementsEnAttente(base);
  assert.deepEqual(
    enAttente.map((e) => e.local_session_id),
    ['sess_1', 'sess_2', 'sess_3'],
  );
});

test('la synchronisation ne lève jamais : les erreurs sont consignées', async () => {
  const base = await creerBaseMemoire();
  await enfiler(base, { type: 'session', local_session_id: 'sess_1' });
  const messages = [];
  const resultat = await synchroniser(
    base,
    async () => {
      throw new Error('panne');
    },
    (message) => messages.push(message),
  );
  assert.equal(resultat.echecs, 1);
  assert.equal(messages.length, 1);
});

test('l’absence de transport lève une erreur cloud explicite', () => {
  assert.throws(() => exigerTransport(null), ErreurCloud);
  assert.throws(() => exigerTransport(null), /Aucun transport/);
});

test('les statistiques d’apprentissage ne sont jamais synchronisées', async () => {
  const base = await creerBaseMemoire({
    tables: {
      stats_par_question: [{ id: 'Q1', vues: 3, reussies: 2 }],
    },
  });
  await enfiler(base, { type: 'session', local_session_id: 'sess_1' });
  const envoyes = [];
  await synchroniser(base, async (element) => envoyes.push(element.payload));
  assert.equal(envoyes.length, 1);
  assert.ok(!('stats_par_question' in (envoyes[0] ?? {})));
  assert.equal((await base.stats_par_question.toArray()).length, 1);
});

test('la clé d’idempotence cloud est l’identifiant local de session', async () => {
  const base = await creerBaseMemoire();
  const element = await enfiler(base, {
    type: 'session',
    local_session_id: 'sess_1700000000000',
  });
  assert.equal(element.local_session_id, 'sess_1700000000000');
});

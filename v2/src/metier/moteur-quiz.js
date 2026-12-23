/**
 * moteur-quiz.js — Boucle de session : navigation, validation, score.
 *
 * Le moteur ne lit pas l'heure système : il reçoit l'horodatage absolu
 * (`maintenant`) à chaque appel. C'est ce qui permet de rejouer une session
 * et de tester la clôture automatique du chronomètre.
 *
 * La clôture est **idempotente** : appeler `cloturer()` deux fois ne
 * produit pas deux clôtures.
 */

import { ErreurDuc } from '../core/erreurs.js';
import { corrigerSession } from './correction.js';

/** États possibles d'une session. */
export const ETATS = Object.freeze({
  enCours: 'en_cours',
  terminee: 'terminee',
  cloturee: 'cloturee',
  abandonnee: 'abandonnee',
});

/** Crée une session à partir d'une composition d'épreuve. */
export function creerSession(composition, options = {}) {
  const session = {
    id: options.id ?? `session-${options.now ?? 0}`,
    epreuve_id: options.epreuve_id ?? null,
    mode: options.mode ?? 'libre',
    questions: composition.questions ?? [],
    reponses: [],
    index: 0,
    etat: ETATS.enCours,
    debut_levee: options.debut_levee ?? null,
    fin_levee: null,
    duree_secondes: 0,
    duree_prevue_secondes: options.duree_prevue_secondes ?? null,
    rapport_composition: options.rapport ?? null,
    chronometre: options.chronometre !== false,
  };
  return session;
}

/** Crée la boucle de session autour d'une session. */
export function creerMoteur(session, options = {}) {
  const journal = options.journal ?? (() => {});
  const surEvenement = options.surEvenement ?? (() => {});

  function maintenant() {
    return typeof options.maintenant === 'function'
      ? options.maintenant()
      : options.maintenant ?? 0;
  }

  function emettre(type, charge) {
    surEvenement(type, charge);
  }

  function questionCourante() {
    return session.questions[session.index] ?? null;
  }

  /** Répond à la question courante. Une réponse validée est définitive. */
  function repondre(selection) {
    if (session.etat !== ETATS.enCours) {
      throw new ErreurDuc('La session n’est plus en cours.', 'SESSION_CLOTUREE');
    }
    const question = questionCourante();
    if (!question) throw new ErreurDuc('Aucune question courante.', 'SESSION_SANS_QUESTION');
    const dejaRepondu = session.reponses.find((r) => r.question_id === question.id);
    if (dejaRepondu) {
      throw new ErreurDuc('Cette réponse a déjà été validée.', 'REPONSE_DEJA_VALIDEE');
    }
    const choix = [...(selection ?? [])].sort((a, b) => a - b);
    if (choix.length === 0) {
      throw new ErreurDuc(
        'Sélectionnez au moins une réponse avant de valider.',
        'REPONSE_ABSENTE',
      );
    }
    const correct =
      choix.length === question.reponses_correctes.length &&
      choix.every((valeur, index) => valeur === question.reponses_correctes[index]);
    const reponse = {
      question_id: question.id,
      choix,
      correct,
      horodatage: maintenant(),
    };
    session.reponses.push(reponse);
    emettre('reponse', reponse);
    return reponse;
  }

  /** Passe à la question suivante. */
  function suivant() {
    if (session.etat !== ETATS.enCours) {
      throw new ErreurDuc('La session n’est plus en cours.', 'SESSION_CLOTUREE');
    }
    if (session.index < session.questions.length - 1) {
      session.index += 1;
      emettre('question', questionCourante());
      return questionCourante();
    }
    return null;
  }

  /** Question précédente. */
  function precedent() {
    if (session.index > 0) {
      session.index -= 1;
      emettre('question', questionCourante());
    }
    return questionCourante();
  }

  /** Temps restant, calculé depuis l'horodatage absolu de début. */
  function tempsRestant() {
    if (!session.chronometre || session.duree_prevue_secondes === null) return null;
    if (session.debut_levee === null) return session.duree_prevue_secondes;
    const ecoule = Math.floor((maintenant() - session.debut_levee) / 1000);
    return Math.max(0, session.duree_prevue_secondes - ecoule);
  }

  /** Clôture idempotente de la session. */
  function cloturer(raison = 'terminee') {
    if (session.etat === ETATS.cloturee || session.etat === ETATS.terminee) {
      return session;
    }
    session.fin_levee = maintenant();
    if (session.debut_levee !== null) {
      session.duree_secondes = Math.max(
        0,
        Math.round((session.fin_levee - session.debut_levee) / 1000),
      );
    }
    session.etat = raison === 'abandonnee' ? ETATS.abandonnee : ETATS.cloturee;
    session.rapport_composition = session.rapport_composition ?? null;
    emettre('cloture', session);
    journal(`session ${session.id} clôturée (${raison})`);
    return session;
  }

  /** Abandon : la session est enregistrée, pas perdue. */
  function abandonner() {
    return cloturer('abandonnee');
  }

  /**
   * Vérifie si le temps est écoulé. Renvoie `true` si la session doit être
   * clôturée automatiquement.
   */
  function verifierTempsEcoule() {
    const restant = tempsRestant();
    if (restant === null) return false;
    if (restant > 0) return false;
    cloturer('temps_ecoule');
    return true;
  }

  /** Feuille de correction de la session. */
  function correction() {
    return corrigerSession(session);
  }

  return {
    session,
    questionCourante,
    repondre,
    suivant,
    precedent,
    tempsRestant,
    cloturer,
    abandonner,
    verifierTempsEcoule,
    correction,
    get etat() {
      return session.etat;
    },
    get index() {
      return session.index;
    },
  };
}

/**
 * `creerPiloteSession` — Boucle de session de bout en bout.
 *
 * Le pilote est le chef d'orchestre d'une session : il compose l'épreuve,
 * crée le moteur, valide les réponses, clôture et rend la correction.
 *
 * Il ne connaît **ni le DOM ni la base de données** : le rendu et la
 * persistance sont injectés sous forme de fonctions. C'est ce qui permet
 * de rejouer une session entière sans navigateur.
 */
export function creerPiloteSession(options = {}) {
  const journal = options.journal ?? (() => {});
  const bus = options.bus ?? { emettre: () => {} };
  const rendu = options.rendu ?? {};
  const questions = options.questions ?? (() => []);
  const plans = options.plans ?? new Map();
  const aleatoire = options.aleatoire;
  const composer = options.composer;
  const maintenant = options.maintenant ?? (() => Date.now());
  const persistance = options.persistance ?? {};

  const etat = { session: null, moteur: null };

  /** Plan d'épreuve retenu, avec surcharges de section. */
  function planPour(identifiant, surcharges = {}) {
    const base = plans.get(identifiant);
    if (!base) return null;
    return {
      ...base,
      ...surcharges,
      sections: base.sections.map((section) => ({
        ...section,
        cibles: surcharges.cibles ?? section.cibles ?? [],
      })),
    };
  }

  /** Rend la question courante et l'état de la session. */
  function rendreQuestionCourante() {
    if (!etat.moteur) return null;
    const question = etat.moteur.questionCourante();
    if (!question) return null;
    const total = etat.session.questions.length;
    rendu.question?.(question, { selection: [] });
    rendu.progression?.(etat.moteur.index, total);
    const restant = etat.moteur.tempsRestant();
    rendu.chronometre?.(restant, {
      urgent: restant !== null && restant < 300,
    });
    rendu.action?.({ active: false, libelle: 'Valider la réponse' });
    rendu.statut?.('Sélectionnez une ou plusieurs propositions.');
    return question;
  }

  /** Démarre une session à partir d'un plan. */
  async function demarrer(identifiantPlan, optionsSession = {}) {
    const plan = planPour(
      identifiantPlan,
      optionsSession.cibles ? { cibles: optionsSession.cibles } : {},
    );
    if (!plan) {
      journal(`plan introuvable : ${identifiantPlan}`);
      return null;
    }
    const planEffectif = optionsSession.matiere
      ? {
          ...plan,
          sections: [
            {
              type: 'domaine',
              cibles: [optionsSession.matiere],
              quota: optionsSession.longueur ?? 20,
              repartition: 'proportionnelle',
            },
          ],
          culture_generale: null,
        }
      : plan;

    const composition = composer(planEffectif, questions(), aleatoire, {
      longueur: optionsSession.longueur ?? null,
    });
    if (!composition.rapport.couvert) {
      journal(composition.rapport.message);
      bus.emettre('composition-incomplete', composition.rapport);
      return null;
    }

    const session = creerSession(composition, {
      id: `session-${maintenant()}`,
      epreuve_id: planEffectif.id,
      mode: optionsSession.mode ?? 'standard',
      debut_levee: maintenant(),
      duree_prevue_secondes: planEffectif.duree_minutes
        ? planEffectif.duree_minutes * 60
        : null,
      rapport: composition.rapport,
      chronometre: Boolean(planEffectif.duree_minutes),
    });
    etat.session = session;
    etat.moteur = creerMoteur(session, {
      maintenant,
      surEvenement: (type, charge) => bus.emettre(type, charge),
    });

    if (persistance.enregistrerReprise) {
      try {
        await persistance.enregistrerReprise({
          id: session.id,
          local_session_id: `sess_${maintenant()}`,
          epreuve_id: session.epreuve_id,
          mode: session.mode,
          questions: session.questions,
          reponses: session.reponses,
          index_courant: 0,
          debut_levee: session.debut_levee,
          duree_prevue_secondes: session.duree_prevue_secondes,
        });
      } catch {
        // La reprise est facultative : l'échec n'empêche pas la session.
      }
    }

    rendu.ecran?.('quiz');
    rendreQuestionCourante();
    bus.emettre('session-demarree', session);
    return session;
  }

  /** Valide la sélection courante. */
  async function valider(selection = []) {
    if (!etat.moteur) return null;
    if (selection.length === 0) {
      rendu.statut?.('Sélectionnez au moins une réponse avant de valider.');
      return null;
    }
    let reponse;
    try {
      reponse = etat.moteur.repondre(selection);
    } catch (erreur) {
      rendu.statut?.(options.traduireErreur?.(erreur) ?? erreur.message);
      return null;
    }
    const question = etat.moteur.questionCourante();
    if (persistance.enregistrerReponse) {
      try {
        await persistance.enregistrerReponse(question, reponse.correct);
      } catch {
        // Les statistiques locales sont un confort, pas un bloquant.
      }
    }
    const plan = plans.get(etat.session.epreuve_id);
    if (plan?.comportement?.correction_immediate) {
      rendu.reveler?.(question, reponse.choix);
      rendu.explication?.(question.explication, reponse.correct);
    }
    rendu.action?.({ active: true, libelle: 'Suivant' });
    rendu.statut?.(reponse.correct ? 'Bonne réponse.' : 'Réponse incorrecte.');
    return reponse;
  }

  /** Clôture la session et produit la feuille de correction. */
  async function cloturer(raison = 'terminee') {
    if (!etat.moteur) return null;
    etat.moteur.cloturer(raison);
    const correction = etat.moteur.correction();
    if (persistance.enregistrerSession) {
      try {
        await persistance.enregistrerSession(etat.session, correction, raison);
      } catch {
        // L'enregistrement local ne doit pas empêcher l'affichage du bilan.
      }
    }
    rendu.ecran?.('bilan');
    rendu.score?.(correction, {
      duree_secondes: etat.session.duree_secondes,
      mode: etat.session.mode,
    });
    rendu.correction?.(correction);
    bus.emettre('session-cloturee', correction);
    return correction;
  }

  /** Passe à la question suivante, ou clôture si la session est finie. */
  async function suivant() {
    if (!etat.moteur) return null;
    const avance = etat.moteur.suivant();
    if (!avance) {
      await cloturer('terminee');
      return null;
    }
    rendreQuestionCourante();
    return avance;
  }

  return {
    etat,
    demarrer,
    valider,
    cloturer,
    suivant,
    rendreQuestionCourante,
    questionCourante: () => etat.moteur?.questionCourante() ?? null,
    moteur: () => etat.moteur,
    session: () => etat.session,
  };
}

/**
 * main.js — Point d'entrée ES : amorçage et ordre d'initialisation.
 *
 * L'amorçage suit un ordre strict :
 *
 *   1. interface (écrans, navigation, modales) — l'application est
 *      utilisable même sans catalogue ;
 *   2. base locale (IndexedDB) — source de vérité de l'appareil ;
 *   3. plans d'épreuve — les plans sont des données ;
 *   4. catalogue (réseau, avec repli local) ;
 *   5. cloud (optionnel, sans bloquer le reste) ;
 *   6. service worker.
 *
 * Aucun échec d'étape ne bloque l'application : chaque étape est isolée et
 * journalisée.
 *
 * Ce module ne fait que **relier** les couches : la composition d'une
 * session vit dans `src/metier/moteur-quiz.js`, l'affichage du tableau de
 * bord dans `src/interface/accueil.js`.
 */

import { configurationRuntime, DRAPEAUX } from './config/constantes.js';
import { indexerPlans, PLANS_LIVRES } from './config/plans-epreuves.js';
import { creerBus } from './core/evenements.js';
import { traduireErreur } from './core/erreurs.js';
import { aleatoireParDefaut } from './core/aleatoire.js';
import { creerCatalogue } from './donnees/catalogue.js';
import { construireIndex } from './donnees/questions.js';
import { creerBase, preparerQuestion } from './base-locale/db.js';
import { cloturerEtEnregistrer, enregistrerReprise } from './base-locale/sessions.js';
import { enregistrerReponse } from './base-locale/statistiques.js';
import { creerSignalement, enregistrerSignalement } from './base-locale/signalements.js';
import { cloudDisponible, creerClient, MESSAGE_MODE_DEGRADE } from './cloud/client-supabase.js';
import { estAdministrateur, estAutorise, profilParDefaut } from './cloud/autorisation.js';
import { enfiler, synchroniser } from './cloud/synchronisation.js';
import { composerEpreuve } from './metier/moteur-tirage.js';
import { creerPiloteSession } from './metier/moteur-quiz.js';
import { normaliser as normaliserPlan } from './metier/plan-epreuve.js';
import { etatParcours } from './metier/parcours-specialite.js';
import { afficherEcran } from './interface/ecrans.js';
import { initialiserNavigation } from './interface/navigation.js';
import { rendreBadgeReseau, rendreMenuCompte, ETATS_RESEAU } from './interface/entete.js';
import { rafraichirTableauDeBord as rafraichirVue } from './interface/accueil.js';
import { domainesProposables, remplirSelecteurMatiere, rendreParcoursSpecialite } from './interface/modes.js';
import {
  rendreQuestion,
  rendreChronometre,
  rendreExplication,
  rendreProgressionSession,
  rendreStatutSession,
  rendreActionQuiz,
  selectionsCourantes,
  revelerPropositions,
} from './interface/session.js';
import { rendreScore, rendreCorrection } from './interface/bilan.js';
import { ouvrirModaleSignalement, fermerModaleSignalement } from './interface/signalement.js';
import { brancherModales, ouvrirModale, basculerModeAuthentification } from './interface/modales.js';
import { enregistrer as enregistrerServiceWorker, surveillerMiseAJour } from './pwa/service-worker.js';

/** État global de l'application, modulaire et testable. */
export function creerApplication(options = {}) {
  const document = options.document;
  const bus = creerBus();
  const configuration = options.configuration ?? configurationRuntime('production');
  const journal = options.journal ?? (() => {});
  const aleatoire = options.aleatoire ?? aleatoireParDefaut;

  const etat = {
    catalogue: null,
    index: null,
    base: null,
    client: null,
    profil: null,
    plans: new Map(),
    pilote: null,
    configuration,
  };

  /* ---------------------------------------------------------------- */
  /* 1. Interface                                                      */
  /* ---------------------------------------------------------------- */

  function initialiserInterface() {
    if (!document) return;
    afficherEcran(document, 'dashboard');
    brancherModales(document, ['modal-auth', 'modal-signalement']);
    initialiserNavigation(document, () => {});
    rendreBadgeReseau(document, ETATS_RESEAU.enLigne);
    brancherBoutonsModes();
  }

  function brancherBoutonsModes() {
    if (!document) return;
    const standard = document.getElementById('btn-mode-standard');
    const unidisciplinaire = document.getElementById('btn-mode-unidisciplinaire');
    const libre = document.getElementById('btn-lancer-entrainement');
    const hero = document.getElementById('btn-hero-action-principale');
    standard?.addEventListener('click', () => demarrerSession('concours-blanc-global'));
    hero?.addEventListener('click', () => demarrerSession('concours-blanc-global'));
    unidisciplinaire?.addEventListener('click', () => {
      const matiere = document.getElementById('select-matiere-unidisciplinaire')?.value;
      demarrerSession('entrainement-matiere', { matiere: matiere || null });
    });
    libre?.addEventListener('click', () => {
      const matiere = document.getElementById('select-matiere-libre')?.value;
      const longueur = Number(document.getElementById('select-nombre-libre')?.value ?? 20);
      demarrerSession('revision-libre', {
        matiere: matiere && matiere !== 'toutes' ? matiere : null,
        longueur,
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* 2. Base locale                                                    */
  /* ---------------------------------------------------------------- */

  async function initialiserBaseLocale() {
    if (options.base) {
      etat.base = options.base;
      return etat.base;
    }
    if (typeof indexedDB === 'undefined') return null;
    etat.base = creerBase();
    return etat.base;
  }

  /* ---------------------------------------------------------------- */
  /* 3. Chargement JSON                                                */
  /* ---------------------------------------------------------------- */

  async function chargerJson(url) {
    if (options.chargerJson) return options.chargerJson(url);
    const reponse = await fetch(url);
    if (!reponse.ok) return null;
    return reponse.json();
  }

  /* ---------------------------------------------------------------- */
  /* 4. Plans d'épreuve                                                */
  /* ---------------------------------------------------------------- */

  async function initialiserPlans() {
    const plans = [];
    for (const nom of PLANS_LIVRES) {
      try {
        const brut = await chargerJson(`./data/epreuves/${nom}`);
        if (brut) plans.push(normaliserPlan(brut));
      } catch (erreur) {
        journal(`plan ${nom} illisible : ${traduireErreur(erreur)}`);
      }
    }
    etat.plans = indexerPlans(plans);
    return etat.plans;
  }

  /* ---------------------------------------------------------------- */
  /* 5. Catalogue                                                      */
  /* ---------------------------------------------------------------- */

  async function initialiserCatalogue() {
    etat.catalogue = creerCatalogue({ chargerJson, baseUrl: './' });
    try {
      await etat.catalogue.chargerTout();
    } catch (erreur) {
      journal(`catalogue indisponible : ${traduireErreur(erreur)}`);
    }
    const domaines = {};
    for (const [domaine, questions] of etat.catalogue.questions) {
      domaines[domaine] = questions;
    }
    etat.index = construireIndex(domaines);
    if (etat.base) {
      try {
        await etat.base.questions.bulkPut(
          [...etat.index.parDomaine.values()].flat().map(preparerQuestion),
        );
      } catch {
        // La base locale peut être indisponible : l'application continue.
      }
    }
    return etat.index;
  }

  /* ---------------------------------------------------------------- */
  /* 6. Cloud (optionnel)                                              */
  /* ---------------------------------------------------------------- */

  async function initialiserCloud() {
    if (!cloudDisponible(etat.configuration)) {
      journal(MESSAGE_MODE_DEGRADE);
      rendreBadgeReseau(document, ETATS_RESEAU.degrade);
      return null;
    }
    etat.client = creerClient(etat.configuration, options.fabriqueClient);
    if (!etat.client) return null;
    etat.profil = profilParDefaut(options.utilisateur ?? null);
    return etat.client;
  }

  /* ---------------------------------------------------------------- */
  /* Pilote de session                                                 */
  /* ---------------------------------------------------------------- */

  function creerPilote() {
    etat.pilote = creerPiloteSession({
      bus,
      journal,
      aleatoire,
      plans: etat.plans,
      questions: () => [...(etat.index?.parDomaine.values() ?? [])].flat(),
      composer: composerEpreuve,
      traduireErreur,
      rendu: {
        ecran: (nom) => afficherEcran(document, nom),
        question: (question, options) => rendreQuestion(document, question, options),
        progression: (index, total) => rendreProgressionSession(document, index, total),
        chronometre: (restant, options) => rendreChronometre(document, restant, options),
        action: (options) => rendreActionQuiz(document, options),
        statut: (message) => rendreStatutSession(document, message),
        reveler: (question, choix) => revelerPropositions(document, question, choix),
        explication: (texte, correct) => rendreExplication(document, texte, correct),
        score: (correction, options) => rendreScore(document, correction, options),
        correction: (correction) => rendreCorrection(document, correction),
      },
      persistance: {
        enregistrerReprise: (donnees) =>
          etat.base ? enregistrerReprise(etat.base, donnees) : null,
        enregistrerReponse: (question, correct) =>
          etat.base ? enregistrerReponse(etat.base, question, correct) : null,
        enregistrerSession: (session, correction, raison) =>
          persisterSession(session, raison),
      },
    });
    return etat.pilote;
  }

  /** Enregistre la session close et la met en file de synchronisation. */
  async function persisterSession(session, raison) {
    if (!etat.base) return null;
    return cloturerEtEnregistrer(etat.base, session, {
      raison,
      surEnfiler: (charge) => enfiler(etat.base, charge),
    });
  }

  async function demarrerSession(identifiantPlan, optionsSession = {}) {
    if (!etat.pilote) creerPilote();
    return etat.pilote.demarrer(identifiantPlan, optionsSession);
  }

  async function validerReponse() {
    if (!etat.pilote) return null;
    return etat.pilote.valider(selectionsCourantes(document));
  }

  async function cloturerSession(raison = 'terminee') {
    if (!etat.pilote) return null;
    return etat.pilote.cloturer(raison);
  }

  async function signalerQuestion(questionId, motif, commentaire) {
    const signalement = creerSignalement(questionId, motif, { commentaire });
    if (!etat.base) return signalement;
    try {
      await enregistrerSignalement(etat.base, signalement);
      await enfiler(etat.base, {
        type: 'signalement',
        entite_id: signalement.id,
        payload: signalement,
      });
    } catch {
      // Le signalement reste en mémoire si la base est indisponible.
    }
    return signalement;
  }

  /* ---------------------------------------------------------------- */
  /* Tableau de bord                                                    */
  /* ---------------------------------------------------------------- */

  async function rafraichirTableauDeBord() {
    if (!etat.base || !document) return null;
    return rafraichirVue(document, { base: etat.base, index: etat.index });
  }

  async function rafraichirSelecteurs() {
    if (!document || !etat.index) return null;
    const domaines = domainesProposables(etat.index);
    remplirSelecteurMatiere(document, 'select-matiere-unidisciplinaire', domaines);
    remplirSelecteurMatiere(document, 'select-matiere-libre', domaines, {
      toutesMatiere: true,
    });
    const questions = [...(etat.index?.parDomaine.values() ?? [])].flat();
    rendreParcoursSpecialite(document, etatParcours(questions));
    return domaines;
  }

  /* ---------------------------------------------------------------- */
  /* Amorçage                                                          */
  /* ---------------------------------------------------------------- */

  async function demarrer() {
    initialiserInterface();
    await initialiserBaseLocale();
    await initialiserPlans();
    await initialiserCatalogue();
    creerPilote();
    await rafraichirSelecteurs();
    await rafraichirTableauDeBord();
    await initialiserCloud();

    document?.getElementById('btn-signaler-menu')?.addEventListener('click', () => {
      const question = etat.pilote?.questionCourante();
      if (!question) return;
      ouvrirModaleSignalement(document, {
        questionId: question.id,
        surEnvoyer: ({ questionId, motif, commentaire }) => {
          signalerQuestion(questionId, motif, commentaire);
          fermerModaleSignalement(document);
        },
      });
    });

    document?.getElementById('btn-action-quiz')?.addEventListener('click', async () => {
      if (!etat.pilote) return;
      const action = document.getElementById('btn-action-quiz')?.textContent ?? '';
      if (action.includes('Valider')) {
        await validerReponse();
        return;
      }
      await etat.pilote.suivant();
    });

    document?.getElementById('btn-ouvrir-connexion')?.addEventListener('click', () => {
      ouvrirModale(document, 'modal-auth', {
        declencheur: document.getElementById('btn-ouvrir-connexion'),
      });
    });
    document?.getElementById('auth-lien-bascule')?.addEventListener('click', () => {
      basculerModeAuthentification(document, true);
    });

    if (DRAPEAUX.modeHorsLigne && options.navigator) {
      const registration = await enregistrerServiceWorker(options.navigator);
      surveillerMiseAJour(registration, () => bus.emettre('mise-a-jour-disponible'));
    }

    bus.emettre('pret');
    return etat;
  }

  return {
    etat,
    bus,
    demarrer,
    demarrerSession,
    validerReponse,
    cloturerSession,
    signalerQuestion,
    rafraichirTableauDeBord,
    rafraichirSelecteurs,
    rendreMenuCompte: (optionsMenu) => rendreMenuCompte(document, optionsMenu),
    estAdministrateur: () => estAdministrateur(etat.profil),
    estAutorise: (action) => estAutorise(etat.profil, action),
    synchroniser: (transport) => (etat.base ? synchroniser(etat.base, transport) : null),
  };
}

/** Point d'entrée navigateur. */
if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  const application = creerApplication({
    document,
    fenetre: window,
    navigator: window.navigator,
  });
  window.ducConcours = application;
  window.addEventListener('DOMContentLoaded', () => {
    application.demarrer().catch((erreur) => {
      // L'application doit démarrer même en cas d'échec d'une étape.
      console.warn('Amorçage incomplet :', erreur?.message ?? String(erreur));
    });
  });
}

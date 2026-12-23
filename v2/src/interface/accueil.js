/**
 * accueil.js — Héros, statistiques rapides, progression, historique,
 * conseils et bandeau de reprise.
 */

import { tableau, bandeau } from './composants.js';
import { formaterDateJour, formaterPourcentage } from '../utilitaires/formatage.js';
import { listerSessions, sessionEnCours } from '../base-locale/sessions.js';
import { serieActive, statistiquesParDomaine } from '../base-locale/statistiques.js';
import { publiees } from '../donnees/questions.js';
import { classerThemes } from '../metier/recommandations.js';

/** Écrit une valeur dans un élément identified. */
function ecrire(document, identifiant, valeur) {
  const element = document.getElementById(identifiant);
  if (!element) return null;
  element.textContent = String(valeur);
  return element;
}

/** Rends les quatre statistiques rapides. */
export function rendreStatistiques(document, statistiques = {}) {
  ecrire(document, 'stat-questions-etudiees', statistiques.questions ?? 0);
  ecrire(document, 'stat-quiz-termines', statistiques.quiz ?? 0);
  ecrire(document, 'stat-serie-active', statistiques.serie ?? 0);
  ecrire(
    document,
    'stat-taux-reussite',
    formaterPourcentage((statistiques.taux ?? 0) / 100),
  );
  ecrire(document, 'hero-question-count', statistiques.questions ?? 0);
  return statistiques;
}

/** Rends la progression du catalogue. */
export function rendreProgression(document, ratio, vues, total) {
  const pourcentage = formaterPourcentage(ratio ?? 0);
  ecrire(document, 'progression-pourcentage', pourcentage);
  ecrire(document, 'progression-questions-vues', vues ?? 0);
  ecrire(document, 'progression-total', total ?? 0);
  ecrire(document, 'hero-question-total', total ?? 0);
  const barre = document.getElementById('progression-barre-catalogue');
  if (barre) barre.style.width = `${Math.round((ratio ?? 0) * 100)}%`;
  const piste = barre?.parentElement;
  if (piste) piste.setAttribute('aria-valuenow', String(Math.round((ratio ?? 0) * 100)));
  return pourcentage;
}

/** Rends le détail par matière : uniquement les domaines travaillés. */
export function rendreProgressionMatieres(document, matieres = []) {
  const conteneur = document.getElementById('progression-matieres');
  if (!conteneur) return null;
  conteneur.textContent = '';
  if (matieres.length === 0) {
    conteneur.appendChild(
      Object.assign(document.createElement('p'), {
        className: 'vide',
        textContent: 'Vos matières apparaîtront ici après vos premières révisions.',
      }),
    );
    return conteneur;
  }
  const liste = document.createElement('ul');
  liste.className = 'progression-matieres-liste';
  for (const matiere of matieres) {
    const item = document.createElement('li');
    item.textContent = `${matiere.libelle} — ${matiere.vues} vue(s), ${formaterPourcentage(
      (matiere.taux ?? 0) / 100,
    )}`;
    liste.appendChild(item);
  }
  conteneur.appendChild(liste);
  return conteneur;
}

/** Rends l'évolution des scores. */
export function rendreEvolution(document, evolution = []) {
  const conteneur = document.getElementById('progression-evolution');
  if (!conteneur) return null;
  conteneur.textContent = '';
  if (evolution.length === 0) {
    conteneur.appendChild(
      Object.assign(document.createElement('p'), {
        className: 'vide',
        textContent: 'Terminez quelques épreuves ciblées pour voir l’évolution de vos scores.',
      }),
    );
    return conteneur;
  }
  const liste = document.createElement('ul');
  for (const point of evolution) {
    const item = document.createElement('li');
    item.textContent = `${point.libelle} : ${point.valeur} %`;
    liste.appendChild(item);
  }
  conteneur.appendChild(liste);
  return conteneur;
}

/** Rends les conseils de révision prioritaires. */
export function rendreConseils(document, conseils = []) {
  const conteneur = document.getElementById('progression-conseils');
  if (!conteneur) return null;
  conteneur.textContent = '';
  if (conseils.length === 0) {
    conteneur.appendChild(
      Object.assign(document.createElement('p'), {
        className: 'vide',
        textContent: 'Vos recommandations apparaîtront ici après vos premières séances.',
      }),
    );
    return conteneur;
  }
  const liste = document.createElement('ul');
  liste.className = 'liste-conseils';
  for (const conseil of conseils) {
    const item = document.createElement('li');
    item.textContent = conseil;
    liste.appendChild(item);
  }
  conteneur.appendChild(liste);
  return conteneur;
}

/** Rends l'historique des sessions terminées. */
export function rendreHistorique(document, sessions = []) {
  const conteneur = document.getElementById('historique-sessions');
  if (!conteneur) return null;
  conteneur.textContent = '';
  if (sessions.length === 0) {
    conteneur.appendChild(
      Object.assign(document.createElement('p'), {
        className: 'vide',
        textContent: 'Vos séances terminées apparaîtront ici.',
      }),
    );
    return conteneur;
  }
  const lignes = sessions.slice(0, 10).map((session) => [
    formaterDateJour(session.date_passage),
    session.epreuve_id ?? '—',
    `${session.score_total ?? 0} / ${session.total_questions ?? 0}`,
    session.etat,
  ]);
  conteneur.appendChild(
    tableau(document, ['Date', 'Épreuve', 'Score', 'État'], lignes),
  );
  return conteneur;
}

/**
 * Rends le bandeau de reprise : visible uniquement si une session est en
 * cours, avec la position, la matière et le nombre total de questions.
 */
export function rendreBandeauReprise(document, reprise) {
  const bandeauEl = document.getElementById('alerte-reprise');
  if (!bandeauEl) return null;
  if (!reprise) {
    bandeauEl.classList.add('cache');
    return bandeauEl;
  }
  bandeauEl.classList.remove('cache');
  const detail = document.getElementById('alerte-reprise-detail');
  if (detail) {
    detail.textContent = ` — Question ${reprise.index + 1} / ${
      reprise.total ?? reprise.questions?.length ?? 0
    }${reprise.matiere ? ` · ${reprise.matiere}` : ''}`;
  }
  return bandeauEl;
}

/** Rends le bandeau hors-ligne. */
export function rendreBandeauHorsLigne(document, visible, message) {
  const bandeauEl = document.querySelector('[data-bandeau-hors-ligne]');
  if (!bandeauEl) return null;
  bandeauEl.hidden = !visible;
  if (visible) bandeauEl.textContent = message ?? 'Vous êtes hors ligne.';
  return bandeauEl;
}

/**
 * Rafraîchit le tableau de bord depuis la base locale.
 *
 * Toute la lecture vient de la base locale de l'appareil : le tableau de
 * bord reste cohérent hors-ligne. Les écritures multiples sont tolérées :
 * une base indisponible ne doit pas empêcher l'affichage.
 */
export async function rafraichirTableauDeBord(document, { base, index } = {}) {
  if (!document || !base) return null;
  const sessions = await listerSessions(base, { etat: 'terminee' });
  const statistiques = await base.stats_par_question.toArray();
  const total = publiees([...(index?.parDomaine?.values() ?? [])].flat()).length;
  const vues = statistiques.length;
  const taux = statistiques.length
    ? Math.round(
        (statistiques.reduce((s, x) => s + (x.reussies ?? 0), 0) /
          statistiques.reduce((s, x) => s + (x.vues ?? 0), 0)) *
          100,
      )
    : 0;

  rendreStatistiques(document, {
    questions: vues,
    quiz: sessions.length,
    serie: await serieActive(base),
    taux,
  });

  const ratio = total > 0 ? vues / total : 0;
  rendreProgression(document, ratio, vues, total);

  const parDomaine = await statistiquesParDomaine(base);
  rendreProgressionMatieres(
    document,
    Object.entries(parDomaine)
      .map(([domaine, valeurs]) => ({
        libelle: domaine,
        vues: valeurs.vues,
        taux: valeurs.vues > 0 ? Math.round((valeurs.reussies / valeurs.vues) * 100) : 0,
      }))
      .filter((entree) => entree.vues > 0),
  );

  rendreEvolution(
    document,
    sessions.slice(0, 5).map((session) => ({
      libelle: session.epreuve_id ?? 'Session',
      valeur:
        session.total_questions > 0
          ? Math.round((session.score_total / session.total_questions) * 100)
          : 0,
    })),
  );

  const themes = classerThemes(
    Object.fromEntries(
      statistiques.map((statistique) => [
        statistique.theme ?? '—',
        { vues: statistique.vues ?? 0, reussies: statistique.reussies ?? 0 },
      ]),
    ),
  );
  rendreConseils(
    document,
    themes.slice(0, 3).map((theme) => `Reprendre le thème « ${theme.theme} ».`),
  );

  rendreHistorique(document, sessions);
  rendreBandeauReprise(document, await sessionEnCours(base));
  return { sessions, statistiques, ratio };
}

export { bandeau };

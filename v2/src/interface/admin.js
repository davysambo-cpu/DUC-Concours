/**
 * admin.js — Rendu des KPI, du graphique et des tables d'administration.
 *
 * L'espace d'administration est **réservé aux administrateurs** : le rendu
 * refuse de s'afficher si le profil n'y a pas droit.
 */

import { estAdministrateur } from '../cloud/autorisation.js';
import { formaterDuree } from '../utilitaires/formatage.js';

/** Écrit une valeur dans un élément identifié. */
function ecrire(document, identifiant, valeur) {
  const element = document.getElementById(identifiant);
  if (!element) return null;
  element.textContent = String(valeur);
  return element;
}

/** Rends les indicateurs clés. */
export function rendreKpi(document, kpi = {}) {
  ecrire(document, 'admin-kpi-total', kpi.total ?? '—');
  ecrire(document, 'admin-kpi-actifs', kpi.actifs ?? '—');
  ecrire(document, 'admin-kpi-completion', kpi.completion ?? '—');
  return kpi;
}

/** Trace le graphique des sessions avec Chart.js, s'il est disponible. */
export function tracerGraphique(document, donnees, fabriqueGraphique = null) {
  const canvas = document.getElementById('admin-activity-chart');
  const repli = document.getElementById('admin-chart-empty');
  if (!canvas) return null;
  if (typeof fabriqueGraphique !== 'function') {
    canvas.classList.add('cache');
    repli?.classList.remove('cache');
    return null;
  }
  canvas.classList.remove('cache');
  repli?.classList.add('cache');
  return fabriqueGraphique(canvas, {
    type: 'bar',
    data: {
      labels: donnees.labels ?? [],
      datasets: [
        {
          label: 'Sessions',
          data: donnees.valeurs ?? [],
          backgroundColor: '#315b4e',
          borderRadius: 3,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
    },
  });
}

/** Remplit une ligne de tableau. */
function remplirLigne(document, corps, cellules) {
  const ligne = document.createElement('tr');
  for (const cellule of cellules) {
    const celluleEl = document.createElement('td');
    celluleEl.textContent = cellule;
    ligne.appendChild(celluleEl);
  }
  corps?.appendChild(ligne);
  return ligne;
}

/**
 * Filtre les comptes de l'espace de gestion.
 *
 * @param {object[]} comptes
 * @param {object} options `{ recherche, autorisation, activite, maintenant }`
 *   - `recherche` : nom ou courriel (insensible à la casse et aux accents) ;
 *   - `autorisation` : `'tous' | 'autorises' | 'en_attente'` ;
 *   - `activite` : `'tous' | 'actifs'` (session dans les 30 derniers jours).
 */
export function filtrerComptes(comptes = [], options = {}) {
  const maintenant = options.maintenant ?? Date.now();
  const trenteJours = 30 * 24 * 60 * 60 * 1000;
  const recherche = normaliserTexte(options.recherche ?? '');
  return comptes.filter((compte) => {
    if (recherche) {
      const cible = normaliserTexte(
        `${compte.nom ?? ''} ${compte.email ?? ''} ${compte.id ?? ''}`,
      );
      if (!cible.includes(recherche)) return false;
    }
    if (options.autorisation === 'autorises' && !compte.est_autorise) return false;
    if (options.autorisation === 'en_attente' && compte.est_autorise) return false;
    if (options.activite === 'actifs') {
      const derniere = compte.derniere_connexion
        ? Date.parse(compte.derniere_connexion)
        : NaN;
      if (!Number.isFinite(derniere) || maintenant - derniere > trenteJours) {
        return false;
      }
    }
    return true;
  });
}

/** Normalise un texte pour la recherche : minuscules, sans accents. */
function normaliserTexte(texte) {
  return String(texte ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Rends la table des comptes. */
export function rendreTableComptes(document, comptes = []) {
  const corps = document.getElementById('admin-moderation-table');
  if (!corps) return null;
  corps.textContent = '';
  for (const compte of comptes) {
    remplirLigne(document, corps, [
      compte.nom ?? '—',
      compte.email ?? compte.id ?? '—',
      compte.role ?? 'candidat',
      compte.sessions ?? 0,
      compte.derniere_connexion ?? '—',
      compte.est_autorise ? 'Autorisé' : 'En attente',
    ]);
  }
  return corps;
}

/** Rends la table des signalements. */
export function rendreTableSignalements(document, signalements = []) {
  const corps = document.getElementById('admin-signalements-table');
  if (!corps) return null;
  corps.textContent = '';
  for (const signalement of signalements) {
    remplirLigne(document, corps, [
      signalement.question_id ?? '—',
      signalement.commentaire ?? '—',
      signalement.date_signalement ?? '—',
      signalement.statut ?? 'nouveau',
    ]);
  }
  const badge = document.getElementById('admin-signalements-badge');
  if (badge) {
    badge.textContent = `${signalements.length} retour(s)`;
  }
  return corps;
}

/**
 * Filtre les signalements par statut.
 *
 * @param {object[]} signalements
 * @param {string} statut  `'tous'`, `'nouveau'`, `'corrige'`, `'rejete'`
 */
export function filtrerSignalements(signalements = [], statut = 'tous') {
  if (!statut || statut === 'tous') return [...signalements];
  return signalements.filter((signalement) => signalement.statut === statut);
}

/**
 * Rends le détail d'activité d'un membre : ses 50 dernières séances.
 *
 * @param {object[]} sessions
 */
export function rendreActiviteMembre(document, sessions = [], limite = 50) {
  const conteneur = document.getElementById('admin-activite-membre');
  if (!conteneur) return null;
  conteneur.textContent = '';
  const recentes = [...(sessions ?? [])]
    .sort((a, b) => String(b.date_passage ?? '').localeCompare(String(a.date_passage ?? '')))
    .slice(0, limite);
  if (recentes.length === 0) {
    conteneur.appendChild(
      Object.assign(document.createElement('p'), {
        className: 'vide',
        textContent: 'Aucune séance enregistrée pour ce membre.',
      }),
    );
    return conteneur;
  }
  const liste = document.createElement('ul');
  liste.className = 'admin-activite-liste';
  for (const seance of recentes) {
    const item = document.createElement('li');
    item.textContent = [
      seance.date_passage ?? '—',
      seance.mode ?? '—',
      seance.matiere ?? 'Toutes les matières',
      `${seance.score_total ?? 0}/${seance.total_questions ?? 0}`,
      formaterDuree(seance.duree_secondes ?? 0),
    ].join(' · ');
    liste.appendChild(item);
  }
  conteneur.appendChild(liste);
  return conteneur;
}

/** Refuse l'affichage de l'espace d'administration à un non-administrateur. */
export function refuserAcces(document, profil) {
  if (estAdministrateur(profil)) return false;
  const contenu = document.getElementById('ecran-admin');
  if (contenu) {
    contenu.textContent = '';
    const message = document.createElement('p');
    message.className = 'alerte alerte-danger';
    message.setAttribute('role', 'alert');
    message.textContent = 'Cet espace est réservé aux administrateurs.';
    contenu.appendChild(message);
  }
  return true;
}

/**
 * Échappe une valeur destinée à un export CSV.
 *
 * Deux protections sont appliquées :
 *
 *   1. les guillemets sont doublés et la cellule est citée si elle contient
 *      un séparateur, un guillemet ou un retour à la ligne ;
 *   2. une cellule qui commence par `=`, `+`, `-` ou `@` est préfixée d'une
 *      apostrophe : sans cela, un tableur exécuterait la cellule comme une
 *      formule.
 */
export function echapperCsv(valeur) {
  let texte = String(valeur ?? '');
  if (/^[=+\-@\t\r]/.test(texte)) texte = `'${texte}`;
  if (/[",;\n]/.test(texte)) return `"${texte.replace(/"/g, '""')}"`;
  return texte;
}

/**
 * Produit un CSV : UTF-8 avec BOM, séparateur point-virgule, guillemets
 * doublés.
 */
export function versCsv(entetes, lignes, separateur = ';') {
  const lignesCsv = [entetes.map(echapperCsv).join(separateur)];
  for (const ligne of lignes) lignesCsv.push(ligne.map(echapperCsv).join(separateur));
  return `﻿${lignesCsv.join('\r\n')}`;
}

/** Déclenche le téléchargement d'un CSV. */
export function telechargerCsv(nomFichier, contenu) {
  if (typeof document === 'undefined' || !document.defaultView) return null;
  const blob = new document.defaultView.Blob([contenu], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = document.defaultView.URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nomFichier;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  document.defaultView.URL.revokeObjectURL(url);
  return lien;
}

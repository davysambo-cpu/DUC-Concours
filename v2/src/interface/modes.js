/**
 * modes.js — Les trois cartes de mode, les sélecteurs dynamiques et le
 * parcours de spécialité.
 *
 * Les sélecteurs de matière sont construits **à partir du catalogue
 * chargé**, jamais d'une liste figée, et excluent les domaines de moins de
 * trois questions publiées.
 */

import { badge } from './composants.js';

/** Nombre minimal de questions publiées pour proposer un domaine. */
export const SEUIL_DOMAINE = 3;

/**
 * Domaines proposables : au moins `SEUIL_DOMAINE` questions publiées.
 *
 * @param {object} index  index produit par `construireIndex`
 */
export function domainesProposables(index, seuil = SEUIL_DOMAINE) {
  const domaines = [];
  for (const [domaine, questions] of index?.parDomaine ?? new Map()) {
    const publiees = (questions ?? []).filter((q) => q.statut === 'publie');
    if (publiees.length >= seuil) domaines.push(domaine);
  }
  return domaines.sort((a, b) => a.localeCompare(b, 'fr'));
}

/** Remplit un sélecteur de matière. */
export function remplirSelecteurMatiere(document, identifiant, domaines, options = {}) {
  const selecteur = document.getElementById(identifiant);
  if (!selecteur) return null;
  selecteur.textContent = '';
  if (options.toutesMatiere) {
    const option = document.createElement('option');
    option.value = 'toutes';
    option.textContent = 'Toutes les matières';
    selecteur.appendChild(option);
  }
  const vide = document.createElement('option');
  vide.value = '';
  vide.textContent = options.libelleVide ?? 'Choisir une matière…';
  selecteur.appendChild(vide);
  for (const domaine of domaines) {
    const option = document.createElement('option');
    option.value = domaine;
    option.textContent = libelleDomaine(domaine);
    selecteur.appendChild(option);
  }
  return selecteur;
}

/** Libellé lisible d'un domaine. */
export function libelleDomaine(domaine) {
  return String(domaine ?? '')
    .split('_')
    .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
    .join(' ');
}

/** Rends l'état du parcours de spécialité. */
export function rendreParcoursSpecialite(document, etat, onLancer = () => {}) {
  const liste = document.getElementById('liste-domaines-energie');
  const badgeEtat = document.getElementById('specialite-etat');
  const bouton = document.getElementById('btn-concours-specialite-energie');
  const note = document.getElementById('etat-concours-specialite-energie');

  if (liste) {
    liste.textContent = '';
    for (const domaine of etat.domaines ?? []) {
      const item = document.createElement('li');
      item.className = domaine.ok ? 'domaine-pret' : 'domaine-en-preparation';
      item.textContent = `${libelleDomaine(domaine.domaine)} — ${
        domaine.disponible
      }/${domaine.requis}`;
      item.appendChild(
        badge(
          document,
          domaine.ok ? 'Prêt' : 'En préparation',
          domaine.ok ? 'succes' : 'alerte',
        ),
      );
      liste.appendChild(item);
    }
  }

  if (badgeEtat) {
    badgeEtat.className = `badge ${etat.verrouille ? 'badge-alerte' : 'badge-succes'}`;
    badgeEtat.textContent = etat.verrouille ? 'Matières en préparation' : 'Parcours disponible';
  }

  if (bouton) {
    bouton.disabled = Boolean(etat.verrouille);
    bouton.textContent = etat.verrouille
      ? 'Concours blanc indisponible'
      : 'Lancer le concours de spécialité';
    bouton.onclick = () => {
      if (!etat.verrouille) onLancer(etat.cle);
    };
  }

  if (note) {
    note.textContent = etat.verrouille
      ? (etat.message ?? 'Les banques de questions doivent être complétées pour chaque domaine.')
      : 'Toutes les banques sont prêtes : le concours de spécialité est disponible.';
  }

  return { liste, badgeEtat, bouton, note };
}

export { badge };

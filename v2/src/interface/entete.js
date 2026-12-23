/**
 * entete.js — Badge réseau, bouton de synchronisation, entrée du compte.
 *
 * Les identifiants sont conservés à l'identique depuis la V1 :
 * `#badge-reseau`, `#texte-statut`, `#btn-sync-manuelle`,
 * `#btn-ouvrir-connexion`, `#btn-deconnexion`, `#btn-ouvrir-admin`.
 */

/** États du badge réseau. */
export const ETATS_RESEAU = Object.freeze({
  enLigne: 'en-ligne',
  horsLigne: 'hors-ligne',
  synchronisation: 'synchronisation',
  degrade: 'degrade',
});

/** Libellés associés aux états réseau. */
export const LIBELLES_RESEAU = Object.freeze({
  [ETATS_RESEAU.enLigne]: 'En ligne',
  [ETATS_RESEAU.horsLigne]: 'Hors ligne',
  [ETATS_RESEAU.synchronisation]: 'Synchronisation…',
  [ETATS_RESEAU.degrade]: 'Mode local',
});

/** Met à jour le badge réseau. */
export function rendreBadgeReseau(document, etat) {
  const badge = document.getElementById('badge-reseau');
  const texte = document.getElementById('texte-statut');
  if (!badge || !texte) return null;
  const variantes = {
    [ETATS_RESEAU.enLigne]: 'badge-succes',
    [ETATS_RESEAU.horsLigne]: 'badge-danger',
    [ETATS_RESEAU.synchronisation]: 'badge-alerte',
    [ETATS_RESEAU.degrade]: 'badge-alerte',
  };
  badge.className = `badge ${variantes[etat] ?? 'badge-neutre'}`;
  texte.textContent = LIBELLES_RESEAU[etat] ?? etat;
  return badge;
}

/** Affiche ou masque un élément par son identifiant. */
export function basculerElement(document, identifiant, visible) {
  const element = document.getElementById(identifiant);
  if (!element) return null;
  element.classList.toggle('cache', !visible);
  return element;
}

/**
 * Gère la connexion et la déconnexion dans l'en-tête.
 *
 * @param {object} options `{ email, estAdmin, surConnexion, surDeconnexion }`
 */
export function rendreMenuCompte(document, options = {}) {
  const connexion = basculerElement(document, 'btn-ouvrir-connexion', !options.email);
  const deconnexion = basculerElement(document, 'btn-deconnexion', Boolean(options.email));
  const admin = basculerElement(document, 'btn-ouvrir-admin', Boolean(options.estAdmin));
  if (options.surConnexion) {
    connexion?.addEventListener('click', options.surConnexion);
  }
  if (options.surDeconnexion) {
    deconnexion?.addEventListener('click', options.surDeconnexion);
  }
  return { connexion, deconnexion, admin };
}

/** Active ou désactive le bouton de synchronisation manuelle. */
export function rendreBoutonSynchronisation(document, { enCours, surSynchronisation }) {
  const bouton = document.getElementById('btn-sync-manuelle');
  const texte = document.getElementById('btn-sync-manuelle-texte');
  if (!bouton) return null;
  bouton.classList.toggle('cache', false);
  bouton.disabled = Boolean(enCours);
  if (texte) texte.textContent = enCours ? 'Sync…' : 'Sync';
  if (surSynchronisation) {
    bouton.onclick = () => surSynchronisation();
  }
  return bouton;
}

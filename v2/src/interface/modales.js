/**
 * modales.js — Comportement générique des modales : fermeture par le
 * bouton, par `Échap` et par un clic sur l'arrière-plan, piégeage du focus
 * et restitution du focus à la fermeture.
 */

/** Éléments focusables d'une modale. */
export function elementsFocusables(modale) {
  if (!modale) return [];
  return [
    ...modale.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((element) => element.offsetParent !== null || element.getAttribute('aria-hidden') !== 'true');
}

/** Ouvre une modale : focus sur le premier élément interactif. */
export function ouvrirModale(document, identifiant, { declencheur = null } = {}) {
  const modale = document.getElementById(identifiant);
  if (!modale) return null;
  modale.classList.remove('cache');
  modale.dataset.declencheur = declencheur?.id ?? '';
  document.body.classList.add('modale-ouverte');
  const focusables = elementsFocusables(modale);
  if (focusables.length > 0) focusables[0].focus();
  return modale;
}

/** Ferme une modale et restitue le focus au déclencheur. */
export function fermerModale(document, identifiant) {
  const modale = document.getElementById(identifiant);
  if (!modale) return null;
  modale.classList.add('cache');
  if (!document.querySelector('.modale:not(.cache)')) {
    document.body.classList.remove('modale-ouverte');
  }
  const declencheurId = modale.dataset.declencheur;
  if (declencheurId) {
    const declencheur = document.getElementById(declencheurId);
    if (declencheur && typeof declencheur.focus === 'function') declencheur.focus();
  }
  return modale;
}

/** Branche la fermeture par `Échap` et par clic sur l'arrière-plan. */
export function brancherModales(document, identifiants = []) {
  const gestionnaires = [];
  for (const identifiant of identifiants) {
    const modale = document.getElementById(identifiant);
    if (!modale) continue;
    const surFond = (evenement) => {
      if (evenement.target === modale) fermerModale(document, identifiant);
    };
    modale.addEventListener('click', surFond);
    gestionnaires.push(() => modale.removeEventListener('click', surFond));
  }
  const surEchap = (evenement) => {
    if (evenement.key !== 'Escape') return;
    for (const identifiant of identifiants) {
      const modale = document.getElementById(identifiant);
      if (modale && !modale.classList.contains('cache')) {
        fermerModale(document, identifiant);
      }
    }
  };
  document.addEventListener('keydown', surEchap);
  gestionnaires.push(() => document.removeEventListener('keydown', surEchap));
  return gestionnaires;
}

/** Piége le focus à l'intérieur d'une modale ouverte. */
export function piegerFocus(document, identifiant, evenement) {
  const modale = document.getElementById(identifiant);
  if (!modale) return false;
  const focusables = elementsFocusables(modale);
  if (focusables.length === 0) return false;
  const premier = focusables[0];
  const dernier = focusables[focusables.length - 1];
  if (evenement.shiftKey && document.activeElement === premier) {
    dernier.focus();
    return true;
  }
  if (!evenement.shiftKey && document.activeElement === dernier) {
    premier.focus();
    return true;
  }
  return false;
}

/** Bascule entre connexion et inscription. */
export function basculerModeAuthentification(document, versInscription = true) {
  const titre = document.getElementById('auth-titre');
  const sousTitre = document.getElementById('auth-sous-titre');
  const groupeNom = document.getElementById('groupe-nom-complet');
  const motDePasse = document.getElementById('auth-mdp');
  const bouton = document.getElementById('btn-soumettre-auth');
  const lien = document.getElementById('auth-lien-bascule');
  const texte = document.getElementById('auth-texte-bascule');
  const oublie = document.getElementById('btn-mot-de-passe-oublie');
  const erreur = document.getElementById('auth-erreur');

  if (titre) titre.textContent = versInscription ? 'Inscription Candidat' : 'Connexion Candidat';
  if (sousTitre) {
    sousTitre.textContent = versInscription
      ? 'Créez votre compte pour retrouver votre progression.'
      : 'Connectez-vous pour retrouver votre progression et synchroniser vos résultats.';
  }
  groupeNom?.classList.toggle('cache', !versInscription);
  motDePasse?.setAttribute(
    'autocomplete',
    versInscription ? 'new-password' : 'current-password',
  );
  if (bouton) bouton.textContent = versInscription ? 'Créer mon compte' : 'Se connecter';
  if (lien) lien.textContent = versInscription ? 'Se connecter' : 'Créer un compte';
  if (texte) texte.textContent = versInscription ? 'Déjà inscrit ?' : 'Pas encore de compte ?';
  oublie?.classList.toggle('cache', versInscription);
  erreur?.classList.add('cache');
  return versInscription;
}

/** Affiche un message d'erreur dans la modale d'authentification. */
export function afficherMessageAuthentification(document, texte, variante = 'danger') {
  const message = document.getElementById('auth-erreur');
  if (!message) return null;
  message.textContent = texte ?? '';
  message.className = `alerte alerte-${variante}`;
  message.classList.toggle('cache', !texte);
  return message;
}

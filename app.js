/**
 * APP.JS - DUC CONCOURS
 */

if (window.__ducConcoursAppChargee) {
  console.warn("DUC CONCOURS : app.js déjà chargé, seconde exécution ignorée.");
} else {
window.__ducConcoursAppChargee = true;

const supabase = window.supabaseClient;
if (!supabase) {
  console.error("❌ Client Supabase indisponible : vérifiez le chargement de supabaseClient.js.");
}

let utilisateurActuel = null;
let utilisateurEstAdmin = false;
let promesseChargementDashboardAdmin = null;
let synchronisationEnCours = false;
let derniereSyncEnErreur = false;

let sessionActuelle = {
  mode: null,
  matiere: null,
  questions: [],
  indexActuel: 0,
  reponsesUtilisateur: {},
  score: 0,
  tempsRestant: 0,
  timerInterval: null,
  estEntrainement: false
};

// DOM Éléments
const elDashboard = document.getElementById('ecran-dashboard');
const elQuiz = document.getElementById('ecran-quiz');
const elBilan = document.getElementById('ecran-bilan');
const elAdmin = document.getElementById('ecran-admin');

const elBadgeReseau = document.getElementById('badge-reseau');
const elTexteStatut = document.getElementById('texte-statut');
const elAlerteReprise = document.getElementById('alerte-reprise');

const elChronoBadge = document.getElementById('chrono-container');
const elChronoTemps = document.getElementById('chrono-temps');
const elCompteur = document.getElementById('compteur-questions');
const elBarreRemplissage = document.getElementById('barre-progression-remplissage');

const elBadgeMatiere = document.getElementById('badge-matiere');
const elTexteQuestion = document.getElementById('texte-question');
const elListeOptions = document.getElementById('liste-options');
const elBlocExplication = document.getElementById('bloc-explication-directe');
const elTexteExplication = document.getElementById('texte-explication-directe');
const elBtnAction = document.getElementById('btn-action-quiz');
const elBtnSignaler = document.getElementById('btn-signaler-menu');
const elBtnOuvrirConnexion = document.getElementById('btn-ouvrir-connexion');
const elBtnDeconnexion = document.getElementById('btn-deconnexion');
const elBtnOuvrirAdmin = document.getElementById('btn-ouvrir-admin');
const elMenuActions = document.getElementById('menu-actions');
const elBtnMenuActions = document.getElementById('btn-menu-actions');
const elModalSignalement = document.getElementById('modal-signalement');
const elFormSignalement = document.getElementById('form-signalement');
const elSignalementCommentaire = document.getElementById('signalement-commentaire');
const elBtnAnnulerSignalement = document.getElementById('btn-annuler-signalement');
const elBtnEnvoyerSignalement = document.getElementById('btn-envoyer-signalement');

// Modale Auth
const elModalAuth = document.getElementById('modal-auth');
const elFormAuth = document.getElementById('form-auth');
const elAuthTitre = document.getElementById('auth-titre');
const elGroupeNom = document.getElementById('groupe-nom-complet');
const elAuthNom = document.getElementById('auth-nom');
const elAuthEmail = document.getElementById('auth-email');
const elAuthMdp = document.getElementById('auth-mdp');
const elAuthErreur = document.getElementById('auth-erreur');
const elBtnSoumettreAuth = document.getElementById('btn-soumettre-auth');
const elAuthLienBascule = document.getElementById('auth-lien-bascule');
const elAuthTexteBascule = document.getElementById('auth-texte-bascule');
const elBtnRenvoyerConfirmation = document.getElementById('btn-renvoyer-confirmation');
const elBtnMotDePasseOublie = document.getElementById('btn-mot-de-passe-oublie');
const elModalResetPassword = document.getElementById('modal-reset-password');
const elFormResetPassword = document.getElementById('form-reset-password');
const elResetPasswordNouveau = document.getElementById('reset-password-nouveau');
const elResetPasswordConfirmation = document.getElementById('reset-password-confirmation');
const elResetPasswordMessage = document.getElementById('reset-password-message');
const elBtnResetPasswordSubmit = document.getElementById('btn-reset-password-submit');
const elBtnResetPasswordContinuer = document.getElementById('btn-reset-password-continuer');

let modeInscription = false;
let retourRecuperationDetecte = false;

function afficherErreurAuth(message, succes = false, afficherRenvoi = false) {
  elAuthErreur.textContent = message;
  elAuthErreur.classList.toggle('auth-succes', succes);
  elAuthErreur.classList.remove('cache');
  elBtnRenvoyerConfirmation.classList.toggle('cache', !afficherRenvoi);
}

async function renvoyerEmailConfirmation() {
  const email = elAuthEmail.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    afficherErreurAuth("Saisissez d'abord l'adresse email du compte à confirmer.");
    elAuthEmail.focus();
    return;
  }

  elBtnRenvoyerConfirmation.disabled = true;
  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: window.location.origin }
    });
    if (error) throw error;
    afficherErreurAuth("Un nouvel email de confirmation vient d'être envoyé. Consultez votre boîte de réception et vos spams.", true);
  } catch (err) {
    afficherErreurAuth(err.message || "Impossible de renvoyer l'email de confirmation.");
  } finally {
    elBtnRenvoyerConfirmation.disabled = false;
  }
}

function afficherMessageReinitialisation(message, succes = false) {
  elResetPasswordMessage.textContent = message;
  elResetPasswordMessage.classList.toggle('auth-succes', succes);
  elResetPasswordMessage.classList.remove('cache');
}

function ouvrirModalReinitialisation(lienInvalide = false) {
  elModalAuth.classList.add('cache');
  elModalResetPassword.classList.remove('cache');
  elResetPasswordMessage.classList.add('cache');
  elResetPasswordMessage.classList.remove('auth-succes');
  elFormResetPassword.reset();
  elFormResetPassword.classList.remove('cache');
  elBtnResetPasswordSubmit.classList.remove('cache');
  elBtnResetPasswordSubmit.disabled = false;
  elBtnResetPasswordContinuer.classList.add('cache');

  if (lienInvalide) {
    elFormResetPassword.classList.add('cache');
    afficherMessageReinitialisation('Ce lien est invalide ou expiré. Demandez-en un nouveau depuis la connexion.', false);
    elBtnResetPasswordContinuer.textContent = 'Retour à la connexion';
    elBtnResetPasswordContinuer.dataset.action = 'login';
    elBtnResetPasswordContinuer.classList.remove('cache');
    return;
  }

  elBtnResetPasswordContinuer.textContent = 'Continuer';
  elBtnResetPasswordContinuer.dataset.action = 'continue';
  window.setTimeout(() => elResetPasswordNouveau.focus(), 0);
}

async function demanderReinitialisationMotDePasse() {
  const email = elAuthEmail.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    afficherErreurAuth('Saisissez votre adresse email pour recevoir un lien de réinitialisation.');
    elAuthEmail.focus();
    return;
  }
  if (!supabase) {
    afficherErreurAuth('Le service de récupération est momentanément indisponible.');
    return;
  }

  elBtnMotDePasseOublie.disabled = true;
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/?auth=recovery`
    });
    if (error) throw error;
    afficherErreurAuth('Si cette adresse correspond à un compte, un lien de réinitialisation vient d’être envoyé. Vérifiez aussi vos courriers indésirables.', true);
  } catch (err) {
    console.error('Erreur lors de la demande de réinitialisation :', err);
    afficherErreurAuth(err.message || 'Impossible d’envoyer le lien pour le moment. Réessayez plus tard.');
  } finally {
    elBtnMotDePasseOublie.disabled = false;
  }
}

function estRetourRecuperation() {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const query = new URLSearchParams(window.location.search);
  return hash.get('type') === 'recovery'
    || query.get('type') === 'recovery'
    || query.get('auth') === 'recovery';
}

async function verifierLienRecuperationAuRetour() {
  if (!supabase || !estRetourRecuperation()) return;
  try {
    const { data, error } = await supabase.auth.getSession();
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const query = new URLSearchParams(window.location.search);
    const callbackInvalide = ['error', 'error_code', 'error_description'].some(cle => hash.has(cle) || query.has(cle));
    ouvrirModalReinitialisation(Boolean(callbackInvalide || error || !data.session));
  } catch (error) {
    console.error('Impossible de vérifier le lien de récupération :', error);
    ouvrirModalReinitialisation(true);
  }
}

// ========================================================
// 1. DÉCODAGE BASE64 SÉCURISÉ (Section 2.5)
// ========================================================
function decoderBase64Texte(base64Str) {
  try {
    return decodeURIComponent(escape(atob(base64Str)));
  } catch (e) {
    try { return atob(base64Str); } catch (err) { return base64Str; }
  }
}

function decoderBase64Reponses(base64Str) {
  try { return JSON.parse(atob(base64Str)); } catch (e) { return []; }
}

// ========================================================
// 2. PROTOCOLE AUTO-SYNC SUPABASE (Section 3.5 & 3.6)
// ========================================================
async function synchroniserDonnees() {
  if (synchronisationEnCours) return;
  if (!navigator.onLine || !utilisateurActuel || !supabase) {
    mettreAJourStatutReseau();
    return;
  }

  synchronisationEnCours = true;
  mettreAJourStatutReseau();
  try {
    const queue = await db.sync_queue.toArray();
    const reports = await db.questions_signalees.toArray();

    if (queue.length === 0 && reports.length === 0) {
      derniereSyncEnErreur = false;
      return;
    }

    console.log(`☁️ Auto-Sync : ${queue.length} session(s) et ${reports.length} signalement(s) à synchroniser...`);

    // 1. Envoi des sessions vers Supabase exam_sessions
    for (const item of queue) {
      if (item.type === 'SESSION') {
        const s = item.donnees;
        const { error } = await supabase.from('exam_sessions').upsert({
          user_id: utilisateurActuel.id,
          local_session_id: s.local_session_id,
          mode: s.mode,
          matiere: s.matiere,
          score_total: s.score_total,
          total_questions: s.total_questions,
          duree_secondes: s.duree_secondes,
          date_passage: s.date_passage
        }, { onConflict: 'user_id,local_session_id', ignoreDuplicates: true });

        if (!error) {
          await db.sync_queue.delete(item.id);
        } else {
          console.error("Erreur sync session :", error);
        }
      }
    }

    // 2. Envoi des signalements vers Supabase question_reports
    for (const r of reports) {
      const { error } = await supabase.from('question_reports').insert({
        user_id: utilisateurActuel.id,
        question_id: r.question_id,
        commentaire: r.commentaire,
        date_signalement: r.date_signalement
      });

      if (!error) {
        await db.questions_signalees.delete(r.id);
      } else {
        console.error("Erreur sync report :", error);
      }
    }

    console.log("✅ Auto-Sync terminée avec succès !");
    derniereSyncEnErreur = false;
  } catch (err) {
    console.error("❌ Échec Auto-Sync :", err);
    derniereSyncEnErreur = true;
  } finally {
    synchronisationEnCours = false;
    mettreAJourStatutReseau();
  }
}

async function mettreAJourStatutReseau(erreur = false) {
  let fileAttente = 0;
  try {
    const [sessionsEnAttente, signalementsEnAttente] = await Promise.all([
      db.sync_queue.count(),
      db.questions_signalees.count()
    ]);
    fileAttente = sessionsEnAttente + signalementsEnAttente;
  } catch (err) {
    console.error("❌ Impossible de lire la file de synchronisation :", err);
    erreur = true;
  }

  const enErreur = erreur || derniereSyncEnErreur;
  let classeBadge = 'badge-statut statut-vert';
  let texteStatut = 'En ligne';

  if (synchronisationEnCours) {
    classeBadge = 'badge-statut statut-vert';
    texteStatut = 'Synchronisation…';
  } else if (!navigator.onLine) {
    classeBadge = 'badge-statut statut-jaune';
    texteStatut = 'Hors-ligne';
  } else if (enErreur) {
    classeBadge = 'badge-statut statut-rouge';
    texteStatut = fileAttente > 0 ? `Sync en échec (${fileAttente})` : 'Sync en échec';
  } else if (fileAttente > 0) {
    classeBadge = 'badge-statut statut-jaune';
    texteStatut = `Sync en attente (${fileAttente})`;
  }

  elBadgeReseau.className = classeBadge;
  elTexteStatut.textContent = texteStatut;

  const boutonSync = document.getElementById('btn-sync-manuelle');
  if (boutonSync) {
    const relancable = !synchronisationEnCours && (enErreur || fileAttente > 0);
    boutonSync.classList.toggle('cache', !relancable);
    boutonSync.disabled = synchronisationEnCours;
    const texteBouton = document.getElementById('btn-sync-manuelle-texte');
    if (texteBouton) {
      texteBouton.textContent = fileAttente > 0
        ? `Sync (${fileAttente})`
        : 'Réessayer';
    }
    boutonSync.title = enErreur
      ? 'La dernière synchronisation a échoué : cliquez pour réessayer.'
      : 'Relancer la synchronisation des données en attente.';
  }
}

window.addEventListener('online', () => {
  mettreAJourStatutReseau();
  synchroniserDonnees();
});
window.addEventListener('offline', () => mettreAJourStatutReseau());
document.getElementById('btn-sync-manuelle')?.addEventListener('click', () => {
  synchroniserDonnees();
});

// ========================================================
// 3. AUTHENTIFICATION SUPABASE (Section 3.4)
// ========================================================
async function verifierAutorisationCloud(user) {
  if (!navigator.onLine || !supabase) return true;

  const { data: profil, error } = await supabase
    .from('profiles')
    .select('nom_complet, est_autorise, role')
    .eq('id', user.id)
    .maybeSingle();
  if (error) throw error;
  if (!profil) throw new Error("Profil utilisateur introuvable dans Supabase.");
  if (!profil.est_autorise) {
    throw new Error("Votre compte doit être autorisé par l'administration.");
  }

  utilisateurEstAdmin = profil.role === 'admin';
  elBtnOuvrirAdmin.classList.toggle('cache', !utilisateurEstAdmin);
  const nom = profil.nom_complet || user.user_metadata?.nom_complet || "Candidat";
  document.querySelector('.banniere-bienvenue h1').textContent = `Bienvenue, ${nom}.`;
  return true;
}

async function verifierSessionUtilisateur() {
  if (!supabase) {
    elModalAuth.classList.add('cache');
    return;
  }
  const { data: { session } } = await supabase.auth.getSession();

  if (session && session.user) {
    try {
      await verifierAutorisationCloud(session.user);
      utilisateurActuel = session.user;
      elModalAuth.classList.add('cache');
      elBtnOuvrirConnexion.classList.add('cache');
      elMenuActions.classList.remove('cache');
      elBtnDeconnexion.classList.remove('cache');
      synchroniserDonnees();
    } catch (err) {
      console.error("❌ Session refusée :", err);
      utilisateurActuel = null;
      utilisateurEstAdmin = false;
      elBtnOuvrirAdmin.classList.add('cache');
      await supabase.auth.signOut();
      elBtnOuvrirConnexion.classList.remove('cache');
      elMenuActions.classList.add('cache');
      elBtnDeconnexion.classList.add('cache');
      elModalAuth.classList.remove('cache');
      elAuthErreur.textContent = err.message || "Compte non autorisé.";
      elAuthErreur.classList.remove('cache');
    }
  } else if (navigator.onLine) {
    elModalAuth.classList.remove('cache');
    elBtnOuvrirConnexion.classList.remove('cache');
    elMenuActions.classList.add('cache');
    elBtnDeconnexion.classList.add('cache');
  } else {
    elModalAuth.classList.add('cache');
    elBtnDeconnexion.classList.add('cache');
  }
}

// Soumission du formulaire d'authentification
elFormAuth.addEventListener('submit', async (e) => {
  e.preventDefault();
  elAuthErreur.classList.add('cache');
  elAuthErreur.classList.remove('auth-succes');
  elBtnSoumettreAuth.disabled = true;

  const email = elAuthEmail.value.trim();
  const password = elAuthMdp.value;
  const nom = elAuthNom.value.trim();

  try {
    const modeInscription = elAuthTitre.textContent === 'Inscription Candidat';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Saisissez une adresse email valide, par exemple nom@domaine.com.");
    }
    if (password.length < 6) {
      throw new Error("Le mot de passe doit contenir au moins 6 caractères.");
    }
    if (modeInscription && !nom) {
      throw new Error("Saisissez votre nom et prénom.");
    }
    if (modeInscription) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: { nom_complet: nom || "Candidat 2027" }
        }
      });
      if (error) throw error;
      if (!data.user) {
        throw new Error("Supabase n'a pas confirmé la création du compte.");
      }
      if (!data.session) {
        afficherErreurAuth("Compte créé. Consultez votre email pour confirmer l'inscription, puis connectez-vous.", true, true);
        return;
      }
      utilisateurActuel = data.user;
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;
      utilisateurActuel = data.user;
    }

    await verifierAutorisationCloud(utilisateurActuel);
    elModalAuth.classList.add('cache');
    elBtnOuvrirConnexion.classList.add('cache');
    elMenuActions.classList.remove('cache');
    elBtnDeconnexion.classList.remove('cache');
    const prenom = utilisateurActuel.user_metadata?.nom_complet || "Candidat";
    document.querySelector('.banniere-bienvenue h1').textContent = `Bienvenue, ${prenom}.`;
    synchroniserDonnees();
  } catch (err) {
    elModalAuth.classList.remove('cache');
    const compteNonConfirme = err.code === 'email_not_confirmed'
      || /email not confirmed|not confirmed|confirmer votre email/i.test(err.message || '');
    afficherErreurAuth(
      compteNonConfirme
        ? "Votre email n'est pas encore confirmé. Utilisez le bouton ci-dessous pour recevoir un nouveau lien."
        : (err.message || "Erreur de connexion."),
      false,
      compteNonConfirme
    );
  } finally {
    elBtnSoumettreAuth.disabled = false;
  }
});

elBtnRenvoyerConfirmation.addEventListener('click', renvoyerEmailConfirmation);
elBtnMotDePasseOublie.addEventListener('click', demanderReinitialisationMotDePasse);

elFormResetPassword.addEventListener('submit', async (event) => {
  event.preventDefault();
  elResetPasswordMessage.classList.add('cache');
  elResetPasswordMessage.classList.remove('auth-succes');

  const nouveau = elResetPasswordNouveau.value;
  const confirmation = elResetPasswordConfirmation.value;
  if (nouveau.length < 6) {
    afficherMessageReinitialisation('Le mot de passe doit contenir au moins 6 caractères.');
    elResetPasswordNouveau.focus();
    return;
  }
  if (nouveau !== confirmation) {
    afficherMessageReinitialisation('Les deux mots de passe ne correspondent pas.');
    elResetPasswordConfirmation.focus();
    return;
  }
  if (!supabase) {
    afficherMessageReinitialisation('Le service de mise à jour est momentanément indisponible.');
    return;
  }

  elBtnResetPasswordSubmit.disabled = true;
  try {
    const { error } = await supabase.auth.updateUser({ password: nouveau });
    if (error) throw error;

    elResetPasswordNouveau.value = '';
    elResetPasswordConfirmation.value = '';
    window.history.replaceState({}, document.title, window.location.pathname);
    elFormResetPassword.classList.add('cache');
    elBtnResetPasswordSubmit.classList.add('cache');
    elBtnResetPasswordContinuer.dataset.action = 'continue';
    elBtnResetPasswordContinuer.textContent = 'Continuer';
    elBtnResetPasswordContinuer.classList.remove('cache');
    afficherMessageReinitialisation('Votre mot de passe a été mis à jour. Vous pouvez continuer.', true);
  } catch (error) {
    console.error('Erreur lors de la mise à jour du mot de passe :', error);
    afficherMessageReinitialisation(error.message || 'Impossible de mettre à jour le mot de passe. Vérifiez le lien et réessayez.');
  } finally {
    elBtnResetPasswordSubmit.disabled = false;
  }
});

elBtnResetPasswordContinuer.addEventListener('click', async () => {
  const action = elBtnResetPasswordContinuer.dataset.action;
  elModalResetPassword.classList.add('cache');
  if (action === 'login') {
    window.history.replaceState({}, document.title, window.location.pathname);
    elModalAuth.classList.remove('cache');
    elAuthEmail.focus();
    return;
  }
  await verifierSessionUtilisateur();
});

if (supabase) {
  supabase.auth.onAuthStateChange((event) => {
    if (event === 'PASSWORD_RECOVERY') {
      retourRecuperationDetecte = true;
      window.setTimeout(() => {
        if (elModalResetPassword.classList.contains('cache')) ouvrirModalReinitialisation(false);
      }, 0);
    }
  });
}

// Déconnexion
elBtnDeconnexion.addEventListener('click', async () => {
  if (confirm("Voulez-vous vous déconnecter ?")) {
    await supabase.auth.signOut();
    utilisateurActuel = null;
    utilisateurEstAdmin = false;
    elBtnOuvrirAdmin.classList.add('cache');
    elBtnOuvrirConnexion.classList.remove('cache');
    elMenuActions.classList.add('cache');
    elBtnDeconnexion.classList.add('cache');
    elModalAuth.classList.remove('cache');
  }
});

// ========================================================
// 4. GESTION DES ÉCRANS & QUIZ ENGINE
// ========================================================
function afficherEcran(nomEcran) {
  document.body.dataset.ecran = nomEcran;
  [elDashboard, elQuiz, elBilan, elAdmin].forEach(e => {
    if (e) {
      e.classList.remove('actif');
      e.classList.remove('cache');
    }
  });

  if (nomEcran === 'dashboard') {
    elDashboard.classList.add('actif');
    mettreAJourDashboard();
  } else if (nomEcran === 'quiz') {
    elQuiz.classList.add('actif');
  } else if (nomEcran === 'bilan') {
    elBilan.classList.add('actif');
  } else if (nomEcran === 'admin') {
    // L'espace d'administration n'est accessible qu'après vérification du rôle Supabase.
    if (!utilisateurEstAdmin) {
      console.error("Accès administrateur refusé.");
      afficherEcran('dashboard');
      return;
    }
    elAdmin.classList.add('actif');
    // Utiliser la nouvelle fonction du dashboard admin si disponible
    if (typeof window.initialiserDashboardAdmin === 'function') {
      window.initialiserDashboardAdmin();
    } else {
      chargerEspaceAdmin();
    }
  }
  window.scrollTo(0, 0);
  if (nomEcran === 'dashboard') actualiserNavigationDashboard('#top');
}

// Repli visible et chargement à la demande si le script admin principal n'a pas démarré.
function afficherErreurChargementDashboardAdmin(message) {
  const badgeComptes = document.getElementById('admin-badge-moderation');
  const badgeSignalements = document.getElementById('admin-signalements-badge');
  if (badgeComptes) badgeComptes.textContent = 'Administration indisponible';
  if (badgeSignalements) badgeSignalements.textContent = 'Administration indisponible';

  [['admin-moderation-table', 5], ['admin-signalements-table', 4]].forEach(([id, colspan]) => {
    const tbody = document.getElementById(id);
    if (!tbody) return;
    tbody.replaceChildren();
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = colspan;
    cell.className = 'table-empty';
    cell.textContent = message;
    row.appendChild(cell);
    tbody.appendChild(row);
  });

  const feedback = document.getElementById('admin-feedback');
  if (feedback) {
    feedback.textContent = message;
    feedback.classList.remove('cache');
    feedback.classList.add('error');
  }
  console.error('Échec de démarrage du tableau admin :', message);
}

function chargerEspaceAdmin() {
  if (typeof window.initialiserDashboardAdmin === 'function') {
    window.initialiserDashboardAdmin();
    return Promise.resolve();
  }
  if (promesseChargementDashboardAdmin) return promesseChargementDashboardAdmin;

  const messageChargement = 'Chargement du module d’administration…';
  [['admin-moderation-table', 5], ['admin-signalements-table', 4]].forEach(([id, colspan]) => {
    const tbody = document.getElementById(id);
    if (!tbody) return;
    tbody.replaceChildren();
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = colspan;
    cell.className = 'table-empty';
    cell.textContent = messageChargement;
    row.appendChild(cell);
    tbody.appendChild(row);
  });

  promesseChargementDashboardAdmin = new Promise(resolve => {
    const script = document.createElement('script');
    script.src = `adminDashboard.js?v=29&retry=${Date.now()}`;
    script.async = true;
    script.onload = () => {
      promesseChargementDashboardAdmin = null;
      if (typeof window.initialiserDashboardAdmin === 'function') {
        window.initialiserDashboardAdmin();
      } else {
        afficherErreurChargementDashboardAdmin('Le script admin a répondu sans démarrer. Rechargez la page ou vérifiez la console du navigateur.');
      }
      resolve();
    };
    script.onerror = () => {
      promesseChargementDashboardAdmin = null;
      afficherErreurChargementDashboardAdmin('Le navigateur ne parvient pas à charger le script admin. Vérifiez la connexion puis réessayez.');
      resolve();
    };
    document.head.appendChild(script);
  });

  return promesseChargementDashboardAdmin;
}

function actualiserNavigationDashboard(hash = window.location.hash || '#top') {
  const liens = document.querySelectorAll('.dashboard-rail-link');
  const lienActif = [...liens].find(lien => lien.hash === hash) || [...liens].find(lien => lien.hash === '#top');
  liens.forEach(lien => {
    const actif = lien === lienActif;
    lien.classList.toggle('is-active', actif);
    if (actif) lien.setAttribute('aria-current', 'location');
    else lien.removeAttribute('aria-current');
  });
}

function initialiserNavigationDashboard() {
  const date = document.getElementById('dashboard-date');
  if (date) {
    const maintenant = new Date();
    date.dateTime = maintenant.toISOString().slice(0, 10);
    date.textContent = maintenant.toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  }

  const liens = [...document.querySelectorAll('.dashboard-rail-link')];
  liens.forEach(lien => lien.addEventListener('click', () => actualiserNavigationDashboard(lien.hash)));
  window.addEventListener('hashchange', () => actualiserNavigationDashboard());

  if ('IntersectionObserver' in window) {
    const cibles = liens.map(lien => lien.hash === '#top'
      ? document.getElementById('titre-accueil')
      : document.getElementById(lien.hash.slice(1))
    ).filter(Boolean);
    const observateur = new IntersectionObserver(entrees => {
      const visible = entrees
        .filter(entree => entree.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) {
        const hash = visible.target.id === 'titre-accueil' ? '#top' : `#${visible.target.id}`;
        actualiserNavigationDashboard(hash);
      }
    }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });
    cibles.forEach(cible => observateur.observe(cible));
  }

  actualiserNavigationDashboard();
}

window.mettreAJourDashboard = mettreAJourDashboard;
async function mettreAJourDashboard() {
  try {
    const [sessions, questionsToutes, statistiques, quizEnCours] = await Promise.all([
      db.exam_sessions.toArray(),
      db.questions.toArray(),
      db.stats_par_question.toArray(),
      db.quiz_en_cours.get('session_active')
    ]);

    const nbSessions = sessions.length;
    const elNbSessions = document.getElementById('stat-quiz-termines');
    const elTauxReussite = document.getElementById('stat-taux-reussite');
    if (elNbSessions) elNbSessions.textContent = nbSessions.toLocaleString('fr-FR');

    if (elTauxReussite) {
      if (nbSessions > 0) {
        const moyenne = sessions.reduce((acc, session) => {
          const total = Number(session.total_questions) || 0;
          return acc + (total > 0 ? (Number(session.score_total) || 0) / total : 0);
        }, 0) / nbSessions;
        elTauxReussite.textContent = `${Math.round(moyenne * 100)} %`;
      } else {
        elTauxReussite.textContent = '—';
      }
    }

    if (elAlerteReprise) elAlerteReprise.classList.toggle('cache', !quizEnCours);

    const idsEtudies = new Set(statistiques.filter(stat => Number(stat.vues) > 0).map(stat => stat.id));
    const totalQuestions = questionsToutes.length;
    const nbEtudiees = questionsToutes.reduce((count, question) => count + (idsEtudies.has(question.id) ? 1 : 0), 0);
    const couverture = totalQuestions ? Math.round((nbEtudiees / totalQuestions) * 100) : 0;
    const elQuestionsEtudiees = document.getElementById('stat-questions-etudiees');
    const elSerie = document.getElementById('stat-serie-active');
    const elPourcentage = document.getElementById('progression-pourcentage');
    const elQuestionsVues = document.getElementById('progression-questions-vues');
    const elTotalQuestions = document.getElementById('progression-total');
    const elBarreCatalogue = document.getElementById('progression-barre-catalogue');
    const elHeroQuestions = document.getElementById('hero-question-count');
    const elHeroTotal = document.getElementById('hero-question-total');

    if (elQuestionsEtudiees) elQuestionsEtudiees.textContent = nbEtudiees.toLocaleString('fr-FR');
    if (elSerie) elSerie.textContent = `${calculerSerieActive(sessions)} j`;
    if (elPourcentage) elPourcentage.textContent = `${couverture} %`;
    if (elQuestionsVues) elQuestionsVues.textContent = nbEtudiees.toLocaleString('fr-FR');
    if (elTotalQuestions) elTotalQuestions.textContent = totalQuestions.toLocaleString('fr-FR');
    if (elBarreCatalogue) {
      elBarreCatalogue.style.width = `${couverture}%`;
      elBarreCatalogue.parentElement?.setAttribute('aria-valuenow', String(couverture));
    }
    if (elHeroQuestions) elHeroQuestions.textContent = nbEtudiees.toLocaleString('fr-FR');
    if (elHeroTotal) elHeroTotal.textContent = totalQuestions.toLocaleString('fr-FR');

    // Mise à jour de la recommandation de l'action principale "Que faire maintenant ?"
    const elBtnHeroAction = document.getElementById('btn-hero-action-principale');
    const elTexteHeroAction = document.getElementById('texte-hero-action-principale');
    const elHeroSousTitre = document.getElementById('hero-sous-titre');
    if (elBtnHeroAction && elTexteHeroAction) {
      if (nbSessions === 0) {
        elTexteHeroAction.textContent = 'Faire mon premier concours blanc (60 min)';
        if (elHeroSousTitre) elHeroSousTitre.textContent = 'Commencez par situer votre niveau initial grâce à une simulation complète.';
        elBtnHeroAction.onclick = () => demarrerConcoursBlanc();
      } else {
        // Déterminer la matière avec le score le plus faible
        const matieresScore = new Map();
        sessions.filter(s => s.matiere && s.matiere !== 'toutes' && s.total_questions > 0).forEach(s => {
          const stats = matieresScore.get(s.matiere) || { total: 0, score: 0 };
          stats.total += Number(s.total_questions) || 0;
          stats.score += Number(s.score_total) || 0;
          matieresScore.set(s.matiere, stats);
        });
        const plusFaible = [...matieresScore.entries()]
          .map(([m, st]) => ({ matiere: m, pct: st.total ? st.score / st.total : 0 }))
          .sort((a, b) => a.pct - b.pct)[0];

        if (plusFaible && plusFaible.pct < 0.7) {
          const nomMatiere = typeof window.formaterMatiere === 'function' ? window.formaterMatiere(plusFaible.matiere) : plusFaible.matiere;
          elTexteHeroAction.textContent = `Continuer : réviser ${nomMatiere}`;
          if (elHeroSousTitre) elHeroSousTitre.textContent = `Votre priorité actuelle : renforcer vos résultats en ${nomMatiere}.`;
          elBtnHeroAction.onclick = () => {
            const selectUni = document.getElementById('select-matiere-unidisciplinaire');
            if (selectUni) {
              selectUni.value = plusFaible.matiere;
              demarrerEpreuveCiblee();
            }
          };
        } else {
          elTexteHeroAction.textContent = 'Lancer un nouveau concours blanc';
          if (elHeroSousTitre) elHeroSousTitre.textContent = 'Mesurez vos progrès récents avec une nouvelle simulation chronométrée.';
          elBtnHeroAction.onclick = () => demarrerConcoursBlanc();
        }
      }
    }

    const listeMatieres = [...new Set(questionsToutes.map(question => question.matiere).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'fr'));
    const specialites = window.DUC_CONSTANTS?.SPECIALITES_CONCOURS || {};
    remplirSelectMatiere(document.getElementById('select-matiere-libre'), listeMatieres, 'toutes', 'Toutes les matières', specialites);
    remplirSelectMatiere(document.getElementById('select-matiere-unidisciplinaire'), listeMatieres, '', 'Choisir une matière…', specialites);
    afficherProgressionMatieres(questionsToutes, statistiques);
    afficherHistoriqueSessions(sessions);
    afficherEvolutionEtConseils(sessions, questionsToutes, statistiques);
  } catch (e) {
    console.error("Erreur du tableau de bord :", e);
  }
}

async function afficherDomainesSpecialite() {
  const liste = document.getElementById('liste-domaines-energie');
  const specialite = window.DUC_CONSTANTS?.SPECIALITES_CONCOURS?.ingenieur_application_energie;
  if (!liste || !specialite) return;

  let catalogue = [];
  try {
    catalogue = await db.questions.toArray();
  } catch (e) {
    console.warn('Catalogue indisponible pour le parcours de spécialité :', e);
  }

  const compteParMatiere = new Map();
  catalogue.forEach(q => {
    if (!q || !q.matiere) return;
    compteParMatiere.set(q.matiere, (compteParMatiere.get(q.matiere) || 0) + 1);
  });

  liste.replaceChildren();
  specialite.domaines.forEach(cle => {
    const element = document.createElement('li');
    const nombre = compteParMatiere.get(cle) || 0;
    element.className = 'specialite-domaine' + (nombre > 0 ? ' specialite-domaine-actif' : '');
    element.textContent = `${window.formaterMatiere?.(cle) || cle} · ${nombre} question${nombre > 1 ? 's' : ''}`;
    liste.appendChild(element);
  });

  majerEtatConcoursSpecialite(catalogue);
}

/**
 * Active ou désactive le bouton de concours blanc de la spécialité selon les
 * banques de questions disponibles, et explique la raison du blocage.
 */
function majerEtatConcoursSpecialite(questions) {
  const bouton = document.getElementById('btn-concours-specialite-energie');
  const etatTexte = document.getElementById('etat-concours-specialite-energie');
  const badge = document.getElementById('specialite-etat');
  if (!bouton || !etatTexte) return;

  const evaluation = evaluerConcoursSpecialite(questions, 'ingenieur_application_energie');
  const plan = window.DUC_CONSTANTS?.CONCOURS_SPECIALITES?.ingenieur_application_energie;

  if (evaluation.pret) {
    bouton.disabled = false;
    bouton.textContent = `Lancer le concours blanc (${plan.totalQuestions} questions · ${plan.dureeMinutes} min)`;
    etatTexte.textContent = `Concours blanc de spécialité prêt : ${evaluation.totalTechnique} questions techniques et ${plan.quotas.cultureGenerale} de culture générale (AES et psychotechnique en priorité).`;
    etatTexte.className = 'specialite-parcours-note specialite-note-ok';
    if (badge) {
      badge.textContent = 'Concours blanc disponible';
      badge.classList.add('specialite-etat-pret');
    }
  } else {
    bouton.disabled = true;
    bouton.textContent = 'Concours blanc indisponible';
    etatTexte.textContent = `Concours blanc de spécialité en préparation : ${evaluation.raison}`;
    etatTexte.className = 'specialite-parcours-note';
    if (badge) {
      badge.textContent = 'Matières en préparation';
      badge.classList.remove('specialite-etat-pret');
    }
  }
}

function remplirSelectMatiere(select, matieres, valeurInitiale, texteInitial, specialites = {}) {
  if (!select) return;
  const valeurPrecedente = select.value;
  const matieresDisponibles = new Set(matieres);
  select.replaceChildren();
  const optionInitiale = document.createElement('option');
  optionInitiale.value = valeurInitiale;
  optionInitiale.textContent = texteInitial;
  select.appendChild(optionInitiale);

  matieres.forEach(matiere => {
    const option = document.createElement('option');
    option.value = matiere;
    option.textContent = typeof window.formaterMatiere === 'function' ? window.formaterMatiere(matiere) : (matiere.charAt(0).toLocaleUpperCase('fr-FR') + matiere.slice(1));
    select.appendChild(option);
  });

  Object.values(specialites).forEach(specialite => {
    const domainesEnPreparation = (specialite.domaines || []).filter(matiere => !matieresDisponibles.has(matiere));
    if (domainesEnPreparation.length === 0) return;

    const groupe = document.createElement('optgroup');
    groupe.label = `${specialite.nom} — en préparation`;
    domainesEnPreparation.forEach(matiere => {
      const option = document.createElement('option');
      option.value = matiere;
      option.disabled = true;
      option.textContent = `${window.formaterMatiere?.(matiere) || matiere} — questions à venir`;
      groupe.appendChild(option);
    });
    select.appendChild(groupe);
  });

  if ([...select.options].some(option => option.value === valeurPrecedente && !option.disabled)) select.value = valeurPrecedente;
}

function calculerSerieActive(sessions) {
  const joursActifs = new Set(sessions
    .map(session => session.date_passage ? new Date(session.date_passage) : null)
    .filter(date => date && !Number.isNaN(date.getTime()))
    .map(date => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`));
  if (joursActifs.size === 0) return 0;

  const cleJour = date => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  const jour = new Date();
  jour.setHours(0, 0, 0, 0);
  if (!joursActifs.has(cleJour(jour))) jour.setDate(jour.getDate() - 1);

  let serie = 0;
  while (joursActifs.has(cleJour(jour))) {
    serie++;
    jour.setDate(jour.getDate() - 1);
  }
  return serie;
}

function afficherProgressionMatieres(questions, statistiques) {
  const conteneur = document.getElementById('progression-matieres');
  if (!conteneur) return;
  conteneur.replaceChildren();
  if (questions.length === 0) {
    const vide = document.createElement('p');
    vide.className = 'empty-state';
    vide.textContent = 'Le catalogue de questions n’est pas encore disponible.';
    conteneur.appendChild(vide);
    return;
  }

  const statsParId = new Map(statistiques.map(stat => [stat.id, stat]));
  const groupes = new Map();
  questions.forEach(question => {
    const matiere = question.matiere || 'Autre';
    if (!groupes.has(matiere)) groupes.set(matiere, { total: 0, etudiees: 0 });
    const groupe = groupes.get(matiere);
    groupe.total++;
    if ((Number(statsParId.get(question.id)?.vues) || 0) > 0) groupe.etudiees++;
  });

  [...groupes.entries()]
    .map(([matiere, data]) => ({ matiere, ...data, ratio: data.total ? data.etudiees / data.total : 0 }))
    .sort((a, b) => a.ratio - b.ratio || a.matiere.localeCompare(b.matiere, 'fr'))
    .slice(0, 7)
    .forEach(groupe => {
      const ligne = document.createElement('div');
      ligne.className = 'subject-progress-row';
      const nom = document.createElement('span');
      nom.className = 'subject-progress-name';
      nom.textContent = typeof window.formaterMatiere === 'function' ? window.formaterMatiere(groupe.matiere) : (groupe.matiere.charAt(0).toLocaleUpperCase('fr-FR') + groupe.matiere.slice(1));
      nom.title = nom.textContent;
      const piste = document.createElement('span');
      piste.className = 'subject-progress-track';
      piste.setAttribute('role', 'progressbar');
      piste.setAttribute('aria-valuemin', '0');
      piste.setAttribute('aria-valuemax', String(groupe.total));
      piste.setAttribute('aria-valuenow', String(groupe.etudiees));
      piste.setAttribute('aria-label', `Questions étudiées en ${groupe.matiere}`);
      const remplissage = document.createElement('span');
      remplissage.className = 'subject-progress-fill';
      remplissage.style.width = `${Math.round(groupe.ratio * 100)}%`;
      piste.appendChild(remplissage);
      const valeur = document.createElement('span');
      valeur.className = 'subject-progress-value';
      valeur.textContent = `${groupe.etudiees}/${groupe.total}`;
      ligne.append(nom, piste, valeur);
      conteneur.appendChild(ligne);
    });
}

function afficherHistoriqueSessions(sessions) {
  const conteneur = document.getElementById('historique-sessions');
  if (!conteneur) return;
  conteneur.replaceChildren();
  const recentes = [...sessions]
    .filter(session => session.date_passage && !Number.isNaN(new Date(session.date_passage).getTime()))
    .sort((a, b) => new Date(b.date_passage) - new Date(a.date_passage))
    .slice(0, 4);

  if (recentes.length === 0) {
    const vide = document.createElement('p');
    vide.className = 'empty-state';
    vide.textContent = 'Vos séances terminées apparaîtront ici.';
    conteneur.appendChild(vide);
    return;
  }

  recentes.forEach(session => {
    const ligne = document.createElement('div');
    ligne.className = 'history-row';
    const marque = document.createElement('span');
    marque.className = 'history-row-mark';
    marque.setAttribute('aria-hidden', 'true');
    marque.textContent = session.mode === 'standard' ? 'B' : session.mode === 'unidisciplinaire' ? 'M' : 'R';

    const details = document.createElement('div');
    const titre = document.createElement('div');
    titre.className = 'history-row-title';
    titre.textContent = session.mode === 'standard'
      ? 'Concours blanc'
      : session.mode === 'unidisciplinaire'
        ? `Entraînement · ${typeof window.formaterMatiere === 'function' ? window.formaterMatiere(session.matiere) : (session.matiere || 'Matière')}`
        : `Révision libre${session.matiere && session.matiere !== 'toutes' ? ` · ${typeof window.formaterMatiere === 'function' ? window.formaterMatiere(session.matiere) : session.matiere}` : ''}`;
    const date = new Date(session.date_passage);
    const meta = document.createElement('div');
    meta.className = 'history-row-meta';
    meta.textContent = date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    details.append(titre, meta);

    const score = document.createElement('strong');
    score.className = 'history-row-score';
    score.textContent = `${Number(session.score_total) || 0}/${Number(session.total_questions) || 0}`;
    ligne.append(marque, details, score);
    conteneur.appendChild(ligne);
  });
}

function titreMatiere(matiere) {
  if (typeof window.formaterMatiere === 'function') {
    return window.formaterMatiere(matiere);
  }
  const nom = String(matiere || 'Autre');
  return nom.charAt(0).toLocaleUpperCase('fr-FR') + nom.slice(1);
}

function afficherEvolutionEtConseils(sessions, questions, statistiques) {
  const conteneurEvolution = document.getElementById('progression-evolution');
  const conteneurConseils = document.getElementById('progression-conseils');
  if (!conteneurEvolution || !conteneurConseils) return;

  // --- Évolution des scores par matière (épreuves ciblées uniquement) ---
  const sessionsValides = [...sessions]
    .filter(session =>
      session.matiere &&
      session.matiere !== 'toutes' &&
      Number(session.total_questions) > 0 &&
      session.date_passage &&
      !Number.isNaN(new Date(session.date_passage).getTime()))
    .sort((a, b) => new Date(a.date_passage) - new Date(b.date_passage));

  const tauxParMatiere = new Map();
  sessionsValides.forEach(session => {
    const taux = Math.min(1, (Number(session.score_total) || 0) / Number(session.total_questions));
    if (!tauxParMatiere.has(session.matiere)) tauxParMatiere.set(session.matiere, []);
    tauxParMatiere.get(session.matiere).push(taux);
  });

  const lignesEvolution = [...tauxParMatiere.entries()]
    .map(([matiere, taux]) => {
      const moyenne = liste => liste.reduce((total, valeur) => total + valeur, 0) / liste.length;
      const recents = taux.slice(-3);
      const precedents = taux.slice(0, -3);
      const moyenneRecente = moyenne(recents);
      let tendance = 'stable';
      if (precedents.length > 0) {
        const delta = moyenneRecente - moyenne(precedents);
        if (delta >= 0.05) tendance = 'hausse';
        else if (delta <= -0.05) tendance = 'baisse';
      }
      return { matiere, moyenne: moyenneRecente, tendance, nb: taux.length };
    })
    .sort((a, b) => a.moyenne - b.moyenne);

  conteneurEvolution.replaceChildren();
  if (lignesEvolution.length === 0) {
    const vide = document.createElement('p');
    vide.className = 'empty-state';
    vide.textContent = 'Terminez quelques épreuves ciblées pour voir l’évolution de vos scores par matière.';
    conteneurEvolution.appendChild(vide);
  } else {
    const fleches = { hausse: '↗', baisse: '↘', stable: '→' };
    const libellesTendance = { hausse: 'En hausse', baisse: 'En baisse', stable: 'Stable' };
    lignesEvolution.forEach(ligne => {
      const pourcent = Math.round(ligne.moyenne * 100);
      const rang = document.createElement('div');
      rang.className = 'evolution-row';
      const nom = document.createElement('span');
      nom.className = 'evolution-name';
      nom.textContent = titreMatiere(ligne.matiere);
      nom.title = nom.textContent;
      const piste = document.createElement('span');
      piste.className = 'evolution-track';
      piste.setAttribute('role', 'progressbar');
      piste.setAttribute('aria-valuemin', '0');
      piste.setAttribute('aria-valuemax', '100');
      piste.setAttribute('aria-valuenow', String(pourcent));
      piste.setAttribute('aria-label', `Score moyen récent en ${ligne.matiere}`);
      const remplissage = document.createElement('span');
      remplissage.className = 'evolution-fill';
      remplissage.style.width = `${pourcent}%`;
      piste.appendChild(remplissage);
      const valeur = document.createElement('span');
      valeur.className = 'evolution-value';
      const fleche = document.createElement('span');
      fleche.className = `evolution-trend evolution-${ligne.tendance}`;
      fleche.textContent = fleches[ligne.tendance];
      const chiffre = document.createElement('span');
      chiffre.textContent = `${pourcent} %`;
      valeur.append(fleche, chiffre);
      valeur.title = `${libellesTendance[ligne.tendance]} · ${ligne.nb} séance${ligne.nb === 1 ? '' : 's'} avec matière`;
      rang.append(nom, piste, valeur);
      conteneurEvolution.appendChild(rang);
    });
  }

  // --- Recommandations de révision ---
  const conseils = [];
  const matieresDejaConseillees = new Set();

  const prioritaireScore = lignesEvolution.find(ligne => ligne.moyenne < 0.6);
  if (prioritaireScore) {
    matieresDejaConseillees.add(prioritaireScore.matiere);
    conseils.push(`Revoyez <strong>${titreMatiere(prioritaireScore.matiere)}</strong> en priorité : ${Math.round(prioritaireScore.moyenne * 100)} % de réussite sur vos ${prioritaireScore.nb} dernière${prioritaireScore.nb === 1 ? '' : 's'} épreuve(s) ciblée(s).`);
  }

  const statsParId = new Map(statistiques.map(stat => [stat.id, stat]));
  const erreursParMatiere = new Map();
  questions.forEach(question => {
    const stat = statsParId.get(question.id);
    const vues = Number(stat?.vues) || 0;
    if (vues === 0) return;
    const matiere = question.matiere || 'Autre';
    const cumul = erreursParMatiere.get(matiere) || { vues: 0, echecs: 0 };
    cumul.vues += vues;
    cumul.echecs += Number(stat?.echecs) || 0;
    erreursParMatiere.set(matiere, cumul);
  });
  const matiereErreur = [...erreursParMatiere.entries()]
    .filter(([matiere, cumul]) => !matieresDejaConseillees.has(matiere) && cumul.vues >= 5 && cumul.echecs / cumul.vues >= 0.35)
    .map(([matiere, cumul]) => ({ matiere, ...cumul, taux: cumul.echecs / cumul.vues }))
    .sort((a, b) => b.taux - a.taux)[0];
  if (matiereErreur) {
    conseils.push(`Concentrez vos révisions sur <strong>${titreMatiere(matiereErreur.matiere)}</strong> : ${matiereErreur.echecs} réponse(s) manquée(s) sur ${matiereErreur.vues} question(s) déjà étudiée(s).`);
  }

  if (conseils.length === 0) {
    conseils.push(sessions.length === 0
      ? 'Commencez par un <strong>concours blanc</strong> pour situer votre niveau de départ.'
      : 'Votre niveau est plutôt homogène : enchaînez avec un <strong>concours blanc</strong> pour mesurer vos progrès.');
  }

  conteneurConseils.replaceChildren();
  conseils.slice(0, 3).forEach((conseil, index) => {
    const item = document.createElement('div');
    item.className = 'conseil-item';
    const rang = document.createElement('span');
    rang.className = 'conseil-index';
    rang.setAttribute('aria-hidden', 'true');
    rang.textContent = String(index + 1).padStart(2, '0');
    const texte = document.createElement('p');
    texte.innerHTML = conseil;
    item.append(rang, texte);
    conteneurConseils.appendChild(item);
  });
}

async function selectionnerQuestions({ matiere, quantite, utiliserLeitner }) {
  let catalogue = await db.questions.toArray();

  if (matiere && matiere !== 'toutes') {
    catalogue = catalogue.filter(q => q.matiere.toLowerCase() === matiere.toLowerCase());
  }

  if (utiliserLeitner) {
    const stats = await db.stats_par_question.toArray();
    const statsMap = new Map(stats.map(s => [s.id, s]));

    catalogue.sort((a, b) => {
      const statA = statsMap.get(a.id) || { vues: 0, echecs: 0 };
      const statB = statsMap.get(b.id) || { vues: 0, echecs: 0 };
      if (statA.vues === 0 && statB.vues > 0) return -1;
      if (statB.vues === 0 && statA.vues > 0) return 1;
      const ratioA = statA.vues > 0 ? statA.echecs / statA.vues : 0;
      const ratioB = statB.vues > 0 ? statB.echecs / statB.vues : 0;
      return ratioB - ratioA;
    });
  } else {
    for (let i = catalogue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [catalogue[i], catalogue[j]] = [catalogue[j], catalogue[i]];
    }
  }

  let questionsChoisies;
  if (quantite === 'all' || quantite >= catalogue.length) {
    questionsChoisies = catalogue;
  } else {
    questionsChoisies = catalogue.slice(0, quantite);
  }
  return questionsChoisies.map(q => melangerOptionsQuestion(q));
}

function encoderBase64Reponses(tab) {
  try {
    return btoa(JSON.stringify(tab));
  } catch (e) {
    return tab;
  }
}

function melangerOptionsQuestion(questionOriginale) {
  if (!questionOriginale || !Array.isArray(questionOriginale.options) || questionOriginale.options.length <= 1) {
    return questionOriginale;
  }
  const q = { ...questionOriginale };
  const bonnesReponses = decoderBase64Reponses(q.reponses_correctes);
  const optionsAvecStatut = q.options.map((opt, idx) => ({
    texte: opt,
    estCorrecte: bonnesReponses.includes(idx)
  }));

  for (let i = optionsAvecStatut.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [optionsAvecStatut[i], optionsAvecStatut[j]] = [optionsAvecStatut[j], optionsAvecStatut[i]];
  }

  q.options = optionsAvecStatut.map(o => o.texte);
  const nouvellesBonnes = [];
  optionsAvecStatut.forEach((o, idx) => {
    if (o.estCorrecte) nouvellesBonnes.push(idx);
  });
  q.reponses_correctes = encoderBase64Reponses(nouvellesBonnes);
  return q;
}

function melangerQuestions(questions) {
  const resultat = questions.map(q => melangerOptionsQuestion(q));
  for (let i = resultat.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [resultat[i], resultat[j]] = [resultat[j], resultat[i]];
  }
  return resultat;
}

async function selectionnerQuestionsStandard() {
  const catalogue = await db.questions.toArray();
  const specialite = melangerQuestions(catalogue.filter(q => q.categorie === 'specialite'));
  const cultureGenerale = melangerQuestions(catalogue.filter(q => q.categorie === 'culture_generale'));

  if (specialite.length < 40 || cultureGenerale.length < 20) {
    throw new Error(`Catalogue insuffisant : ${specialite.length} question(s) de spécialité et ${cultureGenerale.length} de culture générale disponibles.`);
  }
  return [...specialite.slice(0, 40), ...cultureGenerale.slice(0, 20)];
}

/**
 * Évalue la disponibilité du concours blanc d'une spécialité.
 * Renvoie, pour chaque domaine, le nombre de questions disponibles et la
 * raison pour laquelle le concours ne peut pas encore être proposé.
 */
function evaluerConcoursSpecialite(questions, specialiteId) {
  const plan = window.DUC_CONSTANTS?.CONCOURS_SPECIALITES?.[specialiteId];
  const specialite = window.DUC_CONSTANTS?.SPECIALITES_CONCOURS?.[specialiteId];
  if (!plan || !specialite) return { pret: false, raison: 'Plan de concours inconnu.', domaines: [] };

  const domaines = (specialite.domaines || []).map(cle => {
    const disponibles = questions.filter(q => q.matiere === cle).length;
    return {
      cle,
      libelle: window.formaterMatiere?.(cle) || cle,
      disponibles,
      seuil: plan.seuilParDomaine
    };
  });

  const domainesManquants = domaines.filter(d => d.disponibles < d.seuil);
  const totalTechnique = domaines.reduce((somme, d) => somme + d.disponibles, 0);

  if (domainesManquants.length > 0) {
    return {
      pret: false,
      raison: `${domainesManquants.length} domaine(s) encore en préparation : ${domainesManquants.map(d => d.libelle).join(', ')}.`,
      domaines,
      totalTechnique
    };
  }
  if (totalTechnique < plan.quotas.specialite) {
    return {
      pret: false,
      raison: `Only ${totalTechnique} question(s) technique(s) disponibles sur ${plan.quotas.specialite} attendues.`,
      domaines,
      totalTechnique
    };
  }
  return { pret: true, raison: '', domaines, totalTechnique };
}

/**
 * Compose le concours blanc d'une spécialité : questions techniques réparties
 * sur les domaines du parcours, complétées par la culture générale (AES et
 * psychotechnique en priorité).
 */
async function selectionnerQuestionsConcoursSpecialite(specialiteId) {
  const plan = window.DUC_CONSTANTS?.CONCOURS_SPECIALITES?.[specialiteId];
  const specialite = window.DUC_CONSTANTS?.SPECIALITES_CONCOURS?.[specialiteId];
  if (!plan || !specialite) {
    throw new Error('Concours blanc de spécialité indisponible.');
  }

  const catalogue = await db.questions.toArray();
  const etat = evaluerConcoursSpecialite(catalogue, specialiteId);
  if (!etat.pret) {
    throw new Error(`Le concours blanc de cette spécialité n'est pas encore disponible : ${etat.raison}`);
  }

  // 1. Questions techniques : répartition proportionnelle entre les domaines
  const quotaTechnique = plan.quotas.specialite;
  const domainesActifs = etat.domaines.filter(d => d.disponibles > 0);
  const totalDisponible = domainesActifs.reduce((somme, d) => somme + d.disponibles, 0);

  const quotasParDomaine = domainesActifs.map(d => ({
    ...d,
    quota: Math.max(1, Math.min(d.disponibles, Math.round(quotaTechnique * d.disponibles / totalDisponible)))
  }));

  // Ajuste les quotas pour atteindre exactement le quota technique visé.
  let ecart = quotaTechnique - quotasParDomaine.reduce((somme, d) => somme + d.quota, 0);
  while (ecart !== 0) {
    const ordre = ecart > 0
      ? quotasParDomaine.filter(d => d.quota < d.disponibles)
      : quotasParDomaine.filter(d => d.quota > 1);
    if (ordre.length === 0) break;
    const cible = ecart > 0
      ? ordre.sort((a, b) => (b.disponibles - b.quota) - (a.disponibles - a.quota))[0]
      : ordre.sort((a, b) => b.quota - a.quota)[0];
    cible.quota += ecart > 0 ? 1 : -1;
    ecart += ecart > 0 ? -1 : 1;
  }

  const questionsTechnique = [];
  quotasParDomaine.forEach(d => {
    const lot = melangerQuestions(catalogue.filter(q => q.matiere === d.cle)).slice(0, d.quota);
    questionsTechnique.push(...lot);
  });

  // 2. Culture générale : tirage réparti entre les sources prévues par le plan
  //    (AES, psychotechnique, actualité), afin qu'aucune source ne monopolise
  //    le quota. La catégorie « culture_generale » complète si nécessaire.
  const quotaCulture = plan.quotas.cultureGenerale;
  const sources = (plan.sourcesCultureGenerale || []).slice();
  const reservoirs = new Map();
  sources.forEach(categorie => {
    reservoirs.set(categorie, melangerQuestions(catalogue.filter(q => q.categorie === categorie)));
  });

  const questionsCulture = [];
  let tour = 0;
  while (questionsCulture.length < quotaCulture && tour < 1000) {
    let pioche = false;
    for (const categorie of sources) {
      if (questionsCulture.length >= quotaCulture) break;
      const reservoir = reservoirs.get(categorie);
      if (reservoir && reservoir.length > tour) {
        questionsCulture.push(reservoir[tour]);
        pioche = true;
      }
    }
    if (!pioche) break;
    tour++;
  }

  if (questionsCulture.length < quotaCulture) {
    const complement = melangerQuestions(catalogue.filter(q => q.categorie === 'culture_generale'));
    questionsCulture.push(...complement);
  }
  if (questionsCulture.length < quotaCulture) {
    throw new Error(`Culture générale insuffisante : ${questionsCulture.length} question(s) pour ${quotaCulture} attendues.`);
  }

  return [...melangerQuestions(questionsTechnique), ...melangerQuestions(questionsCulture.slice(0, quotaCulture))];
}

async function demarrerQuiz(configuration) {
  const { mode, matiere, quantite, dureeMinutes, estEntrainement, utiliserLeitner, specialiteId } = configuration;

  let questionsSelectionnees;
  try {
    if (mode === 'standard') {
      questionsSelectionnees = await selectionnerQuestionsStandard();
    } else if (mode === 'specialite') {
      questionsSelectionnees = await selectionnerQuestionsConcoursSpecialite(specialiteId);
    } else {
      questionsSelectionnees = await selectionnerQuestions({ matiere, quantite, utiliserLeitner });
    }
  } catch (err) {
    console.error("Erreur de sélection du quiz :", err);
    alert(err.message || "Impossible de préparer ce quiz.");
    return;
  }
  if (questionsSelectionnees.length === 0) {
    alert("Aucune question disponible.");
    return;
  }

  sessionActuelle = {
    mode,
    matiere: matiere || (mode === 'specialite'
      ? (window.DUC_CONSTANTS?.CONCOURS_SPECIALITES?.[specialiteId]?.nom || 'Concours de spécialité')
      : 'Mixte'),
    questions: questionsSelectionnees,
    indexActuel: 0,
    reponsesUtilisateur: {},
    score: 0,
    tempsRestant: dureeMinutes ? dureeMinutes * 60 : null,
    timerInterval: null,
    estEntrainement
  };

  if (sessionActuelle.tempsRestant !== null) {
    elChronoBadge.classList.remove('cache');
    lancerChrono();
  } else {
    elChronoBadge.classList.add('cache');
  }

  afficherEcran('quiz');
  sauvegarderProgressionLocale();
  afficherQuestionCourante();
}

function lancerChrono() {
  clearInterval(sessionActuelle.timerInterval);
  mettreAJourAffichageChrono();

  sessionActuelle.timerInterval = setInterval(() => {
    sessionActuelle.tempsRestant--;
    mettreAJourAffichageChrono();

    if (sessionActuelle.tempsRestant <= 0) {
      clearInterval(sessionActuelle.timerInterval);
      alert("Temps écoulé.");
      terminerSession();
    } else if (sessionActuelle.tempsRestant % 5 === 0) {
      sauvegarderProgressionLocale();
    }
  }, 1000);
}

function mettreAJourAffichageChrono() {
  const m = Math.floor(sessionActuelle.tempsRestant / 60);
  const s = sessionActuelle.tempsRestant % 60;
  elChronoTemps.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

async function sauvegarderProgressionLocale() {
  if (!sessionActuelle.estEntrainement) {
    await db.quiz_en_cours.put({
      id: 'session_active',
      session: {
        mode: sessionActuelle.mode,
        matiere: sessionActuelle.matiere,
        questions: sessionActuelle.questions,
        indexActuel: sessionActuelle.indexActuel,
        reponsesUtilisateur: sessionActuelle.reponsesUtilisateur,
        score: sessionActuelle.score,
        tempsRestant: sessionActuelle.tempsRestant
      }
    });
  }
}

function afficherQuestionCourante() {
  const total = sessionActuelle.questions.length;
  const index = sessionActuelle.indexActuel;
  const q = sessionActuelle.questions[index];

  elCompteur.textContent = `Question ${index + 1} / ${total}`;
  const pct = ((index + 1) / total) * 100;
  elBarreRemplissage.style.width = `${pct}%`;
  elBarreRemplissage.parentElement?.setAttribute('aria-valuenow', String(Math.round(pct)));

  elBadgeMatiere.textContent = (q.matiere || 'Quiz').toUpperCase();
  elTexteQuestion.textContent = q.question;

  elListeOptions.innerHTML = '';
  elBlocExplication.classList.add('cache');
  elBtnSignaler.disabled = false;
  elBtnSignaler.textContent = '🚩 Signaler une erreur';
  elBtnAction.disabled = true;
  elBtnAction.textContent = 'Valider la réponse';

  const choixFaits = sessionActuelle.reponsesUtilisateur[index] || [];

  q.options.forEach((optTexte, idx) => {
    const optDiv = document.createElement('button');
    optDiv.type = 'button';
    optDiv.className = 'option-item';
    optDiv.dataset.index = idx;
    optDiv.setAttribute('aria-pressed', String(choixFaits.includes(idx)));

    const lettre = String.fromCharCode(65 + idx);
    const lettreElement = document.createElement('strong');
    lettreElement.textContent = `${lettre}.`;
    const texteElement = document.createElement('span');
    texteElement.textContent = optTexte;
    optDiv.append(lettreElement, document.createTextNode(' '), texteElement);

    if (choixFaits.includes(idx)) optDiv.classList.add('selectionne');
    optDiv.addEventListener('click', () => gererClicOption(idx, q.type));
    elListeOptions.appendChild(optDiv);
  });

  if (choixFaits.length > 0) {
    elBtnAction.disabled = false;
  }
}

function gererClicOption(indexOption, typeQuestion) {
  if (sessionActuelle.estEntrainement && !elBlocExplication.classList.contains('cache')) return;

  const index = sessionActuelle.indexActuel;
  if (!sessionActuelle.reponsesUtilisateur[index]) sessionActuelle.reponsesUtilisateur[index] = [];

  let choix = sessionActuelle.reponsesUtilisateur[index];

  if (typeQuestion === 'single') {
    choix = [indexOption];
  } else {
    const pos = choix.indexOf(indexOption);
    if (pos > -1) choix.splice(pos, 1);
    else choix.push(indexOption);
  }

  sessionActuelle.reponsesUtilisateur[index] = choix;

  document.querySelectorAll('.option-item').forEach(el => {
    const idx = parseInt(el.dataset.index, 10);
    const selectionne = choix.includes(idx);
    el.classList.toggle('selectionne', selectionne);
    el.setAttribute('aria-pressed', String(selectionne));
  });

  elBtnAction.disabled = choix.length === 0;
}

elBtnAction.addEventListener('click', async () => {
  const index = sessionActuelle.indexActuel;
  const q = sessionActuelle.questions[index];
  const choixUtilisateur = sessionActuelle.reponsesUtilisateur[index] || [];
  const bonnesReponses = decoderBase64Reponses(q.reponses_correctes);

  let estCorrect = false;
  if (q.type === 'single') {
    estCorrect = choixUtilisateur.length === 1 && bonnesReponses.includes(choixUtilisateur[0]);
  } else {
    estCorrect = choixUtilisateur.length === bonnesReponses.length &&
                 choixUtilisateur.every(val => bonnesReponses.includes(val));
  }

  if (sessionActuelle.estEntrainement) {
    if (elBtnAction.textContent === 'Valider la réponse') {
      document.querySelectorAll('.option-item').forEach(el => {
        const idx = parseInt(el.dataset.index);
        if (bonnesReponses.includes(idx)) el.classList.add('correcte');
        else if (choixUtilisateur.includes(idx)) el.classList.add('incorrecte');
      });

      elTexteExplication.textContent = decoderBase64Texte(q.explication);
      elBlocExplication.classList.remove('cache');

      await actualiserStatsQuestion(q.id, estCorrect);
      elBtnAction.textContent = (index + 1 < sessionActuelle.questions.length) ? 'Question suivante' : 'Voir le bilan';
      return;
    }
  }

  if (sessionActuelle.indexActuel + 1 < sessionActuelle.questions.length) {
    sessionActuelle.indexActuel++;
    sauvegarderProgressionLocale();
    afficherQuestionCourante();
  } else {
    terminerSession();
  }
});

elBtnSignaler.addEventListener('click', async () => {
  const q = sessionActuelle.questions[sessionActuelle.indexActuel];
  if (!q) return;

  elSignalementCommentaire.value = '';
  elModalSignalement.classList.remove('cache');
  window.setTimeout(() => elSignalementCommentaire.focus(), 0);
});

function fermerModalSignalement() {
  elModalSignalement.classList.add('cache');
  elFormSignalement.reset();
}

elBtnAnnulerSignalement.addEventListener('click', fermerModalSignalement);
elModalSignalement.addEventListener('click', (event) => {
  if (event.target === elModalSignalement) fermerModalSignalement();
});
elFormSignalement.addEventListener('submit', async (event) => {
  event.preventDefault();
  const q = sessionActuelle.questions[sessionActuelle.indexActuel];
  if (!q) {
    fermerModalSignalement();
    return;
  }

  elBtnEnvoyerSignalement.disabled = true;
  try {
    const dejaSignale = await db.questions_signalees
      .where('question_id')
      .equals(q.id)
      .first();
    if (dejaSignale) {
      elBtnSignaler.disabled = true;
      elBtnSignaler.textContent = "Erreur déjà signalée";
      fermerModalSignalement();
      return;
    }

    await db.questions_signalees.add({
      question_id: q.id,
      commentaire: elSignalementCommentaire.value.trim(),
      date_signalement: new Date().toISOString()
    });
    elBtnSignaler.disabled = true;
    elBtnSignaler.textContent = "Erreur signalée";
    fermerModalSignalement();
    mettreAJourStatutReseau();
    await synchroniserDonnees();
  } catch (error) {
    console.error("Erreur lors de l'enregistrement du signalement :", error);
    elBtnEnvoyerSignalement.disabled = false;
    alert("Impossible d'enregistrer le signalement. Réessayez.");
  }
});

async function actualiserStatsQuestion(questionId, reussite) {
  const stat = await db.stats_par_question.get(questionId) || {
    id: questionId,
    vues: 0,
    echecs: 0,
    succes: 0,
    derniere_reponse: null
  };

  stat.vues++;
  if (reussite) stat.succes++;
  else stat.echecs++;
  stat.derniere_reponse = new Date().toISOString();

  await db.stats_par_question.put(stat);
}

async function terminerSession() {
  clearInterval(sessionActuelle.timerInterval);

  let scoreTotal = 0;
  const totalQuestions = sessionActuelle.questions.length;

  for (let i = 0; i < totalQuestions; i++) {
    const q = sessionActuelle.questions[i];
    const choix = sessionActuelle.reponsesUtilisateur[i] || [];
    const bonnes = decoderBase64Reponses(q.reponses_correctes);

    let gagne = (q.type === 'single')
      ? (choix.length === 1 && bonnes.includes(choix[0]))
      : (choix.length === bonnes.length && choix.every(val => bonnes.includes(val)));

    if (gagne) scoreTotal++;
    if (!sessionActuelle.estEntrainement) await actualiserStatsQuestion(q.id, gagne);
  }

  sessionActuelle.score = scoreTotal;

  const sessionEnregistree = {
    local_session_id: 'sess_' + Date.now(),
    mode: sessionActuelle.mode,
    matiere: sessionActuelle.matiere,
    score_total: scoreTotal,
    total_questions: totalQuestions,
    duree_secondes: sessionActuelle.tempsRestant ? (sessionActuelle.questions.length * 60 - sessionActuelle.tempsRestant) : 0,
    date_passage: new Date().toISOString()
  };
  await db.exam_sessions.add(sessionEnregistree);

  // File d'attente Auto-Sync (Section 3.5)
  await db.sync_queue.add({
    type: 'SESSION',
    donnees: sessionEnregistree,
    timestamp: Date.now()
  });

  await db.quiz_en_cours.delete('session_active');

  document.getElementById('bilan-score-note').textContent = scoreTotal;
  document.getElementById('bilan-score-max').textContent = `/ ${totalQuestions}`;

  const ratio = scoreTotal / totalQuestions;
  const elMention = document.getElementById('bilan-mention');
  if (ratio >= 0.8) {
    elMention.textContent = "🏆 Excellent ! Vous êtes prêt pour le concours !";
    elMention.style.color = "var(--succes)";
  } else if (ratio >= 0.5) {
    elMention.textContent = "👍 Bon travail ! Encore quelques révisions.";
    elMention.style.color = "var(--primaire)";
  } else {
    elMention.textContent = "⚠️ Courage ! Révisez les questions signalées ci-dessous.";
    elMention.style.color = "var(--danger)";
  }

  genererFeuilleCorrection();
  afficherEcran('bilan');

  // Lancement silencieux de l'Auto-Sync en arrière-plan
  synchroniserDonnees();
}

function genererFeuilleCorrection() {
  const conteneur = document.getElementById('liste-accordions-correction');
  conteneur.innerHTML = '';

  sessionActuelle.questions.forEach((q, idx) => {
    const choix = sessionActuelle.reponsesUtilisateur[idx] || [];
    const bonnes = decoderBase64Reponses(q.reponses_correctes);
    const explication = decoderBase64Texte(q.explication);

    const estCorrect = (q.type === 'single')
      ? (choix.length === 1 && bonnes.includes(choix[0]))
      : (choix.length === bonnes.length && choix.every(val => bonnes.includes(val)));

    const item = document.createElement('div');
    item.className = 'item-correction';
    item.style.borderLeft = `5px solid ${estCorrect ? 'var(--succes)' : 'var(--danger)'}`;

    const bonnesLettres = bonnes.map(b => String.fromCharCode(65 + b)).join(', ');
    const vosLettres = choix.length > 0 ? choix.map(c => String.fromCharCode(65 + c)).join(', ') : 'Aucune';

    const titre = document.createElement('div');
    titre.style.cssText = 'font-weight: 700; margin-bottom: 6px;';
    titre.textContent = `Q${idx + 1}. ${q.question}`;

    const resultat = document.createElement('div');
    resultat.style.cssText = 'font-size: 0.9rem; margin-bottom: 4px;';
    resultat.append(
      document.createTextNode('Votre réponse : '),
      Object.assign(document.createElement('strong'), { textContent: vosLettres }),
      document.createTextNode(` ${estCorrect ? '✅' : '❌'} | Bonne réponse : `)
    );
    const bonnesElement = document.createElement('strong');
    bonnesElement.style.color = 'var(--succes)';
    bonnesElement.textContent = bonnesLettres;
    resultat.appendChild(bonnesElement);

    const explicationElement = document.createElement('div');
    explicationElement.style.cssText = 'font-size: 0.88rem; color: #475569; margin-top: 6px; background: #f8fafc; padding: 8px; border-radius: 6px;';
    explicationElement.append(document.createTextNode('Explication : '), Object.assign(document.createElement('em'), { textContent: explication }));

    item.append(titre, resultat, explicationElement);
    conteneur.appendChild(item);
  });
}

// ========================================================
// 5. BOUTONS & DÉMARRAGE
// ========================================================
document.getElementById('btn-mode-standard').addEventListener('click', () => {
  demarrerQuiz({ mode: 'standard', quantite: 60, dureeMinutes: 60, estEntrainement: false, utiliserLeitner: false });
});

const boutonConcoursSpecialite = document.getElementById('btn-concours-specialite-energie');
if (boutonConcoursSpecialite) {
  boutonConcoursSpecialite.addEventListener('click', () => {
    const plan = window.DUC_CONSTANTS?.CONCOURS_SPECIALITES?.ingenieur_application_energie;
    demarrerQuiz({
      mode: 'specialite',
      specialiteId: 'ingenieur_application_energie',
      quantite: plan?.totalQuestions || 60,
      dureeMinutes: plan?.dureeMinutes || 60,
      estEntrainement: false,
      utiliserLeitner: false
    });
  });
}

document.getElementById('btn-mode-unidisciplinaire').addEventListener('click', () => {
  const selectMatiereUni = document.getElementById('select-matiere-unidisciplinaire');
  const matiere = selectMatiereUni ? selectMatiereUni.value : null;
  console.log('Matière sélectionnée unidisciplinaire :', matiere);
  if (!matiere) {
    alert("Sélectionnez une matière dans le menu déroulant avant de lancer le concours unidisciplinaire.");
    return;
  }
  demarrerQuiz({ mode: 'unidisciplinaire', matiere, quantite: 40, dureeMinutes: 40, estEntrainement: false, utiliserLeitner: false });
});

document.getElementById('btn-lancer-entrainement').addEventListener('click', () => {
  const mat = document.getElementById('select-matiere-libre').value;
  const qteVal = document.getElementById('select-nombre-libre').value;
  const qte = qteVal === 'all' ? 'all' : parseInt(qteVal);
  const leitner = document.getElementById('check-leitner').checked;

  demarrerQuiz({ mode: 'entrainement', matiere: mat, quantite: qte, dureeMinutes: null, estEntrainement: true, utiliserLeitner: leitner });
});

document.getElementById('btn-reprendre-quiz').addEventListener('click', async () => {
  const sauvegarde = await db.quiz_en_cours.get('session_active');
  if (sauvegarde && sauvegarde.session) {
    sessionActuelle = sauvegarde.session;
    sessionActuelle.timerInterval = null;

    if (sessionActuelle.tempsRestant !== null) {
      elChronoBadge.classList.remove('cache');
      lancerChrono();
    } else {
      elChronoBadge.classList.add('cache');
    }

    afficherEcran('quiz');
    afficherQuestionCourante();
  }
});

document.getElementById('btn-retour-dashboard').addEventListener('click', () => afficherEcran('dashboard'));
elBtnMenuActions.addEventListener('click', () => {
  const ouvert = elBtnMenuActions.getAttribute('aria-expanded') === 'true';
  elBtnMenuActions.setAttribute('aria-expanded', String(!ouvert));
  elMenuActions.classList.toggle('ouvert', !ouvert);
});
elMenuActions.addEventListener('click', (event) => {
  if (event.target.closest('.menu-action')) {
    elMenuActions.classList.remove('ouvert');
    elBtnMenuActions.setAttribute('aria-expanded', 'false');
  }
});
document.addEventListener('click', (event) => {
  if (!elMenuActions.contains(event.target)) {
    elMenuActions.classList.remove('ouvert');
    elBtnMenuActions.setAttribute('aria-expanded', 'false');
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (!elModalSignalement.classList.contains('cache')) {
      fermerModalSignalement();
      return;
    }
    elMenuActions.classList.remove('ouvert');
    elBtnMenuActions.setAttribute('aria-expanded', 'false');
  }
});
elBtnOuvrirAdmin.addEventListener('click', () => afficherEcran('admin'));
document.getElementById('btn-retour-dashboard-admin').addEventListener('click', () => afficherEcran('dashboard'));

// INITIALISATION AU DÉMARRAGE
window.addEventListener('DOMContentLoaded', async () => {
  initialiserNavigationDashboard();
  mettreAJourStatutReseau();
  await initialiserCatalogueQuestions();
  await afficherDomainesSpecialite();
  await mettreAJourDashboard();
  await verifierLienRecuperationAuRetour();
  if (!retourRecuperationDetecte && elModalResetPassword.classList.contains('cache')) {
    await verifierSessionUtilisateur();
  }
});
}

/**
 * authentification.js — Inscription, connexion, confirmation, réinitialisation.
 *
 * Le client Supabase est **injecté** : aucun module ne lit un global.
 */

/** Erreurs d'authentification, traduites. */
const MESSAGES = {
  email_existe: 'Un compte existe déjà avec cette adresse.',
  identifiants_invalides: 'Adresse e-mail ou mot de passe incorrect.',
  confirmation_requise: 'Confirmez votre adresse e-mail avant de vous connecter.',
  trop_de_tentatives: 'Trop de tentatives. Réessayez plus tard.',
  mot_de_passe_faible: 'Le mot de passe doit contenir au moins 8 caractères.',
  inconnu: 'Une erreur est survenue pendant la connexion.',
};

/** Traduit une erreur Supabase en message lisible. */
export function traduireErreurAuth(erreur) {
  if (!erreur) return MESSAGES.inconnu;
  return MESSAGES[erreur.message] ?? MESSAGES[erreur.message?.toLowerCase?.()] ?? erreur.message ?? MESSAGES.inconnu;
}

/** Crée un compte. */
export async function inscrire(client, { email, motDePasse }) {
  if (!client) throw new Error('Authentification indisponible.');
  if (!email || !email.includes('@')) throw new Error('Adresse e-mail invalide.');
  if (!motDePasse || motDePasse.length < 8) {
    throw new Error(MESSAGES.mot_de_passe_faible);
  }
  const { data, error } = await client.auth.signUp({ email, password: motDePasse });
  if (error) throw new Error(traduireErreurAuth(error));
  return data;
}

/** Se connecte. */
export async function connecter(client, { email, motDePasse }) {
  if (!client) throw new Error('Authentification indisponible.');
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password: motDePasse,
  });
  if (error) throw new Error(traduireErreurAuth(error));
  return data;
}

/** Se déconnecte. */
export async function deconnecter(client) {
  if (!client) return null;
  const { error } = await client.auth.signOut();
  if (error) throw new Error(traduireErreurAuth(error));
  return true;
}

/** Demande la réinitialisation du mot de passe. */
export async function reinitialiserMotDePasse(client, email) {
  if (!client) throw new Error('Authentification indisponible.');
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: './',
  });
  if (error) throw new Error(traduireErreurAuth(error));
  return true;
}

/** Session courante, ou `null`. */
export async function sessionCourante(client) {
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data?.session ?? null;
}

/**
 * autorisation.js — Lecture du profil, rôle, `est_autorise`, refus d'accès.
 *
 * Le rôle `admin` est lu depuis le profil en base. La décision
 * d'autorisation est **pure** : elle prend un profil et renvoie une
 * décision, ce qui la rend testable sans base.
 */

/** Rôles reconnus. */
export const ROLES = Object.freeze({
  candidat: 'candidat',
  admin: 'admin',
});

/** Décide si un profil peut administrer. */
export function estAdministrateur(profil) {
  return Boolean(profil) && profil.role === ROLES.admin;
}

/**
 * Décide si un profil est autorisé à effectuer une action.
 *
 * @param {object|null} profil
 * @param {string} action  par exemple `espace_administration`
 */
export function estAutorise(profil, action) {
  if (!profil) return false;
  if (action === 'espace_administration') return estAdministrateur(profil);
  if (action === 'synchroniser') return profil.role === ROLES.candidat || estAdministrateur(profil);
  return true;
}

/** Message de refus. */
export function messageRefus(action) {
  if (action === 'espace_administration') {
    return 'Cet espace est réservé aux administrateurs.';
  }
  return "Vous n'avez pas les droits nécessaires pour cette action.";
}

/** Lit le profil d'un utilisateur. */
export async function lireProfil(client, clientSupabase, userId) {
  if (!clientSupabase) return null;
  const { data, error } = await clientSupabase
    .from('profiles')
    .select('id, role, email, created_at')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/** Profil par défaut d'un candidat connecté. */
export function profilParDefaut(user) {
  return {
    id: user?.id ?? null,
    role: ROLES.candidat,
    email: user?.email ?? null,
    created_at: null,
  };
}

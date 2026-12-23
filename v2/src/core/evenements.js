/**
 * evenements.js — Bus d'événements minimal (publication / abonnement).
 *
 * Aucun module ne dépend d'un état global : le bus est créé et transmis.
 * Les abonnements renvoient une fonction de désabonnement.
 */

export function creerBus() {
  const abonnes = new Map();

  return {
    /** Abonne un écouteur à un événement. */
    sur(type, ecouteur) {
      if (!abonnes.has(type)) abonnes.set(type, new Set());
      abonnes.get(type).add(ecouteur);
      return () => this.desabonner(type, ecouteur);
    },

    /** Désabonne un écouteur. */
    desabonner(type, ecouteur) {
      const ensemble = abonnes.get(type);
      if (ensemble) ensemble.delete(ecouteur);
      return this;
    },

    /** Publie un événement. Les erreurs d'un écouteur n'interrompent pas les autres. */
    emettre(type, charge = null) {
      const ensemble = abonnes.get(type);
      if (!ensemble) return 0;
      let nombre = 0;
      for (const ecouteur of [...ensemble]) {
        try {
          ecouteur(charge);
          nombre += 1;
        } catch {
          // Un écouteur défaillant ne doit pas empêcher les autres.
        }
      }
      return nombre;
    },

    /** Nombre d'écouteurs d'un événement. */
    nombre(type) {
      return abonnes.get(type)?.size ?? 0;
    },

    /** Supprime tous les abonnements. */
    vider() {
      abonnes.clear();
      return this;
    },
  };
}

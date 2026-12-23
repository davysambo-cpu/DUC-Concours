/**
 * catalogue.js — Chargement du catalogue par domaine, manifeste et cache.
 *
 * Le catalogue est un ensemble de fichiers JSON, un par domaine, versionnés
 * dans le dépôt. Le client :
 *
 *  1. lit le manifeste ;
 *  2. compare les empreintes aux versions locales ;
 *  3. ne télécharge que les domaines dont l'empreinte a changé ;
 *  4. conserve la version locale d'un domaine dont le téléchargement échoue.
 */

import { decoderQuestions } from '../core/base64.js';
import { ErreurCatalogue } from '../core/erreurs.js';

/** Règle normative : `slug = domaine.replace('_', '-')`. */
export function slug(domaine) {
  return String(domaine).replace(/_/g, '-');
}

/** Règle normative : `fichier = slug + '.json'`. */
export function fichier(domaine) {
  return `${slug(domaine)}.json`;
}

/** Règle inverse : `fichier.removesuffix('.json').replace('-', '_')`. */
export function domaineDeFichier(nomFichier) {
  return String(nomFichier).replace(/\.json$/, '').replace(/-/g, '_');
}

export function creerCatalogue(options = {}) {
  const chargerJson = options.chargerJson ?? (async () => null);
  const stockage = options.stockage ?? null;
  const baseUrl = options.baseUrl ?? './';
  const journal = options.journal ?? (() => {});

  let manifeste = null;
  const questions = new Map();
  const versionsLocales = new Map();

  async function lireManifeste() {
    if (manifeste) return manifeste;
    const brut = await chargerJson(`${baseUrl}data/catalogue/catalogue.manifest.json`);
    if (!brut) throw new ErreurCatalogue('Manifeste du catalogue introuvable');
    manifeste = brut;
    return manifeste;
  }

  async function chargerDomaine(domaine, { forcer = false } = {}) {
    const courant = await lireManifeste();
    const entree = courant.domaines.find((d) => d.slug === slug(domaine));
    if (!entree) throw new ErreurCatalogue(`Domaine inconnu : ${domaine}`);
    // Le manifeste nomme les fichiers par leur slug (`culture-generale`) ;
    // le domaine canonique porte des underscores (`culture_generale`). C'est
    // ce nom canonique qui sert de clé dans l'index et dans les plans.
    const nomDomaine = domaineDeFichier(entree.fichier);
    if (!forcer && versionsLocales.get(nomDomaine) === entree.empreinte) {
      return questions.get(nomDomaine) ?? [];
    }
    const brut = await chargerJson(`${baseUrl}data/catalogue/${entree.fichier}`);
    if (!brut) {
      // Un domaine en échec conserve sa version locale : le reste du
      // catalogue reste utilisable.
      journal(`domaine ${nomDomaine} indisponible, version locale conservée`);
      return questions.get(nomDomaine) ?? [];
    }
    const decodees = decoderQuestions(brut);
    questions.set(nomDomaine, decodees);
    versionsLocales.set(nomDomaine, entree.empreinte);
    if (stockage) await stockage.ecrireDomaine(nomDomaine, decodees, entree.empreinte);
    return decodees;
  }

  async function chargerTout() {
    const courant = await lireManifeste();
    for (const entree of courant.domaines) {
      await chargerDomaine(entree.slug);
    }
    return questions;
  }

  async function rafraichir() {
    const courant = await lireManifeste();
    const local = stockage ? await stockage.versionsLocales() : new Map();
    const aCharger = courant.domaines.filter(
      (entree) => local.get(domaineDeFichier(entree.fichier)) !== entree.empreinte,
    );
    for (const entree of aCharger) await chargerDomaine(entree.slug, { forcer: true });
    return { version: courant.version, domaines: aCharger.map((e) => e.slug) };
  }

  return {
    lireManifeste,
    chargerDomaine,
    chargerTout,
    rafraichir,
    get manifeste() {
      return manifeste;
    },
    get questions() {
      return questions;
    },
    domaineDeFichier,
    fichier,
    slug,
    total() {
      let total = 0;
      for (const lot of questions.values()) total += lot.length;
      return total;
    },
  };
}

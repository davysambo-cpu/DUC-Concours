/**
 * Banc d'essai de l'interface du parcours énergie (simulation DOM).
 * Reconstruit le document réel de index.html, exécute les fonctions
 * d'affichage de l'application et vérifie ce que voit le candidat.
 */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const racine = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(racine, 'index.html'), 'utf8');
const codeApp = fs.readFileSync(path.join(racine, 'app.js'), 'utf8');
const codeConstantes = fs.readFileSync(path.join(racine, 'constants.js'), 'utf8');
const catalogue = JSON.parse(fs.readFileSync(path.join(racine, 'questions_prod.json'), 'utf8'));

const dom = new JSDOM(html, { url: 'https://exemple.test/' });
const { window } = dom;
global.window = window;
global.document = window.document;

// Constantes de l'application
new Function('window', codeConstantes)(window);

function extraire(nom) {
  let debut = codeApp.indexOf(`async function ${nom}(`);
  if (debut === -1) debut = codeApp.indexOf(`function ${nom}(`);
  if (debut === -1) throw new Error(`Fonction ${nom} introuvable`);
  let accolades = 0;
  const i = codeApp.indexOf('{', debut);
  let fin = i;
  for (let k = i; k < codeApp.length; k++) {
    if (codeApp[k] === '{') accolades++;
    else if (codeApp[k] === '}') { accolades--; if (accolades === 0) { fin = k + 1; break; } }
  }
  return codeApp.slice(debut, fin);
}

const pieces = ['melangerOptionsQuestion', 'encoderBase64Reponses', 'decoderBase64Reponses',
  'melangerQuestions', 'evaluerConcoursSpecialite', 'majerEtatConcoursSpecialite',
  'afficherDomainesSpecialite']
  .map(extraire).join('\n\n');

const fabrique = new Function('db', 'window', 'document', `
${pieces}
return { afficherDomainesSpecialite, majerEtatConcoursSpecialite, evaluerConcoursSpecialite };
`);

(async () => {
  console.log('='.repeat(64));
  console.log('  BANC D\'ESSAI — INTERFACE DU PARCOURS ÉNERGIE');
  console.log('='.repeat(64));

  let echecs = 0;
  const verifier = (condition, libelle) => {
    console.log(`   ${condition ? '✔' : '✗'} ${libelle}`);
    if (!condition) echecs++;
  };

  // --- Scénario 1 : parcours incomplet (état réel du catalogue) ---
  console.log('\n[1] Parcours incomplet — état actuel du catalogue');
  let db = { questions: { toArray: async () => catalogue } };
  let api = fabrique(db, window, window.document);
  await api.afficherDomainesSpecialite();

  const domaine = window.document.querySelectorAll('#liste-domaines-energie .specialite-domaine');
  verifier(domaine.length === 7, `Les 7 matières du parcours sont affichées (trouvées : ${domaine.length})`);
  const libelles = [...domaine].map(el => el.textContent.trim());
  console.log('      ' + libelles.join('\n      '));

  const bouton = window.document.getElementById('btn-concours-specialite-energie');
  const etatTexte = window.document.getElementById('etat-concours-specialite-energie');
  verifier(bouton.disabled === true, 'Le bouton de concours blanc est désactivé');
  verifier(/indisponible/i.test(bouton.textContent), `Le bouton annonce « ${bouton.textContent.trim()} »`);
  verifier(/en préparation/i.test(etatTexte.textContent), `Le message explique : « ${etatTexte.textContent.trim()} »`);

  const actif = window.document.querySelectorAll('.specialite-domaine-actif');
  verifier(actif.length === 1, `Une seule matière est signalée comme disponible (trouvées : ${actif.length})`);
  verifier(/20 questions/.test(actif[0]?.textContent || ''), `Le compteur affiche « ${actif[0]?.textContent.trim()} »`);

  // --- Scénario 2 : parcours complet ---
  console.log('\n[2] Parcours complet — toutes les matières garnies');
  const complet = catalogue.slice();
  let n = 0;
  for (const cle of window.DUC_CONSTANTS.SPECIALITES_CONCOURS.ingenieur_application_energie.domaines) {
    const deja = complet.filter(q => q.matiere === cle).length;
    for (let i = deja; i < 12; i++) {
      n++;
      complet.push({
        id: `SIMU-${cle}-${i}`, matiere: cle, categorie: 'specialite', type: 'single',
        question: `Question simulée ${n} sur ${cle}.`,
        options: ['A', 'B', 'C', 'D'],
        reponses_correctes: Buffer.from(JSON.stringify([n % 4])).toString('base64'),
        explication: Buffer.from('Contrôle.').toString('base64'),
        version: 1, date_creation: '2026-10-13', date_derniere_modification: '2026-10-13'
      });
    }
  }
  db = { questions: { toArray: async () => complet } };
  api = fabrique(db, window, window.document);
  await api.afficherDomainesSpecialite();

  const actifComplet = window.document.querySelectorAll('.specialite-domaine-actif');
  verifier(actifComplet.length === 7, `Les 7 matières sont signalées comme disponibles (trouvées : ${actifComplet.length})`);
  verifier(bouton.disabled === false, 'Le bouton de concours blanc est activé');
  verifier(/60 questions/.test(bouton.textContent), `Le bouton annonce « ${bouton.textContent.trim()} »`);
  verifier(/prêt/i.test(etatTexte.textContent), `Le message indique la disponibilité : « ${etatTexte.textContent.trim()} »`);
  verifier(/concours blanc de spécialité/i.test(etatTexte.textContent), 'Le message cite le concours blanc de spécialité');
  const badge = window.document.getElementById('specialite-etat');
  verifier(/disponible/i.test(badge.textContent), `Le badge indique « ${badge.textContent.trim()} »`);

  console.log('\n' + '='.repeat(64));
  console.log(echecs ? `❌ ÉCHEC : ${echecs} vérification(s) en échec` : '✅ BANC D\'ESSAI RÉUSSI');
  console.log('='.repeat(64));
  process.exit(echecs ? 1 : 0);
})();

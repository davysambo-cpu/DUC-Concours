/**
 * Banc d'essai du moteur de concours blanc de spécialité.
 * Simule la base Dexie avec le catalogue réel et vérifie la composition
 * du concours : quotas par domaine, cultures générales, équilibre des réponses.
 */
const fs = require('fs');
const path = require('path');

const racine = path.join(__dirname, '..');
global.window = global;

const chargerConstantes = () => {
  const code = fs.readFileSync(path.join(racine, 'constants.js'), 'utf8');
  new Function('window', code)(global.window);
};

// On isole les deux fonctions concernées du fichier app.js.
const codeApp = fs.readFileSync(path.join(racine, 'app.js'), 'utf8');
function extraire(nom) {
  let debut = codeApp.indexOf(`async function ${nom}(`);
  if (debut === -1) debut = codeApp.indexOf(`function ${nom}(`);
  if (debut === -1) throw new Error(`Fonction ${nom} introuvable`);
  let accolades = 0, i = codeApp.indexOf('{', debut), fin = i;
  for (; i < codeApp.length; i++) {
    if (codeApp[i] === '{') accolades++;
    else if (codeApp[i] === '}') { accolades--; if (accolades === 0) { fin = i + 1; break; } }
  }
  return codeApp.slice(debut, fin);
}

chargerConstantes();

const catalogue = JSON.parse(fs.readFileSync(path.join(racine, 'questions_prod.json'), 'utf8'));
global.db = { questions: { toArray: async () => catalogue } };

const pieces = ['melangerOptionsQuestion', 'encoderBase64Reponses', 'decoderBase64Reponses',
  'melangerQuestions', 'evaluerConcoursSpecialite', 'selectionnerQuestionsConcoursSpecialite']
  .map(extraire).join('\n\n');

// btoa/atob disponibles sous Node 18+
global.eval(pieces);

(async () => {
  console.log('='.repeat(64));
  console.log('  BANC D\'ESSAI — CONCOURS BLANC DE SPÉCIALITÉ');
  console.log('='.repeat(64));

  // 1) État actuel du parcours
  const etat = evaluerConcoursSpecialite(catalogue, 'ingenieur_application_energie');
  console.log('\n[1] Évaluation de l\'état du parcours');
  etat.domaines.forEach(d => {
    const marque = d.disponibles >= d.seuil ? '✔' : '·';
    console.log(`   ${marque} ${d.libelle.padEnd(34)} ${String(d.disponibles).padStart(4)} question(s) (seuil ${d.seuil})`);
  });
  console.log(`   → Concours prêt : ${etat.pret ? 'OUI' : 'NON'}`);
  console.log(`   → Raison : ${etat.raison || '—'}`);

  // 2) Tentative de lancement dans l'état actuel
  console.log('\n[2] Tentative de lancement dans l\'état actuel');
  try {
    await selectionnerQuestionsConcoursSpecialite('ingenieur_application_energie');
    console.log('   ✗ Le concours a été lancé alors qu\'il ne devrait pas l\'être.');
    process.exitCode = 1;
  } catch (e) {
    console.log(`   ✔ Blocage correct : ${e.message}`);
  }

  // 3) Parcours complet simulé : on garnit chaque domaine jusqu'au seuil
  console.log('\n[3] Simulation d\'un parcours complet (chaque domaine au seuil)');
  const complet = catalogue.slice();
  let compteur = 0;
  for (const cle of window.DUC_CONSTANTS.SPECIALITES_CONCOURS.ingenieur_application_energie.domaines) {
    const deja = complet.filter(q => q.matiere === cle).length;
    for (let i = deja; i < 12; i++) {
      compteur++;
      complet.push({
        id: `SIMU-${cle}-${i}`,
        matiere: cle,
        categorie: 'specialite',
        type: 'single',
        question: `Question simulée ${compteur} sur ${cle} : énoncé de contrôle du banc d'essai.`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        reponses_correctes: Buffer.from(JSON.stringify([compteur % 4])).toString('base64'),
        explication: Buffer.from('Explication de contrôle.').toString('base64'),
        version: 1, date_creation: '2026-10-13', date_derniere_modification: '2026-10-13'
      });
    }
  }
  global.db.questions.toArray = async () => complet;

  const etatComplet = evaluerConcoursSpecialite(complet, 'ingenieur_application_energie');
  console.log(`   → Concours prêt : ${etatComplet.pret ? 'OUI' : 'NON'} (${etatComplet.raison || '—'})`);

  const concours = await selectionnerQuestionsConcoursSpecialite('ingenieur_application_energie');
  console.log(`   → Questions composées : ${concours.length}`);

  const parMatiere = {};
  concours.forEach(q => { parMatiere[q.matiere] = (parMatiere[q.matiere] || 0) + 1; });
  console.log('   → Répartition :', JSON.stringify(parMatiere, null, 0).replace(/","/g, '", "'));

  const techniques = concours.filter(q => q.categorie === 'specialite').length;
  const cultures = concours.filter(q => q.categorie !== 'specialite').length;
  const aes = concours.filter(q => q.categorie === 'aes').length;
  const psycho = concours.filter(q => q.categorie === 'psychotechnique').length;
  console.log(`   → Techniques : ${techniques} | Culture générale : ${cultures} (dont AES ${aes}, psychotechnique ${psycho})`);

  const quotas = window.DUC_CONSTANTS.CONCOURS_SPECIALITES.ingenieur_application_energie.quotas;
  const okTech = techniques === quotas.specialite;
  const okCulture = cultures === quotas.cultureGenerale;
  console.log(`   ✔ Quota technique ${okTech ? 'respecté' : 'NON respecté'} | Quota culture générale ${okCulture ? 'respecté' : 'NON respecté'}`);

  // Équilibre des bonnes réponses sur les 4 lettres
  const repartition = { A: 0, B: 0, C: 0, D: 0 };
  concours.forEach(q => {
    const idx = JSON.parse(Buffer.from(q.reponses_correctes, 'base64').toString('utf8'))[0];
    repartition[String.fromCharCode(65 + idx)]++;
  });
  console.log('   → Équilibre des bonnes réponses :', JSON.stringify(repartition));

  // Chaque domaine du parcours doit être représenté
  const domainesDuParcours = window.DUC_CONSTANTS.SPECIALITES_CONCOURS.ingenieur_application_energie.domaines;
  const absents = domainesDuParcours.filter(cle => !parMatiere[cle]);
  console.log(`   ${absents.length === 0 ? '✔' : '✗'} Tous les domaines représentés${absents.length ? ' : ' + absents.join(', ') : ''}`);

  if (!okTech || !okCulture || absents.length > 0) process.exitCode = 1;
  console.log('\n' + '='.repeat(64));
  console.log(process.exitCode ? '❌ ÉCHEC DU BANC D\'ESSAI' : '✅ BANC D\'ESSAI RÉUSSI');
  console.log('='.repeat(64));
})();

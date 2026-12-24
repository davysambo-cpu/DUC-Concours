# 01 — Chaîne de production du contenu

## 1. Vue d'ensemble

```
┌───────────────────────────────────────────────────────────────────┐
│  ÉTAPE 1 — PRODUCTION (hors plateforme)                          │
│  Outil de génération externe + prompt ultime                     │
│  Sortie : JSON, 20 questions, 1 domaine                          │
└────────────────────────────┬──────────────────────────────────────┘
                             │  copie manuelle du fichier
                             ▼
┌───────────────────────────────────────────────────────────────────┐
│  ÉTAPE 2 — CONTRÔLE AUTOMATIQUE                                  │
│  outils/duc_cli.py controler <lot>                                │
│  Sortie : rapport erreurs / avertissements + verdict             │
└────────────────────────────┬──────────────────────────────────────┘
                             │  si REFUSÉ → retour à l'étape 1
                             ▼
┌───────────────────────────────────────────────────────────────────┐
│  ÉTAPE 3 — RELECTURE PÉDAGOGIQUE (humaine)                       │
│  Checklist de 50-CONTENU/03 §10                                  │
│  Sortie : lot annoté "relu OK"                                   │
└────────────────────────────┬──────────────────────────────────────┘
                             ▼
┌───────────────────────────────────────────────────────────────────┐
│  ÉTAPE 4 — INTÉGRATION                                            │
│  outils/duc_cli.py importer <lot> --relue                         │
│  Écriture atomique + archivage du lot                             │
└────────────────────────────┬──────────────────────────────────────┘
                             ▼
┌───────────────────────────────────────────────────────────────────┐
│  ÉTAPE 5 — COMPILATION                                            │
│  outils/duc_cli.py compiler                                      │
│  Validation schéma + empreintes + manifeste                      │
└────────────────────────────┬──────────────────────────────────────┘
                             ▼
┌───────────────────────────────────────────────────────────────────┐
│  ÉTAPE 6 — PUBLICATION                                            │
│  commit → push → CI → déploiement Vercel → service worker        │
└───────────────────────────────────────────────────────────────────┘
```

**DUC-V2-541.** La production de questions
DOUT se faire hors de la plateforme ; l'application ne génère pas de
questions.

**DUC-V2-542.** Un lot ne DOUT franchir l'étape 4
qu'après être passé par les étapes 2 et 3.

**DUC-V2-016** (alias). L'étape 4 DOUT être atomique et non
destructive.

**DUC-V2-543.** L'étape 5 DOUT produire un manifeste à
jour.

## 2. Étape 1 — Production hors plateforme

**Outil.** N'importe quel assistant d'IA ou plateforme de génération. La
plateforme n'impose pas l'outil.

**Prompt.** Le prompt ultime est versionné dans
`50-CONTENU/04-prompt-generation.md` et dans
`docs/prompt-generation-questions.md`. Il est **paramétré** : matière,
identifiant, nombre, thèmes à privilégier ou à éviter.

**Format de sortie.** Un unique objet JSON, sans texte autour :

```json
{
  "specialite_concours": "ingenieur_application_energie",
  "matiere": "electrotechnique",
  "questions": [ { … }, { … } ]
}
```

**Contraintes de production.**
- Un lot = **une** matière, **20** questions.
- Équilibre exact : 5 bonnes réponses en A, 5 en B, 5 en C, 5 en D.
- Une seule bonne réponse par question (`type: "single"`).
- Aucune formule interdite, aucun texte de remplissage.
- Les faits techniques sourcés ; les références vérifiables.

**DUC-V2-544.** Un lot de production DOUT contenir
exactement 20 questions appartenant à un seul domaine.

**DUC-V2-545.** Un lot de production DOUT répartir les
bonnes réponses exactement à raison de 5 par lettre.

**DUC-V2-546.** Le prompt de génération DOIT être
versionné dans le dépôt comme un artefact de spécification.

## 3. Étape 2 — Contrôle automatique

Commande :

```bash
python -m outils.duc_cli controler outils/lots/source/electrotechnique_lot1.json
```

Sortie : rapport §7 de `03-regles-validation.md`.

**Règles de rejet immédiat.** Un lot est refusé si :
- une question viole une règle bloquante ;
- le rapport affiche un nombre de questions différent de celui annoncé ;
- le JSON est illisible.

**DUC-V2-547.** Le contrôleur DOUT produire un rapport
lisible en français, listant chaque erreur et chaque avertissement, et un
verdict final.

**DUC-V2-548.** Le contrôleur ne DOUT modifier
aucun fichier.

## 4. Étape 3 — Relecture pédagogique

**Non négociable.** Une génération automatique ne vaut pas validation
pédagogique.

Le lot passe en revue par un relecteur humain, avec la checklist de
`03-regles-validation.md` §10. Le lot annoté porte la mention `relue_par`,
`date_relecture` et le nombre de questions acceptées.

**DUC-V2-379** (alias). L'intégration d'un lot DOUT exiger la
trace d'une relecture humaine.

## 5. Étape 4 — Intégration

Commande :

```bash
python -m outils.duc_cli importer outils/lots/source/electrotechnique_lot1.json --relue
```

Comportement :
1. Re-contrôle du lot en mode strict.
2. Vérification de la présence de la trace de relecture (`--relue`) ou d'un
   fichier `.relecture.json` associé.
3. Ajout au fichier du domaine, dans `data/catalogue/<domaine>.json`.
4. Écriture atomique.
5. Archivage du lot dans `data/catalogue/lots/<lot>.json` avec ses métadonnées.

**DUC-V2-549.** L'import DOUT être refusé si la
trace de relecture est absente, sauf option explicite
`--forcer-sans-relecture` réservée au mainteneur.

**DUC-V2-550.** L'import DOUT archiver le lot et ses
métadonnées.

## 6. Étape 5 — Compilation

```bash
python -m outils.duc_cli compiler
```

Produit : `data/catalogue/catalogue.manifest.json` et vérifie l'ensemble du
catalogue (schéma, unicité, doublons, équilibre, encodage).

**DUC-V2-183** (alias). La compilation DOUT échouer si un
contrôle bloquant échoue, sans modifier le moindre fichier.

## 7. Étape 6 — Publication

```bash
git add data/catalogue
git commit -m "contenu : intégration du lot ELEC-001 (20 questions d'électrotechnique)"
git push origin <branche>
```

La CI vérifie puis Vercel déploie. Le service worker met à jour le cache au
chargement suivant.

**DUC-V2-551.** Une publication de contenu DOUT passer
par la CI, qui rejoue la compilation et la validation du catalogue.

**DUC-V2-552.** Le manifeste du catalogue DOUT être
mis à jour dans la même commit que les questions.

## 8. Déblocage du parcours

Après intégration, le parcours énergie se déverrouille automatiquement si
le seuil de 3 questions par domaine est atteint. Aucune action manuelle n'est
nécessaire : l'état du parcours est dérivé du catalogue.

Voir `30-FONCTIONNEL/08-parcours-specialite.md`.

## 9. Ce qui a échoué en V1 et ce que la V2 corrige

| Défaut V1 | Correction V2 |
|---|---|
| `generer_production.py` compile depuis `donnees_validees/`, gitignoré et absent → le catalogue peut être vidé | `data/catalogue/` est versionné ; la compilation fusionne et n'efface jamais |
| 9 scripts Python dispersés, chemins Windows codés en dur | un point d'entrée unique `outils/duc_cli.py`, chemins relatifs |
| `ftfy` utilisé mais non déclaré | `outils/requirements.txt` déclare toutes les dépendances |
| Absence de tests sur le pipeline | `outils/tests/test_pipeline.py` (pytest) |
| Un doublon peut être signalé pour une question rejetée pour un autre motif, en double | détection indépendante, rapport sans doublon d'affichage |
| Contrôleur incapable de dire si un lot est pédagogique | checklist humaine obligatoire, trace exigée |

**DUC-V2-553.** La chaîne de production DOUT être
rejouable depuis le dépôt seul, sans dépendance à un dossier local absent.

**DUC-V2-017** (alias). Le pipeline DOUT disposer d'un point d'entrée
unique et de chemins relatifs.

**DUC-V2-554.** Tous les scripts du pipeline DOIVENT
utiliser des chemins relatifs au dépôt, jamais des chemins absolus ni des
séparateurs Windows codés en dur.

**DUC-V2-555.** Toutes les dépendances Python du
pipeline DOIVENT être déclarées dans `outils/requirements.txt`.

**DUC-V2-556.** Le pipeline DOUT disposer de tests
automatisés.

**DUC-V2-557.** La compilation complète du catalogue
(1 254 questions publiées) DOUT s'exécuter en moins de 5 secondes.

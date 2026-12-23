# Production de contenu

> De la génération d'un lot à sa publication : la chaîne complète, ses
> contrôles et ses points de vigilance.

## 1. Vue d'ensemble

```
   génération            contrôle           relecture          intégration
  (assistée, IA)      (mécanique, auto)   (humaine, requise)   (fusion, auto)
        │                    │                    │                   │
        ▼                    ▼                    ▼                   ▼
  outils/lots/source/   rapport JSON      trace .relecture.json   data/catalogue/
   <DOMAINE>_lotN.json                                              <domaine>.json
                              │                                         │
                              │                    compilation           │
                              │                    ▼                    │
                              │          data/catalogue/                 │
                              │           catalogue.manifest.json       │
                              │                                         ▼
                              └────────────────────► audit ─────────► publication
```

**Principe non négociable** : une génération automatique ne vaut pas
validation pédagogique. Le contrôleur automatique est un **filtre**, pas un
juge ; il élimine les défauts mécaniques (structure, encodage, doublons,
équilibre). Il ne remplace pas la relecture humaine, qui vérifie la justesse
technique, la pertinence et la formulation.

## 2. Étape 1 — Générer

Le prompt de génération est **versionné** :
[`prompt-generation-questions.md`](prompt-generation-questions.md). C'est la
référence unique de production des lots techniques ; toute modification doit
être justifiée par un commit.

La sortie est enregistrée dans `outils/lots/source/<DOMAINE>_lot<N>.json`,
au format documenté dans
`SPEC/50-CONTENU/02-format-des-lots.md` :

```json
{
  "lot": "ELEC-001",
  "matiere": "electrotechnique",
  "questions": [
    {
      "id_temporaire": "IAE-ELEC-001",
      "texte": "…",
      "choix": ["…", "…", "…", "…"],
      "bonne_reponse": "A",
      "explication": "…",
      "theme": "…"
    }
  ]
}
```

Le contrôleur accepte aussi les alias `question`/`options`/`reponses_correctes`
et la forme canonique complète.

## 3. Étape 2 — Contrôler

```bash
python -m outils.duc_cli controler outils/lots/source/ELEC-001.json
```

Le contrôle est **non destructif** : il n'écrit rien. Il renvoie un rapport
JSON et un code de sortie (`0` si le lot est acceptable, `1` sinon).

### Contrôles bloquants

| # | Contrôle |
|---|---|
| B1 | L'élément n'est pas un objet JSON |
| B2 | Matière absente ou hors parcours énergie |
| B3 | Énoncé vide |
| B4 | Options absentes ou illisibles |
| B5 | Nombre de propositions ≠ 4 |
| B6 | Proposition vide |
| B7 | Deux propositions identiques |
| B8 | Bonne réponse introuvable ou index hors limites |
| B9 | Explication absente |
| B10 | Doublon exact dans le lot ou le catalogue |
| B11 | Doublon proche (similarité ≥ 85 %) |
| B12 | Identifiant déjà utilisé dans le catalogue |
| B13 | Format d'identifiant non conforme |
| B14 | Motif interdit détecté |

### Avertissements

| # | Contrôle | Seuil |
|---|---|---|
| A1 | Énoncé très court | < 20 caractères |
| A2 | Explication très courte | < 25 caractères |
| A3 | Indice involontaire par la longueur | bonne réponse > 1,6 × moyenne et > 40 caractères |
| A4 | Réponse déductible de l'énoncé | bonne réponse (normalisée, > 12 caractères) incluse dans l'énoncé |
| A5 | Équilibre des bonnes réponses | écart > 1 pour 20 questions |
| A6 | Date de création future | > aujourd'hui |
| A7 | Thème absent ou générique | thème vide ou « général » |
| A8 | Référence sans URL | `references[].url` absente |

Les avertissements n'empêchent pas l'intégration, mais ils **exigent une
relecture ciblée** : ils sont listés dans le rapport.

### Motifs interdits

- « aucune des réponses », « toutes les réponses » ;
- `TODO`, `Lorem`, `XXX`, `???` ;
- `[à compléter]`, `[insérer …]`, `[placeholder]` ;
- « exemple de question ».

## 4. Étape 3 — Relecture humaine

**Non négociable.** Un lot n'est pas validé tant qu'un humain ne l'a pas
relu. La relecture porte sur ce que le contrôleur ne peut pas vérifier :

- la **justesse technique** de la réponse ;
- l'**ambiguïté** éventuelle de l'énoncé ;
- la **pertinence** par rapport au niveau du concours ;
- la **qualité de la formulation** ;
- la **validité des références** citées.

La trace de relecture porte `relue_par`, `date_relecture` et le nombre de
questions acceptées. Elle est écrite à côté du lot
(`<lot>.relecture.json`) ou fournie par l'option `--relue`.

## 5. Étape 4 — Intégrer

```bash
# D'abord en simulation : rien n'est écrit.
python -m outils.duc_cli importer outils/lots/source/ELEC-001.json --simulation --relue

# Puis réellement.
python -m outils.duc_cli importer outils/lots/source/ELEC-001.json --relue
```

Comportement de l'import :

1. **re-contrôle** du lot en mode strict ;
2. **vérification de la trace de relecture** (option `--relue`, fichier
   `.relecture.json` associé, ou `--forcer-sans-relecture` réservé au
   mainteneur) ;
3. **contrôle de l'équilibre** du catalogue résultant ;
4. **ajout** au fichier du domaine, par **fusion** — jamais par remplacement ;
5. **écriture atomique** ;
6. **archivage** du lot et de sa trace dans `data/catalogue/lots/`.

Un lot bloqué ne modifie **aucun** fichier.

## 6. Étape 5 — Compiler

```bash
python -m outils.duc_cli compiler
```

Vérifie l'ensemble du catalogue (schéma, unicité, doublons, équilibre,
encodage) et écrit `data/catalogue/catalogue.manifest.json`. En cas
d'échec, **aucun fichier n'est écrit**, y compris le manifeste.

Un catalogue de moins de 1 000 questions exige `--force-explicite` avec une
raison.

## 7. Étape 6 — Auditer

```bash
python -m outils.duc_cli auditer --rapport outils/rapports/audit.json
```

Rapport de qualité : répartition par domaine, problèmes éventuels,
distribution des bonnes réponses, conformité du manifeste. Sur le catalogue
livré, il ne remonte **aucun problème**.

## 8. Étape 7 — Publier

```bash
git add data/catalogue
git commit -m "contenu : intégration du lot ELEC-001 (20 questions d'électrotechnique)"
git push origin <branche>
```

La CI vérifie, Vercel déploie, et le service worker sert la version
précédente jusqu'à activation.

## 9. Identifiants

| Situation | Règle |
|---|---|
| Format | `{PREFIXE}-{DOMAINE}-{NNNN}` |
| Lot entrant | `id_temporaire` est **dérivé** en identifiant final à l'import |
| Collision | Le numéro suivant libre est attribué ; les reserved-ids ne sont jamais réattribués |
| Retrait | L'identifiant retiré est inscrit dans `reserved-ids.json` |

## 10. Outillage

| Commande | Rôle |
|---|---|
| `controler` | Contrôle un lot entrant, sans rien écrire. |
| `importer` | Contrôle, puis intègre (fusion). |
| `compiler` | Vérifie le catalogue et écrit le manifeste. |
| `migrer` | Rejoue la migration du catalogue V1 vers V2. |
| `auditer` | Contrôles de qualité, rapport non destructif. |

```bash
python outils/duc_cli.py --help
```

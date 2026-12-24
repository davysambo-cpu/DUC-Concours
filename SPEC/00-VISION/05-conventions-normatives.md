# 05 — Conventions normatives

Ce document fixe les règles d'écriture du cahier des charges lui-même. Il
est normatif au même titre que les autres couches : une exigence mal écrite
n'est pas opposable, parce qu'elle n'est pas vérifiable.

## 1. Forme d'une exigence

```
**DUC-V2-###.** L'énoncé normatif, en une ou plusieurs phrases, avec le
verbe DOUT / NE DOUT PAS / DOIVENT / PEUT.
```

> L'exemple ci-dessus est **illustratif** : `###` n'est pas un identifiant
> et ne désigne aucune exigence. Seul un numéro effectivement attribué
> constitue une exigence opposable.

| Élément | Règle |
|---|---|
| Préfixe | `**DUC-V2-###.**` en gras, en début de paragraphe |
| Verbe | `DOUT`, `NE DOUT PAS`, `DOIVENT`, `PEUT` — jamais « devrait » |
| Portée | Toujours explicite : quel composant, quel écran, quel comportement |
| Condition | Si elle s'applique, exprimée dans la même phrase |

**DUC-V2-029.** Toute exigence DOUT être énoncée sous la
forme `**DUC-V2-###.**` suivie d'un énoncé normatif comportant un verbe
d'obligation ou de permission explicite.

**DUC-V2-030.** Un énoncé d'exigence ne DOIT PAS employer de
verbe non normatif (« devrait », « serait souhaitable », « on peut
éventuellement »).

## 2. Règles de rédaction

1. **Une exigence = un comportement vérifiable.** Pas de « le système doit
   être performant » ; « le premier rendu interactif doit intervenir en
   moins de 2 s sur une connexion 4G simulée ».
2. **Pas de condition implicite.** Si l'exigence ne s'applique que dans
   certaines conditions, la condition est écrite.
3. **Pas de renvoi au code.** Une exigence décrit un comportement, pas une
   implémentation. « La durée doit être recalculée depuis un horodatage
   absolu », pas « il faut utiliser `Date.now()` ».
4. **Pas d'exigence non testable.** Si aucun test ne peut la faire échouer,
   ce n'est pas une exigence.
5. **Le vocabulaire est celui du glossaire** (`00-VISION/04-glossaire.md`).
6. **Le français est la langue de l'interface et de la spécification.**

**DUC-V2-031.** Une exigence DOUT porter
sur un comportement unique et vérifiable.

**DUC-V2-032.** Une exigence dont l'application est
conditionnelle DOUT énoncer sa condition.

**DUC-V2-033.** Une exigence ne DOIT pas prescrire une
implémentation interne ; elle décrit un comportement observable.

**DUC-V2-034.** L'interface et la spécification DOIVENT être
rédigées en français.

## 3. Attribution des identifiants

Les identifiants sont attribués par **bandes réservées**. Chaque couche
normative dispose d'une plage de numéros ; les numéros libres d'une bande
sont des **réserves**, déclarées dans le registre, et ne sont jamais
réattribués.

| Couche | Bande |
|---|---|
| `00-VISION` | `001` → `060` |
| `10-ARBORESCENCE` | `061` → `090` |
| `20-MODELE-DONNEES` | `091` → `250` |
| `30-FONCTIONNEL` | `251` → `460` |
| `40-INTERFACE` | `461` → `540` |
| `50-CONTENU` | `541` → `620` |
| `60-TESTS` | `621` → `660` |
| `70-DEPLOIEMENT` | `661` → `720` |
| `90-TRACABILITE` | `721` → `760` |

**DUC-V2-035.** L'identifiant d'une exigence DOUT
appartenir à la bande réservée de sa couche, et le validateur ne DOIT
accepter aucune exigence hors bande.

**DUC-V2-036.** L'attribution d'un identifiant à une
nouvelle exigence ne DOUT modifier l'identifiant d'aucune exigence
existante.

**DUC-V2-037.** Les numéros libres de chaque
bande DOIVENT être déclarés comme réserves dans le registre, et ne DOIVENT
jamais être attribués à une autre exigence.

**DUC-V2-038.** L'attribution des identifiants DOIT
être réalisée par un outil, et non à la main.

## 4. Outillage

| Outil | Rôle |
|---|---|
| `SPEC/outils/valider_spec.py` | Valide la complétude et la cohérence du cahier des charges. Sort en code `0` si tout est conforme. |
| `SPEC/outils/construire_registre.py` | Régénère le registre canonique et la table de traçabilité à partir des documents. |
| `SPEC/outils/attribuer_identifiants.py` | Attribue les identifiants définitifs aux exigences, par bandes réservées. |
| `SPEC/outils/construire_cahier.py` | Consolide les documents du cahier en un fichier Markdown unique et téléchargeable, `CAHIER-DES-CHARGES-V2.md`. |

**DUC-V2-039.** Les outils de la spécification DOIVENT
être reproductibles : deux exécutions successives sur un dépôt inchangé
doivent produire des artefacts identiques.

**DUC-V2-040.** Le validateur DOUT sortir avec le code `0`
uniquement si l'ensemble des contrôles passe.

**DUC-V2-041.** Le validateur DOIT vérifier
au minimum : le format et la bande des identifiants, l'unicité des
définitions, la résolution de toutes les références, l'absence d'alias
orphelin, la couverture de traçabilité, la présence des artefacts
obligatoires et la couverture de l'arborescence.

## 5. Cycle de vie

| Étape | Condition de sortie |
|---|---|
| Rédaction | Toutes les couches sont écrites |
| Attribution | `attribuer_identifiants.py` attribue un identifiant à chaque exigence |
| Registre | `construire_registre.py` génère le registre et la table de traçabilité |
| Validation | `valider_spec.py` sort en code `0` |
| Consolidation | `construire_cahier.py` produit le fichier Markdown unique et téléchargeable |
| Recette | Les scénarios de `90-TRACABILITE/03-checklist-recette.md` sont validés |
| **Création du dépôt V2** | **Les six conditions ci-dessus sont réunies** |

**DUC-V2-042.** Le dépôt V2 ne DOUT pas être créé avant que
la validation de la spécification et la recette soient concluantes.

## 6. Ce que la spécification ne dit pas

- Elle ne dit pas **quel contenu** pédagogique est juste : le contenu est un
  jeu de données, sa production est spécifiée, pas son texte.
- Elle ne dit pas **comment** le code est écrit en détail : elle décrit des
  comportements et des structures de données.
- Elle ne décrit pas l'interface pixel par pixel : elle décrit le design
  system, les composants et les règles de composition.

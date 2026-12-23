# 04 — Glossaire et conventions de nommage

## 1. Vocabulaire métier

| Terme | Définition | À ne pas confondre avec |
|---|---|---|
| **Concours** | Un examen complet, identifié par un code (`ingenieur_application_energie`). Compose plusieurs épreuves. | Une épreuve |
| **Épreuve** | Une composition simulée : un plan de tirage, une durée, un nombre de questions. (`concours_blanc_global`, `revision_libre`, `concours_specialite_energie`) | Un mode d'interface |
| **Domaine** | Une matière disciplinaire de premier niveau (`mathematiques`, `electrotechnique`, `culture_generale`…). Rattachement obligatoire de toute question. | Un thème |
| **Thème** | Sous-domaine d'une discipline (`algebre`, `transformateurs`, `aes`…). | Un domaine |
| **Question** | Un QCM : énoncé, 4 propositions, réponse(s) correcte(s), explication. | Une session |
| **Session** | Une séance de travail du candidat : une liste de questions, des réponses, un score, une durée. | Une épreuve |
| **Mode** | Le vocabulaire d'interface (`standard`, `unidisciplinaire`, `entrainement`, `specialite`). En V2, un mode est **une façade** d'un plan d'épreuve. | Un plan d'épreuve |
| **Catalogue** | L'ensemble des questions livrées dans l'application. | La base cloud (qui ne contient pas les questions) |
| **Domaine en préparation** | Domaine déclaré dans une spécialité mais dont la banque compte moins de `seuil_par_cible` questions. | Un domaine absent |
| **Signalement** | Le retour d'un candidat sur une question jugée erronée. | Un bug |
| **Suivi de signalement** | L'historique des décisions administratives sur un signalement (statuts, notes). | Le signalement |
| **Couverture** | Le rapport entre questions déjà vues et total du catalogue. | Le score |
| **Série active** | Le nombre de jours consécutifs (finissant aujourd'hui ou hier) avec au moins une séance. | La couverture |
| **Leitner** | Le tri par répétition espacée : priorité aux questions jamais vues, puis au plus fort taux d'échec. | Le hasard |

## 2. Conventions d'identifiants

### 2.1 Identifiant de question

```
{PREFIXE}-{DOMAINE}-{NNNN}
```

| Partie | Règle | Exemples |
|---|---|---|
| `PREFIXE` | 3 à 6 majuscules, identifiant de la famille d'origine de la question | `FR`, `GEN`, `BUR`, `BIO`, `MAT`, `PHY`, `CHI`, `SVT`, `IAE` |
| `DOMAINE` | Slug du domaine V2, en majuscules et sans tiret | `ELEC`, `PV`, `MACH` |
| `NNNN` | 4 chiffres, séquentiel par couple (préfixe, domaine), à partir de 0001 | `0037` |

Exemples valides : `FR-ELEC-0037`, `IAE-ELEC-0001`, `GEN-MIXT-0512`.

**Règles :**
- L'identifiant est **immuable** : il n'est jamais réattribué, même si la
  question change de domaine.
- Un identifiant supprimé est **réservé** (jamais réutilisé).
- La casse est stricte.

**DUC-V2-027.** Tout identifiant de question DOUT respecter le
format `{PREFIXE}-{DOMAINE}-{NNNN}` et être unique dans le catalogue.

**DUC-V2-028.** Un identifiant retiré du catalogue DOUT être
marqué comme réservé dans `data/catalogue/reserved-ids.json`.

### 2.2 Identifiant de session locale

```
sess_{timestamp_ms}
```

Généré à la fin d'une session, jamais réutilisé. C'est la clé d'idempotence
de la synchronisation cloud.

### 2.3 Identifiant de lot de contenu

```
{CODE-DOMAINE}-{VERSION}
```

où `CODE-DOMAINE` est le préfixe de domaine (`ELEC`, `PV`…) et `VERSION` un
compteur à trois chiffres. Exemple : `ELEC-001.json`.

## 3. Conventions de nommage des fichiers

| Type | Règle | Exemple |
|---|---|---|
| Modules front | `kebab-case.js`, un module par domaine | `moteur-tirage.js` |
| Styles | `kebab-case.css`, un fichier par tranche | `tokens.css`, `composants.css` |
| Données de catalogue | `{domaine}.json` | `electrotechnique.json` |
| Plans d'épreuve | `{code-epreuve}.json` | `concours-blanc-global.json` |
| Schémas | `schema-{entite}.json` | `schema-question.json` |
| Tests | `test-{sujet}.test.js` | `test-tirage.test.js` |
| Scripts Python | `snake_case.py` | `valider_lot.py` |

## 4. Conventions de code

- **JavaScript** : modules ES, `const`/`let` uniquement, pas de `var`.
  Indentation 2 espaces, point-virgule obligatoire, guillemets simples.
- **Nommage** : français pour le domaine métier (le code est lu par une
  équipe francophone), anglais pour les primitives techniques standards
  (`fetch`, `JSON`, `Array`).
- **Pas de dépendance implicite** : une fonction qui utilise un élément du
  DOM le reçoit en paramètre.
- **Pas d'effet de bord au chargement d'un module** : l'initialisation est
  explicitement appelée.

## 5. Conventions de base de données

| Objet | Convention |
|---|---|
| Tables | `snake_case` au pluriel : `profiles`, `exam_sessions`, `question_reports`, `report_reviews` |
| Colonnes | `snake_case` |
| Clés primaires | `uuid` avec `gen_random_uuid()` |
| Horodatages | `timestamptz`, jamais `timestamp` |
| Énumérations | Contraintes `check` explicites, jamais type `enum` (migration difficile) |
| Index | Nommé `table_colonne_idx` |
| Politiques RLS | Nommées en anglais technique, remplacées par `drop policy if exists` avant création |

## 6. Unités et formats

| Donnée | Format |
|---|---|
| Dates de séance | ISO 8601 UTC avec millisecondes (`2026-10-13T08:15:22.441Z`) |
| Dates de création de question | `AAAA-MM-JJ` |
| Durées | Secondes entières en base, `mm:ss` à l'affichage |
| Scores | Entiers, ratio `score_total / total_questions` |
| Pourcentages | Entiers arrondis à l'affichage, ratio exact conservé en base |
| Tailles de fichier | Octets |
| Nombres affichés | `toLocaleString('fr-FR')` |

## 7. Pièges de langue française à connaître

- L'espace insécable avant `:` `;` `?` `!` `%` est obligatoire dans les
  chaînes françaises (U+202F ou U+00A0). Le code V1 l'utilise largement.
- Les guillemets français sont `« … »`.
- L'apostrophe typographique `’` est utilisée dans tout le texte d'interface.
- Les énoncés de questions sont en français courant, sans jargon inutile,
  avec les unités dans les formules (`230 V`, `5 kW`, `20 °C`).

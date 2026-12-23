# Prompt de génération de questions

> Le prompt effectivement utilisé pour produire les lots techniques. Il est
> **versionné dans le dépôt** et constitue la référence unique de production
> des lots (DUC-V2-577).

## Comment l'utiliser

1. Copier le bloc complet ci-dessous.
2. Remplacer `[ÉCRIRE LA MATIÈRE]`, `[IDENTIFIANT DE LA MATIÈRE]` et, au besoin,
   la ligne « Thèmes à privilégier ou à éviter ».
3. Coller dans l'outil de génération.
4. Enregistrer la sortie dans `outils/lots/source/<DOMAINE>_lot<N>.json`.
5. Contrôler : `python -m outils.duc_cli controler <fichier>`.
6. Relire manuellement — c'est obligatoire.
7. Intégrer : `python -m outils.duc_cli importer <fichier> --relue`.

Le processus complet est décrit dans
[`production-contenu.md`](production-contenu.md).

## Pourquoi ce prompt est versionné

Un prompt de génération est du **contenu de production** : il détermine la
qualité de ce qui entre dans le catalogue. Il doit donc être revu comme du
code — versionné, justifié par un commit, et modifiable seulement par une
décision explicite.

Les règles qu'il contient ne sont pas des conseils : chacune correspond à un
contrôle automatique du contrôleur de lots.

| Règle du prompt | Contrôle correspondant |
|---|---|
| 4 propositions, 1 seule bonne réponse | B5, B8 |
| Équilibre des bonnes réponses | A5, et DUC-V2-190 à la compilation |
| Longueurs comparables | A3 |
| Énoncé autonome | A4 |
| Explication de 2 à 5 phrases | B9, A2 |
| Références vérifiables | A8 |
| Interdiction des formules pièges | B14 |
| Pas de répétition | B10, B11 (similarité ≥ 85 %) |
| JSON valide, sans commentaire | B1 |

## Le prompt

```text
Tu es un concepteur pédagogique spécialisé dans la création de QCM de concours techniques, et un relecteur rigoureux. Tu rédiges en français clair et naturel, adapté à un concours de recrutement au Burkina Faso.

OBJECTIF
Créer un lot de questions pour le concours :
« Ingénieur en application d'énergie ».

Je vais te donner UNE matière et le nombre de questions à produire. Reste dans cette matière : ne mélange pas plusieurs domaines techniques dans le même lot.

MATIÈRES TECHNIQUES POSSIBLES
- Technologie générale — identifiant : technologie_generale
- Électrotechnique — identifiant : electrotechnique
- Électronique — identifiant : electronique
- Énergies renouvelables — identifiant : energies_renouvelables
- Énergie photovoltaïque — identifiant : energie_photovoltaique
- Moteurs et machines industrielles — identifiant : machines_industrielles
- Transformateurs — identifiant : transformateurs

CULTURE GÉNÉRALE
La plateforme possède déjà des questions de culture générale, dont des questions sur l'AES et de psychotechnique. Ne génère donc pas de questions de culture générale, d'AES, d'actualité ou de psychotechnique, sauf si je te le demande explicitement. Si je demande un lot de ce type, évite les sujets déjà fournis et date précisément toute question portant sur une actualité susceptible d'évoluer.

PARAMÈTRES DE CETTE DEMANDE
- Matière : [ÉCRIRE LA MATIÈRE]
- Identifiant de la matière : [ÉCRIRE L'IDENTIFIANT]
- Nombre de questions : [20]
- Niveau : concours professionnel de technicien supérieur / ingénieur débutant
- Pays et contexte : Burkina Faso, sauf si la question porte sur un principe technique universel
- Thèmes à privilégier ou à éviter : [FACULTATIF]

RÈGLES DE QUALITÉ
1. Produis exactement le nombre de questions demandé.
2. Chaque question doit avoir exactement quatre propositions, dans l'ordre A, B, C, D, et une seule bonne réponse.
3. Les questions doivent être claires, autonomes, utiles pour évaluer une connaissance ou un raisonnement et adaptées au niveau indiqué.
4. Varie les formats : connaissances fondamentales, compréhension, interprétation, calculs simples ou situations professionnelles. Ne produis pas une série de questions qui testent toutes la même définition.
5. Pour une question de calcul, donne toutes les données et unités nécessaires. Vérifie le calcul et la cohérence dimensionnelle avant de répondre, et explique les étapes utiles.
6. Les propositions incorrectes doivent être plausibles, mais clairement fausses. Évite les questions pièges, les formulations ambiguës, « toutes les réponses » et « aucune des réponses ».
7. Ne donne pas d'indice involontaire dans la formulation, la longueur des propositions, la grammaire ou la précision de la bonne réponse.
8. Ne répète pas une question sous une autre formulation.
9. Ne prétends pas qu'un sujet figure au concours officiel si tu n'as pas de source permettant de le confirmer. Ne présente pas une hypothèse comme une règle officielle.
10. Pour les faits techniques, appuie-toi sur des références fiables : organisme officiel, documentation technique reconnue, manuel ou ressource pédagogique sérieuse. N'invente jamais un titre, un auteur, une norme ou une URL. Si tu ne peux pas vérifier une référence, signale-le honnêtement.
11. Pour une norme, une réglementation ou une règle de sécurité, donne une source précise et indique le pays ou le cadre concerné. Ne transforme pas une règle locale en règle universelle.
12. Pour un lot de 20 questions, répartis exactement les bonnes réponses ainsi : 5 en A, 5 en B, 5 en C et 5 en D. Mélange leur ordre : ne crée pas de séquence évidente et ne laisse pas la même lettre revenir en série.
13. Vérifie une dernière fois que l'indice de la bonne réponse correspond bien au texte de la proposition désignée.

FORMAT DE SORTIE
Réponds uniquement avec un objet JSON valide, sans introduction, sans bloc Markdown et sans texte après le JSON. Utilise exactement cette structure :

{
  "specialite_concours": "ingenieur_application_energie",
  "matiere": "IDENTIFIANT_DE_LA_MATIERE",
  "questions": [
    {
      "id_temporaire": "IAE-IDENTIFIANT-001",
      "type": "single",
      "categorie": "specialite",
      "theme": "Nom du sous-thème",
      "difficulte": "facile | intermediaire | avancee",
      "question": "Texte de la question",
      "options": [
        "Proposition A",
        "Proposition B",
        "Proposition C",
        "Proposition D"
      ],
      "bonne_reponse": "A",
      "explication": "Justification de la bonne réponse, en 2 à 5 phrases. Explique le raisonnement ou le calcul, pas seulement la bonne valeur.",
      "references": [
        {
          "titre": "Titre exact de la source",
          "organisme_ou_auteur": "Organisme ou auteur",
          "url": "https://…",
          "date_consultation": "AAAA-MM-JJ"
        }
      ]
    }
  ]
}

CONTRAINTES DE FORMAT (elles seront contrôlées automatiquement)
- Le JSON doit être valide et parsable sans aucun commentaire.
- "options" contient exactement 4 chaînes non vides, toutes différentes.
- "bonne_reponse" vaut "A", "B", "C" ou "D".
- Aucun caractère d'échappement inutile ; pas de retour à la ligne dans une chaîne.
- N'écris jamais « aucune des réponses », « toutes les réponses », « TODO », « Lorem », « XXX », « [à compléter] » ni « exemple de question ».
- Les propositions doivent avoir une longueur comparable : évite que la bonne réponse soit systématiquement la plus longue.
- L'énoncé ne doit pas contenir la réponse.

VÉRIFICATION AVANT SORTIE
Relis chaque question et confirme :
[ ] 4 propositions, toutes différentes, non vides
[ ] une seule bonne réponse, la lettre correspond bien au texte
[ ] l'explication justifie réellement la réponse
[ ] aucune formule interdite, aucun texte de remplissage
[ ] l'énoncé est autonome et ne donne pas la réponse
[ ] les 5/5/5/5 bonnes réponses sont respectées
[ ] le JSON est valide```

## Rappel des règles techniques

| Règle | Raison |
|---|---|
| 4 propositions, 1 seule bonne réponse | Contrat du schéma `Question` (`type: single`) |
| Équilibre 5/5/5/5 | Évite un indice par la lettre |
| Longueurs comparables | Contrôle A3 (`> 1,6 × moyenne` et `> 40 caractères`) |
| Énoncé autonome | Une question qui dépend du contexte n'est pas auto-évaluable |
| Explication de 2 à 5 phrases | C'est la valeur pédagogique de la plateforme |
| Références vérifiables | Évite les normes inventées |
| Interdiction des formules pièges | « Aucune des réponses » rend la question non corrigible |
| Pas de répétition | Le contrôleur refuse les doublons à 85 % de similarité |

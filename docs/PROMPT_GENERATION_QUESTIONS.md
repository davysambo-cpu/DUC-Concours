# Prompt de génération de questions — parcours énergie

Ce prompt est destiné à l'outil de génération de votre choix (assistant
d'IA, autre plateforme). Il produit un fichier JSON que l'on ramène ensuite
dans le dépôt pour contrôle et intégration.

**À utiliser une matière à la fois, par lots de 20 questions.**

---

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
La plateforme possède déjà des questions de culture générale, dont des questions sur l’AES et de psychotechnique. Ne génère donc pas de questions de culture générale, d’AES, d’actualité ou de psychotechnique, sauf si je te le demande explicitement. Si je demande un lot de ce type, évite les sujets déjà fournis et date précisément toute question portant sur une actualité susceptible d’évoluer.

PARAMÈTRES DE CETTE DEMANDE
- Matière : [ÉCRIRE LA MATIÈRE]
- Identifiant de la matière : [ÉCRIRE L'IDENTIFIANT]
- Nombre de questions : [20]
- Niveau : concours professionnel de technicien supérieur / ingénieur débutant
- Pays et contexte : Burkina Faso, sauf si la question porte sur un principe technique universel
- Thèmes à privilégier ou à éviter : [FACULTATIF]

RÈGLES DE QUALITÉ
1. Produis exactement le nombre de questions demandé.
2. Chaque question doit avoir exactement quatre propositions, dans l’ordre A, B, C, D, et une seule bonne réponse.
3. Les questions doivent être claires, autonomes, utiles pour évaluer une connaissance ou un raisonnement et adaptées au niveau indiqué.
4. Varie les formats : connaissances fondamentales, compréhension, interprétation, calculs simples ou situations professionnelles. Ne produis pas une série de questions qui testent toutes la même définition.
5. Pour une question de calcul, donne toutes les données et unités nécessaires. Vérifie le calcul et la cohérence dimensionnelle avant de répondre, et explique les étapes utiles.
6. Les propositions incorrectes doivent être plausibles, mais clairement fausses. Évite les questions pièges, les formulations ambiguës, « toutes les réponses » et « aucune des réponses ».
7. Ne donne pas d’indice involontaire dans la formulation, la longueur des propositions, la grammaire ou la précision de la bonne réponse.
8. Ne répète pas une question sous une autre formulation.
9. Ne prétends pas qu’un sujet figure au concours officiel si tu n’as pas de source permettant de le confirmer. Ne présente pas une hypothèse comme une règle officielle.
10. Pour les faits techniques, appuie-toi sur des références fiables : organisme officiel, documentation technique reconnue, manuel ou ressource pédagogique sérieuse. N’invente jamais un titre, un auteur, une norme ou une URL. Si tu ne peux pas vérifier une référence, signale-le honnêtement.
11. Pour une norme, une réglementation ou une règle de sécurité, donne une source précise et indique le pays ou le cadre concerné. Ne transforme pas une règle locale en règle universelle.
12. Pour un lot de 20 questions, répartis exactement les bonnes réponses ainsi : 5 en A, 5 en B, 5 en C et 5 en D. Mélange leur ordre : ne crée pas de séquence évidente et ne laisse pas la même lettre revenir en série.
13. Vérifie une dernière fois que l’indice de la bonne réponse correspond bien au texte de la proposition désignée.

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
      "bonne_reponse": 0,
      "explication": "Pourquoi cette réponse est correcte. Explique le raisonnement ou le calcul si nécessaire.",
      "references": [
        {
          "titre": "Titre exact de la source",
          "organisme_ou_auteur": "Organisme ou auteur",
          "url": "URL précise si elle a pu être vérifiée",
          "date_consultation": "AAAA-MM-JJ"
        }
      ]
    }
  ]
}

IMPORTANT POUR LE CHAMP « bonne_reponse »
Il s’agit d’un indice commençant à zéro :
- 0 = proposition A
- 1 = proposition B
- 2 = proposition C
- 3 = proposition D

Avant de rendre le JSON, vérifie :
- qu’il contient exactement le nombre demandé de questions ;
- qu’il est syntaxiquement valide ;
- que chaque question a quatre propositions ;
- qu’il y a exactement une bonne réponse par question ;
- que les indices des bonnes réponses sont équilibrés comme demandé ;
- que les explications et les références correspondent vraiment aux questions.
```

---

## Exemple de paramètres

```text
Matière : Électrotechnique
Identifiant de la matière : electrotechnique
Nombre de questions : 20
Thèmes à privilégier ou à éviter : loi d'Ohm, puissance, courant alternatif et triphasé. Évite les questions spécialisées sur les panneaux photovoltaïques et les transformateurs.
```

## Exemple de référence attendue

```json
{
  "titre": "Guide de l'installation électrique 2010, chapitre E",
  "organisme_ou_auteur": "Schneider Electric",
  "url": "https://fr.electrical-installation.org/frw/images/4/4f/GIE_chap_E-2010_1.pdf",
  "date_consultation": "2026-10-13"
}
```

## Après génération

1. Enregistrer le JSON dans `lots_energie/<matiere>_lot<N>.json`.
2. Contrôler : `python3 importer_questions_energie.py lots_energie/<matiere>_lot<N>.json`
3. Si le rapport est propre, intégrer :
   `python3 importer_questions_energie.py lots_energie/<matiere>_lot<N>.json --appliquer`
4. Relire les questions retenues dans `donnees_validees/<matiere>.json`.
5. Faire la pull request avec le catalogue mis à jour.

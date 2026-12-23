# 03 — Tirage et composition des épreuves

## 1. Principe

Le tirage est un **processus pur** :

```
composerEpreuve(catalogue, plan, statistiques, aleatoire) → liste de questions
```

Il ne lit pas le DOM, n'écrit rien, ne lève pas d'erreur pour un domaine
insuffisant (il signale l'insuffisance dans son résultat). Cette pureté le
rend testable.

**DUC-V2-287.** Le moteur de tirage DOIT être une fonction pure,
sans effet de bord, paramétrable par une source d'aléatoire.

## 2. Algorithme

```
composerEpreuve(catalogue, plan, stats, aleatoire) :

  1. eligible ← catalogue.filter(q => q.statut === 'publie')
  2. resultat  ← []

  3. Pour chaque section du plan, dans l'ordre :
       a. bankes ← eligible.filter(q => q ∈ section.cibles)
       b. Si bankes.length < section.seuil_activation :
            → section ignorée, deficit += quota
            → continuation
       c. quotas ← repartition(section, bankes)
       d. Pour chaque banque (triée par un ordre stable) :
            lot ← melanger(bankes, aleatoire).slice(0, quotas[banque])
            resultat.push(...lot)

  4. culture générale :
       a. Si plan.culture_generale.quota > 0 :
            themes ← plan.culture_generale.themes_prioritaires
            tour ← 0
            tant que resultat_culture.length < quota et tour < 1000 :
                pour chaque theme de themes (dans l'ordre) :
                    si resultat_culture.length ≥ quota : sortir
                    reservoir ← melanger(bankes[theme], aleatoire)
                    si reservoir.length > tour :
                        resultat_culture.push(reservoir[tour])
                tour ← tour + 1
            b. Si insuffisant : compléter par themes_complementaires
            c. Si toujours insuffisant : signaler un déficit

  5. resultat ← melanger(resultat, aleatoire)
  6. Pour chaque question : melanger ses propositions et recalculer les index
  7. Retourner {
       questions   : resultat,
       composition : { par_domaine, par_theme, deficit, couvert }
     }
```

**DUC-V2-288.** Le tirage doit produire un **rapport de
composition** indiquant le nombre de questions effectivement tirées par
domaine et par thème, et le déficit éventuel.

**DUC-V2-289.** Si le déficit est supérieur à zéro, l'épreuve
ne DOIT PAS être proposée au candidat ; un message explicite doit indiquer ce
qui manque.

## 3. Répartition des quotas

### 3.1 `repartition: "proportionnelle"`

```
quota(banque) = max(1, min(|banque|, round(quota_section × |banque| / total_disponible)))
```

C'est exactement l'algorithme de la V1 (fonction
`selectionnerQuestionsConcoursSpecialite`), conservé à l'identique.

**DUC-V2-290.** La répartition proportionnelle DOUT
utiliser la formule `max(1, min(disponibles, round(quota × disponibles /
total_disponible)))`.

### 3.2 Ajustement au quota exact

Après la répartition proportionnelle, un écart peut subsister entre la somme
des quotas et le quota de la section. Boucle d'ajustement, identique à la V1 :

```
ecart ← quota_section − somme(quotas)
tant que ecart ≠ 0 et qu'il existe une banque ajustable :
    si ecart > 0 :
        cibles ← banques dont quota < disponibles
        choisir celle qui a le plus grand excédent (disponibles − quota)
        quota += 1 ; ecart −= 1
    sinon :
        cibles ← banques dont quota > 1
        choisir celle qui a le plus grand quota
        quota −= 1 ; ecart += 1
```

**DUC-V2-291.** L'ajustement DOUT garantir que la somme des
quotas par section est exactement égale au quota de la section, dès que le
total disponible le permet.

### 3.3 `repartition: "egale"`

Chaque banque reçoit le même quota : `floor(quota_section / nb_banques)`, le
reste étant distribué aux premières banques (ordre stable).

### 3.4 `repartition: "ordre"`

Les banques sont traitées par `priorite` croissante. Une banque dont la
source est épuisée cède son quota à la suivante.

**DUC-V2-292.** Les trois modes de répartition DOIVENT
être implémentés et testés.

## 4. Mélange des propositions

La V1 procède ainsi (fonction `melangerOptionsQuestion`) :

```
1. Construire optionsAvecStatut = options.map((texte, idx) => ({ texte, estCorrecte: bonnes.includes(idx) }))
2. Mélanger optionsAvecStatut par Fisher-Yates
3. Recalculer les nouveaux index corrects
4. Réencoder en Base64
```

**La V2 conserve la logique mais stocke la forme source**, c'est-à-dire
l'objet `{ options: string[], reponses_correctes: number[] }` **en clair**,
sans réencodage Base64. L'encodage n'a lieu qu'à la **publication** du
catalogue.

**Conséquence** : au moment du tirage, la réponse correcte est en clair en
mémoire — c'est déjà le cas en V1, qui décode puis réencode. Aucun
changement de sécurité (il n'y en avait pas), mais une simplification réelle
du code.

**DUC-V2-293.** Le mélange des propositions DOUT
recalculer les index des bonnes réponses après permutation.

**DUC-V2-294.** Une question `multiple` DOUT
conserver l'ensemble de ses bonnes réponses après permutation, et l'ordre des
propositions ne doit pas changer la justesse.

**DUC-V2-295.** Le tirage DOUT produire des questions
**distinctes** : aucune identique ne peut apparaître deux fois dans une même
épreuve.

## 5. Culture générale en alternance

La V1 tire la culture générale en **round-robin** sur les catégories
prioritaires, pour qu'aucune ne monopolise le quota :

```
sources = ['aes', 'psychotechnique', 'actualite']
tour 0 : aes[0], psychotechnique[0], actualite[0]
tour 1 : aes[1], psychotechnique[1], actualite[1]
…
```

Complété par la catégorie `culture_generale` si le quota n'est pas atteint.

**V2.** Le mécanisme est identique, mais les catégories deviennent des
**thèmes** du domaine `culture_generale` :

```json
"culture_generale": {
  "quota": 20,
  "themes_prioritaires": ["aes", "psychotechnique", "actualite"],
  "themes_complementaires": ["logique", "histoire"]
}
```

**DUC-V2-296.** Le tirage de la culture générale DOUT
alterner entre les thèmes prioritaires, afin qu'aucun thème ne dépasse 40 %
du quota.

**DUC-V2-297.** Le tirage de la culture générale DOUT
compléter par les thèmes complémentaires si les thèmes prioritaires sont
insuffisants.

**DUC-V2-298.** Si le quota de culture générale reste
impossible à satisfaire, l'épreuve DOUT être refusée avec un message nommant
le nombre de questions manquantes.

## 6. Ordre des questions

Fisher-Yates sur la liste complète après constitution des quotas.

**DUC-V2-299.** L'ordre des questions DOUT être tiré
aléatoirement à chaque lancement d'épreuve.

**DUC-V2-300.** Deux lancements successifs de la même
épreuve sur le même catalogue ne DOIVENT pas produire le même ordre, sauf si la
source d'aléatoire est explicitement injectée (cas de test).

## 7. Source d'aléatoire injectable

Le moteur reçoit un objet `aleatoire` :

```js
export const aleatoireParDefaut = {
  entier(max) { return Math.floor(Math.random() * max); }
};

export function creerAleatoireDeterministe(graine) {
  // Générateur congruentiel simple, reproductible.
}
```

**DUC-V2-301.** Le moteur de tirage DOUT accepter une
source d'aléatoire injectable, afin que les tests soient reproductibles.

**DUC-V2-302.** Un tirage avec source déterministe DOUT
produire exactement la même liste de questions à chaque exécution.

## 8. Filtre de publication

Seules les questions `statut === 'publie'` sont tirables.

**DUC-V2-303.** Le moteur de tirage DOUT exclure
toute question dont le `statut` n'est pas `publie`.

## 9. Interface avec le catalogue local

```js
export async function chargerCataloguePourEpreuve() {
  return await db.questions.where('statut').equals('publie').toArray();
}
```

**DUC-V2-304.** Le tirage DOUT s'appuyer sur le
catalogue local (IndexedDB), jamais sur un appel réseau.

## 10. Rapport de composition

```js
{
  "epreuve_id": "concours-specialite-energie",
  "total_tire": 60,
  "total_attendu": 60,
  "deficit": 0,
  "par_domaine": { "electrotechnique": 20, "electronique": 0 },
  "par_theme": { "aes": 8, "psychotechnique": 7, "actualite": 5 },
  "couvert": true
}
```

**DUC-V2-305.** Le rapport de composition DOUT être
journalisé (console + journal applicatif) à chaque lancement d'épreuve.

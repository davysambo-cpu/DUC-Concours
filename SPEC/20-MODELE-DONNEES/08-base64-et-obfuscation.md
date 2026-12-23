# 08 — Encodage Base64 et obfuscation

## 1. Pourquoi cette couche existe

La V1 encode en Base64 les champs `reponses_correctes` et `explication` du
catalogue livré. L'objectif affiché est de « sécuriser contre la triche F12 ».

**Ce n'est pas une sécurité.** Base64 est un encodage, pas un chiffrement :
n'importe quel outil le décode en une ligne. Le candidat qui ouvre les
outils de développement voit les bonnes réponses en clair.

**Décision V2.** La V2 **conserve** l'encodage Base64 dans le format livré,
pour deux raisons :

1. **Compatibilité** : le format du catalogue reste celui de la V1 ; le
   contrôleur de lot, le pipeline et les outils tiers continuent de
   fonctionner.
2. **Coût nul** : la charge de décodage est faite une seule fois, au
   chargement, et le catalogue est stocké décodé en local
   (`05-base-locale-dexie.md` §2.1).

Ce qui change : la V2 **dit** ce que fait cet encodage, au lieu de le
présenter comme une protection. La documentation n'appelle plus
« sécurisation » mais « obfuscation légère ».

**DUC-V2-162.** Le catalogue livré DOUT encoder en Base64
les champs `reponses_correctes` et `explication`, et les décoder au
chargement.

**DUC-V2-163.** La documentation DOUT présenter cet encodage
comme une obfuscation sans valeur de sécurité.

**DUC-V2-164.** Aucune donnée personnelle ne doit
résider dans un fichier encodé de cette manière : l'encodage ne remplace pas
un contrôle d'accès.

## 2. Format exact

### 2.1 Encodage

```
reponses_correctes : number[]  →  JSON UTF-8  →  Base64 (standard, avec padding)
explication        : string    →  UTF-8        →  Base64 (standard, avec padding)
```

L'encodage produit des caractères `A-Z a-z 0-9 + / =` uniquement.

### 2.2 Exemple de forme

Source :

```json
{
  "reponses_correctes": [0, 2],
  "explication": "La vitesse de synchronisme est ns = f × p."
}
```

Livré :

```json
{
  "reponses_correctes": "<Base64 de [0,2]>",
  "explication": "<Base64 de la phrase>"
}
```

> **Attention — exemple illustratif.** Les valeurs Base64 ci-dessus sont
> données à titre de forme. L'implémentation de référence doit produire le
> Base64 standard du JSON UTF-8 réel ; un test de non-régression compare le
> résultat à `base64.b64encode(json.dumps(...).encode('utf-8'))` côté Python.

### 2.3 Décodage

```
Base64 → chaîne UTF-8 → JSON.parse (pour reponses_correctes)
Base64 → chaîne UTF-8 (pour explication)
```

**DUC-V2-165.** Le décodage DOUT être tolerant : un
caractère Base64 invalide ou un padding absent ne doit pas faire échouer le
chargement entier du catalogue.

**DUC-V2-166.** Un décodage en échec doit produire une
question marquée `statut = 'suspendue'` et non une exception qui bloque
l'application.

## 3. Ce qui n'est PAS encodé

| Champ | Encodé ? | Raison |
|---|---|---|
| `id` | non | Doit être lisible pour le débogage et les signalements |
| `domaine`, `theme` | non | Filtres et statistiques |
| `question` | non | Doit être indexable et affichable |
| `options` | non | Affichage ; la bonne réponse ne se déduit pas d'elles |
| `type` | non | Nécessaire au rendu |
| `version`, `statut`, dates | non | Traçabilité |
| `reponses_correctes` | **oui** | C'est la réponse |
| `explication` | **oui** | C'est la justification |
| `references` | non | Sources publiques, pas de secrets |
| `difficulte` | non | Métadonnée pédagogique |

**DUC-V2-167.** Seuls `reponses_correctes` et `explication`
doivent être encodés dans le format livré.

## 4. Implémentation de référence

### 4.1 Encodeur JavaScript (pipeline, côté build)

```js
export function encoderBase64(valeur) {
  const texte = typeof valeur === 'string'
    ? valeur
    : JSON.stringify(valeur);
  const octets = new TextEncoder().encode(texte);
  let binaire = '';
  for (const octet of octets) binaire += String.fromCharCode(octet);
  return btoa(binaire);
}
```

`btoa` ne fonctionne qu'avec des chaînes Latin-1 ; l'usage de `TextEncoder`
et le passage par `Uint8Array` est **obligatoire** pour l'UTF-8 (accents,
œ, « », ², °…).

**DUC-V2-168.** L'encodage UTF-8 DOUT passer par
`TextEncoder`, jamais par `unescape(encodeURIComponent(...))`.

### 4.2 Décodeur JavaScript (runtime)

```js
export function decoderBase64(texte) {
  try {
    const normalise = texte.replace(/-/g, '+').replace(/_/g, '/');
    const binaire = atob(normalise);
    const octets = Uint8Array.from(binaire, c => c.charCodeAt(0));
    return new TextDecoder('utf-8').decode(octets);
  } catch {
    return null;
  }
}
```

**DUC-V2-169.** Le décodeur DOUT accepter les variantes
URL-safe (`-`/`_`) par tolérance, tout en émettant le format standard.

### 4.3 Encodeur Python (pipeline)

```python
import base64, json

def encoder_base64(valeur):
    if isinstance(valeur, (list, dict)):
        texte = json.dumps(valeur, ensure_ascii=False, separators=(',', ':'))
    else:
        texte = str(valeur)
    return base64.b64encode(texte.encode('utf-8')).decode('utf-8')
```

**Écart critique avec la V1.** La V1 utilise
`json.dumps(..., ensure_ascii=False)` **avec les séparateurs par défaut**
(`, ` et `: `), c'est-à-dire des espaces après les deux-points. Le décodeur
JavaScript ne s'en soucie pas, mais une comparaison de chaînes entre le
catalogue V1 et le catalogue V2 ne doit pas être faite sur la valeur encodée
brute.

**DUC-V2-170.** Le pipeline DOUT produire un Base64
déterministe, reproductible bit à bit entre deux exécutions sur la même
entrée.

**DUC-V2-171.** Un test de non-régression DOUT vérifier
que l'encodeur JavaScript et l'encodeur Python produisent la **même chaîne**
pour un jeu d'échantillon.

## 5. Ce que l'obfuscation ne protège pas

| Menace | Protégée ? | Commentaire |
|---|---|---|
| Candidat qui ouvre le code source | Non | Base64 est réversible en une commande |
| Candidat qui automate les réponses | Non | Aucun mécanisme anti-triche n'est prévu |
| Extraction massive du catalogue | Non | Le catalogue est public par nature |
| Divulgation d'explications | Non | L'explication est meant to be lue |
| Falsification des statistiques côté client | **Oui** | Les statistiques locales sont indicatives, pas une garantie d'intégrité |

**DUC-V2-172.** Aucune fonctionnalité de la V2 ne doit
reposer sur l'obfuscation pour garantir une intégrité ou un secret.

**DUC-V2-173.** Les scores affichés au candidat DOIVENT
être présentés comme des indicateurs d'apprentissage, jamais comme une
attestation d'intégrité.

## 6. Signature du catalogue

Pour détecter la modification du catalogue livré, le manifeste porte une
empreinte par domaine.

```json
{
  "domaine": "electrotechnique",
  "nombre": 20,
  "empreinte": "sha256:1f3a…"
}
```

Calculée sur le **contenu décodé** canonique de la question, sérialisé en JSON
avec les clés triées et un séparateur compact. Cela permet de comparer des
domaines entre versions sans dépendre de l'ordre des clés.

**DUC-V2-174.** L'empreinte d'un domaine DOUT
être calculée sur le contenu décodé canonique, et non sur le fichier livré.

**DUC-V2-175.** Le manifeste DOUT permettre de
détecter un domaine modifié sans recharger le catalogue entier.

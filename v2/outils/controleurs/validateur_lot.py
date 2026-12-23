#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
validateur_lot.py — Règles métier d'un lot de questions entrant.

Ce module est aussi le porteur des constantes partagées de la chaîne de
contenu : liste canonique des domaines, table des thèmes, normalisation du
texte, encodage Base64. Les autres modules de `outils/` s'y réfèrent pour
ne pas maintenir deux définitions concurrentes.

Deux niveaux de contrôle :

  * **bloquant** — la compilation échoue si l'erreur est présente ;
  * **avertissement** — l'erreur est listée dans le rapport, sans faire
    échouer la compilation.

Les règles sont celles de `SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md`,
§6 « Contrôles de qualité à la compilation ».
"""

from __future__ import annotations

import base64
import binascii
import collections
import datetime
import json
import re
import unicodedata
from typing import Any, Iterable

# ---------------------------------------------------------------------------
# Domaines canoniques
# ---------------------------------------------------------------------------
#
# `code` est le fragment utilisé dans les identifiants `{PREFIXE}-{CODE}-{NNNN}`.
# `slug` est dérivé du domaine par la règle normative
# `slug = domaine.replace('_', '-')` ; `fichier` vaut `slug + '.json'`.

DOMAINES: list[dict[str, Any]] = [
    {"domaine": "mathematiques", "code": "MATH", "libelle": "Mathématiques"},
    {"domaine": "physique", "code": "PHYS", "libelle": "Physique"},
    {"domaine": "chimie", "code": "CHIM", "libelle": "Chimie"},
    {"domaine": "biologie", "code": "BIOL", "libelle": "Biologie"},
    {"domaine": "svt", "code": "SVT", "libelle": "Sciences de la vie et de la Terre"},
    {"domaine": "culture_generale", "code": "CULT", "libelle": "Culture générale"},
    {"domaine": "burkina_faso", "code": "BFA", "libelle": "Burkina Faso"},
    {"domaine": "questions_mixtes", "code": "MIXT", "libelle": "Questions mixtes"},
    {"domaine": "technologie_generale", "code": "TECH", "libelle": "Technologie générale"},
    {"domaine": "electrotechnique", "code": "ELEC", "libelle": "Électrotechnique"},
    {"domaine": "electronique", "code": "ELTO", "libelle": "Électronique"},
    {"domaine": "energies_renouvelables", "code": "ENRG", "libelle": "Énergies renouvelables"},
    {"domaine": "energie_photovoltaique", "code": "PHVT", "libelle": "Énergie photovoltaïque"},
    {"domaine": "machines_industrielles", "code": "MACH", "libelle": "Machines industrielles"},
    {"domaine": "transformateurs", "code": "TRAN", "libelle": "Transformateurs"},
]

DOMAINES_PAR_NOM = {d["domaine"]: d for d in DOMAINES}
NOMS_DOMAINES = [d["domaine"] for d in DOMAINES]

#: Domaines du parcours « Ingénieur en application de l'énergie ».
DOMAINES_PARCOURS_ENERGIE = [
    "technologie_generale",
    "electrotechnique",
    "electronique",
    "energies_renouvelables",
    "energie_photovoltaique",
    "machines_industrielles",
    "transformateurs",
]


def slug(domaine: str) -> str:
    """Règle normative : `slug = domaine.replace('_', '-')`."""
    return domaine.replace("_", "-")


def fichier(domaine: str) -> str:
    """Règle normative : `fichier = slug + '.json'`."""
    return slug(domaine) + ".json"


def domaine_de_fichier(nom_fichier: str) -> str:
    """Règle inverse : `fichier.removesuffix('.json').replace('-', '_')`."""
    return nom_fichier.removesuffix(".json").replace("-", "_")


# ---------------------------------------------------------------------------
# Thèmes
# ---------------------------------------------------------------------------
#
# La V1 portait deux axes non orthogonaux (`matiere` et `categorie`). La V2
# n'a qu'une hiérarchie : domaine → thème → question. La table ci-dessous est
# la table de correspondance des libellés de thèmes ; elle est versionnée
# avec le catalogue, dans `data/migrations/table-correspondance-v1-v2.json`.

THEMES: dict[str, str] = {
    "acide_base": "Acides et bases",
    "acoustique": "Acoustique",
    "actualite": "Actualité",
    "aes": "Analyse économique et sociale",
    "algebre": "Algèbre",
    "algebre_lineaire": "Algèbre linéaire",
    "analyse": "Analyse",
    "analyse_complexe": "Analyse complexe",
    "analytique": "Méthodes analytiques",
    "animal": "Règne animal",
    "arithmetique": "Arithmétique",
    "atomique": "Physique atomique",
    "atomistique": "Atomistique",
    "biochimie": "Biochimie",
    "botanique": "Botanique",
    "cellulaire": "Biologie cellulaire",
    "cellule": "La cellule",
    "cinetique": "Cinétique chimique",
    "complexes": "Nombres complexes",
    "coordination": "Complexes de coordination",
    "cristallographie": "Cristallographie",
    "culture_generale": "Culture générale",
    "ecologie": "Écologie",
    "electricite": "Électricité",
    "electrochimie": "Électrochimie",
    "electromagnetisme": "Électromagnétisme",
    "endocrinologie": "Endocrinologie",
    "equations_differentielles": "Équations différentielles",
    "equilibre": "Équilibre chimique",
    "evolution": "Évolution",
    "fluides": "Fluides",
    "gaz": "Les gaz",
    "general": "Questions mixtes",
    "genetique": "Génétique",
    "geographie_bf": "Géographie du Burkina Faso",
    "geologie": "Géologie",
    "geometrie": "Géométrie",
    "histoire": "Histoire",
    "histoire_bf": "Histoire du Burkina Faso",
    "humaine": "Corps humain",
    "institutions": "Institutions",
    "institutions_bf": "Institutions du Burkina Faso",
    "integration": "Intégration",
    "liaison": "Liaisons chimiques",
    "logique": "Logique et raisonnement",
    "magnetisme": "Magnétisme",
    "materiaux": "Matériaux",
    "matrices": "Matrices",
    "mecanique": "Mécanique",
    "mecanique_point": "Mécanique du point",
    "mecanique_quantique": "Mécanique quantique",
    "mecanique_solide": "Mécanique des solides",
    "microbiologie": "Microbiologie",
    "minerale": "Chimie minérale",
    "moleculaire": "Biologie moléculaire",
    "neurologie": "Neurologie",
    "nucleaire": "Physique nucléaire",
    "ondes": "Ondes",
    "optique": "Optique",
    "organique": "Chimie organique",
    "pedologie": "Pédologie",
    "polymeres": "Polymères",
    "probabilites": "Probabilités",
    "psychotechnique": "Psychotechnique",
    "quantique": "Mécanique quantique",
    "radioactivite": "Radioactivité",
    "reactions": "Réactions chimiques",
    "redox": "Oxydoréduction",
    "relativite": "Relativité",
    "securite": "Sécurité en laboratoire",
    "series": "Séries",
    "solubilite": "Solubilité",
    "solutions": "Solutions",
    "specialite": "Questions de spécialité",
    "statique_fluides": "Statique des fluides",
    "thermochimie": "Thermochimie",
    "thermodynamique": "Thermodynamique",
    "topologie": "Topologie",
    "trigonometrie": "Trigonométrie",
    "vegetale": "Végétale",
    "zoologie": "Zoologie",
}


def theme_de_categorie(categorie: str) -> str:
    """Libellé de thème correspondant à une catégorie V1."""
    return THEMES.get(categorie, categorie.replace("_", " ").capitalize())


# ---------------------------------------------------------------------------
# Normalisation du texte
# ---------------------------------------------------------------------------

RE_MOJIBAKE = re.compile(r"[ÂÃ][\x80-\xbf\u0080-\u00bf]")


def corriger_mojibake(texte: str) -> str:
    """Répare un texte décodé deux fois en UTF-8 (mojibake latin-1).

    `ftfy` est utilisé quand il est installé ; sinon, une réparation
    équivalente est appliquée localement, pour que la chaîne fonctionne
    sans réseau.
    """
    try:  # pragma: no cover - dépend de l'environnement
        import ftfy  # type: ignore

        return ftfy.fix_text(texte)
    except Exception:
        pass
    for _ in range(2):
        try:
            candidat = texte.encode("latin-1").decode("utf-8")
        except (UnicodeEncodeError, UnicodeDecodeError):
            break
        if candidat == texte:
            break
        texte = candidat
    return texte


def normaliser(texte: str) -> str:
    """Forme de comparaison : sans accents, sans casse, ponctuation réduite."""
    decompose = unicodedata.normalize("NFKD", texte)
    sans_accent = "".join(c for c in decompose if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", " ", sans_accent.lower()).strip()


def texte_sans_ponctuation(texte: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s]", " ", texte, flags=re.UNICODE)).strip()


# ---------------------------------------------------------------------------
# Base64
# ---------------------------------------------------------------------------


def encoder_base64(texte: str) -> str:
    """Encode en Base64 standard (UTF-8)."""
    return base64.b64encode(texte.encode("utf-8")).decode("ascii")


def decoder_question(question: dict[str, Any]) -> dict[str, Any]:
    """Décode les deux champs encodés d'une question livrée.

    En cas de valeur illisible, le champ prend la marqueur
    `<<NON DÉCODABLE>>` : la question est alors signalée, jamais perdue.
    """
    copie = dict(question)
    corrects = copie.get("reponses_correctes")
    if isinstance(corrects, str):
        try:
            copie["reponses_correctes"] = json.loads(decoder_base64(corrects))
        except (ValueError, json.JSONDecodeError, TypeError):
            copie["reponses_correctes"] = "<<NON DÉCODABLE>>"
    explication = copie.get("explication")
    if isinstance(explication, str):
        try:
            copie["explication"] = decoder_base64(explication)
        except (ValueError, TypeError):
            copie["explication"] = "<<NON DÉCODABLE>>"
    return copie


def decoder_base64(valeur: str) -> str:
    """Décode une valeur Base64 standard en UTF-8.

    Lève `ValueError` si la valeur n'est pas du Base64 valide ou si le
    résultat n'est pas de l'UTF-8 valide.
    """
    try:
        brut = base64.b64decode(valeur, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise ValueError(f"valeur Base64 invalide : {exc}") from exc
    try:
        return brut.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise ValueError(f"Base64 non décodable en UTF-8 : {exc}") from exc


# ---------------------------------------------------------------------------
# Contrôles métier
# ---------------------------------------------------------------------------

RE_IDENTIFIANT = re.compile(r"^[A-Z]{3,6}-[A-Z0-9]{2,12}-[0-9]{4}$")
# DUC-V2-190 : écart maximal entre l'indice de bonne réponse le plus et le
# moins fréquent, pour 1 000 questions.
ECART_PAR_MILLE = 1
# A5 : écart maximal toléré à l'échelle d'un lot (1 pour 20 questions).
ECART_PAR_LOT = 1 / 20
RE_DATE = re.compile(r"^[0-9]{4}-[0-9]{2}-[0-9]{2}$")

LONGUEUR_EXPLICATION_MIN = 25
LONGUEUR_QUESTION_MIN = 20
NB_OPTIONS = 4
ECART_ANSWERES_MAX_PAR_MILLE = 1

# Motifs interdits (SPEC/50-CONTENU/03-regles-validation.md §2.2) :
# libellé, expression régulière, cible.
MOTIFS_INTERDITS = (
    (
        "formule « aucune des réponses »",
        re.compile(r"aucune des (réponses|propositions)", re.IGNORECASE),
        "énoncé",
    ),
    (
        "formule « toutes les réponses »",
        re.compile(
            r"toutes les (réponses|propositions) (sont|correctes)", re.IGNORECASE
        ),
        "énoncé",
    ),
    (
        "texte de remplissage",
        re.compile(r"\bTODO\b|\bLorem\b|\bXXX\b|\?\?\?", re.IGNORECASE),
        "énoncé",
    ),
    (
        "champ à compléter",
        re.compile(
            r"\[(ici|insérer|insere|placeholder)[^\]]*\]", re.IGNORECASE
        ),
        "énoncé",
    ),
    (
        "formulation méta",
        re.compile(r"\b(exemple|exemples) de question\b", re.IGNORECASE),
        "énoncé",
    ),
)


class Probleme(dict):
    """Un contrôle de qualité : type, sévérité, message."""

    def __init__(self, type: str, severite: str, message: str, champ: str | None = None):
        super().__init__(type=type, severite=severite, message=message, champ=champ)

    @property
    def bloquant(self) -> bool:
        return self["severite"] == "bloquant"


# ---------------------------------------------------------------------------
# Normalisation d'un lot entrant
# ---------------------------------------------------------------------------
#
# Un lot produit hors plateforme emploie des alias de clés
# (`id_temporaire`, `bonne_reponse`, `texte`, `choix`…). La normalisation les
# ramène à la forme canonique `Question`, seule forme contrôlée puis
# intégrée (DUC-V2-558, DUC-V2-559, DUC-V2-560, DUC-V2-561).

ALIAS_ENONCE = ("question", "texte", "intitule", "enonce", "enoncee")
ALIAS_OPTIONS = ("options", "choix", "propositions", "reponses")
ALIAS_EXPLICATION = ("explication", "explication_corrigee", "rationale", "justification")
ALIAS_THEME = ("theme", "sous_theme", "chapitre")
ALIAS_DIFFICULTE = ("difficulte", "niveau", "level")
ALIAS_REFERENCES = ("references", "sources", "source")
ALIAS_DOMAINE = ("matiere", "subject", "domaine")
ALIAS_REPONSE = (
    "reponses_correctes",
    "bonne_reponse",
    "reponse",
    "bonne_reponse_index",
)
ALIAS_IDENTIFIANT = ("id_temporaire", "id")
LETTRES = ("A", "B", "C", "D", "E", "F")


def _premier(question: dict[str, Any], alias: tuple[str, ...]) -> Any:
    """Valeur du premier alias présent et non vide."""
    for cle in alias:
        if cle in question and question[cle] not in (None, "", [], {}):
            return question[cle]
    return None


def _index_de_reponse(
    designation: Any, options: list[str], base: int
) -> tuple[list[int] | None, str | None]:
    """Index de la bonne réponse depuis un index, une lettre ou un texte.

    Renvoie `(index, erreur)`. L'index est `None` en cas d'ambiguïté ou
    d'échec : la question est alors refusée plutôt que devinée.
    """
    if designation is None:
        return None, "aucune bonne réponse déclarée"
    if isinstance(designation, bool):
        return None, "la bonne réponse doit être un index, une lettre ou un texte"
    if isinstance(designation, int):
        if designation < 0 or designation >= len(options):
            return None, f"index de bonne réponse hors bornes : {designation}"
        return [designation], None
    if isinstance(designation, list):
        if not designation:
            return None, "aucune bonne réponse déclarée"
        if all(isinstance(valeur, int) and not isinstance(valeur, bool) for valeur in designation):
            for valeur in designation:
                if valeur < 0 or valeur >= len(options):
                    return None, f"index de bonne réponse hors bornes : {valeur}"
            return sorted(set(designation)), None
        index: list[int] = []
        for valeur in designation:
            converti, erreur = _index_de_reponse(valeur, options, base)
            if erreur:
                return None, erreur
            index.extend(converti or [])
        return sorted(set(index)), None
    texte = str(designation).strip()
    if len(texte) == 1 and texte.upper() in LETTRES:
        return [LETTRES.index(texte.upper())], None
    for position, option in enumerate(options):
        if option.strip() == texte:
            return [position], None
    cible = normaliser(texte)
    for position, option in enumerate(options):
        if normaliser(option.strip()) == cible:
            return [position], None
    return None, "le texte désigné ne correspond à aucune proposition"


def decomposer_identifiant(
    identifiant_temporaire: str | None,
) -> tuple[str, str | None, int | None]:
    """Décompose un identifiant temporaire en (préfixe, code, numéro).

    Le numéro est `None` quand l'identifiant temporaire n'en porte pas :
    l'appeleur fournit alors le numéro à attribuer.
    """
    fragments = [fragment for fragment in str(identifiant_temporaire or "").split("-") if fragment]
    prefixe = fragments[0].upper() if fragments else "NOUV"
    code: str | None = None
    numero: int | None = None
    for fragment in fragments[1:]:
        if fragment.isdigit() and numero is None:
            numero = int(fragment)
            continue
        if fragment.isalpha() and code is None:
            code = fragment.upper()
    return prefixe, code, numero


def identifiant_derive(
    identifiant_temporaire: str | None, code_domaine: str, numero: int = 1
) -> str:
    """Identifiant final à partir d'un identifiant temporaire de lot.

    | Entrée | Sortie |
    |---|---|
    | `IAE-ELEC-001` | `IAE-ELEC-0001` |
    | `ELEC-014` | `ELEC-ELEC-0014` |

    Le préfixe vient du premier fragment de l'identifiant temporaire. Le code
    de domaine est celui du second fragment lorsqu'il est alphabétique ;
    sinon c'est le code canonique du domaine. Le numéro est le fragment
    numérique de l'identifiant temporaire s'il existe, sinon `numero`.
    """
    prefixe, code, numero_explicite = decomposer_identifiant(identifiant_temporaire)
    code_final = code or code_domaine.upper()
    return f"{prefixe}-{code_final}-{numero_explicite if numero_explicite is not None else numero:04d}"


def normaliser_question(
    brute: dict[str, Any],
    *,
    domaine: str | None = None,
    lot: str | None = None,
    aujourdhui: str | None = None,
    numero: int = 1,
) -> tuple[dict[str, Any], list[Probleme]]:
    """Ramène une question de lot entrant à la forme canonique.

    Renvoie `(question, problemes)`. Les problèmes bloquants listés ici
    concernent la forme elle-même : ils complètent le contrôle métier.
    """
    problemes: list[Probleme] = []
    aujourdhui = aujourdhui or datetime.date.today().isoformat()

    enonce = _premier(brute, ALIAS_ENONCE)
    options = _premier(brute, ALIAS_OPTIONS)
    explication = _premier(brute, ALIAS_EXPLICATION)
    theme = _premier(brute, ALIAS_THEME)
    difficulte = _premier(brute, ALIAS_DIFFICULTE)
    references = _premier(brute, ALIAS_REFERENCES) or []
    designation = _premier(brute, ALIAS_REPONSE)
    identifiant_canonique = brute.get("id")
    if isinstance(designation, str):
        try:
            designation = json.loads(decoder_base64(designation))
        except (ValueError, json.JSONDecodeError):
            pass
    identifiant = _premier(brute, ALIAS_IDENTIFIANT)
    domaine_question = _premier(brute, ALIAS_DOMAINE) or domaine
    base = int(brute.get("bonne_reponse_index_base") or 0)

    if not isinstance(options, list):
        options = []
    options = [str(option) for option in options]

    if base == 1 and isinstance(designation, int) and not isinstance(designation, bool):
        designation = designation - 1
    elif base == 1 and isinstance(designation, list):
        designation = [valeur - 1 for valeur in designation]

    index, erreur = _index_de_reponse(designation, options, base)
    if erreur:
        problemes.append(Probleme("reponses-vides", "bloquant", erreur, "reponses_correctes"))
        index = []

    theme_final = str(theme) if theme else "Général"
    if not theme and brute.get("categorie"):
        theme_final = theme_de_categorie(str(brute["categorie"]))

    code_domaine = DOMAINES_PAR_NOM.get(str(domaine_question), {}).get("code", "MIXT")
    if isinstance(identifiant_canonique, str) and identifiant_canonique:
        identifiant_final = identifiant_canonique
    else:
        identifiant_final = (
            identifiant_derive(identifiant, code_domaine, numero) if identifiant else ""
        )
    question: dict[str, Any] = {
        "id": identifiant_final,
        "domaine": str(domaine_question) if domaine_question else None,
        "theme": theme_final,
        "type": str(brute.get("type") or "single"),
        "question": str(enonce) if enonce else "",
        "options": options,
        "reponses_correctes": index,
        "explication": str(explication) if explication else "",
        "difficulte": str(difficulte) if difficulte else "intermediaire",
        "references": references if isinstance(references, list) else [references],
        "version": int(brute.get("version") or 1),
        "date_creation": str(brute.get("date_creation") or aujourdhui),
        "date_derniere_modification": str(
            brute.get("date_derniere_modification") or aujourdhui
        ),
        "statut": str(brute.get("statut") or "publie"),
        "origine": {
            **(brute.get("origine") if isinstance(brute.get("origine"), dict) else {}),
            "v1_id": (
                brute.get("origine", {}).get("v1_id")
                if isinstance(brute.get("origine"), dict)
                else (str(identifiant) if identifiant else None)
            ),
            "famille": (
                brute.get("origine", {}).get("famille")
                if isinstance(brute.get("origine"), dict)
                else (str(lot).split("-")[0] if lot else None)
            ),
            "lot": (
                brute.get("origine", {}).get("lot")
                if isinstance(brute.get("origine"), dict)
                else lot
            ),
        },
    }
    return question, problemes


def _date_valide(valeur: str) -> bool:
    if not RE_DATE.match(valeur):
        return False
    try:
        datetime.date.fromisoformat(valeur)
    except ValueError:
        return False
    return True


def controler_equilibre(
    questions: list[dict[str, Any]], *, total_reference: int | None = None
) -> list[Probleme]:
    """Contrôle l'équilibre des bonnes réponses (DUC-V2-190, A5).

    L'écart entre l'indice le plus et le moins fréquent ne doit pas
    dépasser 1 pour 1 000 questions du catalogue. Pour un lot isolé, le
    seuil est celui de l'avertissement A5 : 1 pour 20 questions.
    """
    problemes: list[Probleme] = []
    distribution: collections.Counter[int] = collections.Counter()
    for question in questions:
        corrects = question.get("reponses_correctes")
        if isinstance(corrects, list) and corrects:
            distribution[corrects[0]] += 1
    if not distribution:
        return problemes

    ecart = max(distribution.values()) - min(distribution.values())
    reference = total_reference if total_reference is not None else len(questions)
    if total_reference is not None:
        # « écart ≤ 1 pour 1 000 questions » : l'écart est un nombre entier,
        # il ne peut donc pas descendre sous 1.
        seuil = max(1.0, ECART_PAR_MILLE * reference / 1000)
        regle = "catalogue"
    else:
        seuil = max(1.0, ECART_PAR_LOT * len(questions))
        regle = "lot"
    if ecart > seuil:
        problemes.append(
            Probleme(
                "equilibre-reponses",
                "bloquant" if regle == "catalogue" else "avertissement",
                f"répartition des bonnes réponses déséquilibrée : écart de "
                f"{ecart} (seuil {seuil:.2f} pour {reference} questions)",
                "reponses_correctes",
            )
        )
    return problemes


def controler_question(
    question: dict[str, Any],
    *,
    domaine_attendu: str | None = None,
    aujourdhui: str | None = None,
) -> list[Probleme]:
    """Contrôle métier d'une question canonique (forme décodée)."""
    problemes: list[Probleme] = []
    aujourdhui = aujourdhui or datetime.date.today().isoformat()

    identifiant = question.get("id", "")
    if not isinstance(identifiant, str) or not RE_IDENTIFIANT.match(identifiant):
        problemes.append(
            Probleme(
                "format-identifiant",
                "bloquant",
                f"identifiant '{identifiant}' non conforme à {{PREFIXE}}-{{DOMAINE}}-{{NNNN}}",
                "id",
            )
        )

    domaine = question.get("domaine")
    if domaine not in NOMS_DOMAINES:
        problemes.append(
            Probleme(
                "domaine-inconnu",
                "bloquant",
                f"domaine '{domaine}' absent de la liste canonique",
                "domaine",
            )
        )
    elif domaine_attendu is not None and domaine != domaine_attendu:
        problemes.append(
            Probleme(
                "coherence-domaine",
                "bloquant",
                f"domaine '{domaine}' incohérent avec le fichier "
                f"'{domaine_attendu}'",
                "domaine",
            )
        )

    theme = question.get("theme", "")
    if not isinstance(theme, str) or not (2 <= len(theme) <= 80):
        problemes.append(
            Probleme(
                "theme-invalide",
                "bloquant",
                "le thème doit contenir entre 2 et 80 caractères",
                "theme",
            )
        )

    type_question = question.get("type")
    if type_question not in ("single", "multiple"):
        problemes.append(
            Probleme(
                "type-inconnu",
                "bloquant",
                f"type '{type_question}' non reconnu",
                "type",
            )
        )

    question_texte = question.get("question", "")
    if not isinstance(question_texte, str) or len(question_texte) < LONGUEUR_QUESTION_MIN:
        problemes.append(
            Probleme(
                "question-trop-courte",
                "bloquant",
                f"l'énoncé doit faire au moins {LONGUEUR_QUESTION_MIN} caractères",
                "question",
            )
        )

    options = question.get("options")
    if not isinstance(options, list) or len(options) != NB_OPTIONS:
        problemes.append(
            Probleme(
                "nombre-options",
                "bloquant",
                f"exactement {NB_OPTIONS} propositions sont attendues",
                "options",
            )
        )
    else:
        if any(not isinstance(o, str) or not o.strip() for o in options):
            problemes.append(
                Probleme(
                    "option-vide",
                    "bloquant",
                    "une proposition est vide",
                    "options",
                )
            )
        if len({o.strip().lower() for o in options}) != len(options):
            problemes.append(
                Probleme(
                    "options-dupliquees",
                    "bloquant",
                    "deux propositions sont identiques",
                    "options",
                )
            )

    reponses = question.get("reponses_correctes")
    if not isinstance(reponses, list) or not reponses:
        problemes.append(
            Probleme(
                "reponses-vides",
                "bloquant",
                "aucune bonne réponse déclarée",
                "reponses_correctes",
            )
        )
    else:
        if any(not isinstance(r, int) or r < 0 or r > 3 for r in reponses):
            problemes.append(
                Probleme(
                    "index-hors-bornes",
                    "bloquant",
                    "un index de bonne réponse est hors de 0..3",
                    "reponses_correctes",
                )
            )
        if len(set(reponses)) != len(reponses):
            problemes.append(
                Probleme(
                    "index-duplique",
                    "bloquant",
                    "un index de bonne réponse est répété",
                    "reponses_correctes",
                )
            )
        if type_question == "single" and len(reponses) != 1:
            problemes.append(
                Probleme(
                    "type-single-multiple",
                    "bloquant",
                    "une question « single » doit avoir exactement une bonne réponse",
                    "reponses_correctes",
                )
            )

    explication = question.get("explication", "")
    if not isinstance(explication, str) or not explication.strip():
        problemes.append(
            Probleme(
                "explication-absente",
                "bloquant",
                "explication absente (indispensable pour la correction)",
                "explication",
            )
        )
    elif len(explication.strip()) < LONGUEUR_EXPLICATION_MIN:
        problemes.append(
            Probleme(
                "explication-courte",
                "bloquant",
                f"l'explication doit faire au moins {LONGUEUR_EXPLICATION_MIN} caractères",
                "explication",
            )
        )

    for champ in ("date_creation", "date_derniere_modification"):
        valeur = question.get(champ, "")
        if not _date_valide(valeur):
            problemes.append(
                Probleme(
                    "date-invalide",
                    "bloquant",
                    f"'{champ}' doit être une date réelle au format AAAA-MM-JJ",
                    champ,
                )
            )
        elif valeur > aujourdhui:
            problemes.append(
                Probleme(
                    "date-future",
                    "avertissement",
                    f"'{champ}' est dans le futur",
                    champ,
                )
            )

    statut = question.get("statut")
    if statut not in ("publie", "en_relecture", "retire", "suspendu"):
        problemes.append(
            Probleme(
                "statut-inconnu",
                "bloquant",
                f"statut '{statut}' non reconnu",
                "statut",
            )
        )
    elif statut == "publie" and not question.get("difficulte"):
        problemes.append(
            Probleme(
                "difficulte-absente",
                "bloquant",
                "une question publiée doit déclarer sa difficulté",
                "difficulte",
            )
        )

    # Motifs interdits : énoncé et proposition B.
    cibles = [("énoncé", question_texte)]
    options = question.get("options")
    if isinstance(options, list) and len(options) > 1:
        cibles.append(("proposition B", options[1]))
    for libelle, motif, cible in MOTIFS_INTERDITS:
        for nom_cible, texte in cibles:
            if isinstance(texte, str) and motif.search(texte):
                problemes.append(
                    Probleme(
                        "motif-interdit",
                        "bloquant",
                        f"{libelle} détecté dans {nom_cible}.",
                        "question" if nom_cible == "énoncé" else "options",
                    )
                )
                break

    for reference in question.get("references", []) or []:
        if not reference.get("url"):
            problemes.append(
                Probleme(
                    "reference-sans-url",
                    "avertissement",
                    "une référence ne porte pas d'URL vérifiable",
                    "references",
                )
            )

    return problemes


def controler_lot(
    lot: dict[str, Any],
    *,
    domaine_attendu: str | None = None,
    catalogue: list[dict[str, Any]] | None = None,
) -> list[Probleme]:
    """Contrôle métier d'un lot entrant (avant intégration).

    `catalogue` est le contenu déjà publié du domaine. Quand il est fourni,
    l'équilibre des bonnes réponses est vérifié sur le catalogue résultant :
    un lot qui déséquilibre le catalogue est refusé avant intégration.
    """
    problemes: list[Probleme] = []
    questions = lot.get("questions")
    if not isinstance(questions, list) or not questions:
        return [
            Probleme(
                "lot-vide",
                "bloquant",
                "un lot doit contenir une liste non vide de questions",
                "questions",
            )
        ]
    if lot.get("domaine") and domaine_attendu and lot["domaine"] != domaine_attendu:
        problemes.append(
            Probleme(
                "coherence-domaine",
                "bloquant",
                f"le lot déclare le domaine '{lot['domaine']}' au lieu de "
                f"'{domaine_attendu}'",
                "domaine",
            )
        )
    identifiants: set[str] = set()
    domaine_lot = lot.get("domaine") or lot.get("matiere") or domaine_attendu
    normalisees: list[dict[str, Any]] = []
    for index, brute in enumerate(questions):
        if not isinstance(brute, dict):
            problemes.append(
                Probleme(
                    "question-invalide",
                    "bloquant",
                    f"question #{index + 1} : l'entrée n'est pas un objet",
                    "questions",
                )
            )
            continue
        question, problemes_normalisation = normaliser_question(
            brute,
            domaine=domaine_lot or domaine_attendu,
            lot=lot.get("lot"),
            numero=index + 1,
        )
        for probleme in problemes_normalisation:
            problemes.append(
                Probleme(
                    probleme["type"],
                    probleme["severite"],
                    f"question #{index + 1} : {probleme['message']}",
                    probleme["champ"],
                )
            )
        normalisees.append(question)
        for probleme in controler_question(question, domaine_attendu=domaine_attendu):
            problemes.append(
                Probleme(
                    probleme["type"],
                    probleme["severite"],
                    f"question #{index + 1} : {probleme['message']}",
                    probleme["champ"],
                )
            )
        identifiant = question.get("id")
        if isinstance(identifiant, str) and identifiant:
            if identifiant in identifiants:
                problemes.append(
                    Probleme(
                        "identifiant-duplique",
                        "bloquant",
                        f"question #{index + 1} : l'identifiant "
                        f"'{identifiant}' est présent deux fois dans le lot",
                        "id",
                    )
                )
            identifiants.add(identifiant)

    # Équilibre du lot seul (A5) puis du catalogue résultant (DUC-V2-190).
    problemes.extend(controler_equilibre(normalisees))
    if catalogue is not None:
        total = len(catalogue) + len(normalisees)
        if total:
            problemes.extend(
                controler_equilibre(
                    [*catalogue, *normalisees], total_reference=total
                )
            )
    return problemes


def resume(problemes: Iterable[Probleme]) -> dict[str, int]:
    """Compte des problèmes par type, bloquants et avertissements séparés."""
    compte: dict[str, int] = {}
    for probleme in problemes:
        cle = f"{probleme['severite']}:{probleme['type']}"
        compte[cle] = compte.get(cle, 0) + 1
    return dict(sorted(compte.items()))

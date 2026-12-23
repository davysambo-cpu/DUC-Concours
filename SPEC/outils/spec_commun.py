#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
spec_commun.py — Constantes et utilitaires partagés par les outils du
cahier des charges DUC-V2.

Ce module est la source de vérité pour :

  * l'ordre de lecture normatif des couches ;
  * les bandes d'identifiants réservées par couche ;
  * la syntaxe des identifiants, définitions, alias et références.

Les trois outils (`attribuer_identifiants.py`, `construire_registre.py`,
`valider_spec.py`) s'appuient dessus : une seule règle, un seul endroit.
"""

from __future__ import annotations

import pathlib
import re

RACINE = pathlib.Path(__file__).resolve().parents[2]
SPEC = RACINE / "SPEC"

# --- Ordre de lecture normatif ---------------------------------------------

COUCHES = [
    "00-VISION",
    "10-ARBORESCENCE",
    "20-MODELE-DONNEES",
    "30-FONCTIONNEL",
    "40-INTERFACE",
    "50-CONTENU",
    "60-TESTS",
    "70-DEPLOIEMENT",
    "90-TRACABILITE",
]

TITRES = {
    "00-VISION": "Vision, périmètre, décisions, glossaire, conventions",
    "10-ARBORESCENCE": "Arborescence cible du dépôt V2",
    "20-MODELE-DONNEES": "Modèle de données, base locale, base cloud",
    "30-FONCTIONNEL": "Comportements fonctionnels",
    "40-INTERFACE": "Design system, composants, responsive, accessibilité",
    "50-CONTENU": "Production et validation du contenu",
    "60-TESTS": "Stratégie et plan de tests",
    "70-DEPLOIEMENT": "Déploiement, CI, PWA, sécurité",
    "90-TRACABILITE": "Registre canonique, traçabilité et recette",
}

# --- Bandes d'identifiants --------------------------------------------------
#
# Chaque couche dispose d'une **bande réservée**. Les identifiants
# effectivement utilisés dans une couche occupent les premiers numéros de
# sa bande ; les suivants sont des *réserves*, que le registre déclare
# explicitement.
#
# Ce mécanisme garantit la **stabilité** : ajouter une exigence dans une
# couche ne renumérote jamais les exigences des autres couches, et
# n'attribue jamais un identifiant déjà utilisé.

BANDES = {
    "00-VISION": (1, 60),
    "10-ARBORESCENCE": (61, 90),
    "20-MODELE-DONNEES": (91, 250),
    "30-FONCTIONNEL": (251, 460),
    "40-INTERFACE": (461, 540),
    "50-CONTENU": (541, 620),
    "60-TESTS": (621, 660),
    "70-DEPLOIEMENT": (661, 720),
    "90-TRACABILITE": (721, 760),
}

# --- Syntaxe ----------------------------------------------------------------

RE_DEFINITION = re.compile(r"^\*\*DUC-V2-(\d{3})\.\*\*\s*(.*)$")
RE_ALIAS = re.compile(r"^\*\*DUC-V2-(\d{3})\*\*\s*\(alias\)\.\s*(.*)$")
RE_REFERENCE = re.compile(r"DUC-V2-(\d{3})\b")
RE_ID_MALFORME = re.compile(r"DUC-V2-(?!\d{3}\b)(?!###)\S+")
RE_MARQUEUR = re.compile(r"@@([A-Za-z0-9\-_]+)@@")

#: Identifiant provisoire utilisé pour une exigence qui n'a pas encore reçu
#: son numéro définitif. Il est remplacé par l'outil d'attribution.
NON_ATTRIBUE = "000"

EXCLUS = ("01-registre-exigences.md", "02-table-tracabilite.md")


def documents() -> list[pathlib.Path]:
    """Documents normatifs, dans l'ordre de lecture."""
    fichiers: list[pathlib.Path] = []
    for couche in COUCHES:
        dossier = SPEC / couche
        if not dossier.is_dir():
            continue
        for f in sorted(dossier.glob("*.md")):
            if f.name in EXCLUS:
                continue
            fichiers.append(f)
    return fichiers


def lignes_normatives(chemin: pathlib.Path) -> list[tuple[int, str]]:
    """Lignes d'un document **hors blocs de code clôturés**.

    Un exemple inséré dans un bloc de code (` ``` `) n'est pas une exigence :
    le scanner ne doit jamais l'attribuer d'identifiant. Les blocs de code
    servent à illustrer la forme d'une exigence, pas à en créer une.
    """
    resultat: list[tuple[int, str]] = []
    dans_code = False
    for index, ligne in enumerate(
        chemin.read_text(encoding="utf-8").splitlines(), start=1
    ):
        if ligne.lstrip().startswith("```"):
            dans_code = not dans_code
            continue
        if dans_code:
            continue
        resultat.append((index, ligne))
    return resultat


def couche_de(chemin: pathlib.Path) -> str:
    return chemin.parent.name


def bande(couche: str) -> tuple[int, int]:
    return BANDES[couche]


def bande_de(numero: int) -> str | None:
    for couche, (debut, fin) in BANDES.items():
        if debut <= numero <= fin:
            return couche
    return None

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
duc_cli.py — Point d'entrée unique de la chaîne de production de contenu.

Chaque commande est un module autonome de `outils/commandes/` ; ce point
d'entrée ne fait que router les arguments, ce qui garantit que les mêmes
règles s'appliquent quelle que soit la façon dont la chaîne est appelée.

Usage :
    python -m outils.duc_cli <commande> [options]
    python outils/duc_cli.py <commande> [options]

Commandes :
    controler  Contrôle un lot entrant, sans rien écrire.
    importer   Contrôle un lot entrant, puis l'intègre (fusion, jamais
               remplacement).
    compiler   Vérifie le catalogue livré et écrit le manifeste.
    migrer     Rejoue la migration du catalogue V1 vers le catalogue V2.
    auditer    Contrôles de qualité du catalogue livré, rapport non destructif.
"""

from __future__ import annotations

import argparse
import pathlib
import sys

RACINE = pathlib.Path(__file__).resolve().parents[1]
if str(RACINE) not in sys.path:
    sys.path.insert(0, str(RACINE))

from outils.commandes.auditer_catalogue import main as main_auditer
from outils.commandes.compiler_catalogue import main as main_compiler
from outils.commandes.controler_lot import main as main_controler
from outils.commandes.importer_lot import main as main_importer
from outils.commandes.migrer_v1_v2 import main as main_migrer

#: Commandes disponibles, dans l'ordre d'usage.
COMMANDES = {
    "controler": main_controler,
    "importer": main_importer,
    "compiler": main_compiler,
    "migrer": main_migrer,
    "auditer": main_auditer,
}

#: Résumé affiché dans l'aide.
RESUMES = {
    "controler": "Contrôle un lot entrant, sans rien écrire.",
    "importer": "Contrôle un lot entrant, puis l'intègre au catalogue.",
    "compiler": "Vérifie le catalogue livré et écrit le manifeste.",
    "migrer": "Rejoue la migration du catalogue V1 vers le catalogue V2.",
    "auditer": "Contrôles de qualité du catalogue livré.",
}


def construire_analyseur() -> argparse.ArgumentParser:
    """Construit l'analyseur d'arguments de la chaîne."""
    analyseur = argparse.ArgumentParser(
        prog="duc_cli",
        description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    sous = analyseur.add_subparsers(dest="commande", metavar="<commande>")
    for nom, resume in RESUMES.items():
        sous.add_parser(nom, help=resume, add_help=False)
    return analyseur


def main(argv: list[str] | None = None) -> int:
    arguments = list(sys.argv[1:] if argv is None else argv)
    if not arguments or arguments[0] in {"-h", "--help", "help"}:
        print(__doc__)
        print("Commandes disponibles :")
        for nom, resume in RESUMES.items():
            print(f"  {nom:<10} {resume}")
        return 0

    commande = arguments[0]
    if commande not in COMMANDES:
        print(
            f"Commande inconnue : {commande!r}. "
            f"Commandes disponibles : {', '.join(sorted(COMMANDES))}.",
            file=sys.stderr,
        )
        return 2

    return COMMANDES[commande](arguments[1:])


if __name__ == "__main__":
    sys.exit(main())

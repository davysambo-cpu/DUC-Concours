#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
controler_lot.py — Contrôle d'un lot de questions entrant.

Un lot entrant est un fichier JSON :

    {
      "domaine": "electrotechnique",
      "lot": "ELEC-001",
      "questions": [ { ... }, ... ]
    }

Le contrôle est **non destructif** : il n'écrit rien. Il renvoie un rapport
JSON et un code de sortie (`0` si le lot est acceptable, `1` sinon).
"""

from __future__ import annotations

import argparse
import json
import pathlib
import sys
from typing import Any

RACINE = pathlib.Path(__file__).resolve().parents[2]

if __package__ in (None, ""):  # pragma: no cover
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))
    from outils.controleurs.validateur_lot import (
        DOMAINES,
        controler_lot,
        decoder_question,
        fichier,
        resume,
    )
else:
    from outils.controleurs.validateur_lot import (
        DOMAINES,
        controler_lot,
        decoder_question,
        fichier,
        resume,
    )


def charger_catalogue(
    catalogue: pathlib.Path, domaine: str | None = None
) -> list[dict[str, Any]]:
    """Charge le catalogue publié, sous forme décodée.

    Sans domaine, tous les domaines publiés sont chargés : l'équilibre des
    bonnes réponses se mesure sur le catalogue entier (DUC-V2-190).
    """
    if not catalogue or not catalogue.exists():
        return []
    if domaine:
        noms = [fichier(domaine)]
    else:
        noms = [fichier(d["domaine"]) for d in DOMAINES]
    questions: list[dict[str, Any]] = []
    for nom in noms:
        chemin = catalogue / nom
        if not chemin.exists():
            continue
        questions.extend(
            decoder_question(question)
            for question in json.loads(chemin.read_text(encoding="utf-8"))
        )
    return questions


def controler(
    fichier: pathlib.Path | dict[str, Any],
    domaine: str | None,
    catalogue: pathlib.Path | None = None,
) -> tuple[bool, dict[str, Any]]:
    """Contrôle un lot et renvoie (acceptable, rapport).

    `fichier` est un chemin JSON ou le lot déjà chargé.
    """
    donnees = (
        fichier
        if isinstance(fichier, dict)
        else json.loads(fichier.read_text(encoding="utf-8"))
    )
    domaine_lot = domaine or donnees.get("domaine") or donnees.get("matiere")
    existantes = (
        charger_catalogue(catalogue) if catalogue is not None else []
    )
    problemes = controler_lot(
        donnees, domaine_attendu=domaine, catalogue=existantes or None
    )
    bloquants = [p for p in problemes if p.get("severite") == "bloquant"]
    rapport = {
        "fichier": str(fichier),
        "domaine": domaine_lot,
        "nombre_questions": len(donnees.get("questions", []) or []),
        "acceptable": not bloquants,
        "resume": resume(problemes),
        "problemes": [dict(p) for p in problemes],
    }
    return not bloquants, rapport


def main(argv: list[str] | None = None) -> int:
    analyseur = argparse.ArgumentParser(description=__doc__)
    analyseur.add_argument("lot", type=pathlib.Path, help="fichier du lot à contrôler")
    analyseur.add_argument("--domaine", default=None, help="domaine attendu")
    analyseur.add_argument("--rapport", type=pathlib.Path, default=None, help="rapport JSON")
    analyseur.add_argument(
        "--catalogue",
        type=pathlib.Path,
        default=RACINE / "data" / "catalogue",
        help="catalogue publié, pour vérifier l'équilibre après intégration",
    )
    args = analyseur.parse_args(argv)

    if not args.lot.exists():
        print(f"Lot introuvable : {args.lot}", file=sys.stderr)
        return 2
    acceptable, rapport = controler(args.lot, args.domaine, args.catalogue)
    if args.rapport:
        args.rapport.parent.mkdir(parents=True, exist_ok=True)
        args.rapport.write_text(
            json.dumps(rapport, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
    print(json.dumps(rapport, ensure_ascii=False, indent=2))
    return 0 if acceptable else 1


if __name__ == "__main__":
    sys.exit(main())

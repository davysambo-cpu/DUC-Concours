#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
importer_lot.py — Contrôle puis intégration d'un lot de questions.

L'intégration **fusionne** : elle ajoute les questions du lot au fichier de
domaine correspondant, sans jamais remplacer un fichier existant. Un lot
qui échoue au contrôle n'est pas intégré.

L'identifiant de chaque question est réattribué au format V2
`{PREFIXE}-{CODE_DOMAINE}-{NNNN}`, à partir du numéro suivant du domaine.
"""

from __future__ import annotations

import argparse
import datetime
import json
import pathlib
import sys
from typing import Any

if __package__ in (None, ""):  # pragma: no cover
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))
    from outils.commandes.controler_lot import controler
    from outils.controleurs.validateur_lot import (
        DOMAINES_PAR_NOM,
        controler_lot,
        encoder_base64,
        fichier,
        decoder_question,
        decomposer_identifiant,
        identifiant_derive,
        normaliser_question,
        resume,
    )
else:
    from outils.commandes.controler_lot import controler
    from outils.controleurs.validateur_lot import (
        DOMAINES_PAR_NOM,
        controler_lot,
        encoder_base64,
        fichier,
        decoder_question,
        decomposer_identifiant,
        identifiant_derive,
        normaliser_question,
        resume,
    )

RACINE = pathlib.Path(__file__).resolve().parents[2]


def encoder(question: dict[str, Any]) -> dict[str, Any]:
    """Passe une question canonique en forme livrée (Base64)."""
    copie = dict(question)
    copie["reponses_correctes"] = encoder_base64(
        json.dumps(copie["reponses_correctes"], separators=(",", ":"))
    )
    copie["explication"] = encoder_base64(copie["explication"])
    return copie


def chercher_trace_relecture(
    chemin_lot: pathlib.Path, donnees: dict[str, Any]
) -> dict[str, Any] | None:
    """Cherche une trace de relecture associée au lot.

    Deux emplacements sont acceptés : à côté du fichier de lot, et dans
    `data/catalogue/lots/`.
    """
    nom_lot = str(donnees.get("lot") or chemin_lot.stem)
    candidats = [
        chemin_lot.with_name(f"{chemin_lot.stem}.relecture.json"),
        chemin_lot.with_name(f"{nom_lot}.relecture.json"),
        RACINE / "data" / "catalogue" / "lots" / f"{nom_lot}.relecture.json",
    ]
    for candidat in candidats:
        if candidat.exists():
            try:
                trace = json.loads(candidat.read_text(encoding="utf-8"))
            except json.JSONDecodeError:
                continue
            if isinstance(trace, dict):
                return trace
    return None


def construire_trace_relecture(
    nom_lot: str,
    domaine: str,
    trace: dict[str, Any] | None,
    *,
    relue_par: str | None = None,
    questions_acceptees: int = 0,
) -> dict[str, Any]:
    """Construit la trace de relecture archivée avec le lot."""
    base: dict[str, Any] = {
        "lot": nom_lot,
        "matiere": domaine,
        "date_relecture": datetime.date.today().isoformat(),
        "relue_par": relue_par or "à compléter par le relecteur",
        "questions_acceptees": questions_acceptees,
        "questions_rejetees": 0,
        "motifs": [],
        "commentaire": "",
    }
    if trace:
        base.update(
            {
                "date_relecture": trace.get("date_relecture") or base["date_relecture"],
                "relue_par": trace.get("relue_par") or base["relue_par"],
                "questions_acceptees": trace.get("questions_acceptees")
                or questions_acceptees,
                "questions_rejetees": trace.get("questions_rejetees", 0),
                "motifs": trace.get("motifs", []),
                "commentaire": trace.get("commentaire", ""),
            }
        )
    return base


def main(argv: list[str] | None = None) -> int:
    analyseur = argparse.ArgumentParser(description=__doc__)
    analyseur.add_argument("lot", type=pathlib.Path)
    analyseur.add_argument("--domaine", default=None)
    analyseur.add_argument(
        "--catalogue",
        type=pathlib.Path,
        default=RACINE / "data" / "catalogue",
    )
    analyseur.add_argument("--simulation", action="store_true")
    analyseur.add_argument(
        "--relue",
        nargs="?",
        const="relecteur",
        default=None,
        help="déclare la relecture humaine du lot (DUC-V2-379)",
    )
    analyseur.add_argument(
        "--forcer-sans-relecture",
        action="store_true",
        help="intègre sans trace de relecture (réservé au mainteneur)",
    )
    args = analyseur.parse_args(argv)

    acceptable, rapport = controler(args.lot, args.domaine)
    if not acceptable:
        print("Lot refusé — voici le rapport :", file=sys.stderr)
        print(json.dumps(rapport, ensure_ascii=False, indent=2), file=sys.stderr)
        return 1

    donnees = json.loads(args.lot.read_text(encoding="utf-8"))
    domaine = args.domaine or donnees.get("domaine") or donnees.get("matiere")
    if domaine not in DOMAINES_PAR_NOM:
        print(
            f"Domaine inconnu : {domaine!r}. Les domaines acceptés sont : "
            + ", ".join(sorted(DOMAINES_PAR_NOM)),
            file=sys.stderr,
        )
        return 2

    # La relecture humaine est obligatoire (DUC-V2-379, DUC-V2-549) : le lot
    # doit porter une trace, ou l'option explicite du mainteneur.
    trace = chercher_trace_relecture(args.lot, donnees)
    if trace is None and args.relue is None and not args.forcer_sans_relecture:
        print(
            "Lot refusé : aucune trace de relecture. "
            "Relisez le lot, puis intégrez avec --relue "
            "(ou --forcer-sans-relecture, réservé au mainteneur).",
            file=sys.stderr,
        )
        return 1

    # Le lot doit être accepté par le contrôleur avant toute intégration
    # (DUC-V2-378) : aucun écrit n'a lieu si le rapport est bloquant.
    rapport = controler(args.lot, args.domaine, args.catalogue)
    if not rapport[0]:
        bloquants = [
            p for p in rapport[1]["problemes"] if p.get("severite") == "bloquant"
        ]
        print(
            f"Lot refusé : {len(bloquants)} contrôle(s) bloquant(s). "
            "Aucune écriture n'a été faite.",
            file=sys.stderr,
        )
        for probleme in bloquants:
            print(f"  • [{probleme['type']}] {probleme['message']}", file=sys.stderr)
        return 1

    code = DOMAINES_PAR_NOM[domaine]["code"]
    prefixe = donnees.get("prefixe", "NOUV")

    chemin = args.catalogue / fichier(domaine)
    # Les questions déjà livrées sont décodées avant fusion : le fichier
    # est réécrit dans la forme encodée, jamais doublement encodé.
    existantes = [
        decoder_question(question)
        for question in (
            json.loads(chemin.read_text(encoding="utf-8")) if chemin.exists() else []
        )
    ]
    deja_vus = {q["id"] for q in existantes}

    # Numéro de départ : le plus grand numéro déjà attribué au préfixe.
    numeros_utilises = [
        int(identifiant.rsplit("-", 1)[1])
        for identifiant in deja_vus
        if identifiant.rsplit("-", 1)[-1].isdigit()
    ]
    numero = max(numeros_utilises, default=0)

    integrees: list[dict[str, Any]] = []
    for index, brute in enumerate(donnees.get("questions", [])):
        question, _ = normaliser_question(
            brute,
            domaine=domaine,
            lot=donnees.get("lot"),
            numero=index + 1,
        )
        temporaire = question.get("id") or ""
        prefixe_question, code_question, numero_question = decomposer_identifiant(temporaire)
        code_final = code_question or code
        numero_essai = numero_question if numero_question is not None else None
        while True:
            if numero_essai is None:
                numero += 1
                numero_essai = numero
            identifiant = f"{prefixe_question}-{code_final}-{numero_essai:04d}"
            if identifiant not in deja_vus:
                break
            numero_essai += 1
        deja_vus.add(identifiant)
        question["id"] = identifiant
        question["domaine"] = domaine
        question["origine"] = {
            **(question.get("origine") or {}),
            "v1_id": question.get("origine", {}).get("v1_id") or temporaire or None,
            "lot": donnees.get("lot", "INCONNU"),
            "migration_note": "Lot intégré après contrôle du lot entrant.",
        }
        integrees.append(question)
        existantes.append(question)

    existantes.sort(key=lambda q: q["id"])
    if args.simulation:
        print(f"Simulation : {len(integrees)} question(s) à ajouter "
              f"dans {fichier(domaine)}.")
        for question in integrees:
            print(f"  + {question['id']}")
        return 0

    temporaire = chemin.with_suffix(".json.tmp")
    temporaire.write_text(
        json.dumps([encoder(q) for q in existantes], ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    temporaire.replace(chemin)
    print(f"{len(integrees)} question(s) intégrées dans {fichier(domaine)}.")

    # Archivage du lot et de sa trace de relecture (DUC-V2-563).
    archive = args.catalogue / "lots"
    archive.mkdir(parents=True, exist_ok=True)
    nom_lot = str(donnees.get("lot") or "LOT").replace("/", "-")
    (archive / f"{nom_lot}.json").write_text(
        json.dumps(
            {"lot": nom_lot, "domaine": domaine, "questions": integrees},
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    (archive / f"{nom_lot}.relecture.json").write_text(
        json.dumps(
            construire_trace_relecture(
                nom_lot,
                domaine,
                trace,
                relue_par=args.relue,
                questions_acceptees=len(integrees),
            ),
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())

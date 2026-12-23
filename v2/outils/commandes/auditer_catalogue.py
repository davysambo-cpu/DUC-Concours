#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
auditer_catalogue.py — Contrôles de qualité du catalogue livré.

L'audit est **non destructif** : il lit le catalogue et produit un rapport.
Il contrôle :

  * la présence d'un fichier pour chacun des 15 domaines ;
  * la validité du manifeste (empreintes, nombre de questions) ;
  * l'unicité des identifiants dans tout le catalogue ;
  * les doublons de contenu, intra-domaine et inter-domaines ;
  * la répartition des bonnes réponses ;
  * la présence d'explications trop courtes ou de propositions dupliquées.
"""

from __future__ import annotations

import argparse
import collections
import hashlib
import json
import pathlib
import sys
from typing import Any

if __package__ in (None, ""):  # pragma: no cover
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))
    from outils.controleurs.detecteur_doublons import detecter, normaliser
    from outils.controleurs.validateur_lot import (
        DOMAINES,
        decoder_base64,
        domaine_de_fichier,
        fichier,
        slug,
    )
else:
    from outils.controleurs.detecteur_doublons import detecter, normaliser
    from outils.controleurs.validateur_lot import (
        DOMAINES,
        decoder_base64,
        domaine_de_fichier,
        fichier,
        slug,
    )

RACINE = pathlib.Path(__file__).resolve().parents[2]


def auditer(catalogue: pathlib.Path) -> dict[str, Any]:
    rapport: dict[str, Any] = {
        "domaines": {},
        "problemes": [],
        "distribution_bonnes_reponses": {},
        "manifeste": {},
    }
    identifiants: dict[str, str] = {}
    distribution: collections.Counter[int] = collections.Counter()
    total = 0
    par_domaine: dict[str, list[dict[str, Any]]] = {}

    for definition in DOMAINES:
        domaine = definition["domaine"]
        chemin = catalogue / fichier(domaine)
        if not chemin.exists():
            rapport["problemes"].append(
                {
                    "type": "fichier-absent",
                    "severite": "bloquant",
                    "message": f"{fichier(domaine)} est absent",
                }
            )
            continue
        brutes = json.loads(chemin.read_text(encoding="utf-8"))
        decodees = []
        for question in brutes:
            copie = dict(question)
            try:
                copie["reponses_correctes"] = json.loads(
                    decoder_base64(copie["reponses_correctes"])
                )
            except Exception:
                rapport["problemes"].append(
                    {
                        "type": "encodage-invalide",
                        "severite": "bloquant",
                        "message": f"{question.get('id')} — reponses_correctes "
                        "illisible",
                    }
                )
                copie["reponses_correctes"] = []
            try:
                copie["explication"] = decoder_base64(copie["explication"])
            except Exception:
                rapport["problemes"].append(
                    {
                        "type": "encodage-invalide",
                        "severite": "bloquant",
                        "message": f"{question.get('id')} — explication illisible",
                    }
                )
            decodees.append(copie)
            identifiant = question.get("id", "")
            if identifiant in identifiants:
                rapport["problemes"].append(
                    {
                        "type": "identifiant-duplique",
                        "severite": "bloquant",
                        "message": f"{identifiant} apparaît dans "
                        f"{identifiants[identifiant]} et {fichier(domaine)}",
                    }
                )
            identifiants[identifiant] = fichier(domaine)
            if copie.get("domaine") != domaine_de_fichier(fichier(domaine)):
                rapport["problemes"].append(
                    {
                        "type": "coherence-domaine",
                        "severite": "bloquant",
                        "message": f"{identifiant} — domaine incohérent",
                    }
                )
            corrects = copie.get("reponses_correctes") or []
            if corrects:
                distribution[corrects[0]] += 1
            if len(copie.get("explication", "")) < 25:
                rapport["problemes"].append(
                    {
                        "type": "explication-courte",
                        "severite": "avertissement",
                        "message": f"{identifiant} — explication de moins de 25 caractères",
                    }
                )
            if len(set(copie.get("options", []))) != len(copie.get("options", [])):
                rapport["problemes"].append(
                    {
                        "type": "options-dupliquees",
                        "severite": "bloquant",
                        "message": f"{identifiant} — propositions dupliquées",
                    }
                )
        par_domaine[domaine] = decodees
        total += len(decodees)
        rapport["domaines"][slug(domaine)] = len(decodees)

    for definition in DOMAINES:
        domaine = definition["domaine"]
        questions = par_domaine.get(domaine, [])
        for paire in detecter(questions):
            rapport["problemes"].append(
                {
                    "type": "doublon-intra-domaine",
                    "severite": "bloquant",
                    "message": f"{paire['id_a']} et {paire['id_b']} — "
                    f"similarité {paire['similarite']:.0%} dans {domaine}",
                }
            )

    par_texte: dict[tuple[str, ...], set[str]] = collections.defaultdict(set)
    for domaine, questions in par_domaine.items():
        for question in questions:
            par_texte[tuple(normaliser(question["question"]))].add(domaine)
    rapport["miroir_inter_domaines"] = sum(
        1 for domaines in par_texte.values() if len(domaines) > 1
    )

    rapport["distribution_bonnes_reponses"] = {
        str(k): v for k, v in sorted(distribution.items())
    }
    rapport["nombre_questions"] = total

    manifeste = catalogue / "catalogue.manifest.json"
    if manifeste.exists():
        contenu = json.loads(manifeste.read_text(encoding="utf-8"))
        rapport["manifeste"] = {
            "version": contenu.get("version"),
            "nombre_questions": contenu.get("nombre_questions"),
            "conforme": contenu.get("nombre_questions") == total,
        }
        for entree in contenu.get("domaines", []):
            chemin = catalogue / entree["fichier"]
            if not chemin.exists():
                rapport["problemes"].append(
                    {
                        "type": "manifeste-fichier-absent",
                        "severite": "bloquant",
                        "message": f"{entree['fichier']} absent",
                    }
                )
                continue
            empreinte = hashlib.sha256(chemin.read_bytes()).hexdigest()
            if f"sha256:{empreinte}" != entree.get("empreinte"):
                rapport["problemes"].append(
                    {
                        "type": "empreinte-perimee",
                        "severite": "bloquant",
                        "message": f"{entree['fichier']} — empreinte du manifeste "
                        "périmée",
                    }
                )
    else:
        rapport["problemes"].append(
            {
                "type": "manifeste-absent",
                "severite": "bloquant",
                "message": "catalogue.manifest.json est absent",
            }
        )
    return rapport


def main(argv: list[str] | None = None) -> int:
    analyseur = argparse.ArgumentParser(description=__doc__)
    analyseur.add_argument(
        "--catalogue", type=pathlib.Path, default=RACINE / "data" / "catalogue"
    )
    analyseur.add_argument("--rapport", type=pathlib.Path, default=None)
    args = analyseur.parse_args(argv)

    rapport = auditer(args.catalogue)
    if args.rapport:
        args.rapport.parent.mkdir(parents=True, exist_ok=True)
        args.rapport.write_text(
            json.dumps(rapport, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
    print(json.dumps(rapport, ensure_ascii=False, indent=2))
    bloquants = [p for p in rapport["problemes"] if p["severite"] == "bloquant"]
    return 1 if bloquants else 0


if __name__ == "__main__":
    sys.exit(main())

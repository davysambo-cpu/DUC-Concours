#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
compiler_catalogue.py — Compilation du catalogue livré.

La compilation **fusionne**, elle ne remplace jamais : elle vérifie les
fichiers de domaine déjà présents dans `data/catalogue/`, et n'écrit que le
manifeste. Aucun fichier de domaine n'est modifié par cette commande.

Étapes :

  1. lecture de tous les `data/catalogue/*.json` (hors manifeste et
     identifiants réservés) ;
  2. validation de chaque question contre `schema-question.json`, après
     décodage Base64 des deux champs encodés ;
  3. vérification de l'unicité des identifiants dans tout le catalogue ;
  4. vérification de la cohérence entre le domaine déclaré et le fichier ;
  5. absence de doublon de contenu (similarité ≥ 85 %) **au sein d'un
     domaine** ;
  6. équilibre des bonnes réponses (écart ≤ 1 pour 1 000 questions) ;
  7. écriture du manifeste, en écriture atomique.

Un contrôle bloquant fait échouer la compilation ; aucun fichier n'est
alors écrit.
"""

from __future__ import annotations

import argparse
import collections
import datetime
import hashlib
import json
import pathlib
import sys
from typing import Any

if __package__ in (None, ""):  # pragma: no cover
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))
    from outils.controleurs.detecteur_doublons import detecter
    from outils.controleurs.validateur_lot import (
        DOMAINES,
        decoder_base64,
        decoder_question,
        domaine_de_fichier,
        fichier,
        slug,
    )
    from outils.controleurs.validateur_schema import charger_schema, valider
else:
    from outils.controleurs.detecteur_doublons import detecter
    from outils.controleurs.validateur_lot import (
        DOMAINES,
        decoder_base64,
        decoder_question,
        domaine_de_fichier,
        fichier,
        slug,
    )
    from outils.controleurs.validateur_schema import charger_schema, valider

RACINE = pathlib.Path(__file__).resolve().parents[2]
CATALOGUE = RACINE / "data" / "catalogue"
SCHEMAS = RACINE / "data" / "schemas"

#: Nombre minimal de questions pour publier un catalogue.
SEUIL_MINIMAL = 1000

#: Écart maximal autorisé entre l'indice de bonne réponse le plus et le
#: moins fréquent, pour 1 000 questions.
ECART_PAR_MILLE = 1


class EchecCompilation(Exception):
    """La compilation a échoué : aucun fichier n'a été écrit."""

    def __init__(self, message: str, problemes: list[dict[str, Any]] | None = None):
        super().__init__(message)
        self.problemes = problemes or []


def compiler(
    catalogue: pathlib.Path,
    schemas: pathlib.Path,
    *,
    force: bool = False,
    raison: str = "",
    aujourdhui: str | None = None,
) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    """Contrôle le catalogue et renvoie (manifeste, rapport)."""
    aujourdhui = aujourdhui or datetime.date.today().isoformat()
    schema_question = charger_schema(schemas / "schema-question.json")

    problemes: list[dict[str, Any]] = []
    par_domaine: dict[str, list[dict[str, Any]]] = collections.defaultdict(list)
    vus: dict[str, str] = {}
    reserves: set[str] = set()
    chemin_reserves = catalogue / "reserved-ids.json"
    if chemin_reserves.exists():
        reserves = {
            r["id"] for r in json.loads(chemin_reserves.read_text(encoding="utf-8"))["reserves"]
        }

    for definition in DOMAINES:
        chemin = catalogue / fichier(definition["domaine"])
        if not chemin.exists():
            problemes.append(
                {
                    "type": "fichier-absent",
                    "severite": "bloquant",
                    "message": f"le fichier {fichier(definition['domaine'])} est absent",
                }
            )
            continue
        brut = json.loads(chemin.read_text(encoding="utf-8"))
        if not isinstance(brut, list):
            problemes.append(
                {
                    "type": "contenu-invalide",
                    "severite": "bloquant",
                    "message": f"{fichier(definition['domaine'])} doit contenir un tableau JSON",
                }
            )
            continue
        domaine_attendu = domaine_de_fichier(fichier(definition["domaine"]))
        for question in brut:
            decodee = decoder_question(question)
            erreurs = valider(decodee, schema_question)
            for erreur in erreurs:
                problemes.append(
                    {
                        "type": "schema",
                        "severite": "bloquant",
                        "message": f"{question.get('id', '?')} — {erreur}",
                    }
                )
            if decodee.get("domaine") != domaine_attendu:
                problemes.append(
                    {
                        "type": "coherence-domaine",
                        "severite": "bloquant",
                        "message": f"{question.get('id', '?')} — domaine "
                        f"'{decodee.get('domaine')}' dans le fichier "
                        f"'{domaine_attendu}'",
                    }
                )
            identifiant = question.get("id", "")
            if identifiant in vus:
                problemes.append(
                    {
                        "type": "identifiant-duplique",
                        "severite": "bloquant",
                        "message": f"{identifiant} est déjà défini dans {vus[identifiant]}",
                    }
                )
            else:
                vus[identifiant] = fichier(definition["domaine"])
            if identifiant in reserves:
                problemes.append(
                    {
                        "type": "identifiant-reserve",
                        "severite": "bloquant",
                        "message": f"{identifiant} figure aussi dans reserved-ids.json",
                    }
                )
            par_domaine[definition["domaine"]].append(decodee)

    # doublons de contenu, au sein d'un domaine
    for definition in DOMAINES:
        questions = par_domaine.get(definition["domaine"], [])
        for paire in detecter(questions):
            problemes.append(
                {
                    "type": "doublon-contenu",
                    "severite": "bloquant",
                    "message": f"{paire['id_a']} et {paire['id_b']} sont "
                    f"similaires à {paire['similarite']:.0%} dans le domaine "
                    f"{definition['domaine']}",
                }
            )

    # équilibre des bonnes réponses
    total = sum(len(q) for q in par_domaine.values())
    distribution = collections.Counter()
    for questions in par_domaine.values():
        for question in questions:
            corrects = question.get("reponses_correctes")
            if isinstance(corrects, list) and corrects:
                distribution[corrects[0]] += 1
    if total:
        ecart = (max(distribution.values()) - min(distribution.values())) if distribution else 0
        # « écart ≤ 1 pour 1 000 questions » : l'écart est entier, il ne peut
        # pas descendre sous 1.
        seuil = max(1.0, ECART_PAR_MILLE * total / 1000)
        if ecart > seuil:
            problemes.append(
                {
                    "type": "equilibre-reponses",
                    "severite": "bloquant",
                    "message": f"écart de {ecart} entre les indices de bonne "
                    f"réponse (seuil {seuil:.2f} pour {total} questions)",
                }
            )

    if total < SEUIL_MINIMAL and not force:
        problemes.append(
            {
                "type": "catalogue-trop-petit",
                "severite": "bloquant",
                "message": f"{total} questions publiées, minimum {SEUIL_MINIMAL}. "
                "Utiliser --force-explicite avec une raison pour publier malgré tout.",
            }
        )
    if force and not raison:
        problemes.append(
            {
                "type": "force-sans-raison",
                "severite": "bloquant",
                "message": "--force-explicite exige une raison",
            }
        )

    bloquants = [p for p in problemes if p["severite"] == "bloquant"]
    if bloquants:
        raise EchecCompilation(
            f"{len(bloquants)} contrôle(s) bloquant(s) — aucun fichier écrit",
            bloquants,
        )

    entrees = []
    for definition in DOMAINES:
        domaine = definition["domaine"]
        chemin = catalogue / fichier(domaine)
        contenu = chemin.read_text(encoding="utf-8")
        entrees.append(
            {
                "slug": slug(domaine),
                "fichier": fichier(domaine),
                "nombre": len(par_domaine.get(domaine, [])),
                "empreinte": "sha256:"
                + hashlib.sha256(contenu.encode("utf-8")).hexdigest(),
            }
        )

    manifeste = {
        "version": "2.0.0",
        "date_build": datetime.datetime.now(datetime.timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z"),
        "nombre_questions": total,
        "nombre_domaines": len(DOMAINES),
        "domaines": entrees,
    }
    rapport = {
        "total": total,
        "distribution_bonnes_reponses": {str(k): v for k, v in sorted(distribution.items())},
        "problemes": problemes,
        "avertissements": [p for p in problemes if p["severite"] != "bloquant"],
    }
    return manifeste, rapport


def main(argv: list[str] | None = None) -> int:
    analyseur = argparse.ArgumentParser(description=__doc__)
    analyseur.add_argument("--catalogue", type=pathlib.Path, default=CATALOGUE)
    analyseur.add_argument("--schemas", type=pathlib.Path, default=SCHEMAS)
    analyseur.add_argument(
        "--force-explicite",
        action="store_true",
        help="publier un catalogue de moins de 1 000 questions",
    )
    analyseur.add_argument("--raison", default="", help="raison de la publication forcée")
    args = analyseur.parse_args(argv)

    try:
        manifeste, rapport = compiler(
            args.catalogue,
            args.schemas,
            force=args.force_explicite,
            raison=args.raison,
        )
    except EchecCompilation as exc:
        print(f"ÉCHEC de compilation : {exc}", file=sys.stderr)
        for probleme in exc.problemes[:20]:
            print(f"  • [{probleme['type']}] {probleme['message']}", file=sys.stderr)
        if len(exc.problemes) > 20:
            print(f"  … et {len(exc.problemes) - 20} autre(s).", file=sys.stderr)
        return 1

    chemin = args.catalogue / "catalogue.manifest.json"
    temporaire = chemin.with_suffix(".json.tmp")
    temporaire.write_text(
        json.dumps(manifeste, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    temporaire.replace(chemin)

    print(f"Manifeste écrit : {chemin}")
    print(f"Questions        : {manifeste['nombre_questions']}")
    print(f"Domaines         : {manifeste['nombre_domaines']}")
    print(f"Répartition      : {rapport['distribution_bonnes_reponses']}")
    if rapport["avertissements"]:
        print(f"Avertissements   : {len(rapport['avertissements'])}")
        for avertissement in rapport["avertissements"][:10]:
            print(f"  • {avertissement['message']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

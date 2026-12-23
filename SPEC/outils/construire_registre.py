#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
construire_registre.py — Registre canonique des exigences DUC-V2.

Cet outil lit les documents normatifs de `SPEC/` et produit :

  * `SPEC/90-TRACABILITE/registre-exigences.json`  — registre machine-readable
  * `SPEC/90-TRACABILITE/01-registre-exigences.md`  — registre lisible
  * `SPEC/90-TRACABILITE/02-table-tracabilite.md`   — exigence → critère de test

Principes :

  * Une exigence est identifiée par son **occurrence de définition
    canonique** : l'endroit où elle est énoncée sous la forme
    `**DUC-V2-###.**`. Cet endroit est unique.
  * Les réénoncés sous la forme `**DUC-V2-###** (alias).` sont des
    **alias explicites**, déclarés dans le registre.
  * Les mentions en prose et en tableau sont des **références**.
  * Les identifiants sont attribués par **bandes réservées** : chaque couche
    dispose d'une plage de numéros, et les numéros libres y sont des
    réserves déclarées, jamais réattribués.
  * Aucun regroupement par similarité n'est effectué.

Usage :
    python3 SPEC/outils/construire_registre.py            # reconstruit les artefacts
    python3 SPEC/outils/construire_registre.py --check    # vérifie sans écrire
    python3 SPEC/outils/construire_registre.py --json     # dump du registre
"""

from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys
from collections import OrderedDict

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

from spec_commun import (  # noqa: E402
    BANDES,
    COUCHES,
    RACINE,
    RE_ALIAS,
    RE_DEFINITION,
    RE_MARQUEUR,
    RE_REFERENCE,
    SPEC,
    TITRES,
    documents,
    lignes_normatives,
)

SORTIE_JSON = SPEC / "90-TRACABILITE" / "registre-exigences.json"
SORTIE_MD = SPEC / "90-TRACABILITE" / "01-registre-exigences.md"
SORTIE_TRAC = SPEC / "90-TRACABILITE" / "02-table-tracabilite.md"

DEBUT_COUVERTURE = "<!-- COUVERTURE:DEBUT -->"
FIN_COUVERTURE = "<!-- COUVERTURE:FIN -->"

# --- Rattachement d'une exigence à un artefact de test ----------------------
#
# Le rattachement par défaut est arrêté au **fichier de définition
# canonique** : c'est le document qui porte la matière de l'exigence.
# Des exceptions explicites permettent de renvoyer certaines exigences vers
# une suite plus spécialisée.

SUITES_PAR_FICHIER = {
    "SPEC/00-VISION/03-decisions-architecturales.md": [
        "tests/test-schemas.test.js",
        "scripts/verifier-spec.js",
    ],
    "SPEC/00-VISION/04-glossaire.md": ["tests/test-schemas.test.js"],
    "SPEC/00-VISION/05-conventions-normatives.md": ["SPEC/outils/valider_spec.py"],
    "SPEC/10-ARBORESCENCE/01-arborescence-cible.md": [
        "scripts/verifier-arborescence.js"
    ],
    "SPEC/20-MODELE-DONNEES/01-entites-et-liens.md": ["tests/test-schemas.test.js"],
    "SPEC/20-MODELE-DONNEES/05-base-locale-dexie.md": [
        "tests/test-base-locale.test.js"
    ],
    "SPEC/20-MODELE-DONNEES/06-session-et-statistiques.md": [
        "tests/test-statistiques.test.js"
    ],
    "SPEC/20-MODELE-DONNEES/07-taxonomie-et-migration.md": [
        "tests/test-migration.test.js"
    ],
    "SPEC/20-MODELE-DONNEES/08-base64-et-obfuscation.md": ["tests/test-base64.test.js"],
    "SPEC/20-MODELE-DONNEES/09-catalogue-et-manifeste.md": [
        "tests/test-catalogue.test.js"
    ],
    "SPEC/20-MODELE-DONNEES/10-base-cloud.md": [
        "tests/test-securite.test.js",
        "tests/test-synchronisation.test.js",
    ],
    "SPEC/30-FONCTIONNEL/01-modes-et-epreuves.md": [
        "tests/test-moteur-tirage.test.js"
    ],
    "SPEC/30-FONCTIONNEL/02-navigation-et-ecrans.md": ["tests/test-interface.test.js"],
    "SPEC/30-FONCTIONNEL/03-tirage-et-composition.md": [
        "tests/test-moteur-tirage.test.js"
    ],
    "SPEC/30-FONCTIONNEL/04-session-et-chronometre.md": [
        "tests/test-moteur-quiz.test.js"
    ],
    "SPEC/30-FONCTIONNEL/05-correction-et-bilan.md": ["tests/test-moteur-quiz.test.js"],
    "SPEC/30-FONCTIONNEL/06-statistiques-et-leitner.md": [
        "tests/test-statistiques.test.js"
    ],
    "SPEC/30-FONCTIONNEL/07-authentification-et-comptes.md": [
        "tests/test-securite.test.js"
    ],
    "SPEC/30-FONCTIONNEL/08-parcours-specialite.md": [
        "tests/test-parcours-specialite.test.js"
    ],
    "SPEC/30-FONCTIONNEL/09-signalements-et-suivi.md": [
        "tests/test-signalements.test.js"
    ],
    "SPEC/30-FONCTIONNEL/10-synchronisation-cloud.md": [
        "tests/test-synchronisation.test.js"
    ],
    "SPEC/40-INTERFACE/01-design-system.md": ["tests/test-interface.test.js"],
    "SPEC/40-INTERFACE/02-composants.md": ["tests/test-interface.test.js"],
    "SPEC/40-INTERFACE/03-responsive-et-accessibilite.md": [
        "tests/test-interface.test.js"
    ],
    "SPEC/50-CONTENU/01-chaine-production.md": ["outils/tests/test_pipeline.py"],
    "SPEC/50-CONTENU/02-format-des-lots.md": ["outils/tests/test_pipeline.py"],
    "SPEC/50-CONTENU/03-regles-validation.md": ["outils/tests/test_pipeline.py"],
    "SPEC/50-CONTENU/04-prompt-generation.md": ["outils/tests/test_pipeline.py"],
    "SPEC/60-TESTS/01-strategie-et-plan.md": ["tests/test-strategie.test.js"],
    "SPEC/70-DEPLOIEMENT/01-pipeline-ci.md": [
        "scripts/verifier-spec.js",
        "tests/test-securite.test.js",
    ],
    "SPEC/90-TRACABILITE/03-checklist-recette.md": ["SPEC/outils/valider_spec.py"],
}

#: Exceptions explicites : (fragment d'énoncé) → suites de test.
SUITES_PAR_ENONCE = {
    "L'espace de gestion DOUT présenter les signalements": [
        "tests/test-signalements.test.js",
        "tests/test-admin.test.js",
    ],
    "Le compteur de signalements en attente": ["tests/test-admin.test.js"],
    "L'interface d'administration ne": ["tests/test-admin.test.js"],
    "Si la bibliothèque de graphique est": ["tests/test-admin.test.js"],
    "Le graphique des sessions DOUT couvrir": ["tests/test-admin.test.js"],
    "La table des comptes DOUT permettre la recherche": ["tests/test-admin.test.js"],
    "La table des comptes DOUT permettre de filtrer": ["tests/test-admin.test.js"],
    "L'export CSV DOUT produire": ["tests/test-admin.test.js"],
    "L'export CSV DOUT être déclenché": ["tests/test-admin.test.js"],
    "Le CSV exporté DOUT être encodé": ["tests/test-admin.test.js"],
    "Le CSV exporté DOUT échapper": ["tests/test-admin.test.js"],
    "Le détail d'activité d'un membre": ["tests/test-admin.test.js"],
    "L'espace de gestion DOUT respecter la RLS": [
        "tests/test-admin.test.js",
        "tests/test-securite.test.js",
    ],
    "Un utilisateur non-admin DOUT voir l'espace": ["tests/test-admin.test.js"],
    "Un utilisateur non-admin DOUT être refusé à l'espace": [
        "tests/test-admin.test.js",
        "tests/test-securite.test.js",
    ],
}


def extraire_paragraphe(lignes: list[str], index: int) -> str:
    """Récupère l'énoncé complet (ligne de définition + suite du paragraphe)."""
    morceaux = [lignes[index].strip()]
    morceaux[0] = re.sub(r"^\*\*DUC-V2-\d{3}\.\*\*\s*", "", morceaux[0])
    i = index + 1
    while i < len(lignes):
        ligne = lignes[i]
        if not ligne.strip():
            break
        if ligne.startswith(("**", "|", "#", "-", ">", "```")):
            break
        morceaux.append(ligne.strip())
        i += 1
    return " ".join(morceaux)


def collecter() -> tuple[OrderedDict, list[dict]]:
    registre: "OrderedDict[int, dict]" = OrderedDict()
    anomalies: list[dict] = []
    alias_vus: list[tuple[int, str, int]] = []
    references: list[tuple[int, str, int]] = []

    for chemin in documents():
        rel = str(chemin.relative_to(RACINE))
        couche = chemin.parent.name
        lignes = chemin.read_text(encoding="utf-8").splitlines()
        for index, ligne in lignes_normatives(chemin):
            if RE_MARQUEUR.search(ligne):
                anomalies.append(
                    {
                        "type": "marqueur-symbolique-residuel",
                        "fichier": rel,
                        "ligne": index,
                        "detail": "Un marqueur symbolique '@@…@@' subsiste : "
                        "l'identifiant n'a pas été attribué.",
                    }
                )
            mentions = list(RE_REFERENCE.finditer(ligne))
            m_def = RE_DEFINITION.match(ligne)
            m_alias = RE_ALIAS.match(ligne)
            if m_def or m_alias:
                # La première mention est l'identifiant de l'exigence ; les
                # suivantes, sur la même ligne, sont des références.
                for autre in mentions[1:]:
                    references.append((int(autre.group(1)), rel, index))
                if m_def:
                    numero = int(m_def.group(1))
                    if numero in registre:
                        anomalies.append(
                            {
                                "type": "identifiant-defini-plusieurs-fois",
                                "fichier": rel,
                                "ligne": index,
                                "detail": f"DUC-V2-{numero:03d} est défini une "
                                "seconde fois.",
                            }
                        )
                        continue
                    registre[numero] = {
                        "id": f"DUC-V2-{numero:03d}",
                        "couche": couche,
                        "fichier": rel,
                        "ligne": index,
                        "enonce": extraire_paragraphe(lignes, index - 1),
                        "alias": [],
                    }
                    continue
                alias_vus.append((int(m_alias.group(1)), rel, index))
                continue
            for m_ref in mentions:
                references.append((int(m_ref.group(1)), rel, index))

    for numero, rel, index in alias_vus:
        if numero not in registre:
            anomalies.append(
                {
                    "type": "alias-sans-definition",
                    "fichier": rel,
                    "ligne": index,
                    "detail": f"DUC-V2-{numero:03d} est cité en alias sans "
                    "être défini.",
                }
            )
            continue
        registre[numero]["alias"].append({"fichier": rel, "ligne": index})

    for numero, rel, index in references:
        if numero not in registre:
            anomalies.append(
                {
                    "type": "reference-non-resolue",
                    "fichier": rel,
                    "ligne": index,
                    "detail": f"DUC-V2-{numero:03d} est référencé sans être "
                    "défini.",
                }
            )
    return registre, anomalies


def suites_pour(exigence: dict) -> list[str]:
    for fragment, suites in SUITES_PAR_ENONCE.items():
        if exigence["enonce"].startswith(fragment):
            return suites
    return SUITES_PAR_FICHIER.get(exigence["fichier"], [])


def calculer_reserves(registre: OrderedDict) -> dict[str, list[int]]:
    """Réserves déclarées : numéros libres de chaque bande."""
    reserves: dict[str, list[int]] = {}
    for couche, (debut, fin) in BANDES.items():
        occupes = {n for n, e in registre.items() if e["couche"] == couche}
        reserves[couche] = [n for n in range(debut, fin + 1) if n not in occupes]
    return reserves


# --- Rendu ------------------------------------------------------------------


def rendre_json(registre: OrderedDict) -> str:
    exigences = [registre[k] for k in sorted(registre)]
    donnees = {
        "version": 2,
        "format_identifiant": "DUC-V2-###",
        "nombre_exigences": len(exigences),
        "couches": TITRES,
        "bandes": {c: list(BANDES[c]) for c in BANDES},
        "reserves": calculer_reserves(registre),
        "exigences": exigences,
    }
    return json.dumps(donnees, ensure_ascii=False, indent=2) + "\n"


def rendre_registre_md(registre: OrderedDict) -> str:
    out = []
    out.append("# 01 — Registre canonique des exigences\n")
    out.append(
        "Ce registre est **généré** par `SPEC/outils/construire_registre.py`.\n"
        "Il ne doit pas être édité à la main : toute modification doit être\n"
        "faite dans les documents normatifs, puis le registre régénéré.\n"
    )
    out.append("## 1. Principe\n")
    out.append(
        "Une exigence est identifiée par son **occurrence de définition\n"
        "canonique** : l'endroit où elle est énoncée sous la forme\n"
        "`**DUC-V2-###.**`. Cet endroit est unique dans tout le cahier des\n"
        "charges.\n"
    )
    out.append(
        "Les réénoncés dans d'autres documents sont des **alias** : ils portent\n"
        "le même identifiant suivi de la mention `(alias)`, et sont listés\n"
        "ci-dessous. Aucun regroupement automatique par similarité n'est\n"
        "effectué : deux énoncés proches mais distincts restent deux exigences\n"
        "distinctes, sauf fusion déclarée explicitement.\n"
    )
    out.append(
        "Les identifiants sont attribués par **bandes réservées** : chaque\n"
        "couche dispose d'une plage de numéros. Les numéros libres d'une\n"
        "bande sont des **réserves** : ils ne sont jamais réattribués, afin\n"
        "que l'identifiant d'une exigence reste stable dans le temps.\n"
    )
    out.append("## 2. Couverture par couche\n")
    out.append("| Couche | Titre | Exigences | Bande | Utilisés | Réserves |")
    out.append("|---|---|---|---|---|---|")
    reserves = calculer_reserves(registre)
    for couche in COUCHES:
        nums = sorted(n for n, e in registre.items() if e["couche"] == couche)
        if not nums:
            continue
        debut, fin = BANDES[couche]
        out.append(
            f"| `{couche}` | {TITRES[couche]} | {len(nums)} | "
            f"`{debut:03d}`–`{fin:03d}` | {nums[0]:03d}–{nums[-1]:03d} | "
            f"{len(reserves[couche])} |"
        )
    out.append("")
    out.append("## 3. Registre\n")
    out.append("| ID | Couche | Définition canonique | Énoncé | Alias |")
    out.append("|---|---|---|---|---|")
    for numero in sorted(registre):
        e = registre[numero]
        alias = (
            ", ".join(f"`{a['fichier']}:{a['ligne']}`" for a in e["alias"]) or "—"
        )
        enonce = e["enonce"].replace("|", "\\|")
        out.append(
            f"| `{e['id']}` | `{e['couche']}` | `{e['fichier']}:{e['ligne']}` | "
            f"{enonce} | {alias} |"
        )
    out.append("")
    out.append("## 4. Réserves\n")
    out.append(
        "Numéros libres, jamais réattribués. Ils sont disponibles pour des\n"
        "exigences futures de la couche concernée.\n"
    )
    out.append("| Couche | Réserves |")
    out.append("|---|---|")
    for couche in COUCHES:
        libres = reserves.get(couche, [])
        if not libres:
            continue
        out.append(
            f"| `{couche}` | "
            + ", ".join(f"`DUC-V2-{n:03d}`" for n in libres)
            + " |"
        )
    out.append("")
    return "\n".join(out)


def rendre_tracabilite(registre: OrderedDict) -> str:
    out = []
    out.append("# 02 — Table de traçabilité exigence → test\n")
    out.append(
        "Cette table est **générée** par `SPEC/outils/construire_registre.py`.\n"
        "Elle associe chaque exigence à au moins un artefact de test.\n"
    )
    out.append("| ID | Couche | Énoncé | Artefact de test |")
    out.append("|---|---|---|---|")
    manquantes = []
    for numero in sorted(registre):
        e = registre[numero]
        suites = suites_pour(e)
        if not suites:
            manquantes.append(e["id"])
            suites = ["—"]
        enonce = e["enonce"].replace("|", "\\|")
        out.append(
            f"| `{e['id']}` | `{e['couche']}` | {enonce} | "
            + ", ".join(f"`{s}`" for s in suites)
            + " |"
        )
    out.append("")
    if manquantes:
        out.append("## Exigences sans artefact de test\n")
        out.append("\n".join(f"- `{m}`" for m in manquantes))
        out.append("")
    else:
        out.append(
            "## Couverture\n\nToutes les exigences ont au moins un artefact "
            "de test.\n"
        )
    return "\n".join(out)


def rendre_table_couverture(registre: OrderedDict) -> str:
    par_couche: dict[str, list[int]] = {}
    for numero, e in registre.items():
        par_couche.setdefault(e["couche"], []).append(numero)
    lignes = [
        "| Couche | Exigences | Bande | Utilisés | Réserves |",
        "|---|---|---|---|---|",
    ]
    reserves = calculer_reserves(registre)
    for couche in COUCHES:
        nums = sorted(par_couche.get(couche, []))
        if not nums:
            continue
        debut, fin = BANDES[couche]
        lignes.append(
            f"| `{couche}/` | {len(nums)} | `{debut:03d}`–`{fin:03d}` | "
            f"`{nums[0]:03d}`–`{nums[-1]:03d}` | {len(reserves[couche])} |"
        )
    lignes.append(f"| **Total** | **{len(registre)}** | | | |")
    return "\n".join(lignes)


def maj_index(registre: OrderedDict) -> str | None:
    """Met à jour le bloc de couverture de `SPEC/SPEC-INDEX.md`."""
    index = SPEC / "SPEC-INDEX.md"
    if not index.exists():
        return None
    texte = index.read_text(encoding="utf-8")
    if DEBUT_COUVERTURE not in texte or FIN_COUVERTURE not in texte:
        return None
    avant, _, reste = texte.partition(DEBUT_COUVERTURE)
    _, _, apres = reste.partition(FIN_COUVERTURE)
    return (
        avant
        + DEBUT_COUVERTURE
        + "\n\n"
        + rendre_table_couverture(registre)
        + "\n\n"
        + FIN_COUVERTURE
        + apres
    )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="vérifier sans écrire")
    parser.add_argument("--json", action="store_true", help="dump JSON sur stdout")
    args = parser.parse_args(argv)

    registre, anomalies = collecter()

    if args.json:
        print(json.dumps(registre, ensure_ascii=False, indent=2))
        return 0

    artefacts = {
        SORTIE_JSON: rendre_json(registre),
        SORTIE_MD: rendre_registre_md(registre),
        SORTIE_TRAC: rendre_tracabilite(registre),
    }
    index_ajour = maj_index(registre)
    index_actuel = (
        (SPEC / "SPEC-INDEX.md").read_text(encoding="utf-8")
        if (SPEC / "SPEC-INDEX.md").exists()
        else ""
    )

    if args.check:
        ecarts = []
        for chemin, contenu in artefacts.items():
            if not chemin.exists() or chemin.read_text(encoding="utf-8") != contenu:
                ecarts.append(str(chemin.relative_to(RACINE)))
        if index_ajour is not None and index_actuel != index_ajour:
            ecarts.append("SPEC/SPEC-INDEX.md")
        if ecarts or anomalies:
            print("ÉCHEC — artefacts hors à jour ou anomalies :")
            for e in ecarts:
                print(f"  • hors à jour : {e}")
            for a in anomalies:
                print(
                    f"  • {a['type']} : {a['fichier']}:{a['ligne']} — {a['detail']}"
                )
            return 1
        print(f"OK — {len(registre)} exigences, artefacts à jour.")
        return 0

    for chemin, contenu in artefacts.items():
        chemin.parent.mkdir(parents=True, exist_ok=True)
        temporaire = chemin.with_suffix(chemin.suffix + ".tmp")
        temporaire.write_text(contenu, encoding="utf-8")
        temporaire.replace(chemin)
    if index_ajour is not None:
        (SPEC / "SPEC-INDEX.md").write_text(index_ajour, encoding="utf-8")

    print(f"Registre écrit : {len(registre)} exigences.")
    if anomalies:
        print(f"{len(anomalies)} anomalie(s) :")
        for a in anomalies:
            print(f"  • {a['type']} : {a['fichier']}:{a['ligne']} — {a['detail']}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

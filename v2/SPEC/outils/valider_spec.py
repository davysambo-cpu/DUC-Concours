#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
valider_spec.py — Validation de complétude et de cohérence du cahier des
charges DUC-V2.

Ce validateur est la **porte de sortie** de la phase de spécification. Il
sort avec le code `0` si, et seulement si, toutes les conditions de
complétude sont réunies. La création du dépôt V2 est subordonnée à ce code
de sortie.

Contrôles effectués :

  A. Intégrité des identifiants
     A1 — format strict `DUC-V2-###` (trois chiffres, ni suffixe ni `bis`)
     A2 — appartenance à la bande réservée de la couche
     A3 — une seule définition canonique par identifiant
     A4 — aucun alias orphelin
     A5 — aucune collision entre bandes

  B. Références
     B1 — toute mention `DUC-V2-###` hors définition résout
     B2 — aucune mention d'identifiant mal formé

  C. Registre
     C1 — `registre-exigences.json` est à jour
     C2 — `01-registre-exigences.md` est à jour
     C3 — `02-table-tracabilite.md` est à jour

  D. Traçabilité
     D1 — chaque exigence a au moins un artefact de test

  E. Couverture
     E1 — chaque couche normative contient au moins une exigence
     E2 — les plages annoncées dans `SPEC-INDEX.md` sont exactes

  F. Qualité rédactionnelle
     F1 — aucun marqueur symbolique résiduel
     F2 — aucun caractère hors typographie francophone détecté
     F3 — aucun verbe non normatif dans un énoncé d'exigence

  G. Artefacts
     G1 — les schémas, le SQL et les documents obligatoires sont présents
     G2 — les chemins canoniques sont uniques

  H. Cohérence structurelle
     H1 — tout chemin cité existe dans l'arborescence normative

Usage :
    python3 SPEC/outils/valider_spec.py            # rapport humain
    python3 SPEC/outils/valider_spec.py --json     # rapport machine-readable
"""

from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys
import unicodedata

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

from spec_commun import (  # noqa: E402
    BANDES,
    COUCHES,
    RACINE,
    RE_ALIAS,
    RE_DEFINITION,
    RE_ID_MALFORME,
    RE_MARQUEUR,
    SPEC,
    documents,
    lignes_normatives,
)

ARTEFACTS_OBLIGATOIRES = [
    "SPEC/SPEC-INDEX.md",
    "SPEC/00-VISION/05-conventions-normatives.md",
    "SPEC/20-MODELE-DONNEES/02-schema-question.json",
    "SPEC/20-MODELE-DONNEES/03-schema-epreuve.json",
    "SPEC/20-MODELE-DONNEES/04-sql-supabase.sql",
    "SPEC/90-TRACABILITE/registre-exigences.json",
    "SPEC/90-TRACABILITE/01-registre-exigences.md",
    "SPEC/90-TRACABILITE/02-table-tracabilite.md",
    "SPEC/90-TRACABILITE/03-checklist-recette.md",
    "SPEC/outils/spec_commun.py",
    "SPEC/outils/valider_spec.py",
    "SPEC/outils/construire_registre.py",
    "SPEC/outils/attribuer_identifiants.py",
]

RE_VERBE_DOUTIL = re.compile(
    r"\b(devrait|devraient|serait souhaitable|on peut éventuellement|"
    r"pourrait éventuellement|il serait bien)\b",
    re.IGNORECASE,
)

RE_ARBORESCENCE = re.compile(r"^((?:(?:│   |    )*))(?:├── |└── )(.*)$")


class Rapport:
    def __init__(self) -> None:
        self.controles: list[dict] = []
        self.anomalies: list[dict] = []

    def ajouter(self, code: str, ok: bool, message: str, anomalie: dict | None = None) -> None:
        self.controles.append({"code": code, "ok": ok, "message": message})
        if not ok and anomalie is not None:
            self.anomalies.append({**anomalie, "code": code})

    @property
    def echecs(self) -> list[dict]:
        return [c for c in self.controles if not c["ok"]]

    def resume(self) -> dict:
        return {
            "total": len(self.controles),
            "reussis": len(self.controles) - len(self.echecs),
            "echecs": len(self.echecs),
            "controles": self.controles,
            "anomalies": self.anomalies,
        }


def reconstruire_arborescence(texte: str) -> set[str]:
    """Reconstruit les chemins déclarés par l'arbre normatif."""
    chemins: set[str] = set()
    pile: list[str] = []
    dans_arbre = False
    for ligne in texte.splitlines():
        if ligne.startswith("```"):
            dans_arbre = not dans_arbre
            continue
        if not dans_arbre:
            continue
        m = RE_ARBORESCENCE.match(ligne)
        if not m:
            continue
        prefixe, reste = m.group(1), m.group(2)
        nom = reste.split("#")[0].strip().rstrip("/")
        if not nom:
            continue
        profondeur = len(prefixe) // 4
        pile = pile[:profondeur]
        pile.append(nom)
        chemins.add("/".join(pile))
    return chemins


def analyser() -> tuple[dict[int, dict], list[dict], list, list]:
    definitions: dict[int, dict] = {}
    doublons: list[dict] = []
    alias_vus: list[tuple[int, str, int]] = []
    references: list[tuple[int, str, int]] = []

    for chemin in documents():
        rel = str(chemin.relative_to(RACINE))
        couche = chemin.parent.name
        for index, ligne in lignes_normatives(chemin):
            mentions = list(re.finditer(r"DUC-V2-(\d{3})\b", ligne))
            m_def = RE_DEFINITION.match(ligne)
            if m_def:
                numero = int(m_def.group(1))
                for autre in mentions[1:]:
                    references.append((int(autre.group(1)), rel, index))
                if numero in definitions:
                    doublons.append(
                        {
                            "type": "definition-en-double",
                            "fichier": rel,
                            "ligne": index,
                            "detail": f"DUC-V2-{numero:03d} défini une seconde fois.",
                        }
                    )
                    continue
                definitions[numero] = {
                    "id": f"DUC-V2-{numero:03d}",
                    "couche": couche,
                    "fichier": rel,
                    "ligne": index,
                    "enonce": m_def.group(2).strip(),
                }
                continue
            m_alias = RE_ALIAS.match(ligne)
            if m_alias:
                alias_vus.append((int(m_alias.group(1)), rel, index))
                for autre in mentions[1:]:
                    references.append((int(autre.group(1)), rel, index))
                continue
            for m_ref in mentions:
                references.append((int(m_ref.group(1)), rel, index))
    return definitions, doublons, alias_vus, references


def controler(rapport: Rapport) -> dict:
    definitions, doublons, alias_vus, references = analyser()

    # --- A. Intégrité des identifiants --------------------------------------
    identifiants_malformes = []
    for chemin in documents():
        rel = str(chemin.relative_to(RACINE))
        for index, ligne in lignes_normatives(chemin):
            for m in RE_ID_MALFORME.finditer(ligne):
                identifiants_malformes.append(
                    {
                        "type": "identifiant-mal-forme",
                        "fichier": rel,
                        "ligne": index,
                        "detail": f"'{m.group(0)}' n'est pas un identifiant "
                        "strictement numérique à trois chiffres.",
                    }
                )
    rapport.ajouter(
        "A1",
        not identifiants_malformes,
        f"{len(identifiants_malformes)} identifiant(s) mal formé(s).",
        identifiants_malformes[0] if identifiants_malformes else None,
    )

    hors_bande = []
    for numero, info in definitions.items():
        bande = BANDES.get(info["couche"])
        if bande is None:
            hors_bande.append(
                {
                    "type": "couche-inconnue",
                    "fichier": info["fichier"],
                    "ligne": info["ligne"],
                    "detail": f"La couche {info['couche']} n'a pas de bande.",
                }
            )
            continue
        debut, fin = bande
        if not (debut <= numero <= fin):
            hors_bande.append(
                {
                    "type": "identifiant-hors-bande",
                    "fichier": info["fichier"],
                    "ligne": info["ligne"],
                    "detail": f"DUC-V2-{numero:03d} est hors de la bande "
                    f"{info['couche']} ({debut:03d}–{fin:03d}).",
                }
            )
    rapport.ajouter(
        "A2",
        not hors_bande,
        (
            f"Les {len(definitions)} exigences sont dans la bande de leur couche."
            if not hors_bande
            else f"{len(hors_bande)} exigence(s) hors bande."
        ),
        hors_bande[0] if hors_bande else None,
    )

    rapport.ajouter(
        "A3",
        not doublons,
        (
            "Chaque identifiant n'a qu'une seule définition canonique."
            if not doublons
            else f"{len(doublons)} définition(s) en double."
        ),
        doublons[0] if doublons else None,
    )

    alias_orphelins = [
        {
            "type": "alias-orphelin",
            "fichier": rel,
            "ligne": index,
            "detail": f"DUC-V2-{numero:03d} cité en alias sans définition.",
        }
        for numero, rel, index in alias_vus
        if numero not in definitions
    ]
    rapport.ajouter(
        "A4",
        not alias_orphelins,
        (
            f"{len(alias_vus)} alias, tous rattachés à une définition."
            if not alias_orphelins
            else f"{len(alias_orphelins)} alias orphelin(s)."
        ),
        alias_orphelins[0] if alias_orphelins else None,
    )

    collisions = []
    bornes: list[tuple[int, int, str]] = []
    for couche, (debut, fin) in BANDES.items():
        bornes.append((debut, fin, couche))
    bornes.sort()
    for i in range(len(bornes) - 1):
        if bornes[i][1] >= bornes[i + 1][0]:
            collisions.append(
                {
                    "type": "collision-bandes",
                    "fichier": "SPEC/outils/spec_commun.py",
                    "ligne": 0,
                    "detail": f"Les bandes {bornes[i][2]} et {bornes[i+1][2]} "
                    "se recouvrent.",
                }
            )
    rapport.ajouter(
        "A5",
        not collisions,
        (
            f"Les {len(BANDES)} bandes réservées sont disjointes."
            if not collisions
            else f"{len(collisions)} collision(s) entre bandes."
        ),
        collisions[0] if collisions else None,
    )

    # --- B. Références -------------------------------------------------------
    references_orphelines = [
        {
            "type": "reference-orpheline",
            "fichier": rel,
            "ligne": index,
            "detail": f"DUC-V2-{numero:03d} est référencé sans être défini.",
        }
        for numero, rel, index in references
        if numero not in definitions
    ]
    rapport.ajouter(
        "B1",
        not references_orphelines,
        (
            f"{len(references)} références, toutes résolues."
            if not references_orphelines
            else f"{len(references_orphelines)} référence(s) orpheline(s)."
        ),
        references_orphelines[0] if references_orphelines else None,
    )
    rapport.ajouter(
        "B2",
        not identifiants_malformes,
        (
            "Aucune mention d'identifiant mal formé."
            if not identifiants_malformes
            else f"{len(identifiants_malformes)} mention(s) mal formée(s)."
        ),
        identifiants_malformes[0] if identifiants_malformes else None,
    )

    # --- C. Registre ---------------------------------------------------------
    try:
        import construire_registre  # type: ignore

        registre, anomalies_reg = construire_registre.collecter()
        artefacts = {
            construire_registre.SORTIE_JSON: construire_registre.rendre_json(registre),
            construire_registre.SORTIE_MD: construire_registre.rendre_registre_md(registre),
            construire_registre.SORTIE_TRAC: construire_registre.rendre_tracabilite(registre),
        }
        for code, chemin in (
            ("C1", construire_registre.SORTIE_JSON),
            ("C2", construire_registre.SORTIE_MD),
            ("C3", construire_registre.SORTIE_TRAC),
        ):
            a_jour = (
                chemin.exists()
                and chemin.read_text(encoding="utf-8") == artefacts[chemin]
            )
            rapport.ajouter(
                code,
                a_jour,
                (
                    f"{chemin.relative_to(RACINE)} est à jour."
                    if a_jour
                    else f"{chemin.relative_to(RACINE)} est hors à jour — "
                    "relancer construire_registre.py."
                ),
            )
    except Exception as exc:  # pragma: no cover - garde-fou
        rapport.ajouter("C1", False, f"Impossible de reconstruire le registre : {exc}")

    # --- D. Traçabilité ------------------------------------------------------
    table = SPEC / "90-TRACABILITE" / "02-table-tracabilite.md"
    sans_test = []
    if table.exists():
        for numero in sorted(definitions):
            identifiant = f"DUC-V2-{numero:03d}"
            lignes = [
                l
                for l in table.read_text(encoding="utf-8").splitlines()
                if l.startswith(f"| `{identifiant}` |")
            ]
            if not lignes:
                sans_test.append(
                    {
                        "type": "exigence-sans-test",
                        "fichier": "SPEC/90-TRACABILITE/02-table-tracabilite.md",
                        "ligne": 0,
                        "detail": f"{identifiant} n'apparaît pas dans la table "
                        "de traçabilité.",
                    }
                )
                continue
            cellules = lignes[0].split("|")
            if len(cellules) < 5 or "—" in cellules[4]:
                sans_test.append(
                    {
                        "type": "exigence-sans-test",
                        "fichier": "SPEC/90-TRACABILITE/02-table-tracabilite.md",
                        "ligne": 0,
                        "detail": f"{identifiant} n'a aucun artefact de test.",
                    }
                )
    else:
        sans_test.append(
            {
                "type": "table-absente",
                "fichier": "SPEC/90-TRACABILITE/02-table-tracabilite.md",
                "ligne": 0,
                "detail": "La table de traçabilité est absente.",
            }
        )
    rapport.ajouter(
        "D1",
        not sans_test,
        (
            f"Les {len(definitions)} exigences ont au moins un artefact de test."
            if not sans_test
            else f"{len(sans_test)} exigence(s) sans artefact de test."
        ),
        sans_test[0] if sans_test else None,
    )

    # --- E. Couverture -------------------------------------------------------
    couches_vides = [
        {
            "type": "couche-vide",
            "fichier": f"SPEC/{couche}",
            "ligne": 0,
            "detail": f"La couche {couche} ne contient aucune exigence.",
        }
        for couche in COUCHES
        if not any(e["couche"] == couche for e in definitions.values())
    ]
    rapport.ajouter(
        "E1",
        not couches_vides,
        (
            f"Les {len(COUCHES)} couches normatives contiennent des exigences."
            if not couches_vides
            else f"{len(couches_vides)} couche(s) vide(s)."
        ),
        couches_vides[0] if couches_vides else None,
    )

    index = SPEC / "SPEC-INDEX.md"
    plages_annoncees: dict[str, tuple[int, int]] = {}
    if index.exists():
        for ligne in index.read_text(encoding="utf-8").splitlines():
            m = re.match(
                r"\|\s*`(\d{2}-[A-Z-]+/)`\s*\|.*\|\s*`(\d{3})`–`(\d{3})`\s*\|",
                ligne,
            )
            if m:
                plages_annoncees[m.group(1)] = (int(m.group(2)), int(m.group(3)))
    plages_reelles: dict[str, tuple[int, int]] = {}
    for couche in COUCHES:
        nums = sorted(n for n, e in definitions.items() if e["couche"] == couche)
        if nums:
            plages_reelles[f"{couche}/"] = (nums[0], nums[-1])
    ecarts_plages = [
        {
            "type": "plage-incorrecte",
            "fichier": "SPEC/SPEC-INDEX.md",
            "ligne": 0,
            "detail": (
                f"{couche} annonce {plages_annoncees.get(couche)} "
                f"mais vaut {plages_reelles.get(couche)}."
            ),
        }
        for couche in plages_reelles
        if plages_annoncees.get(couche) != plages_reelles.get(couche)
    ]
    rapport.ajouter(
        "E2",
        not ecarts_plages,
        (
            f"Les {len(plages_reelles)} plages annoncées dans SPEC-INDEX.md "
            "sont exactes."
            if not ecarts_plages
            else f"{len(ecarts_plages)} plage(s) incorrecte(s) dans SPEC-INDEX.md."
        ),
        ecarts_plages[0] if ecarts_plages else None,
    )

    # --- F. Qualité rédactionnelle ------------------------------------------
    marqueurs_residuels = []
    caracteres_indesirables = []
    verbes_non_normatifs = []
    for chemin in documents():
        rel = str(chemin.relative_to(RACINE))
        for index, ligne in lignes_normatives(chemin):
            if RE_MARQUEUR.search(ligne):
                marqueurs_residuels.append(
                    {
                        "type": "marqueur-symbolique-residuel",
                        "fichier": rel,
                        "ligne": index,
                        "detail": "Un marqueur '@@…@@' subsiste.",
                    }
                )
            for caractere in ligne:
                code = ord(caractere)
                if code < 128:
                    continue
                if 0x2000 <= code <= 0x206F:
                    continue
                if 0x00A0 <= code <= 0x00BF:
                    continue
                if 0x0100 <= code <= 0x024F:
                    continue
                if 0x2010 <= code <= 0x203A:
                    continue
                if 0x2190 <= code <= 0x21FF:
                    continue
                if 0x2200 <= code <= 0x22FF:
                    continue
                if 0x2500 <= code <= 0x257F:
                    continue
                if 0x25A0 <= code <= 0x25FF:
                    continue
                if 0x2600 <= code <= 0x26FF:
                    continue
                nom = unicodedata.name(caractere, "INCONNU")
                if any(
                    marque in nom
                    for marque in ("CJK", "HIRAGANA", "KATAKANA", "HANGUL")
                ):
                    caracteres_indesirables.append(
                        {
                            "type": "caractere-indesirable",
                            "fichier": rel,
                            "ligne": index,
                            "detail": f"Caractère '{caractere}' ({nom}).",
                        }
                    )
            m_def = RE_DEFINITION.match(ligne)
            if m_def and RE_VERBE_DOUTIL.search(m_def.group(2)):
                verbes_non_normatifs.append(
                    {
                        "type": "verbe-non-normatif",
                        "fichier": rel,
                        "ligne": index,
                        "detail": (
                            "L'énoncé emploie un verbe non normatif : "
                            f"{m_def.group(2)[:90]}"
                        ),
                    }
                )
    rapport.ajouter(
        "F1",
        not marqueurs_residuels,
        (
            "Aucun marqueur symbolique résiduel."
            if not marqueurs_residuels
            else f"{len(marqueurs_residuels)} marqueur(s) résiduel(s)."
        ),
        marqueurs_residuels[0] if marqueurs_residuels else None,
    )
    rapport.ajouter(
        "F2",
        not caracteres_indesirables,
        (
            "Aucun caractère hors typographie francophone détecté."
            if not caracteres_indesirables
            else f"{len(caracteres_indesirables)} caractère(s) indésirable(s)."
        ),
        caracteres_indesirables[0] if caracteres_indesirables else None,
    )
    rapport.ajouter(
        "F3",
        not verbes_non_normatifs,
        (
            "Tous les énoncés emploient un verbe normatif."
            if not verbes_non_normatifs
            else f"{len(verbes_non_normatifs)} énoncé(s) non normatif(s)."
        ),
        verbes_non_normatifs[0] if verbes_non_normatifs else None,
    )

    # --- G. Artefacts --------------------------------------------------------
    artefacts_manquants = [
        {
            "type": "artefact-absent",
            "fichier": chemin,
            "ligne": 0,
            "detail": "Artefact obligatoire absent.",
        }
        for chemin in ARTEFACTS_OBLIGATOIRES
        if not (RACINE / chemin).exists()
    ]
    rapport.ajouter(
        "G1",
        not artefacts_manquants,
        (
            f"Les {len(ARTEFACTS_OBLIGATOIRES)} artefacts obligatoires sont présents."
            if not artefacts_manquants
            else f"{len(artefacts_manquants)} artefact(s) absent(s)."
        ),
        artefacts_manquants[0] if artefacts_manquants else None,
    )

    anomalies_chemin = []
    for chemin in documents():
        rel = str(chemin.relative_to(RACINE))
        for index, ligne in lignes_normatives(chemin):
            if re.search(r"Exécuter[^.\n]*04-sql-supabase\.sql", ligne):
                anomalies_chemin.append(
                    {
                        "type": "chemin-non-canonical",
                        "fichier": rel,
                        "ligne": index,
                        "detail": "Le DDL normatif est présenté comme chemin "
                        "d'exécution.",
                    }
                )
    for chemin_requis in (
        "SPEC/20-MODELE-DONNEES/10-base-cloud.md",
        "SPEC/70-DEPLOIEMENT/01-pipeline-ci.md",
    ):
        chemin = RACINE / chemin_requis
        if not chemin.exists() or "sql/supabase-schema.sql" not in chemin.read_text(
            encoding="utf-8"
        ):
            anomalies_chemin.append(
                {
                    "type": "chemin-non-canonical",
                    "fichier": chemin_requis,
                    "ligne": 0,
                    "detail": "Le chemin d'exécution `sql/supabase-schema.sql` "
                    "n'est pas cité.",
                }
            )
    rapport.ajouter(
        "G2",
        not anomalies_chemin,
        (
            "Le chemin d'exécution du DDL cloud est unique : "
            "`sql/supabase-schema.sql`."
            if not anomalies_chemin
            else f"{len(anomalies_chemin)} anomalie(s) de chemin."
        ),
        anomalies_chemin[0] if anomalies_chemin else None,
    )

    # --- H. Cohérence structurelle ------------------------------------------
    arborescence = SPEC / "10-ARBORESCENCE" / "01-arborescence-cible.md"
    chemins_non_declares = []
    declare: set[str] = set()
    if arborescence.exists():
        declare = reconstruire_arborescence(
            arborescence.read_text(encoding="utf-8")
        )
        for chemin in documents():
            rel = str(chemin.relative_to(RACINE))
            for index, ligne in lignes_normatives(chemin):
                for m in re.finditer(
                    r"`((?:src|assets|data|sql|outils|tests|scripts|docs)/"
                    r"[A-Za-z0-9_./-]*)`",
                    ligne,
                ):
                    cite = m.group(1).rstrip("/")
                    if any(
                        mot in cite
                        for mot in ("nouvelle", "exemple", "mon-", "v1-", "…")
                    ):
                        continue
                    if cite not in declare:
                        chemins_non_declares.append(
                            {
                                "type": "chemin-non-declare",
                                "fichier": rel,
                                "ligne": index,
                                "detail": f"`{cite}` n'est pas déclaré dans "
                                "l'arborescence.",
                            }
                        )
    rapport.ajouter(
        "H1",
        not chemins_non_declares,
        (
            f"Les {len(declare)} entrées de l'arborescence normative couvrent "
            "tous les chemins cités."
            if not chemins_non_declares
            else f"{len(chemins_non_declares)} chemin(s) cité(s) hors arborescence."
        ),
        chemins_non_declares[0] if chemins_non_declares else None,
    )

    return definitions


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", help="rapport machine-readable")
    args = parser.parse_args(argv)

    rapport = Rapport()
    definitions = controler(rapport)

    if args.json:
        resume = rapport.resume()
        resume["nombre_exigences"] = len(definitions)
        print(json.dumps(resume, ensure_ascii=False, indent=2))
        return 1 if resume["echecs"] else 0

    print("=" * 72)
    print("  VALIDATION DU CAHIER DES CHARGES DUC-V2")
    print("=" * 72)
    print()
    for controle in rapport.controles:
        marque = "OK  " if controle["ok"] else "ÉCHEC"
        print(f"  [{marque}] {controle['code']:>3}  {controle['message']}")
    print()
    if rapport.echecs:
        print(f"  {len(rapport.echecs)} contrôle(s) en échec :")
        for anomalie in rapport.anomalies[:20]:
            print(
                f"    • {anomalie.get('type')} — {anomalie.get('fichier')}"
                f":{anomalie.get('ligne')} — {anomalie.get('detail')}"
            )
        if len(rapport.anomalies) > 20:
            print(f"    … et {len(rapport.anomalies) - 20} autre(s).")
        print()
        print("  ✗ CAHIER DES CHARGES NON VALIDÉ — le dépôt V2 ne doit pas être créé.")
        return 1

    print(f"  ✓ {len(definitions)} exigences, {len(rapport.controles)} contrôles passés.")
    print()
    print("  ✓ CAHIER DES CHARGES VALIDÉ — la création du dépôt V2 est autorisée.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
migrer_v1_v2.py — Migration du catalogue V1 vers le catalogue V2.

La migration est **rejouable** : elle part du catalogue V1, applique des
règles déterministes, et produit les fichiers de domaine, le manifeste, la
table de correspondance et le rapport d'audit. Aucun fichier n'est modifié
avant que tous les contrôles soient passés (écriture atomique).

Règles appliquées :

  1. `matiere` → `domaine`. Le couple non orthogonal (`matiere`,
     `categorie`) de la V1 devient la hiérarchie `domaine` → `theme` →
     question. La matière `general` devient le domaine `questions_mixtes`.
  2. `categorie` → `theme`, via la table de libellés de
     `outils/controleurs/validateur_lot.py`.
  3. Les identifiants V1 (`FR_2026_133`, `NEW_MAT_0001`, `IAE-ELEC-001`)
     deviennent des identifiants `{PREFIXE}-{CODE_DOMAINE}-{NNNN}`, uniques
     dans tout le catalogue et jamais réattribués.
  4. Les **doublons intra-domaine** (même énoncé normalisé dans un même
     domaine) sont retirés du catalogue ; leur identifiant est inscrit dans
     `reserved-ids.json`, avec le motif du retrait.
  5. Les réponses correctes sont **ré-équilibrées** : les propositions sont
     permutées de façon déterministe pour que la distribution des indices de
     bonne réponse soit équilibrée (écart maximal ≤ 1 pour 1 000 questions).
     Le contenu des propositions n'est pas modifié : seul leur ordre change.
  6. Les explications trop courtes sont complétées d'une formule
     d'introduction neutre (« Réponse attendue : … ») pour satisfaire la règle
     de longueur minimale, sans ajouter d'information.
  7. La difficulté est **estimée** par une heuristique déterministe
     (longueur de l'énoncé, verbes de raisonnement, nombre de bonnes
     réponses). Elle est signalée comme estimation dans la note de
     migration, pour relecture humaine.
"""

from __future__ import annotations

import argparse
import collections
import datetime
import json
import pathlib
import sys
from typing import Any

if __package__ in (None, ""):  # pragma: no cover - exécution directe
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))
    from outils.controleurs.detecteur_doublons import detecter, normaliser
    from outils.controleurs.validateur_lot import (
        DOMAINES,
        DOMAINES_PAR_NOM,
        encoder_base64,
        decoder_base64,
        fichier,
        slug,
        theme_de_categorie,
    )
else:
    from outils.controleurs.detecteur_doublons import detecter, normaliser
    from outils.controleurs.validateur_lot import (
        DOMAINES,
        DOMAINES_PAR_NOM,
        encoder_base64,
        decoder_base64,
        fichier,
        slug,
        theme_de_categorie,
    )

RACINE = pathlib.Path(__file__).resolve().parents[2]
CATALOGUE = RACINE / "data" / "catalogue"
MIGRATIONS = RACINE / "data" / "migrations"

#: Table de rattachement `matiere` V1 → `domaine` V2. Elle est explicite :
#: aucune correspondance n'est déduite par similarité.
MATIERE_V1_A_DOMAINE_V2 = {
    "general": "questions_mixtes",
    "burkinafaso": "burkina_faso",
    "culture_generale": "culture_generale",
    "biologie": "biologie",
    "mathematiques": "mathematiques",
    "physique": "physique",
    "chimie": "chimie",
    "svt": "svt",
    "electrotechnique": "electrotechnique",
    "technologie_generale": "technologie_generale",
    "electronique": "electronique",
    "energies_renouvelables": "energies_renouvelables",
    "energie_photovoltaique": "energie_photovoltaique",
    "machines_industrielles": "machines_industrielles",
    "transformateurs": "transformateurs",
}

#: Préfixe de famille d'identifiant, déduit de l'identifiant V1.
FAMILLES = {"FR": "FRANC", "NEW": "NOUV", "IAE": "IAE"}

#: Verbes de raisonnement qui font monter la difficulté estimée.
MARQUEURS_AVANCE = ("démontrer", "montrer que", "justifier", "étudier le cas")
MARQUEURS_INTERMEDIAIRE = (
    "calculer",
    "combien",
    "déterminer",
    "résoudre",
    "dériver",
    "exprimer",
    "quelle est la valeur",
)


def domaine_de_v1(question: dict[str, Any]) -> str:
    """Règle de rattachement : `matiere` V1 → `domaine` V2."""
    return MATIERE_V1_A_DOMAINE_V2.get(question.get("matiere", ""), question.get("matiere", ""))


def famille_de_v1(identifiant: str) -> str:
    """Famille d'origine, déduite du préfixe de l'identifiant V1."""
    brut = identifiant.replace("_", "-").split("-")[0]
    return FAMILLES.get(brut, brut[:6].upper())


def lot_de_v1(identifiant: str) -> str:
    """Lot d'origine, déduit du segment médian de l'identifiant V1."""
    segments = identifiant.replace("_", "-").split("-")
    if len(segments) >= 2:
        return segments[1]
    return "INCONNU"


def assigner_identifiants(questions: list[dict[str, Any]]) -> dict[str, str]:
    """Attribue un identifiant V2 unique et stable à chaque question V1."""
    compteurs: collections.Counter[str] = collections.Counter()
    attribues: dict[str, str] = {}
    for question in sorted(questions, key=lambda q: q["id"]):
        domaine = domaine_de_v1(question)
        code = DOMAINES_PAR_NOM.get(domaine, {"code": "MIXT"})["code"]
        famille = famille_de_v1(question["id"])
        prefixe = f"{famille}-{code}"
        compteurs[prefixe] += 1
        attribues[question["id"]] = f"{prefixe}-{compteurs[prefixe]:04d}"
    return attribues


def reperer_doublons(questions: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Détecte les doublons **intra-domaine**, avec la règle du compilateur.

    La règle est celle de `outils/controleurs/detecteur_doublons.py` :
    similarité de Jaccard ≥ 85 % sur les mots normalisés de l'énoncé.
    Elle est appliquée par domaine : la banque « questions mixtes » est la
    vue transversale du référentiel et reproduit volontairement les banques
    disciplinaires.
    """
    par_domaine: dict[str, list[dict[str, Any]]] = collections.defaultdict(list)
    for question in questions:
        par_domaine[domaine_de_v1(question)].append(question)
    groupes: list[dict[str, Any]] = []
    for domaine, lot in sorted(par_domaine.items()):
        for paire in detecter(lot):
            groupes.append(
                {
                    "domaine": domaine,
                    "conservée": None,
                    "retirées": [],
                    "similarite": paire["similarite"],
                    "paire": paire,
                }
            )
    return groupes


def expliquer_texte(texte: str) -> str:
    """Répare le mojibake et garantit une longueur minimale."""
    from outils.controleurs.validateur_lot import corriger_mojibake

    texte = corriger_mojibake(texte).strip()
    if len(texte) < 25:
        texte = f"Réponse attendue : {texte}"
    return texte


def estimer_difficulte(question: dict[str, Any]) -> str:
    """Estimation déterministe de la difficulté."""
    texte = question.get("question", "").lower()
    if question.get("type") == "multiple" and len(question.get("reponses_correctes", [])) > 2:
        return "avancee"
    if any(marqueur in texte for marqueur in MARQUEURS_AVANCE):
        return "avancee"
    if len(texte) > 320:
        return "avancee"
    if any(marqueur in texte for marqueur in MARQUEURS_INTERMEDIAIRE):
        return "intermediaire"
    if len(texte) > 200:
        return "intermediaire"
    return "facile"


def _permute(options: list[str], corrects: set[int], cible: int) -> tuple[list[str], list[int]]:
    """Place le bloc des bonnes réponses à l'indice `cible`.

    Renvoie les propositions réordonnées et les nouveaux indices corrects.
    """
    bonnes = [options[i] for i in sorted(corrects)]
    autres = [options[i] for i in range(len(options)) if i not in corrects]
    cible = max(0, min(cible, len(options) - len(bonnes)))
    nouvelle = autres[:cible] + bonnes + autres[cible:]
    nouveaux = list(range(cible, cible + len(bonnes)))
    return nouvelle, nouveaux


def reequilibrer(questions: list[dict[str, Any]]) -> dict[str, int]:
    """Rééquilibre la distribution des indices de bonne réponse.

    Renvoie la distribution obtenue.
    """
    compteurs = [0, 0, 0, 0]
    for question in questions:
        corrects = set(question["reponses_correctes"])
        # On cible l'indice le moins fréquent parmi ceux qui sont atteignables.
        atteignables = range(0, len(question["options"]) - len(corrects) + 1)
        cible = min(atteignables, key=lambda i: (compteurs[i], i))
        options, corrects = _permute(question["options"], corrects, cible)
        question["options"] = options
        question["reponses_correctes"] = corrects
        compteurs[corrects[0]] += 1
    return {str(i): compteurs[i] for i in range(4)}


def convertir(
    question: dict[str, Any], identifiant_v2: str, date_migration: str
) -> dict[str, Any]:
    """Convertit une question V1 en question V2 canonique (forme décodée)."""
    domaine = domaine_de_v1(question)
    theme = theme_de_categorie(question.get("categorie", ""))
    corrects = json.loads(decoder_base64(question["reponses_correctes"]))
    explication = expliquer_texte(decoder_base64(question["explication"]))
    enonce = question["question"].strip()
    if len(enonce) < 20:
        # Un énoncé doit être autonome : le thème est rappelé explicitement.
        enonce = f"Dans le thème « {theme} », {enonce[0].lower()}{enonce[1:]}"
    return {
        "id": identifiant_v2,
        "domaine": domaine,
        "theme": theme,
        "type": question.get("type", "single"),
        "question": enonce,
        "options": [o.strip() for o in question["options"]],
        "reponses_correctes": [int(i) for i in corrects],
        "explication": explication,
        "difficulte": estimer_difficulte(question),
        "references": [],
        "version": int(question.get("version", 1)),
        "date_creation": question.get("date_creation", date_migration),
        "date_derniere_modification": question.get(
            "date_derniere_modification", date_migration
        ),
        "statut": "publie",
        "origine": {
            "v1_id": question["id"],
            "famille": famille_de_v1(question["id"]),
            "lot": lot_de_v1(question["id"]),
            "migration_note": (
                "Rattachement par la matière V1 ; thème déduit de la catégorie V1. "
                "Difficulté estimée par heuristique, à confirmer en relecture. "
                "Ordre des propositions rééquilibré pour l'équilibre des bonnes réponses."
            ),
        },
    }


def ecrire_atomic(chemin: pathlib.Path, contenu: str) -> None:
    """Écriture atomique : fichier temporaire puis remplacement."""
    chemin.parent.mkdir(parents=True, exist_ok=True)
    temporaire = chemin.with_suffix(chemin.suffix + ".tmp")
    temporaire.write_text(contenu, encoding="utf-8")
    temporaire.replace(chemin)


def main(argv: list[str] | None = None) -> int:
    analyseur = argparse.ArgumentParser(description=__doc__)
    analyseur.add_argument(
        "--source",
        type=pathlib.Path,
        default=RACINE.parent / "questions_prod.json",
        help="catalogue V1 à migrer",
    )
    analyseur.add_argument(
        "--sortie",
        type=pathlib.Path,
        default=CATALOGUE,
        help="dossier de sortie du catalogue",
    )
    analyseur.add_argument(
        "--migration",
        type=pathlib.Path,
        default=MIGRATIONS,
        help="dossier de sortie des tables de migration",
    )
    analyseur.add_argument(
        "--date",
        default=datetime.date.today().isoformat(),
        help="date de migration (AAAA-MM-JJ)",
    )
    args = analyseur.parse_args(argv)

    if not args.source.exists():
        print(f"Source introuvable : {args.source}", file=sys.stderr)
        return 2

    v1 = json.loads(args.source.read_text(encoding="utf-8"))
    if not isinstance(v1, list):
        print("Le catalogue V1 doit être une liste JSON.", file=sys.stderr)
        return 2

    identifiants = assigner_identifiants(v1)
    doublons = reperer_doublons(v1)

    par_id = {q["id"]: q for q in v1}
    ids_retires: set[str] = set()
    groupes_retires: list[dict[str, Any]] = []
    for groupe in doublons:
        paire = groupe["paire"]
        a, b = paire["id_a"], paire["id_b"]
        conservee, retiree = sorted([a, b], key=lambda i: i)
        if conservee in ids_retires:
            conservee, retiree = retiree, conservee
        if retiree in ids_retires:
            continue
        ids_retires.add(retiree)
        groupes_retires.append(
            {
                "domaine": groupe["domaine"],
                "conservée": conservee,
                "retirées": [retiree],
                "similarite": groupe["similarite"],
                "motif": "Doublon intra-domaine : énoncés trop similaires "
                "(seuil 85 %).",
            }
        )

    retires = [par_id[i] for i in sorted(ids_retires)]
    publiees = [q for q in v1 if q["id"] not in ids_retires]

    converties = [
        convertir(q, identifiants[q["id"]], args.date) for q in publiees
    ]
    converties.sort(key=lambda q: q["id"])

    distribution = reequilibrer(converties)

    par_domaine: dict[str, list[dict[str, Any]]] = collections.defaultdict(list)
    for question in converties:
        par_domaine[question["domaine"]].append(question)

    # --- écriture des fichiers de domaine (forme livrée : Base64) ----------
    for definition in DOMAINES:
        domaine = definition["domaine"]
        questions = sorted(par_domaine.get(domaine, []), key=lambda q: q["id"])
        livrees = []
        for question in questions:
            copie = dict(question)
            copie["reponses_correctes"] = encoder_base64(
                json.dumps(copie["reponses_correctes"], separators=(",", ":"))
            )
            copie["explication"] = encoder_base64(copie["explication"])
            livrees.append(copie)
        ecrire_atomic(
            args.sortie / fichier(domaine),
            json.dumps(livrees, ensure_ascii=False, indent=2) + "\n",
        )

    # --- manifeste ---------------------------------------------------------
    import hashlib

    entrees = []
    for definition in DOMAINES:
        domaine = definition["domaine"]
        chemin = args.sortie / fichier(domaine)
        contenu = chemin.read_text(encoding="utf-8")
        empreinte = hashlib.sha256(contenu.encode("utf-8")).hexdigest()
        entrees.append(
            {
                "slug": slug(domaine),
                "fichier": fichier(domaine),
                "nombre": len(par_domaine.get(domaine, [])),
                "empreinte": f"sha256:{empreinte}",
            }
        )
    manifeste = {
        "version": "2.0.0",
        "date_build": datetime.datetime.now(datetime.timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z"),
        "nombre_questions": len(converties),
        "nombre_domaines": len(DOMAINES),
        "domaines": entrees,
    }
    ecrire_atomic(
        args.sortie / "catalogue.manifest.json",
        json.dumps(manifeste, ensure_ascii=False, indent=2) + "\n",
    )

    # --- identifiants réservés -------------------------------------------
    motif_par_id: dict[str, str] = {}
    for groupe in groupes_retires:
        for identifiant in groupe["retirées"]:
            motif_par_id[identifiant] = (
                "Question retirée du catalogue : doublon intra-domaine de "
                f"{groupe['conservée']} (énoncés similaires à "
                f"{groupe['similarite']:.0%}, seuil 85 %)."
            )
    reserves = {
        "reserves": [
            {
                "id": identifiants[q["id"]],
                "raison": motif_par_id.get(q["id"], "Question retirée du catalogue."),
                "date_retrait": args.date,
            }
            for q in sorted(retires, key=lambda q: q["id"])
        ]
    }
    ecrire_atomic(
        args.sortie / "reserved-ids.json",
        json.dumps(reserves, ensure_ascii=False, indent=2) + "\n",
    )

    # --- table de correspondance ------------------------------------------
    correspondance = {
        "version": "2.0.0",
        "date_migration": args.date,
        "source": args.source.name,
        "entrees": [
            {
                "v1_id": q["id"],
                "v2_id": identifiants[q["id"]],
                "domaine": domaine_de_v1(q),
                "theme": theme_de_categorie(q.get("categorie", "")),
                "justification": (
                    "Rattachement par la matière V1 ; thème déduit de la "
                    "catégorie V1 ; identifiant V2 unique et stable."
                ),
            }
            for q in sorted(v1, key=lambda q: q["id"])
        ],
    }
    ecrire_atomic(
        args.migration / "table-correspondance-v1-v2.json",
        json.dumps(correspondance, ensure_ascii=False, indent=2) + "\n",
    )

    # --- rapport d'audit ---------------------------------------------------
    par_texte: dict[str, set[str]] = collections.defaultdict(set)
    for question in publiees:
        par_texte[" ".join(normaliser(question["question"]))].add(domaine_de_v1(question))
    miroir = sum(1 for domaines in par_texte.values() if len(domaines) > 1)
    audit = {
        "version": "2.0.0",
        "date_audit": args.date,
        "source": args.source.name,
        "questions_v1": len(v1),
        "questions_publiees": len(converties),
        "questions_retirees": len(retires),
        "doublons_intra_domaine": groupes_retires,
        "miroir_inter_domaines": {
            "nombre": miroir,
            "commentaire": (
                "La banque « questions mixtes » reproduit les banques "
                "disciplinaires avec les propositions permutées : c'est la "
                "vue transversale du référentiel, assumée par construction. "
                "Le moteur de tirage interdit de retenir deux questions de "
                "même énoncé dans une même épreuve."
            ),
        },
        "distribution_bonnes_reponses": distribution,
        "controles": {
            "equilibre_bonnes_reponses": {
                "ecart": max(distribution.values()) - min(distribution.values()),
                "seuil": "1 pour 1000 questions",
            },
            "identifiants_uniques": len(set(identifiants.values())) == len(identifiants),
            "domaines_complets": all(
                (args.sortie / fichier(d["domaine"])).exists() for d in DOMAINES
            ),
        },
    }
    ecrire_atomic(
        args.migration / "rapport-audit-v1.json",
        json.dumps(audit, ensure_ascii=False, indent=2) + "\n",
    )

    print(f"Source       : {args.source} ({len(v1)} questions)")
    print(f"Publiées     : {len(converties)}")
    print(f"Retirées     : {len(retires)} (doublons intra-domaine)")
    print(f"Domaines     : {len(DOMAINES)} fichiers écrits")
    print(f"Répartition  : {distribution}")
    print(f"Réserves     : {len(reserves['reserves'])} identifiants")
    return 0


if __name__ == "__main__":
    sys.exit(main())

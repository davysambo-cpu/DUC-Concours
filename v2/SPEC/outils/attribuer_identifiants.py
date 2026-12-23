#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
attribuer_identifiants.py — Attribution des identifiants DUC-V2.

Cet outil est l'outil d'écriture du cahier des charges : il attribue les
identifiants numériques définitifs aux exigences et réécrit les documents.

Deux modes :

  `--attribuer`     (défaut) n'attribue que les exigences qui portent encore
                    l'identifiant provisoire `DUC-V2-000`. Les identifiants
                    déjà attribués ne sont **jamais** modifiés.

  `--initialiser`  réattribue **tous** les identifiants depuis zéro, en
                    respectant l'ordre de lecture normatif et les bandes
                    réservées par couche. Les références en prose et en
                    tableau sont **remappées** en conséquence. À n'utiliser
                    que lors d'une refonte de la numérotation.

Principes :

  * Une exigence est identifiée par son **occurrence de définition
    canonique** : le premier endroit où elle est énoncée, dans l'ordre de
    lecture normatif (couche, puis fichier, puis ligne).
  * Les réénoncés sont des **alias** : ils portent le même identifiant
    suivi de la mention `(alias)`.
  * Les identifiants sont **stables** : l'ajout d'une exigence ne renumérote
    aucune exigence existante.
  * Les numéros libres d'une bande sont des **réserves** : ils ne sont
    jamais réattribués.
  * Aucun regroupement par similarité n'est effectué.

Usage :
    python3 SPEC/outils/attribuer_identifiants.py --attribuer
    python3 SPEC/outils/attribuer_identifiants.py --initialiser
    python3 SPEC/outils/attribuer_identifiants.py --simuler
"""

from __future__ import annotations

import argparse
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

from spec_commun import (  # noqa: E402
    BANDES,
    COUCHES,
    NON_ATTRIBUE,
    RACINE,
    RE_ALIAS,
    RE_DEFINITION,
    RE_MARQUEUR,
    documents,
    lignes_normatives,
)

#: Toute mention d'identifiant, quel que soit son rôle.
RE_ID = re.compile(r"DUC-V2-(\d{3})")

#: Préfixe d'une exigence encore provisoire, sous forme de marqueur.
RE_PREFIXE_MARQUEUR = re.compile(r"^\*\*(@@[A-Za-z0-9\-_]+@@)\.\*\*")


class Entree:
    """Une occurrence d'exigence : définition canonique ou alias."""

    __slots__ = ("genre", "numero", "couche", "fichier", "ligne", "nouveau", "span")

    def __init__(self, genre, numero, couche, fichier, ligne, span=None):
        self.genre = genre  # "definition" | "alias"
        self.numero = numero
        self.couche = couche
        self.fichier = fichier
        self.ligne = ligne
        self.nouveau: int | None = None
        #: (début, fin) de l'identifiant dans la ligne, s'il existe.
        self.span: tuple[int, int] | None = span

    @property
    def cle(self) -> tuple[str, int]:
        return (self.fichier, self.ligne)

    @property
    def rang(self) -> tuple[int, str, int]:
        return (COUCHES.index(self.couche), self.fichier, self.ligne)


class Reference:
    """Une mention d'identifiant qui n'est ni une définition ni un alias."""

    __slots__ = ("numero", "fichier", "ligne", "span")

    def __init__(self, numero, fichier, ligne, span):
        self.numero = numero
        self.fichier = fichier
        self.ligne = ligne
        self.span = span

    @property
    def cle(self) -> tuple[str, int]:
        return (self.fichier, self.ligne)


def analyser() -> tuple[list[Entree], list[Reference], list[dict]]:
    entrees: list[Entree] = []
    references: list[Reference] = []
    anomalies: list[dict] = []

    for chemin in documents():
        rel = str(chemin.relative_to(RACINE))
        couche = chemin.parent.name
        for index, ligne in lignes_normatives(chemin):
            m_marqueur = RE_PREFIXE_MARQUEUR.match(ligne)
            m_def = RE_DEFINITION.match(ligne)
            m_alias = RE_ALIAS.match(ligne)
            occurrences = list(RE_ID.finditer(ligne))

            if m_marqueur:
                entrees.append(
                    Entree(
                        "definition",
                        int(NON_ATTRIBUE),
                        couche,
                        rel,
                        index,
                        span=m_marqueur.span(1),
                    )
                )
                for autre in occurrences:
                    references.append(
                        Reference(int(autre.group(1)), rel, index, autre.span())
                    )
                continue

            if m_def or m_alias:
                if not occurrences:
                    anomalies.append(
                        {
                            "type": "identifiant-absent",
                            "fichier": rel,
                            "ligne": index,
                            "detail": "La ligne ressemble à une définition "
                            "mais ne porte aucun identifiant.",
                        }
                    )
                    continue
                # Sur une ligne de définition, la **première** mention est
                # l'identifiant de l'exigence ; les suivantes sont des
                # références, à remapper comme les autres.
                identifiant = occurrences[0]
                entrees.append(
                    Entree(
                        "definition" if m_def else "alias",
                        int(identifiant.group(1)),
                        couche,
                        rel,
                        index,
                        span=identifiant.span(),
                    )
                )
                for autre in occurrences[1:]:
                    references.append(
                        Reference(int(autre.group(1)), rel, index, autre.span())
                    )
                continue

            if RE_MARQUEUR.search(ligne):
                anomalies.append(
                    {
                        "type": "marqueur-symbolique-residuel",
                        "fichier": rel,
                        "ligne": index,
                        "detail": "Un marqueur '@@…@@' subsiste hors "
                        "définition d'exigence.",
                    }
                )
            for autre in occurrences:
                references.append(
                    Reference(int(autre.group(1)), rel, index, autre.span())
                )
    return entrees, references, anomalies


def verifier_definitions(entrees: list[Entree], anomalies: list[dict]) -> None:
    vus: dict[int, Entree] = {}
    for entree in entrees:
        if entree.genre != "definition":
            continue
        if entree.numero in vus:
            anomalies.append(
                {
                    "type": "identifiant-defini-plusieurs-fois",
                    "fichier": entree.fichier,
                    "ligne": entree.ligne,
                    "detail": f"DUC-V2-{entree.numero:03d} est défini une "
                    "seconde fois.",
                }
            )
            continue
        vus[entree.numero] = entree


def _numero_libre(occupes: set[int], debut: int, fin: int) -> int | None:
    return next((n for n in range(debut, fin + 1) if n not in occupes), None)


def plan_initialiser(entrees: list[Entree], anomalies: list[dict]) -> None:
    """Réattribue tous les identifiants depuis zéro, dans l'ordre de lecture."""
    occupes: set[int] = set()
    for entree in sorted(
        (e for e in entrees if e.genre == "definition"), key=lambda e: e.rang
    ):
        bande = BANDES.get(entree.couche)
        if bande is None:
            anomalies.append(
                {
                    "type": "couche-inconnue",
                    "fichier": entree.fichier,
                    "ligne": entree.ligne,
                    "detail": f"La couche {entree.couche} n'a pas de bande.",
                }
            )
            continue
        debut, fin = bande
        candidat = _numero_libre(occupes, debut, fin)
        if candidat is None:
            anomalies.append(
                {
                    "type": "bande-epuisee",
                    "fichier": entree.fichier,
                    "ligne": entree.ligne,
                    "detail": f"La bande {entree.couche} ({debut:03d}–{fin:03d}) "
                    "est épuisée.",
                }
            )
            continue
        occupes.add(candidat)
        entree.nouveau = candidat


def plan_attribuer(entrees: list[Entree], anomalies: list[dict]) -> None:
    """Attribue les seuls identifiants provisoires, sans rien modifier d'autre."""
    occupes = {
        e.numero
        for e in entrees
        if e.genre == "definition" and e.numero != int(NON_ATTRIBUE)
    }
    provisoires = []
    for entree in entrees:
        if entree.genre != "definition":
            continue
        if entree.numero == int(NON_ATTRIBUE):
            provisoires.append(entree)
            continue
        bande = BANDES.get(entree.couche)
        if bande is None:
            anomalies.append(
                {
                    "type": "couche-inconnue",
                    "fichier": entree.fichier,
                    "ligne": entree.ligne,
                    "detail": f"La couche {entree.couche} n'a pas de bande.",
                }
            )
            continue
        debut, fin = bande
        if not (debut <= entree.numero <= fin):
            anomalies.append(
                {
                    "type": "identifiant-hors-bande",
                    "fichier": entree.fichier,
                    "ligne": entree.ligne,
                    "detail": f"DUC-V2-{entree.numero:03d} est hors de la bande "
                    f"{entree.couche} ({debut:03d}–{fin:03d}).",
                }
            )
            continue
        entree.nouveau = entree.numero

    for entree in sorted(provisoires, key=lambda e: e.rang):
        debut, fin = BANDES.get(entree.couche, (1, 0))
        candidat = _numero_libre(occupes, debut, fin)
        if candidat is None:
            anomalies.append(
                {
                    "type": "bande-epuisee",
                    "fichier": entree.fichier,
                    "ligne": entree.ligne,
                    "detail": f"La bande {entree.couche} est épuisée.",
                }
            )
            continue
        occupes.add(candidat)
        entree.nouveau = candidat


def resoudre_alias(entrees: list[Entree], anomalies: list[dict]) -> None:
    """Rattache chaque alias à l'identifiant définitif de son exigence."""
    table: dict[int, int] = {}
    for entree in entrees:
        if entree.genre == "definition" and entree.nouveau is not None:
            table.setdefault(entree.numero, entree.nouveau)
    for entree in entrees:
        if entree.genre != "alias":
            continue
        cible = table.get(entree.numero)
        if cible is None:
            anomalies.append(
                {
                    "type": "alias-orphelin",
                    "fichier": entree.fichier,
                    "ligne": entree.ligne,
                    "detail": f"DUC-V2-{entree.numero:03d} est cité en alias "
                    "sans définition correspondante.",
                }
            )
            continue
        entree.nouveau = cible


def table_remap(entrees: list[Entree]) -> dict[int, int]:
    """Table de remappage : ancien numéro → nouveau numéro."""
    table: dict[int, int] = {}
    for entree in entrees:
        if entree.genre == "definition" and entree.nouveau is not None:
            table.setdefault(entree.numero, entree.nouveau)
    return table


def reecrire(
    entrees: list[Entree], references: list[Reference], table: dict[int, int]
) -> tuple[dict[str, str], list[dict]]:
    par_cle: dict[tuple[str, int], Entree] = {e.cle: e for e in entrees}
    refs_par_cle: dict[tuple[str, int], list[Reference]] = {}
    for reference in references:
        refs_par_cle.setdefault(reference.cle, []).append(reference)

    anomalies: list[dict] = []
    reecrits: dict[str, str] = {}
    for chemin in documents():
        rel = str(chemin.relative_to(RACINE))
        lignes = chemin.read_text(encoding="utf-8").splitlines()
        nouvelles = []
        for index, ligne in enumerate(lignes, start=1):
            entree = par_cle.get((rel, index))
            refs = refs_par_cle.get((rel, index), [])
            if entree is None and not refs:
                nouvelles.append(ligne)
                continue

            remplacements: list[tuple[int, int, str]] = []
            if entree is not None and entree.nouveau is not None and entree.span:
                remplacements.append(
                    (entree.span[0], entree.span[1], f"DUC-V2-{entree.nouveau:03d}")
                )
            for reference in refs:
                nouveau = table.get(reference.numero)
                if nouveau is None:
                    anomalies.append(
                        {
                            "type": "reference-non-resolue",
                            "fichier": rel,
                            "ligne": index,
                            "detail": f"DUC-V2-{reference.numero:03d} est "
                            "référencé sans être défini.",
                        }
                    )
                    continue
                remplacements.append(
                    (
                        reference.span[0],
                        reference.span[1],
                        f"DUC-V2-{nouveau:03d}",
                    )
                )

            # Les remplacements sont appliqués de la fin vers le début, pour
            # que les positions restent valides.
            for debut, fin, texte in sorted(remplacements, reverse=True):
                ligne = ligne[:debut] + texte + ligne[fin:]
            nouvelles.append(ligne)
        reecrits[rel] = "\n".join(nouvelles) + "\n"
    return reecrits, anomalies


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--initialiser",
        action="store_true",
        help="réattribue tous les identifiants (réinitialisation complète)",
    )
    parser.add_argument(
        "--attribuer",
        action="store_true",
        help="attribue les identifiants provisoires manquants (défaut)",
    )
    parser.add_argument("--simuler", action="store_true", help="n'écrit rien")
    args = parser.parse_args(argv)

    entrees, references, anomalies = analyser()
    if not args.initialiser:
        verifier_definitions(entrees, anomalies)

    if args.initialiser:
        plan_initialiser(entrees, anomalies)
    else:
        plan_attribuer(entrees, anomalies)
    resoudre_alias(entrees, anomalies)

    for entree in entrees:
        if entree.nouveau is None:
            anomalies.append(
                {
                    "type": "identifiant-non-resolu",
                    "fichier": entree.fichier,
                    "ligne": entree.ligne,
                    "detail": f"L'occurrence DUC-V2-{entree.numero:03d} n'a "
                    "pas pu être rattachée.",
                }
            )

    reecrits, anomalies_rewrite = reecrire(
        entrees, references, table_remap(entrees)
    )
    anomalies.extend(anomalies_rewrite)

    if anomalies:
        print(f"{len(anomalies)} anomalie(s) — aucune écriture effectuée :")
        for a in anomalies:
            print(f"  • {a['type']} : {a['fichier']}:{a['ligne']} — {a['detail']}")
        return 1

    compteurs: dict[str, int] = {}
    for entree in entrees:
        if entree.genre != "definition":
            continue
        compteurs[entree.couche] = compteurs.get(entree.couche, 0) + 1
    for couche in COUCHES:
        if couche in compteurs:
            debut, fin = BANDES[couche]
            print(
                f"  {couche:20s} {compteurs[couche]:4d} exigences  "
                f"bande {debut:03d}–{fin:03d}"
            )
    print(
        f"  {'TOTAL':20s} {sum(compteurs.values()):4d} exigences  "
        f"{len([e for e in entrees if e.genre == 'alias'])} alias"
    )

    if args.simuler:
        print("\nSimulation — aucune écriture effectuée.")
        return 0

    temporaires = []
    for rel, contenu in reecrits.items():
        cible = RACINE / rel
        tmp = cible.with_suffix(cible.suffix + ".tmp")
        tmp.write_text(contenu, encoding="utf-8")
        temporaires.append((tmp, cible))
    for tmp, cible in temporaires:
        tmp.replace(cible)
    print(f"\n{len(reecrits)} document(s) réécrit(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())

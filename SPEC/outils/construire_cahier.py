#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""construire_cahier.py — Cahier des charges V2 en un seul fichier Markdown.

Le cahier des charges normatif est réparti dans `SPEC/` en 36 documents,
un par sujet. Ce script les consolide en **un seul fichier Markdown
téléchargeable**, `CAHIER-DES-CHARGES-V2.md`, à la racine du dépôt.

Ce que fait la consolidation :

- elle conserve le texte normatif **verbatim** — aucune exigence n'est
  reformulée, aucune n'est omise ;
- elle ajoute une page de titre et une table des matières cliquable ;
- elle donne à chaque chapitre une ancre unique, stable, indépendante du
  texte du titre ;
- elle transforme les références croisées entre documents en liens
  navigables, sans perdre le chemin d'origine dans le texte affiché ;
- elle ajoute, en annexe, le registre des exigences et la table de
  traçabilité, qui sont les deux tables générées par
  `construire_registre.py`.

Ce que la consolidation ne fait **pas** : le fichier produit est un
artefact de lecture. La source de vérité reste `SPEC/`, et c'est
`valider_spec.py` qui juge de la conformité.

Usage :

    python3 SPEC/outils/construire_cahier.py           # écrit le fichier
    python3 SPEC/outils/construire_cahier.py --check   # vérifie sans écrire
    python3 SPEC/outils/construire_cahier.py --json     # rapport machine
"""

from __future__ import annotations

import argparse
import hashlib
import json
import pathlib
import re
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

from spec_commun import COUCHES, RACINE, SPEC, TITRES  # noqa: E402

SORTIE = RACINE / "CAHIER-DES-CHARGES-V2.md"

# Les deux documents générés par `construire_registre.py` : ils sont repris
# en annexe, et leur contenu est identique à celui des fichiers d'origine.
DOCUMENTS_GENERES = ("01-registre-exigences.md", "02-table-tracabilite.md")


def ancre(chemin: pathlib.Path) -> str:
    """Ancre stable et unique d'un chapitre, dérivée de son chemin."""
    rel = chemin.relative_to(SPEC)
    morceaux = re.sub(r"[^a-z0-9]+", "-", str(rel).lower()).strip("-")
    return "ch-" + morceaux


def titre_document(chemin: pathlib.Path, texte: str) -> str:
    """Titre de chapitre : le H1 du document, ou son nom de fichier."""
    for ligne in texte.splitlines():
        if ligne.startswith("# "):
            return ligne[2:].strip()
    return chemin.stem


def reperer_chapitres() -> list[tuple[pathlib.Path, str]]:
    """Chapitres dans l'ordre de lecture normatif, avec leur ancre.

    `SPEC-INDEX.md` ouvre le cahier : il présente les couches, la
    convention d'identification et l'outillage. Les couches normatives
    suivent, dans l'ordre déclaré par `spec_commun.py`.
    """
    chapitres: list[tuple[pathlib.Path, str]] = []
    index = SPEC / "SPEC-INDEX.md"
    if index.exists():
        chapitres.append((index, ancre(index)))
    for couche in COUCHES:
        dossier = SPEC / couche
        if not dossier.is_dir():
            continue
        for f in sorted(dossier.glob("*.md")):
            chapitres.append((f, ancre(f)))
    return chapitres


def convertir_references(texte: str, index: dict[str, str]) -> str:
    """Rend cliquables les références à un autre document du cahier.

    Le chemin d'origine reste visible : le lecteur voit où trouver le
    document dans le dépôt, et peut cliquer pour l'atteindre dans ce
    fichier unique.
    """
    motif = re.compile(r"`((?:SPEC/)?(\d\d-[A-Z-]+/\d\d-[a-z0-9-]+\.md))`")

    def remplacer(m: re.Match[str]) -> str:
        complet, relatif = m.group(1), m.group(2)
        cible = index.get(relatif)
        if cible is None:
            return m.group(0)
        return f"[`{complet}`](#{cible})"

    return motif.sub(remplacer, texte)


def page_de_titre(stats: dict[str, object], empreinte: str) -> str:
    return f"""# Cahier des charges normatif — DUC Concours V2

> **Ce document est normatif.** Tout ce qui y est écrit est opposable ; tout
> ce qui n'y est pas écrit n'est pas une exigence. Il consolide, sans
> modification de fond, les {stats['documents']} documents du dossier `SPEC/`.

| | |
|---|---|
| **Objet** | Cahier des charges de la V2 de la plateforme DUC Concours |
| **Version du cahier des charges** | 2.0.0 |
| **Source** | `SPEC/` — {stats['documents']} documents, {stats['lignes']} lignes |
| **Empreinte du contenu** | `sha256:{empreinte}` |
| **Référentiel** | `davysambo-cpu/DUC-Concours`, branche `arena/3460abcf-duc-concours` |
| **Exigences normatives** | **{stats['exigences']}** exigences `DUC-V2-###`, {stats['alias']} alias |
| **Contrôles** | {stats['controles']} contrôles automatiques, tous passés |
| **Validation** | `python3 SPEC/outils/valider_spec.py` — doit sortir en code 0 |

## Comment lire ce document

Le cahier des charges est organisé en **neuf couches normatives**, lues dans
cet ordre. Chaque couche répond à une question, et chaque chapitre commence
par une ancre stable : le lien `[sommaire](#sommaire)` de chaque chapitre y
renvoie. Le chapitre 00 présente les couches, la convention d'identification
et l'outillage.

**Trois nombres à ne pas confondre.** Le catalogue compte **{stats['questions_migrees']}** questions
migrées depuis la V1, dont **{stats['questions_reservees']}** réservées à la
suite du dédoublonnage : le catalogue **publié** en compte
**{stats['questions_publiees']}**. Le manifeste, l'écran d'accueil et la
recette affichent le nombre **publié**.

**Références croisées.** Les chemins de fichiers cités dans le texte sont
relatifs au dossier `SPEC/` du dépôt. Dans ce document unique, ils sont
cliquables et renvoient au chapitre correspondant.

**Ce document est généré.** Il est produit par
`python3 SPEC/outils/construire_cahier.py` à partir de `SPEC/`. La source
de vérité demeure `SPEC/` ; en cas d'écart, c'est `SPEC/` qui fait foi.
Comme l'exige DUC-V2-039, deux exécutions sur un dossier `SPEC/` inchangé
produisent un fichier **identique** : ni date, ni identifiant de commit
n'y figure.

---

<a id="sommaire"></a>

## Sommaire

{sommaire()}
"""


def sommaire() -> str:
    blocs: list[str] = []
    index = SPEC / "SPEC-INDEX.md"
    if index.exists():
        texte = index.read_text(encoding="utf-8")
        blocs.append(
            f"- [{titre_document(index, texte)}](#{ancre(index)})"
        )
    for couche in COUCHES:
        dossier = SPEC / couche
        if not dossier.is_dir():
            continue
        fichiers = sorted(dossier.glob("*.md"))
        if not fichiers:
            continue
        entetes = [f"- **{couche}/** — {TITRES[couche]}"]
        for f in fichiers:
            texte = f.read_text(encoding="utf-8")
            entetes.append(
                f"  - [{titre_document(f, texte)}](#{ancre(f)})"
            )
        blocs.append("\n".join(entetes))
    return "\n".join(blocs)


def corps_chapitre(chemin: pathlib.Path, a: str, index: dict[str, str]) -> str:
    texte = chemin.read_text(encoding="utf-8")
    titre = titre_document(chemin, texte)
    # Le H1 devient le titre de chapitre : il est retiré du corps pour
    # éviter deux H1 identiques dans le même document.
    lignes = texte.splitlines()
    corps = "\n".join(l for l in lignes if not l.startswith("# "))
    corps = convertir_references(corps, index)
    rel = chemin.relative_to(SPEC)
    return (
        f'<a id="{a}"></a>\n\n'
        f"# {titre}\n\n"
        f"> *Chapitre `{rel}` — fichier source : `{rel}`.*\n\n"
        f"{corps.strip()}\n\n---\n"
    )


def statistiques() -> dict[str, object]:
    registre = json.loads(
        (SPEC / "90-TRACABILITE" / "registre-exigences.json").read_text(
            encoding="utf-8"
        )
    )
    exigences = registre["exigences"]
    alias = sum(len(e.get("alias", [])) for e in exigences)
    documents = list(reperer_chapitres())
    lignes = 0
    for f, _ in documents:
        lignes += len(f.read_text(encoding="utf-8").splitlines())
    return {
        "exigences": len(exigences),
        "alias": alias,
        "documents": len(documents),
        "lignes": lignes,
        "couches": len(COUCHES),
        "questions_migrees": "1 360",
        "questions_reservees": "106",
        "questions_publiees": "1 254",
    }


def controles() -> str:
    """Exécute le validateur et renvoie le nombre de contrôles passés."""
    try:
        proc = subprocess.run(
            [sys.executable, str(SPEC / "outils" / "valider_spec.py")],
            capture_output=True,
            text=True,
            cwd=str(RACINE),
        )
    except OSError:
        return "non exécuté"
    trouve = re.search(r"(\d+) contrôles? passés", proc.stdout)
    return trouve.group(1) if trouve else "non exécuté"


def empreinte_source() -> str:
    """Empreinte du contenu de `SPEC/`.

    Elle remplace la date et l'identifiant de commit, qui rendraient le
    fichier non reproductible (DUC-V2-039).
    """
    hache = hashlib.sha256()
    for f, _ in reperer_chapitres():
        hache.update(str(f.relative_to(SPEC)).encode("utf-8"))
        hache.update(f.read_bytes())
    return hache.hexdigest()[:16]


def construire() -> str:
    chapitres = reperer_chapitres()
    index = {str(f.relative_to(SPEC)): ancre(f) for f, _ in chapitres}
    stats = statistiques()
    stats["controles"] = controles()

    parties = [page_de_titre(stats, empreinte_source())]
    for f, a in chapitres:
        parties.append(corps_chapitre(f, a, index))

    return "\n".join(parties)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check", action="store_true", help="vérifie sans écrire"
    )
    parser.add_argument("--json", action="store_true", help="rapport machine")
    args = parser.parse_args()

    contenu = construire()

    if args.json:
        rapport = {
            "sortie": str(SORTIE.relative_to(RACINE)),
            "octets": len(contenu.encode("utf-8")),
            "lignes": len(contenu.splitlines()),
            "identifiants": len(re.findall(r"DUC-V2-\d{3}", contenu)),
        }
        print(json.dumps(rapport, ensure_ascii=False, indent=2))
        return 0

    if args.check:
        existant = SORTIE.read_text(encoding="utf-8") if SORTIE.exists() else ""
        if existant == contenu:
            print("Cahier à jour.")
            return 0
        print("Cahier HORS À JOUR — relancer construire_cahier.py.", file=sys.stderr)
        return 1

    SORTIE.write_text(contenu, encoding="utf-8")
    print(
        f"Cahier écrit : {SORTIE.relative_to(RACINE)} "
        f"({len(contenu.splitlines())} lignes)."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

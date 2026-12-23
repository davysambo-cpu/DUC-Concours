#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
test_pipeline.py — Tests de la chaîne de production de contenu.

Couvre (SPEC/60-TESTS/01-strategie-et-plan.md §6) : l'acceptation d'un lot
valide, le refus d'un lot malformé, la détection des doublons exacts et
proches, les motifs interdits, le mode tolérant, l'unicité d'affichage des
anomalies, le format du rapport, l'atomicité et le caractère non destructif
de l'import, l'archivage, l'exigence de relecture et l'échec de compilation
sur un catalogue vide.

Les tests n'utilisent **pas** le catalogue de production pour tester la
logique (DUC-V2-626) : ils construisent leurs propres fixtures. Un test de
non-régression valide néanmoins le catalogue livré contre le schéma
(DUC-V2-627).
"""

from __future__ import annotations

import json
import pathlib
import shutil
import sys

import pytest

RACINE = pathlib.Path(__file__).resolve().parents[2]
if str(RACINE) not in sys.path:
    sys.path.insert(0, str(RACINE))

from outils.commandes.compiler_catalogue import compiler
from outils.commandes.importer_lot import encoder
from outils.commandes.controler_lot import controler
from outils.commandes.importer_lot import main as importer
from outils.controleurs.detecteur_doublons import detecter, normaliser
from outils.controleurs.validateur_lot import DOMAINES
from outils.controleurs.validateur_lot import (
    controler_lot,
    decoder_base64,
    decoder_question,
    encoder_base64,
    identifiant_derive,
    normaliser_question,
    resume,
)
from outils.controleurs.validateur_schema import charger_schema, valider

SCHEMAS = RACINE / "data" / "schemas"
CATALOGUE = RACINE / "data" / "catalogue"

#: Fichiers de domaine attendus par la compilation.
NOMS_FICHIERS = [
    "mathematiques.json",
    "physique.json",
    "chimie.json",
    "biologie.json",
    "svt.json",
    "culture-generale.json",
    "burkina-faso.json",
    "questions-mixtes.json",
    "technologie-generale.json",
    "electrotechnique.json",
    "electronique.json",
    "energies-renouvelables.json",
    "energie-photovoltaique.json",
    "machines-industrielles.json",
    "transformateurs.json",
]

#: Domaines déclarés par le validateur, dans le même ordre.
assert len(DOMAINES) == len(NOMS_FICHIERS)


# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------


def question(
    identifiant: str = "IAE-ELEC-9001",
    *,
    enonce: str = "Quelle grandeur mesure un ampèremètre branché en série ?",
    options: list[str] | None = None,
    bonne: int = 0,
    theme: str = "Mesures électriques",
    explication: str = "L'ampèremètre se branche en série et mesure l'intensité.",
) -> dict:
    """Question canonique de test."""
    return {
        "id": identifiant,
        "domaine": "electrotechnique",
        "theme": theme,
        "type": "single",
        "question": enonce,
        "options": options
        or [
            "L'intensité du courant",
            "La tension entre deux points",
            "La résistance du conducteur",
            "La puissance consommée",
        ],
        "reponses_correctes": [bonne],
        "explication": explication,
        "difficulte": "facile",
        "references": [],
        "version": 1,
        "date_creation": "2026-01-01",
        "date_derniere_modification": "2026-01-01",
        "statut": "publie",
        "origine": {
            "v1_id": "",
            "famille": "IAE",
            "lot": "",
            "migration_note": "",
        },
    }


def lot_valide(nombre: int = 4) -> dict:
    """Lot valide dont les bonnes réponses sont équilibrées."""
    questions = []
    for index in range(nombre):
        base = question(f"IAE-ELEC-90{index:02d}")
        base["reponses_correctes"] = [index % 4]
        base["question"] = (
            f"Question de contrôle numéro {index + 1} : "
            "quelle est la grandeur mesurée par cet appareil de mesure ?"
        )
        questions.append(base)
    return {
        "lot": "ELEC-TEST-001",
        "domaine": "electrotechnique",
        "questions": questions,
    }


@pytest.fixture()
def catalogue_temporaire(tmp_path: pathlib.Path) -> pathlib.Path:
    """Catalogue minimal : les quinze domaines, presque vides.

    La compilation exige la présence de tous les fichiers de domaine :
    le fixture en crée donc un par domaine, vide sauf celui qui est testé.
    """
    dossier = tmp_path / "catalogue"
    dossier.mkdir()
    (dossier / "reserved-ids.json").write_text(
        json.dumps({"reserves": []}), encoding="utf-8"
    )
    for nom in NOMS_FICHIERS:
        (dossier / nom).write_text("[]", encoding="utf-8")
    return dossier


# ---------------------------------------------------------------------------
# Acceptation d'un lot valide
# ---------------------------------------------------------------------------


def test_un_lot_valide_est_accepte() -> None:
    problemes = controler_lot(lot_valide())
    bloquants = [p for p in problemes if p.get("severite") == "bloquant"]
    assert bloquants == [], bloquants


def test_un_lot_valide_passe_la_compilation_du_domaine() -> None:
    rapport = controler(lot_valide(), None)
    assert rapport[0] is True
    assert rapport[1]["resume"] == {}
    assert rapport[1]["nombre_questions"] == 4


# ---------------------------------------------------------------------------
# Refus d'un lot malformé
# ---------------------------------------------------------------------------


def test_un_lot_vide_est_refuse() -> None:
    problemes = controler_lot({"domaine": "electrotechnique", "questions": []})
    assert any(p["type"] == "lot-vide" for p in problemes)


def test_un_element_non_objet_est_refuse() -> None:
    problemes = controler_lot({"domaine": "electrotechnique", "questions": ["pas un objet"]})
    assert any(p["type"] == "question-invalide" for p in problemes)


def test_une_question_sans_explication_est_refusee() -> None:
    lot = lot_valide(1)
    lot["questions"][0]["explication"] = ""
    problemes = controler_lot(lot)
    assert any(p["type"] == "explication-absente" for p in problemes)


def test_une_question_sans_quatre_propositions_est_refusee() -> None:
    lot = lot_valide(1)
    lot["questions"][0]["options"] = ["une seule proposition"]
    problemes = controler_lot(lot)
    assert any(p["type"] == "nombre-options" for p in problemes)


def test_une_bonne_reponse_absente_est_refusee() -> None:
    lot = lot_valide(1)
    lot["questions"][0]["reponses_correctes"] = []
    problemes = controler_lot(lot)
    assert any(p["type"] == "reponses-vides" for p in problemes)


def test_un_identifiant_non_conforme_est_refuse() -> None:
    lot = lot_valide(1)
    lot["questions"][0]["id"] = "pas-un-identifiant"
    problemes = controler_lot(lot)
    assert any(p["type"] == "format-identifiant" for p in problemes)


def test_un_domaine_hors_parcours_energie_est_refuse() -> None:
    lot = lot_valide(1)
    lot["questions"][0]["domaine"] = "domaine-inexistant"
    problemes = controler_lot(lot)
    assert any(p["type"] == "domaine-inconnu" for p in problemes)


def test_un_identifiant_duplique_dans_le_lot_est_refuse() -> None:
    lot = lot_valide(2)
    lot["questions"][1]["id"] = lot["questions"][0]["id"]
    problemes = controler_lot(lot)
    assert any(p["type"] == "identifiant-duplique" for p in problemes)


# ---------------------------------------------------------------------------
# Normalisation du format entrant
# ---------------------------------------------------------------------------


def test_le_format_entrant_est_normalise() -> None:
    entrant = {
        "id_temporaire": "IAE-ELEC-9001",
        "texte": "Quelle grandeur mesure un ampèremètre branché en série ?",
        "choix": [
            "L'intensité du courant",
            "La tension entre deux points",
            "La résistance du conducteur",
            "La puissance consommée",
        ],
        "bonne_reponse": "A",
        "explication": "L'ampèremètre se branche en série et mesure l'intensité.",
        "theme": "Mesures électriques",
    }
    normalisee, problemes = normaliser_question(entrant, domaine="electrotechnique")
    assert problemes == []
    assert normalisee["reponses_correctes"] == [0]
    assert normalisee["question"].startswith("Quelle grandeur")
    assert normalisee["options"][0] == "L'intensité du courant"
    assert normalisee["domaine"] == "electrotechnique"
    assert normalisee["id"] == "IAE-ELEC-9001"


def test_une_bonne_reponse_texte_est_resolue() -> None:
    normalisee, problemes = normaliser_question(
        {
            "id_temporaire": "IAE-ELEC-9002",
            "texte": "Quelle grandeur mesure un ampèremètre branché en série ?",
            "choix": [
                "L'intensité du courant",
                "La tension entre deux points",
                "La résistance du conducteur",
                "La puissance consommée",
            ],
            "bonne_reponse": "La tension entre deux points",
        },
        domaine="electrotechnique",
    )
    assert problemes == []
    assert normalisee["reponses_correctes"] == [1]


def test_une_bonne_reponse_inconnue_est_refusee() -> None:
    _, problemes = normaliser_question(
        {
            "id_temporaire": "IAE-ELEC-9003",
            "texte": "Quelle grandeur mesure un ampèremètre branché en série ?",
            "choix": ["a", "b", "c", "d"],
            "bonne_reponse": "Z",
        },
        domaine="electrotechnique",
    )
    assert any(p["type"] == "reponses-vides" for p in problemes)


def test_l_identifiant_derive_suit_le_format_normatif() -> None:
    assert identifiant_derive("IAE-ELEC-001", "ELEC") == "IAE-ELEC-0001"
    assert identifiant_derive("ELEC-014", "ELEC") == "ELEC-ELEC-0014"
    assert identifiant_derive(None, "ELEC", 7) == "NOUV-ELEC-0007"


# ---------------------------------------------------------------------------
# Doublons
# ---------------------------------------------------------------------------


def test_un_doublon_exact_est_detecte() -> None:
    premiere = question("IAE-ELEC-0001")
    seconde = question("IAE-ELEC-0002")
    paires = detecter([premiere, seconde])
    assert len(paires) == 1
    assert paires[0]["similarite"] >= 0.85


def test_deux_questions_differentes_ne_sont_pas_detectees() -> None:
    premiere = question("IAE-ELEC-0001")
    seconde = question(
        "IAE-ELEC-0002",
        enonce="Quel est le principe de fonctionnement d'un transformateur élévateur ?",
    )
    assert detecter([premiere, seconde]) == []


def test_la_normalisation_est_indifferente_aux_accents() -> None:
    assert normaliser("électricité") == normaliser("electricite")


# ---------------------------------------------------------------------------
# Motifs interdits
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    "enonce",
    [
        "Quelle est la bonne réponse, aucune des propositions ne convient ?",
        "TODO : vérifier cette question",
        "Exemple de question : que vaut une résistance ?",
    ],
)
def test_un_motif_interdit_est_refuse(enonce: str) -> None:
    lot = lot_valide(1)
    lot["questions"][0]["question"] = enonce
    problemes = controler_lot(lot)
    assert any(p["type"] == "motif-interdit" for p in problemes)


# ---------------------------------------------------------------------------
# Unicité d'affichage des anomalies
# ---------------------------------------------------------------------------


def test_chaque_anomalie_n_est_affichee_qu_une_fois() -> None:
    lot = lot_valide(2)
    lot["questions"][0]["explication"] = ""
    lot["questions"][1]["explication"] = ""
    problemes = controler_lot(lot)
    messages = [p["message"] for p in problemes]
    assert len(messages) == len(set(messages))


def test_le_resume_compte_par_type_et_par_severite() -> None:
    lot = lot_valide(2)
    lot["questions"][0]["explication"] = ""
    compte = resume(controler_lot(lot))
    assert compte == {"bloquant:explication-absente": 1}


# ---------------------------------------------------------------------------
# Format du rapport
# ---------------------------------------------------------------------------


def test_le_rapport_respecte_le_format_attendu() -> None:
    acceptable, rapport = controler(lot_valide(), None)
    assert set(rapport) >= {
        "fichier",
        "domaine",
        "nombre_questions",
        "acceptable",
        "resume",
        "problemes",
    }
    assert isinstance(rapport["problemes"], list)
    assert acceptable is True


def test_un_rapport_refuse_signale_les_bloquants() -> None:
    lot = lot_valide(1)
    lot["questions"][0]["question"] = "x"
    acceptable, rapport = controler(lot, None)
    assert acceptable is False
    assert rapport["resume"]


# ---------------------------------------------------------------------------
# Import : atomicité, non-destructivité, archivage
# ---------------------------------------------------------------------------


def test_l_import_est_non_destructif_en_simulation(catalogue_temporaire: pathlib.Path) -> None:
    chemin = catalogue_temporaire / "electrotechnique.json"
    chemin.write_text("[]", encoding="utf-8")
    lot = lot_valide(4)
    fichier = catalogue_temporaire / "lot.json"
    fichier.write_text(json.dumps(lot, ensure_ascii=False), encoding="utf-8")

    code = importer(
        [str(fichier), "--catalogue", str(catalogue_temporaire), "--simulation", "--relue"]
    )
    assert code == 0
    assert json.loads(chemin.read_text(encoding="utf-8")) == []


def test_l_import_fusionne_sans_remplacer(catalogue_temporaire: pathlib.Path) -> None:
    chemin = catalogue_temporaire / "electrotechnique.json"
    existant = question("IAE-ELEC-0001")
    chemin.write_text(json.dumps([existant], ensure_ascii=False), encoding="utf-8")

    lot = lot_valide(4)
    fichier = catalogue_temporaire / "lot.json"
    fichier.write_text(json.dumps(lot, ensure_ascii=False), encoding="utf-8")

    code = importer([str(fichier), "--catalogue", str(catalogue_temporaire), "--relue"])
    assert code == 0
    questions = json.loads(chemin.read_text(encoding="utf-8"))
    assert len(questions) == 5
    assert any(q["id"] == "IAE-ELEC-0001" for q in questions)


def test_l_import_archive_le_lot_et_sa_relecture(
    catalogue_temporaire: pathlib.Path,
) -> None:
    lot = lot_valide(4)
    fichier = catalogue_temporaire / "lot.json"
    fichier.write_text(json.dumps(lot, ensure_ascii=False), encoding="utf-8")

    code = importer([str(fichier), "--catalogue", str(catalogue_temporaire), "--relue"])
    assert code == 0
    archive = catalogue_temporaire / "lots"
    assert (archive / "ELEC-TEST-001.json").exists()
    relecture = json.loads(
        (archive / "ELEC-TEST-001.relecture.json").read_text(encoding="utf-8")
    )
    assert relecture["questions_acceptees"] == 4
    assert relecture["date_relecture"]
    assert "relue_par" in relecture


def test_l_import_refuse_un_lot_non_relu(catalogue_temporaire: pathlib.Path) -> None:
    chemin = catalogue_temporaire / "electrotechnique.json"
    chemin.write_text("[]", encoding="utf-8")
    lot = lot_valide(4)
    fichier = catalogue_temporaire / "lot.json"
    fichier.write_text(json.dumps(lot, ensure_ascii=False), encoding="utf-8")

    code = importer([str(fichier), "--catalogue", str(catalogue_temporaire)])
    assert code == 1
    assert json.loads(chemin.read_text(encoding="utf-8")) == []


def test_l_import_refuse_un_lot_bloquant_meme_relu(
    catalogue_temporaire: pathlib.Path,
) -> None:
    chemin = catalogue_temporaire / "electrotechnique.json"
    chemin.write_text("[]", encoding="utf-8")
    lot = lot_valide(1)
    lot["questions"][0]["explication"] = ""
    fichier = catalogue_temporaire / "lot.json"
    fichier.write_text(json.dumps(lot, ensure_ascii=False), encoding="utf-8")

    code = importer([str(fichier), "--catalogue", str(catalogue_temporaire), "--relue"])
    assert code == 1
    assert json.loads(chemin.read_text(encoding="utf-8")) == []
    assert not (catalogue_temporaire / "lots").exists()


def test_le_maintieneur_peut_forcer_sans_relecture(
    catalogue_temporaire: pathlib.Path,
) -> None:
    chemin = catalogue_temporaire / "electrotechnique.json"
    chemin.write_text("[]", encoding="utf-8")
    lot = lot_valide(4)
    fichier = catalogue_temporaire / "lot.json"
    fichier.write_text(json.dumps(lot, ensure_ascii=False), encoding="utf-8")

    code = importer(
        [str(fichier), "--catalogue", str(catalogue_temporaire), "--forcer-sans-relecture"]
    )
    assert code == 0


def test_les_identifiants_reserves_ne_sont_pas_reattribues(
    catalogue_temporaire: pathlib.Path,
) -> None:
    (catalogue_temporaire / "reserved-ids.json").write_text(
        json.dumps({"reserves": [{"id": "IAE-ELEC-0002", "raison": "test"}]}),
        encoding="utf-8",
    )
    chemin = catalogue_temporaire / "electrotechnique.json"
    chemin.write_text("[]", encoding="utf-8")
    lot = lot_valide(4)
    fichier = catalogue_temporaire / "lot.json"
    fichier.write_text(json.dumps(lot, ensure_ascii=False), encoding="utf-8")

    code = importer([str(fichier), "--catalogue", str(catalogue_temporaire), "--relue"])
    assert code == 0
    questions = json.loads(chemin.read_text(encoding="utf-8"))
    identifiants = {q["id"] for q in questions}
    assert "IAE-ELEC-0002" not in identifiants


# ---------------------------------------------------------------------------
# Compilation
# ---------------------------------------------------------------------------


def test_la_compilation_echoue_sur_un_catalogue_vide(tmp_path: pathlib.Path) -> None:
    vide = tmp_path / "vide"
    vide.mkdir()
    (vide / "reserved-ids.json").write_text(
        json.dumps({"reserves": []}), encoding="utf-8"
    )
    with pytest.raises(Exception):
        compiler(vide, SCHEMAS)


def test_la_compilation_echoue_sans_tous_les_fichiers_de_domaine(
    catalogue_temporaire: pathlib.Path,
) -> None:
    (catalogue_temporaire / "physique.json").unlink()
    with pytest.raises(Exception):
        compiler(catalogue_temporaire, SCHEMAS)


def test_le_manifeste_est_ecrit_avec_le_compte_exact(
    catalogue_temporaire: pathlib.Path,
) -> None:
    chemin = catalogue_temporaire / "electrotechnique.json"
    questions = [question(f"IAE-ELEC-{index:04d}") for index in range(1, 5)]
    for index, q in enumerate(questions):
        q["reponses_correctes"] = [index % 4]
        q["question"] = (
            f"Question de contrôle numéro {index + 1} : quelle grandeur "
            "mesure cet appareil de mesure électrique ?"
        )
    chemin.write_text(
        json.dumps([encoder(q) for q in questions], ensure_ascii=False), encoding="utf-8"
    )

    manifeste, rapport = compiler(
        catalogue_temporaire, SCHEMAS, force=True, raison="fixture de test"
    )
    assert manifeste["nombre_questions"] == 4
    bloquants = [
        probleme
        for probleme in rapport.get("problemes", [])
        if probleme.get("severite") == "bloquant"
    ]
    assert bloquants == [], bloquants


def test_la_compilation_refuse_un_catalogue_trop_petit(
    catalogue_temporaire: pathlib.Path,
) -> None:
    with pytest.raises(Exception) as echec:
        compiler(catalogue_temporaire, SCHEMAS)
    assert any(
        probleme["type"] == "catalogue-trop-petit"
        for probleme in getattr(echec.value, "problemes", [])
    )


def test_la_compilation_refuse_un_force_sans_raison(
    catalogue_temporaire: pathlib.Path,
) -> None:
    with pytest.raises(Exception) as echec:
        compiler(catalogue_temporaire, SCHEMAS, force=True)
    assert any(
        probleme["type"] == "force-sans-raison"
        for probleme in getattr(echec.value, "problemes", [])
    )


# ---------------------------------------------------------------------------
# Non-régression : le catalogue de production reste conforme
# ---------------------------------------------------------------------------


def test_le_catalogue_de_production_est_conforme_au_schema() -> None:
    schema = charger_schema(SCHEMAS / "schema-question.json")
    total = 0
    for chemin in sorted(CATALOGUE.glob("*.json")):
        if chemin.name in {"catalogue.manifest.json", "reserved-ids.json"}:
            continue
        for question_lue in json.loads(chemin.read_text(encoding="utf-8")):
            erreurs = valider(decoder_question(question_lue), schema)
            assert erreurs == [], f"{chemin.name} — {erreurs}"
            total += 1
    assert total == 1254, total


def test_le_manifeste_de_production_decrit_le_catalogue() -> None:
    manifeste = json.loads(
        (CATALOGUE / "catalogue.manifest.json").read_text(encoding="utf-8")
    )
    assert manifeste["nombre_questions"] == 1254
    assert manifeste["version"]
    assert len(manifeste["domaines"]) == 15


def test_le_base64_est_reversible() -> None:
    for texte in ["[0,2]", "Une explication accentuée : éàù", ""]:
        encode = encoder_base64(texte)
        assert decoder_base64(encode) == texte

#!/usr/bin/env python3
"""
IMPORTEUR DE LOTS « INGÉNIEUR EN APPLICATION DE L'ÉNERGIE »

Reçoit le JSON produit par le prompt ultime (généré dans un autre outil),
le contrôle sévèrement, puis l'intègre au catalogue de production sans jamais
écraser les questions déjà publiées.

Formats acceptés en entrée
--------------------------
1. Objet enveloppe (sortie du prompt ultime) :
   {"specialite_concours": "...", "matiere": "electrotechnique", "questions": [...]}
2. Liste nue : [ {...}, {...} ]
3. Questions déjà au format plateforme :
   {"id": "...", "matiere": "...", "categorie": "specialite", "type": "single",
    "question": "...", "options": [4 textes], "reponses_correctes": [0],
    "explication": "...", ...}

Usage
-----
    python importer_questions_energie.py lot.json --matiere electrotechnique
    python importer_questions_energie.py lot.json --appliquer
    python importer_questions_energie.py lot.json --appliquer --rapport rapport.json

Sans `--appliquer`, le script n'écrit rien dans le catalogue : il ne fait
qu'un rapport de contrôle. C'est le mode par défaut, volontairement prudent.
"""

import argparse
import base64
import json
import os
import re
import sys
from datetime import date
from difflib import SequenceMatcher

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

# --------------------------------------------------------------------------
# Référentiel du parcours énergie
# --------------------------------------------------------------------------

SPECIALITE = "ingenieur_application_energie"

MATIERES_ENERGIE = {
    "technologie_generale": "Technologie générale",
    "electrotechnique": "Électrotechnique",
    "electronique": "Électronique",
    "energies_renouvelables": "Énergies renouvelables",
    "energie_photovoltaique": "Énergie photovoltaïque",
    "machines_industrielles": "Moteurs et machines industrielles",
    "transformateurs": "Transformateurs",
}

# Préfixes d'identifiants uniques par matière
PREFIXES_ID = {
    "technologie_generale": "TECH",
    "electrotechnique": "ELEC",
    "electronique": "ELTO",
    "energies_renouvelables": "ENR",
    "energie_photovoltaique": "PHOT",
    "machines_industrielles": "MACH",
    "transformateurs": "TRAN",
}

FICHIER_PROD = "questions_prod.json"
DOSSIER_SOURCE = "donnees_validees"
SEUIL_SIMILARITE = 0.85

# Expressions banned dans une question ou une proposition
MOTIF_INTERDIT = [
    (re.compile(r"aucune des (réponses|propositions)", re.I), "formule « aucune des réponses »"),
    (re.compile(r"toutes les (réponses|propositions) (sont|correctes)", re.I), "formule « toutes les réponses »"),
    (re.compile(r"\bTODO\b|\bLorem\b|\bXXX\b|\?\?\?", re.I), "texte de remplissage"),
    (re.compile(r"\[(?:ici|insérer|insere|placeholder)[^\]]*\]", re.I), "champ à compléter"),
    (re.compile(r"\b(exemple|exemples) de question\b", re.I), "formulation méta"),
]

# Alias de clés acceptés pour la lecture des questions générées par IA
ALIAS = {
    "question": ["question", "texte", "intitule", "enonce", "enoncee"],
    "options": ["options", "choix", "propositions", "reponses"],
    "explication": ["explication", "explication_corrigee", "rationale", "justification"],
    "theme": ["theme", "sous_theme", "chapitre"],
    "difficulte": ["difficulte", "niveau", "level"],
    "references": ["references", "sources", "source"],
    "matiere": ["matiere", "subject", "domaine"],
}


# --------------------------------------------------------------------------
# Utilitaires
# --------------------------------------------------------------------------

def encoder_base64(valeur):
    """Encode une chaîne ou une liste JSON en Base64 UTF-8 (format plateforme)."""
    if isinstance(valeur, (list, dict)):
        texte = json.dumps(valeur, ensure_ascii=False)
    else:
        texte = str(valeur)
    return base64.b64encode(texte.encode("utf-8")).decode("utf-8")


def decoder_base64(valeur):
    """Relit un champ Base64 de la plateforme. Retourne la valeur brute en cas d'échec."""
    if not isinstance(valeur, str):
        return valeur
    try:
        texte = base64.b64decode(valeur).decode("utf-8")
    except Exception:
        return valeur
    try:
        return json.loads(texte)
    except Exception:
        return texte


def normaliser(texte):
    texte = str(texte or "").lower()
    texte = re.sub(r"[^\w\s]", " ", texte)
    return re.sub(r"\s+", " ", texte).strip()


def similarite(a, b):
    return SequenceMatcher(None, normaliser(a), normaliser(b)).ratio()


def premiere_cle(donnee, alias):
    for nom in alias:
        if nom in donnee and donnee[nom] not in (None, ""):
            return nom
    return None


def normaliser_matiere(valeur):
    """Ramène un libellé libre vers une clé technique du parcours."""
    if not valeur:
        return None
    brut = normaliser(valeur).replace("-", "_").replace(" ", "_")
    if brut in MATIERES_ENERGIE:
        return brut
    # Correspondances par mots-clés
    for cle, libelle in MATIERES_ENERGIE.items():
        if brut == normaliser(libelle).replace(" ", "_"):
            return cle
    if "photovolta" in brut:
        return "energie_photovoltaique"
    if "renouvelable" in brut:
        return "energies_renouvelables"
    if "transformateur" in brut:
        return "transformateurs"
    if "machine" in brut or "moteur" in brut:
        return "machines_industrielles"
    if "electronique" in brut:
        return "electronique"
    if "electrotechnique" in brut or "electrotechn" in brut:
        return "electrotechnique"
    if "technologie" in brut:
        return "technologie_generale"
    return None


# --------------------------------------------------------------------------
# Normalisation d'une question brute vers le format plateforme
# --------------------------------------------------------------------------

def extraire_bonne_reponse(brute, nb_options):
    """Retrouve l'indice (0-based) de la bonne réponse sous toutes ses formes."""
    # 1) Liste d'indices déjà au format plateforme
    for nom in ("reponses_correctes", "bonne_reponse_index", "index_reponse_correcte"):
        if nom in brute and isinstance(brute[nom], list):
            indices = [i for i in brute[nom] if isinstance(i, int) and not isinstance(i, bool)]
            if len(indices) == 1 and 0 <= indices[0] < nb_options:
                return indices[0], None
            return None, "plusieurs réponses correctes déclarées ou index hors limites"

    # 2) Index direct
    for nom in ("bonne_reponse", "reponse_correcte", "index", "correct_index", "answer"):
        if nom in brute and isinstance(brute[nom], (int, float)) and not isinstance(brute[nom], bool):
            index = int(brute[nom])
            if 0 <= index < nb_options:
                return index, None
            return None, f"index de bonne réponse hors limites ({index})"

    # 3) Lettre A/B/C/D
    for nom in ("bonne_reponse", "reponse_correcte", "reponse"):
        if nom in brute and isinstance(brute[nom], str):
            lettre = brute[nom].strip().upper()
            if lettre in ("A", "B", "C", "D"):
                return ord(lettre) - ord("A"), None
            if lettre.isdigit():
                index = int(lettre)
                if 0 <= index < nb_options:
                    return index, None
            return None, f"bonne réponse illisible ({brute[nom]!r})"

    return None, "aucune bonne réponse identifiable"


def controler_question(brute, index, matiere_forcee, ids_existants, textes_catalogue,
                       textes_lot, options_forcees=None, tolerant=False):
    """Contrôle une question et retourne (question_normalisee, erreurs, avertissements)."""
    erreurs, avertissements = [], []

    if not isinstance(brute, dict):
        return None, [f"Question #{index + 1} : l'élément n'est pas un objet JSON."], []

    # --- Matière ---
    matiere = matiere_forcee
    if not matiere:
        cle = premiere_cle(brute, ALIAS["matiere"])
        matiere = normaliser_matiere(brute.get(cle)) if cle else None
    if not matiere:
        matiere = normaliser_matiere(brute.get("matiere"))
    if not matiere or matiere not in MATIERES_ENERGIE:
        erreurs.append(
            f"Question #{index + 1} : matière absente ou hors parcours énergie "
            f"(trouvée : {brute.get('matiere')!r}). Matières autorisées : {', '.join(MATIERES_ENERGIE)}."
        )
        return None, erreurs, avertissements

    # --- Énoncé ---
    cle_q = premiere_cle(brute, ALIAS["question"])
    question = str(brute.get(cle_q, "")).strip() if cle_q else ""
    if not question:
        erreurs.append(f"Question #{index + 1} : énoncé vide.")
    elif len(question) < 20:
        avertissements.append(f"Question #{index + 1} : énoncé très court ({len(question)} caractères).")

    for motif, libelle in MOTIF_INTERDIT:
        if motif.search(question):
            erreurs.append(f"Question #{index + 1} : {libelle} détecté dans l'énoncé.")

    # --- Options ---
    cle_o = premiere_cle(brute, ALIAS["options"])
    options = brute.get(cle_o) if cle_o else options_forcees
    if not isinstance(options, list):
        erreurs.append(f"Question #{index + 1} : options absentes ou illisibles.")
        return None, erreurs, avertissements
    options = [str(o).strip() for o in options]
    if len(options) != 4:
        erreurs.append(f"Question #{index + 1} : il faut exactement 4 propositions (trouvées : {len(options)}).")
        return None, erreurs, avertissements
    if any(not o for o in options):
        erreurs.append(f"Question #{index + 1} : une proposition est vide.")
    if len(set(normaliser(o) for o in options)) != 4:
        erreurs.append(f"Question #{index + 1} : deux propositions sont identiques.")
    for i, opt in enumerate(options):
        for motif, libelle in MOTIF_INTERDIT:
            if motif.search(opt):
                erreurs.append(f"Question #{index + 1} proposition {chr(65 + i)} : {libelle} détecté.")

    # --- Bonne réponse ---
    index_reponse, pb = extraire_bonne_reponse(brute, 4)
    if index_reponse is None:
        erreurs.append(f"Question #{index + 1} : {pb}.")
        return None, erreurs, avertissements

    # --- Explication ---
    cle_e = premiere_cle(brute, ALIAS["explication"])
    explication = str(brute.get(cle_e, "")).strip() if cle_e else ""
    if not explication:
        if tolerant:
            explication = "Explication à compléter lors de la relecture."
            avertissements.append(
                f"Question #{index + 1} : explication absente, un texte de relance a été inséré."
            )
        else:
            erreurs.append(f"Question #{index + 1} : explication absente (indispensable pour la correction).")
    elif len(explication) < 25:
        avertissements.append(f"Question #{index + 1} : explication très courte.")

    # --- Indice involontaire : la bonne réponse est nettement plus longue ---
    longueur_correcte = len(options[index_reponse])
    autres = [len(o) for j, o in enumerate(options) if j != index_reponse]
    if autres and longueur_correcte > 1.6 * (sum(autres) / len(autres)) and longueur_correcte > 40:
        avertissements.append(
            f"Question #{index + 1} : la bonne réponse est nettement plus longue que les distracteurs "
            f"(indice involontaire possible)."
        )

    # --- L'énoncé ne doit pas contenir la bonne réponse ---
    if normaliser(options[index_reponse]) and normaliser(options[index_reponse]) in normaliser(question):
        if len(normaliser(options[index_reponse])) > 12:
            avertissements.append(
                f"Question #{index + 1} : l'énoncé contient déjà la bonne réponse (réponse déductible)."
            )

    # --- Doublons ---
    # On compare au catalogue et aux autres questions du lot, jamais à elle-même.
    autres_textes = list(textes_catalogue) + [
        t for i, t in enumerate(textes_lot) if i != index
    ]
    clee_texte = normaliser(question)
    if clee_texte in {normaliser(t) for t in autres_textes}:
        erreurs.append(f"Question #{index + 1} : doublon exact d'une question déjà présente dans le lot ou le catalogue.")
    else:
        longueur_question = len(clee_texte)
        for texte_connu in autres_textes:
            # Borne supérieure de similarité : inutile de comparer des textes
            # de longueurs trop différentes pour atteindre le seuil de 85 %.
            longueur_connue = len(normaliser(texte_connu))
            borne = 2 * min(longueur_question, longueur_connue) / max(1, longueur_question + longueur_connue)
            if borne < SEUIL_SIMILARITE:
                continue
            score = similarite(question, texte_connu)
            if score >= SEUIL_SIMILARITE:
                erreurs.append(
                    f"Question #{index + 1} : trop proche d'une question existante "
                    f"(similarité {round(score * 100)} %)."
                )
                break

    # --- Identifiant ---
    id_brut = brute.get("id") or brute.get("id_temporaire")
    prefixe = PREFIXES_ID[matiere]
    if id_brut:
        id_propre = re.sub(r"[^A-Za-z0-9_]", "-", str(id_brut)).strip("-").upper()
    else:
        id_propre = f"IAE-{prefixe}-{index + 1:03d}"
    if id_propre in ids_existants:
        erreurs.append(f"Question #{index + 1} : identifiant déjà utilisé ({id_propre}).")
        return None, erreurs, avertissements

    normalisee = {
        "id": id_propre,
        "matiere": matiere,
        "categorie": "specialite",
        "type": "single",
        "question": question,
        "options": options,
        "reponses_correctes": [index_reponse],
        "explication": explication,
        "version": 1,
        "date_creation": date.today().isoformat(),
        "date_derniere_modification": date.today().isoformat(),
    }

    # --- Champs complémentaires conservés (traçabilité) ---
    cle_t = premiere_cle(brute, ALIAS["theme"])
    if cle_t and brute.get(cle_t):
        normalisee["theme"] = str(brute[cle_t]).strip()
    cle_d = premiere_cle(brute, ALIAS["difficulte"])
    if cle_d and brute.get(cle_d):
        normalisee["difficulte"] = str(brute[cle_d]).strip().lower()
    cle_r = premiere_cle(brute, ALIAS["references"])
    if cle_r and isinstance(brute.get(cle_r), list) and brute[cle_r]:
        normalisee["references"] = brute[cle_r]
    if brute.get("statut"):
        normalisee["statut"] = str(brute["statut"])

    return normalisee, erreurs, avertissements


# --------------------------------------------------------------------------
# Chargement du lot entrant
# --------------------------------------------------------------------------

def charger_lot(chemin):
    """Charge le JSON entrant et retourne (questions, matiere_par_defaut)."""
    with open(chemin, "r", encoding="utf-8") as f:
        brut = f.read().strip()

    # Tolérance : le fichier peut contenir un bloc Markdown autour du JSON
    if not brut.startswith(("{", "[")):
        bloc = re.search(r"```(?:json)?\s*(.+?)```", brut, re.S)
        if bloc:
            brut = bloc.group(1).strip()
        else:
            debut = brut.find("{")
            fin = brut.rfind("}")
            if debut != -1 and fin > debut:
                brut = brut[debut:fin + 1]

    donnees = json.loads(brut)

    matiere_par_defaut = None
    if isinstance(donnees, dict):
        matiere_par_defaut = normaliser_matiere(donnees.get("matiere"))
        questions = donnees.get("questions") or donnees.get("items") or []
    elif isinstance(donnees, list):
        questions = donnees
    else:
        raise ValueError("Le lot doit être un objet « questions » ou une liste de questions.")

    if not isinstance(questions, list):
        raise ValueError("Le champ « questions » doit être une liste.")

    return questions, matiere_par_defaut


# --------------------------------------------------------------------------
# Intégration au catalogue
# --------------------------------------------------------------------------

def integrer_au_catalogue(questions_ajoutees):
    """Fusionne les questions validées dans questions_prod.json (Base64)."""
    with open(FICHIER_PROD, "r", encoding="utf-8") as f:
        catalogue = json.load(f)

    avant = len(catalogue)
    ids = {q.get("id") for q in catalogue}

    for q in questions_ajoutees:
        if q["id"] in ids:
            continue
        prod = dict(q)
        prod["reponses_correctes"] = encoder_base64(q["reponses_correctes"])
        prod["explication"] = encoder_base64(q["explication"])
        catalogue.append(prod)
        ids.add(q["id"])

    # Écriture atomique
    tmp = FICHIER_PROD + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(catalogue, f, ensure_ascii=False, indent=2)
        f.write("\n")
    os.replace(tmp, FICHIER_PROD)

    return avant, len(catalogue)


def archiver_source(questions_ajoutees):
    """Garde une copie lisible et éditable par matière dans donnees_validees/."""
    os.makedirs(DOSSIER_SOURCE, exist_ok=True)
    par_matiere = {}
    for q in questions_ajoutees:
        par_matiere.setdefault(q["matiere"], []).append(q)

    for matiere, lot in par_matiere.items():
        chemin = os.path.join(DOSSIER_SOURCE, f"{matiere}.json")
        existant = []
        if os.path.exists(chemin):
            with open(chemin, "r", encoding="utf-8") as f:
                existant = json.load(f)
        ids = {q.get("id") for q in existant}
        for q in lot:
            if q["id"] not in ids:
                existant.append(q)
                ids.add(q["id"])
        with open(chemin, "w", encoding="utf-8") as f:
            json.dump(existant, f, ensure_ascii=False, indent=2)
            f.write("\n")


# --------------------------------------------------------------------------
# Programme principal
# --------------------------------------------------------------------------

def main():
    analyseur = argparse.ArgumentParser(
        description="Contrôle et intégration d'un lot de questions du parcours énergie."
    )
    analyseur.add_argument("fichier", help="Fichier JSON contenant le lot de questions")
    analyseur.add_argument("--matiere", help="Matière forcée (clé technique ou libellé)")
    analyseur.add_argument("--appliquer", action="store_true",
                          help="Écrit réellement les questions validées dans le catalogue")
    analyseur.add_argument("--rapport", help="Fichier JSON pour le rapport de contrôle")
    analyseur.add_argument("--tolerant", action="store_true",
                          help="N'exige pas d'explication (déconseillé)")
    args = analyseur.parse_args()

    if not os.path.exists(args.fichier):
        print(f"❌ Fichier introuvable : {args.fichier}")
        return 2

    # --- Chargement du catalogue courant (ids et textes de référence) ---
    with open(FICHIER_PROD, "r", encoding="utf-8") as f:
        catalogue = json.load(f)
    ids_existants = {q.get("id") for q in catalogue}
    textes_existants = [q.get("question", "") for q in catalogue]

    try:
        lot, matiere_par_defaut = charger_lot(args.fichier)
    except (json.JSONDecodeError, ValueError) as e:
        print(f"❌ Lot illisible : {e}")
        return 2

    matiere_forcee = normaliser_matiere(args.matiere) if args.matiere else matiere_par_defaut
    if args.matiere and not matiere_forcee:
        print(f"❌ Matière inconnue : {args.matiere}")
        return 2

    print("=" * 66)
    print("   CONTRÔLE DU LOT — PARCOURS INGÉNIEUR EN APPLICATION DE L'ÉNERGIE")
    print("=" * 66)
    if matiere_forcee:
        print(f"📚 Matière : {MATIERES_ENERGIE[matiere_forcee]} ({matiere_forcee})")
    else:
        print("📚 Matière : déduite question par question")
    print(f"📥 Questions reçues : {len(lot)}")

    valides, rejetees, avertissements = [], [], []
    ids_vus = set()
    textes_vus = []

    # Les énoncés de tout le lot sont connus d'emblée : un doublon est signalé
    # même si la question d'origine a été rejetée pour un autre motif.
    textes_du_lot = []
    for element in lot:
        if isinstance(element, dict):
            cle = premiere_cle(element, ALIAS["question"])
            if cle:
                textes_du_lot.append(element[cle])

    for index, brute in enumerate(lot):
        normalisee, erreurs, avertissements_q = controler_question(
            brute, index, matiere_forcee, ids_existants | ids_vus,
            textes_existants, textes_du_lot, tolerant=args.tolerant
        )
        avertissements.extend(avertissements_q)
        if erreurs:
            rejetees.append({"index": index + 1, "erreurs": erreurs,
                             "question": brute.get("question") if isinstance(brute, dict) else None})
            continue
        ids_vus.add(normalisee["id"])
        textes_vus.append(normalisee["question"])
        valides.append(normalisee)

    # --- Répartition des bonnes réponses (indicateur de qualité du lot) ---
    repartition = {chr(65 + i): 0 for i in range(4)}
    for q in valides:
        repartition[chr(65 + q["reponses_correctes"][0])] += 1

    print(f"\n✅ Questions validées : {len(valides)}")
    print(f"❌ Questions rejetées  : {len(rejetees)}")
    if valides:
        print(f"📊 Répartition des bonnes réponses : "
              + " · ".join(f"{lettre}={repartition[lettre]}" for lettre in "ABCD"))
        total = len(valides)
        if total >= 6:
            desequilibre = [lettre for lettre in "ABCD" if repartition[lettre] / total > 0.45]
            if desequilibre:
                print(f"⚠️  Lot déséquilibré : trop de bonnes réponses en {', '.join(desequilibre)}.")

    if avertissements:
        print(f"\n⚠️  {len(avertissements)} avertissement(s) :")
        for a in avertissements:
            print(f"   • {a}")

    if rejetees:
        print(f"\n⛔ Détail des rejets :")
        for r in rejetees:
            for erreur in r["erreurs"]:
                print(f"   • {erreur}")

    rapport = {
        "fichier": args.fichier,
        "matiere": matiere_forcee,
        "recu": len(lot),
        "validees": len(valides),
        "rejetees": len(rejetees),
        "avertissements": avertissements,
        "detail_rejets": rejetees,
        "questions_validees": valides,
    }
    if args.rapport:
        with open(args.rapport, "w", encoding="utf-8") as f:
            json.dump(rapport, f, ensure_ascii=False, indent=2)
        print(f"\n📄 Rapport écrit : {args.rapport}")

    if not valides:
        print("\n🛑 Aucune question valide : rien n'a été écrit dans le catalogue.")
        return 1

    if not args.appliquer:
        print("\n💡 Mode contrôle seul (--appliquer absent) : le catalogue n'a PAS été modifié.")
        return 0

    avant, apres = integrer_au_catalogue(valides)
    archiver_source(valides)
    print(f"\n🎉 Catalogue mis à jour : {avant} → {apres} questions "
          f"(+{apres - avant}).")
    print(f"💾 Copie lisible : {DOSSIER_SOURCE}/<matiere>.json")
    print("\n⚠️  Étape suivante : contrôle manuel des questions retenues, puis "
          "mise en ligne (commit + pull request).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
validateur_schema.py — Validation JSON Schema d'un document.

La bibliothèque `jsonschema` est utilisée quand elle est installée
(`pip install -r outils/requirements.txt`). En son absence, un validateur
interne, limité aux mots-clés réellement employés par les schémas du
catalogue, prend le relais : la chaîne de contenu reste alors exécutable
hors ligne, sans installation.

Mots-clés pris en charge par le validateur interne :

    type, enum, const, required, properties, additionalProperties,
    items, minItems, maxItems, uniqueItems, minLength, maxLength,
    pattern, minimum, maximum, allOf, anyOf, oneOf, not, if/then/else,
    $ref (uniquement vers "#/definitions/..." ou "#/$defs/...").
"""

from __future__ import annotations

import json
import pathlib
import re
from typing import Any

try:  # pragma: no cover - dépend de l'environnement
    import jsonschema  # type: ignore

    HAY_JSONSCHEMA = True
except Exception:  # pragma: no cover
    jsonschema = None  # type: ignore
    HAY_JSONSCHEMA = False


class ErreurValidation:
    """Une non-conformité d'un document à son schéma."""

    def __init__(self, chemin: str, message: str):
        self.chemin = chemin or "$"
        self.message = message

    def __repr__(self) -> str:  # pragma: no cover - confort de lecture
        return f"<ErreurValidation {self.chemin}: {self.message}>"

    def __str__(self) -> str:
        return f"{self.chemin}: {self.message}"


def _type_valide(instance: Any, type_attendu: str) -> bool:
    if type_attendu == "object":
        return isinstance(instance, dict)
    if type_attendu == "array":
        return isinstance(instance, list)
    if type_attendu == "string":
        return isinstance(instance, str)
    if type_attendu == "integer":
        return isinstance(instance, int) and not isinstance(instance, bool)
    if type_attendu == "number":
        return isinstance(instance, (int, float)) and not isinstance(instance, bool)
    if type_attendu == "boolean":
        return isinstance(instance, bool)
    if type_attendu == "null":
        return instance is None
    return True


class ValidateurInterne:
    """Validateur JSON Schema (sous-ensemble) intégré, sans dépendance."""

    def __init__(self, schema: dict[str, Any]):
        self.schema = schema

    # -- utilitaires ---------------------------------------------------
    def _resoudre(self, schema: dict[str, Any]) -> dict[str, Any]:
        seen = 0
        while "$ref" in schema and seen < 20:
            seen += 1
            ref = schema["$ref"]
            if not ref.startswith("#/"):
                raise ValueError(f"référence non supportée : {ref}")
            cible: Any = self.schema
            for fragment in ref[2:].split("/"):
                cible = cible[fragment.replace("~1", "/").replace("~0", "~")]
            schema = cible
        return schema

    def _erreur(self, chemin: str, message: str) -> ErreurValidation:
        return ErreurValidation(chemin, message)

    # -- validation ----------------------------------------------------
    def valider(self, instance: Any, schema: dict[str, Any] | None = None, chemin: str = "$") -> list[ErreurValidation]:
        schema = self.schema if schema is None else schema
        schema = self._resoudre(schema)
        erreurs: list[ErreurValidation] = []

        if "type" in schema:
            attendus = schema["type"]
            if isinstance(attendus, str):
                attendus = [attendus]
            if not any(_type_valide(instance, t) for t in attendus):
                erreurs.append(
                    self._erreur(
                        chemin,
                        f"type attendu {'/'.join(attendus)}, reçu "
                        f"{type(instance).__name__}",
                    )
                )
                return erreurs

        if "enum" in schema and instance not in schema["enum"]:
            erreurs.append(self._erreur(chemin, f"valeur hors énumération : {instance!r}"))
        if "const" in schema and instance != schema["const"]:
            erreurs.append(self._erreur(chemin, f"valeur attendue {schema['const']!r}"))

        if isinstance(instance, str):
            if "minLength" in schema and len(instance) < schema["minLength"]:
                erreurs.append(self._erreur(chemin, f"longueur minimale {schema['minLength']}"))
            if "maxLength" in schema and len(instance) > schema["maxLength"]:
                erreurs.append(self._erreur(chemin, f"longueur maximale {schema['maxLength']}"))
            if "pattern" in schema and not re.search(schema["pattern"], instance):
                erreurs.append(self._erreur(chemin, f"ne respecte pas le motif {schema['pattern']!r}"))

        if isinstance(instance, (int, float)) and not isinstance(instance, bool):
            if "minimum" in schema and instance < schema["minimum"]:
                erreurs.append(self._erreur(chemin, f"minimum {schema['minimum']}"))
            if "maximum" in schema and instance > schema["maximum"]:
                erreurs.append(self._erreur(chemin, f"maximum {schema['maximum']}"))

        if isinstance(instance, list):
            if "minItems" in schema and len(instance) < schema["minItems"]:
                erreurs.append(self._erreur(chemin, f"au moins {schema['minItems']} éléments"))
            if "maxItems" in schema and len(instance) > schema["maxItems"]:
                erreurs.append(self._erreur(chemin, f"au plus {schema['maxItems']} éléments"))
            if schema.get("uniqueItems") and len(
                {json.dumps(i, sort_keys=True, ensure_ascii=False) for i in instance}
            ) != len(instance):
                erreurs.append(self._erreur(chemin, "éléments dupliqués"))
            if "items" in schema:
                for index, element in enumerate(instance):
                    erreurs.extend(
                        self.valider(element, schema["items"], f"{chemin}[{index}]")
                    )

        if isinstance(instance, dict):
            for champ in schema.get("required", []):
                if champ not in instance:
                    erreurs.append(self._erreur(f"{chemin}.{champ}", "champ obligatoire absent"))
            proprietes = schema.get("properties", {})
            for champ, valeur in instance.items():
                if champ in proprietes:
                    erreurs.extend(
                        self.valider(valeur, proprietes[champ], f"{chemin}.{champ}")
                    )
                elif schema.get("additionalProperties") is False:
                    erreurs.append(self._erreur(f"{chemin}.{champ}", "propriété non autorisée"))
                elif isinstance(schema.get("additionalProperties"), dict):
                    erreurs.extend(
                        self.valider(
                            valeur,
                            schema["additionalProperties"],
                            f"{chemin}.{champ}",
                        )
                    )

        for sous_schema in schema.get("allOf", []):
            erreurs.extend(self.valider(instance, sous_schema, chemin))
        if "anyOf" in schema:
            if not any(
                not self.valider(instance, sous, chemin) for sous in schema["anyOf"]
            ):
                erreurs.append(self._erreur(chemin, "ne correspond à aucune variante (anyOf)"))
        if "oneOf" in schema:
            variantes = sum(
                1 for sous in schema["oneOf"] if not self.valider(instance, sous, chemin)
            )
            if variantes != 1:
                erreurs.append(
                    self._erreur(chemin, f"doit correspondre à exactement une variante (oneOf), pas {variantes}")
                )
        if "not" in schema and not self.valider(instance, schema["not"], chemin):
            erreurs.append(self._erreur(chemin, "ne doit pas correspondre au schéma « not »"))
        if "if" in schema:
            if not self.valider(instance, schema["if"], chemin):
                if "then" in schema:
                    erreurs.extend(self.valider(instance, schema["then"], chemin))
            elif "else" in schema:
                erreurs.extend(self.valider(instance, schema["else"], chemin))

        return erreurs


def charger_schema(chemin: pathlib.Path) -> dict[str, Any]:
    return json.loads(chemin.read_text(encoding="utf-8"))


def valider(document: Any, schema: dict[str, Any]) -> list[ErreurValidation]:
    """Valide un document et renvoie la liste des non-conformités."""
    if HAY_JSONSCHEMA:
        validateur = jsonschema.Draft202012Validator(schema)  # type: ignore
        return [
            ErreurValidation(
                "/".join(str(part) for part in erreur.absolute_path),
                erreur.message,
            )
            for erreur in validateur.iter_errors(document)
        ]
    return ValidateurInterne(schema).valider(document, None, "$")

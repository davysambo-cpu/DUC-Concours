#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
detecteur_doublons.py — Détection de questions en doublon.

Le seuil est de 85 % de similarité, sur une forme normalisée de l'énoncé
(minuscules, sans accents, sans ponctuation). Deux questions dont les
énoncés normalisés se ressemblent assez sont considérées comme doublons
et bloquent la compilation.

La similarité est celle de Jaccard sur les ensembles de mots : elle est
stable, explicable, et ne dépend d'aucune dépendance externe.
"""

from __future__ import annotations

import unicodedata
from typing import Any, Iterable

SEUIL_SIMILARITE = 0.85


def normaliser(texte: str) -> list[str]:
    """Mots normalisés d'un énoncé : minuscules, sans accents, sans ponctuation."""
    decompose = unicodedata.normalize("NFKD", texte)
    sans_accent = "".join(c for c in decompose if not unicodedata.combining(c))
    mots: list[str] = []
    for mot in sans_accent.lower().split():
    # clean: ne garder que l'alphanumérique
        nettoye = "".join(c for c in mot if c.isalnum())
        if nettoye:
            mots.append(nettoye)
    return mots


def similarite(a: Iterable[str], b: Iterable[str]) -> float:
    """Similarité de Jaccard entre deux ensembles de mots."""
    ensemble_a = set(a)
    ensemble_b = set(b)
    if not ensemble_a or not ensemble_b:
        return 0.0
    intersection = len(ensemble_a & ensemble_b)
    union = len(ensemble_a | ensemble_b)
    return intersection / union


def detecter(
    questions: list[dict[str, Any]], seuil: float = SEUIL_SIMILARITE
) -> list[dict[str, Any]]:
    """Renvoie les paires de questions trop similaires."""
    trouves: list[dict[str, Any]] = []
    normalises = [normaliser(q.get("question", "")) for q in questions]
    for i in range(len(questions)):
        for j in range(i + 1, len(questions)):
            score = similarite(normalises[i], normalises[j])
            if score >= seuil:
                trouves.append(
                    {
                        "id_a": questions[i].get("id"),
                        "id_b": questions[j].get("id"),
                        "similarite": round(score, 4),
                        "seuil": seuil,
                    }
                )
    return trouves

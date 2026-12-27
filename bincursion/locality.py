"""Manual locality confirmation and Bhopal ward disambiguation for BinCursion."""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Literal

Coverage = Literal["confirmed", "needs_clarification", "out_of_coverage"]


@dataclass(frozen=True)
class LocalityResolution:
    status: str  # "confirmed" | "needs_clarification" | "outside_coverage" | "missing"
    ward: str | None
    label: str
    message: str
    candidates: tuple[dict[str, str], ...] = ()


def confirm_ward(ward: str | None) -> Coverage:
    """Accept a ward number from the selector, never infer one from an area name."""
    if not isinstance(ward, str):
        return "needs_clarification"
    number = ward.strip().casefold().removeprefix("ward ").strip()
    if not number.isascii() or not number.isdecimal() or len(number) > 2:
        return "needs_clarification"
    if not 1 <= int(number) <= 85:
        return "needs_clarification"
    if number == "48":
        return "confirmed"
    return "out_of_coverage"


_LOCAL_WORDS = {
    "शाहपुरा": "shahpura", "गाँव": "village", "गांव": "village", "सेक्टर": "sector",
    "अरेरा": "arera", "कॉलोनी": "colony", "कोलार": "kolar", "सर्वधर्म": "sarvadharm",
    "दानिश": "danish", "कुंज": "kunj", "मनीषा": "manisha", "मार्केट": "market",
    "मिसरोद": "misrod", "रोहित": "rohit", "नगर": "nagar", "बैरागढ़": "bairagarh",
    "बैरागढ": "bairagarh", "वार्ड": "ward", "नंबर": "number", "ई": "e", "ए": "a", "बी": "b",
}


def _norm(text: str) -> str:
    text = text.lower().translate(str.maketrans("०१२३४५६७८९", "0123456789"))
    words = re.sub(r"[^a-z0-9\u0900-\u097f/-]+", " ", text).split()
    translated = " ".join(_LOCAL_WORDS.get(word, word) for word in words)
    return re.sub(r"\bsector ([ab])\b", r"\1 sector", translated)


def resolve_locality(query: str | None) -> LocalityResolution:
    """Resolve a Bhopal area/ward name without silently crossing ward boundaries."""
    if not isinstance(query, str) or not query.strip():
        return LocalityResolution(
            status="missing",
            ward=None,
            label="No locality entered",
            message="Enter a Bhopal ward number, colony or sector to check coverage.",
        )

    q = _norm(query)

    def matches(*names: str) -> bool:
        return any(re.search(r"(?<!\w)" + re.escape(name) + r"(?!\w)", q) for name in names)

    # Explicit Ward 48 / Arera Colony / Shahpura village
    if matches("ward 48", "arera colony", "shahpura village", "shahpura gaon", "10 number") or q in {
        "48", "arera", "e-1", "e-2", "e-3", "e-4", "e-5"
    }:
        return LocalityResolution(
            status="confirmed",
            ward="48",
            label="Ward 48 · Arera Colony",
            message="Active pilot ward covered with 169 verified rules. Exact local handover points remain unverified.",
        )

    # Explicit Ward 51 (Shahpura A/B Sector, Manisha Market)
    if matches("ward 51", "shahpura a", "shahpura b", "manisha market") or q == "51":
        return LocalityResolution(
            status="outside_coverage",
            ward="51",
            label="Ward 51 · Shahpura Sector A/B",
            message="Ward 51 is in our researched 6-ward matrix, not yet active for local disposal instructions.",
        )

    # Ambiguous plain Shahpura
    if matches("shahpura"):
        return LocalityResolution(
            status="needs_clarification",
            ward=None,
            label="Shahpura crosses two Bhopal wards",
            message="Select your exact Shahpura area before viewing local guidance.",
            candidates=(
                {"ward": "48", "label": "Shahpura village (Ward 48 · Active pilot)"},
                {"ward": "51", "label": "Shahpura A/B Sector or Manisha Market (Ward 51 · Researched)"},
            ),
        )

    # Explicit Ward 80 vs Ward 82 in Kolar / Sarvadharm
    if matches("ward 80", "sarvadharm a", "sarvadharam a") or q == "80":
        return LocalityResolution(
            status="outside_coverage",
            ward="80",
            label="Ward 80 · Sarvadharm A Sector",
            message="Ward 80 is in our researched Kolar expansion matrix and not active in the Ward 48 pilot.",
        )

    if matches("ward 82", "danish kunj", "sarvadharm b", "sarvadharam b") or q == "82":
        return LocalityResolution(
            status="outside_coverage",
            ward="82",
            label="Ward 82 · Danish Kunj & Sarvadharm B",
            message="Ward 82 is researched separately from Ward 80 and is outside the active Ward 48 pilot.",
        )

    # Ambiguous plain Kolar or Sarvadharm
    if matches("kolar", "sarvadharm", "sarvadharam"):
        return LocalityResolution(
            status="needs_clarification",
            ward=None,
            label="Kolar / Sarvadharm spans multiple wards",
            message="Specify your exact sector or colony so BinCursion never guesses across ward boundaries.",
            candidates=(
                {"ward": "80", "label": "Sarvadharm A Sector (Ward 80 · Researched)"},
                {"ward": "82", "label": "Danish Kunj or Sarvadharm B Sector (Ward 82 · Researched)"},
            ),
        )

    if matches("ward 52", "misrod", "rohit nagar", "bawadiya") or q == "52":
        return LocalityResolution(
            status="outside_coverage",
            ward="52",
            label="Ward 52 · Misrod & Rohit Nagar",
            message="Ward 52 is part of the 1,344-case Bhopal matrix but is outside active pilot coverage.",
        )

    if matches("ward 08", "ward 8", "bairagarh", "sant hirdaram") or q in {"8", "08"}:
        return LocalityResolution(
            status="outside_coverage",
            ward="08",
            label="Ward 08 · Bairagarh / Sant Hirdaram Nagar",
            message="Ward 08 is part of the planned North-West Bhopal expansion matrix.",
        )

    return LocalityResolution(
        status="outside_coverage",
        ward=None,
        label="Outside active Ward 48 coverage",
        message="Only Bhopal Ward 48 (Arera Colony) is active right now. Check the official BMC portal for other wards.",
    )

"""Run the frozen Ward 48 scenario set outside the app.

From the repository root run python -m evaluation.ward48 <local-csv>.
The CSV stays local. Only aggregate counts go into the report.
"""

import argparse
import csv
import hashlib
import json
from collections import Counter
from pathlib import Path

from bincursion.catalog import catalog_for
from bincursion.lookup import response
from bincursion.matcher import normalize

EXPECTED = {"Wet": 56, "Dry": 60, "Sanitary": 14, "Special care": 39, "Unknown": 55}
REPORT = Path(__file__).with_suffix(".json")


def read_cases(path):
    with path.open(encoding="utf-8-sig", newline="") as handle:
        rows = list(csv.DictReader(handle))
    ids = {row["Case ID"] for row in rows}
    if ids != {f"BC-W{i:03}" for i in range(1, 225)} or len(rows) != 224:
        raise ValueError("Expected each of the 224 Ward 48 case IDs exactly once")
    if Counter(row["Expected stream"] for row in rows) != EXPECTED:
        raise ValueError("Unexpected stream distribution for the reviewed set")
    for row in rows:
        if not row["Household scenario"].strip() or row["Bhopal item-specific handover"] != "Unknown":
            raise ValueError(f"Check description or handover for {row['Case ID']}")
    return sorted(rows, key=lambda row: row["Case ID"])


def lookup_description(description):
    """Simulate a resident confirming only the full description they supplied."""
    event = {"ward": "48", "query": description}
    initial = response(event)
    if initial.get("coverage") != "confirmed" or "category" in initial:
        raise ValueError("Unexpected ward or unconfirmed category")
    exact = [
        match for match in initial.get("matches", ())
        if normalize(match["item"]) == normalize(description)
    ]
    if len(exact) != 1:
        return initial
    return response(dict(event, confirmed=True, id=exact[0]["id"]))


def evaluate(rows):
    groups = {name: Counter() for name in EXPECTED}
    missing_sources = unsupported_directions = unexpected_suggestions = 0
    for row in rows:
        # No identifier, expected label or reference text enters the resident flow.
        result = lookup_description(row["Household scenario"])
        expected = row["Expected stream"]
        actual = result.get("category", "Unknown")
        if actual == expected:
            outcome = "correct"
        elif actual == "Unknown":
            outcome = "unresolved"
        elif expected == "Unknown":
            outcome = "unsafe_guess"
        else:
            outcome = "wrong_stream"
        groups[expected][outcome] += 1
        if expected == "Unknown" and (result.get("matches") or result.get("prompt")):
            unexpected_suggestions += 1
        if actual != "Unknown" and not result.get("sources"):
            missing_sources += 1
        if result.get("handover") != "unknown":
            unsupported_directions += 1
    return {
        "catalog_version": catalog_for("48").version,
        "cases": len(rows),
        "groups": [
            {
                "stream": name,
                "total": sum(counts.values()),
                "correct": counts["correct"],
                "unresolved": counts["unresolved"],
                "wrong_stream": counts["wrong_stream"],
                "unsafe_guess": counts["unsafe_guess"],
            }
            for name, counts in groups.items()
        ],
        "missing_sources": missing_sources,
        "unsupported_directions": unsupported_directions,
        "unexpected_suggestions": unexpected_suggestions,
    }


def build_report(path):
    rows = read_cases(path)
    # Ignore file encoding, column order and changes to research notes.
    cases = [
        [r["Case ID"], r["Household scenario"], r["Expected stream"], r["Bhopal item-specific handover"]]
        for r in rows
    ]
    fingerprint = hashlib.sha256(json.dumps(cases, ensure_ascii=False).encode()).hexdigest()
    return {"dataset_sha256": fingerprint, **evaluate(rows)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path)
    parser.add_argument("--write", action="store_true", help="Refresh the aggregate snapshot after review")
    args = parser.parse_args()
    report = build_report(args.csv)
    output = json.dumps(report, indent=2) + "\n"
    print(output, end="")
    if args.write:
        REPORT.write_text(output, encoding="utf-8")
    elif report != json.loads(REPORT.read_text(encoding="utf-8")):
        raise SystemExit("The dataset or results changed. Review the differences before updating the snapshot.")


if __name__ == "__main__":
    main()

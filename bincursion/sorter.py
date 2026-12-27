"""Multi-item Ward 48 household kitchen basket sorter and printable fridge chart builder.

Every sorted item is classified strictly through the versioned Ward 48 catalog,
condition prompts, and guidance engine. Unverified, contaminated, or
condition-dependent items are NEVER guessed into a bin.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass
import re

from .catalog import catalog_for
from .guidance import BMC_PORTAL_URL, UNVERIFIED_HANDOVER, guidance_for_rule, guidance_for_unknown
from .lookup import PROMPTS
from .matcher import normalize, suggest

MAX_BASKET_ITEMS = 25

PRESET_BASKETS: tuple[dict[str, str], ...] = (
    {
        "id": "morning-chai",
        "title": "Morning chai & kitchen",
        "subtitle": "Daily Bhopal breakfast & fruit prep",
        "items": "Banana peel, Tea leaves, Onion peel, Delivery box, Newspaper, खिचड़ी",
    },
    {
        "id": "delivery-night",
        "title": "Delivery & packaging check",
        "subtitle": "Mix of clean dry boxes & oil-stained traps",
        "items": "Pizza box, Grease soaked pizza box, Newspaper, Plastic bottle, Cardboard, Used tissue",
    },
    {
        "id": "home-hazards",
        "title": "Cabinet cleanup & hazards",
        "subtitle": "Batteries, bulbs, medicines & hygiene items",
        "items": "AA battery, Expired medicine, Spiral CFL bulb, Thermometer, Sanitary pad, Old phone charger",
    },
    {
        "id": "hindi-daily",
        "title": "हिंदी घरेलू कचरा (Hindi mix)",
        "subtitle": "Test full Devanagari & Hinglish basket sorting",
        "items": "केले का छिलका, चाय पत्ती, अखबार, गत्ते का डिब्बा, बैटरी, सैनिटरी पैड, कांच की बोतल",
    },
)

BUCKET_META: tuple[tuple[str, str, str, str], ...] = (
    ("Wet", "wet", "Green bin", "Compostable kitchen & organic waste"),
    ("Dry", "dry", "Blue bin", "Clean, dry paper, plastic, glass & metal"),
    ("Sanitary", "sanitary", "Red bin", "Wrapped pads, diapers & hygiene waste"),
    ("Special care", "special-care", "Black bin", "Batteries, bulbs, medicines & hazards"),
    ("Needs check", "unknown", "Verify first", "Condition-dependent or unverified items"),
)


@dataclass(frozen=True)
class SortedItem:
    raw: str
    status: str  # "verified" | "condition" | "unknown"
    bucket: str  # "Wet" | "Dry" | "Sanitary" | "Special care" | "Needs check"
    rule_id: str | None
    matched_item: str
    bin_label: str
    note: str
    do_not: str
    legal_basis: str
    sources: tuple[str, ...]
    needs_confirm: bool = False


def parse_basket_text(raw: str | None, *, limit: int = MAX_BASKET_ITEMS) -> list[str]:
    """Split comma/newline/danda separated household items into clean unique entries."""
    if not raw or not isinstance(raw, str):
        return []
    chunks = re.split(r"[\n,;|।]+", raw)
    cleaned: list[str] = []
    seen: set[str] = set()
    for chunk in chunks:
        text = re.sub(r"^\s*(?:[-*•]+|\d+[.)])\s*", "", chunk).strip()
        if len(text) < 2:
            continue
        key = normalize(text) or text.lower()
        if key in seen:
            continue
        seen.add(key)
        cleaned.append(text[:100])
        if len(cleaned) >= limit:
            break
    return cleaned


def _classify_single(raw_item: str, catalog) -> SortedItem:
    key = normalize(raw_item)
    condition = PROMPTS.get(key)
    if condition is not None:
        return SortedItem(
            raw=raw_item,
            status="condition",
            bucket="Needs check",
            rule_id=None,
            matched_item=f"Condition check: {condition.question}",
            bin_label="Verify condition first",
            note=f"{condition.question} ({condition.yes} / {condition.no}). {condition.unresolved}",
            do_not="Do not guess into Dry or Wet before checking cleanliness or type.",
            legal_basis="Ward 48 condition-verification policy",
            sources=(),
            needs_confirm=True,
        )

    matches = suggest("48", raw_item)
    if not matches:
        ug = guidance_for_unknown(raw_item)
        return SortedItem(
            raw=raw_item,
            status="unknown",
            bucket="Needs check",
            rule_id=None,
            matched_item=ug["headline"],
            bin_label="Unverified · Do not guess",
            note=ug["explanation"],
            do_not=ug["safety_note"],
            legal_basis="Safe-Unknown policy · Ward 48",
            sources=(),
            needs_confirm=True,
        )

    rule = matches[0]
    g = guidance_for_rule(rule)
    first_step = g["prep_steps"][0] if g["prep_steps"] else g["summary"]
    return SortedItem(
        raw=raw_item,
        status="verified",
        bucket=rule.category,
        rule_id=rule.id,
        matched_item=rule.item,
        bin_label=g["bin_label"],
        note=first_step,
        do_not=g["do_not"],
        legal_basis=g["legal_basis"],
        sources=rule.sources,
        needs_confirm=len(matches) > 1 and normalize(raw_item) != normalize(rule.item),
    )


def sort_basket(raw_text: str | None) -> dict:
    """Sort up to 25 multi-language items into Ward 48 buckets with contamination alerts."""
    catalog = catalog_for("48")
    parsed = parse_basket_text(raw_text)
    items = [_classify_single(entry, catalog) for entry in parsed] if catalog else []

    grouped: dict[str, list[dict]] = {name: [] for name, _, _, _ in BUCKET_META}
    for item in items:
        grouped[item.bucket].append(asdict(item))

    alerts: list[dict[str, str]] = []
    if grouped["Special care"] and (grouped["Wet"] or grouped["Dry"]):
        alerts.append(
            {
                "level": "high",
                "title": "Keep Special Care strictly isolated",
                "detail": (
                    f"{len(grouped['Special care'])} domestic hazardous item(s) detected. "
                    "Never place batteries, CFL bulbs or expired medicines inside Wet or Dry bins."
                ),
            }
        )
    if grouped["Wet"] and grouped["Dry"]:
        alerts.append(
            {
                "level": "medium",
                "title": "Prevent Wet-in-Dry contamination",
                "detail": (
                    "Drain excess food liquid before binning Wet scraps so Blue-bin paper "
                    "and cardboard stay completely clean and dry."
                ),
            }
        )
    if grouped["Sanitary"]:
        alerts.append(
            {
                "level": "medium",
                "title": "Wrap Sanitary waste before handover",
                "detail": (
                    f"{len(grouped['Sanitary'])} sanitary item(s) found. Wrap securely in paper "
                    "and keep isolated in the Red bin."
                ),
            }
        )
    if grouped["Needs check"]:
        alerts.append(
            {
                "level": "warn",
                "title": f"{len(grouped['Needs check'])} item(s) require verification",
                "detail": (
                    "Condition-dependent or unverified items were held safely in 'Needs check' "
                    "instead of guessing a bin."
                ),
            }
        )

    total = len(items)
    verified_count = sum(1 for item in items if item.status == "verified")
    readiness_pct = round(100 * verified_count / total) if total else 0

    buckets_payload = [
        {
            "name": name,
            "key": key,
            "bin_label": bin_label,
            "summary": summary,
            "count": len(grouped[name]),
            "items": grouped[name],
        }
        for name, key, bin_label, summary in BUCKET_META
    ]

    return {
        "total_items": total,
        "verified_count": verified_count,
        "needs_check_count": len(grouped["Needs check"]),
        "readiness_pct": readiness_pct,
        "buckets": buckets_payload,
        "alerts": alerts,
        "handover_note": UNVERIFIED_HANDOVER,
        "bmc_portal_url": BMC_PORTAL_URL,
        "checklist_text": render_fridge_checklist_text(buckets_payload),
    }


def render_fridge_checklist_text(buckets_payload: list[dict]) -> str:
    """Create a clean plain-text kitchen fridge segregation checklist."""
    lines = [
        "BINCURSION · WARD 48 (ARERA COLONY, BHOPAL) KITCHEN SEGREGATION SHEET",
        "Official basis: SWM Rules, 2026 & Battery Waste Management Rules, 2022",
        "Local handover note: Ward 48 pickup time & depot remain unverified (confirm with BMC).",
        "",
    ]
    for bucket in buckets_payload:
        if not bucket["items"]:
            continue
        lines.append(f"[{bucket['name'].upper()} · {bucket['bin_label']}] ({bucket['count']} items)")
        for entry in bucket["items"]:
            code = f" [{entry['rule_id']}]" if entry.get("rule_id") else ""
            lines.append(f"  - {entry['raw']} -> {entry['matched_item']}{code}")
            lines.append(f"    Prep: {entry['note']}")
        lines.append("")
    if len(lines) == 4:
        lines.append("Add household items in the sorter to build a custom Ward 48 checklist.")
    return "\n".join(lines).strip()

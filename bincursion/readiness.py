"""Ward 48 Household Source-Segregation Readiness & Contamination Risk Engine.

Directly targets HLT-WM-07 (Segregation mistakes at source) by evaluating a
household's daily bin habits against SWM Rules, 2026 and Battery Rules, 2022,
ranking priority contamination and worker-safety fixes without inventing
unverified Ward 48 pickup timings or handover addresses.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass

from .catalog import catalog_for

HONEST_HANDOVER_NOTE = (
    "Ward 48 local handover depots and exact municipal pickup timings remain "
    "unverified until confirmed by a dated Bhopal Municipal Corporation notice."
)


@dataclass(frozen=True)
class ReadinessCheck:
    key: str
    title_en: str
    title_hi: str
    stream: str
    weight: int
    severity: str  # "critical" | "high" | "medium"
    rule_id: str
    legal_basis: str
    fix_action: str
    why_it_matters: str


READINESS_CHECKS: tuple[ReadinessCheck, ...] = (
    ReadinessCheck(
        key="hazard_isolated",
        title_en="Keep spent batteries, expired pills & CFL bulbs in a separate closed box",
        title_hi="खराब बैटरी, एक्सपायर्ड दवाइयाँ और CFL बल्ब अलग बंद डिब्बे में रखते हैं",
        stream="Special care",
        weight=22,
        severity="critical",
        rule_id="BC-W162",
        legal_basis="Battery Waste Management Rules, 2022 · Rule 5 & SWM Rules, 2026",
        fix_action="Place a small labelled dry box high out of children's reach for spent cells, expired medicine strips, and intact CFLs.",
        why_it_matters="Heavy metals and mercury leak into compost and injure Bhopal sanitation crews when mixed into regular bags.",
    ),
    ReadinessCheck(
        key="sanitary_wrapped",
        title_en="Wrap used sanitary pads & diapers tightly in newspaper before disposal",
        title_hi="इस्तेमाल किए पैड और डायपर अख़बार में लपेटकर अलग लाल डिब्बे में रखते हैं",
        stream="Sanitary",
        weight=20,
        severity="critical",
        rule_id="BC-W126",
        legal_basis="Solid Waste Management Rules, 2026 · Sanitary stream separation",
        fix_action="Keep old newspaper sheets beside the bathroom bin so every pad or diaper is tightly wrapped before handover.",
        why_it_matters="Protects waste workers from bare biohazard contact and keeps absorbent plastics out of wet compost.",
    ),
    ReadinessCheck(
        key="wet_dry_separate",
        title_en="Use separate Green (Wet) and Blue (Dry) bins inside the kitchen",
        title_hi="रसोई में गीले (हरे) और सूखे (नीले) कचरे के अलग-अलग डिब्बे हैं",
        stream="Wet",
        weight=18,
        severity="high",
        rule_id="BC-W001",
        legal_basis="Solid Waste Management Rules, 2026 · 4-stream segregation at source",
        fix_action="Keep a small covered Green caddy near the sink for fruit peels and chai patti, and a Blue bag away from water.",
        why_it_matters="Once cooked food or tea leaves touch paper and cardboard, clean dry waste loses recycling value immediately.",
    ),
    ReadinessCheck(
        key="clean_dry_check",
        title_en="Rinse & drain bottles and keep oil-soaked pizza boxes out of Dry paper",
        title_hi="बोतलें खाली करके सुखाते हैं और तेल लगे पिज़्ज़ा बॉक्स सूखे कागज़ से अलग रखते हैं",
        stream="Dry",
        weight=16,
        severity="high",
        rule_id="BC-W074",
        legal_basis="Solid Waste Management Rules, 2026 · Clean recyclable recovery",
        fix_action="Drain milk pouches and PET bottles before dropping in Blue, and never guess Dry for grease-soaked cardboard.",
        why_it_matters="Liquid spills and food grease can cause an entire Ward 48 dry paper bale to be rejected at recovery centres.",
    ),
    ReadinessCheck(
        key="verify_unknowns",
        title_en="Pause & verify e-waste or mystery chemicals instead of guessing a bin",
        title_hi="ई-कचरे या अनजान रसायनों का अंदाज़ा लगाने के बजाय पहले नियम जांचते हैं",
        stream="Unknown",
        weight=14,
        severity="high",
        rule_id="BC-W153",
        legal_basis="BinCursion Safe-Unknown Policy · Zero unsafe guesses",
        fix_action="Use BinCursion search or flag missing items in the Ward 48 Steward Queue rather than tossing unknown items into Wet/Dry.",
        why_it_matters="Power banks, chargers, and broken mercury glass can spark fires or poison handlers when forced into wrong bins.",
    ),
    ReadinessCheck(
        key="family_chart",
        title_en="Share a simple visual sorting chart with family members or domestic helpers",
        title_hi="परिवार के सदस्यों और घरेलू सहायकों के साथ सरल छँटाई चार्ट साझा किया है",
        stream="Wet",
        weight=10,
        severity="medium",
        rule_id="BC-W036",
        legal_basis="Ward 48 Household Behaviour Practice · SWM Rules, 2026",
        fix_action="Print the 1-page Ward 48 Fridge Chart from BinCursion's Kitchen Basket Sorter (/sorter) in English & Hindi.",
        why_it_matters="Most household mis-sorts happen when multiple people toss waste into the nearest bin without shared visual cues.",
    ),
)

_SEVERITY_ORDER = {"critical": 0, "high": 1, "medium": 2}


def readiness_payload() -> dict:
    """Return structured readiness check definitions for frontend rendering."""
    catalog = catalog_for("48")
    version = catalog.version if catalog else 3
    return {
        "ward": "48",
        "catalog_version": version,
        "handover_note": HONEST_HANDOVER_NOTE,
        "checks": [asdict(c) for c in READINESS_CHECKS],
    }


def evaluate_readiness(answers: dict[str, bool] | None) -> dict:
    """Score a household's Ward 48 source-segregation setup and rank priority fixes."""
    provided = answers if isinstance(answers, dict) else {}
    total_weight = sum(c.weight for c in READINESS_CHECKS)
    earned = 0
    passed: list[str] = []
    missing: list[ReadinessCheck] = []

    for check in READINESS_CHECKS:
        if bool(provided.get(check.key)):
            earned += check.weight
            passed.append(check.key)
        else:
            missing.append(check)

    score = round(100 * earned / total_weight) if total_weight else 0
    missing_critical = any(c.severity == "critical" for c in missing)

    if score >= 85 and not missing_critical:
        grade = "Ward 48 Ready"
        risk_level = "low"
        headline = "Your household setup strongly protects Bhopal's four-stream segregation."
    elif score >= 60 and not missing_critical:
        grade = "Strong Progress"
        risk_level = "moderate"
        headline = "Core safety habits are in place; fix the remaining dry-recovery gaps below."
    elif missing_critical:
        grade = "Safety Priority"
        risk_level = "high"
        headline = "Critical hazardous or sanitary separation needs attention to protect family and crews."
    else:
        grade = "Starter Setup"
        risk_level = "high"
        headline = "Start with two simple habits first: isolate hazards and keep wet peels off dry paper."

    missing_sorted = sorted(missing, key=lambda c: (_SEVERITY_ORDER[c.severity], -c.weight))
    priority_fixes = [
        {
            "key": c.key,
            "stream": c.stream,
            "severity": c.severity,
            "rule_id": c.rule_id,
            "title_en": c.title_en,
            "fix_action": c.fix_action,
            "why_it_matters": c.why_it_matters,
            "legal_basis": c.legal_basis,
        }
        for c in missing_sorted
    ]

    return {
        "score": score,
        "grade": grade,
        "risk_level": risk_level,
        "headline": headline,
        "passed_count": len(passed),
        "total_checks": len(READINESS_CHECKS),
        "passed_keys": passed,
        "priority_fixes": priority_fixes,
        "handover_note": HONEST_HANDOVER_NOTE,
    }

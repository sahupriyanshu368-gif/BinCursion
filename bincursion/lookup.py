"""Shared resident lookup for Streamlit and offline scenario checks."""

from dataclasses import dataclass

from .catalog import catalog_for
from .guidance import guidance_for_rule, guidance_for_unknown
from .locality import confirm_ward
from .matcher import normalize, suggest


@dataclass(frozen=True)
class Condition:
    question: str
    rule_id: str
    yes: str
    no: str
    unresolved: str


PIZZA = Condition(
    "Is the box dry, clean and uncoated?",
    "BC-W074",
    "Yes, no oil or food residue",
    "No, it’s stained or coated",
    "The clean cardboard rule only covers dry, uncoated boxes without food or oil.",
)
BULB = Condition(
    "Is it a spent spiral CFL bulb?",
    "BC-W138",
    "Yes, a spent spiral CFL",
    "No, another type",
    "The spiral CFL rule does not cover other or unidentified bulbs.",
)
GLASS = Condition(
    "Is it a clean, empty and intact glass beverage bottle?",
    "BC-W110",
    "Yes, all three",
    "No, it doesn’t match",
    "This rule only covers intact, empty and clean glass beverage bottles.",
)
THERMOMETER = Condition(
    "Is it a broken household mercury thermometer?",
    "BC-W153",
    "Yes, a broken mercury thermometer",
    "No, digital or unknown type",
    "The mercury thermometer rule does not cover digital or unidentified thermometers.",
)
SYRINGE = Condition(
    "Is this a used household syringe without an attached needle?",
    "BC-W157",
    "Yes, there is no needle attached",
    "No, a needle is attached",
    "This rule only covers a household syringe without a needle. A syringe with a needle needs a separate check.",
)
INSULIN_SYRINGE = Condition(
    "Is this a used household insulin syringe with the needle attached?",
    "BC-W156",
    "Yes, an insulin syringe with a needle",
    "No, it doesn’t match",
    "This rule only covers a household insulin syringe with its needle attached.",
)
PROMPTS = {
    normalize(alias): condition
    for condition, aliases in (
        (SYRINGE, ("syringe", "used syringe", "सिरिंज", "इंजेक्शन सिरिंज", "इस्तेमाल की हुई सिरिंज")),
        (INSULIN_SYRINGE, ("insulin syringe", "used insulin syringe", "syringe with needle", "used syringe with needle", "इंसुलिन सिरिंज", "सुई वाली सिरिंज")),
        (PIZZA, ("pizza box", "piza box", "पिज्जा बॉक्स", "पिज़्ज़ा बॉक्स", "pizza ka dabba")),
        (BULB, ("bulb", "light bulb", "बल्ब", "cfl bulb", "सीएफएल बल्ब")),
        (GLASS, ("glass bottle", "कांच की बोतल", "काँच की बोतल", "kanch ki bottle")),
        (THERMOMETER, ("thermometer", "broken thermometer", "थर्मामीटर", "टूटा थर्मामीटर", "tuta thermometer")),
    )
    for alias in aliases
}


def response(event):
    """Require a matching rule and explicit confirmation in the current ward."""
    if not isinstance(event, dict):
        return {}
    ward = event.get("ward")
    coverage = confirm_ward(ward)
    result = {"seq": event.get("seq"), "coverage": coverage}
    if coverage != "confirmed":
        result["stage"] = "out_of_coverage"
        return result
    catalog = catalog_for(ward)
    query = event.get("query", "")
    result["handover"] = catalog.local_handover
    condition = PROMPTS.get(normalize(query)) if isinstance(query, str) and len(query) <= 100 else None
    if condition:
        matches = [rule for rule in catalog.rules if rule.id == condition.rule_id]
        if not matches:
            return dict(result, stage="unknown", matches=[], guidance=guidance_for_unknown(query))
        answer = event.get("answer")
        if answer in ("no", "unsure"):
            return dict(
                result,
                stage="unknown",
                matches=[],
                reason=condition.unresolved,
                guidance=guidance_for_unknown(query, condition.unresolved),
            )
        if answer != "yes" or event.get("confirmed") is not True or event.get("id") != condition.rule_id:
            return dict(result, stage="condition", prompt={
                "question": condition.question,
                "yes": condition.yes,
                "no": condition.no,
                "id": condition.rule_id,
            })
    else:
        matches = suggest(ward, query)
    selected = next((rule for rule in matches if rule.id == event.get("id")), None)
    if selected and event.get("confirmed") is True:
        result.update(
            stage="resolved",
            id=selected.id,
            item=selected.item,
            category=selected.category,
            sources=selected.sources,
            guidance=guidance_for_rule(selected),
        )
    else:
        result["matches"] = [{"id": rule.id, "item": rule.item} for rule in matches]
        if isinstance(query, str) and query.strip():
            result["stage"] = "suggestions" if matches else "unknown"
            if not matches:
                result["guidance"] = guidance_for_unknown(query)
        else:
            result["stage"] = "idle"
    return result

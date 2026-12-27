"""Source-grounded disposal preparation and safety guidance for Ward 48 rules.

Every preparation step and warning reflects SWM Rules, 2026 (pp. 81-83) and
Battery Waste Management Rules, 2022 (Rule 5, p. 30). Local Ward 48 handover
depots and pickup timings remain explicitly marked unverified.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass

from .catalog import Rule

BMC_PORTAL_URL = "https://www.bmconline.gov.in/sap/bc/ui5_ui5/sap/zbmcprdhome/index.html"
UNVERIFIED_HANDOVER = (
    "Ward 48 handover point and pickup time are unverified. "
    "Confirm local timings with Bhopal Municipal Corporation before handover."
)


@dataclass(frozen=True)
class StreamProfile:
    stream: str
    bin_color: str
    bin_label: str
    legal_basis: str
    summary: str


STREAM_PROFILES: dict[str, StreamProfile] = {
    "Wet": StreamProfile(
        stream="Wet",
        bin_color="Green",
        bin_label="Green bin · Wet waste",
        legal_basis="SWM Rules, 2026 · Clause (zzl), p. 83",
        summary="Biodegradable kitchen and organic waste suited for composting or bio-methanation.",
    ),
    "Dry": StreamProfile(
        stream="Dry",
        bin_color="Blue",
        bin_label="Blue bin · Dry waste",
        legal_basis="SWM Rules, 2026 · Clauses (s) & (zw), pp. 81-82",
        summary="Clean, dry non-biodegradable materials kept separate for sorting and recovery.",
    ),
    "Sanitary": StreamProfile(
        stream="Sanitary",
        bin_color="Red",
        bin_label="Red bin · Sanitary waste",
        legal_basis="SWM Rules, 2026 · Clause (zp), p. 82",
        summary="Used personal hygiene items that must stay wrapped and isolated from wet and dry waste.",
    ),
    "Special care": StreamProfile(
        stream="Special care",
        bin_color="Black",
        bin_label="Black bin · Special care waste",
        legal_basis="SWM Rules, 2026 · Clause (zx), p. 82",
        summary="Household hazardous items requiring separate safe handling away from regular bins.",
    ),
}


@dataclass(frozen=True)
class RuleGuidance:
    rule_id: str
    bin_color: str
    bin_label: str
    legal_basis: str
    summary: str
    prep_steps: tuple[str, ...]
    do_not: str
    handover_note: str
    bmc_portal_url: str = BMC_PORTAL_URL


@dataclass(frozen=True)
class UnknownGuidance:
    kind: str
    headline: str
    explanation: str
    safety_note: str
    handover_note: str
    bmc_portal_url: str = BMC_PORTAL_URL


def _wet_details(text: str) -> tuple[tuple[str, ...], str]:
    if any(k in text for k in ("tea", "coffee")):
        return (
            (
                "Discard loose tea leaves or coffee grounds without any plastic bag or filter.",
                "Drain excess liquid so the wet bin stays odour-free.",
            ),
            "Do not toss staple pins, nylon tea bags or paper filters into wet waste.",
        )
    if "flower" in text:
        return (
            (
                "Remove plastic wrapping, wire, thread or synthetic ribbon before discarding.",
                "Place only loose petals and stems in the green wet bin.",
            ),
            "Do not mix polythene carry bags or floral foam with loose flowers.",
        )
    if any(k in text for k in ("meat", "fish")):
        return (
            (
                "Remove all butcher paper, plastic trays and cling wrap first.",
                "Keep covered inside the wet bin until daily collection.",
            ),
            "Do not leave food packaging or absorbent pads attached to meat or fish scraps.",
        )
    if any(k in text for k in ("leftover", "spoiled", "cooked", "paneer", "rice", "dal", "roti", "bread", "poha", "upma", "idli", "khichdi")):
        return (
            (
                "Empty food out of any foil, container, pouch or rubber band first.",
                "Drain heavy gravy or excess water before placing in the green bin.",
            ),
            "Do not throw aluminium foil, plastic pouches or takeaway lids into wet waste.",
        )
    return (
        (
            "Place raw fruit and vegetable peels or trimmings directly in the green wet bin.",
            "Remove stickers, rubber bands or produce bags before discarding.",
        ),
        "Do not mix plastic vegetable bags or tie-wraps with kitchen peels.",
    )


def _dry_details(text: str) -> tuple[tuple[str, ...], str]:
    if any(k in text for k in ("glass", "jar", "tumbler")):
        return (
            (
                "Confirm the glass is intact, completely empty and rinsed clean.",
                "Keep dry and place carefully in the blue dry bin.",
            ),
            "Do not place shattered or broken glass loose in the regular dry bag.",
        )
    if any(k in text for k in ("paper", "newspaper", "magazine", "notebook", "envelope", "box", "carton", "cardboard", "kraft")):
        return (
            (
                "Confirm the paper or cardboard is dry, clean and free of oil or food stains.",
                "Flatten cartons and remove plastic inserts, tape fillers or inner liners.",
            ),
            "Do not put grease-soaked cardboard or wet paper into dry waste.",
        )
    if any(k in text for k in ("metal", "aluminum", "aluminium", "steel", "tin")):
        return (
            (
                "Empty and wipe clean so no food or liquid residue remains.",
                "Keep dry and separate from wet kitchen waste.",
            ),
            "Do not put foil or metal trays coated with heavy sauce or food into dry waste.",
        )
    return (
        (
            "Empty and dry the plastic container, cap or wrap before discarding.",
            "Keep clean dry plastics separate from food waste and liquids.",
        ),
        "Do not include containers that still hold yogurt, liquids or chemical residue.",
    )


def _sanitary_details(text: str) -> tuple[tuple[str, ...], str]:
    if "diaper" in text or "incontinence" in text:
        return (
            (
                "Fold tightly and wrap securely in newspaper or a marked disposal pouch.",
                "Keep strictly in the red sanitary stream away from wet and dry bins.",
            ),
            "Never leave used diapers unwrapped or mix them into dry recyclables.",
        )
    return (
        (
            "Wrap securely in newspaper or a disposal wrapper before placing in the red bin.",
            "Keep separate so sanitation workers are protected during collection.",
        ),
        "Never flush sanitary pads, tampons or condoms down household drains.",
    )


def _special_details(text: str, sources: tuple[str, ...]) -> tuple[tuple[str, ...], str, str]:
    has_battery_rule = any("Battery-Waste" in url for url in sources)
    if "battery" in text or "cell" in text or has_battery_rule:
        return (
            (
                "Keep spent batteries separate from wet, dry and sanitary bins.",
                "Store dry in a non-metal container until handing over to an authorised collector or take-back point.",
            ),
            "Never dispose of spent batteries in regular household trash or burn them.",
            "SWM Rules, 2026 · Clause (zx), p. 82 & Battery Rules, 2022 · Rule 5, p. 30",
        )
    if any(k in text for k in ("cfl", "fluorescent", "tube", "bulb", "lamp")):
        return (
            (
                "Keep intact or carefully sealed in a rigid box so mercury vapour and glass stay contained.",
                "Store separate from regular waste for authorised special-care collection.",
            ),
            "Never crush CFLs or tube lights or mix them with dry glass.",
            STREAM_PROFILES["Special care"].legal_basis,
        )
    if "thermometer" in text:
        return (
            (
                "Avoid touching spilled mercury directly and ventilate the room.",
                "Keep broken mercury thermometer pieces sealed separately for hazardous handover.",
            ),
            "Never sweep mercury into wet or dry bins or wash it down a sink.",
            STREAM_PROFILES["Special care"].legal_basis,
        )
    if any(k in text for k in ("needle", "syringe", "gauze", "sharps")):
        return (
            (
                "Place used needles or syringes in a puncture-resistant closed container.",
                "Keep contaminated wound gauze wrapped and isolated in special care waste.",
            ),
            "Never place loose needles, syringes or blood-soiled gauze in regular bins.",
            STREAM_PROFILES["Special care"].legal_basis,
        )
    if any(k in text for k in ("paint", "pesticide")):
        return (
            (
                "Keep the lid tightly sealed with the original label intact if possible.",
                "Store upright and separate from regular municipal bins until authorised handover.",
            ),
            "Never pour leftover paint or garden pesticides into drains or soil.",
            STREAM_PROFILES["Special care"].legal_basis,
        )
    return (
        (
            "Keep expired tablets, syrups or vials in their original labelled pack.",
            "Store separately out of reach of children for special-care disposal.",
        ),
        "Never flush expired medicines down toilets or mix them into kitchen waste.",
        STREAM_PROFILES["Special care"].legal_basis,
    )


def guidance_for_rule(rule: Rule) -> dict:
    """Build structured, source-backed guidance for a confirmed Ward 48 rule."""
    profile = STREAM_PROFILES[rule.category]
    text = rule.item.lower()
    legal_basis = profile.legal_basis

    if rule.category == "Wet":
        prep, do_not = _wet_details(text)
    elif rule.category == "Dry":
        prep, do_not = _dry_details(text)
    elif rule.category == "Sanitary":
        prep, do_not = _sanitary_details(text)
    else:
        prep, do_not, legal_basis = _special_details(text, rule.sources)

    return asdict(
        RuleGuidance(
            rule_id=rule.id,
            bin_color=profile.bin_color,
            bin_label=profile.bin_label,
            legal_basis=legal_basis,
            summary=profile.summary,
            prep_steps=prep,
            do_not=do_not,
            handover_note=UNVERIFIED_HANDOVER,
        )
    )


def guidance_for_unknown(query: str | None = None, reason: str | None = None) -> dict:
    """Return an honest, safety-first explanation when no Ward 48 rule can be verified."""
    q = (query or "").strip().lower()

    if any(k in q for k in ("charger", "phone", "smartwatch", "power bank", "led desk lamp", "electronic", "cable")):
        return asdict(
            UnknownGuidance(
                kind="ewaste",
                headline="Possible e-waste or mixed electronics",
                explanation=reason or "Electronic devices and chargers are not classified as ordinary dry plastic or household batteries in the Ward 48 four-bin catalog.",
                safety_note="Keep electronics separate from regular wet and dry bins and check an authorised e-waste take-back channel.",
                handover_note=UNVERIFIED_HANDOVER,
            )
        )
    if any(k in q for k in ("motorcycle", "car battery", "automotive", "starter battery")):
        return asdict(
            UnknownGuidance(
                kind="automotive",
                headline="Outside household four-bin scope",
                explanation=reason or "Automotive starter batteries follow dealer or producer take-back channels under Battery Waste Management Rules, 2022.",
                safety_note="Never place an automotive lead-acid battery in household municipal bins.",
                handover_note=UNVERIFIED_HANDOVER,
            )
        )
    if any(k in q for k in ("chemical", "aerosol", "fire extinguisher", "broken", "shattered", "mercury", "thermometer", "inhaler", "ointment", "paint-soaked")):
        return asdict(
            UnknownGuidance(
                kind="hazard",
                headline="Condition or hazard unverified",
                explanation=reason or "This item may involve chemical, sharp, pressurized or mercury risk that cannot be safely guessed from a brief description.",
                safety_note="Do not mix with ordinary wet or dry waste. Confirm safe disposal with BMC or an authorised handler.",
                handover_note=UNVERIFIED_HANDOVER,
            )
        )
    if any(k in q for k in ("concrete", "rubble", "renovation", "branches", "pruning")):
        return asdict(
            UnknownGuidance(
                kind="construction",
                headline="Outside daily four-bin collection",
                explanation=reason or "Construction rubble and bulky woody garden branches follow separate municipal C&D or horticultural routes.",
                safety_note="Keep separate from daily kitchen wet and dry bins.",
                handover_note=UNVERIFIED_HANDOVER,
            )
        )
    if any(k in q for k in ("grease", "oily", "oil", "stained", "wet paper", "food stuck", "residue", "spoiled yogurt", "unopened")):
        return asdict(
            UnknownGuidance(
                kind="condition",
                headline="Contaminated or mixed material",
                explanation=reason or "Food residue, cooking oil or mixed layers prevent this item from matching the clean dry-waste rule.",
                safety_note="BinCursion leaves contaminated or mixed items as Unknown rather than risking dry-bin contamination.",
                handover_note=UNVERIFIED_HANDOVER,
            )
        )
    return asdict(
        UnknownGuidance(
            kind="general",
            headline="Rule could not be verified",
            explanation=reason or "Try a more specific item description (including whether it is clean, empty, used or broken), or flag this gap for Ward 48 review.",
            safety_note="When uncertain, avoid placing potentially hazardous or soiled items into clean dry recyclables.",
            handover_note=UNVERIFIED_HANDOVER,
        )
    )

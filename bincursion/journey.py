"""Interactive 'What Happens Next' Bhopal material journey and contamination impact simulator.

All lifecycle stages and contamination risks are grounded strictly in SWM Rules,
2026 (pp. 81-83) and Battery Waste Management Rules, 2022 (Rule 5, p. 30).
Exact Ward 48 municipal pickup timings and transfer-station routes remain
explicitly marked unverified.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass

from .guidance import BMC_PORTAL_URL, UNVERIFIED_HANDOVER


@dataclass(frozen=True)
class JourneyStage:
    step: int
    title: str
    summary: str
    resident_role: str


@dataclass(frozen=True)
class StreamJourney:
    stream: str
    key: str
    bin_label: str
    headline: str
    legal_basis: str
    outcome: str
    stages: tuple[JourneyStage, ...]
    handover_note: str


STREAM_JOURNEYS: dict[str, StreamJourney] = {
    "Wet": StreamJourney(
        stream="Wet",
        key="wet",
        bin_label="Green bin · Wet waste",
        headline="Kitchen organics turn into compost or biogas when kept plastic-free.",
        legal_basis="SWM Rules, 2026 · Clause (zzl), p. 83",
        outcome="Clean segregated Wet waste is suited for composting or bio-methanation instead of methane-producing landfills.",
        stages=(
            JourneyStage(1, "Source prep at home", "Drain excess gravy/liquid and remove plastic wrappers, rubber bands, and foil before binning.", "Keep a lined-free or compostable kitchen caddy for daily peels and leftovers."),
            JourneyStage(2, "Green hopper collection", "Hand over into the municipal van's separate green 'गीला कचरा' compartment.", "Never knot plastic carry bags around wet scraps before handover."),
            JourneyStage(3, "Composting / bio-methanation", "Clean organic feedstock breaks down into soil-enriching compost or clean biogas.", "Plastic fragments or batteries ruin entire organic compost batches."),
        ),
        handover_note=UNVERIFIED_HANDOVER,
    ),
    "Dry": StreamJourney(
        stream="Dry",
        key="dry",
        bin_label="Blue bin · Dry waste",
        headline="Clean paper, cardboard, plastic and glass keep recovery value only when dry.",
        legal_basis="SWM Rules, 2026 · Clauses (s) & (zw), pp. 81-82",
        outcome="Dry, unstained recyclables can be sorted cleanly by material recovery workers without rejection.",
        stages=(
            JourneyStage(1, "Empty, rinse & dry", "Empty bottles, flatten dry cartons, and keep oil-soaked boxes out of the Blue bin.", "Check cleanliness before placing pizza boxes or takeaway containers in Dry."),
            JourneyStage(2, "Blue hopper collection", "Hand over into the van's rear blue 'सूखा कचरा' hopper away from wet food scraps.", "Keep broken glass wrapped and verify unverified items before mixing."),
            JourneyStage(3, "Material Recovery Facility (MRF)", "Sorted by paper, PET, metal, and glass grades for secondary recycling streams.", "A single leaky food pack or battery can force dry recyclables to be rejected."),
        ),
        handover_note=UNVERIFIED_HANDOVER,
    ),
    "Sanitary": StreamJourney(
        stream="Sanitary",
        key="sanitary",
        bin_label="Red bin · Sanitary waste",
        headline="Wrapped personal hygiene waste protects collection crews and keeps bins safe.",
        legal_basis="SWM Rules, 2026 · Clause (zp), p. 82",
        outcome="Secure paper wrapping isolates hygiene waste from recyclables and protects frontline workers.",
        stages=(
            JourneyStage(1, "Wrap securely at source", "Fold used pads, diapers, or bandages tightly inside newspaper or a disposal wrapper.", "Never flush sanitary pads, tampons, or wipes down household drains."),
            JourneyStage(2, "Separate handover", "Keep wrapped sanitary waste apart from both Wet and Dry hoppers.", "Confirm Ward 48 sanitary collection compartment protocol with the crew."),
            JourneyStage(3, "Safe sanitary processing", "Isolated sanitary streams avoid contaminating compost and manual sorting lines.", "Clear separation prevents health hazards for sanitation workers."),
        ),
        handover_note=UNVERIFIED_HANDOVER,
    ),
    "Special care": StreamJourney(
        stream="Special care",
        key="special-care",
        bin_label="Black bin · Special care",
        headline="Domestic hazards like batteries, CFLs and expired meds need isolated handling.",
        legal_basis="SWM Rules, 2026 · Clause (zx), p. 82 & Battery Rules, 2022 · Rule 5, p. 30",
        outcome="Keeping heavy metals, mercury, and pharmaceuticals out of household bins prevents soil and groundwater contamination.",
        stages=(
            JourneyStage(1, "Isolate & keep intact", "Store spent batteries in a dry container, keep CFL bulbs unbroken, and keep expired meds in original strips.", "Never crush tubes, burn batteries, or flush leftover medicines."),
            JourneyStage(2, "Authorised handover", "Hand spent batteries to an authorised dealer/collector; keep other domestic hazards separate.", "Confirm Ward 48 special-care drop-off points directly via BMC."),
            JourneyStage(3, "Hazardous recovery / safe disposal", "Controlled processing captures toxic metals and prevents landfill fires or leachate.", "Even one AA cell or mercury thermometer can contaminate organic compost."),
        ),
        handover_note=UNVERIFIED_HANDOVER,
    ),
}


@dataclass(frozen=True)
class ContaminationScenario:
    id: str
    target_bin: str
    mistake_item: str
    hindi_label: str
    severity: str  # "critical" | "high" | "medium"
    impact_title: str
    what_happens: str
    batch_risk: str
    how_to_fix: str
    legal_basis: str


CONTAMINATION_SCENARIOS: tuple[ContaminationScenario, ...] = (
    ContaminationScenario(
        id="battery-in-wet",
        target_bin="Wet",
        mistake_item="Spent AA battery dropped in Wet bin",
        hindi_label="गीले कचरे में खराब बैटरी",
        severity="critical",
        impact_title="Heavy-metal toxicity ruins organic compost",
        what_happens="Battery casing corrodes in moist kitchen waste, leaching zinc, manganese, or lithium compounds into the organic stream.",
        batch_risk="Entire household/community compost batch becomes unsafe for soil use and risks fire in compactors.",
        how_to_fix="Remove immediately with dry hands, store in a dry box, and hand over via Special Care / an authorised battery collector.",
        legal_basis="Battery Waste Management Rules, 2022 · Rule 5, p. 30",
    ),
    ContaminationScenario(
        id="greasy-pizza-in-dry",
        target_bin="Dry",
        mistake_item="Oil-soaked pizza box in Dry bin",
        hindi_label="तेल लगा पिज़्ज़ा बॉक्स सूखे कचरे में",
        severity="high",
        impact_title="Grease ruins paper & cardboard fibre recovery",
        what_happens="Paper recycling relies on water pulping; trapped cooking oil and cheese cannot separate cleanly from cellulose fibres.",
        batch_risk="Contaminated oily sheets cause clean stacked cardboard and newspaper in the same Blue bin to be downgraded or rejected.",
        how_to_fix="Tear off only the completely clean, dry lid for Dry waste; hold heavily greased cardboard as Unknown / verify locally.",
        legal_basis="SWM Rules, 2026 · Clause (s), p. 81 (clean dry recyclables)",
    ),
    ContaminationScenario(
        id="wet-peels-in-dry",
        target_bin="Dry",
        mistake_item="Wet kitchen peels mixed into Dry bin",
        hindi_label="सूखे कचरे में गीले छिलके और बचा खाना",
        severity="high",
        impact_title="Moisture & food residue spoil dry paper and packaging",
        what_happens="Food moisture soaks clean paper, notebooks, and cardboard within minutes, causing odour and mould before sorting.",
        batch_risk="Dry recovery value drops sharply and sanitation workers must manually separate wet rot from recyclables.",
        how_to_fix="Always keep a dedicated Green bin in the kitchen for all fruit/veg peels, tea leaves, and cooked leftovers.",
        legal_basis="SWM Rules, 2026 · Clauses (s) & (zzl), pp. 81-83",
    ),
    ContaminationScenario(
        id="plastic-bag-in-wet",
        target_bin="Wet",
        mistake_item="Knotted plastic carry bag in Wet bin",
        hindi_label="गीले कचरे में प्लास्टिक की थैली",
        severity="medium",
        impact_title="Plastic fragments shred into compost feedstock",
        what_happens="Thin plastic liners do not biodegrade in composting pits and break into micro-fragments during mechanical turning.",
        batch_risk="Compost fails quality screening and requires extra manual de-bagging at transfer points.",
        how_to_fix="Tip loose kitchen scraps directly into the Green bin or green van hopper; keep clean dry plastic film separate.",
        legal_basis="SWM Rules, 2026 · Clause (zzl), p. 83",
    ),
    ContaminationScenario(
        id="unwrapped-diaper-in-dry",
        target_bin="Dry",
        mistake_item="Used diaper or pad in Dry bin",
        hindi_label="सूखे कचरे में इस्तेमाल डायपर / पैड",
        severity="critical",
        impact_title="Biohazard exposure for manual sorting crews",
        what_happens="Sanitary waste mixes directly with dry recyclables that are frequently hand-sorted at recovery facilities.",
        batch_risk="Creates immediate hygiene risk for collection workers and forces the surrounding dry load to be discarded.",
        how_to_fix="Wrap tightly in newspaper or a disposal pouch and place strictly in the Red Sanitary bin.",
        legal_basis="SWM Rules, 2026 · Clause (zp), p. 82",
    ),
    ContaminationScenario(
        id="expired-meds-in-wet",
        target_bin="Wet",
        mistake_item="Expired medicine strips in Wet bin",
        hindi_label="गीले कचरे में एक्सपायर्ड दवाइयाँ",
        severity="critical",
        impact_title="Pharmaceutical chemicals enter organic waste & water",
        what_happens="Active pharmaceutical compounds dissolve in wet leachate and foil blister packs contaminate organic matter.",
        batch_risk="Contaminates organic waste streams and poses accidental ingestion risk to stray animals.",
        how_to_fix="Keep expired tablets/syrups in their original labelled pack inside Special Care (Black bin) for separate handover.",
        legal_basis="SWM Rules, 2026 · Clause (zx), p. 82",
    ),
)


def journey_payload() -> dict:
    return {
        "streams": [asdict(STREAM_JOURNEYS[name]) for name in ("Wet", "Dry", "Sanitary", "Special care")],
        "scenarios": [asdict(s) for s in CONTAMINATION_SCENARIOS],
        "handover_note": UNVERIFIED_HANDOVER,
        "bmc_portal_url": BMC_PORTAL_URL,
    }


def simulate_contamination(scenario_id: str) -> dict | None:
    for scenario in CONTAMINATION_SCENARIOS:
        if scenario.id == scenario_id:
            data = asdict(scenario)
            data["handover_note"] = UNVERIFIED_HANDOVER
            return data
    return None

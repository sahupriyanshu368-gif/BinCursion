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
    title_hi: str
    summary_hi: str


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
            JourneyStage(1, "Morning chai", "The tea is ready. The damp leaves left in the strainer are wet waste.", "सुबह की चाय", "चाय बन गई। छन्नी में बची चायपत्ती गीला कचरा है।"),
            JourneyStage(2, "Drain the leaves", "Let the water drip out. Tip the loose leaves into the green bin and leave out any plastic or foil.", "पानी निथारें", "छन्नी से पानी निकलने दें। चायपत्ती हरे डिब्बे में डालें। प्लास्टिक या पन्नी अलग रखें।"),
            JourneyStage(3, "Separate collection", "Give wet scraps to the collection crew separately. They can keep the organics apart from paper and plastic.", "अलग संग्रह", "गीला कचरा सफ़ाईकर्मी को अलग दें ताकि वह काग़ज़ और प्लास्टिक में न मिले।"),
            JourneyStage(4, "Compost or biogas", "Microbes break down clean scraps. A composting site can make soil conditioner, while a digester can capture biogas.", "खाद या बायोगैस", "सूक्ष्मजीव जैविक कचरे को तोड़ते हैं। इससे खाद या बायोगैस बन सकती है।"),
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
            JourneyStage(1, "A parcel arrives", "Once you unpack it, the clean cardboard box is dry waste.", "पार्सल आया", "सामान निकालने के बाद बचा साफ़ गत्ता सूखा कचरा है।"),
            JourneyStage(2, "Flatten the box", "Remove the contents and fold the dry box flat. Keep oily pieces separate until you can verify them.", "गत्ता मोड़ें", "खाली और सूखा गत्ता चपटा करके नीले डिब्बे में डालें। तेल लगे टुकड़े पुष्टि तक अलग रखें।"),
            JourneyStage(3, "Sort by material", "Hand dry waste over separately. At a recovery facility, workers separate cardboard from bottles, cans and glass.", "सामग्री के हिसाब से छँटाई", "सूखा कचरा अलग दें। छँटाई केंद्र में कर्मचारी बोतल, धातु और काँच से गत्ता अलग करते हैं।"),
            JourneyStage(4, "New paper fibres", "A mill can pulp the recovered cardboard and use the fibres to make new paper products.", "फिर से काग़ज़", "मिल साफ़ गत्ते की लुगदी बनाकर उसके रेशों से नया काग़ज़ बना सकती है।"),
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
            JourneyStage(1, "A used pad", "After changing a sanitary pad, keep it apart from ordinary paper and packaging.", "इस्तेमाल किया पैड", "पैड बदलने के बाद उसे साफ़ काग़ज़ और पैकिंग से अलग रखें।"),
            JourneyStage(2, "Wrap it securely", "Use the disposal pouch or paper. Put the wrapped pad in the covered red bin.", "अच्छी तरह लपेटें", "पैड को पाउच या काग़ज़ में लपेटकर ढक्कन वाले लाल डिब्बे में डालें।"),
            JourneyStage(3, "Separate handover", "Tell the crew you have wrapped sanitary waste. Check how they collect it separately.", "अलग से सौंपें", "सफ़ाईकर्मी को लपेटे हुए सैनिटरी कचरे के बारे में बताएँ और अलग से देने का तरीका पूछें।"),
            JourneyStage(4, "Sanitary treatment", "Separate handling keeps pads out of compost and recycling lines. The local authority determines the treatment or disposal route.", "सैनिटरी कचरे का निपटान", "अलग रखने से पैड खाद और रीसायक्लिंग में नहीं जाते। निपटान का तरीका स्थानीय निकाय तय करता है।"),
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
            JourneyStage(1, "A flat battery", "The remote stops working. Set the spent batteries aside as you replace them.", "बैटरी खत्म हुई", "रिमोट की बैटरियाँ बदलते समय पुरानी बैटरियाँ अलग रखें।"),
            JourneyStage(2, "Keep cells apart", "Keep spent cells dry, with terminals apart, away from children. The black box marks special care.", "बैटरियाँ अलग रखें", "पुरानी बैटरियाँ बच्चों से दूर, सूखी जगह रखें। उनके सिरे आपस में न छुएँ। काला डिब्बा विशेष देखभाल का संकेत है।"),
            JourneyStage(3, "Authorised collection", "Confirm a battery collection point before handover. Keep batteries out of regular collection hoppers.", "अधिकृत संग्रह", "बैटरी देने से पहले अधिकृत संग्रह केंद्र की पुष्टि करें। बैटरी सामान्य कचरा गाड़ी में न डालें।"),
            JourneyStage(4, "Metal recovery", "A battery recycler can recover useful materials and manage residues separately.", "धातु की वापसी", "बैटरी रीसायक्लिंग केंद्र उपयोगी सामग्री निकालकर बचे पदार्थ का अलग प्रबंधन कर सकता है।"),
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
    treatment_risk: str
    hindi_effects: tuple[str, str, str, str, str]
    how_to_fix: str
    legal_basis: str


CONTAMINATION_SCENARIOS: tuple[ContaminationScenario, ...] = (
    ContaminationScenario(
        id="battery-in-wet",
        target_bin="Wet",
        mistake_item="Spent battery in Wet",
        hindi_label="गीले कचरे में खराब बैटरी",
        severity="critical",
        impact_title="Battery in wet scraps",
        what_happens="A damaged battery can leak into food scraps.",
        batch_risk="A compactor can crush a hidden lithium-ion cell and start a fire, putting the crew at risk.",
        treatment_risk="Leaking cells can contaminate compost. In a landfill, pollutants can enter liquid that drains through the waste.",
        how_to_fix="Keep spent batteries separate for an authorised collector. Alert the crew if a cell is already mixed in.",
        hindi_effects=(
            "गीले कचरे में बैटरी",
            "खराब बैटरी से रसायन खाने के कचरे में रिस सकते हैं।",
            "दबी हुई लिथियम आयन बैटरी में आग लगने से कर्मचारी घायल हो सकते हैं।",
            "रिसाव से खाद या लैंडफिल से निकलने वाला पानी दूषित हो सकता है।",
            "बैटरियाँ अधिकृत संग्रहकर्ता को दें। गलती से कचरे में मिल जाएँ तो सफ़ाईकर्मी को बताएँ।",
        ),
        legal_basis="Battery Waste Management Rules, 2022 · Rule 5, p. 30",
    ),
    ContaminationScenario(
        id="greasy-pizza-in-dry",
        target_bin="Dry",
        mistake_item="Oil-soaked pizza box in Dry bin",
        hindi_label="तेल लगा पिज़्ज़ा बॉक्स सूखे कचरे में",
        severity="high",
        impact_title="Grease ruins paper recovery",
        what_happens="Oil from the box can soak into clean paper beside it.",
        batch_risk="Workers may need to pull stained sheets out of a load of clean cardboard.",
        treatment_risk="A paper mill may reject the stained material, leaving fewer fibres to recycle.",
        how_to_fix="Put only clean, dry cardboard in Dry. Keep heavily greased pieces separate as Unknown and verify locally.",
        hindi_effects=(
            "तेल लगा गत्ता",
            "तेल साथ रखे साफ़ काग़ज़ में सोख सकता है।",
            "कर्मचारियों को दाग़ वाले टुकड़े अलग करने पड़ते हैं।",
            "मिल गंदे गत्ते को लौटा सकती है। इससे कम रेशे मिलते हैं।",
            "सिर्फ़ साफ़ और सूखा गत्ता नीले डिब्बे में रखें। तेल लगे हिस्से को अलग रखकर पुष्टि करें।",
        ),
        legal_basis="SWM Rules, 2026 · Clause (s), p. 81 (clean dry recyclables)",
    ),
    ContaminationScenario(
        id="wet-peels-in-dry",
        target_bin="Dry",
        mistake_item="Wet kitchen peels mixed into Dry bin",
        hindi_label="सूखे कचरे में गीले छिलके और बचा खाना",
        severity="high",
        impact_title="Peels soak the paper",
        what_happens="Damp peels make paper soggy and can leave a smell.",
        batch_risk="The crew has to separate rotting food from paper by hand.",
        treatment_risk="A recovery centre may reject wet, stained paper that could otherwise have been recycled.",
        how_to_fix="Drain the peels and put them loose in Wet.",
        hindi_effects=(
            "गीले छिलकों से काग़ज़ खराब",
            "गीले छिलकों से काग़ज़ भीगता है और बदबू आ सकती है।",
            "कर्मचारियों को सड़ा खाना काग़ज़ से अलग करना पड़ता है।",
            "छँटाई केंद्र भीगा और गंदा काग़ज़ लौटा सकता है।",
            "छिलकों का पानी निथारकर हरे डिब्बे में डालें।",
        ),
        legal_basis="SWM Rules, 2026 · Clauses (s) & (zzl), pp. 81-83",
    ),
    ContaminationScenario(
        id="plastic-bag-in-wet",
        target_bin="Wet",
        mistake_item="Knotted plastic carry bag in Wet bin",
        hindi_label="गीले कचरे में प्लास्टिक की थैली",
        severity="medium",
        impact_title="Plastic in the compost",
        what_happens="Tying scraps in a bag hides what is inside.",
        batch_risk="Workers must open and remove bags before the scraps can be processed.",
        treatment_risk="Shredding can leave small plastic fragments in finished compost.",
        how_to_fix="Empty loose scraps into Wet and keep the bag out.",
        hindi_effects=(
            "खाद में प्लास्टिक",
            "बँधी थैली में अंदर का कचरा दिखाई नहीं देता।",
            "खाद बनाने से पहले कर्मचारियों को थैलियाँ खोलकर हटानी पड़ती हैं।",
            "कतरने पर प्लास्टिक के छोटे टुकड़े खाद में रह सकते हैं।",
            "गीला कचरा सीधे हरे डिब्बे में डालें। थैली अलग रखें।",
        ),
        legal_basis="SWM Rules, 2026 · Clause (zzl), p. 83",
    ),
    ContaminationScenario(
        id="unwrapped-diaper-in-dry",
        target_bin="Dry",
        mistake_item="Used diaper or pad in Dry bin",
        hindi_label="सूखे कचरे में इस्तेमाल डायपर / पैड",
        severity="critical",
        impact_title="Unwrapped sanitary waste",
        what_happens="A loose pad or diaper can soil clean packaging.",
        batch_risk="People sorting by hand can come into contact with bodily fluids.",
        treatment_risk="A recovery centre may discard soiled packaging along with the sanitary waste.",
        how_to_fix="Wrap each item securely and use a separate covered sanitary bin.",
        hindi_effects=(
            "बिना लपेटा सैनिटरी कचरा",
            "खुला पैड या डायपर साफ़ पैकिंग गंदी कर सकता है।",
            "हाथ से छाँटने वाले कर्मचारी शरीर से निकले तरल के संपर्क में आ सकते हैं।",
            "छँटाई केंद्र को गंदी पैकिंग भी हटानी पड़ सकती है।",
            "हर चीज़ लपेटकर अलग ढक्कन वाले सैनिटरी डिब्बे में डालें।",
        ),
        legal_basis="SWM Rules, 2026 · Clause (zp), p. 82",
    ),
    ContaminationScenario(
        id="expired-meds-in-wet",
        target_bin="Wet",
        mistake_item="Expired medicine strips in Wet bin",
        hindi_label="गीले कचरे में एक्सपायर्ड दवाइयाँ",
        severity="critical",
        impact_title="Medicine mixed with food",
        what_happens="Loose tablets can be mistaken for food by children or animals.",
        batch_risk="Torn packs can scatter pills through the load and make them hard to spot.",
        treatment_risk="Medicine residue can contaminate compost or dissolve in landfill leachate.",
        how_to_fix="Keep expired medicine in its labelled pack and confirm a separate handover point.",
        hindi_effects=(
            "खाने के साथ दवाइयाँ",
            "बच्चे या जानवर खुली गोलियों को खाने की चीज़ समझ सकते हैं।",
            "फटी स्ट्रिप से गोलियाँ पूरे कचरे में बिखर सकती हैं।",
            "दवा के अंश खाद या लैंडफिल से रिसने वाले पानी में मिल सकते हैं।",
            "दवाइयाँ मूल पैक में रखें और अलग संग्रह केंद्र की पुष्टि करें।",
        ),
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

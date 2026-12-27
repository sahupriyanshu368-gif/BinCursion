"""Interactive Ward 48 household waste sorting quiz backed by verified rules.

Every question maps either to a verified Ward 48 rule (with official SWM Rules,
2026 / Battery Rules, 2022 legal basis from guidance.py) or to a documented
contaminated / out-of-scope Unknown case that residents must NOT guess blindly.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass
import random

from .catalog import catalog_for
from .guidance import guidance_for_rule, guidance_for_unknown

QUIZ_CHOICES = ("Wet", "Dry", "Sanitary", "Special care", "Unknown")


@dataclass(frozen=True)
class QuizQuestion:
    qid: str
    prompt: str
    hindi_hint: str
    context: str
    expected: str
    rule_id: str | None
    legal_basis: str
    explanation: str
    is_safety_trap: bool = False


_CURATED_BANK: tuple[tuple[str, str, str, str | None, str, str, bool], ...] = (
    (
        "q-banana",
        "Banana peel & fruit skins",
        "केले का छिलका",
        "Fresh kitchen fruit waste with no plastic sticker or wrapper.",
        "BC-W001",
        "Wet",
        "Biodegradable fruit peels go into the Green Wet bin for composting.",
        False,
    ),
    (
        "q-greasy-pizza",
        "Oil-soaked & cheese-stained pizza box",
        "तेल लगा पिज़्ज़ा बॉक्स",
        "Cardboard heavily stained with grease and leftover cheese.",
        None,
        "Unknown",
        "Clean dry cardboard is Dry, but heavily oil-soaked boxes are not covered by the clean cardboard rule. Verify before disposing.",
        True,
    ),
    (
        "q-battery",
        "Spent AA household battery",
        "खराब एए बैटरी",
        "Dead remote-control cell removed from a household device.",
        "BC-W162",
        "Special care",
        "Spent household batteries belong in Special care (Black bin) and should go to an authorised battery collector.",
        True,
    ),
    (
        "q-pad",
        "Used sanitary pad",
        "इस्तेमाल किया सैनिटरी पैड",
        "Personal hygiene waste wrapped securely in paper before disposal.",
        "BC-W126",
        "Sanitary",
        "Wrap used pads securely in paper and place in the Red Sanitary bin, isolated from wet and dry waste.",
        False,
    ),
    (
        "q-cardboard",
        "Clean, dry delivery cardboard box",
        "साफ सूखा गत्ते का डिब्बा",
        "Empty e-commerce parcel box flattened with no food stains.",
        "BC-W074",
        "Dry",
        "Clean, dry, uncoated cardboard goes into the Blue Dry bin for paper recovery.",
        False,
    ),
    (
        "q-medicine",
        "Expired household medicine tablets",
        "एक्सपायर्ड दवाइयाँ",
        "Unused expired paracetamol strip from the home medicine drawer.",
        "BC-W147",
        "Special care",
        "Expired medicines are domestic hazardous waste (Special care / Black bin). Never flush or mix with kitchen waste.",
        True,
    ),
    (
        "q-tea",
        "Used wet tea leaves & coffee grounds",
        "इस्तेमाल की हुई चाय पत्ती",
        "Strained morning chai patti without plastic tea bags.",
        "BC-W053",
        "Wet",
        "Loose used tea leaves and coffee grounds are biodegradable Wet waste for the Green bin.",
        False,
    ),
    (
        "q-cfl",
        "Spent spiral CFL bulb",
        "खराब सीएफएल बल्ब",
        "Burnt-out compact fluorescent lamp kept intact.",
        "BC-W138",
        "Special care",
        "CFL bulbs contain trace mercury and belong in Special care (Black bin), handled carefully without breaking.",
        True,
    ),
    (
        "q-diaper",
        "Used baby diaper",
        "इस्तेमाल किया डायपर",
        "Soiled disposable diaper folded and wrapped tightly.",
        "BC-W129",
        "Sanitary",
        "Used diapers must be wrapped securely and kept in the Red Sanitary bin.",
        False,
    ),
    (
        "q-pet-bottle",
        "Clean, empty plastic water bottle",
        "खाली पानी की बोतल",
        "Rinsed and drained PET drinking bottle.",
        "BC-W080",
        "Dry",
        "Empty, dry plastic bottles go into the Blue Dry bin for recycling.",
        False,
    ),
    (
        "q-thermometer",
        "Broken mercury glass thermometer",
        "टूटा पारा थर्मामीटर",
        "Cracked household mercury thermometer sealed carefully.",
        "BC-W153",
        "Special care",
        "Broken mercury thermometers are domestic hazardous waste (Special care / Black bin). Avoid bare-hand contact.",
        True,
    ),
    (
        "q-e-waste-phone",
        "Old broken smartphone charger & power bank",
        "खराब फोन चार्जर और पावर बैंक",
        "Damaged electronic accessory with lithium battery.",
        None,
        "Unknown",
        "Electronic devices and power banks are outside the regular 4-bin household rules. Hand over via an authorised e-waste channel.",
        True,
    ),
)


def build_quiz_bank() -> tuple[QuizQuestion, ...]:
    """Build the verified Ward 48 quiz question bank enriched with rule citations."""
    catalog = catalog_for("48")
    rules_by_id = {rule.id: rule for rule in (catalog.rules if catalog else ())}
    questions = []
    for qid, prompt, hindi, context, rule_id, expected, fallback_note, is_trap in _CURATED_BANK:
        if rule_id and rule_id in rules_by_id:
            rule = rules_by_id[rule_id]
            guidance = guidance_for_rule(rule)
            legal = guidance["legal_basis"]
            explanation = f"{fallback_note} {guidance['do_not']}"
            resolved_expected = rule.category
        else:
            ug = guidance_for_unknown(prompt)
            legal = "Safe-Unknown policy · Never guess unverified or contaminated items"
            explanation = ug["explanation"]
            resolved_expected = expected
        questions.append(
            QuizQuestion(
                qid=qid,
                prompt=prompt,
                hindi_hint=hindi,
                context=context,
                expected=resolved_expected,
                rule_id=rule_id,
                legal_basis=legal,
                explanation=explanation,
                is_safety_trap=is_trap,
            )
        )
    return tuple(questions)


def quiz_round(count: int = 5, *, seed: int | None = None) -> list[dict]:
    """Return a balanced round of `count` questions including at least 1 safety/Unknown check."""
    bank = list(build_quiz_bank())
    if count <= 0:
        return []
    traps = [q for q in bank if q.is_safety_trap]
    regulars = [q for q in bank if not q.is_safety_trap]
    rng = random.Random(seed)
    rng.shuffle(traps)
    rng.shuffle(regulars)

    picked: list[QuizQuestion] = []
    trap_quota = min(2, max(1, count // 2), len(traps))
    picked.extend(traps[:trap_quota])
    needed = max(0, count - len(picked))
    picked.extend(regulars[:needed])
    if len(picked) < count:
        remainder = [q for q in bank if q not in picked]
        picked.extend(remainder[: count - len(picked)])
    rng.shuffle(picked)
    return [asdict(q) for q in picked[:count]]


def score_quiz_answers(answers: dict[str, str]) -> dict:
    """Evaluate a mapping of {qid: chosen_stream} against the verified bank."""
    bank = {q.qid: q for q in build_quiz_bank()}
    evaluated = []
    correct = 0
    safety_total = 0
    safety_correct = 0

    for qid, chosen in answers.items():
        q = bank.get(qid)
        if not q:
            continue
        is_right = chosen == q.expected
        if is_right:
            correct += 1
        if q.is_safety_trap:
            safety_total += 1
            if is_right:
                safety_correct += 1
        evaluated.append(
            {
                "qid": q.qid,
                "prompt": q.prompt,
                "chosen": chosen,
                "expected": q.expected,
                "correct": is_right,
                "rule_id": q.rule_id,
                "legal_basis": q.legal_basis,
                "explanation": q.explanation,
            }
        )

    total = len(evaluated)
    pct = round(100 * correct / total) if total else 0
    if total and pct >= 80 and safety_correct == safety_total:
        tier = "Ward 48 Ready"
    elif total and pct >= 60:
        tier = "Almost There"
    else:
        tier = "Needs Practice"

    return {
        "total": total,
        "correct": correct,
        "accuracy_pct": pct,
        "safety_correct": safety_correct,
        "safety_total": safety_total,
        "tier": tier,
        "items": evaluated,
    }

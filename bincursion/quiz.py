"""Bilingual questions tied to the exact item and sources in the learning catalog."""
from dataclasses import asdict, dataclass, replace
import random

from .catalog import learning_rules
from .guidance import guidance_for_rule
from .sorter import PREP_HI

QUIZ_CHOICES = ("Wet", "Dry", "Sanitary", "Special care", "Unknown")


@dataclass(frozen=True)
class QuizQuestion:
    qid: str
    prompt: str
    hindi_hint: str
    expected: str
    rule_id: str | None
    legal_basis: str
    explanation: str
    is_safety_trap: bool
    art_key: str
    safety_label: str
    prep_tip: str
    clue_hint: str
    wrong_consequence: str
    sources: tuple[str, ...]
    prep_hi: str
    clue_hi: str
    reason_hi: str
    example_of: str | None = None
    paired_item_id: str | None = None


# Each row starts at a catalog ID, including the gaps in the numbered catalog.
_NAMES = {
    1: "केले का छिलका|संतरे का छिलका|मौसंबी का छिलका|आम का छिलका|पपीते का छिलका|तरबूज़ का छिलका|खरबूजे का छिलका|अनानास का छिलका|सेब का बीच का हिस्सा|नाशपाती का बीच का हिस्सा",
    11: "अमरूद के टुकड़े|अनार का छिलका|नींबू का छिलका|खीरे का छिलका|आलू के छिलके|गाजर के छिलके|प्याज़ के छिलके|लहसुन के छिलके|अदरक का छिलका|चुकंदर का छिलका",
    21: "मूली के पत्ते|पत्तागोभी के बाहरी पत्ते|फूलगोभी के डंठल|धनिये के डंठल|पालक के डंठल|भिंडी के सिरे|टमाटर के टुकड़े|बैंगन के डंठल|मटर के छिलके|लौकी का छिलका",
    31: "कद्दू का छिलका|कद्दू के बीज|भुट्टे का छिलका|शिमला मिर्च के बीज और बीच का हिस्सा|मशरूम के डंठल|बिना टी बैग की इस्तेमाल हुई चायपत्ती|फ़िल्टर से निकाली हुई कॉफ़ी|बचे हुए पके चावल|बर्तन से निकाली बची दाल|फ़ॉइल से निकाली बची रोटी",
    41: "बिना पैकेट की बची ब्रेड|बिना पैकेट के बचे नूडल्स|बचा पोहा|बचा उपमा|बची इडली|बची पकी सब्ज़ी|बचे पके चने|बची खिचड़ी|बचा मसला आलू|बिना थैली का खराब केला",
    51: "बिना पैकेट का खराब टमाटर|पैकेट से निकला खराब पनीर|बिना पैकिंग का बचा मांस|बिना पैकिंग के मछली के टुकड़े|तार और रैपर हटाने के बाद मुरझाए फूल|बिना धागे की पूजा के फूलों की पंखुड़ियाँ|साफ़ सूखा अख़बार|पत्रिका के साफ़ सूखे पन्ने|दफ़्तर का सूखा सादा कागज़|कॉपी से निकाले सूखे पन्ने",
    61: "बिना प्लास्टिक का सूखा लिफ़ाफ़ा|कागज़ का सूखा थैला|बिना कोटिंग का सूखा पर्चा|होमवर्क की साफ़ सूखी शीट|बिना कोटिंग का सूखा गिफ़्ट पेपर|कैलेंडर के साफ़ सूखे पन्ने|बिना कोटिंग के सूखे कागज़ी कार्ड|भराव निकालने के बाद सूखा गत्ते का डिब्बा|अंदर की थैली हटाकर साफ़ सूखा अनाज का डिब्बा|अंडे की सूखी साफ़ गत्ते की ट्रे",
    71: "पेपर रोल की सूखी गत्ते की नली|प्लास्टिक हटाकर टिश्यू का साफ़ सूखा डिब्बा|जूते का सूखा गत्ते का डिब्बा|बिना कोटिंग का साफ़ सूखा पिज़्ज़ा बॉक्स जिस पर तेल नहीं लगा|डिब्बे का साफ़ सूखा कागज़ी डिवाइडर|किताब का साफ़ सूखा गत्ते का कवर|सूखा सादा पैकिंग पेपर|पानी की खाली साफ़ प्लास्टिक बोतल|कोल्ड ड्रिंक की खाली साफ़ प्लास्टिक बोतल|बोतल से अलग किया साफ़ प्लास्टिक ढक्कन",
    81: "दूध का खाली साफ़ प्लास्टिक जग|शैम्पू की खाली साफ़ बोतल|बॉडी वॉश की खाली साफ़ बोतल|दही का खाली साफ़ प्लास्टिक डिब्बा|आइसक्रीम का खाली साफ़ प्लास्टिक डिब्बा|खाने के डिब्बे का अलग किया साफ़ प्लास्टिक ढक्कन|खाने की खाली साफ़ प्लास्टिक ट्रे|साबुन की साफ़ खाली प्लास्टिक बोतल|बिना रसायन की साफ़ प्लास्टिक बाल्टी|दरार वाला साफ़ प्लास्टिक बेसिन",
    91: "बिना धातु का साफ़ प्लास्टिक हैंगर|प्लास्टिक का साफ़ ढक्कन|सब्ज़ी की साफ़ सूखी प्लास्टिक थैली|पार्सल की साफ़ सूखी प्लास्टिक फ़िल्म|साफ़ सूखा बबल रैप|ब्रेड की साफ़ सूखी प्लास्टिक थैली|मिट्टी हटाकर साफ़ सूखा प्लास्टिक गमला|खाली साफ़ एल्युमिनियम कैन|खाने का खाली साफ़ स्टील डिब्बा|टिन से अलग किया साफ़ स्टील ढक्कन",
    101: "बिना खाना लगी साफ़ सूखी फ़ॉइल|खाने की साफ़ सूखी एल्युमिनियम ट्रे|बिना प्लास्टिक का साफ़ धातु हैंगर|बोतल का साफ़ धातु ढक्कन|साफ़ स्टील चम्मच|साफ़ स्टील थाली|बिना बिजली के पुर्ज़ों का साफ़ एल्युमिनियम बर्तन|जार की साफ़ धातु रिंग|जैम का खाली साफ़ साबुत काँच का जार|पेय की खाली साफ़ साबुत काँच की बोतल",
    111: "मसाले का साफ़ खाली साबुत काँच का जार|अचार का साफ़ खाली साबुत काँच का जार|साफ़ साबुत काँच का गिलास|सॉस की साफ़ खाली साबुत काँच की बोतल|क्रीम का खाली साफ़ साबुत काँच का जार|साफ़ सूखा रबर बैंड|बच्चे का इस्तेमाल हुआ डायपर|बच्चे का इस्तेमाल हुआ पैंट डायपर|बड़े का इस्तेमाल हुआ रात का डायपर|बड़े का इस्तेमाल हुआ मूत्र सोखने वाला पैड",
    121: "इस्तेमाल हुई मूत्र सोखने वाली चादर|इस्तेमाल हुआ मासिक धर्म पैड|इस्तेमाल हुआ रात का सैनिटरी पैड|रैपर से अलग इस्तेमाल हुआ सैनिटरी पैड",
    126: "एप्लीकेटर से अलग इस्तेमाल हुआ टैम्पॉन|बिना एप्लीकेटर का इस्तेमाल हुआ टैम्पॉन|इस्तेमाल हुआ कंडोम|इस्तेमाल हुआ आंतरिक कंडोम|बड़े का इस्तेमाल हुआ पैंट डायपर|इस्तेमाल हुआ सैनिटरी नैपकिन",
    134: "पेंट लगा पुराना छोटा डिब्बा",
    141: "खराब सीधी ट्यूबलाइट",
    160: "ख़त्म हुई एए बैटरी|ख़त्म हुई एएए बैटरी",
    166: "पुरानी रिचार्जेबल एए बैटरी",
    133: "सूखा पेंट लगा पुराना ड्रम",
    135: "कीटनाशक का पुराना धातु डिब्बा|कीटनाशक की पुरानी प्लास्टिक बोतल|लेबल लगा कीटनाशक का पुराना डिब्बा|खराब घुमावदार सीएफ़एल|खराब पिन वाला सीएफ़एल|टूटा सीएफ़एल",
    142: "खराब गोल ट्यूबलाइट|समय सीमा पार कर चुकी पैरासिटामोल|समय सीमा पार कर चुकी आइबुप्रोफ़ेन|समय सीमा पार कर चुके एंटीबायोटिक कैप्सूल|मूल बोतल में एक्सपायर खाँसी की दवा|मूल बोतल में एक्सपायर आँख की दवा|एक्सपायर एंटीसेप्टिक क्रीम|बिना सुई की एक्सपायर इंसुलिन शीशी|एक्सपायर ओआरएस पैकेट",
    153: "बुखार नापने का टूटा पारा थर्मामीटर|कमरे का टूटा पारा थर्मामीटर|इस्तेमाल हुई इंजेक्शन की सुई|सुई लगी इस्तेमाल हुई इंसुलिन सिरिंज|बिना सुई की इस्तेमाल हुई सिरिंज|सुरक्षित डिब्बे में रखी इस्तेमाल हुई सुई|घाव की ड्रेसिंग में इस्तेमाल हुई गॉज़",
    162: "ख़त्म हो चुका ज़िंक कार्बन डी सेल|ख़त्म हो चुकी नौ वोल्ट बैटरी|ख़त्म हो चुका लिथियम बटन सेल|कान की मशीन की पुरानी बैटरी",
    167: "उपकरण से निकली पुरानी निकेल कैडमियम बैटरी|कैमरे की पुरानी लिथियम बैटरी|फ़ोन से निकाली पुरानी लिथियम बैटरी|औज़ार से निकला पुराना बैटरी पैक|यूपीएस की पुरानी लेड एसिड बैटरी|इन्वर्टर की पुरानी लेड एसिड बैटरी",
    174: "खिलौने से निकाली पुरानी बंद रिचार्जेबल बैटरी",
}
_HINDI = {f"BC-W{n:03}": name for start, row in _NAMES.items() for n, name in enumerate(row.split("|"), start)}

_HINTS = {
    "Wet": ("Could this break down into compost?", "क्या इससे खाद बन सकती है?", "यह जैविक कचरा है जिससे खाद बन सकती है।"),
    "Dry": ("Look at the material and whether it is clean.", "सामग्री और सफ़ाई पर ध्यान दें।", "साफ़ और सूखी सामग्री को अलग रखकर उसकी छँटाई की जा सकती है।"),
    "Sanitary": ("Think about hygiene and wrapping.", "साफ़-सफ़ाई और लपेटने की ज़रूरत पर सोचें।", "इसे लपेटकर अलग देने से सफ़ाईकर्मी सुरक्षित रहते हैं।"),
    "Special care": ("Does it need a separate collection route?", "क्या इसे अलग से सौंपना ज़रूरी है?", "इसे रोज़ के कचरे से अलग रखकर अधिकृत संग्रहकर्ता को दें।"),
}
_SWM = "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2219676&lang=1&reg=6"
_WET_RULE = "https://swm.cpcb.gov.in/images/solid-waste-management-rules-2026.pdf#page=83"
_EPR = "https://www.eprewaste.cpcb.gov.in/"
_REFERRALS = (
    ("pizza", "Oil-soaked pizza box", "तेल से सना पिज़्ज़ा बॉक्स"),
    ("pizza", "Food-stained paper takeaway bag", "खाना लगा कागज़ का थैला"),
    ("pizza", "Greasy cardboard food tray", "तेल लगी गत्ते की ट्रे"),
    ("charger", "Broken phone charger", "खराब फ़ोन चार्जर"),
    ("charger", "Old smartphone with its battery inside", "बैटरी लगा पुराना स्मार्टफ़ोन"),
    ("charger", "Broken computer keyboard", "खराब कंप्यूटर कीबोर्ड"),
    ("charger", "Discarded laptop", "पुराना लैपटॉप"),
    ("charger", "Broken computer mouse", "खराब कंप्यूटर माउस"),
    ("charger", "Discarded desktop monitor", "पुराना कंप्यूटर मॉनिटर"),
    ("charger", "Broken tablet computer", "खराब टैबलेट"),
    ("charger", "Old Wi-Fi router", "पुराना वाई-फ़ाई राउटर"),
    ("charger", "Broken desktop printer", "खराब प्रिंटर"),
    ("charger", "Discarded digital camera", "पुराना डिजिटल कैमरा"),
    ("pizza", "Oil-stained samosa wrapper made of paper", "तेल लगा समोसे का कागज़"),
    ("pizza", "Cardboard cake base stained with cream", "क्रीम लगा केक का गत्ता"),
)

# Additional material examples use the source and handling guidance of a matching
# catalog entry. They are practice scenarios, never new municipal rule IDs.
_EXAMPLES = (
    ("BC-W001", "Which part came from a plant?", "यह पौधे के किस हिस्से से आया है?", """
Lychee skins|लीची के छिलके
Kiwi peel|कीवी का छिलका
Dragon fruit peel|ड्रैगन फ्रूट का छिलका
Raw jackfruit trimmings|कच्चे कटहल की कतरन
Peeled grape skins|अंगूर के छिलके
Chikoo peel|चीकू का छिलका
Avocado skin|एवोकाडो का छिलका
Strawberry tops|स्ट्रॉबेरी के पत्तेदार सिरे
Plum skins|आलूबुखारे के छिलके
Peach peel|आड़ू का छिलका
French bean ends|फ्रेंच बीन्स के सिरे
Broccoli stalks|ब्रोकली के डंठल
Mint stems|पुदीने की डंडियाँ
Fenugreek stalks|मेथी के डंठल
Spring onion roots|हरे प्याज़ की जड़ें
Bitter gourd peel|करेले का छिलका
Ridge gourd peel|तोरई का छिलका
Raw turmeric peel|कच्ची हल्दी का छिलका
Sweet potato skins|शकरकंद के छिलके
Green chilli stems|हरी मिर्च की डंडियाँ
Radish peel|मूली का छिलका
Drumstick pod trimmings|सहजन की फली के सिरे
Turnip peel|शलजम का छिलका
Lettuce trimmings|सलाद पत्ते की कतरन
"""),
    ("BC-W038", "Imagine the food without its container.", "बर्तन हटाकर सिर्फ़ खाने के बारे में सोचें।", """
Leftover dosa|बचा हुआ डोसा
Leftover cooked rajma|बचा हुआ पका राजमा
Leftover vegetable pulao|बचा हुआ सब्ज़ी पुलाव
Leftover paratha|बचा हुआ पराठा
Stale pav without its bag|थैली से निकला बासी पाव
Leftover dhokla|बचा हुआ ढोकला
Leftover uttapam|बचा हुआ उत्तपम
Leftover cooked oats|बचा हुआ पका ओट्स
Stale puri|बासी पूरी
Leftover cooked pasta|बचा हुआ पका पास्ता
Leftover pakoras|बचे हुए पकौड़े
Stale besan laddoo|बासी बेसन का लड्डू
Leftover steamed momos|बचे हुए स्टीम मोमोज़
Stale naan|बासी नान
Leftover cooked millet|बचा हुआ पका बाजरा
Leftover halwa|बचा हुआ हलवा
"""),
    ("BC-W057", "Check for grease, lamination or food residue.", "देखें कि तेल, प्लास्टिक की परत या खाना तो नहीं लगा है।", """
Dry uncoated paper bookmark|सूखा बिना परत का कागज़ी बुकमार्क
Clean dry paper shopping list|सूखी साफ़ कागज़ की खरीदारी सूची
Dry plain paper map|सूखा सादा कागज़ का नक्शा
Clean uncoated paper ticket|बिना परत का साफ़ कागज़ी टिकट
Dry plain paper party hat without elastic|बिना रबर की सूखी सादी कागज़ की टोपी
Clean dry cardboard puzzle box|पहेली का साफ़ सूखा गत्ते का डिब्बा
Dry plain cardboard pencil box|सूखे सादे गत्ते का पेंसिल बॉक्स
Dry cardboard toothpaste carton|टूथपेस्ट का सूखा गत्ते का डिब्बा
Clean dry cardboard tea carton|चाय का साफ़ सूखा गत्ते का डिब्बा
Dry uncoated paper menu|बिना परत का सूखा कागज़ी मेन्यू
Clean dry paper instruction sheet|निर्देशों वाला साफ़ सूखा कागज़
Dry plain paper sewing pattern|सिलाई के पैटर्न का सूखा सादा कागज़
Clean plain paper invitation|सादा साफ़ कागज़ी निमंत्रण
Clean dry cardboard toy box|खिलौने का साफ़ सूखा गत्ते का डिब्बा
Dry cardboard film roll core|फिल्म रोल के अंदर की सूखी गत्ते की नली
Dry plain paper book cover|सूखा सादा कागज़ी बुक कवर
"""),
    ("BC-W110", "Is the glass empty and unbroken?", "क्या काँच खाली और साबुत है?", """
Empty clean intact glass honey jar|शहद का खाली साफ़ साबुत काँच का जार
Empty clean intact glass coffee jar|कॉफ़ी का खाली साफ़ साबुत काँच का जार
Empty clean intact glass milk bottle|दूध की खाली साफ़ साबुत काँच की बोतल
Empty clean intact glass vinegar bottle|सिरके की खाली साफ़ साबुत काँच की बोतल
Empty clean intact glass olive jar|जैतून का खाली साफ़ साबुत काँच का जार
Empty clean intact glass juice bottle|जूस की खाली साफ़ साबुत काँच की बोतल
Empty clean intact glass chocolate spread jar|चॉकलेट स्प्रेड का खाली साफ़ साबुत काँच का जार
Empty clean intact glass syrup bottle|शरबत की खाली साफ़ साबुत काँच की बोतल
"""),
)


def build_quiz_bank() -> tuple[QuizQuestion, ...]:
    """Catalog entries, material examples and cases requiring local verification."""
    questions = []
    for rule in learning_rules():
        info = guidance_for_rule(rule)
        clue, clue_hi, reason_hi = _HINTS[rule.category]
        prep = info["prep_steps"][0]
        hi = PREP_HI[prep]
        if rule.id == "BC-W159":
            prep, hi = info["prep_steps"][1], "घाव की पट्टी लपेटकर विशेष देखभाल वाले कचरे में अलग रखें।"
        sources = tuple(rule.sources)
        if rule.category == "Wet":
            sources = (_WET_RULE, *sources)
        questions.append(QuizQuestion(
            rule.id, rule.item, _HINDI[rule.id], rule.category, rule.id, info["legal_basis"],
            info["summary"], rule.category in ("Sanitary", "Special care"), "generic",
            rule.category, prep, clue, info["do_not"], sources, hi, clue_hi, reason_hi,
        ))
    by_id = {q.qid: q for q in questions}
    for base_id, hint, hint_hi, rows in _EXAMPLES:
        for row in rows.strip().splitlines():
            name, hindi = row.split("|")
            questions.append(replace(
                by_id[base_id], qid="practice-" + name.lower().replace(" ", "-"),
                prompt=name, hindi_hint=hindi, rule_id=None, example_of=base_id,
                clue_hint=hint, clue_hi=hint_hi,
            ))
    for key, name, hindi in _REFERRALS:
        electronic = key == "charger"
        reason = ("E-waste needs a separate collection route." if electronic else
                  "Food residue can spoil clean paper recycling.")
        step = ("Keep the device separate. Ask the manufacturer about take-back. Hand it to a take-back centre or a registered e-waste recycler." if electronic else
                "Remove loose food into the wet bin. Keep stained packaging apart from clean paper. Ask your municipal collector which stream accepts the stained part.")
        questions.append(QuizQuestion(
            "refer-" + name.lower().replace(" ", "-"), name, hindi, "Unknown", None,
            "CPCB · E-waste" if electronic else "SWM Rules 2026 · Scope of segregation",
            reason, True, key, "Verify first", step,
            "Does it contain electronics?" if electronic else "Is the paper free of food stains?",
            reason, (_EPR, _SWM) if electronic else (_SWM,),
            "उपकरण अलग रखें। निर्माता से वापसी केंद्र का पता पूछें। इसे वहाँ या पंजीकृत ई-कचरा रीसायक्लर को सौंपें।" if electronic else
            "बचा खाना निकालकर गीले कचरे में डालें। दाग लगे हिस्से साफ़ कागज़ से अलग रखें। नगर निगम से पूछें कि दाग वाला हिस्सा कहाँ दें।",
            "क्या इसमें इलेक्ट्रॉनिक पुर्ज़े हैं?" if electronic else "क्या इस कागज़ पर खाना या तेल लगा है?",
            "ई-कचरे के लिए अलग संग्रह व्यवस्था है।" if electronic else
            "खाना लगा कागज़ साफ़ कागज़ की रीसाइक्लिंग में बाधा बन सकता है।",
            # Classify a separable material, never the device or soiled wrapper itself.
            paired_item_id="BC-W068" if electronic else "BC-W038",
        ))
    return tuple(questions)


def quiz_round(count: int = 5, *, seed: int | None = None) -> list[dict]:
    rng = random.Random(seed)
    bank = list(build_quiz_bank())
    if count <= 0:
        return []
    picked = [rng.choice([q for q in bank if q.expected == stream]) for stream in QUIZ_CHOICES]
    rng.shuffle(picked)
    if count < 5:
        picked = sorted(picked, key=lambda q: not q.is_safety_trap)[:count]
    else:
        rest = [q for q in bank if q not in picked]
        picked.extend(rng.sample(rest, min(count - 5, len(rest))))
    rng.shuffle(picked)
    return [asdict(q) for q in picked]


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
        tier = "Sorting Pro"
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

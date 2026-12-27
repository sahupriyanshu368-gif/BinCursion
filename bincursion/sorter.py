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
        "title": "Morning chai",
        "title_hi": "सुबह की चाय",
        "subtitle": "Breakfast and fruit prep",
        "items": "Banana peel, Tea leaves, Onion peel, Delivery box, Newspaper, खिचड़ी",
    },
    {
        "id": "delivery-night",
        "title": "Food delivery",
        "title_hi": "खाने की डिलीवरी",
        "subtitle": "Mix of clean dry boxes & oil-stained traps",
        "items": "Pizza box, Grease soaked pizza box, Newspaper, Plastic bottle, Cardboard, Used tissue",
    },
    {
        "id": "home-hazards",
        "title": "Cabinet cleanout",
        "title_hi": "अलमारी की सफ़ाई",
        "subtitle": "Batteries, bulbs, medicines & hygiene items",
        "items": "AA battery, Expired medicine, Spiral CFL bulb, Thermometer, Sanitary pad, Old phone charger",
    },
    {
        "id": "hindi-daily",
        "title": "Around the house",
        "title_hi": "घर की सफ़ाई",
        "subtitle": "Test full Devanagari & Hinglish basket sorting",
        "items": "केले का छिलका, चाय पत्ती, अखबार, गत्ते का डिब्बा, बैटरी, सैनिटरी पैड, कांच की बोतल",
    },
)

KITCHEN_CHECKLIST_BULLETS: tuple[dict[str, str], ...] = (
    {
        "id": "chk-wet-drain",
        "stream": "wet",
        "en": "Drain tea leaves and food scraps before putting them in the green bin.",
        "hi": "चाय की पत्ती और गीले खाने का पानी छन्नी में निथारकर ही फलों के छिलके व बचा खाना हरे डिब्बे में डालें।",
        "fix_what_en": "Separate liquid before binning wet waste.",
        "fix_how_en": "Keep a small sink strainer beside your cutting board. Shake off water and peel off any plastic sticker or rubber band.",
        "fix_bin_en": "Drop directly into the Green Wet Bin (compostable stream).",
        "fix_what_hi": "गीले कचरे से पानी पहले अलग करें।",
        "fix_how_hi": "सब्ज़ी काटने की जगह के पास छोटी छन्नी रखें। अतिरिक्त पानी निथारें और प्लास्टिक रैपर या रबर बैंड हटा दें।",
        "fix_bin_hi": "सीधे हरे गीले डिब्बे में डालें (खाद बनने योग्य)।",
    },
    {
        "id": "chk-dry-prep",
        "stream": "dry",
        "en": "Empty and dry bottles and jars. Flatten clean cardboard for the blue bin.",
        "hi": "बोतलें, डिब्बे और जार खाली करके धोकर सुखाएँ तथा साफ़ गत्ते को चपटा करके नीले डिब्बे में रखें।",
        "fix_what_en": "Keep all recyclables clean, dry and flat.",
        "fix_how_en": "Swish empty milk pouches or juice bottles with a little water, turn upside down to dry, and fold delivery cartons flat.",
        "fix_bin_en": "Place inside the Blue Dry Bin (recyclable stream).",
        "fix_what_hi": "सभी सूखे कचरे को साफ़, सूखा और चपटा रखें।",
        "fix_how_hi": "खाली बोतल या पैकेट को हल्के पानी से धोकर उल्टा सुखा लें और डिलीवरी गत्ते को मोड़कर चपटा कर दें।",
        "fix_bin_hi": "नीले सूखे डिब्बे में रखें (पुनर्चक्रण योग्य)।",
    },
    {
        "id": "chk-packaging-check",
        "stream": "unknown",
        "en": "Keep greasy packaging apart from clean paper until you verify where it goes.",
        "hi": "तेल लगे डिब्बे और रैपर साफ़ कागज़ से दूर रखें। पहले जाँचें कि इन्हें कहाँ देना है।",
        "fix_what_en": "Stop grease from ruining an entire dry recycling batch.",
        "fix_how_en": "Tear off the clean top lid of a pizza box for the Blue bin. Keep the oily, cheese-stained bottom piece separate and check local guidance.",
        "fix_bin_en": "Keep stained packaging separate and check local guidance.",
        "fix_what_hi": "तेल और चिकनाई को साफ़ सूखे कागज़ में मिलने से रोकें।",
        "fix_how_hi": "पिज़्ज़ा बॉक्स का साफ़ ऊपरी हिस्सा फाड़कर नीले डिब्बे में डालें और तेल लगा निचला हिस्सा अलग रखें।",
        "fix_bin_hi": "तेल सने डिब्बे को 'सत्यापित करें' में अलग रखें। साफ़ सूखे डिब्बे में न डालें।",
    },
    {
        "id": "chk-sanitary-wrap",
        "stream": "sanitary",
        "en": "Wrap used pads and diapers securely before putting them in the red bin.",
        "hi": "ढक्कन वाले लाल डिब्बे के पास पुराना अखबार रखें और हर इस्तेमाल किए पैड या डायपर को अच्छी तरह लपेटकर डालें।",
        "fix_what_en": "Protect sanitation workers with secure paper wrapping.",
        "fix_how_en": "Fold used pads or diapers tight, wrap completely in spare newspaper or its disposal pouch, and mark if needed before closing the lid.",
        "fix_bin_en": "Place strictly inside the covered Red Sanitary Bin.",
        "fix_what_hi": "सफ़ाईकर्मियों की सुरक्षा के लिए हमेशा कागज़ में लपेटें।",
        "fix_how_hi": "इस्तेमाल किए पैड या डायपर को पुराने अखबार या पाउच में अच्छी तरह लपेटकर ढक्कन बंद करें।",
        "fix_bin_hi": "हमेशा अलग ढक्कन वाले लाल सैनिटरी डिब्बे में डालें।",
    },
    {
        "id": "chk-special-isolate",
        "stream": "special-care",
        "en": "Keep spent batteries, old bulbs and expired medicines separate and out of reach of children.",
        "hi": "पुरानी बैटरी, खराब सीएफ़एल (CFL) बल्ब और एक्सपायर्ड दवाइयाँ बच्चों से दूर अलग सूखे काले डिब्बे में रखें।",
        "fix_what_en": "Isolate domestic toxic items from kitchen bins.",
        "fix_how_en": "Keep spent cells in a dry lidded box on a high shelf so terminals do not touch. Keep bulbs padded so glass never shatters.",
        "fix_bin_en": "Store in the Black Special Care box and verify an authorised drop-off point before handover.",
        "fix_what_hi": "घरेलू खतरनाक कचरे को रसोई के डिब्बों से बिल्कुल अलग रखें।",
        "fix_how_hi": "पुरानी बैटरी को सूखे बंद डिब्बे में ऊँचे शेल्फ़ पर रखें और बल्ब को टूटने से बचाएँ।",
        "fix_bin_hi": "काले विशेष देखभाल डिब्बे में रखें और अधिकृत संग्रह केंद्र पक्का करके ही सौंपें।",
    },
    {
        "id": "chk-handover-confirm",
        "stream": "all",
        "en": "Hand over wet, dry and wrapped sanitary waste separately. Check local collection times.",
        "hi": "गाड़ी आने पर गीला और सूखा कचरा अलग-अलग दें, लपेटे गए सैनिटरी पैकेट की जानकारी दें और अपने इलाके का समय पक्का करें।",
        "fix_what_en": "Keep your home segregation intact at doorstep handover.",
        "fix_how_en": "Empty Green into the wet hopper and Blue into the dry hopper separately. Hand wrapped sanitary packets separately and hold batteries back for authorised pickup.",
        "fix_bin_en": "Confirm your locality's pickup timing with your municipal corporation before handover.",
        "fix_what_hi": "घर की छँटाई को गाड़ी में देते समय भी अलग बनाए रखें।",
        "fix_how_hi": "हरा कचरा गीले खाने में और नीला सूखे खाने में अलग डालें। सैनिटरी पैकेट बताकर अलग दें और बैटरी अधिकृत संग्रह के लिए रोकें।",
        "fix_bin_hi": "सुपुर्दगी से पहले अपने नगर निगम से इलाके का सटीक समय पक्का करें।",
    },
    {
        "id": "chk-wet-peel",
        "stream": "wet",
        "en": "Remove plastic stickers from fruit peels.",
        "hi": "फलों के छिलकों से प्लास्टिक के स्टिकर निकालें।",
        "fix_what_en": "Remove plastic stickers from fruit peels.",
        "fix_how_en": "Check the peel for stickers and rubber bands.",
        "fix_bin_en": "Put the peel in Wet.",
        "fix_what_hi": "फलों के छिलकों से प्लास्टिक के स्टिकर निकालें।",
        "fix_how_hi": "छिलके पर लगे स्टिकर और रबर बैंड हटा दें।",
        "fix_bin_hi": "छिलका गीले कचरे में डालें।"
    },
    {
        "id": "chk-sanitary-cover",
        "stream": "sanitary",
        "en": "Keep the sanitary bin covered.",
        "hi": "सैनिटरी डिब्बे का ढक्कन बंद रखें।",
        "fix_what_en": "Keep the sanitary bin covered.",
        "fix_how_en": "Close the lid after adding each wrapped packet.",
        "fix_bin_en": "Keep these packets in Sanitary.",
        "fix_what_hi": "सैनिटरी डिब्बे का ढक्कन बंद रखें।",
        "fix_how_hi": "हर लपेटा हुआ पैकेट डालने के बाद ढक्कन बंद करें।",
        "fix_bin_hi": "पैकेट सैनिटरी डिब्बे में रखें।"
    },
    {
        "id": "chk-special-verify",
        "stream": "special-care",
        "en": "Check where to hand over spent batteries.",
        "hi": "पुरानी बैटरियाँ कहाँ देनी हैं, यह पता करें।",
        "fix_what_en": "Check where to hand over spent batteries.",
        "fix_how_en": "Ask the municipality for an authorised battery collector.",
        "fix_bin_en": "Keep cells separate until handover.",
        "fix_what_hi": "पुरानी बैटरियाँ कहाँ देनी हैं, यह पता करें।",
        "fix_how_hi": "नगर निगम से अधिकृत बैटरी संग्रह केंद्र का पता पूछें।",
        "fix_bin_hi": "सौंपने तक बैटरियाँ अलग रखें।"
    },
)

BUCKET_META: tuple[tuple[str, str, str, str], ...] = (
    ("Wet", "wet", "Green bin", "Compostable kitchen & organic waste"),
    ("Dry", "dry", "Blue bin", "Clean, dry paper, plastic, glass & metal"),
    ("Sanitary", "sanitary", "Red bin", "Wrapped pads, diapers & hygiene waste"),
    ("Special care", "special-care", "Black bin", "Batteries, bulbs, medicines & hazards"),
    ("Needs check", "unknown", "Verify first", "Condition-dependent or unverified items"),
)


# Translate the actual preparation step selected by the rules engine.
PREP_HI = {
    "Drain excess liquid so the wet bin stays odour-free.": "बदबू से बचने के लिए अतिरिक्त पानी निथार दें।",
    "Drain heavy gravy or excess water before placing in the green bin.": "हरे डिब्बे में डालने से पहले ज़्यादा तरी या पानी निथार दें।",
    "Flatten cartons and remove plastic inserts, tape fillers or inner liners.": "गत्ता समतल करें और अंदर की प्लास्टिक, टेप और परतें निकाल दें।",
    "Keep broken mercury thermometer pieces sealed separately for hazardous handover.": "पारे वाले टूटे थर्मामीटर के टुकड़े अलग बंद रखें और अधिकृत संग्रहकर्ता को दें।",
    "Keep clean dry plastics separate from food waste and liquids.": "साफ़ सूखा प्लास्टिक खाने और तरल पदार्थों से दूर रखें।",
    "Keep contaminated wound gauze wrapped and isolated in special care waste.": "घाव की पट्टी लपेटकर विशेष देखभाल वाले कचरे में अलग रखें।",
    "Keep covered inside the wet bin until daily collection.": "संग्रह होने तक गीले कचरे का ढक्कन बंद रखें।",
    "Keep dry and place carefully in the blue dry bin.": "सूखा रखें और नीले डिब्बे में सावधानी से डालें।",
    "Keep dry and separate from wet kitchen waste.": "सूखा रखें और गीले कचरे से दूर रखें।",
    "Keep separate so sanitation workers are protected during collection.": "सफ़ाईकर्मियों की सुरक्षा के लिए अलग रखें।",
    "Keep strictly in the red sanitary stream away from wet and dry bins.": "लाल डिब्बे में रखें। गीले या सूखे कचरे से न मिलाएँ।",
    "Place only loose petals and stems in the green wet bin.": "हरे डिब्बे में सिर्फ़ खुली पंखुड़ियाँ और डंठल डालें।",
    "Remove stickers, rubber bands or produce bags before discarding.": "स्टिकर, रबर बैंड और थैलियाँ हटा दें।",
    "Store dry in a non-metal container until handing over to an authorised collector or take-back point.": "अधिकृत संग्रहकर्ता को देने तक सूखे, अधातु के डिब्बे में रखें।",
    "Store separate from regular waste for authorised special-care collection.": "अधिकृत संग्रह के लिए सामान्य कचरे से अलग रखें।",
    "Store separately out of reach of children for special-care disposal.": "अलग रखें और बच्चों की पहुँच से दूर रखें।",
    "Store upright and separate from regular municipal bins until authorised handover.": "अधिकृत संग्रहकर्ता को देने तक सीधा और सामान्य कचरे से अलग रखें।",
    "Do not include containers that still hold yogurt, liquids or chemical residue.": "दही, तरल पदार्थ या रसायन बचे हों तो डिब्बे इसमें न डालें।",
    "Do not leave food packaging or absorbent pads attached to meat or fish scraps.": "मांस और मछली से पैकेट और सोखने वाली परत हटा दें।",
    "Do not mix plastic vegetable bags or tie-wraps with kitchen peels.": "छिलकों में थैली या प्लास्टिक की पट्टी न मिलाएँ।",
    "Do not mix polythene carry bags or floral foam with loose flowers.": "फूलों में प्लास्टिक की थैली या फोम न मिलाएँ।",
    "Do not place shattered or broken glass loose in the regular dry bag.": "टूटा काँच खुले रूप में सूखे कचरे में न डालें।",
    "Do not put foil or metal trays coated with heavy sauce or food into dry waste.": "खाना या तरी लगी पन्नी और धातु की ट्रे सूखे कचरे में न डालें।",
    "Do not put grease-soaked cardboard or wet paper into dry waste.": "तेल लगा गत्ता या गीला कागज़ सूखे कचरे में न डालें।",
    "Do not throw aluminium foil, plastic pouches or takeaway lids into wet waste.": "गीले कचरे में धातु की पन्नी, प्लास्टिक या ढक्कन न डालें।",
    "Do not toss staple pins, nylon tea bags or paper filters into wet waste.": "चायपत्ती से पिन, नायलॉन की थैली और कागज़ का फ़िल्टर हटा दें।",
    "Never crush CFLs or tube lights or mix them with dry glass.": "बल्ब या ट्यूबलाइट न तोड़ें और काँच के साथ न मिलाएँ।",
    "Never dispose of spent batteries in regular household trash or burn them.": "बैटरियाँ कभी न जलाएँ और न घरेलू कचरे में डालें।",
    "Never flush expired medicines down toilets or mix them into kitchen waste.": "पुरानी दवाएँ शौचालय या रसोई के कचरे में न डालें।",
    "Never flush sanitary pads, tampons or condoms down household drains.": "पैड, टैम्पॉन या कंडोम नाली में न बहाएँ।",
    "Never leave used diapers unwrapped or mix them into dry recyclables.": "डायपर खुला न छोड़ें और सूखे कचरे में न मिलाएँ।",
    "Never place loose needles, syringes or blood-soiled gauze in regular bins.": "सुई, सिरिंज या खून लगी पट्टी सामान्य कचरे में न डालें।",
    "Never pour leftover paint or garden pesticides into drains or soil.": "पेंट या कीटनाशक मिट्टी या नाली में न डालें।",
    "Never sweep mercury into wet or dry bins or wash it down a sink.": "पारा झाड़ू से न समेटें। इसे डिब्बे या नाली में न डालें।",
    "Avoid touching spilled mercury directly and ventilate the room.": "बिखरे पारे को हाथ न लगाएँ। कमरे में हवा आने दें।",
    "Confirm the glass is intact, completely empty and rinsed clean.": "जाँचें कि काँच टूटा नहीं है। उसे खाली करके धो लें।",
    "Confirm the paper or cardboard is dry, clean and free of oil or food stains.": "कागज़ या गत्ता साफ़ और सूखा हो। उस पर खाना या तेल न लगा हो।",
    "Discard loose tea leaves or coffee grounds without any plastic bag or filter.": "चाय की पत्ती या कॉफ़ी से प्लास्टिक की थैली और फ़िल्टर अलग कर लें।",
    "Empty and dry the plastic container, cap or wrap before discarding.": "प्लास्टिक का डिब्बा, ढक्कन या रैपर खाली करके सुखा लें।",
    "Empty and wipe clean so no food or liquid residue remains.": "खाली करके पोंछ लें ताकि खाना या पानी न बचा रहे।",
    "Empty food out of any foil, container, pouch or rubber band first.": "खाने से फ़ॉइल, डिब्बा, थैली और रबर बैंड अलग कर लें।",
    "Fold tightly and wrap securely in newspaper or a marked disposal pouch.": "मोड़कर अख़बार या चिह्नित थैली में अच्छी तरह लपेटें।",
    "Keep expired tablets, syrups or vials in their original labelled pack.": "पुरानी दवाइयाँ लेबल वाली मूल पैकिंग में रखें।",
    "Keep intact or carefully sealed in a rigid box so mercury vapour and glass stay contained.": "बल्ब को टूटने से बचाएँ। काँच और पारा फैलने से रोकने के लिए मज़बूत डिब्बे में बंद रखें।",
    "Keep spent batteries separate from wet, dry and sanitary bins.": "पुरानी बैटरियाँ गीले, सूखे और सैनिटरी कचरे से अलग रखें।",
    "Keep the lid tightly sealed with the original label intact if possible.": "ढक्कन कसकर बंद करें और मूल लेबल लगा रहने दें।",
    "Place raw fruit and vegetable peels or trimmings directly in the green wet bin.": "फल और सब्ज़ियों के छिलके हरे डिब्बे में डालें।",
    "Place used needles or syringes in a puncture-resistant closed container.": "इस्तेमाल हुई सुई या सिरिंज ऐसे बंद डिब्बे में रखें जिसे सुई भेद न सके।",
    "Remove all butcher paper, plastic trays and cling wrap first.": "पहले कागज़, प्लास्टिक की ट्रे और रैपर अलग करें।",
    "Remove plastic wrapping, wire, thread or synthetic ribbon before discarding.": "प्लास्टिक, तार, धागा और रिबन पहले हटा दें।",
    "Wrap securely in newspaper or a disposal wrapper before placing in the red bin.": "लाल डिब्बे में डालने से पहले अख़बार या रैपर में अच्छी तरह लपेटें।",
}

QUESTION_HI = {
    "BC-W074": "क्या डिब्बा साफ़, सूखा और बिना कोटिंग का है?",
    "BC-W138": "क्या यह खराब हो चुका घुमावदार सीएफ़एल बल्ब है?",
    "BC-W110": "क्या काँच की बोतल साफ़, खाली और साबुत है?",
    "BC-W153": "क्या यह घर का टूटा हुआ पारे वाला थर्मामीटर है?",
    "BC-W157": "क्या यह घर में इस्तेमाल हुई सिरिंज है जिसमें सुई नहीं लगी है?",
    "BC-W156": "क्या यह घर में इस्तेमाल हुई इंसुलिन सिरिंज है जिसमें सुई लगी है?",
}

UNKNOWN_HI = {
    "ewaste": "इलेक्ट्रॉनिक सामान अलग रखें और अधिकृत ई-कचरा केंद्र से पूछें।",
    "automotive": "वाहन की बैटरी के लिए विक्रेता या निर्माता से संपर्क करें।",
    "hazard": "इसे अलग रखें और सुरक्षित निपटान के लिए अधिकृत केंद्र से पूछें।",
    "construction": "निर्माण का मलबा अलग रखें और नगर निगम से पूछें।",
    "condition": "खाने या तेल से सनी चीज़ें साफ़ सूखे कचरे से अलग रखें।",
    "general": "इस वस्तु का नियम नहीं मिला। इसे अलग रखें और स्थानीय सफ़ाईकर्मी से पूछें।",
}


@dataclass(frozen=True)
class SortedItem:
    raw: str
    status: str  # "verified" | "condition" | "unknown"
    bucket: str  # "Wet" | "Dry" | "Sanitary" | "Special care" | "Needs check"
    rule_id: str | None
    matched_item: str
    bin_label: str
    note: str
    note_hi: str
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
            note_hi=QUESTION_HI[condition.rule_id] + " पहले होम पेज पर इसकी जाँच करें।",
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
            note_hi=UNKNOWN_HI[ug["kind"]],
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
        note_hi=PREP_HI[first_step],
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
                "key": "hazards",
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
                "key": "moisture",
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
                "key": "wrap",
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
                "key": "check",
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
        "checklist_bullets": list(KITCHEN_CHECKLIST_BULLETS),
        "handover_note": UNVERIFIED_HANDOVER,
        "bmc_portal_url": BMC_PORTAL_URL,
        "checklist_text": render_fridge_checklist_text(buckets_payload),
    }


def render_fridge_checklist_text(buckets_payload: list[dict]) -> str:
    """Create a clean plain-text Kitchen Garbage Sorting checklist with right-hand tick boxes."""
    lines = [
        "KITCHEN GARBAGE SORTING · WARD 48 (ARERA COLONY, BHOPAL)",
        "Official basis: SWM Rules, 2026 & Battery Waste Management Rules, 2022",
        "Local handover note: Ward 48 pickup time & depot remain unverified (confirm with BMC).",
        "",
        "Daily Kitchen Checklist:",
    ]
    for bullet in KITCHEN_CHECKLIST_BULLETS:
        lines.append(f"  • {bullet['en']}   [   ]")
    lines.append("")
    for bucket in buckets_payload:
        if not bucket["items"]:
            continue
        lines.append(f"[{bucket['name'].upper()} · {bucket['bin_label']}] ({bucket['count']} items)")
        for entry in bucket["items"]:
            code = f" [{entry['rule_id']}]" if entry.get("rule_id") else ""
            lines.append(f"  • {entry['raw']} -> {entry['matched_item']}{code}   [   ]")
            lines.append(f"    Prep: {entry['note']}")
        lines.append("")
    return "\n".join(lines).strip()

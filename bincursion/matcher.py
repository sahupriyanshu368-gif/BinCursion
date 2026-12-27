"""Rank item names. A suggestion always requires explicit confirmation."""

from functools import cache
import unicodedata

from rapidfuzz.distance import DamerauLevenshtein

from .catalog import Rule, catalog_for

ALIASES = {
    "001": "banana|banana skin|kela|kele ka chilka|केला|केले का छिलका",
    "002": "orange|santara|santre ka chilka|संतरा|संतरे का छिलका",
    "003": "mosambi|mosambi peel|mausambi ka chilka|मौसंबी|मौसंबी का छिलका",
    "004": "mango peel|aam ka chilka|आम का छिलका",
    "005": "papaya peel|papite ka chilka|पपीते का छिलका",
    "006": "watermelon peel|tarbooz ka chilka|तरबूज का छिलका|तरबूज़ का छिलका",
    "007": "muskmelon|kharbuja|kharbooja|kharbuje ka chilka|खरबूजा|खरबूजे का छिलका",
    "008": "pineapple|ananas|ananas ka chilka|अनानास|अनानास का छिलका",
    "009": "apple core|seb ka beech|सेब का बचा हिस्सा",
    "010": "pear|nashpati|नाशपाती|नाशपाती का बचा हिस्सा",
    "011": "guava|amrood|amrud|अमरूद|अमरूद के टुकड़े",
    "012": "pomegranate|anar|anar ka chilka|अनार|अनार का छिलका",
    "013": "lemon peel|nimbu ka chilka|नींबू का छिलका",
    "014": "cucumber skin|kheere ka chilka|खीरे का छिलका",
    "015": "potato peel|aloo ka chilka|आलू का छिलका",
    "016": "carrot peel|gajar ka chilka|गाजर का छिलका",
    "017": "onion peel|pyaz ka chilka|प्याज का छिलका|प्याज़ का छिलका",
    "018": "garlic peel|lahsun ka chilka|लहसुन का छिलका",
    "019": "ginger peel|adrak ka chilka|अदरक का छिलका",
    "020": "beetroot|chukandar|chukandar ka chilka|चुकंदर|चुकंदर का छिलका",
    "021": "radish leaves|mooli ke patte|muli ke patte|मूली के पत्ते",
    "022": "cabbage leaves|patta gobhi|band gobhi|पत्ता गोभी के पत्ते",
    "023": "cauliflower stalk|phool gobhi|gobhi danthal|फूलगोभी के डंठल",
    "024": "coriander stems|dhaniya|dhaniya ke danthal|धनिया के डंठल",
    "025": "spinach stems|palak|palak ke danthal|पालक के डंठल",
    "026": "okra|bhindi|bhindi ke danthal|भिंडी|भिंडी के सिरे",
    "027": "tomato scraps|tamatar ke tukde|टमाटर के टुकड़े",
    "028": "brinjal|eggplant|baingan|baingan ka danthal|बैंगन|बैंगन का डंठल",
    "029": "pea pods|matar ke chilke|मटर के छिलके",
    "030": "bottle gourd|lauki|lauki ka chilka|ghiya|घीया|लौकी|लौकी का छिलका",
    "031": "pumpkin|kaddu|kaddu ka chilka|कद्दू|कद्दू का छिलका",
    "032": "squash seeds|kaddu ke beej|कद्दू के बीज",
    "033": "corn husk|bhutta|bhutte ka chilka|makka|भुट्टे का छिलका",
    "034": "capsicum|shimla mirch|शिमला मिर्च के बीज",
    "035": "mushroom stems|khumbi|मशरूम के डंठल",
    "036": "tea leaves|tea|chai patti|चाय पत्ती|चाय की पत्ती",
    "037": "coffee grounds|coffee powder waste|कॉफी का बचा पाउडर",
    "038": "rice|cooked rice|chawal|चावल",
    "039": "cooked lentils|dal|daal|दाल",
    "040": "roti|chapati|रोटी",
    "041": "bread|double roti|ब्रेड",
    "042": "noodles|नूडल्स",
    "043": "poha|पोहा",
    "044": "upma|उपमा|बचा उपमा",
    "045": "idli|इडली",
    "046": "sabzi|sabji|vegetables|सब्जी|सब्ज़ी",
    "047": "chickpeas|chole|chana|छोले|उबले चने",
    "048": "khichdi|khichri|खिचड़ी",
    "049": "mashed potato|aloo bharta|आलू का भरता|उबला आलू",
    "050": "spoiled banana|rotten banana|sada kela|खराब केला|सड़ा केला",
    "051": "spoiled tomato|rotten tomato|sada tamatar|खराब टमाटर|सड़ा टमाटर",
    "052": "spoiled paneer|kharab paneer|खराब पनीर",
    "053": "meat scraps|leftover meat|chicken scraps|मांस के टुकड़े|बचा मांस",
    "054": "fish scraps|fish waste|machli|मछली के अवशेष",
    "055": "flowers|phool|फूल",
    "056": "flower petals|pooja phool|puja ke phool|पूजा के फूल|फूलों की पंखुड़ियां",
    "057": "newspaper|paper|akhbar|अखबार|अख़बार",
    "058": "magazine|patrika|पत्रिका",
    "059": "office paper|printer paper|कागज|कागज़",
    "060": "notebook pages|copy ke panne|कॉपी के पन्ने",
    "061": "paper envelope|lifafa|लिफाफा|लिफ़ाफ़ा",
    "062": "paper bag|kagaz ka bag|कागज का थैला",
    "063": "paper flyer|pamphlet|pamplet|पर्चा|कागज का पर्चा",
    "064": "worksheet|homework sheet|कागज की वर्कशीट",
    "065": "gift wrap|gift paper|गिफ्ट पेपर|रैपिंग पेपर",
    "066": "calendar|paper calendar|कैलेंडर|पुराना कैलेंडर",
    "067": "index cards|flashcards|इंडेक्स कार्ड",
    "068": "shipping box|delivery box|गत्ते का कार्टन",
    "069": "cereal box|cereal carton|cornflakes box|कॉर्नफ्लेक्स का डिब्बा",
    "070": "egg carton|egg tray|अंडे की ट्रे",
    "071": "cardboard tube|paper towel roll|tissue roll|गत्ते की नली",
    "072": "tissue box|tissue carton|टिशू बॉक्स",
    "073": "shoe box|cardboard|shoebox|गत्ते का डिब्बा",
    "074": "pizza box|clean pizza box|पिज्जा बॉक्स|पिज़्ज़ा बॉक्स",
    "075": "paper divider|carton divider|कार्टन डिवाइडर",
    "076": "book sleeve|book cover|किताब का गत्ता कवर",
    "077": "kraft paper|brown paper|packing paper|भूरा कागज|पैकिंग पेपर",
    "078": "plastic bottle|bottle|water bottle|pet bottle|प्लास्टिक बोतल",
    "079": "soft drink bottle|cold drink bottle|soda bottle|कोल्ड ड्रिंक की बोतल",
    "080": "plastic bottle cap|plastic cap|प्लास्टिक ढक्कन",
    "081": "milk jug|plastic milk bottle|दूध की प्लास्टिक बोतल",
    "082": "shampoo bottle|शैम्पू की बोतल",
    "083": "body wash bottle|shower gel bottle|बॉडी वॉश की बोतल",
    "084": "yogurt tub|curd tub|dahi dabba|दही का डिब्बा",
    "085": "ice cream tub|ice cream box|आइसक्रीम का डिब्बा",
    "086": "plastic takeaway lid|container lid|प्लास्टिक डिब्बे का ढक्कन",
    "087": "plastic takeaway tray|food tray|प्लास्टिक ट्रे",
    "088": "soap bottle|handwash bottle|हैंडवॉश की बोतल|साबुन की बोतल",
    "089": "plastic bucket|balti|प्लास्टिक की बाल्टी|बाल्टी",
    "090": "plastic washbasin|plastic tub|टब|प्लास्टिक का टब",
    "091": "plastic hanger|clothes hanger|प्लास्टिक हैंगर",
    "092": "storage lid|dabba lid|डिब्बे का ढक्कन",
    "093": "produce bag|plastic vegetable bag|सब्जी की साफ पन्नी",
    "094": "stretch wrap|cling wrap|parcel wrap|पैकिंग पन्नी",
    "095": "bubble wrap|बबल रैप",
    "096": "bread bag|bread packet|ब्रेड की पन्नी",
    "097": "plastic plant pot|gamla|प्लास्टिक का गमला",
    "098": "aluminium can|soda can|कोल्ड ड्रिंक कैन",
    "099": "steel can|tin can|food can|टिन का डिब्बा|स्टील कैन",
    "100": "steel lid|tin lid|टिन का ढक्कन",
    "101": "aluminium foil|aluminum foil|foil|एल्युमिनियम फॉइल",
    "102": "aluminum tray|aluminium tray|एल्युमिनियम ट्रे",
    "103": "metal hanger|wire hanger|लोहे का हैंगर|धातु का हैंगर",
    "104": "bottle cap|bottle|metal cap|dhakkan|ढक्कन",
    "105": "steel spoon|steel ka chamach|स्टील का चम्मच",
    "106": "steel plate|thali|स्टील की थाली|स्टील प्लेट",
    "107": "aluminum pot|aluminium patila|एल्युमिनियम का बर्तन|पतीला",
    "108": "jar ring|metal jar band|जार का धातु का छल्ला",
    "109": "jam jar|जैम का जार",
    "110": "glass bottle|bottle|कांच की बोतल|काँच की बोतल",
    "111": "spice jar|masala jar|मसाले का कांच का जार",
    "112": "pickle jar|achar jar|अचार का कांच का जार|अचार की बरनी",
    "113": "glass tumbler|drinking glass|कांच का गिलास",
    "114": "sauce bottle|ketchup bottle|सॉस की बोतल",
    "115": "cosmetic jar|cream jar|क्रीम की कांच की शीशी",
    "116": "rubber band|रबर बैंड",
    "117": "used diaper|used nappy|इस्तेमाल किया डायपर|diaper|baby diaper|nappy|डायपर|डाइपर",
    "118": "toddler diaper|pull up diaper|पैंट डायपर|बच्चों का पैंट डायपर",
    "119": "adult diaper|बड़ों का डायपर",
    "120": "incontinence pad|adult pad|एडल्ट पैड",
    "121": "incontinence sheet|bed sheet pad|अंडरपैड|डिस्पोजेबल बेड शीट",
    "122": "pad|sanitary pad|menstrual pad|सैनिटरी पैड|सेनेटरी पैड",
    "123": "overnight pad|night pad|रात का सैनिटरी पैड",
    "124": "sanitary napkin|सैनिटरी नैपकिन",
    "126": "tampon with separate applicator|अलग एप्लीकेटर वाला टैम्पोन",
    "127": "tampon|टैम्पोन",
    "128": "condom|कंडोम",
    "129": "internal condom|female condom|फीमेल कंडोम",
    "130": "adult pull up|incontinence pull up|बड़ों का पैंट डायपर",
    "131": "sanitary towel|menstrual towel|सैनिटरी टॉवल",
    "133": "paint drum|paint bucket|पेंट का ड्रम|पेंट की बाल्टी",
    "134": "paint|paint can|पेंट",
    "135": "pesticide can|insecticide can|कीटनाशक का डिब्बा",
    "136": "pesticide bottle|कीटनाशक की बोतल",
    "137": "pesticide container|bug spray bottle|कीटनाशक कंटेनर",
    "138": "spiral cfl|cfl bulb|सीएफएल बल्ब",
    "139": "pin base cfl|compact fluorescent lamp|पिन सीएफएल बल्ब",
    "140": "broken cfl|broken cfl bulb|टूटा सीएफएल|टूटा सीएफएल बल्ब",
    "141": "tube light|tubelight|ट्यूबलाइट",
    "142": "circular tube light|round tubelight|गोल ट्यूबलाइट",
    "143": "medicine|expired medicine|expired paracetamol|expired paracetamol tablets|एक्सपायर्ड पैरासिटामोल|paracetamol|दवा|दवाई",
    "144": "ibuprofen|expired tablets|painkiller|इबुप्रोफेन|एक्सपायर्ड गोली",
    "145": "antibiotic|antibiotic capsules|expired capsules|एंटीबायोटिक कैप्सूल",
    "146": "cough syrup|khansi ki dawai|खांसी की दवाई|खांसी का सिरप",
    "147": "eye drops|aankh ki dawai|आंख की दवाई|आई ड्रॉप्स",
    "148": "antiseptic cream|expired cream|एंटीसेप्टिक क्रीम",
    "149": "insulin vial|इंसुलिन की शीशी",
    "150": "ors|ors sachet|ors packet|ओआरएस पैकेट",
    "153": "mercury thermometer|mercury fever thermometer|broken mercury thermometer|पारा थर्मामीटर|टूटा पारा थर्मामीटर",
    "154": "room mercury thermometer|कमरे का पारा थर्मामीटर",
    "155": "injection needle|used needle|sui|सुई|इंजेक्शन की सुई",
    "156": "insulin syringe with needle|used insulin syringe with needle|सुई वाली इंसुलिन सिरिंज",
    "157": "syringe without needle|used syringe without needle|बिना सुई की सिरिंज",
    "158": "hypodermic needle|sharps container|शार्प्स कंटेनर",
    "159": "wound gauze|contaminated gauze|bloody gauze|घाव की पट्टी|गंदी पट्टी",
    "160": "alkaline aa battery|aa battery|एए बैटरी|battery|batteries|बैटरी",
    "161": "alkaline aaa battery|aaa battery|एएए बैटरी|battery|batteries|बैटरी",
    "162": "d cell|d cell battery|torch cell|टॉर्च सेल|डी सेल बैटरी",
    "163": "9v battery|9 volt battery|9 वोल्ट बैटरी",
    "164": "coin cell|coin cell battery|button cell|button battery|watch battery|घड़ी का सेल|बटन सेल|बटन बैटरी",
    "165": "hearing aid battery|zinc air battery|कान की मशीन का सेल|हियरिंग एड बैटरी",
    "166": "battery|batteries|aa battery|rechargeable battery|cell|बैटरी",
    "167": "nicd battery|nickel cadmium battery|निकल कैडमियम बैटरी",
    "168": "camera battery|कैमरा बैटरी|कैमरे की बैटरी",
    "169": "phone battery|mobile battery|मोबाइल बैटरी|फोन की बैटरी",
    "170": "tool battery|drill battery|पावर टूल बैटरी",
    "171": "ups battery|यूपीएस बैटरी",
    "172": "inverter battery|इनवर्टर बैटरी",
    "174": "toy battery|khilone ki battery|खिलौने की बैटरी",
}


def normalize(value: str) -> str:
    text = unicodedata.normalize("NFKC", value).casefold()
    return " ".join(text.replace("-", " ").split())


@cache
def names(rule: Rule) -> tuple[str, ...]:
    aliases = ALIASES.get(rule.id.removeprefix("BC-W"), "")
    return tuple(normalize(name) for name in [rule.item, *aliases.split("|")] if name)


def score(query: str, name: str) -> tuple[int, int]:
    if query == name:
        return (0, 0)
    if name.startswith(query):
        return (1, len(name) - len(query))
    if len(query) < 4:
        return (4, 0)
    limit = 1 if len(query) < 7 else 2
    distance = DamerauLevenshtein.distance(query, name, score_cutoff=limit)
    if distance <= limit:
        return (2, distance)
    if len(name) > len(query) and " " not in query:
        if DamerauLevenshtein.distance(query, name[:len(query)], score_cutoff=1) <= 1:
            return (3, len(name) - len(query))
    return (4, 0)


def suggest(ward: str, text: str) -> list[Rule]:
    catalog = catalog_for(ward)
    if not catalog or not isinstance(text, str) or len(text) > 100:
        return []
    query = normalize(text)
    if len(query) < 2:
        return []
    ranked = []
    for rule in catalog.rules:
        rank = min(score(query, name) for name in names(rule))
        if rank[0] < 4:
            ranked.append((rank, rule))
    # Prefer the more specific name when AA and AAA differ by just one letter.
    ranked.sort(key=lambda pair: pair[0])
    exact = [rule for rank, rule in ranked if rank[0] == 0]
    if exact:
        return exact[:3]
    return [rule for _, rule in ranked[:3]]

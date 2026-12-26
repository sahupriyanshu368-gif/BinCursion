"""Rank item names. A suggestion always requires explicit confirmation."""

from functools import cache
import unicodedata

from rapidfuzz.distance import DamerauLevenshtein

from .catalog import Rule, catalog_for

ALIASES = {
    "001": "banana|banana skin|kela|kele ka chilka|केला|केले का छिलका",
    "002": "orange|santara|santre ka chilka|संतरा|संतरे का छिलका",
    "004": "mango peel|aam ka chilka|आम का छिलका",
    "005": "papaya peel|papite ka chilka|पपीते का छिलका",
    "006": "watermelon peel|tarbooz ka chilka|तरबूज का छिलका",
    "009": "apple core|seb ka beech|सेब का बचा हिस्सा",
    "013": "lemon peel|nimbu ka chilka|नींबू का छिलका",
    "014": "cucumber skin|kheere ka chilka|खीरे का छिलका",
    "015": "potato peel|aloo ka chilka|आलू का छिलका",
    "016": "carrot peel|gajar ka chilka|गाजर का छिलका",
    "017": "onion peel|pyaz ka chilka|प्याज का छिलका",
    "018": "garlic peel|lahsun ka chilka|लहसुन का छिलका",
    "019": "ginger peel|adrak ka chilka|अदरक का छिलका",
    "029": "pea pods|matar ke chilke|मटर के छिलके",
    "036": "tea leaves|tea|chai patti|चाय पत्ती",
    "037": "coffee grounds|coffee powder waste|कॉफी का बचा पाउडर",
    "038": "rice|cooked rice|chawal|चावल",
    "039": "cooked lentils|dal|daal|दाल",
    "040": "roti|chapati|रोटी",
    "041": "bread|double roti|ब्रेड",
    "042": "noodles|नूडल्स",
    "043": "poha|पोहा",
    "045": "idli|इडली",
    "046": "sabzi|sabji|vegetables|सब्जी",
    "048": "khichdi|khichri|खिचड़ी",
    "052": "spoiled paneer|kharab paneer|खराब पनीर",
    "055": "flowers|phool|फूल",
    "057": "newspaper|paper|akhbar|अखबार",
    "058": "magazine|patrika|पत्रिका",
    "059": "office paper|printer paper|कागज",
    "060": "notebook pages|copy ke panne|कॉपी के पन्ने",
    "061": "paper envelope|lifafa|लिफाफा",
    "062": "paper bag|kagaz ka bag|कागज का थैला",
    "068": "shipping box|delivery box|गत्ते का कार्टन",
    "070": "egg carton|egg tray|अंडे की ट्रे",
    "073": "shoe box|cardboard|shoebox|गत्ते का डिब्बा",
    "074": "pizza box|clean pizza box|पिज्जा बॉक्स",
    "078": "plastic bottle|bottle|water bottle|pet bottle|प्लास्टिक बोतल",
    "082": "shampoo bottle|शैम्पू की बोतल",
    "095": "bubble wrap|बबल रैप",
    "098": "aluminium can|soda can|कोल्ड ड्रिंक कैन",
    "101": "aluminium foil|aluminum foil|foil|एल्युमिनियम फॉइल",
    "104": "bottle cap|bottle|metal cap|dhakkan|ढक्कन",
    "105": "steel spoon|steel ka chamach|स्टील का चम्मच",
    "109": "jam jar|जैम का जार",
    "110": "glass bottle|bottle|कांच की बोतल",
    "116": "rubber band|रबर बैंड",
    "117": "diaper|baby diaper|nappy|डायपर",
    "119": "adult diaper|बड़ों का डायपर",
    "122": "pad|sanitary pad|menstrual pad|सैनिटरी पैड",
    "124": "sanitary napkin|सैनिटरी नैपकिन",
    "127": "tampon|टैम्पोन",
    "128": "condom|कंडोम",
    "134": "paint|paint can|पेंट",
    "138": "spiral cfl|cfl bulb|सीएफएल बल्ब",
    "141": "tube light|tubelight|ट्यूबलाइट",
    "143": "medicine|expired medicine|paracetamol|दवा|दवाई",
    "160": "alkaline aa battery|aa battery|एए बैटरी|battery|batteries|बैटरी",
    "161": "alkaline aaa battery|aaa battery|एएए बैटरी|battery|batteries|बैटरी",
    "166": "battery|batteries|aa battery|rechargeable battery|cell|बैटरी"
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

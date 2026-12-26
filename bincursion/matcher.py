"""Rank item names. A suggestion always requires explicit confirmation."""

from functools import cache
import unicodedata

from rapidfuzz.distance import DamerauLevenshtein

from .catalog import Rule, catalog_for

ALIASES = {
    "001": "banana|banana skin|kela|kele ka chilka|केला|केले का छिलका",
    "002": "orange|santara|santre ka chilka|संतरा|संतरे का छिलका",
    "036": "tea leaves|tea|chai patti|चाय पत्ती",
    "038": "rice|cooked rice|chawal|चावल",
    "046": "sabzi|sabji|vegetables|सब्जी",
    "057": "newspaper|paper|akhbar|अखबार",
    "073": "shoe box|cardboard|shoebox|गत्ते का डिब्बा",
    "078": "plastic bottle|bottle|water bottle|pet bottle|प्लास्टिक बोतल",
    "104": "bottle cap|metal cap|dhakkan|ढक्कन",
    "110": "glass bottle|bottle|कांच की बोतल",
    "117": "diaper|baby diaper|nappy|डायपर",
    "122": "pad|sanitary pad|menstrual pad|सैनिटरी पैड",
    "127": "tampon|टैम्पोन",
    "134": "paint|paint can|पेंट",
    "143": "medicine|expired medicine|paracetamol|दवा|दवाई",
    "166": "battery|batteries|aa battery|rechargeable battery|cell|बैटरी",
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
    ranked.sort(key=lambda pair: pair[0])
    return [rule for _, rule in ranked[:3]]

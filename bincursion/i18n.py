"""Bilingual English and Hindi UI copy registry for BinCursion (Ward 48, Bhopal).

Provides verified EN / HI translations for navigation, hero labels, bin stream
headers, search prompts, and honest Ward 48 local handover disclaimers without
translating or altering canonical rule IDs or legal source URLs.
"""

from __future__ import annotations

SUPPORTED_LANGS = ("en", "hi")

STREAM_BILINGUAL: dict[str, dict[str, str]] = {
    "Wet": {"en": "Wet", "hi": "गीला कचरा", "short_hi": "गीला"},
    "Dry": {"en": "Dry", "hi": "सूखा कचरा", "short_hi": "सूखा"},
    "Sanitary": {"en": "Sanitary", "hi": "सैनिटरी", "short_hi": "सैनिटरी"},
    "Special care": {"en": "Special care", "hi": "विशेष देखभाल", "short_hi": "विशेष"},
    "Unknown": {"en": "Not sure / Verify", "hi": "सत्यापित करें", "short_hi": "अज्ञात"},
}

UI_TRANSLATIONS: dict[str, dict[str, str]] = {
    "en": {
        "nav.home": "Home",
        "nav.bins": "Bins",
        "nav.tools": "Tools",
        "nav.bhopal": "Bhopal",
        "nav.sorter": "Kitchen Basket Sorter",
        "nav.journey": "Waste Journey & Impact",
        "nav.rankings": "Swachh Rankings",
        "nav.map": "Ward Coverage Map",
        "nav.schemes": "Schemes & Steward Queue",
        "nav.articles": "Field Guides & Audit",
        "nav.quiz": "Ward 48 Sorting Quiz",
        "hero.eyebrow": "Ward 48 · Arera Colony, Bhopal",
        "hero.title_lead": "Know your bin. Sort at ",
        "hero.title_accent": "source.",
        "hero.intro": "Search 169 verified Ward 48 items in English, Hindi or Hinglish to see where each one goes.",
        "hero.placeholder": "Search kela, pizza box, बैटरी...",
        "hero.search_btn": "Search",
        "hero.explore_bins": "Explore 3D bins",
        "hero.other_ward": "I live in another ward",
        "hero.stage_note": "Tap any bin to open its lid. Drag to rotate.",
        "hero.banter_on": "Bin chat: ON",
        "hero.banter_off": "Bin chat: OFF",
        "quiz.eyebrow": "Interactive Learning Lab · Ward 48, Bhopal",
        "quiz.title": "Learn Ward 48 sorting by doing.",
        "quiz.subtitle": "Pick the right 3D bin for real Bhopal household items, spot contamination traps, and see the exact SWM Rules 2026 or Battery Rules 2022 safety reason.",
        "footer.tagline": "Know your bin, right at the source",
        "footer.back_top": "Back to top ↑",
    },
    "hi": {
        "nav.home": "होम",
        "nav.bins": "डिब्बे",
        "nav.tools": "टूल्स",
        "nav.bhopal": "भोपाल",
        "nav.sorter": "रसोई के कचरे की छँटाई",
        "nav.journey": "कचरे का सफ़र और असर",
        "nav.rankings": "स्वच्छता रैंकिंग",
        "nav.map": "वार्ड सेवा का नक्शा",
        "nav.schemes": "योजनाएँ और रिपोर्ट की समीक्षा",
        "nav.articles": "मैदानी गाइड और ऑडिट",
        "nav.quiz": "वार्ड 48 कचरा छँटाई क्विज़",
        "hero.eyebrow": "वार्ड 48 · अरेरा कॉलोनी, भोपाल",
        "hero.title_lead": "सही डिब्बा जानें। घर से ही ",
        "hero.title_accent": "अलग करें।",
        "hero.intro": "वार्ड 48 के 169 सत्यापित नियमों को हिंदी, अंग्रेज़ी या हिंग्लिश में खोजें और जानें कौन सा कचरा किस डिब्बे में जाएगा।",
        "hero.placeholder": "केला, पिज़्ज़ा बॉक्स, बैटरी खोजें...",
        "hero.search_btn": "खोजें",
        "hero.explore_bins": "3D डिब्बे देखें",
        "hero.other_ward": "मैं दूसरे वार्ड में रहता हूँ",
        "hero.stage_note": "ढक्कन खोलने के लिए डिब्बे पर टैप करें। घुमाने के लिए ड्रैग करें।",
        "hero.banter_on": "डिब्बा संवाद: चालू",
        "hero.banter_off": "डिब्बा संवाद: बंद",
        "quiz.eyebrow": "इंटरैक्टिव लर्निंग लैब · वार्ड 48, भोपाल",
        "quiz.title": "सही कचरा छँटाई अभ्यास से सीखें।",
        "quiz.subtitle": "भोपाल के रोज़मर्रा के कचरे के लिए सही 3D डिब्बा चुनें, मिलावट के खतरों को पहचानें और SWM नियम 2026 के सुरक्षा कारण जानें।",
        "footer.tagline": "सही डिब्बा जानें, शुरुआत घर से करें",
        "footer.back_top": "ऊपर जाएं ↑",
    },
}


def i18n_payload() -> dict:
    """Return the complete bilingual UI dictionary and stream pairs for browser injection."""
    return {
        "default_lang": "en",
        "supported": list(SUPPORTED_LANGS),
        "streams": STREAM_BILINGUAL,
        "strings": UI_TRANSLATIONS,
    }


def translate(key: str, lang: str = "en") -> str:
    """Look up a UI string in the requested language with safe English fallback."""
    chosen = lang if lang in UI_TRANSLATIONS else "en"
    return UI_TRANSLATIONS[chosen].get(key) or UI_TRANSLATIONS["en"].get(key, key)

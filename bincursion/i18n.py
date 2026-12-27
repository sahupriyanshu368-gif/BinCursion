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
        "nav.routine": "Daily Sorting Routine",
        "routine.subtitle": "From morning chai to the next pickup",
        "routine.title": "A day of sorting at home",
        "routine.skip": "Skip to pickup",
        "routine.more": "Check another item",
        "routine.chai.time": "Morning",
        "routine.chai.heading": "Start with the chai",
        "routine.chai.body": "Let the tea leaves drain in the strainer, then tip them into the green bin with your fruit peels. Keep the tea wrapper out.",
        "routine.cardboard.time": "Afternoon",
        "routine.cardboard.heading": "Flatten the delivery box",
        "routine.cardboard.body": "Fold the clean cardboard flat. Empty the bottle and let it dry before putting both in the blue bin. A little leftover juice can soak the whole stack.",
        "routine.batteries.time": "Evening",
        "routine.batteries.heading": "Changed the remote batteries?",
        "routine.batteries.body": "Keep spent cells apart from each other in a dry box out of children’s reach. Save them for an authorised battery collector and confirm the drop-off point first.",
        "routine.wrapped.time": "Bedtime",
        "routine.wrapped.heading": "Wrap sanitary waste",
        "routine.wrapped.body": "Keep spare paper near the red bin. Wrap each used pad or diaper securely, place it in the bin and close the lid. Keep these packets away from dry recyclables.",
        "routine.van.time": "Next morning",
        "routine.van.heading": "When the van arrives",
        "routine.van.body": "Hand over wet and dry waste separately. Tell the collector which packet holds sanitary waste and keep batteries back for authorised collection. Check with your local crew for Ward 48 pickup times.",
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
        "nav.routine": "रोज़ की कचरा छँटाई",
        "routine.subtitle": "सुबह की चाय से अगले दिन कचरा देने तक",
        "routine.title": "घर में दिन भर की छँटाई",
        "routine.skip": "सीधे कचरा देने के तरीके पर जाएँ",
        "routine.more": "किसी और चीज़ की जाँच करें",
        "routine.chai.time": "सुबह",
        "routine.chai.heading": "शुरुआत चाय से",
        "routine.chai.body": "छन्नी में चाय की पत्ती का पानी निथरने दें। फिर पत्ती और फलों के छिलके हरे डिब्बे में डालें। चाय का रैपर अलग रखें।",
        "routine.cardboard.time": "दोपहर",
        "routine.cardboard.heading": "डिलीवरी का डिब्बा खोलकर चपटा करें",
        "routine.cardboard.body": "साफ़ गत्ते को चपटा कर लें। बोतल खाली करके सुखाएँ और दोनों को नीले डिब्बे में रखें। बचा हुआ थोड़ा सा जूस भी सारा गत्ता भिगो सकता है।",
        "routine.batteries.time": "शाम",
        "routine.batteries.heading": "रिमोट की बैटरी बदली?",
        "routine.batteries.body": "पुरानी बैटरियों को सूखे डिब्बे में एक दूसरे से अलग और बच्चों की पहुँच से दूर रखें। अधिकृत बैटरी संग्रह केंद्र का पता पक्का करके ही वहाँ जमा करें।",
        "routine.wrapped.time": "सोने से पहले",
        "routine.wrapped.heading": "सैनिटरी कचरा लपेटें",
        "routine.wrapped.body": "लाल डिब्बे के पास कागज़ रखें। हर इस्तेमाल किए हुए पैड या डायपर को अच्छी तरह लपेटकर डिब्बे में डालें और ढक्कन बंद कर दें। ये पैकेट सूखे कचरे से अलग रखें।",
        "routine.van.time": "अगली सुबह",
        "routine.van.heading": "जब कचरा गाड़ी आए",
        "routine.van.body": "गीला और सूखा कचरा अलग-अलग दें। सफ़ाईकर्मी को बताएँ कि किस पैकेट में सैनिटरी कचरा है। बैटरियाँ अधिकृत संग्रह के लिए अलग रखें। वार्ड 48 में गाड़ी आने का समय स्थानीय सफ़ाईकर्मी से पूछें।",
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

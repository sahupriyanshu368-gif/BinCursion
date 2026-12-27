import pytest

from bincursion.catalog import catalog_for
from bincursion.matcher import names, suggest


@pytest.mark.parametrize("text", ["batery", "battrey", "batt", "बैटरी", " BATTERY "])
def test_battery(text):
    assert suggest("48", text)[0].id == "BC-W166"


@pytest.mark.parametrize("text", ["battery charger", "grease-soaked pizza box", "b", "", "dirty newspaper"])
def test_unsupported(text):
    assert not suggest("48", text)


def test_context():
    assert not suggest("51", "battery")
    assert suggest("48", "chai patti")[0].id == "BC-W036"
    assert len(suggest("48", "bottle")) == 3


@pytest.mark.parametrize("rule", catalog_for("48").rules, ids=lambda rule: rule.id)
def test_catalog_items_and_aliases_are_reachable(rule):
    assert suggest("48", rule.item)[0] == rule
    for alias in names(rule):
        matches = suggest("48", alias)
        assert rule in matches, alias
        assert len(matches) <= 3


@pytest.mark.parametrize(("query", "category"), [
    ("aloo ka chilka", "Wet"),
    ("खिचड़ी", "Wet"),
    ("mosambi", "Wet"),
    ("लौकी का छिलका", "Wet"),
    ("bhindi", "Wet"),
    ("पूजा के फूल", "Wet"),
    ("piza box", "Dry"),
    ("dahi dabba", "Dry"),
    ("स्टील की थाली", "Dry"),
    ("अचार की बरनी", "Dry"),
    ("used diaper", "Sanitary"),
    ("expired paracetamol", "Special care"),
    ("sanitary napkin", "Sanitary"),
    ("पैंट डायपर", "Sanitary"),
    ("ट्यूबलाइट", "Special care"),
    ("पारा थर्मामीटर", "Special care"),
    ("खांसी की दवाई", "Special care"),
    ("सुई", "Special care"),
    ("बटन बैटरी", "Special care"),
    ("इनवर्टर बैटरी", "Special care"),
])
def test_expanded_catalog(query, category):
    assert suggest("48", query)[0].category == category


def test_every_rule_has_multilingual_aliases_and_official_sources():
    official_hosts = ("https://www.pib.gov.in/", "https://swm.cpcb.gov.in/", "https://eprbattery.cpcb.gov.in/")
    catalog = catalog_for("48")
    assert len(catalog.rules) == 169
    for rule in catalog.rules:
        assert len(names(rule)) >= 2, f"Missing aliases for {rule.id}"
        assert all(url.startswith(official_hosts) for url in rule.sources), rule.id


def test_battery_sizes_are_distinct():
    assert {r.id for r in suggest("48", "aa battery")} == {"BC-W160", "BC-W166"}
    assert [r.id for r in suggest("48", "aaa battery")] == ["BC-W161"]
    assert len(suggest("48", "batery")) == 3


@pytest.mark.parametrize("query", [
    "oily pizza box", "broken glass bottle", "plastic bottle with paint", "wet paper",
    "motorcycle starter battery", "used panty liner", "yogurt tub still containing spoiled yogurt",
    "expired household medicated ointment tube",
])
def test_unsafe_conditions_are_not_dropped(query):
    assert not suggest("48", query)

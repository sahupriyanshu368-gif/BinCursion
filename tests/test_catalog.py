import pytest

from bincursion.catalog import catalog_for
from bincursion.locality import confirm_ward


@pytest.mark.parametrize("ward", [None, "", "Shahpura", "Kolar", "Sarvadharm", "48x", "0", "86"])
def test_ambiguous_location_requires_confirmation(ward):
    assert confirm_ward(ward) == "needs_clarification"
    assert catalog_for(ward) is None


@pytest.mark.parametrize("ward", ["08", "51", "Ward 80", "82"])
def test_outside_pilot(ward):
    assert confirm_ward(ward) == "out_of_coverage"
    assert catalog_for(ward) is None


def test_confirmed_catalog():
    catalog = catalog_for(" Ward 48 ")
    assert catalog is catalog_for("48")
    assert catalog.local_handover == "unknown"
    by_id = {rule.id: rule for rule in catalog.rules}
    assert len(by_id) >= 16
    assert by_id["BC-W001"].category == "Wet"
    assert by_id["BC-W057"].category == "Dry"
    assert by_id["BC-W117"].category == "Sanitary"
    assert by_id["BC-W166"].category == "Special care"
    assert any("Battery-Waste" in url for url in by_id["BC-W166"].sources)

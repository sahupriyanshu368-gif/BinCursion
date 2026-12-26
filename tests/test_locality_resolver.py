from bincursion.locality import confirm_ward, resolve_locality


def test_confirm_ward_handles_explicit_ward_48_and_rejects_others():
    assert confirm_ward("48") == "confirmed"
    assert confirm_ward("Ward 48") == "confirmed"
    assert confirm_ward("51") == "out_of_coverage"
    assert confirm_ward("") == "needs_clarification"
    assert confirm_ward(None) == "needs_clarification"


def test_shahpura_requires_clarification_unless_village_or_sector_specified():
    ambiguous = resolve_locality("Shahpura")
    assert ambiguous.status == "needs_clarification"
    assert ambiguous.ward is None
    assert {c["ward"] for c in ambiguous.candidates} == {"48", "51"}

    village = resolve_locality("Shahpura village")
    assert village.status == "confirmed"
    assert village.ward == "48"

    sector = resolve_locality("Shahpura B Sector")
    assert sector.status == "outside_coverage"
    assert sector.ward == "51"


def test_kolar_and_sarvadharm_disambiguate_ward_80_and_82():
    ambiguous = resolve_locality("Kolar")
    assert ambiguous.status == "needs_clarification"
    assert {c["ward"] for c in ambiguous.candidates} == {"80", "82"}

    w80 = resolve_locality("Sarvadharm A Sector")
    assert w80.status == "outside_coverage" and w80.ward == "80"

    w82 = resolve_locality("Danish Kunj")
    assert w82.status == "outside_coverage" and w82.ward == "82"


def test_arera_colony_confirms_ward_48_and_unknown_stays_outside():
    arera = resolve_locality("Arera Colony E-4")
    assert arera.status == "confirmed" and arera.ward == "48"

    unknown = resolve_locality("Indore Vijay Nagar")
    assert unknown.status == "outside_coverage" and unknown.ward is None

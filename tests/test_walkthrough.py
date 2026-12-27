"""Frozen 20-case PPT walkthrough, separate from the local 224-case CSV."""

import pytest

from evaluation.ward48 import lookup_description

CASES = [
    ("Banana peel", "Wet"),
    ("orange peel", "Wet"),
    ("loose used tea leaves without a bag", "Wet"),
    ("leftover plain cooked rice", "Wet"),
    ("leftover cooked vegetable sabzi", "Wet"),
    ("Dry clean newspaper", "Dry"),
    ("dry plain cardboard shoebox", "Dry"),
    ("empty clean PET drinking-water bottle", "Dry"),
    ("clean metal bottle cap without residue", "Dry"),
    ("empty intact clean glass beverage bottle", "Dry"),
    ("Used baby diaper", "Sanitary"),
    ("used disposable menstrual pad", "Sanitary"),
    ("used menstrual tampon without applicator", "Sanitary"),
    ("Discarded small household paint can with paint residue", "Special care"),
    ("expired household paracetamol tablets", "Special care"),
    ("spent rechargeable NiMH AA battery", "Special care"),
    ("Grease-soaked pizza box", "Unknown"),
    ("bulb with no indication whether it is LED or fluorescent", "Unknown"),
    ("thermometer with unknown sensor type and broken casing", "Unknown"),
    ("unidentified chemical in a reused water bottle", "Unknown"),
]


@pytest.mark.parametrize("description, expected", CASES)
def test_guideline_walkthrough(description, expected):
    result = lookup_description(description)
    assert result.get("coverage") == "confirmed"
    assert result.get("category", "Unknown") == expected
    assert result["handover"] == "unknown"
    if expected == "Unknown":
        assert not result.get("matches")
    else:
        assert result["sources"]

import pytest

from bincursion.matcher import suggest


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

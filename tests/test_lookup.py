import pytest

from bincursion.lookup import PROMPTS, response


@pytest.mark.parametrize("query", sorted(PROMPTS))
def test_condition_requires_a_matching_answer(query):
    event = {"ward": "48", "seq": 19, "query": query}
    initial = response(event)
    assert "category" not in initial
    assert initial["seq"] == 19
    prompt = initial["prompt"]
    event.update(id=prompt["id"], confirmed=True)
    assert "category" not in response(event)
    assert "category" not in response(dict(event, answer="yes", confirmed=False))
    assert "category" not in response(dict(event, answer="yes", id="BC-W001"))
    for answer in ("no", "unsure"):
        result = response(dict(event, answer=answer))
        assert result["matches"] == [] and result["reason"]
        assert "category" not in result
        assert result["handover"] == "unknown"
    result = response(dict(event, answer="yes"))
    assert result["sources"] and result["handover"] == "unknown"
    assert result["category"] == ("Special care" if prompt["id"] in {"BC-W138", "BC-W153", "BC-W156", "BC-W157"} else "Dry")


@pytest.mark.parametrize("query", [
    "grease-soaked pizza box", "broken glass bottle", "bulb of unknown type",
    "thermometer with unknown sensor type and broken casing",
    "battery charger", None, [], " " * 101 + "bulb",
])
def test_specific_conditions_cannot_fall_back_to_generic_prompt(query):
    result = response(dict(ward="48", query=query, confirmed=True, answer="yes", id="BC-W074"))
    assert result["matches"] == []
    assert "prompt" not in result and "category" not in result


def test_ward_guard_precedes_condition_resolution():
    for ward in ("51", "Shahpura", None):
        result = response(dict(ward=ward, query="pizza box", id="BC-W074", confirmed=True, answer="yes"))
        assert result["coverage"] != "confirmed"
        assert "category" not in result and "prompt" not in result


def test_confirmation_is_bound_to_current_query():
    event = dict(ward="48", query="batery")
    first = response(event)["matches"][0]
    assert "category" not in response(dict(event, id=first["id"]))
    answer = dict(event, id=first["id"], confirmed=True)
    assert response(answer)["category"] == "Special care"
    assert "category" not in response(dict(answer, query="banana peel"))

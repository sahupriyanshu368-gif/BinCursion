"""Tests for Ward 48 interactive waste sorting quiz engine."""

from bincursion.quiz import QUIZ_CHOICES, build_quiz_bank, quiz_round, score_quiz_answers


def test_quiz_bank_is_grounded_in_verified_ward48_rules_and_unknowns():
    bank = build_quiz_bank()
    assert len(bank) >= 10
    streams = {q.expected for q in bank}
    assert streams == set(QUIZ_CHOICES)
    for q in bank:
        assert q.prompt and q.hindi_hint and q.explanation and q.legal_basis
        assert q.art_key and q.safety_label and q.prep_tip and q.clue_hint and q.wrong_consequence
        if q.expected != "Unknown":
            assert q.rule_id and q.rule_id.startswith("BC-W")
        else:
            assert q.rule_id is None
            assert q.is_safety_trap is True


def test_quiz_round_is_balanced_and_deterministic_with_seed():
    r1 = quiz_round(5, seed=48)
    r2 = quiz_round(5, seed=48)
    assert r1 == r2
    assert len(r1) == 5
    assert len({q["qid"] for q in r1}) == 5
    assert any(q["is_safety_trap"] for q in r1)


def test_score_quiz_answers_grades_perfect_and_unsafe_guesses():
    questions = quiz_round(5, seed=7)
    perfect = score_quiz_answers({q["qid"]: q["expected"] for q in questions})
    assert perfect["total"] == 5
    assert perfect["correct"] == 5
    assert perfect["accuracy_pct"] == 100
    assert perfect["tier"] == "Ward 48 Ready"

    wrong = score_quiz_answers({q["qid"]: "Wet" if q["expected"] != "Wet" else "Dry" for q in questions})
    assert wrong["correct"] == 0
    assert wrong["accuracy_pct"] == 0
    assert wrong["tier"] == "Needs Practice"


def test_score_quiz_answers_ignores_unknown_question_ids():
    result = score_quiz_answers({"not-a-real-qid": "Wet"})
    assert result["total"] == 0
    assert result["correct"] == 0
    assert result["accuracy_pct"] == 0

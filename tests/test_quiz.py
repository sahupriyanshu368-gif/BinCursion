"""Tests for interactive waste sorting quiz engine."""

from bincursion.quiz import QUIZ_CHOICES, build_quiz_bank, quiz_round, score_quiz_answers


def test_quiz_bank_is_grounded_in_sourced_rules_and_unknowns():
    bank = build_quiz_bank()
    assert len(bank) >= 248
    assert len({q.qid for q in bank}) == len(bank)
    streams = {q.expected for q in bank}
    assert streams == set(QUIZ_CHOICES)
    for q in bank:
        assert q.prompt and q.hindi_hint and q.explanation and q.legal_basis
        assert q.art_key and q.safety_label and q.prep_tip and q.clue_hint and q.wrong_consequence
        if q.expected != "Unknown":
            assert (q.rule_id or q.example_of).startswith("BC-W")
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
    assert perfect["tier"] == "Sorting Pro"

    wrong = score_quiz_answers({q["qid"]: "Wet" if q["expected"] != "Wet" else "Dry" for q in questions})
    assert wrong["correct"] == 0
    assert wrong["accuracy_pct"] == 0
    assert wrong["tier"] == "Needs Practice"


def test_score_quiz_answers_ignores_unknown_question_ids():
    result = score_quiz_answers({"not-a-real-qid": "Wet"})
    assert result["total"] == 0
    assert result["correct"] == 0
    assert result["accuracy_pct"] == 0


def test_quiz_questions_match_catalog_and_refer_uncovered_items():
    from bincursion.catalog import learning_rules

    catalog = {rule.id: rule for rule in learning_rules()}
    bank = build_quiz_bank()
    assert {q.rule_id for q in bank if q.rule_id} == set(catalog)
    for q in bank:
        assert q.sources and all(url.startswith("https://") for url in q.sources)
        assert q.reason_hi and q.prep_hi and q.clue_hi
        if q.rule_id:
            rule = catalog[q.rule_id]
            assert (q.prompt, q.expected) == (rule.item, rule.category)
            assert set(rule.sources).issubset(q.sources)
            if rule.category == "Wet":
                assert q.sources[0].endswith("pdf#page=83")
        elif q.example_of:
            rule = catalog[q.example_of]
            assert q.expected == rule.category
            assert set(rule.sources).issubset(q.sources)
        else:
            assert q.expected == "Unknown"
    assert {q["expected"] for q in quiz_round(seed=1)} == set(QUIZ_CHOICES)


def test_referrals_pair_a_separate_item_with_a_real_bin():
    bank = build_quiz_bank()
    by_id = {q.qid: q for q in bank}
    for q in bank:
        if q.expected != "Unknown":
            assert q.paired_item_id is None
            continue
        paired = by_id[q.paired_item_id]
        assert paired.rule_id and paired.sources
        assert paired.expected == ("Dry" if q.art_key == "charger" else "Wet")

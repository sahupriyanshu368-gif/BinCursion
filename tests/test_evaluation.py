from bincursion.evaluation import ROBUSTNESS_CHECKS, run_ward48_audit


def test_ward48_audit_hits_all_canonical_rules_with_zero_unsafe_guesses():
    summary = run_ward48_audit()
    assert summary.catalog_total == 169
    assert summary.canonical_hits == 169
    assert summary.robustness_total == len(ROBUSTNESS_CHECKS)
    assert summary.robustness_passed == summary.robustness_total
    assert summary.unsafe_guesses == 0
    assert summary.local_handover_verified is False

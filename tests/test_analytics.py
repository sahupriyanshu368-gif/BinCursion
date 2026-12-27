"""Tests for Ward 48 coverage analytics, dual-series radar and matrix heatmap metrics."""

from bincursion.analytics import (
    item_subgroup,
    render_radar_svg,
    rule_alias_counts,
    ward48_coverage_analytics,
)


def test_ward48_analytics_totals_match_all_169_rules():
    data = ward48_coverage_analytics()
    assert data.total_rules == 169
    assert sum(stream.count for stream in data.streams) == 169
    assert sum(row.rule_count for row in data.matrix_rows) == 169
    assert sum(axis.rule_count for axis in data.radar_axes) == 169


def test_ward48_analytics_has_real_multilingual_aliases_for_every_stream():
    data = ward48_coverage_analytics()
    assert data.total_aliases >= 600
    assert data.total_hindi_aliases >= 200
    for stream in data.streams:
        assert stream.count > 0
        assert stream.alias_count >= stream.count
        assert stream.hindi_count >= stream.count
        assert len(stream.top_subgroups) >= 1


def test_matrix_rows_cover_all_11_subgroups_with_valid_heat_tiers():
    data = ward48_coverage_analytics()
    assert len(data.matrix_rows) == 11
    for row in data.matrix_rows:
        assert row.rule_count > 0
        assert 1 <= row.rule_heat <= 4
        assert 1 <= row.share_heat <= 4
        assert 1 <= row.alias_heat <= 4
        assert 1 <= row.hindi_heat <= 4
        assert row.hindi_count <= row.alias_count


def test_radar_axes_are_normalized_and_render_dual_series_svg():
    data = ward48_coverage_analytics()
    assert len(data.radar_axes) == 8
    for axis in data.radar_axes:
        assert 0.14 <= axis.rule_norm <= 1.0
        assert 0.14 <= axis.alias_norm <= 1.0
    svg = render_radar_svg(data)
    assert 'class="coverage-radar-svg"' in svg
    assert 'class="radar-area"' in svg
    assert 'class="radar-area-alias"' in svg
    assert 'viewBox="0 0 500 342"' in svg
    assert "Batteries & bulbs" in svg


def test_rule_alias_counts_and_subgroup_classification():
    total, hindi = rule_alias_counts("BC-W001")
    assert total >= 5
    assert hindi >= 2
    assert rule_alias_counts("BC-W999") == (0, 0)
    assert item_subgroup("Wet", "Banana peel") == "Fruit & vegetable peels"
    assert item_subgroup("Dry", "Dry cardboard box") == "Paper & cardboard"
    assert item_subgroup("Sanitary", "Used diaper") == "Diapers"
    assert item_subgroup("Special care", "Spent AA battery") == "Batteries"

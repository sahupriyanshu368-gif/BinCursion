"""Real Ward 48 catalog analytics for coverage visuals, radar charts and matrix heatmaps.

All counts, percentages, multilingual alias depths and source densities are computed
directly from the versioned Ward 48 rule catalog and matcher alias table.
"""

from __future__ import annotations

from collections import Counter
from dataclasses import dataclass
import math

from .catalog import catalog_for
from .matcher import ALIASES

STREAM_ORDER = (
    ("Wet", "wet", "#15803d", "/app/static/bins/green.webp", "Food scraps, peels and garden organics"),
    ("Dry", "dry", "#1d4ed8", "/app/static/bins/blue.webp", "Clean paper, cardboard, plastic, metal and glass"),
    ("Sanitary", "sanitary", "#b91c1c", "/app/static/bins/red.webp", "Wrapped diapers, pads and hygiene waste"),
    ("Special care", "special-care", "#1f2937", "/app/static/bins/black.webp", "Batteries, expired medicines and domestic hazards"),
)


def item_subgroup(category: str, item: str) -> str:
    text = item.lower()
    core = text.split(" without ")[0].split(" with no ")[0]
    if category == "Wet":
        if any(word in text for word in ("tea", "coffee", "flower")):
            return "Tea, coffee & flowers"
        if any(
            word in text
            for word in (
                "peel",
                "rind",
                "core",
                "skin",
                "pod",
                "trimming",
                "leaves",
                "stem",
                "tops",
                "husk",
                "seed",
            )
        ):
            return "Fruit & vegetable peels"
        return "Cooked leftovers & kitchen"
    if category == "Dry":
        if any(
            word in core
            for word in (
                "newspaper",
                "magazine",
                "paper",
                "notebook",
                "envelope",
                "box",
                "carton",
                "cardboard",
            )
        ):
            return "Paper & cardboard"
        if any(
            word in core
            for word in (
                "glass",
                "metal",
                "aluminum",
                "steel",
                "jar",
                "can",
                "spoon",
                "plate",
                "pot",
            )
        ):
            return "Glass & metal"
        return "Plastics & packaging"
    if category == "Sanitary":
        if "diaper" in text:
            return "Diapers"
        return "Menstrual & hygiene"
    if "battery" in text or "cell" in text:
        return "Batteries"
    if any(word in text for word in ("bulb", "tube", "lamp")):
        return "Bulbs & tubes"
    return "Medicines & household hazards"


def _has_devanagari(text: str) -> bool:
    return any("\u0900" <= ch <= "\u097f" for ch in text)


def rule_alias_counts(rule_id: str) -> tuple[int, int]:
    """Return (total_aliases, hindi_devanagari_aliases) for a Ward 48 rule ID."""
    code = rule_id.rsplit("W", 1)[-1]
    raw = ALIASES.get(code, "")
    if not raw:
        return (0, 0)
    parts = [part.strip() for part in raw.split("|") if part.strip()]
    hindi = sum(1 for part in parts if _has_devanagari(part))
    return (len(parts), hindi)


@dataclass(frozen=True)
class StreamMetric:
    label: str
    key: str
    color: str
    image: str
    detail: str
    count: int
    share_pct: int
    alias_count: int
    hindi_count: int
    top_subgroups: tuple[tuple[str, int], ...]


@dataclass(frozen=True)
class RadarAxis:
    label: str
    stream_key: str
    color: str
    rule_count: int
    alias_count: int
    rule_norm: float
    alias_norm: float


@dataclass(frozen=True)
class MatrixRow:
    stream: str
    stream_key: str
    subgroup: str
    rule_count: int
    share_pct: int
    alias_count: int
    hindi_count: int
    rule_heat: int
    share_heat: int
    alias_heat: int
    hindi_heat: int


@dataclass(frozen=True)
class CoverageAnalytics:
    total_rules: int
    total_aliases: int
    total_hindi_aliases: int
    streams: tuple[StreamMetric, ...]
    radar_axes: tuple[RadarAxis, ...]
    matrix_rows: tuple[MatrixRow, ...]


def _heat_tier(value: int, maximum: int) -> int:
    if maximum <= 0 or value <= 0:
        return 1
    ratio = value / maximum
    if ratio >= 0.72:
        return 4
    if ratio >= 0.45:
        return 3
    if ratio >= 0.22:
        return 2
    return 1


def ward48_coverage_analytics() -> CoverageAnalytics:
    catalog = catalog_for("48")
    rules = catalog.rules if catalog else ()
    total = len(rules)

    stream_counts: Counter[str] = Counter()
    stream_aliases: Counter[str] = Counter()
    stream_hindi: Counter[str] = Counter()
    sub_counts: Counter[tuple[str, str]] = Counter()
    sub_aliases: Counter[tuple[str, str]] = Counter()
    sub_hindi: Counter[tuple[str, str]] = Counter()

    total_aliases = 0
    total_hindi = 0
    for rule in rules:
        sub = item_subgroup(rule.category, rule.item)
        aliases, hindi = rule_alias_counts(rule.id)
        total_aliases += aliases
        total_hindi += hindi
        stream_counts[rule.category] += 1
        stream_aliases[rule.category] += aliases
        stream_hindi[rule.category] += hindi
        sub_counts[(rule.category, sub)] += 1
        sub_aliases[(rule.category, sub)] += aliases
        sub_hindi[(rule.category, sub)] += hindi

    streams = []
    for label, key, color, image, detail in STREAM_ORDER:
        count = stream_counts[label]
        pct = round(100 * count / total) if total else 0
        top_subs = tuple(
            sorted(
                ((sub, cnt) for (cat, sub), cnt in sub_counts.items() if cat == label),
                key=lambda pair: (-pair[1], pair[0]),
            )[:2]
        )
        streams.append(
            StreamMetric(
                label=label,
                key=key,
                color=color,
                image=image,
                detail=detail,
                count=count,
                share_pct=pct,
                alias_count=stream_aliases[label],
                hindi_count=stream_hindi[label],
                top_subgroups=top_subs,
            )
        )

    radar_specs = (
        ("Peels & tea", "wet", "#15803d", (("Wet", "Fruit & vegetable peels"), ("Wet", "Tea, coffee & flowers"))),
        ("Cooked food", "wet", "#15803d", (("Wet", "Cooked leftovers & kitchen"),)),
        ("Paper & boxes", "dry", "#1d4ed8", (("Dry", "Paper & cardboard"),)),
        ("Plastics", "dry", "#1d4ed8", (("Dry", "Plastics & packaging"),)),
        ("Glass & metal", "dry", "#1d4ed8", (("Dry", "Glass & metal"),)),
        ("Sanitary", "sanitary", "#b91c1c", (("Sanitary", "Menstrual & hygiene"), ("Sanitary", "Diapers"))),
        ("Batteries & bulbs", "special-care", "#1f2937", (("Special care", "Batteries"), ("Special care", "Bulbs & tubes"))),
        ("Med & hazards", "special-care", "#1f2937", (("Special care", "Medicines & household hazards"),)),
    )
    raw_axes = []
    for label, skey, color, keys in radar_specs:
        rc = sum(sub_counts[k] for k in keys)
        ac = sum(sub_aliases[k] for k in keys)
        raw_axes.append((label, skey, color, rc, ac))

    max_r = max((item[3] for item in raw_axes), default=1)
    max_a = max((item[4] for item in raw_axes), default=1)
    scale_r = max(30, math.ceil(max_r / 10) * 10)
    scale_a = max(100, math.ceil(max_a / 20) * 20)

    radar_axes = tuple(
        RadarAxis(
            label=label,
            stream_key=skey,
            color=color,
            rule_count=rc,
            alias_count=ac,
            rule_norm=max(0.14, min(1.0, rc / scale_r)),
            alias_norm=max(0.14, min(1.0, ac / scale_a)),
        )
        for label, skey, color, rc, ac in raw_axes
    )

    max_sub_rules = max(sub_counts.values(), default=1)
    max_sub_share = max((round(100 * c / total) for c in sub_counts.values()), default=1) if total else 1
    max_sub_aliases = max(sub_aliases.values(), default=1)
    max_sub_hindi = max(sub_hindi.values(), default=1)

    matrix_rows = []
    for label, key, _, _, _ in STREAM_ORDER:
        subgroups = sorted(
            ((sub, cnt) for (cat, sub), cnt in sub_counts.items() if cat == label),
            key=lambda pair: (-pair[1], pair[0]),
        )
        for sub, cnt in subgroups:
            share = round(100 * cnt / total) if total else 0
            ac = sub_aliases[(label, sub)]
            hc = sub_hindi[(label, sub)]
            matrix_rows.append(
                MatrixRow(
                    stream=label,
                    stream_key=key,
                    subgroup=sub,
                    rule_count=cnt,
                    share_pct=share,
                    alias_count=ac,
                    hindi_count=hc,
                    rule_heat=_heat_tier(cnt, max_sub_rules),
                    share_heat=_heat_tier(share, max_sub_share),
                    alias_heat=_heat_tier(ac, max_sub_aliases),
                    hindi_heat=_heat_tier(hc, max_sub_hindi),
                )
            )

    return CoverageAnalytics(
        total_rules=total,
        total_aliases=total_aliases,
        total_hindi_aliases=total_hindi,
        streams=tuple(streams),
        radar_axes=radar_axes,
        matrix_rows=tuple(matrix_rows),
    )


def render_radar_svg(analytics: CoverageAnalytics) -> str:
    """Render a precision dual-series circular radar SVG from real Ward 48 metrics."""
    axes = analytics.radar_axes
    n = len(axes)
    cx, cy, radius = 250.0, 166.0, 96.0

    rings = []
    ticks = []
    for frac, label in ((0.25, "25%"), (0.5, "50%"), (0.75, "75%"), (1.0, "100%")):
        r = radius * frac
        rings.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" class="radar-ring"/>')
        ticks.append(f'<text x="{cx + 5:.1f}" y="{cy - r + 10:.1f}" class="radar-tick">{label}</text>')

    spokes = []
    rule_pts = []
    alias_pts = []
    rule_dots = []
    alias_dots = []
    labels = []

    for i, axis in enumerate(axes):
        ang = -math.pi / 2 + i * (2 * math.pi / n)
        cos_a, sin_a = math.cos(ang), math.sin(ang)
        spokes.append(
            f'<line x1="{cx:.1f}" y1="{cy:.1f}" '
            f'x2="{cx + radius * cos_a:.1f}" y2="{cy + radius * sin_a:.1f}" class="radar-spoke"/>'
        )

        rx, ry = cx + radius * axis.rule_norm * cos_a, cy + radius * axis.rule_norm * sin_a
        ax, ay = cx + radius * axis.alias_norm * cos_a, cy + radius * axis.alias_norm * sin_a
        rule_pts.append(f"{rx:.1f},{ry:.1f}")
        alias_pts.append(f"{ax:.1f},{ay:.1f}")

        rule_dots.append(
            f'<circle cx="{rx:.1f}" cy="{ry:.1f}" r="4.6" fill="{axis.color}" stroke="#fffcf6" stroke-width="2">'
            f'<title>{axis.label}: {axis.rule_count} verified rules</title></circle>'
        )
        alias_dots.append(
            f'<circle cx="{ax:.1f}" cy="{ay:.1f}" r="3.2" fill="#475569" stroke="#fffcf6" stroke-width="1.4">'
            f'<title>{axis.label}: {axis.alias_count} search aliases</title></circle>'
        )

        lx = cx + (radius + 22) * cos_a
        ly = cy + (radius + 20) * sin_a
        anchor = "middle" if abs(cos_a) < 0.25 else ("start" if cos_a > 0 else "end")
        dy = "-6" if sin_a < -0.55 else ("11" if sin_a > 0.55 else "0")
        labels.append(
            f'<text x="{lx:.1f}" y="{ly:.1f}" dy="{dy}" text-anchor="{anchor}" class="radar-lbl">'
            f'{axis.label}'
            f'<tspan x="{lx:.1f}" dy="13" class="radar-sub">{axis.rule_count} rules · {axis.alias_count} terms</tspan>'
            f'</text>'
        )

    return (
        '<svg class="coverage-radar-svg" viewBox="0 0 500 342" role="img" '
        'aria-label="Dual-series radar chart comparing Ward 48 verified rules and multilingual search aliases across 8 clusters">'
        '<defs>'
        '<radialGradient id="bc-radar-fill" cx="50%" cy="50%" r="55%">'
        '<stop offset="0%" stop-color="#c52e21" stop-opacity="0.24"/>'
        '<stop offset="100%" stop-color="#c52e21" stop-opacity="0.06"/>'
        '</radialGradient>'
        '</defs>'
        + "".join(rings)
        + "".join(spokes)
        + "".join(ticks)
        + f'<polygon points="{" ".join(alias_pts)}" class="radar-area-alias"/>'
        + f'<polygon points="{" ".join(rule_pts)}" class="radar-area"/>'
        + "".join(alias_dots)
        + "".join(rule_dots)
        + "".join(labels)
        + "</svg>"
    )

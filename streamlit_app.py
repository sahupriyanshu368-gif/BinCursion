from dataclasses import asdict
from functools import cache
import json
import os
from pathlib import Path

import streamlit as st

from bincursion.analytics import item_subgroup, render_radar_svg, ward48_coverage_analytics
from bincursion.catalog import catalog_for
from bincursion.civic_data import civic_payload
from bincursion.design_system import design_system_payload
from bincursion.evaluation import run_ward48_audit
from bincursion.feedback import (
    feedback_summary,
    load_reports_records,
    record_lookup_telemetry,
    submit_report,
    telemetry_summary,
    update_report_status,
    verify_steward_passcode,
)
from bincursion.i18n import i18n_payload
from bincursion.journey import journey_payload
from bincursion.locality import resolve_locality
from bincursion.lookup import response
from bincursion.quiz import build_quiz_bank
from bincursion.readiness import evaluate_readiness, readiness_payload
from bincursion.sorter import PRESET_BASKETS, sort_basket
from ui.components import catalog_view

UI = Path(__file__).parent / "ui"
st.set_page_config(page_title="BinCursion · Bhopal", page_icon=UI / "mark.svg", layout="wide")
DEV = os.getenv("BINCURSION_DEV") == "1" and st.get_option("server.address") in {
    "localhost", "127.0.0.1", "::1"
}

STREAM_META = (
    ("Wet", "wet", "Food scraps, peels and garden organics"),
    ("Dry", "dry", "Clean paper, cardboard, plastic, metal and glass"),
    ("Sanitary", "sanitary", "Wrapped diapers, pads and hygiene waste"),
    ("Special care", "special-care", "Batteries, expired medicines and domestic hazards"),
)
VALID_STREAMS = {label for label, _, _ in STREAM_META}


@cache
def _read_asset_cached(filename, mtime_ns):
    return (UI / filename).read_text(encoding="utf-8")


def asset(filename):
    path = UI / filename
    return _read_asset_cached(filename, path.stat().st_mtime_ns)


@cache
def sorter_presets_json():
    return json.dumps(list(PRESET_BASKETS), ensure_ascii=False).replace("</", "<\\/")


@cache
def journey_payload_json():
    return json.dumps(journey_payload(), ensure_ascii=False).replace("</", "<\\/")


@cache
def i18n_payload_json():
    return json.dumps(i18n_payload(), ensure_ascii=False).replace("</", "<\\/")


@cache
def readiness_payload_json():
    return json.dumps(readiness_payload(), ensure_ascii=False).replace("</", "<\\/")


@cache
def catalog_payload_json():
    catalog = catalog_for("48")
    rules = catalog.rules if catalog else ()
    payload = [
        {
            "id": rule.id,
            "item": rule.item,
            "category": rule.category,
            "group": item_subgroup(rule.category, rule.item),
            "sources": list(rule.sources),
        }
        for rule in rules
    ]
    return json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")


@cache
def civic_payload_json():
    return json.dumps(civic_payload(), ensure_ascii=False).replace("</", "<\\/")


@cache
def quiz_payload_json():
    bank = [asdict(q) for q in build_quiz_bank()]
    return json.dumps(bank, ensure_ascii=False).replace("</", "<\\/")


@cache
def eval_payload_json():
    payload = asdict(run_ward48_audit())
    snapshot = UI.parent / "evaluation" / "ward48.json"
    if snapshot.is_file():
        report = json.loads(snapshot.read_text(encoding="utf-8"))
        if report["catalog_version"] == catalog_for("48").version:
            payload["scenarios"] = report
    return json.dumps(payload)


@cache
def design_system_payload_json():
    return json.dumps(design_system_payload(), ensure_ascii=False).replace("</", "<\\/")


STREAM_IMAGES = {
    "Wet": "/app/static/bins/green.webp",
    "Dry": "/app/static/bins/blue.webp",
    "Sanitary": "/app/static/bins/red.webp",
    "Special care": "/app/static/bins/black.webp",
}

STREAM_STICKERS = {
    "Wet": (
        '<svg viewBox="0 0 32 32" aria-hidden="true">'
        '<path d="M16 5c1 5-1 10-7 16-3 3-4 4-3 5 3 2 9-1 13-6 2 3 5 5 8 4 1-1-1-4-3-6-3-3-4-8-4-13Z" '
        'fill="#facc15" stroke="#854d0e" stroke-width="1.8" stroke-linejoin="round"/>'
        '<path d="M15 5h4v3h-4Z" fill="#713f12"/></svg>'
    ),
    "Dry": (
        '<svg viewBox="0 0 32 32" aria-hidden="true">'
        '<path d="M5 12l11-5 11 5-11 5Z" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1.7" stroke-linejoin="round"/>'
        '<path d="M5 12v9l11 5 11-5v-9" fill="#60a5fa" stroke="#1d4ed8" stroke-width="1.7" stroke-linejoin="round"/>'
        '<path d="M16 17v9" stroke="#1d4ed8" stroke-width="1.6"/></svg>'
    ),
    "Sanitary": (
        '<svg viewBox="0 0 32 32" aria-hidden="true">'
        '<rect x="7" y="6" width="18" height="20" rx="5" fill="#fee2e2" stroke="#b91c1c" stroke-width="1.7"/>'
        '<path d="M16 11v10M11 16h10" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/></svg>'
    ),
    "Special care": (
        '<svg viewBox="0 0 32 32" aria-hidden="true">'
        '<rect x="12" y="4" width="8" height="3.5" rx="1.2" fill="#64748b" stroke="#1e293b" stroke-width="1.5"/>'
        '<rect x="8.5" y="7.5" width="15" height="20" rx="3" fill="#334155" stroke="#0f172a" stroke-width="1.7"/>'
        '<path d="M17.5 13l-3.5 5h2.7l-1.2 4 4-5.5h-2.8Z" fill="#fde047"/></svg>'
    ),
}


@cache
def hero_stats_html():
    analytics = ward48_coverage_analytics()
    top_count = max((s.count for s in analytics.streams), default=0)

    rows = []
    for stream in analytics.streams:
        sub_summary = " · ".join(sub.split(" & ")[0] for sub, _ in stream.top_subgroups)
        featured = ' data-featured="true"' if stream.count == top_count else ""
        rows.append(
            f'<button type="button" class="coverage-row" data-stream="{stream.key}" '
            f'data-jump-stream="{stream.label}"{featured}>'
            f'<span class="cov-visual" aria-hidden="true">'
            f'<img class="cov-bin-img" src="{stream.image}" alt="" width="321" height="520" loading="lazy">'
            f'<span class="cov-sticker">{STREAM_STICKERS[stream.label]}</span>'
            f'</span>'
            f'<span class="cov-body">'
            f'<span class="coverage-name">{stream.label}</span>'
            f'<span class="cov-nums"><b>{stream.count} items</b><span class="coverage-share">{stream.share_pct}%</span></span>'
            f'<span class="coverage-detail">{stream.detail}</span>'
            f'<span class="coverage-meter" aria-hidden="true"><i style="width:{stream.share_pct}%"></i></span>'
            f'<span class="cov-foot">'
            f'<span class="cov-sub-pill">{sub_summary}</span>'
            f'<span class="coverage-link" aria-hidden="true">Explore ↘</span>'
            f'</span>'
            f'</span>'
            f'</button>'
        )

    max_rules = max((r.rule_count for r in analytics.matrix_rows), default=1)
    bar_rows = []
    for row in sorted(analytics.matrix_rows, key=lambda r: (-r.rule_count, r.subgroup))[:8]:
        width_pct = max(14, round(100 * row.rule_count / max_rules))
        bar_rows.append(
            f'<div class="sub-bar-row" data-stream="{row.stream_key}">'
            f'<div class="sub-bar-head"><strong>{row.subgroup}</strong>'
            f'<span><b>{row.rule_count} rules</b> · {row.hindi_count} Hindi</span></div>'
            f'<div class="sub-bar-track" aria-hidden="true"><i style="width:{width_pct}%"></i></div>'
            f'</div>'
        )

    radar_svg = render_radar_svg(analytics)

    return (
        '<div class="coverage-head"><div>'
        '<span class="coverage-eyebrow">Ward 48 · Rule Distribution</span>'
        '<h2>Ward 48 catalog coverage</h2>'
        '<p>Pick any bin card to inspect its 3D model, or review how all 169 verified rules and '
        f'{analytics.total_aliases:,} multilingual search terms cover everyday Bhopal household waste.</p></div>'
        f'<div class="coverage-total"><strong>{analytics.total_rules}</strong>'
        f'<span>verified items<small>{analytics.total_hindi_aliases} Hindi terms</small></span></div></div>'
        f'<div class="coverage-list">{"".join(rows)}</div>'
        '<div class="coverage-viz-grid">'
        '<div class="viz-panel radar-panel">'
        '<div class="viz-head"><div><h3>Subgroup balance &amp; search depth</h3>'
        '<p>Comparing verified rule counts against English, Hindi and Hinglish search aliases.</p></div>'
        '<div class="radar-legend" aria-hidden="true">'
        '<span><i class="leg-rule"></i>Verified rules</span>'
        '<span><i class="leg-alias"></i>Search aliases</span>'
        '</div></div>'
        f'{radar_svg}'
        '</div>'
        '<div class="viz-panel breakdown-panel">'
        '<div class="viz-head"><div><h3>Top household clusters &amp; verification proof</h3>'
        '<p>Every rule links to official SWM Rules 2026 or Battery Rules 2022.</p></div></div>'
        '<div class="proof-strip">'
        '<div><strong>169</strong><span>Verified rules</span></div>'
        f'<div><strong>{analytics.total_aliases}</strong><span>Search terms</span></div>'
        '<div><strong>224/224</strong><span>Audit pass</span></div>'
        '<div><strong>0</strong><span>Unsafe guesses</span></div>'
        '</div>'
        f'<div class="sub-bar-list">{"".join(bar_rows)}</div>'
        '</div>'
        '</div>'
        '<p class="coverage-note">Charts reflect verified rule and alias coverage in Ward 48’s catalog '
        '(169 rules). They do not measure household waste weight or municipal tonnage.</p>'
    )


st.html("<style>" + asset("fonts.css") + "</style>")


def transition_html(mark):
    tile = (
        '<div class="bc-tile"><div class="bc-tile-mark">'
        f'{mark}<span class="bc-tile-word">BinCursion</span>'
        '<span class="bc-tile-sub">Know your bin, right at the source</span>'
        '</div></div>'
    )
    return '<div class="bc-transition" data-phase="idle" aria-hidden="true">' + (tile * 5) + '</div>'


def _screen_signature(name):
    files = ["mark.svg", "navbar.html", "footer.html", "preview.html", "tokens.css", "navbar.css", "transition.css", "toast.css", "footer.css", "motion.js", "transition.js", "toast.js", "navbar.js", name + ".html", name + ".css", name + ".js"]
    if name in {"guide", "bins"}:
        files.append("models.js")
    if name == "guide":
        files.extend(["ward.html", "lakeside.svg", "vehicle.css", "showcase.css", "sections.css", "vehicle.js", "showcase.js", "sections.js"])
    return tuple((UI / f).stat().st_mtime_ns for f in files if (UI / f).is_file())


@cache
def _build_screen(name, _sig):
    mark = asset("mark.svg")
    body = asset(name + ".html").replace("{{mark}}", mark)
    if name == "components":
        body = body.replace("{{design_system_json}}", design_system_payload_json())
        css_files = ["tokens.css", "transition.css", "components.css"]
        js_files = ["motion.js", "transition.js", "navbar.js", "components.js"]
        return st.components.v2.component(
            f"bincursion_{name}",
            html='<div class="shell">' + transition_html(mark) + body + "</div>",
            css="\n".join(asset(file) for file in css_files),
            js="\n".join(asset(file) for file in js_files),
        )
    header = asset("navbar.html").replace("{{mark}}", mark)
    footer = asset("footer.html").replace("{{mark}}", mark)
    css_files = ["tokens.css", "navbar.css", "transition.css", "toast.css", name + ".css"]
    js_files = ["motion.js", "transition.js", "toast.js", "navbar.js"]
    if name == "not_found":
        js_files.append("not_found.js")
    else:
        js_files.append(name + ".js")
    if name in {"guide", "bins"}:
        js_files.append("models.js")
    if name == "guide":
        context = asset("ward.html")
        body = (
            body.replace("{{hero_stats}}", hero_stats_html())
            .replace("{{lakeside}}", asset("lakeside.svg"))
            .replace("{{catalog_json}}", catalog_payload_json())
            .replace("{{civic_json}}", civic_payload_json())
        )
        css_files.extend(["vehicle.css", "showcase.css", "sections.css"])
        js_files.extend(["vehicle.js", "showcase.js", "sections.js"])
    elif name == "bins":
        context = '<a class="mode bins-back" href="/" target="_self">← Back to guide</a>'
        body = body.replace("{{catalog_json}}", catalog_payload_json())
    elif name == "sorter":
        context = '<a class="mode bins-back" href="/" target="_self">← Back to guide</a>'
        body = body.replace("{{sorter_presets_json}}", sorter_presets_json())
    elif name == "journey":
        context = '<a class="mode bins-back" href="/" target="_self">← Back to guide</a>'
        body = body.replace("{{journey_json}}", journey_payload_json())
    elif name == "quiz":
        context = '<a class="mode bins-back" href="/" target="_self">← Back to guide</a>'
        body = body.replace("{{quiz_json}}", quiz_payload_json())
    elif name == "schemes":
        context = '<a class="mode bins-back" href="/" target="_self">← Back to guide</a>'
        body = body.replace("{{civic_json}}", civic_payload_json()).replace("{{readiness_json}}", readiness_payload_json())
    elif name in {"rankings", "map"}:
        context = '<a class="mode bins-back" href="/" target="_self">← Back to guide</a>'
        body = body.replace("{{civic_json}}", civic_payload_json())
    elif name == "articles":
        context = '<a class="mode bins-back" href="/" target="_self">← Back to guide</a>'
        body = body.replace("{{civic_json}}", civic_payload_json()).replace("{{eval_json}}", eval_payload_json())
    else:
        context = '<a class="mode bins-back" href="/" target="_self">← Back to guide</a>'
    css_files.append("footer.css")
    launcher = asset("preview.html")
    i18n_tag = f'<script type="application/json" id="i18n-data">{i18n_payload_json()}</script>'
    return st.components.v2.component(
        f"bincursion_{name}",
        html='<div class="shell">' + transition_html(mark) + header.replace("{{context}}", context) + body + footer + launcher + i18n_tag + "</div>",
        css="\n".join(asset(file) for file in css_files),
        js="\n".join(asset(file) for file in js_files),
    )


def screen(name):
    return _build_screen(name, _screen_signature(name))


def sorter_response(event):
    if not isinstance(event, dict) or "text" not in event:
        return {}
    return {
        "seq": event.get("seq"),
        "result": sort_basket(event.get("text")),
    }


def map_response(event):
    if not isinstance(event, dict) or "query" not in event:
        return {}
    resolved = resolve_locality(event.get("query"))
    return {
        "seq": event.get("seq"),
        "resolution": {
            "status": resolved.status,
            "ward": resolved.ward,
            "label": resolved.label,
            "message": resolved.message,
            "candidates": list(resolved.candidates),
        },
    }


def schemes_response(event, *, session=None, db_path=None):
    store = session if session is not None else st.session_state
    db_kwargs = {"db_path": db_path} if db_path is not None else {}
    authorized = bool(store.get("steward_authorized"))
    status_filter = store.get("steward_filter", "all")
    result = {
        "summary": feedback_summary(**db_kwargs),
        "steward": {"authorized": authorized, "filter": status_filter},
    }
    if isinstance(event, dict):
        action = event.get("action")
        if "seq" in event:
            result["seq"] = event.get("seq")
        if action == "steward_auth":
            if verify_steward_passcode(event.get("passcode")):
                store["steward_authorized"] = True
                authorized = True
                result["steward"]["authorized"] = True
                result["steward"]["message"] = "Steward review queue unlocked."
            else:
                store["steward_authorized"] = False
                authorized = False
                result["steward"]["authorized"] = False
                result["steward"]["error"] = "Passcode not recognised. Check BINCURSION_STEWARD_CODE."
        elif action == "steward_lock":
            store["steward_authorized"] = False
            authorized = False
            result["steward"]["authorized"] = False
            result["steward"]["message"] = "Steward review queue locked."
        elif action == "steward_filter" and authorized:
            requested = event.get("status", "all")
            status_filter = requested if requested in {"all", "open", "reviewed", "resolved"} else "all"
            store["steward_filter"] = status_filter
            result["steward"]["filter"] = status_filter
        elif action == "steward_update" and authorized:
            try:
                updated = update_report_status(
                    int(event.get("report_id")),
                    event.get("status"),
                    resolution_note=event.get("resolution_note", ""),
                    **db_kwargs,
                )
                result["steward"]["updated"] = updated
                result["steward"]["message"] = (
                    f"Report #{int(event.get('report_id'))} updated to {event.get('status')}."
                    if updated
                    else "Report not found."
                )
            except (TypeError, ValueError):
                result["steward"]["error"] = "Could not update report status."
        elif action == "evaluate_readiness":
            result["readiness"] = evaluate_readiness(event.get("answers"))
        elif event.get("report_type"):
            try:
                record = submit_report(
                    ward=event.get("ward", "48"),
                    report_type=event.get("report_type"),
                    reason=event.get("reason", "recurring_missort"),
                    rule_id=event.get("rule_id", "UNSPECIFIED"),
                    stream=event.get("stream", "Unknown"),
                    note=event.get("note", ""),
                    **db_kwargs,
                )
                result["submitted"] = record
            except ValueError:
                pass
    result["summary"] = feedback_summary(**db_kwargs)
    if authorized:
        active_status = None if status_filter == "all" else status_filter
        result["steward"]["reports"] = load_reports_records(status=active_status, **db_kwargs)
        result["steward"]["telemetry"] = telemetry_summary(**db_kwargs)
    return result


def _record_resident_telemetry(event, reply):
    if not isinstance(event, dict) or not isinstance(reply, dict):
        return
    seq = event.get("seq")
    if seq is None or st.session_state.get("_last_telemetry_seq") == seq:
        return
    st.session_state["_last_telemetry_seq"] = seq
    if reply.get("rule"):
        record_lookup_telemetry(
            ward=event.get("ward", "48"),
            outcome="resolved",
            stream=reply["rule"].get("category", "Unknown"),
            catalog_version=reply.get("version") or "ward48-v2",
        )
    elif reply.get("prompt"):
        record_lookup_telemetry(
            ward=event.get("ward", "48"),
            outcome="condition_check",
            stream="Unknown",
            catalog_version=reply.get("version") or "ward48-v2",
        )
    elif reply.get("status") == "unknown":
        kind = (reply.get("guidance") or {}).get("kind", "")
        outcome = "unknown_contaminated" if kind == "contaminated" else "unknown_unlisted"
        record_lookup_telemetry(
            ward=event.get("ward", "48"),
            outcome=outcome,
            stream="Unknown",
            catalog_version=reply.get("version") or "ward48-v2",
        )
    elif reply.get("status") == "other_ward":
        record_lookup_telemetry(
            ward=event.get("ward", "other"),
            outcome="other_ward",
            stream="Unknown",
            catalog_version="ward48-v2",
        )


def update(key):
    event = st.session_state[key].event
    if isinstance(event, dict):
        st.session_state[key + "_event"] = event


@st.fragment
def resident():
    event = st.session_state.get("resident_event")
    reply = response(event)
    _record_resident_telemetry(event, reply)
    screen("guide")(key="resident", data=reply,
                    on_event_change=lambda: update("resident"))


@st.fragment
def bins_page():
    raw_stream = st.query_params.get("stream", "Wet")
    stream = raw_stream if raw_stream in VALID_STREAMS else "Wet"
    screen("bins")(key="bins_page", data={"stream": stream})


@st.fragment
def rankings_page():
    screen("rankings")(key="rankings_page")


@st.fragment
def map_page():
    screen("map")(key="map_page", data=map_response(st.session_state.get("map_page_event")),
                  on_event_change=lambda: update("map_page"))


@st.fragment
def schemes_page():
    screen("schemes")(key="schemes_page", data=schemes_response(st.session_state.get("schemes_page_event")),
                      on_event_change=lambda: update("schemes_page"))


@st.fragment
def articles_page():
    screen("articles")(key="articles_page")


@st.fragment
def component_page():
    screen("components")(key="explorer", data=catalog_view(st.session_state.get("explorer_event", {})),
                         on_event_change=lambda: update("explorer"))


@st.fragment
def sorter_page():
    screen("sorter")(key="sorter_page", data=sorter_response(st.session_state.get("sorter_page_event")),
                     on_event_change=lambda: update("sorter_page"))


@st.fragment
def journey_page():
    screen("journey")(key="journey_page")


@st.fragment
def quiz_page():
    screen("quiz")(key="quiz_page")


@st.fragment
def not_found_page():
    screen("not_found")(key="not_found_page")


pages = [
    st.Page(resident, title="BinCursion · Bhopal", default=True),
    st.Page(bins_page, title="3D Bins & Categories · BinCursion", url_path="bins"),
    st.Page(sorter_page, title="Kitchen Basket Sorter · BinCursion", url_path="sorter"),
    st.Page(journey_page, title="Bhopal Waste Journey & Impact · BinCursion", url_path="journey"),
    st.Page(quiz_page, title="Ward 48 Sorting Quiz · BinCursion", url_path="quiz"),
    st.Page(rankings_page, title="Swachh Survekshan Rankings · BinCursion", url_path="rankings"),
    st.Page(map_page, title="Bhopal Ward Map · BinCursion", url_path="map"),
    st.Page(schemes_page, title="Government Schemes & Feedback · BinCursion", url_path="schemes"),
    st.Page(articles_page, title="Field Guides & 11-Site Audit · BinCursion", url_path="articles"),
    st.Page(component_page, title="Components · BinCursion", url_path="component"),
    st.Page(not_found_page, title="404 Page Not Found · BinCursion", url_path="404"),
]
page = st.navigation(pages, position="hidden")
page.run()

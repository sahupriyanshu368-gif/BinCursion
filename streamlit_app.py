import json
import os
from collections import Counter
from dataclasses import asdict
from pathlib import Path

import streamlit as st

from bincursion.catalog import catalog_for
from bincursion.civic_data import civic_payload
from bincursion.design_system import design_system_payload
from bincursion.evaluation import run_ward48_audit
from bincursion.feedback import (
    feedback_summary,
    load_reports_records,
    submit_report,
    update_report_status,
    verify_steward_passcode,
)
from bincursion.locality import resolve_locality
from bincursion.lookup import response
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


def asset(filename):
    return (UI / filename).read_text(encoding="utf-8")


def item_subgroup(category, item):
    text = item.lower()
    core = text.split(" without ")[0].split(" with no ")[0]
    if category == "Wet":
        if any(word in text for word in ("tea", "coffee", "flower")):
            return "Tea, coffee & flowers"
        if any(word in text for word in ("peel", "rind", "core", "skin", "pod", "trimming", "leaves", "stem", "tops", "husk", "seed")):
            return "Fruit & vegetable peels"
        return "Cooked leftovers & kitchen"
    if category == "Dry":
        if any(word in core for word in ("newspaper", "magazine", "paper", "notebook", "envelope", "box", "carton", "cardboard")):
            return "Paper & cardboard"
        if any(word in core for word in ("glass", "metal", "aluminum", "steel", "jar", "can", "spoon", "plate", "pot")):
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


def civic_payload_json():
    return json.dumps(civic_payload(), ensure_ascii=False).replace("</", "<\\/")


def eval_payload_json():
    payload = asdict(run_ward48_audit())
    snapshot = UI.parent / "evaluation" / "ward48.json"
    if snapshot.is_file():
        report = json.loads(snapshot.read_text(encoding="utf-8"))
        if report["catalog_version"] == catalog_for("48").version:
            payload["scenarios"] = report
    return json.dumps(payload)


def design_system_payload_json():
    return json.dumps(design_system_payload(), ensure_ascii=False).replace("</", "<\\/")


def hero_stats_html():
    catalog = catalog_for("48")
    rules = catalog.rules if catalog else ()
    total = len(rules)
    counts = Counter(rule.category for rule in rules)
    rows = []
    for label, key, detail in STREAM_META:
        count = counts[label]
        pct = round(100 * count / total) if total else 0
        rows.append(
            f'<button type="button" class="coverage-row" data-stream="{key}" data-jump-stream="{label}">'
            f'<span class="coverage-name">{label}</span><span class="coverage-detail">{detail}</span>'
            f'<span class="coverage-meter" aria-hidden="true"><i style="width:{pct}%"></i></span>'
            f'<b>{count} items</b><span class="coverage-share">{pct}%</span>'
            '<span class="coverage-link" aria-hidden="true">↘</span></button>'
        )
    return (
        '<div class="coverage-head"><div><h2>Ward 48 catalog coverage</h2>'
        '<p>Choose a bin to see which items belong in it.</p></div>'
        f'<div class="coverage-total"><strong>{total}</strong> verified items</div></div>'
        f'<div class="coverage-list">{"".join(rows)}</div>'
        '<p class="coverage-note">Percentages show each category’s share of the catalog. '
        'They don’t measure how much waste Ward 48 produces.</p>'
    )


st.html(UI / "fonts.css")


def transition_html(mark):
    tile = (
        '<div class="bc-tile"><div class="bc-tile-mark">'
        f'{mark}<span class="bc-tile-word">BinCursion</span>'
        '<span class="bc-tile-sub">Know your bin, right at the source</span>'
        '</div></div>'
    )
    return '<div class="bc-transition" data-phase="idle" aria-hidden="true">' + (tile * 5) + '</div>'


def screen(name):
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
    css_files = ["tokens.css", "navbar.css", "transition.css", name + ".css"]
    js_files = ["motion.js", "transition.js", "navbar.js", name + ".js"]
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
    elif name in {"rankings", "map", "schemes"}:
        context = '<a class="mode bins-back" href="/" target="_self">← Back to guide</a>'
        body = body.replace("{{civic_json}}", civic_payload_json())
    elif name == "articles":
        context = '<a class="mode bins-back" href="/" target="_self">← Back to guide</a>'
        body = body.replace("{{civic_json}}", civic_payload_json()).replace("{{eval_json}}", eval_payload_json())
    else:
        context = '<a class="mode bins-back" href="/" target="_self">← Back to guide</a>'
    css_files.append("footer.css")
    launcher = asset("preview.html")
    return st.components.v2.component(
        f"bincursion_{name}",
        html='<div class="shell">' + transition_html(mark) + header.replace("{{context}}", context) + body + footer + launcher + "</div>",
        css="\n".join(asset(file) for file in css_files),
        js="\n".join(asset(file) for file in js_files),
    )


guide = screen("guide")
bins_view = screen("bins")
rankings_view = screen("rankings")
map_view = screen("map")
schemes_view = screen("schemes")
articles_view = screen("articles")
explorer = screen("components")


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
    return result


def update(key):
    event = st.session_state[key].event
    if isinstance(event, dict):
        st.session_state[key + "_event"] = event


@st.fragment
def resident():
    guide(key="resident", data=response(st.session_state.get("resident_event")),
          on_event_change=lambda: update("resident"))


@st.fragment
def bins_page():
    raw_stream = st.query_params.get("stream", "Wet")
    stream = raw_stream if raw_stream in VALID_STREAMS else "Wet"
    bins_view(key="bins_page", data={"stream": stream})


@st.fragment
def rankings_page():
    rankings_view(key="rankings_page")


@st.fragment
def map_page():
    map_view(key="map_page", data=map_response(st.session_state.get("map_page_event")),
             on_event_change=lambda: update("map_page"))


@st.fragment
def schemes_page():
    schemes_view(key="schemes_page", data=schemes_response(st.session_state.get("schemes_page_event")),
                 on_event_change=lambda: update("schemes_page"))


@st.fragment
def articles_page():
    articles_view(key="articles_page")


@st.fragment
def component_page():
    explorer(key="explorer", data=catalog_view(st.session_state.get("explorer_event", {})),
             on_event_change=lambda: update("explorer"))


pages = [
    st.Page(resident, title="BinCursion · Bhopal", default=True),
    st.Page(bins_page, title="3D Bins & Categories · BinCursion", url_path="bins"),
    st.Page(rankings_page, title="Swachh Survekshan Rankings · BinCursion", url_path="rankings"),
    st.Page(map_page, title="Bhopal Ward Map · BinCursion", url_path="map"),
    st.Page(schemes_page, title="Government Schemes & Feedback · BinCursion", url_path="schemes"),
    st.Page(articles_page, title="Field Guides & 11-Site Audit · BinCursion", url_path="articles"),
    st.Page(component_page, title="Components · BinCursion", url_path="component"),
]
page = st.navigation(pages, position="hidden")
page.run()

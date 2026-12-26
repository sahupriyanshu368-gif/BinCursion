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
from bincursion.feedback import feedback_summary, submit_report
from bincursion.locality import confirm_ward, resolve_locality
from bincursion.matcher import suggest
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
    if category == "Wet":
        if any(word in text for word in ("peel", "rind", "core", "skin", "pod")):
            return "Fruit & vegetable peels"
        if any(word in text for word in ("tea", "coffee", "flower")):
            return "Tea, coffee & flowers"
        return "Cooked leftovers & kitchen"
    if category == "Dry":
        if any(word in text for word in ("newspaper", "magazine", "paper", "notebook", "envelope", "box", "carton")):
            return "Paper & cardboard"
        if any(word in text for word in ("glass", "metal", "aluminum", "steel", "jar", "can", "cap", "spoon")):
            return "Glass & metal"
        return "Plastics & packaging"
    if category == "Sanitary":
        if "diaper" in text:
            return "Diapers"
        return "Menstrual & hygiene"
    if "battery" in text:
        return "Batteries"
    if any(word in text for word in ("bulb", "tube")):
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
    return json.dumps(asdict(run_ward48_audit()), ensure_ascii=False).replace("</", "<\\/")


def design_system_payload_json():
    return json.dumps(design_system_payload(), ensure_ascii=False).replace("</", "<\\/")


def hero_stats_html():
    catalog = catalog_for("48")
    rules = catalog.rules if catalog else ()
    total = len(rules)
    counts = Counter(rule.category for rule in rules)
    segments = []
    cards = []
    for label, key, detail in STREAM_META:
        count = counts.get(label, 0)
        pct = round((count / total) * 100) if total else 0
        segments.append(
            f'<span class="stat-seg" data-stream="{key}" style="flex:{count or 1}" '
            f'title="{label}: {count} items ({pct}%)"></span>'
        )
        cards.append(
            f'<button type="button" class="stat-card" data-stream="{key}" data-jump-stream="{label}">'
            f'<div class="stat-top"><span class="stat-dot" aria-hidden="true"></span>'
            f'<span class="stat-name">{label}</span>'
            f'<span class="stat-pct">{pct}%</span></div>'
            f'<div class="stat-value">{count} <small>rules</small></div>'
            f'<p class="stat-desc">{detail}</p>'
            f'</button>'
        )
    return (
        '<div class="analytics-head">'
        '<div><h2>Ward 48 catalog coverage</h2>'
        '<p>Real distribution across verified Solid Waste Management Rules, 2026 and Battery Rules, 2022 entries.</p></div>'
        f'<div class="analytics-total"><strong>{total}</strong><span>verified items</span></div>'
        '</div>'
        f'<div class="stat-bar" role="img" aria-label="Verified catalog breakdown across four waste streams">{"".join(segments)}</div>'
        f'<div class="stat-grid">{"".join(cards)}</div>'
        '<p class="analytics-note">Counts reflect verified Ward 48 catalog entries. Select any stream card to inspect its breakdown below.</p>'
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
        js_files = ["transition.js", "navbar.js", "components.js"]
        return st.components.v2.component(
            f"bincursion_{name}",
            html='<div class="shell">' + transition_html(mark) + body + "</div>",
            css="\n".join(asset(file) for file in css_files),
            js="\n".join(asset(file) for file in js_files),
        )
    header = asset("navbar.html").replace("{{mark}}", mark)
    footer = asset("footer.html").replace("{{mark}}", mark)
    css_files = ["tokens.css", "navbar.css", "transition.css", name + ".css"]
    js_files = ["transition.js", "navbar.js", name + ".js"]
    if name == "guide":
        context = asset("ward.html")
        body = (
            body.replace("{{hero_stats}}", hero_stats_html())
            .replace("{{catalog_json}}", catalog_payload_json())
            .replace("{{civic_json}}", civic_payload_json())
        )
        css_files.append("sections.css")
        js_files.append("sections.js")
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


def response(event):
    if not isinstance(event, dict):
        return {}
    ward = event.get("ward")
    coverage = confirm_ward(ward)
    result = {"seq": event.get("seq"), "coverage": coverage}
    if coverage != "confirmed":
        return result
    matches = suggest(ward, event.get("query", ""))
    selected = next((rule for rule in matches if rule.id == event.get("id")), None)
    if selected and event.get("confirmed") is True:
        result.update(item=selected.item, category=selected.category, sources=selected.sources)
    else:
        result["matches"] = [{"id": rule.id, "item": rule.item} for rule in matches]
    return result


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


def schemes_response(event):
    result = {"summary": feedback_summary()}
    if not isinstance(event, dict) or not event.get("report_type"):
        return result
    try:
        record = submit_report(
            ward=event.get("ward", "48"),
            report_type=event.get("report_type"),
            reason=event.get("reason", "recurring_missort"),
            rule_id=event.get("rule_id", "UNSPECIFIED"),
            stream=event.get("stream", "Unknown"),
            note=event.get("note", ""),
        )
        result["seq"] = event.get("seq")
        result["submitted"] = record
        result["summary"] = feedback_summary()
    except ValueError:
        pass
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

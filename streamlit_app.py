from dataclasses import asdict
from functools import cache
import json
import os
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit

import streamlit as st
from starlette.middleware import Middleware
from starlette.responses import RedirectResponse

from bincursion.analytics import item_subgroup, render_radar_svg, ward48_coverage_analytics
from bincursion.catalog import catalog_for
from bincursion.civic_data import civic_payload
from bincursion.design_system import design_system_payload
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
from bincursion.journey import handover_draft, journey_payload
from bincursion.locality import resolve_locality
from bincursion.lookup import response
from bincursion.matcher import ALIASES
from bincursion.notifications import RECIPIENT, notify_report
from bincursion.quiz import build_quiz_bank
from bincursion.readiness import evaluate_readiness, readiness_payload
from bincursion.sorter import PREP_HI, PRESET_BASKETS, sort_basket
from ui.components import catalog_view

UI = Path(__file__).parent / "ui"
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


_ITEM_IMAGE_OVERRIDES = {
    "BC-W001": "banana-peel",
    "BC-W050": "banana-peel",
    "BC-W002": "orange-peel",
    "BC-W003": "orange-peel",
    "BC-W013": "orange-peel",
    "BC-W036": "tea-leaves",
    "BC-W037": "tea-leaves",
    "BC-W004": "fruit-peels",
    "BC-W005": "fruit-peels",
    "BC-W006": "fruit-peels",
    "BC-W007": "fruit-peels",
    "BC-W008": "fruit-peels",
    "BC-W012": "fruit-peels",
    "BC-W009": "apple-core",
    "BC-W010": "apple-core",
    "BC-W011": "apple-core",
    "BC-W055": "flowers",
    "BC-W056": "flowers",
    "BC-W040": "roti-bread",
    "BC-W041": "roti-bread",
    "BC-W042": "roti-bread",
    "BC-W053": "roti-bread",
    "BC-W054": "roti-bread",
    "BC-W021": "veg-stems",
    "BC-W022": "veg-stems",
    "BC-W023": "veg-stems",
    "BC-W024": "veg-stems",
    "BC-W025": "veg-stems",
    "BC-W026": "veg-stems",
    "BC-W027": "veg-stems",
    "BC-W028": "veg-stems",
    "BC-W034": "veg-stems",
    "BC-W035": "veg-stems",
    "BC-W051": "veg-stems",
    "BC-W077": "newspaper",
    "BC-W078": "plastic-bottle",
    "BC-W079": "plastic-bottle",
    "BC-W080": "plastic-bottle",
    "BC-W081": "plastic-bottle",
    "BC-W082": "plastic-bottle",
    "BC-W083": "plastic-bottle",
    "BC-W088": "plastic-bottle",
    "BC-W093": "plastic-wrap",
    "BC-W094": "plastic-wrap",
    "BC-W095": "plastic-wrap",
    "BC-W096": "plastic-wrap",
    "BC-W097": "plastic-tub",
    "BC-W116": "plastic-wrap",
    "BC-W117": "wrapped-diaper",
    "BC-W118": "wrapped-diaper",
    "BC-W119": "wrapped-diaper",
    "BC-W130": "wrapped-diaper",
}


def item_image_slug(rule_id: str, category: str, item: str) -> str:
    """Return the matched studio cutout filename stem in static/items/ for any rule."""
    if rule_id in _ITEM_IMAGE_OVERRIDES:
        return _ITEM_IMAGE_OVERRIDES[rule_id]
    text = item.lower()
    if category == "Wet":
        if any(w in text for w in ("leftover", "spoiled", "rice", "dal", "poha", "upma", "idli", "sabzi", "chickpea", "khichdi", "mashed", "paneer")):
            return "cooked-food"
        return "veg-peels"
    if category == "Dry":
        if any(w in text for w in ("box", "carton", "cardboard", "divider", "sleeve")):
            return "cardboard"
        if any(w in text for w in ("newspaper", "magazine", "paper", "notebook", "envelope", "flyer", "worksheet", "gift wrap", "calendar", "index card")):
            return "newspaper"
        if any(w in text for w in ("glass", "jar", "tumbler")):
            return "glass-jars"
        if any(w in text for w in ("metal", "aluminum", "aluminium", "steel", "tin", "foil", "spoon", "plate", "pot")):
            return "metal-cans"
        return "plastic-tub"
    if category == "Sanitary":
        return "wrapped-sanitary"
    if "battery" in text or "cell" in text:
        return "batteries"
    if any(w in text for w in ("cfl", "fluorescent", "tube", "bulb", "lamp")):
        return "cfl-bulbs"
    if any(w in text for w in ("paint", "pesticide")):
        return "paint-pesticide"
    if any(w in text for w in ("thermometer", "needle", "syringe", "sharps", "gauze")):
        return "sharps-medical"
    return "medicines"


@cache
def catalog_payload_json():
    catalog = catalog_for("48")
    rules = catalog.rules if catalog else ()
    hindi = {q.rule_id: q.hindi_hint for q in build_quiz_bank() if q.rule_id}
    payload = [
        {
            "hi": hindi[rule.id],
            "id": rule.id,
            "item": rule.item,
            "category": rule.category,
            "group": item_subgroup(rule.category, rule.item),
            "aliases": ALIASES.get(rule.id.removeprefix("BC-W"), ""),
            "img": f"/app/static/items/{item_image_slug(rule.id, rule.category, rule.item)}.webp",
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
def design_system_payload_json():
    return json.dumps(design_system_payload(), ensure_ascii=False).replace("</", "<\\/")


HOME_SETUP = {
    "wet": (
        "Keep the green bin near the kitchen counter",
        "Put fruit peels, loose tea leaves and leftover food here. Remove wrappers and drain excess liquid first.",
        "Green bin tucked under a kitchen counter between wooden cabinets",
    ),
    "dry": (
        "Choose a sheltered balcony corner",
        "Empty bottles and let them dry. Flatten clean cardboard and keep it away from rain and food spills.",
        "Blue wheeled bin beside flattened cardboard on a covered balcony",
    ),
    "sanitary": (
        "Keep wrapping paper near the bathroom bin",
        "Wrap used pads and diapers securely before putting them in a separate covered bin. Keep them apart from recyclables.",
        "Small red bin beside a washbasin and a stool with folded paper",
    ),
    "special-care": (
        "Set aside a dry shelf for spent batteries",
        "Keep spent batteries separate from household waste and out of children’s reach. Verify the collection point before handover.",
        "Compact black bin beside a closed battery box on a dry shelf",
    ),
}


@cache
def hero_stats_html():
    analytics = ward48_coverage_analytics()
    controls = []
    panels = []
    stream_i18n = {
        "wet": ("footer.wet", "home.setup_wet_title", "home.setup_wet_body", "home.setup_wet_cta"),
        "dry": ("footer.dry", "home.setup_dry_title", "home.setup_dry_body", "home.setup_dry_cta"),
        "sanitary": ("footer.sanitary", "home.setup_sanitary_title", "home.setup_sanitary_body", "home.setup_sanitary_cta"),
        "special-care": ("footer.special", "home.setup_special_title", "home.setup_special_body", "home.setup_special_cta"),
    }
    for index, stream in enumerate(analytics.streams):
        title, action, alt = HOME_SETUP[stream.key]
        tab_k, title_k, body_k, cta_k = stream_i18n[stream.key]
        selected = "true" if index == 0 else "false"
        hidden = "" if index == 0 else " hidden"
        controls.append(
            f'<button type="button" data-setup="{stream.key}" aria-pressed="{selected}" '
            f'aria-controls="setup-{stream.key}" data-i18n="{tab_k}">{stream.label}</button>'
        )
        panels.append(
            f'<div class="setup-step" id="setup-{stream.key}"{hidden}>'
            f'<img src="/app/static/home/{stream.key}.webp" width="1152" height="648" '
            f'alt="{alt}" loading="lazy" decoding="async">'
            f'<h3 data-i18n="{title_k}">{title}</h3><p data-i18n="{body_k}">{action}</p>'
            f'<button type="button" class="setup-jump" data-jump-stream="{stream.label}" data-i18n="{cta_k}">'
            f'Explore the {stream.label.lower()} bin in 3D ↓</button></div>'
        )

    return (
        '<div class="coverage-viz-grid">'
        '<div class="radar-panel">'
        '<h2 data-i18n="home.cov_title">Item coverage</h2>'
        f'<p data-i18n="home.cov_sub">Search <strong>{analytics.total_rules}</strong> verified items using '
        f'{analytics.total_aliases:,} terms in English, Hindi and Hinglish.</p>'
        '<div class="radar-legend">'
        '<span><i class="leg-rule"></i><span data-i18n="home.cov_leg_rule">Verified rules</span></span>'
        '<span><i class="leg-alias"></i><span data-i18n="home.cov_leg_alias">Search terms</span></span></div>'
        f'{render_radar_svg(analytics)}'
        '<p class="coverage-note" data-i18n="home.cov_note">Each line uses its own scale. The labels show exact counts for eight common groups.</p>'
        '</div>'
        '<div class="setup-guide"><h2 data-i18n="home.setup_title">Set up your bins at home</h2>'
        f'<div class="setup-options" role="group" aria-label="Waste stream">{"".join(controls)}</div>'
        f'<div aria-live="polite">{"".join(panels)}</div>'
        '</div></div>'
    )


def loader_mark(mark):
    return f'<div class="bc-tile-mark" aria-label="BinCursion">{mark}</div>'


def transition_html(mark):
    tile = '<div class="bc-tile">' + loader_mark(mark) + '</div>'
    return '<div class="bc-transition" data-phase="splash" aria-hidden="true">' + tile * 5 + '</div>'


def with_startup_cover(document: bytes, *, home=False) -> bytes:
    """Paint the same mark before Streamlit opens its socket and mounts the component."""
    cover = (
        f'<style>{asset("transition.css")}</style>'
        f'<div id="bc-boot" aria-hidden="true">{loader_mark(asset("mark.svg"))}'
        '<span class="bc-start-line"></span></div>'
        '<script>(function(){var b=document.getElementById("bc-boot");if(!b)return;'
        'var done=false;try{done=sessionStorage.getItem("bc-splash-done")==="1"}catch{}'
        'if(done||document.referrer.startsWith(location.origin+"/")){b.classList.add("bc-internal")}'
        'else{b.classList.add("bc-first-splash")}'
        'try{if(localStorage.getItem("bc-full-motion")!=="0")b.classList.add("bc-full-motion")}catch{}})()</script>'
    )
    if home:
        document = document.replace(
            b"</head>", b'<link rel="modulepreload" href="/app/static/vendor/three-0.170.0.min.js"></head>', 1
        )
    document = document.replace(b"<head>", b'<head><style>html,body{background:#f3f0e9;color-scheme:light}@view-transition{navigation:auto}::view-transition-group(root){animation-duration:0s}</style>', 1)
    return document.replace(b"<body>", b"<body>" + cover.encode(), 1)


def _screen_signature(name):
    files = ["mark.svg", "navbar.html", "ward.html", "footer.html", "preview.html", "tokens.css", "navbar.css", "transition.css", "toast.css", "footer.css", "motion.js", "transition.js", "toast.js", "navbar.js", name + ".html", name + ".css", name + ".js"]
    if name in {"guide", "bins", "journey", "not_found"}:
        files.append("models.js")
    if name in {"journey", "not_found"}:
        files.append("vehicle.js")
    if name == "guide":
        files.extend(["lakeside.svg", "india_map.svg", "vehicle.css", "showcase.css", "sections.css", "vehicle.js", "showcase.js", "sections.js"])
    if name == "rankings":
        files.append("india_map.svg")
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
    examples = [(q.expected, q.prompt, q.hindi_hint) for q in build_quiz_bank() if q.expected != "Unknown"]
    example_json = json.dumps(examples, ensure_ascii=False).replace("</", "<\\/")
    footer += f'<script type="application/json" id="sorting-examples">{example_json}</script>'
    css_files = ["tokens.css", "navbar.css", "transition.css", "toast.css", name + ".css"]
    js_files = ["motion.js", "transition.js", "toast.js", "navbar.js"]
    js_files.append(name + ".js")
    if name == "not_found":
        js_files.append("vehicle.js")
    if name in {"guide", "bins", "journey", "not_found"}:
        js_files.append("models.js")
    context = asset("ward.html")
    if name == "guide":
        prep_json = json.dumps(PREP_HI, ensure_ascii=False).replace("</", "<\\/")
        body += f'<script id="prep-hi" type="application/json">{prep_json}</script>'
        body = (
            body.replace("{{hero_stats}}", hero_stats_html())
            .replace("{{lakeside}}", asset("lakeside.svg"))
            .replace("{{india_map}}", asset("india_map.svg"))
            .replace("{{catalog_json}}", catalog_payload_json())
            .replace("{{civic_json}}", civic_payload_json())
        )
        css_files.extend(["vehicle.css", "showcase.css", "sections.css"])
        js_files.extend(["vehicle.js", "showcase.js", "sections.js"])
    elif name == "bins":
        body = body.replace("{{catalog_json}}", catalog_payload_json())
    elif name == "sorter":
        body = body.replace("{{sorter_presets_json}}", sorter_presets_json())
    elif name == "journey":
        js_files.append("vehicle.js")
        body = body.replace("{{journey_json}}", journey_payload_json())
    elif name == "quiz":
        body = body.replace("{{quiz_json}}", quiz_payload_json())
    elif name == "schemes":
        body = body.replace("{{civic_json}}", civic_payload_json()).replace("{{readiness_json}}", readiness_payload_json())
    elif name == "rankings":
        body = body.replace("{{civic_json}}", civic_payload_json()).replace("{{india_map}}", asset("india_map.svg"))
    elif name == "map":
        body = body.replace("{{civic_json}}", civic_payload_json())
    elif name == "field_guide":
        guides = json.dumps(civic_payload()["articles"], ensure_ascii=False)
        body = body.replace("{{guides_json}}", guides.replace("</", "<\\/"))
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
                result["steward"]["error"] = "Passcode not recognised. Check it and try again."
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
                if db_path is None:
                    result["notification"] = notify_report(record, event)
                    result["recipient"] = RECIPIENT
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
    raw_stream = st.query_params.get("stream", "")
    stream = raw_stream if raw_stream in VALID_STREAMS else ""
    raw_q = (st.query_params.get("q", "") or "")[:60]
    screen("bins")(key="bins_page", data={"stream": stream, "q": raw_q})


@st.fragment
def rankings_page():
    screen("rankings")(key="rankings_page")


@st.fragment
def map_page():
    screen("map")(key="map_page", data=map_response(st.session_state.get("map_page_event")),
                  on_event_change=lambda: update("map_page"))


@st.fragment
def schemes_page():
    data = schemes_response(st.session_state.get("schemes_page_event"))
    issue = st.query_params.get("issue")
    data["handover_draft"] = handover_draft(issue)
    data["missing_item"] = issue == "missing-item"
    screen("schemes")(key="schemes_page", data=data,
                      on_event_change=lambda: update("schemes_page"))


@st.fragment
def field_guide_page():
    screen("field_guide")(key="field_guide_page")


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
def routine_page():
    screen("routine")(key="routine_page")


@st.fragment
def quiz_page():
    screen("quiz")(key="quiz_page")


@st.fragment
def not_found_page():
    screen("not_found")(key="not_found_page")


ROUTES = {
    "": (resident, "BinCursion · Bhopal"),
    "bins": (bins_page, "3D Bins & Categories · BinCursion"),
    "sorter": (sorter_page, "Kitchen Basket Sorter · BinCursion"),
    "journey": (journey_page, "Bhopal Waste Journey & Impact · BinCursion"),
    "routine": (routine_page, "Daily Sorting Routine · BinCursion"),
    "quiz": (quiz_page, "Sorting Quiz · BinCursion"),
    "rankings": (rankings_page, "Swachh Survekshan Rankings · BinCursion"),
    "map": (map_page, "Bhopal Locality Map · BinCursion"),
    "schemes": (schemes_page, "Government Schemes & Feedback · BinCursion"),
    "guide": (field_guide_page, "Household Sorting Guide · BinCursion"),
    "component": (component_page, "Components · BinCursion"),
    "404": (not_found_page, "404 Page Not Found · BinCursion"),
}


class PagePathMiddleware:
    """Keep nested browser URLs from resolving Streamlit assets under a missing path."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http" and scope["method"] in {"GET", "HEAD"}:
            path = scope["path"].lstrip("/")
            accept = dict(scope["headers"]).get(b"accept", b"")
            assets = ("_stcore/", "app/static/", "static/", "media/")
            if b"text/html" in accept and not path.startswith(assets):
                if "/" in path.rstrip("/") or path != path.strip() or "\\" in path:
                    await RedirectResponse("/404")(scope, receive, send)
                    return
                if path.endswith("/") and path.strip("/"):
                    destination = "/" + quote(path.strip("/"), safe="")
                    query = scope.get("query_string", b"").decode("latin-1")
                    await RedirectResponse(destination + ("?" + query if query else ""))(scope, receive, send)
                    return
                return await self.page_document(scope, receive, send, path == "404" or path not in ROUTES)
        await self.app(scope, receive, send)

    async def page_document(self, scope, receive, send, missing):
        # Only the small HTML entry document is rewritten. Let Streamlit serve its
        # JS, styles, data streams, and static media without buffering or rewriting.
        excluded = {b"if-none-match", b"if-modified-since", b"accept-encoding", b"range"}
        headers = [(k, v) for k, v in scope["headers"] if k.lower() not in excluded]
        start = None
        body = bytearray()

        async def respond(message):
            nonlocal start
            if message["type"] == "http.response.start" and message["status"] == 200:
                if missing:
                    message = {**message, "status": 404}
                fields = dict(message["headers"])
                if (scope["method"] == "GET" and b"text/html" in fields.get(b"content-type", b"")
                        and b"content-encoding" not in fields):
                    start = message
                    return
            if start is not None and message["type"] == "http.response.body":
                body.extend(message.get("body", b""))
                if message.get("more_body"):
                    return
                content = with_startup_cover(bytes(body), home=scope["path"] == "/")
                stale = {b"content-length", b"etag", b"last-modified", b"cache-control", b"accept-ranges"}
                fields = [(k, v) for k, v in start["headers"] if k.lower() not in stale]
                fields.extend([(b"content-length", str(len(content)).encode()), (b"cache-control", b"no-store")])
                await send({**start, "headers": fields})
                message = {**message, "body": content}
            await send(message)

        await self.app({**scope, "headers": headers}, receive, respond)


_ALLOWED_RUNTIME_KEYS = (
    "BINCURSION_STEWARD_CODE",
    "BINCURSION_SMTP_HOST",
    "BINCURSION_SMTP_USER",
    "BINCURSION_SMTP_PASSWORD",
)


def _sync_runtime_secrets():
    """Bridge local .env (when present) and Streamlit Cloud st.secrets into os.environ."""
    env_file = Path(__file__).parent / ".env"
    if env_file.is_file():
        try:
            for raw in env_file.read_text(encoding="utf-8").splitlines():
                line = raw.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, val = line.split("=", 1)
                key = key.strip()
                if key in _ALLOWED_RUNTIME_KEYS:
                    cleaned = val.strip().strip('"').strip("'")
                    if cleaned:
                        os.environ.setdefault(key, cleaned)
        except OSError:
            pass
    try:
        secrets = st.secrets
        for key in _ALLOWED_RUNTIME_KEYS:
            if key in secrets:
                val = str(secrets[key]).strip()
                if val:
                    os.environ.setdefault(key, val)
    except Exception:
        pass


def main():
    _sync_runtime_secrets()
    st.set_page_config(page_title="BinCursion · Bhopal", page_icon=UI / "mark.svg", layout="wide")
    st.html("<style>" + asset("fonts.css") + "</style>")
    pages = [
        st.Page(view, title=title, url_path=path or None, default=not path)
        for path, (view, title) in ROUTES.items()
    ]
    # Register the requested slug before navigation falls back to the default page.
    slug = unquote(urlsplit(st.context.url or "/").path.strip("/"))
    if slug.startswith("~/+/"):
        slug = slug[4:].strip("/")
    elif slug == "~/+":
        slug = ""
    if slug.strip() and "/" not in slug and slug not in ROUTES:
        pages.append(st.Page(not_found_page, title="404 Page Not Found · BinCursion", url_path=slug))
    page = st.navigation(pages, position="hidden")
    page.run()


app = st.App(main, middleware=[Middleware(PagePathMiddleware)])

if __name__ == "__main__":
    main()

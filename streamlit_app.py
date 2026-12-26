import os
from pathlib import Path

import streamlit as st

from bincursion.locality import confirm_ward
from bincursion.matcher import suggest
from ui.components import catalog_view

UI = Path(__file__).parent / "ui"
st.set_page_config(page_title="BinCursion · Bhopal", page_icon=UI / "mark.svg", layout="wide")
DEV = os.getenv("BINCURSION_DEV") == "1" and st.get_option("server.address") in {
    "localhost", "127.0.0.1", "::1"
}


def asset(filename):
    return (UI / filename).read_text(encoding="utf-8")


st.html(UI / "fonts.css")


def screen(name):
    mark = asset("mark.svg")
    header = asset("navbar.html").replace("{{mark}}", mark)
    footer = asset("footer.html").replace("{{mark}}", mark)
    body = asset(name + ".html")
    if name == "guide":
        context = asset("ward.html")
    else:
        mode = "account" if st.query_params.get("view") == "account" else "guest"
        context = f'<span class="mode">{mode.title()} preview</span>'
        body = body.replace("{{mode}}", mode)
    launcher = asset("preview.html") if DEV else ""
    return st.components.v2.component(
        f"bincursion_{name}",
        html='<div class="shell">' + header.replace("{{context}}", context) + body + footer + launcher + "</div>",
        css="\n".join(asset(file) for file in ("navbar.css", name + ".css", "footer.css")),
        js=asset("navbar.js") + "\n" + asset(name + ".js"),
    )


guide = screen("guide")
if DEV:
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


def update(key):
    event = st.session_state[key].event
    if isinstance(event, dict):
        st.session_state[key + "_event"] = event


@st.fragment
def resident():
    guide(key="resident", data=response(st.session_state.get("resident_event")),
          on_event_change=lambda: update("resident"))


@st.fragment
def component_page():
    explorer(key="explorer", data=catalog_view(st.session_state.get("explorer_event", {})),
             on_event_change=lambda: update("explorer"))


pages = [st.Page(resident, title="BinCursion · Bhopal", default=True)]
if DEV:
    pages.append(st.Page(component_page, title="Components · BinCursion", url_path="component"))
page = st.navigation(pages, position="hidden")
page.run()

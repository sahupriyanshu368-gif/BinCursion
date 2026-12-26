from pathlib import Path

import streamlit as st

from bincursion.locality import confirm_ward
from bincursion.matcher import suggest
from ui.components import component_page

st.set_page_config(page_title="BinCursion · Bhopal", page_icon="🌱", layout="wide")
UI = Path(__file__).parent / "ui"


def asset(filename):
    return (UI / filename).read_text(encoding="utf-8")


st.html("<style>header[data-testid=stHeader]{display:none} .stMainBlockContainer{padding:0 0 3rem}</style>")
guide = st.components.v2.component(
    "resident_guide", html=asset("guide.html"), css=asset("guide.css"), js=asset("guide.js")
)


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


def update():
    st.session_state.answer = response(st.session_state.resident.event)


@st.fragment
def resident():
    guide(key="resident", data=st.session_state.get("answer", {}), on_event_change=update)


page = st.navigation(
    [
        st.Page(resident, title="BinCursion · Bhopal", default=True),
        st.Page(component_page, title="Components · BinCursion", url_path="component"),
    ],
    position="hidden",
)
page.run()

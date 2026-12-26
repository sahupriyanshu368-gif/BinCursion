"""Explore the same Ward 48 rules and matching logic as the resident guide."""

from collections import Counter
from html import escape
from pathlib import Path
from urllib.parse import urlsplit

import streamlit as st

from bincursion.catalog import Catalog, Rule, catalog_for
from bincursion.matcher import names, suggest


def catalog_summary(catalog: Catalog):
    counts = Counter(rule.category for rule in catalog.rules)
    total = len(catalog.rules)
    segments = []
    labels = []
    for category, count in counts.items():
        tag = category.lower().replace(" ", "-")
        segments.append(f'<span class="{tag}" style="flex:{count}"></span>')
        labels.append(
            f'<li><i class="{tag}"></i>{escape(category)} <b>{count}</b></li>'
        )
    st.html(f"""
        <section class="catalog-summary">
          <h2>{total} household items</h2>
          <div aria-hidden="true">{"".join(segments)}</div>
          <ul>{"".join(labels)}</ul>
        </section>
    """)


def item_picker(catalog: Catalog) -> Rule | None:
    query = st.text_input(
        "Find an item", max_chars=100, placeholder="Try batery, खिचड़ी or piza box",
    ).strip()
    if query:
        if len(query) < 2:
            st.info("Type at least two characters to search.")
            return None
        options = suggest("48", query)
        if not options:
            st.info("Unknown item. Check the spelling or clear the search to browse all categories.")
            return None
    else:
        categories = list(dict.fromkeys(rule.category for rule in catalog.rules))
        category = st.selectbox("Browse by category", categories)
        options = [rule for rule in catalog.rules if rule.category == category]

    return st.selectbox(
        "Select the description that matches your item",
        options,
        format_func=lambda rule: rule.item,
        index=None,
        placeholder="Choose an item",
    )


def rule_details(rule: Rule, catalog: Catalog):
    st.subheader(rule.item, anchor=False)
    st.write(f"**{rule.category}** · {rule.id} · Version {catalog.version}")
    aliases = list(dict.fromkeys(names(rule)))[1:]
    if aliases:
        st.write("Also searchable as " + " · ".join(aliases))
    if catalog.local_handover == "unknown":
        st.write("Ward 48 pickup times and handover points are unverified.")
    for url in rule.sources:
        document = urlsplit(url)
        title = {
            "www.pib.gov.in": "Government summary of waste segregation rules",
            "swm.cpcb.gov.in": "Solid Waste Management Rules",
            "eprbattery.cpcb.gov.in": "Battery Waste Management Rules",
        }.get(document.hostname, document.hostname)
        if document.fragment.startswith("page="):
            title += f" · page {document.fragment[5:]}"
        st.markdown(f"[{title} ↗]({url})")


def component_page():
    st.html(Path(__file__).with_suffix(".css"))
    catalog = catalog_for("48")
    with st.container(key="components"):
        st.html('<nav class="guide-link"><a href="/" target="_self">← BinCursion</a> Bhopal · Ward 48</nav>')
        st.title("Guide components", anchor=False)
        catalog_summary(catalog)
        with st.container(border=True):
            selected = item_picker(catalog)
        if selected:
            with st.container(border=True):
                rule_details(selected, catalog)
        else:
            st.write("Select an item to see its rule ID, search terms and official sources.")

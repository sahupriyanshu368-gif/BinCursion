"""Return just the active catalog slice and the selected rule's metadata."""

from collections import Counter
from urllib.parse import urlsplit

from bincursion.catalog import catalog_for
from bincursion.matcher import names, suggest


def source_label(url):
    document = urlsplit(url)
    title = {
        "www.pib.gov.in": "Government summary",
        "swm.cpcb.gov.in": "Solid waste rules",
        "eprbattery.cpcb.gov.in": "Battery rules",
    }.get(document.hostname, document.hostname)
    if document.fragment.startswith("page="):
        title += f" · p. {document.fragment[5:]}"
    return title


def catalog_view(event):
    catalog = catalog_for("48")
    counts = Counter(rule.category for rule in catalog.rules)
    category = event.get("category")
    if not isinstance(category, str) or category not in counts:
        category = "Wet"
    query = event.get("query")
    query = query.strip() if isinstance(query, str) else ""
    if query:
        items = suggest("48", query)
    else:
        items = [rule for rule in catalog.rules if rule.category == category]

    result = {
        "seq": event.get("seq", 0),
        "counts": counts,
        "category": category,
        "query": query,
        "version": catalog.version,
        "handover": catalog.local_handover,
        "options": [{"id": item.id, "label": item.item} for item in items],
    }
    selected = next((item for item in items if item.id == event.get("id")), None)
    if not query and selected is None:
        selected = items[0]
    if selected:
        result["rule"] = {
            "id": selected.id,
            "item": selected.item,
            "category": selected.category,
            "aliases": list(dict.fromkeys(names(selected)))[1:],
            "sources": [{"label": source_label(url), "url": url} for url in selected.sources],
        }
    return result

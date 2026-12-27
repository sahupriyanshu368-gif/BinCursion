"""The branded first paint must precede Streamlit without touching media responses."""

import asyncio

from streamlit_app import PagePathMiddleware, asset, transition_html


def request(path, *, content_type=b"text/html"):
    sent = []
    received = []
    chunks = [b"<html><head></head><bo", b'dy><div id="root"></div></body></html>']

    async def endpoint(scope, receive, send):
        received.extend(scope["headers"])
        await send({
            "type": "http.response.start", "status": 200,
            "headers": [(b"content-type", content_type), (b"etag", b"old")],
        })
        for index, chunk in enumerate(chunks):
            await send({"type": "http.response.body", "body": chunk, "more_body": index == 0})

    async def collect(message):
        sent.append(message)

    scope = {
        "type": "http", "method": "GET", "path": path,
        "headers": [(b"accept", b"text/html"), (b"if-none-match", b"old"), (b"accept-encoding", b"gzip")],
    }
    asyncio.run(PagePathMiddleware(endpoint)(scope, None, collect))
    return sent[0], b"".join(part["body"] for part in sent[1:]), dict(received)


def test_startup_cover_precedes_app_and_preserves_missing_page_status():
    for path, expected in [("/", 200), ("/bins", 200), ("/lost-bin", 404), ("/404", 404)]:
        response, body, received = request(path)
        headers = dict(response["headers"])
        assert response["status"] == expected
        assert b"if-none-match" not in received and b"accept-encoding" not in received
        assert b"etag" not in headers and int(headers[b"content-length"]) == len(body)
        assert body.count(b'id="bc-boot"') == 1
        assert (b'rel="modulepreload"' in body) == (path == "/")
        assert body.index(b'id="bc-boot"') < body.index(b'id="root"')
        assert b"BinCursion" in body and b"<svg" in body


def test_assets_and_non_html_responses_do_not_receive_startup_markup():
    for path, content_type in [("/static/js/main.js", b"text/javascript"),
                               ("/app/static/bins/red.webp", b"image/webp"),
                               ("/_stcore/health", b"text/plain"), ("/map", b"application/json")]:
        response, body, _ = request(path, content_type=content_type)
        assert b"bc-boot" not in body
        assert dict(response["headers"])[b"etag"] == b"old"


def test_component_starts_covered_before_navigation_script_runs():
    markup = transition_html(asset("mark.svg"))
    assert 'data-phase="splash"' in markup
    assert "bc-tile-word" not in markup and "bc-start-line" not in markup
    assert markup.count('class="bc-tile"') == 5
    assert markup.count('class="bc-tile-mark"') == 5
    assert "prefers-reduced-motion: reduce" in asset("transition.css")

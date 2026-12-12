#!/usr/bin/env python3
"""Compare the CMS build with the static build in ../site, page by page.

For each page it compares the title, the description, the visible text, the links, the image
descriptions (alt text), the ids that links can jump to and the menu item marked as current. It prints what differs; intended
differences are listed in emdash/README.md.

    npm run dev
    python3 scripts/check_parity.py [http://localhost:4321] [--full]
"""

from __future__ import annotations

import difflib
import html
import posixpath
import re
import sys
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

SITE = Path(__file__).resolve().parents[2] / "site"
ASSET = re.compile(r"\.(?:jpe?g|png|webp|svg|pdf|css|js|ico)$", re.I)
ROUTES = [
    "", "services", "services/painting-decorating", "services/carpentry-joinery", "services/windows",
    "services/timber-repairs", "services/heritage-conservation", "services/specialist-finishes",
    "portfolio", "portfolio/theatre-royal-haymarket", "portfolio/cocoa-rooms", "portfolio/stornoway-house",
    "gallery", "about-us", "contact-us",
]


def absolute(url: str, page_dir: str) -> str:
    if not url or re.match(r"^(?:[a-z][a-z0-9+.-]*:|//|#)", url, re.I):
        return url
    path, sep, frag = url.partition("#")
    full = posixpath.normpath(posixpath.join("/" + page_dir, path)) if path else "/" + page_dir
    if not ASSET.search(full):
        full = full.rstrip("/") or "/"
    return full + (sep + frag if sep else "")


BLOCKS = {
    "p", "div", "li", "ul", "ol", "h1", "h2", "h3", "h4", "h5", "h6", "dt", "dd", "dl", "td", "th", "tr", "table", "figcaption", "figure",
    "section", "article", "header", "footer", "nav", "main", "a", "button", "span", "small", "b", "em", "label", "legend", "fieldset",
    "blockquote", "address", "br", "option", "select", "form", "dialog", "summary", "details", "i", "strong", "text",
}


class Page(HTMLParser):
    """Collects what a visitor can read or follow from one page's <body>."""

    def __init__(self, page_dir: str):
        super().__init__(convert_charrefs=True)
        self.page_dir = page_dir
        self.in_body = False
        self.skip = 0
        self.buffer: list[str] = []
        self.text: list[str] = []
        self.links: set[str] = set()
        self.alts: set[str] = set()
        self.ids: set[str] = set()
        self.current: list[str] = []

    def flush(self):
        line = re.sub(r"\s+", " ", "".join(self.buffer)).strip()
        if line:
            self.text.append(line)
        self.buffer = []

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == "body":
            self.in_body = True
            return
        if not self.in_body:
            return
        if tag in ("script", "style", "template"):
            self.skip += 1
            return
        if tag in BLOCKS:
            self.flush()
        if attr.get("id"):
            self.ids.add(attr["id"])
        if tag == "a" and attr.get("href") is not None:
            self.links.add(absolute(attr["href"], self.page_dir))
            if attr.get("aria-current"):
                self.current.append(absolute(attr["href"], self.page_dir))
        if tag == "img" and attr.get("alt"):
            self.alts.add(attr["alt"])

    def handle_endtag(self, tag):
        if tag in ("script", "style", "template"):
            self.skip = max(0, self.skip - 1)
        elif tag in BLOCKS:
            self.flush()

    def handle_data(self, data):
        if self.in_body and not self.skip:
            self.buffer.append(data)


def facts(page: str, page_dir: str) -> dict:
    parser = Page(page_dir)
    parser.feed(page)
    parser.flush()
    title = re.search(r"<title>(.*?)</title>", page, re.S)
    desc = re.search(r'<meta name="description" content="([^"]*)"', page)
    return {
        "title": html.unescape(title.group(1)).strip() if title else "",
        "description": html.unescape(desc.group(1)) if desc else "",
        "text": parser.text,
        "links": sorted(parser.links),
        "alts": sorted(parser.alts),
        "ids": sorted(parser.ids),
        "current": sorted(set(parser.current)),
    }


# Added on every page of the CMS build on purpose, so left out of the comparison.
ADDED_EVERYWHERE = {"text": {"Privacy & cookies"}, "links": {"/privacy"}}


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    full = "--full" in sys.argv
    base = (args[0] if args else "http://localhost:4321").rstrip("/")
    differing = 0
    for route in ROUTES:
        old = facts((SITE / route / "index.html").read_text(), route)
        # Cloudflare turns away Python's default user agent on deployed sites.
        request = urllib.request.Request(f"{base}/{route}", headers={"User-Agent": "Mozilla/5.0 (parity check)"})
        with urllib.request.urlopen(request) as response:
            new = facts(response.read().decode(), route)
        for key, extras in ADDED_EVERYWHERE.items():
            new[key] = [value for value in new[key] if value not in extras]
        notes = []
        for key in ("title", "description"):
            if old[key] != new[key]:
                notes.append(f"  {key}:\n    static: {old[key]}\n    cms:    {new[key]}")
        for key in ("links", "alts", "ids", "current"):
            gone, added = sorted(set(old[key]) - set(new[key])), sorted(set(new[key]) - set(old[key]))
            if gone or added:
                notes.append(f"  {key}: only in static {gone}\n  {' ' * len(key)}  only in cms    {added}")
        if old["text"] != new["text"]:
            diff = [l for l in difflib.unified_diff(old["text"], new["text"], "static", "cms", lineterm="", n=0) if not l.startswith(("---", "+++", "@@"))]
            shown = diff if full else diff[:12]
            notes.append("  text:\n" + "\n".join(f"    {l[:200]}" for l in shown) + ("" if len(diff) == len(shown) else f"\n    … {len(diff) - len(shown)} more lines (--full shows all)"))
        print(f"/{route}: {'same' if not notes else 'differs'}")
        if notes:
            differing += 1
            print("\n".join(notes))
    print(f"\n{len(ROUTES) - differing} of {len(ROUTES)} pages match the static build.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

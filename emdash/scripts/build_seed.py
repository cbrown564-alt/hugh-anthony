#!/usr/bin/env python3
"""Build seed/seed.json: the content model and the starting content for the CMS.

The projects come from the static build in ../site (the portfolio page's track record and the
three case-study pages), so the first CMS build says exactly what staging says. Run it again
after changing the model below; once the client is editing in the admin, the database is the
source of truth and this file only describes a fresh install.

Photographs are seeded by address: on a fresh install EmDash downloads each one from the
static staging site into its media library. Pass --media-base to fetch them from elsewhere.

    python3 scripts/build_seed.py
"""

from __future__ import annotations

import argparse
import html
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
APP = HERE.parent
SITE = APP.parent / "site"
STAGING = "https://hugh-anthony.empty-union-f39d.workers.dev"

TRADES = {
    "decorating": "Painting & Decorating",
    "windows": "Windows & Timber",
    "heritage": "Heritage",
    "finishes": "Specialist Finishes",
}
SERVICES = {
    "painting-decorating": "Painting & decorating",
    "carpentry-joinery": "Carpentry & joinery",
    "windows": "Window refurbishment",
    "timber-repairs": "Timber repairs",
    "heritage-conservation": "Heritage conservation",
    "specialist-finishes": "Specialist finishes",
}
SHAPES = {"landscape": "Landscape (4:3)", "portrait": "Portrait (3:4)", "tall": "Tall (4:5)"}


# --- small helpers -------------------------------------------------------------------------

_key = 0


def key(prefix: str = "k") -> str:
    global _key
    _key += 1
    return f"{prefix}{_key:05d}"


def text(fragment: str) -> str:
    """Visible text of an HTML fragment, entities decoded, whitespace collapsed."""
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", fragment))).strip()


def lines(fragment: str) -> str:
    """Like text(), but <br> becomes a line break."""
    return "\n".join(text(part) for part in re.split(r"<br\s*/?>", fragment))


def para(value: str) -> dict:
    return {
        "_type": "block",
        "_key": key("b"),
        "style": "normal",
        "markDefs": [],
        "children": [{"_type": "span", "_key": key("s"), "text": value, "marks": []}],
    }


def one(pattern: str, source: str, flags: int = re.S) -> str:
    match = re.search(pattern, source, flags)
    if not match:
        raise SystemExit(f"Not found: {pattern}")
    return match.group(1)


class Media:
    def __init__(self, base: str):
        self.base = base.rstrip("/")

    def ref(self, src: str, alt: str) -> dict:
        path = re.sub(r"^(\.\./)+", "", src).lstrip("/")
        return {"$media": {"url": f"{self.base}/{path}", "alt": alt, "filename": path.split("/")[-1]}}


# --- the content model ---------------------------------------------------------------------

BLOCK_TYPES = [
    {
        "slug": "photo_set",
        "label": "Photographs",
        "currentVersion": 1,
        "versions": [
            {
                "version": 1,
                "fields": [
                    {"slug": "section_heading", "label": "Section heading (starts a new section; leave blank to continue the one above)", "type": "string"},
                    {"slug": "nav_label", "label": "Short name for the jump links (optional)", "type": "string"},
                    {"slug": "anchor", "label": "Link name for this section, one word (optional; other pages link to it, so leave it once set)", "type": "string"},
                    {"slug": "sub_heading", "label": "Small heading above these photographs (optional)", "type": "string"},
                    {"slug": "columns", "label": "Photographs per row", "type": "select", "defaultValue": "3", "validation": {"options": ["2", "3", "4"]}},
                    {"slug": "shape", "label": "Shape", "type": "select", "defaultValue": SHAPES["landscape"], "validation": {"options": list(SHAPES.values())}},
                    {
                        "slug": "photos",
                        "label": "Photographs",
                        "type": "repeater",
                        "validation": {
                            "subFields": [
                                {"slug": "image", "label": "Photograph", "type": "image", "required": True},
                                {"slug": "caption", "label": "Caption", "type": "string"},
                            ]
                        },
                    },
                ],
            }
        ],
    },
    {
        "slug": "text_section",
        "label": "Text section",
        "currentVersion": 1,
        "versions": [
            {
                "version": 1,
                "fields": [
                    {"slug": "heading", "label": "Heading", "type": "string", "required": True},
                    {"slug": "body", "label": "Text", "type": "portableText"},
                ],
            }
        ],
    },
    {
        "slug": "client_quote",
        "label": "Client feedback",
        "currentVersion": 1,
        "versions": [
            {
                "version": 1,
                "fields": [
                    {"slug": "quote", "label": "What they said (their words, with their permission)", "type": "text", "required": True},
                    {"slug": "name", "label": "Name", "type": "string", "required": True},
                    {"slug": "role", "label": "Role and company", "type": "string"},
                ],
            }
        ],
    },
    {
        "slug": "sash_diagram",
        "label": "Sash window repair diagram",
        "currentVersion": 1,
        "versions": [
            {
                "version": 1,
                "fields": [
                    {"slug": "heading", "label": "Heading", "type": "string", "required": True},
                    {"slug": "intro", "label": "Introduction", "type": "text"},
                ],
            }
        ],
    },
]

PROJECT_FIELDS = [
    {"slug": "title", "label": "Building or project name", "type": "string", "required": True, "searchable": True},
    {"slug": "area", "label": "Area and postcode district (e.g. Belgravia, SW1)", "type": "string"},
    {"slug": "summary", "label": "Summary of the job (shown in the portfolio)", "type": "text", "searchable": True},
    {"slug": "featured_image", "label": "Cover photograph", "type": "image"},
    {"slug": "client", "label": "Client, main contractor or building type (bold line in the track record)", "type": "string"},
    {"slug": "status_line", "label": "Completion date or a short note (second line in the track record)", "type": "string"},
    {"slug": "trades", "label": "Trades (the portfolio filters)", "type": "multiSelect", "validation": {"options": list(TRADES.values())}},
    {"slug": "service", "label": "Main service", "type": "select", "validation": {"options": list(SERVICES.values())}},
    {"slug": "sort_order", "label": "Position in lists (lower numbers come first)", "type": "integer", "indexed": True},
    {"slug": "case_study", "label": "Full case study (gives the project its own page)", "type": "boolean"},
    # Everything below is used only on a full case study page.
    {"slug": "short_title", "label": "Case study: short name for the breadcrumb", "type": "string"},
    {"slug": "lede", "label": "Case study: introduction under the heading", "type": "text"},
    {"slug": "search_description", "label": "Case study: description for search results and shared links (optional; one sentence naming the work, the building and the client)", "type": "text"},
    {"slug": "card_scope", "label": "Case study: scope in a few words (cards)", "type": "string"},
    {"slug": "card_detail", "label": "Case study: contractor, address and date in one line (portfolio card)", "type": "string"},
    {"slug": "cover_caption", "label": "Case study: caption under the cover photograph", "type": "string"},
    {"slug": "cover_shape", "label": "Case study: cover photograph shape", "type": "select", "defaultValue": "Wide (16:9)", "validation": {"options": ["Wide (16:9)", "Panoramic (21:9)"]}},
    {"slug": "cover_focus", "label": "Case study: which part of the cover to keep in view (0 top, 50 middle, 100 bottom)", "type": "integer"},
    {"slug": "location", "label": "Case study: address", "type": "text"},
    {"slug": "main_contractor", "label": "Case study: main contractor", "type": "string"},
    {"slug": "end_client", "label": "Case study: client", "type": "string"},
    {"slug": "building", "label": "Case study: building (e.g. listing grade)", "type": "string"},
    {"slug": "sector", "label": "Case study: sector", "type": "string"},
    {"slug": "period", "label": "Case study: project period", "type": "string"},
    {"slug": "project_status", "label": "Case study: status", "type": "string"},
    {"slug": "trades_line", "label": "Case study: our trades", "type": "string"},
    {
        "slug": "finishes",
        "label": "Case study: finishes and colours",
        "type": "repeater",
        "validation": {
            "subFields": [
                {"slug": "name", "label": "Name", "type": "string", "required": True},
                {"slug": "detail", "label": "Product or reference", "type": "string"},
                {"slug": "colour", "label": "Colour (hex, e.g. #27573c)", "type": "string"},
            ]
        },
    },
    {"slug": "content", "label": "Case study: project overview", "type": "portableText", "searchable": True},
    {"slug": "link_label", "label": "Case study: link under the overview (wording)", "type": "string"},
    {"slug": "link_url", "label": "Case study: link under the overview (address)", "type": "url"},
    {
        "slug": "schedule",
        "label": "Case study: schedule of works",
        "type": "repeater",
        "validation": {
            "subFields": [
                {"slug": "ref", "label": "Ref", "type": "string"},
                {"slug": "element", "label": "Element", "type": "string", "required": True},
                {"slug": "work", "label": "Work", "type": "text"},
                {"slug": "system", "label": "System or product", "type": "string"},
            ]
        },
    },
    {
        "slug": "sections",
        "label": "Case study: photographs and further sections",
        "type": "blocks",
        "validation": {"allowedTypes": [b["slug"] for b in BLOCK_TYPES], "maxItems": 30},
    },
    {"slug": "cta_heading", "label": "Case study: closing question (e.g. Pricing a similar package?)", "type": "string"},
]

COLLECTIONS = [
    {
        "slug": "projects",
        "label": "Projects",
        "labelSingular": "Project",
        "urlPattern": "/portfolio/{slug}",
        "supports": ["drafts", "revisions", "preview", "search", "seo"],
        "fields": PROJECT_FIELDS,
    },
    {
        # Shown on the homepage once at least one is published. Only real, approved quotes go here.
        "slug": "testimonials",
        "label": "Testimonials",
        "labelSingular": "Testimonial",
        "routable": False,
        "supports": ["drafts", "revisions"],
        "fields": [
            {"slug": "title", "label": "Name of the person quoted", "type": "string", "required": True},
            {"slug": "quote", "label": "What they said (their words, with their permission)", "type": "text", "required": True},
            {"slug": "role", "label": "Role and company", "type": "string"},
            {"slug": "project", "label": "Project it refers to (optional)", "type": "string"},
            {"slug": "sort_order", "label": "Position (lower numbers come first)", "type": "integer", "indexed": True},
        ],
    },
    {
        # Filled in by the contact form. Entries stay as drafts, so they never appear on the site.
        "slug": "enquiries",
        "label": "Enquiries",
        "labelSingular": "Enquiry",
        "routable": False,
        "supports": ["drafts"],
        "fields": [
            {"slug": "title", "label": "Name", "type": "string", "required": True},
            {"slug": "email", "label": "Email", "type": "string", "required": True},
            {"slug": "phone", "label": "Telephone", "type": "string"},
            {"slug": "company", "label": "Organisation", "type": "string"},
            {"slug": "role", "label": "They are a", "type": "string"},
            {"slug": "service", "label": "Service", "type": "string"},
            {"slug": "location", "label": "Site location", "type": "string"},
            {"slug": "message", "label": "Scope, scale and dates", "type": "text"},
            {"slug": "stage", "label": "Status", "type": "select", "defaultValue": "New", "validation": {"options": ["New", "Replied", "Qualified", "Not suitable", "Closed"]}},
            {"slug": "notification_status", "label": "Email notice to the office", "type": "string"},
        ],
    },
]


# --- content from the static build -----------------------------------------------------------


def register(media: Media) -> list[dict]:
    """The track record on the portfolio page: one project per row."""
    page = (SITE / "portfolio/index.html").read_text()
    out = []
    for order, item in enumerate(re.findall(r'<li class="reg-item[\s\S]*?</li>', page), start=1):
        slug = one(r'id="proj-([^"]+)"', item)
        thumb = re.search(r'<img class="reg-thumb" src="([^"]+)" alt="([^"]*)"', item)
        service = one(r'<div class="reg-links"><a href="\.\./services/([^/"]+)/', item)
        data = {
            "title": text(one(r"<h4>(.*?)</h4>", item)),
            "area": text(one(r'<span class="reg-loc">(.*?)</span>', item)),
            "summary": text(one(r'<p class="reg-scope">(.*?)</p>', item)),
            "client": text(one(r'<div class="reg-meta"><b>(.*?)</b>', item)),
            "status_line": text(one(r'<div class="reg-meta"><b>.*?</b><span>(.*?)</span>', item)),
            "trades": [TRADES[c] for c in one(r'data-cats="([^"]+)"', item).split()],
            "service": SERVICES[service],
            "sort_order": 100 + order * 10,
            "case_study": False,
        }
        if thumb:
            data["featured_image"] = media.ref(thumb.group(1), html.unescape(thumb.group(2)))
        out.append({"id": f"project-{slug}", "slug": slug, "status": "published", "data": data})
    return out


def index_cards() -> dict[str, dict]:
    """The three case-study cards at the top of the portfolio page."""
    page = (SITE / "portfolio/index.html").read_text()
    cards = {}
    for card in re.findall(r'<a class="case-row"[\s\S]*?</a>', page):
        slug = one(r'href="([^/"]+)/"', card)
        spec = re.findall(r"<dt>(.*?)</dt><dd>(.*?)</dd>", card)
        cards[slug] = {
            "summary": correct(text(one(r"<h3>.*?</h3>\s*<p>(.*?)</p>", card))),
            "card_scope": text(spec[0][1]),
            "card_detail": text(spec[1][1]),
        }
    return cards


def facts(page: str) -> dict[str, str]:
    block = one(r'<dl class="facts">([\s\S]*?)</dl>', page)
    return {text(dt): dd for dt, dd in re.findall(r"<dt>(.*?)</dt><dd[^>]*>([\s\S]*?)</dd>", block)}


# Draft marker on swatches whose paint reference is not known yet, and what visitors see instead.
SWATCH_DRAFT = "Sampled from photo · ref TBC"
SWATCH_NOTE = "Approximate swatch, from a site photograph"

# Corrections to facts carried over from the static pages. (Historic England lists the house
# as Grade II, list entry 1291430; the static portfolio card says II*.)
CORRECTIONS = {"Grade II* listed Regency stucco façade": "Grade II listed Regency stucco façade"}


def correct(value: str) -> str:
    for wrong, right in CORRECTIONS.items():
        value = value.replace(wrong, right)
    return value


def finishes(dd: str) -> list[dict]:
    return [
        {"_key": key("f"), "name": text(name), "detail": text(detail).replace(SWATCH_DRAFT, SWATCH_NOTE), "colour": colour}
        for colour, name, detail in re.findall(r'--c:(#[0-9a-fA-F]{3,8})"></i><span>(.*?)<em>(.*?)</em>', dd)
    ]


def schedule(page: str, with_systems: bool = True) -> list[dict]:
    body = one(r'<table class="sched">[\s\S]*?<tbody>([\s\S]*?)</tbody>', page)
    rows = []
    for row in re.findall(r"<tr>([\s\S]*?)</tr>", body):
        ref, element, work, system = (text(td) for td in re.findall(r"<td>([\s\S]*?)</td>", row))
        entry = {"_key": key("r"), "ref": ref, "element": element, "work": work}
        if with_systems:
            entry["system"] = system
        rows.append(entry)
    return rows


def photo_sets(page: str, media: Media, three_up: bool) -> list[dict]:
    """Each gallery on a case-study page becomes one or more Photographs blocks."""
    section = one(r'<section class="photographs"[\s\S]*?(<nav class="gallery-nav"[\s\S]*)</section>\s*</div>\s*<section class="related"', page)
    nav = {anchor: text(label) for anchor, label in re.findall(r'<a href="#([^"]+)">(.*?)</a>', one(r"<nav[^>]*>([\s\S]*?)</nav>", section))}
    blocks = []
    for anchor, gallery in re.findall(r'<section class="gallery" id="([^"]+)"[^>]*>([\s\S]*?)</section>', section):
        heading = text(one(r"<h3[^>]*>(.*?)</h3>", gallery))
        groups = re.findall(r'<div class="gallery-group">\s*<h4>(.*?)</h4>\s*(<div class="photo-grid[\s\S]*?</div>)\s*</div>', gallery)
        if not groups:
            groups = [("", one(r'(<div class="photo-grid[\s\S]*</div>)', gallery))]
        for index, (sub_heading, grid) in enumerate(groups):
            classes = one(r'<div class="photo-grid([^"]*)"', grid).split()
            columns = "4" if "crest-grid" in classes else "3" if three_up else "2"
            if "crest-grid" in classes:
                shape = "tall"
            elif "portrait-grid" in classes:
                shape = "portrait" if three_up else "tall"
            else:
                shape = "landscape"
            photos = [
                {"_key": key("p"), "image": media.ref(src, html.unescape(alt)), "caption": text(caption)}
                for src, alt, caption in re.findall(r'<img src="([^"]+)"[^>]*? alt="([^"]*)"[\s\S]*?<figcaption>(.*?)</figcaption>', grid)
            ]
            blocks.append(
                {
                    "_type": "photo_set",
                    "_version": 1,
                    "_key": key("ps"),
                    "section_heading": heading if index == 0 else "",
                    "nav_label": nav.get(anchor, "") if index == 0 else "",
                    "anchor": anchor if index == 0 else "",
                    "sub_heading": text(sub_heading),
                    "columns": columns,
                    "shape": SHAPES[shape],
                    "photos": photos,
                }
            )
    return blocks


def case_study(slug: str, media: Media, cards: dict, order: int) -> dict:
    page = (SITE / f"portfolio/{slug}/index.html").read_text()
    main = one(r"<main>([\s\S]*)</main>", page)
    f = facts(main)
    cover_src, cover_alt = re.search(r'<figure class="cover">\s*<img src="([^"]+)"[^>]*? alt="([^"]*)"', main).groups()
    prose = re.findall(r"<p>([\s\S]*?)</p>", one(r'aria-labelledby="overview-heading">[\s\S]*?<div class="prose">([\s\S]*?)</div>\s*</section>', main))
    link = re.search(r'<a class="more" href="([^"]+)"[^>]*>(.*?)</a>', prose[-1])
    focus = one(r"\.cover img \{[^}]*object-position: center (\d+)%", page)
    data = {
        "title": text(one(r"<h1>(.*?)</h1>", main)),
        "short_title": text(one(r'<span aria-current="page">(.*?)</span>', main)),
        "lede": text(one(r'<p class="lede">(.*?)</p>', main)),
        "search_description": text(one(r'<meta name="description" content="([^"]*)"', page)),
        "featured_image": media.ref(cover_src, html.unescape(cover_alt)),
        "cover_caption": text(one(r'<figure class="cover">[\s\S]*?<figcaption>(.*?)</figcaption>', main)),
        "cover_shape": "Wide (16:9)",
        "cover_focus": int(focus),
        "location": lines(f["Location"]),
        "trades_line": text(f["Our trades"]),
        "finishes": finishes(f["Finishes"]),
        "content": [para(text(p)) for p in prose[:-1]],
        "link_label": text(link.group(2)),
        "link_url": html.unescape(link.group(1)),
        "schedule": schedule(main),
        "sections": photo_sets(main, media, three_up=slug == "cocoa-rooms"),
        "cta_heading": text(one(r'<section class="band">[\s\S]*?<h2>(.*?)</h2>', main)),
        "sort_order": order,
        "case_study": True,
        **cards[slug],
    }
    for label, field in (("Main contractor", "main_contractor"), ("Client", "end_client"), ("Sector", "sector"), ("Project period", "period"), ("Status", "project_status")):
        if label in f:
            data[field] = text(f[label])
    return {"id": f"project-{slug}", "slug": slug, "status": "published", "data": data}


def stornoway(media: Media, cards: dict, order: int) -> dict:
    """Stornoway House.

    The static page is a draft: its dates, contractor, listing grade, coating systems, team size
    and client feedback are placeholders, and its "before" photograph does not exist. Only what
    the page states without a placeholder is carried over. Fill in the rest in the admin once
    Hugh Anthony confirms it (see docs/content-to-confirm.md).
    """
    page = (SITE / "portfolio/stornoway-house/index.html").read_text()
    main = one(r"<main>([\s\S]*)</main>", page)
    pair = re.findall(r'<figure><img src="([^"]+)" alt="([^"]*)"[^>]*><figcaption>(.*?)</figcaption></figure>', one(r'<div class="pair">([\s\S]*?)</div>', main))
    door_src, door_alt = re.search(r'<img class="after" src="([^"]+)" alt="([^"]*)"', main).groups()
    photos = [{"_key": key("p"), "image": media.ref(src, html.unescape(alt)), "caption": re.sub(r"^\d\.\d · ", "", text(caption))} for src, alt, caption in pair]
    photos.append({"_key": key("p"), "image": media.ref(door_src, html.unescape(door_alt)), "caption": "Entrance door and railings redecorated"})
    cover_src, cover_alt = re.search(r'<figure class="cover">\s*<img src="([^"]+)" alt="([^"]*)"', main).groups()
    card = dict(cards["stornoway-house"])
    data = {
        "title": "Stornoway House",
        "short_title": "Stornoway House",
        "lede": text(one(r'<p class="lede">(.*?)</p>', main)),
        "search_description": text(one(r'<meta name="description" content="([^"]*)"', page)),
        "featured_image": media.ref(cover_src, html.unescape(cover_alt)),
        "cover_caption": text(one(r'<figure class="cover">[\s\S]*?<figcaption>(.*?)</figcaption>', main)),
        "cover_shape": "Panoramic (21:9)",
        "cover_focus": 35,
        "location": "St James’s, London SW1",
        "trades_line": "Decorating · carpentry · metalwork prep",
        "content": [
            para("We were appointed to redecorate the exterior, repair the sash windows in place rather than replace them, renew the terrace decking and bring the railings back to good order."),
        ],
        "schedule": schedule(main, with_systems=False),
        "sections": [
            {
                "_type": "sash_diagram",
                "_version": 1,
                "_key": key("sd"),
                "heading": text(one(r'<h2 id="method">(.*?)</h2>', main)),
                "intro": text(one(r'<div class="prose" style="margin-bottom:24px"><p>(.*?)</p>', main)),
            },
            {
                "_type": "photo_set",
                "_version": 1,
                "_key": key("ps"),
                "section_heading": "",
                "nav_label": "",
                "anchor": "",
                "sub_heading": "",
                "columns": "3",
                "shape": SHAPES["tall"],
                "photos": photos,
            },
        ],
        "cta_heading": text(one(r'<section class="band">[\s\S]*?<h2>(.*?)</h2>', main)),
        "sort_order": order,
        "case_study": True,
        **card,
    }
    return {"id": "project-stornoway-house", "slug": "stornoway-house", "status": "published", "data": data}


def build(media_base: str) -> dict:
    media = Media(media_base)
    cards = index_cards()
    projects = [
        case_study("theatre-royal-haymarket", media, cards, 10),
        case_study("cocoa-rooms", media, cards, 20),
        stornoway(media, cards, 30),
        *register(media),
    ]
    return {
        "$schema": "https://emdashcms.com/seed.schema.json",
        "version": "1",
        "meta": {
            "name": "Hugh Anthony",
            "description": "Hugh Anthony Interiors: projects and case studies.",
            "author": "Hugh Anthony Interiors Limited",
        },
        "settings": {
            "title": "Hugh Anthony",
            "tagline": "Decoration, Restoration & Craftsmanship",
            "timezone": "Europe/London",
        },
        "blockTypes": BLOCK_TYPES,
        "collections": COLLECTIONS,
        "content": {"projects": projects},
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--media-base", default=STAGING, help="Site the photographs are downloaded from on a fresh install (it must serve /img/...)")
    args = parser.parse_args()
    seed = build(args.media_base)
    target = APP / "seed/seed.json"
    target.write_text(json.dumps(seed, indent="\t", ensure_ascii=False) + "\n")
    projects = seed["content"]["projects"]
    photos = json.dumps(seed).count('"$media"')
    print(f"Wrote {target.relative_to(APP)}: {len(projects)} projects ({sum(p['data']['case_study'] for p in projects)} case studies), {photos} photographs")

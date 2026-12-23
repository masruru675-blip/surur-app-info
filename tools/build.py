#!/usr/bin/env python3
"""Builds the site's HTML pages from pages/*.html, adding the shared head, header and footer.

Run from the repository root:  python3 tools/build.py
Each page file starts with a JSON block of metadata, then a line '---', then its sections.
"""
import json, pathlib, re, html

ROOT = pathlib.Path(__file__).resolve().parent.parent
# Raise this after changing anything in assets/, so browsers fetch the new files.
V = 64
BASE = "https://surur.app/"

# Surūr on the App Store. The number is the app's Apple ID, the same one the app's release settings use.
# The page opens only once Apple has released the app. Until then RELEASED is False and the site says "Coming soon".
# On launch day set it to True, raise V and rebuild.
STORE_URL = "https://apps.apple.com/app/id6842627742"
RELEASED = False

LINKS = [("index.html", "Home"), ("how-it-works.html", "How it works"), ("pricing.html", "Pricing"), ("faq.html", "Questions"),
         ("support.html", "Support"), ("privacy.html", "Privacy"), ("delete-account.html", "Delete account")]
BAR = ["how-it-works.html", "pricing.html", "faq.html"]

# The home page's scene: the garden, and a phone that shows the app. The Revision cycle and Activity screens are the app's own, rebuilt so they can answer to the visitor.
STAGE = f"""<canvas id="grove" aria-hidden="true"></canvas>
<div class="device">
  <img class="is-hero" src="assets/img/app-today.jpg?v={{{{V}}}}" width="603" height="1311" alt="" aria-hidden="true">
  <div class="shot is-cycle" inert>
    <div class="head" aria-hidden="true"></div>
    <div class="ring"><svg viewBox="0 0 196 196" aria-hidden="true"><g data-ring></g></svg><p><b>1</b><span data-of>of 7</span><i data-share>0%</i></p></div>
    <div class="card"><p class="line"><span>Today</span><span data-size></span></p><p class="passage" data-passage></p><div class="track"><i></i></div><button type="button" data-act="record">Record</button><p class="done"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-1.5 14.2L6.3 12l1.5-1.5 2.7 2.7 5.700-5.700 1.500 1.500z"/></svg>Done</p></div>
    <div class="card is-next"><p class="line"><span>Day 2</span><span data-size2></span></p><p data-passage2></p></div>
    <div class="card is-next"><p class="line"><span>Day 3</span><span data-size3></span></p><p data-passage3></p></div>
  </div>
  <div class="shot is-checked" aria-hidden="true">
    <div class="head"></div><p class="back">Today</p><h3>All activity</h3>
    <h5>Today</h5><div class="log"><i></i><div><p class="line"><b>Revision</b><span>18:30</span></p><p data-passage></p><p class="small" data-size></p><p class="state"><span>Waiting for Maryam</span><span>Approved by Maryam</span></p></div></div>
    <h5>Yesterday</h5><div class="log is-new"><i></i><div><p class="line"><b>Already memorised</b><span>20:05</span></p><p data-held></p><p class="small" data-held-size></p></div></div>
  </div>
</div>
<div id="svh"></div><div class="on" aria-hidden="true"></div><p class="bed-name" aria-hidden="true"><b></b><span lang="ar" dir="rtl"></span></p><p class="sr-only" id="live" aria-live="polite"></p>"""


def store():
    """The download buttons. The home page marks each with data-store, so the bar never repeats one already on screen."""
    def link(cls, attrs="", label="Download for free"):
        return f'<a class="{cls}" href="{html.escape(STORE_URL)}"{attrs}>{label}</a>'
    if not RELEASED:
        return {"{{STORE_BAR}}": "", "{{STORE_JOIN}}": '<p class="soon">Coming soon to the App Store</p>', "{{STORE_QR}}": "",
                "{{STORE_WHERE}}": "Surūr is coming soon to the App Store, for iPhone."}
    return {"{{STORE_QR}}": '<figure class="qr"><img src="assets/img/app-store-qr.svg" width="31" height="31" alt="QR code for Surūr on the App Store"><figcaption>Scan with your iPhone</figcaption></figure>',
            "{{STORE_WHERE}}": f'<a href="{html.escape(STORE_URL)}">On the App Store</a>, for iPhone.', "{{STORE_BAR}}": link("join", ' tabindex="-1"', "Download"), "{{STORE_JOIN}}": link("join", " data-store")}


def contents(body):
    """Gives each heading of a long page an id and lists them in place of {{CONTENTS}}."""
    items = []

    def tag(m):
        slug = re.sub(r"[^a-z0-9]+", "-", re.sub(r"<[^>]+>", "", m.group(1)).lower()).strip("-")
        items.append((slug, m.group(1)))
        return f'<h2 id="{slug}">{m.group(1)}</h2>'
    body = re.sub(r"<h2>(.*?)</h2>", tag, body)
    links = "".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in items)
    return body.replace("{{CONTENTS}}", f'<nav class="toc" aria-label="Contents"><ul>{links}</ul></nav>')


def questions(body):
    """Search data for a page of questions, read from the page itself so the two always agree."""
    text = lambda s: html.unescape(re.sub(r"<[^>]+>", "", s)).strip()
    asks = re.findall(r'<details name="ask">\s*<summary>(.*?)</summary>\s*<div class="answer">(.*?)</div>', body, re.S)
    return [{"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": text(q), "acceptedAnswer": {"@type": "Answer", "text": text(a)}} for q, a in asks]}] if asks else []


def page(name, meta, body):
    """The home page is one scene behind its words. Other pages have a still scene at the top. A page's body is only its sections."""
    title, desc = meta["title"], meta["description"]
    if not RELEASED:
        desc = desc.replace(" Free to download.", " Coming soon to the App Store.")
    home = name == "index.html"
    url = BASE + ("" if home else name)
    for token, value in store().items():
        body = body.replace(token, value)
    schema = "".join('<script type="application/ld+json">' + json.dumps(block, ensure_ascii=False).replace("{{STORE_URL}}", STORE_URL).replace("{{BASE}}", BASE) + "</script>\n"
                     for block in meta.get("schema", []) + questions(body))
    if not RELEASED:
        schema = schema.replace('"installUrl": "' + STORE_URL + '", ', "")
    if "{{CONTENTS}}" in body:
        body = contents(body)
    body = re.sub(r'(src="assets/img/[^"?]+)"', rf'\1?v={V}"', body)  # so a replaced picture is fetched again
    here = lambda href: ' aria-current="page"' if href == name else ""
    if home:
        bar = '<button type="button" class="sound" aria-pressed="false" aria-label="Sound" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="waves" d="M15.500 9a4.200 4.200 0 010 6M18 6.500a7.800 7.800 0 010 11"/><path class="off" d="M16 9.500l5 5M21 9.500l-5 5"/></svg></button><a class="how" href="how-it-works.html">How it works</a>'
    else:
        bar = '<nav aria-label="Main">' + "".join(f'<a href="{h}"{here(h)}>{l}</a>' for h, l in LINKS if h in BAR) + "</nav>"
    foot = "".join(f'<a href="{h}"{here(h)}>{l}</a>' for h, l in LINKS if not (home and h in ("index.html", "delete-account.html")))
    return f"""<!doctype html>
<html lang="en-GB"{" class=\"is-home\"" if home else ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
{'<meta name="robots" content="noindex">' if meta.get("noindex") else f'<link rel="canonical" href="{url}">'}
<meta name="theme-color" content="{"#1A2036" if home else "#0C0F1A"}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Surūr">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Surūr. Keep track of your hifdh. A garden at night, with a bed for each surah and a tree for each ayah.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/literata-600.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="assets/fonts/source-sans-3-400.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="assets/site.css?v={V}">
{schema}<script src="assets/site.js?v={V}" defer></script>
<script src="assets/quran-data.js?v={V}" defer></script>
<script src="assets/garden-plan.js?v={V}" defer></script>
<script src="assets/garden.js?v={V}" defer></script>{f'{chr(10)}<script src="assets/sound.js?v={V}" defer></script>{chr(10)}<script src="assets/cycle-data.js?v={V}" defer></script>{chr(10)}<script src="assets/cycle.js?v={V}" defer></script>{chr(10)}<script src="assets/home.js?v={V}" defer></script>' if home else ''}
</head>
<body class="{'home' if home else 'sub'}">
<a class="skip" href="#main">Skip to content</a>
{STAGE.replace('{{V}}', str(V)) if home else ''}
<header class="bar" data-bar>
  <a class="mark" href="{'#top' if home else 'index.html'}">Surūr</a>
  <span class="top">{bar}{store()["{{STORE_BAR}}"]}</span>
</header>

<main id="main">
{body.strip()}
</main>

<nav class="foot" aria-label="More about Surūr">{foot}</nav>
</body>
</html>
"""


def main():
    listed = []
    for src in sorted((ROOT / "pages").glob("*.html")):
        raw = src.read_text(encoding="utf-8")
        head, body = raw.split("\n---\n", 1)
        out = page(src.name, json.loads(head), body)
        if src.name == "404.html":  # shown at any address, so its links start from the root
            out = re.sub(r'(href|src)="(?!https?:|mailto:|#|/)', r'\1="/', out)
        (ROOT / src.name).write_text(out, encoding="utf-8")
        print("built", src.name)
        if not json.loads(head).get("noindex"):
            listed.append(BASE + ("" if src.name == "index.html" else src.name))
    urls = "".join(f"  <url><loc>{u}</loc></url>\n" for u in sorted(listed))
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n", encoding="utf-8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n", encoding="utf-8")
    (ROOT / "CNAME").write_text(BASE.split("/")[2] + "\n", encoding="utf-8")  # tells GitHub Pages the domain


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Builds the site's HTML pages from pages/*.html, adding the shared head, header and footer.

Run from the repository root:  python3 tools/build.py
Each page file starts with a JSON block of metadata, then a line '---', then its sections.
"""
import json, pathlib, re, html

ROOT = pathlib.Path(__file__).resolve().parent.parent
# Raise this after changing anything in assets/, so browsers fetch the new files.
V = 55
BASE = "https://masruru675-blip.github.io/surur-app-info/"

# Surūr on the App Store. The number is the app's Apple ID, the same one the app's release settings use.
# The page opens only once Apple has released the app, so publish this site on the day the app goes live.
STORE_URL = "https://apps.apple.com/app/id6842627742"

LINKS = [("index.html", "Home"), ("how-it-works.html", "How it works"), ("pricing.html", "Pricing"), ("faq.html", "Questions"),
         ("support.html", "Support"), ("privacy.html", "Privacy"), ("delete-account.html", "Delete account")]
BAR = ["how-it-works.html", "pricing.html", "faq.html"]

def store():
    """The download buttons. The home page marks each with data-store, so the bar never repeats one already on screen."""
    def link(cls, attrs="", label="Download for free"):
        return f'<a class="{cls}" href="{html.escape(STORE_URL)}"{attrs}>{label}</a>'
    return {"{{STORE_BAR}}": link("join", ' tabindex="-1"', "Download"), "{{STORE_JOIN}}": link("join", " data-store"),
            "{{STORE_URL}}": html.escape(STORE_URL)}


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


def page(name, meta, body):
    """The home page is one scene behind its words. Other pages have a still scene at the top. A page's body is only its sections."""
    title, desc = meta["title"], meta["description"]
    home = name == "index.html"
    url = BASE + ("" if home else name)
    schema = "".join('<script type="application/ld+json">' + json.dumps(block, ensure_ascii=False).replace("{{STORE_URL}}", STORE_URL) + "</script>\n"
                     for block in meta.get("schema", []))
    if "{{CONTENTS}}" in body:
        body = contents(body)
    body = re.sub(r'(src="assets/img/[^"?]+)"', rf'\1?v={V}"', body)  # so a replaced picture is fetched again
    for token, value in store().items():
        body = body.replace(token, value)
    here = lambda href: ' aria-current="page"' if href == name else ""
    if home:
        bar = '<a class="how" href="how-it-works.html">How it works</a>'
    else:
        bar = '<nav aria-label="Main">' + "".join(f'<a href="{h}"{here(h)}>{l}</a>' for h, l in LINKS if h in BAR) + "</nav>"
    foot = "".join(f'<a href="{h}"{here(h)}>{l}</a>' for h, l in LINKS if not (home and h in ("index.html", "delete-account.html")))
    return f"""<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">{'<meta name="robots" content="noindex">' if meta.get("noindex") else ""}
<meta name="theme-color" content="#0C0F1A">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Surūr">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Surūr. Record your hifdh. Know what to revise next. A garden at night, with a bed for each surah and a tree for each ayah.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/literata-600.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="assets/fonts/source-sans-3-400.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="assets/site.css?v={V}">
{schema}<script src="assets/site.js?v={V}" defer></script>
<script src="assets/quran-data.js?v={V}" defer></script>
<script src="assets/garden-plan.js?v={V}" defer></script>
<script src="assets/garden.js?v={V}" defer></script>{f'{chr(10)}<script src="assets/home.js?v={V}" defer></script>' if home else ''}
</head>
<body class="{'home' if home else 'sub'}">
<a class="skip" href="#main">Skip to content</a>
{f'<canvas id="grove" aria-hidden="true"></canvas><div class="device" aria-hidden="true"><img class="is-today" src="assets/img/app-today.jpg?v={V}" width="603" height="1311" alt=""><img class="is-progress" src="assets/img/app-progress.jpg?v={V}" width="603" height="1311" alt=""></div><div id="svh"></div><div class="on" aria-hidden="true"></div><p class="sr-only" id="live" aria-live="polite"></p>' if home else ''}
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
    for src in sorted((ROOT / "pages").glob("*.html")):
        raw = src.read_text(encoding="utf-8")
        head, body = raw.split("\n---\n", 1)
        (ROOT / src.name).write_text(page(src.name, json.loads(head), body), encoding="utf-8")
        print("built", src.name)


if __name__ == "__main__":
    main()

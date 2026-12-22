#!/usr/bin/env python3
"""Builds the site's HTML pages from pages/*.html, adding the shared head, header and footer.

Run from the repository root:  python3 tools/build.py
Each page file starts with a JSON block of metadata, then a line '---', then its sections.
"""
import json, pathlib, re, html

ROOT = pathlib.Path(__file__).resolve().parent.parent
# Raise this after changing anything in assets/, so browsers fetch the new files.
V = 45
BASE = "https://masruru675-blip.github.io/surur-app-info/"

# Surūr on the App Store. The number is the app's Apple ID, the same one the app's release settings use.
# The page opens only once Apple has released the app, so publish this site on the day the app goes live.
STORE_URL = "https://apps.apple.com/app/id6842627742"

LINKS = [("index.html", "Home"), ("how-it-works.html", "How it works"), ("pricing.html", "Pricing"), ("faq.html", "Questions"),
         ("support.html", "Support"), ("privacy.html", "Privacy"), ("delete-account.html", "Delete account")]
BAR = ["how-it-works.html", "pricing.html", "faq.html"]

GARDEN_SHOT = '''    <figure class="gs-phone"><img src="assets/img/app-garden.jpg" width="603" height="1311" loading="lazy" alt="The garden in Surūr: beds for each surah inside a wall, with the memorised ayahs planted and the recently revised ones lit."></figure>
'''
GARDEN_SECTION = '''  <section class="gs-sec gs-app" data-stop="quarter:3" data-demo="hold">
    <div class="gs-card">
      <h2>Your own garden, in the app</h2>
      <p>It grows from your records. The garden is part of Premium.</p>
    </div>
{{GARDEN_PHONE}}  </section>

'''


def store():
    """The download buttons. The home page marks each with data-store, so the bar never repeats one already on screen."""
    def link(cls, attrs="", label="Download on the App Store"):
        return f'<a class="{cls}" href="{html.escape(STORE_URL)}"{attrs}>{label}</a>'
    return {"{{STORE_BAR}}": link("gs-join", ' tabindex="-1"', "Download"), "{{STORE_JOIN}}": link("gs-join", " data-store"),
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
    return body.replace("{{CONTENTS}}", f'<nav class="gs-toc" aria-label="Contents"><ul>{links}</ul></nav>')


def page(name, meta, body):
    """Every page is the same night garden behind the words. A page's body is only its sections."""
    title, desc = meta["title"], meta["description"]
    home = name == "index.html"
    url = BASE + ("" if home else name)
    schema = "".join('<script type="application/ld+json">' + json.dumps(block, ensure_ascii=False).replace("{{STORE_URL}}", STORE_URL) + "</script>\n"
                     for block in meta.get("schema", []))
    if "{{CONTENTS}}" in body:
        body = contents(body)
    shot = GARDEN_SHOT if (ROOT / "assets/img/app-garden.jpg").exists() else ""
    body = body.replace("{{GARDEN_PHONE}}", shot)
    body = body.replace("{{GARDEN_SHOT}}", GARDEN_SECTION.replace("{{GARDEN_PHONE}}", shot) if shot else "")
    body = re.sub(r'(src="assets/img/[^"?]+)"', rf'\1?v={V}"', body)  # so a replaced picture is fetched again
    for token, value in store().items():
        body = body.replace(token, value)
    here = lambda href: ' aria-current="page"' if href == name else ""
    if home:
        bar = '<a class="gs-how" href="how-it-works.html">How it works</a>'
    else:
        bar = '<nav class="gs-nav" aria-label="Main">' + "".join(f'<a href="{h}"{here(h)}>{l}</a>' for h, l in LINKS if h in BAR) + "</nav>"
    foot = "".join(f'<a href="{h}"{here(h)}>{l}</a>' for h, l in LINKS if not (home and h in ("index.html", "delete-account.html")))
    wander = """
<button type="button" class="gl-back" id="glpage" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>Back to the page</button>
<button type="button" class="gl-back" id="glback" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>Whole garden</button>""" if home else ""
    if home:
        foot += '<button type="button" class="gs-wander" data-wander>Wander the garden</button>'
    kind = " data-stage" if home else " data-still" + (" data-quiet" if meta.get("quiet") else "")
    return f"""<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">{'<meta name="robots" content="noindex">' if meta.get("noindex") else ""}
<meta name="theme-color" content="#0B0F20">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Surūr">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Surūr. Record your hifdh. Know what to revise next. A walled garden at night.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/literata-600.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="assets/fonts/source-sans-3-400.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="assets/site.css?v={V}">
<link rel="stylesheet" href="assets/story.css?v={V}">
{schema}<script src="assets/site.js?v={V}" defer></script>
<script src="assets/garden-core.js?v={V}" defer></script>
<script src="assets/garden-gl.js?v={V}" defer></script>
</head>
<body class="gl-page{'' if home else ' gl-sub'}">
<a class="skip" href="#main">Skip to content</a>
<canvas id="gl" tabindex="-1" aria-hidden="true" aria-label="A walled garden at night, with a bed for each of the 114 surahs and a plant for each ayah"></canvas>

<header class="gs-bar" data-bar>
  <a class="gs-mark" href="{'#top' if home else 'index.html'}">Surūr</a>
  <span class="gs-top">{bar}{store()["{{STORE_BAR}}"]}</span>
</header>

<main id="main" class="gs-story" data-story{kind}>
{body.strip()}
</main>

<nav class="gs-foot" aria-label="More about Surūr">{foot}</nav>
{wander}
<p class="sr-only" id="gllive" aria-live="polite"></p>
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

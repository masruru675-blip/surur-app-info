#!/usr/bin/env python3
"""Builds the site's HTML pages from pages/*.html, adding the shared head, header and footer.

Run from the repository root:  python3 tools/build.py
To look at what is held for the app's next build:  python3 tools/build.py --next   (writes to next-preview/, which is never committed)
Each page file starts with a JSON block of metadata, then a line '---', then its sections.
"""
import json
import math, pathlib, re, html, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
# Raise this after changing anything in assets/, so browsers fetch the new files.
V = 121
BASE = "https://surur.app/"

# Surūr on the App Store. The number is the app's Apple ID, the same one the app's release settings use.
# The page opens only once Apple has released the app. Until then RELEASED is False and the site says "Coming soon".
# On launch day set it to True, raise V and rebuild.
STORE_URL = "https://apps.apple.com/app/id6842627742"
RELEASED = False

# For what only the app's next build has: mark it in a page with {{next}}...{{/next}} (and what it replaces with {{now}}...{{/now}}),
# set this to False, and it is held; `--next` writes a preview with it. Turn it on when that build is out. Nothing is held since build 59.
NEXT = True
PREVIEW = "--next" in sys.argv
NEXT = NEXT or PREVIEW
OUT = ROOT / "next-preview" if PREVIEW else ROOT


def held(text):
    keep, drop = ("next", "now") if NEXT else ("now", "next")
    text = re.sub(r"[ \t]*\{\{" + drop + r"\}\}.*?\{\{/" + drop + r"\}\}\n*", "", text, flags=re.S)
    text = re.sub(r"(?m)^[ \t]*\{\{/?" + keep + r"\}\}\n", "", text)
    return re.sub(r"\{\{/?" + keep + r"\}\}", "", text)


# The mark beside the name in the header, drawn by tools/logo-from-app.py.
MARK = (ROOT / "tools/mark.svg").read_text(encoding="utf-8").strip()

LINKS = [("index.html", "Home"), ("how-it-works.html", "How it works"), ("pricing.html", "Pricing"), ("faq.html", "Questions"),
         ("revision-planner.html", "Revision planner"), ("teachers.html", "Teachers"), ("support.html", "Support"), ("privacy.html", "Privacy"), ("delete-account.html", "Delete account")]
BAR = ["how-it-works.html", "pricing.html", "faq.html"]

LOOK = json.loads((ROOT / "tools/look.json").read_text(encoding="utf-8"))  # the app's icons, emblems and ground colours, from tools/look-from-app.mjs


def icons(text):
    """{{i:name}} is one of the app's icons, and {{emblem:shape:tone}} one of the pictures people choose."""
    def emblem(m):
        art, dark, light = LOOK["emblems"][m[1]], LOOK["tones"]["dark"][m[2]], LOOK["tones"]["light"][m[2]]
        return f'<svg viewBox="0 0 24 24" style="--n:{dark["fill"]};--n-ink:{dark["ink"]};--d:{light["fill"]};--d-ink:{light["ink"]}"><path fill-rule="evenodd" d="{art["fill"]}"/></svg>'
    # {{days:1,3,0}} is a row of the class week's squares: 0 nothing, 1 revision, 2 memorisation, 3 both.
    text = re.sub(r"\{\{days:([\d,]+)\}\}", lambda m: '<span class="days">' + "".join(f'<i class="d{d}" style="--k:{k}"></i>' for k, d in enumerate(m[1].split(","))) + "</span>", text)
    text = re.sub(r"\{\{i:([a-z-]+)\}\}", lambda m: f'<i class="i">&#x{LOOK["icons"][m[1]]};</i>', text)
    return re.sub(r"\{\{emblem:(\w+):(\w+)\}\}", emblem, text)


SCREENS = icons(held((ROOT / "tools/screens.html").read_text(encoding="utf-8"))).strip()


def screen(name):
    """One of the app's screens from tools/screens.html, as it stands for the tour on How it works."""
    if name == "clock":
        return SCREENS[: SCREENS.index("</div>") + 6]
    html = re.search(rf'<div class="shot[^>]*data-screen="{name}".*?\n</div>', SCREENS, re.S)[0].replace('class="shot', 'class="shot is-shown', 1)
    if name == "today":
        for part, state in (("new", "is-done"), ("recent", "is-open"), ("weak", "is-done"), ("older", "is-later")):
            html = html.replace(f'class="part" data-part="{part}"', f'class="part {state}" data-part="{part}"')
        html = re.sub(r'\n\s*<div class="note-a">.*?</div>', "", html, flags=re.S)
    if name == "progress":
        html = html.replace('class="step" data-step="0"', 'class="step is-on" data-step="0"')
        html = html[: html.index('\n  <div class="step" data-step="1"')] + "\n</div>"
    return html


def glimpse(name):
    """The upper part of one of the app's screens, standing still on a page. Its bars and squares play once, when it is reached (site.js)."""
    if name == "today":  # as it stands part of the way through a day
        return f'<div class="glimpse" aria-hidden="true"><div class="phone">{screen("clock")}{screen("today")}</div></div>'
    html = re.search(rf'<div class="shot[^>]*data-screen="{name}".*?\n</div>', SCREENS, re.S)[0].replace(' data-screen="' + name + '"', "")
    if name == "progress":  # Patterns is its second step
        html = html[: html.index('\n  <div class="step" data-step="0"')] + "\n  " + html[html.index('<div class="step" data-step="1"'):].replace('class="step"', 'class="step is-on"', 1)
        seen = {1: 3, 15: 2, 22: 2, 23: 2, 28: 3, 29: 3, 30: 2}
        html = html.replace(' data-lasts></div>', ">" + "".join(f'<i style="--k:{j}"{f" class={chr(34)}t{seen[j]}{chr(34)}" if j in seen else ""}>{j}</i>' for j in range(1, 31)) + "</div>")
    html = html.replace('class="shot', 'class="shot is-shown', 1)
    return f'<div class="glimpse" aria-hidden="true"><div class="phone">{screen("clock")}{html}</div></div>'


def ring():
    """Day 2 of a 14-day cycle: day 1 left open, some later days already revised in passing."""
    def arc(a, b, r):
        pt = lambda d: f"{98 + math.cos(math.radians(d - 90)) * r:.2f} {98 + math.sin(math.radians(d - 90)) * r:.2f}"
        return f"M{pt(a)}A{r} {r} 0 0 1 {pt(b)}"
    day, done = 360 / 14, {3: (0.35, 0.6), 4: (0, 0), 5: (0, 1), 6: (0.3, 0.8), 7: (0.35, 0.95), 8: (0.35, 0.65), 9: (0.35, 0.75), 13: (0, 0.12)}
    out = "".join(f'<path d="{arc(day * i + 1.5, day * (i + 1) - 1.5, 85)}"/>' for i in range(14)) + f'<path class="seg-open" data-seg-open d="{arc(1.5, day * 0.82, 85)}"/>'
    out += "".join(f'<path class="seg-was" d="{arc(day * i + 1.5 + (day - 3) * a, day * i + 1.5 + (day - 3) * b, 85)}"/>' for i, (a, b) in done.items() if b > a)
    return f'<svg viewBox="0 0 196 196">{out}<path class="seg-was" data-seg-day="1" style="opacity:0" d="{arc(1.5, day - 1.5, 85)}"/><path class="seg-was" data-seg-day="2" style="opacity:0" d="{arc(day + 1.5, day * 2 - 1.5, 85)}"/><path class="seg-now" d="{arc(day + 1.5, day * 2 - 1.5, 96)}"/></svg>'


# The app's skins on its Appearance screen: ground, panel, action, gold, quiet and title colours, by night then by day (src/theme/skins.ts).
WEARS = (("qiyam", "Qiyam", "قيام", "1.25em", "0C0F1A 1E2A4A 3D5090 D9B56A 232A3E EEF0F7", "EEF0F5 1E2A4A 2B3A66 D8B465 E1E5EE 1B2033"),
         ("riwaya", "Riwaya", "رواية", ".875em", "14100D 3B2A22 B2593A D9B56A 2F2620 F4ECE0", "F4EFE6 3B2A22 9A4A2E D9A55A EAE2D4 2A211C"),
         ("hajar", "Hajar", "حجر", ".5em", "0E0F11 23272B 4A5058 C9A55C 25282C EEEDE9", "ECECEA 23272B 2F3439 C9A55C DFDFDB 1C1F22"),
         ("ward", "Ward", "ورد", "1.625em", "140D11 4A2338 A44B71 E8B98A 30232A F6EAEF", "F7EEF0 4A2338 8A395B E8B98A EFE0E4 2E1C25"),
         ("bahr", "Bahr", "بحر", "1.375em", "0A1114 123F4A 227585 D9B56A 1F2C31 E9F2F2", "EDF3F3 123F4A 17606F E0BC7A DCE8E8 16262A"))


def wears():
    """The rows of skins. Each has its own colours, whichever one the page is wearing."""
    out = ""
    for key, name, arabic, corner, night, day in WEARS:
        style = "".join(f"--{t}{i}:#{c};" for t, line in (("n", night), ("d", day)) for i, c in enumerate(line.split()))
        out += f'<div class="wear-a" data-do="skin:{key}" data-say="{name}" data-wear="{key}" style="{style}--r:{corner}"><p class="mini"><span lang="ar" dir="rtl">{arabic}</span><i></i></p><p><b>{name}</b><em>In use</em><span class="dots"><i></i><i></i><i></i></span></p></div>'
    return out


def tabs(now):
    """The app's tab bar, on one of its main pages."""
    html = re.search(r'<div class="tabs">(.*?)</div>', (ROOT / "tools/screens.html").read_text(encoding="utf-8"))[1].replace(' class="is-now"', "").replace("{{i:sunny}}", "{{i:sunny-outline}}")
    solid = {"people": "people", "you": "person"}[now]
    return html.replace(f'<span data-do="tab:{now}"', f'<span class="is-now" data-do="tab:{now}"').replace("{{i:" + solid + "-outline}}", "{{i:" + solid + "}}")


TONES = "".join(f'<p data-tone-of="{t}"{do}><span class="mini"><i></i><i></i><i></i></span><small>{n}</small></p>' for t, n, do in
                (("morning", "Morning", ""), ("day", "Day", ' data-do="tone:day" data-say="Day"'), ("night", "Night", ' data-do="tone:night" data-say="Night"')))
HEAD = '<div class="head-row"><p class="back" data-do="back">{{i:chevron-back}}<span data-f="back"></span></p><span class="rnd" data-f="close" data-do="leave" data-say="Close recording">{{i:close}}</span></div>'
TOUR = held((ROOT / "tools/tour.html").read_text(encoding="utf-8")).replace("{{HEAD}}", HEAD).replace("{{TONES}}", TONES).replace("{{SKINS}}", wears())
TOUR = icons(re.sub(r"\{\{TABS:(\w+)\}\}", lambda m: tabs(m[1]), TOUR)).strip().replace("{{RING}}", ring())
TOUR = re.sub(r"\{\{SCREEN:(\w+)\}\}", lambda m: screen(m[1]).replace(f'data-screen="{m[1]}" aria-hidden="true"', f'data-screen="{m[1]}"'), TOUR)
TOUR = re.sub(r"<(h[34])", r'<\1 role="presentation"', TOUR)  # the page has its own headings


def tour_at(shot):
    return TOUR.replace('<figure class="phone"', f'<figure class="phone" data-start="{shot}"', 1).replace('data-shot="today" class="is-on"', 'data-shot="today"').replace(f'data-shot="{shot}"', f'data-shot="{shot}" class="is-on"')


# The home page's scene: the garden, and a phone with the app's own screens, rebuilt so they can move, answer to the visitor and change with the skin.
STAGE = f"""<canvas id="grove" aria-hidden="true"></canvas>
<div class="device">
{SCREENS}
</div>
<div id="svh"></div><div class="plots" role="group" aria-label="Parts of the app"></div><div class="spot-nav" inert><button type="button" data-spot-go="back">Back</button><button type="button" data-spot-go="next">Next</button></div>
<button type="button" class="on" aria-label="Next"></button><p class="bed-name" aria-hidden="true"><b></b><span lang="ar" dir="rtl"></span></p><p class="sr-only" id="live" aria-live="polite"></p>"""
# The skin and time of day someone picked travel in the last part of the address (#~ward.day), which browsers never send to a server. This reads them before anything is drawn.
WEAR = "(function(d,s,m){m=/~(\\w+)\\.(night|day)$/.exec(location.hash);if(m&&s[m[1]]){d.skin=m[1];d.tone=m[2]}window.SururSky=s;document.querySelector('meta[name=theme-color]').content=s[d.skin][d.tone]})(document.documentElement.dataset," + json.dumps(LOOK["sky"], separators=(",", ":")) + ")"
TONE = '<button type="button" class="tone" data-tone-switch aria-pressed="false" aria-label="Daytime" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><mask id="bite"><rect width="24" height="24" fill="#fff"/><circle cx="17.5" cy="7" r="7.500" fill="#000"/></mask><circle class="orb" cx="12" cy="12" r="9" mask="url(#bite)"/><g><path d="M12 1.500v2.600M12 19.900v2.600M1.500 12h2.600M19.900 12h2.600M4.600 4.600l1.800 1.800M17.600 17.600l1.800 1.800M4.600 19.400l1.800-1.800M17.600 6.400l1.800-1.800"/></g></svg></button>'

# The skin button beside it, and the five it opens, drawn like the garden's own plants.
SKINS = "".join(f'<button type="button" role="radio" data-look="{k}" aria-checked="false" aria-label="{n}, {p}"><canvas></canvas><span>{n}</span></button>' for k, n, p in
                (("qiyam", "Qiyam", "orange trees"), ("ward", "Ward", "roses"), ("riwaya", "Riwaya", "olive trees"), ("hajar", "Hajar", "cypresses"), ("bahr", "Bahr", "palms")))
WEARING = f'<button type="button" class="wearing" data-skins-open aria-expanded="false" aria-controls="skins" aria-label="Skin" hidden><canvas></canvas></button><span class="wardrobe" id="skins" hidden><span class="skins" role="radiogroup" aria-label="Skin">{SKINS}</span></span>'


def store():
    """The download buttons. The home page marks each with data-store, so the bar never repeats one already on screen."""
    def link(cls, attrs="", label="Download for free"):
        return f'<a class="{cls}" href="{html.escape(STORE_URL)}"{attrs}>{label}</a>'
    if not RELEASED:
        return {"{{STORE_BAR}}": "", "{{STORE_JOIN}}": '<p class="soon">Coming soon to the App Store</p>', "{{STORE_QR}}": "", "{{STORE_ONLY}}": "",
                "{{STORE_WHERE}}": "Surūr is coming soon to the App Store, for iPhone and iPad."}
    return {"{{STORE_ONLY}}": link("join", " data-store"), "{{STORE_QR}}": '<figure class="qr"><img src="assets/img/app-store-qr.svg" width="31" height="31" alt="QR code for Surūr on the App Store"><figcaption>Scan with your iPhone</figcaption></figure>',
            "{{STORE_WHERE}}": f'<a href="{html.escape(STORE_URL)}">On the App Store</a>, for iPhone and iPad.', "{{STORE_BAR}}": link("join", ' tabindex="-1"', "Download"), "{{STORE_JOIN}}": link("join", " data-store")}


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
    trial = name == "preview.html"  # a new home page for the owner to try: not in the sitemap or linked
    home = name == "index.html" or trial
    url = BASE + ("" if name == "index.html" else name)
    tour = "{{TOUR" in body
    planner = 'id="planner"' in body
    body = body.replace("{{TOUR}}", TOUR)
    body = re.sub(r"\{\{TOUR:(\w+)\}\}", lambda m: tour_at(m[1]), body)  # the same phone, opened on another screen
    body = re.sub(r"\{\{GLIMPSE:(\w+)\}\}", lambda m: glimpse(m[1]), body)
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
        bar = '<a class="how" href="how-it-works.html">How it works</a>'
    else:
        bar = '<nav aria-label="Main">' + "".join(f'<a href="{h}"{here(h)}>{l}</a>' for h, l in LINKS if h in BAR) + "</nav>"
    foot = "".join(f'<a href="{h}"{here(h)}>{"Planner" if home and l == "Revision planner" else l}</a>' for h, l in LINKS if not (home and h in ("index.html", "how-it-works.html", "support.html", "delete-account.html")))  # one line on a phone: How it works is in the bar, and Support is on Questions
    stage = STAGE.replace('dir="rtl"></span></p>', 'dir="rtl"></span><em></em></p>') if trial else STAGE  # it also says which day a surah is on
    return f"""<!doctype html>
<html lang="en-GB" data-skin="qiyam" data-tone="night"{" class=\"is-home\"" if home else ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
{'<meta name="robots" content="noindex">' if meta.get("noindex") else f'<link rel="canonical" href="{url}">'}
<meta name="theme-color" content="#1A2036">
<script>{WEAR}</script>
<meta property="og:type" content="website">
<meta property="og:site_name" content="Surūr">
<meta property="og:title" content="{html.escape(meta.get("card", title))}">
<meta property="og:description" content="{html.escape(meta.get("card_text", desc))}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/img/link-preview.jpg?v={V}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Surūr. Keep your hifdh alive. The app’s Today screen in a garden at night.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon-32.png?v={V}" sizes="32x32">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png?v={V}">
<link rel="preload" href="assets/fonts/literata-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/source-sans-3-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/skins.css?v={V}">
<link rel="stylesheet" href="assets/site.css?v={V}">
{f'<link rel="stylesheet" href="assets/app.css?v={V}">{chr(10)}' if home or "class=\"shot" in body else ""}{f'<link rel="stylesheet" href="assets/home-next.css?v={V}">{chr(10)}' if trial else ""}{schema}<script src="assets/site.js?v={V}" defer></script>
<script src="assets/quran-data.js?v={V}" defer></script>
<script src="assets/garden-plan.js?v={V}" defer></script>
<script src="assets/garden.js?v={V}" defer></script>{f'{chr(10)}<script src="assets/cycle-data.js?v={V}" defer></script>{chr(10)}<script src="assets/cycle.js?v={V}" defer></script>{chr(10)}<script src="assets/app.js?v={V}" defer></script>{chr(10)}{f"""<script src="assets/planner.js?v={V}" defer></script>{chr(10)}<script src="assets/home-next.js?v={V}" defer></script>""" if trial else f"""<script src="assets/home.js?v={V}" defer></script>"""}' if home else f'{chr(10)}<script src="assets/cycle-data.js?v={V}" defer></script>{chr(10)}<script src="assets/cycle.js?v={V}" defer></script>{chr(10)}<script src="assets/app.js?v={V}" defer></script>{chr(10)}<script src="assets/tour.js?v={V}" defer></script>' if tour else f'{chr(10)}<script src="assets/cycle-data.js?v={V}" defer></script>{chr(10)}<script src="assets/cycle.js?v={V}" defer></script>{chr(10)}<script src="assets/planner.js?v={V}" defer></script>' if planner else ''}
</head>
<body class="{'home' if home else 'sub'}">
<a class="skip" href="#main">Skip to content</a>
{re.sub(r'(src="assets/img/[^"?]+)"', rf'\1?v={V}"', stage) if home else ''}
<header class="bar" data-bar>
  <a class="mark" href="{'#top' if home else 'index.html'}">{MARK}Surūr</a>
  <span class="top">{WEARING}{TONE}{bar}{store()["{{STORE_BAR}}"]}</span>
</header>

<main id="main">
{body.strip()}
</main>

<nav class="foot" aria-label="More about Surūr">{foot}</nav>
</body>
</html>
"""


def names_once():
    """Stops the build if a script declares the same name twice at its top level: the later one silently replaces the other (it stopped swiping on phones in v109 to v111)."""
    for f in sorted((ROOT / "assets").glob("*.js")):
        names = []
        for line in f.read_text(encoding="utf-8").splitlines():
            if m := re.match(r"  (?:async )?function (\w+)", line):
                names.append(m[1])
            elif m := re.match(r"  (?:var|let|const) (.*)", line):
                text = re.sub(r"'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"", "0", m[1])
                depth, top = 0, ""
                for c in text:  # what stands outside any bracket
                    depth += c in "([{"
                    if depth == 0:
                        top += c
                    depth -= c in ")]}"
                    if c == ";" and depth == 0:
                        break
                names += re.findall(r"(?:^|,)\s*(\w+)\s*(?==|,|;|$)", top)
        twice = sorted({n for n in names if names.count(n) > 1})
        if twice:
            sys.exit(f"{f.name} declares a name twice: {', '.join(twice)}")


def main():
    names_once()
    listed = []
    if PREVIEW:
        shutil.rmtree(OUT, ignore_errors=True)
        shutil.copytree(ROOT / "assets", OUT / "assets")
    for src in sorted((ROOT / "pages").glob("*.html")):
        raw = held(src.read_text(encoding="utf-8"))
        head, body = raw.split("\n---\n", 1)
        out = page(src.name, json.loads(head), body)
        if src.name == "404.html":  # shown at any address, so its links start from the root
            out = re.sub(r'(href|src)="(?!https?:|mailto:|#|/)', r'\1="/', out)
        (OUT / src.name).write_text(out, encoding="utf-8")
        print("built", src.name)
        if not json.loads(head).get("noindex"):
            listed.append(BASE + ("" if src.name == "index.html" else src.name))
    if PREVIEW:
        return
    urls = "".join(f"  <url><loc>{u}</loc></url>\n" for u in sorted(listed))
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n", encoding="utf-8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n", encoding="utf-8")
    (ROOT / "CNAME").write_text(BASE.split("/")[2] + "\n", encoding="utf-8")  # tells GitHub Pages the domain


if __name__ == "__main__":
    main()

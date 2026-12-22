#!/usr/bin/env python3
"""Builds the site's HTML pages from pages/*.html, adding the shared head, header and footer.

Run from the repository root:  python3 tools/build.py
Each page file starts with a JSON block of metadata, then a line '---', then its <main> content.
"""
import json, pathlib, random, html

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://masruru675-blip.github.io/surur-app-info/"

# The public TestFlight link. Paste it between the quotes and run this script: every "Join the beta" button appears.
# While it is empty the site says sign-up isn't open and shows no such button.
BETA_URL = ""

MARK = ('<svg viewBox="263 343 497 337" aria-hidden="true" focusable="false">'
        '<path fill="currentColor" d="M263 461h73v146h74V431h72v176h66V431h73v176h66V343h73v337H263z"/></svg>')

NAV = [("index.html", "Garden", ""), ("about.html", "About", ""), ("how-it-works.html", "How it works", "hide-sm"), ("pricing.html", "Pricing", "hide-sm"),
       ("faq.html", "Questions", "hide-sm"), ("support.html", "Support", "hide-sm")]

FOOT = [("index.html", "Garden"), ("about.html", "About"), ("how-it-works.html", "How it works"), ("pricing.html", "Pricing"),
        ("faq.html", "Questions"), ("support.html", "Support"), ("privacy.html", "Privacy"),
        ("delete-account.html", "Delete account")]


def stars(seed=7, n=34, w=1200, h=700, cls="stars", twinkle=0):
    """A sparse field of eight-point stars, as on Qiyam's deep panels.
    With twinkle, that many stars get a slow, staggered fade (off under Reduce Motion)."""
    rnd = random.Random(seed)
    out = []
    for i in range(n):
        x, y = rnd.uniform(0, w), rnd.uniform(0, h)
        r = rnd.choice([2.2, 2.6, 3.2, 4.4, 6])
        o = rnd.choice([0.35, 0.5, 0.7, 0.9])
        tw = f' class="tw" style="animation-delay:-{rnd.uniform(0, 6):.1f}s"' if i < twinkle else ""
        out.append(f'<g transform="translate({x:.0f} {y:.0f})" opacity="{o}"><g{tw}>'
                   f'<rect x="{-r:.1f}" y="{-r:.1f}" width="{2*r:.1f}" height="{2*r:.1f}"/>'
                   f'<rect x="{-r:.1f}" y="{-r:.1f}" width="{2*r:.1f}" height="{2*r:.1f}" transform="rotate(45)"/></g></g>')
    return (f'<svg class="{cls}" viewBox="0 0 {w} {h}" preserveAspectRatio="{"xMidYMid" if cls == "sky" else "xMaxYMin"} slice" aria-hidden="true" focusable="false">'
            f'<g fill="currentColor">{"".join(out)}</g></svg>')


def beta():
    """The parts of the home page that depend on whether anyone can join the beta."""
    if BETA_URL:
        url = html.escape(BETA_URL)
        join = f'<a class="gs-join" href="{url}" data-beta>Join the beta</a>'
        return {"{{BETA_BAR}}": join.replace("data-beta", 'tabindex="-1"'), "{{BETA_HERO}}": join, "{{BETA_END}}": join,
                "{{BETA_CUE}}": '<a class="gs-cue" href="#start">See how it works</a>', "{{BETA_NOTE}}": "In beta on iPhone."}
    return {"{{BETA_BAR}}": "", "{{BETA_CUE}}": "", "{{BETA_HERO}}": '<a class="gs-join" href="#start">See how it works</a>',
            "{{BETA_END}}": '<a class="gs-join" href="how-it-works.html">Read how it works</a>',
            "{{BETA_NOTE}}": "In beta on iPhone. Sign-up isn’t open yet."}


def page(name, meta, body):
    title = meta["title"]
    desc = meta["description"]
    url = BASE + ("" if name == "index.html" else name)
    bare = meta.get("bare")
    robots = '\n<meta name="robots" content="noindex">' if meta.get("noindex") else ""
    nav = "".join(
        f'<li><a href="{href}"{" aria-current=\"page\"" if href == name else ""}{f" class=\"{cls}\"" if cls else ""}>{label}</a></li>'
        for href, label, cls in NAV)
    foot = "".join(f'<li><a href="{h}">{l}</a></li>' for h, l in FOOT)
    schema = ""
    for block in meta.get("schema", []):
        schema += '<script type="application/ld+json">' + json.dumps(block, ensure_ascii=False) + "</script>\n"
    script = '<script src="assets/spine.js?v=18" defer></script>\n' if meta.get("spine") else '<script src="assets/site.js?v=18" defer></script>\n'
    for extra in meta.get("scripts", []):
        script += f'<script src="assets/{extra}" defer></script>\n'
    for sheet in meta.get("styles", []):
        script = f'<link rel="stylesheet" href="assets/{sheet}">\n' + script
    body = body.replace("{{STARS}}", stars()).replace("{{SKY}}", stars(seed=11, n=64, w=1600, h=900, cls="sky", twinkle=14))
    for token, value in beta().items():
        body = body.replace(token, value)
    body_cls = f' class="{meta["body_class"]}"' if meta.get("body_class") else ""
    header = "" if bare else f"""<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="index.html" translate="no">{MARK}<span>Surūr</span></a>
    <nav aria-label="Main"><ul class="nav">{nav}</ul></nav>
  </div>
</header>
"""
    footer = "" if bare else f"""<footer class="site-footer">
  <div class="wrap">
    <nav aria-label="Footer"><ul>{foot}</ul></nav>
    <p>Surūr is a private Qur’an hifdh journal for iPhone. It is in beta and not yet on the App Store.</p>
  </div>
</footer>
"""
    # A bare page brings its own <main>.
    content = body.strip() if bare else f'<main id="main">\n{body.strip()}\n</main>'
    return f"""<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">{robots}
<meta name="theme-color" content="#EEF0F5" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0C0F1A" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Surūr">
<meta property="og:title" content="{html.escape(meta.get('og_title', title))}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Surūr: a truthful record of your hifdh.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/literata-600.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="assets/fonts/source-sans-3-400.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="assets/site.css?v=19">
{schema}{script}</head>
<body{body_cls}>
{header}{content}
{footer}</body>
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

#!/usr/bin/env python3
"""Draws the site's logo pictures from the app's own icon, into assets/img. The email banner goes to tools/next/img, held until the app's next build is out.

Run from the repository root when the app's icon changes:  python3 tools/logo-from-app.py [path to the app]
It reads the app's assets/icon.png and scripts/render-icon.py. The mark beside the name in the header is written as tools/mark.svg.
"""
import importlib.util, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT.parent / "surur").resolve()
OUT, HELD = ROOT / "assets/img", ROOT / "tools/next/img"
FONT = APP / "node_modules/@expo-google-fonts/literata/600SemiBold/Literata_600SemiBold.ttf"
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("render_icon", APP / "scripts/render-icon.py")
app = importlib.util.module_from_spec(spec)
spec.loader.exec_module(app)

_, faded, halfway, bright = app.VARIANTS["icon.png"]
PETALS = []
for i in range(app.PETALS):
    t = i / (app.PETALS - 1) * 2
    colour = app.between(app.rgb(faded), app.rgb(halfway), t) if t <= 1 else app.between(app.rgb(halfway), app.rgb(bright), t - 1)
    PETALS.append((app.petal(math.tau * (i + 1) / app.PETALS), colour))
EDGE = 50 - app.OUTER  # the empty margin around the mark on the icon


def mark(size):
    """The petals alone, on nothing, reaching the edges."""
    big, scale = size * 4, size * 4 / (100 - 2 * EDGE)
    image = Image.new("RGBA", (big, big))
    pen = ImageDraw.Draw(image)
    for shape, colour in PETALS:
        pen.polygon([((x - EDGE) * scale, (y - EDGE) * scale) for x, y in shape], fill=colour + (255,))
    return image.resize((size, size), Image.LANCZOS)


def fill(image, box):
    """The picture without the old name: only its letters are covered, by the mist around them, so no edge shows."""
    whole = np.asarray(image, float)
    x, y, X, Y = box
    letters = np.zeros(whole.shape[:2], np.uint8)
    letters[y:Y, x:X] = (whole[y:Y, x:X].mean(axis=2) > 104) * 255
    letters = Image.fromarray(letters).filter(ImageFilter.MaxFilter(17))
    keep = 1 - np.asarray(letters, float) / 255

    def blur(a, r):
        k = np.exp(-np.arange(-3 * r, 3 * r + 1) ** 2 / (2 * r * r)); k /= k.sum()
        for axis in (0, 1):
            a = np.apply_along_axis(lambda line: np.convolve(np.pad(line, 3 * r, mode="edge"), k, "valid"), axis, a)
        return a

    out = np.zeros_like(whole); known = np.zeros(keep.shape)
    for r in (6, 12, 24, 48):  # the nearest ground first, then further out where a letter is wide
        weight = blur(keep, r); share = np.clip(weight * 4, 0, 1) * (1 - known)
        out += np.stack([blur(whole[..., c] * keep, r) for c in range(3)], 2) / np.maximum(weight, 1e-4)[..., None] * share[..., None]
        known += share
    soft = np.asarray(letters.filter(ImageFilter.GaussianBlur(3)), float)[..., None] / 255
    soft = np.maximum(soft, 1 - keep[..., None])
    return Image.fromarray(np.clip(whole * (1 - soft) + out / np.maximum(known, 1e-4)[..., None] * soft, 0, 255).astype(np.uint8))


def lockup(name, clean, middle, size, colour, quality):
    """The mark and the name together, in place of the name alone, on the pictures as they were (tools/next/plain). `clean` is the box the old name stands in."""
    image = Image.open(ROOT / "tools/next/plain" / name).convert("RGB")
    image = fill(image, clean)
    font, pen = ImageFont.truetype(str(FONT), size), ImageDraw.Draw(image)
    left, top, right, foot = pen.textbbox((0, 0), "Surūr", font=font, anchor="ls")
    cap = -pen.textbbox((0, 0), "S", font=font, anchor="ls")[1]
    side = round(cap * 1.3); gap = round(cap * 0.38)
    start = image.width // 2 - (side + gap + right - left) // 2
    petals = mark(side)
    image.paste(petals, (start, round(middle - side / 2)), petals)
    pen.text((start + side + gap - left, middle + cap / 2), "Surūr", font=font, anchor="ls", fill=colour)
    image.save((HELD if name.startswith("email") else OUT) / name, quality=quality, optimize=True, progressive=name.startswith("email"))


HELD.mkdir(parents=True, exist_ok=True)
icon = Image.open(APP / "assets/icon.png").convert("RGB")
for name, size in (("apple-touch-icon.png", 180), ("icon-128.png", 128), ("favicon-32.png", 32)):
    # Small sizes come in closer, so the petals still read in a browser tab.
    trim = 0.075 if size == 32 else 0
    icon.crop([round(icon.width * k) for k in (trim, trim, 1 - trim, 1 - trim)]).resize((size, size), Image.LANCZOS).save(OUT / name, optimize=True)
lockup("link-preview.jpg", (395, 12, 812, 170), 94, 122, (238, 240, 247), 88)
lockup("email-banner.jpg", (385, 50, 742, 200), 124, 96, (246, 241, 228), 90)


def path(k):
    a, turn = [(0, -app.INNER), (-app.HALF * 4 / 3, -app.INNER - 8), (-app.HALF * 4 / 3, -app.OUTER + 9), (0, -app.OUTER)], math.tau * (k + 1) / app.PETALS
    c, s = math.cos(turn), math.sin(turn)
    at = lambda p: f"{50 + p[0] * c - p[1] * s:.1f} {50 + p[0] * s + p[1] * c:.1f}"
    other = [(-x, y) for x, y in reversed(a)]
    return f"M{at(a[0])}C{at(a[1])} {at(a[2])} {at(a[3])}C{at(other[1])} {at(other[2])} {at(other[3])}Z"


# Beside the name the petals take the skin's own colour, from faded to full, so the mark reads on every ground by day and by night.
petals = "".join(f'<path d="{path(k)}" opacity="{0.35 + 0.65 * k / (app.PETALS - 1):.2f}"/>' for k in range(app.PETALS))
(ROOT / "tools/mark.svg").write_text(f'<svg class="petals" viewBox="{EDGE} {EDGE} {100 - 2 * EDGE} {100 - 2 * EDGE}" aria-hidden="true">{petals}</svg>\n')
print("wrote the icons and link-preview.jpg to assets/img, tools/mark.svg, and the held email banner to tools/next/img")

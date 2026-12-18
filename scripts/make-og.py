"""Makes public/og.png (1200x630), the picture shown when the site link is shared
(LinkedIn, WhatsApp, X, Slack) and used by search engines.

  python scripts/make-og.py

Reads content/profile.json and public/photo.jpg. Re-run after changing the photo,
name or headline. Needs: pip install pillow numpy
"""
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
W, H = 1200, 630
INK = (12, 17, 22)
PAPER = (238, 235, 226)
MUTED = (150, 160, 166)
TEAL = (78, 190, 184)
AMBER = (232, 170, 70)

profile = json.loads((ROOT / "content" / "profile.json").read_text(encoding="utf-8"))


def font(names, size):
    for n in names:
        for d in (Path("C:/Windows/Fonts"), Path("/usr/share/fonts/truetype/dejavu"), Path("/Library/Fonts")):
            if (d / n).exists():
                return ImageFont.truetype(str(d / n), size)
    return ImageFont.load_default(size)


SERIF = ["georgia.ttf", "DejaVuSerif.ttf"]
SERIF_I = ["georgiai.ttf", "DejaVuSerif-Italic.ttf"]
SANS = ["segoeui.ttf", "DejaVuSans.ttf"]
MONO = ["consola.ttf", "DejaVuSansMono.ttf"]

img = Image.new("RGB", (W, H), INK)

# Topographic contours: iso-lines of a smooth random field (same idea as the hero)
ys, xs = np.mgrid[0:H, 0:W] / 260.0
field = (
    np.sin(xs * 1.3 + 0.7) * np.cos(ys * 1.1 - 0.4)
    + 0.6 * np.sin(xs * 0.6 - ys * 1.7 + 2.0)
    + 0.4 * np.cos(xs * 2.3 + ys * 0.8)
)
bands = (field * 7) % 1.0
lines = (bands < 0.06).astype(np.uint8) * 255
contour = Image.fromarray(lines).filter(ImageFilter.GaussianBlur(0.6))
img.paste(Image.new("RGB", (W, H), (34, 58, 62)), (0, 0), contour)

d = ImageDraw.Draw(img)

# Photo on the right in a light frame
photo = Image.open(ROOT / "public" / "photo.jpg").convert("RGB")
pw, ph = 330, 412
photo = photo.resize((pw, ph), Image.LANCZOS)
px, py = W - pw - 80, (H - ph) // 2
d.rounded_rectangle((px - 10, py - 10, px + pw + 10, py + ph + 10), 18, fill=(28, 34, 40), outline=(60, 70, 78))
mask = Image.new("L", (pw, ph), 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, pw, ph), 12, fill=255)
img.paste(photo, (px, py), mask)

# Text
x = 80
first, *rest = profile["name"].split(" ")
d.text((x, 92), "● " + profile["headline"].split("·")[0].strip().upper(), font=font(MONO, 22), fill=TEAL)
d.text((x, 140), first, font=font(SERIF, 96), fill=PAPER)
d.text((x, 240), " ".join(rest), font=font(SERIF_I, 96), fill=TEAL)
alt = profile.get("alternateName", "")
handle = profile.get("handle", "")
sub = " · ".join(s for s in [f"also known as {alt}" if alt else "", f"@{handle}" if handle else ""] if s)
d.text((x, 368), sub, font=font(MONO, 24), fill=MUTED)
areas = "Machine Learning · LLM Agents · Full-Stack"
d.text((x, 430), areas, font=font(SANS, 30), fill=PAPER)
d.line((x, 500, x + 64, 500), fill=AMBER, width=3)
d.text((x, 520), "inamjadoon.github.io", font=font(MONO, 26), fill=AMBER)

out = ROOT / "public" / "og.png"
img.save(out, optimize=True)
print(f"ok {out.relative_to(ROOT)} {out.stat().st_size // 1024} KB")

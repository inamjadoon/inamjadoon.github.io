"""Makes small .webp copies of demo screenshots for the site.

  python scripts/shrink-images.py

Reads public/images/projects/*/demo.png and writes demo.webp next to it
(1200 px wide, top 16:10 crop, quality 80). Needs: pip install pillow
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
for png in sorted((ROOT / "public" / "images" / "projects").glob("*/demo.png")):
    im = Image.open(png).convert("RGB")
    w, h = im.size
    im = im.crop((0, 0, w, min(h, round(w * 10 / 16))))  # keep the top of the page, 16:10
    im = im.resize((1200, round(1200 * im.height / im.width)), Image.LANCZOS)
    out = png.with_suffix(".webp")
    im.save(out, "WEBP", quality=80, method=6)
    print(f"ok {out.relative_to(ROOT)}  {out.stat().st_size // 1024} KB")

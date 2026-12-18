"""Adds images to a project page.

  python scripts/add-images.py <project-slug> <image> [<image> ...]

Each image is resized (max 1600 px wide), saved as .webp in
public/images/projects/<slug>/, and a `gallery:` snippet is printed for you to
paste into content/projects/<slug>.md. Name your files well: the file name
becomes the caption ("Sensor readings.png" -> "Sensor readings").
Needs: pip install pillow
"""
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
if len(sys.argv) < 3:
    sys.exit(__doc__)

slug, files = sys.argv[1], sys.argv[2:]
out_dir = ROOT / "public" / "images" / "projects" / slug
out_dir.mkdir(parents=True, exist_ok=True)

print("gallery:")
for f in files:
    src = Path(f)
    name = re.sub(r"[^a-z0-9]+", "-", src.stem.lower()).strip("-")
    im = Image.open(src)
    im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
    if im.width > 1600:
        im = im.resize((1600, round(1600 * im.height / im.width)), Image.LANCZOS)
    out = out_dir / f"{name}.webp"
    im.save(out, "WEBP", quality=82, method=6)
    caption = src.stem.replace("_", " ").replace("-", " ").strip().capitalize()
    print(f"  - src: /images/projects/{slug}/{name}.webp   # {im.width}x{im.height}, {out.stat().st_size // 1024} KB")
    print(f"    caption: {caption}")

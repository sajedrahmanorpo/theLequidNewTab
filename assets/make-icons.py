"""Generate the extension PNG icons (16/32/48/128) next to this script.

Needs Pillow:  pip install pillow
Run:           python3 assets/make-icons.py
"""
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent

for size in (16, 32, 48, 128):
    s = size * 4
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.234),
                        fill=(11, 46, 53, 255))
    cx, top = s / 2, s * 0.17
    w, h = s * 0.44, s * 0.62
    width = max(2, int(s * 0.055))
    d.pieslice([cx - w / 2, top + h - w, cx + w / 2, top + h], 0, 180,
               outline=(234, 244, 242, 255), width=width)
    d.line([(cx, top), (cx - w / 2, top + h - w / 2)],
           fill=(234, 244, 242, 255), width=width)
    d.line([(cx, top), (cx + w / 2, top + h - w / 2)],
           fill=(234, 244, 242, 255), width=width)
    im.resize((size, size), Image.LANCZOS).save(HERE / f"icon-{size}.png")
    print(f"icon-{size}.png")

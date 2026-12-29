"""The small product beside each word of the menu bar: public/nav/s-<menu>.webp. One clear product each, chosen by eye 2026-12-29 (groups were too small to read).
Each line: menu, source photo, the part of its width to keep. Run again after a change."""
from PIL import Image
PICK = [("kits", "p/36615", 0, 1), ("juice", "p/25690", 0, 1), ("salts", "p/48610", .56, 1), ("pods", "p/50445", 0, 1), ("pouches", "nav/36750", 0, 1), ("brands", "p/35516", 0, 1), ("new", "nav/50779", .66, 1), ("offers", "nav/41011", 0, 1)]
for k, f, a, b in PICK:
    i = Image.open(f"public/{f}.webp").convert("RGBA"); i = i.crop((round(i.width * a), 0, round(i.width * b), i.height)); i = i.crop(i.getchannel("A").point(lambda v: 255 * (v > 24)).getbbox())
    i.thumbnail((132, 144), Image.LANCZOS); i.save(f"public/nav/s-{k}.webp", quality=88, method=6); print(k, i.size)

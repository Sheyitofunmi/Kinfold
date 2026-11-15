"""Cut every chosen garment out of the prompt sheets into its own transparent WebP.

Run from /home/claude/sheets:  python3 -I cut.py /home/claude/kinfold/public/garments
Prints one JSON line per picture: path, width, height, average colour, luminance.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(sys.argv[1])
MAX_H = 1400
records = []


def trim(im):
    box = im.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox()
    return im.crop(box) if box else im


def centre_on(im, cx):
    """Pad so that x = cx sits in the exact middle (the hook, or the garment's centre)."""
    half = max(cx, im.width - cx)
    canvas = Image.new("RGBA", (int(round(half * 2)), im.height), (0, 0, 0, 0))
    canvas.paste(im, (int(round(half - cx)), 0))
    return canvas


def hook_x(im):
    """Mean x of the opaque pixels in the top 3% of rows: the hook of the hanger."""
    alpha = im.getchannel("A")
    rows = max(3, int(im.height * 0.03))
    xs = [x for y in range(rows) for x in range(im.width) if alpha.getpixel((x, y)) > 60]
    return sum(xs) / len(xs) if xs else im.width / 2


def stats(im):
    small = im.copy()
    small.thumbnail((120, 120))
    total = r = g = b = 0
    for pr, pg, pb, pa in small.getdata():
        if pa > 200:
            total += 1
            r += pr
            g += pg
            b += pb
    r, g, b = (r / total, g / total, b / total) if total else (128, 128, 128)
    lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
    return "#%02x%02x%02x" % (int(r), int(g), int(b)), round(lum, 3)


def save(im, rel, hung):
    im = trim(im)
    im = centre_on(im, hook_x(im) if hung else im.width / 2)
    if im.height > MAX_H:
        im = im.resize((round(im.width * MAX_H / im.height), MAX_H), Image.LANCZOS)
    path = OUT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "WEBP", quality=88, method=6)
    colour, lum = stats(im)
    records.append({"file": f"/garments/{rel}", "w": im.width, "h": im.height, "colour": colour, "lum": lum})


# ---- Women: front and back views, each crop starts at the hook tip.
front = Image.open("verrel-front.png").convert("RGBA")
back = Image.open("verrel-back.png").convert("RGBA")
women = [
    ("evening-blazer", 0, (79, 552, 175), (76, 515, 176)),
    ("long-trench", 1, (76, 900, 511), (60, 890, 508)),
    ("bias-slip-gown", 2, (76, 913, 848), (60, 901, 845)),
    ("soft-wool-blazer", 3, (80, 550, 1179), (76, 520, 1180)),
    ("liquid-slip-gown", 4, (1024, 936, 177), (1026, 931, 175)),
    ("moon-slip-gown", 5, (1024, 940, 513), (1026, 929, 508)),
    ("field-trench", 6, (1024, 894, 851), (1024, 901, 845)),
    ("gathered-satin-gown", 7, (1024, 938, 1185), (1024, 934, 1184)),
]
for name, _, (fy, fh, fx), (by, bh, bx) in women:
    save(front.crop((fx - 170, fy, fx + 170, fy + fh + 6)), f"women/{name}.webp", True)
    save(back.crop((bx - 170, by, bx + 170, by + bh + 6)), f"women/{name}-back.webp", True)

# ---- Men, part 1: tees and jackets on hangers, each clipped to its own traced outline.
offcut = Image.open("offcut.png").convert("RGBA")
POLYS = {
    0: "52.98 2.08,51.41 3.96,51.81 3.96,52.98 2.45,55.34 2.45,56.12 3.21,56.12 5.47,54.55 7.17,54.36 9.25,51.61 10.38,47.88 15.09,45.92 16.60,44.74 16.60,31.20 23.40,29.24 25.28,25.51 30.94,14.13 53.58,25.51 60.19,28.85 61.70,28.26 82.45,28.65 96.79,45.33 96.79,49.25 96.42,52.00 95.66,56.51 95.66,62.60 96.79,79.47 96.79,80.06 90.38,79.87 61.89,94.39 53.77,83.99 32.08,79.47 24.72,75.94 22.26,64.76 16.79,63.58 16.79,60.24 13.96,59.26 12.08,57.50 10.19,54.95 9.25,54.95 7.17,56.71 5.09,56.71 3.58,55.14 1.89",
    1: "53.85 1.89,52.47 2.83,51.88 3.96,52.28 3.96,53.45 2.45,55.61 2.45,56.59 3.58,56.59 5.28,54.83 7.17,54.83 9.25,52.47 10.00,50.90 11.51,49.14 14.34,46.39 16.60,45.41 16.60,35.60 21.51,30.89 24.53,26.77 31.13,26.37 32.64,21.86 41.32,15.97 54.34,24.80 59.81,29.51 62.08,28.53 86.23,28.53 94.91,28.92 96.79,44.62 96.79,48.55 96.42,52.28 95.47,57.77 95.47,60.32 96.23,64.05 96.60,80.73 96.79,80.93 71.51,80.53 62.08,93.88 54.53,93.88 53.96,92.90 52.64,92.90 51.13,83.87 32.08,79.55 24.72,75.63 21.89,71.11 20.00,64.84 16.60,63.85 16.60,61.89 15.28,58.16 10.38,55.22 9.25,55.22 7.55,56.79 5.66,57.18 3.77,55.81 2.08",
    2: "49.61 1.89,48.43 2.45,47.45 3.96,47.84 3.96,49.02 2.45,51.18 2.45,52.16 3.40,52.16 5.28,50.59 6.98,50.39 9.25,47.65 10.38,46.27 11.70,44.31 14.72,42.15 16.42,40.78 16.60,30.57 21.70,26.45 24.53,22.33 31.32,12.52 52.08,13.70 54.53,25.67 61.51,24.69 86.79,24.69 95.28,25.08 96.79,32.34 96.42,42.35 96.60,47.25 95.85,51.57 95.85,56.08 96.60,67.66 96.42,75.71 96.79,76.10 96.42,76.30 83.21,75.31 61.51,89.44 53.77,89.64 53.21,87.68 49.81,79.24 31.70,75.12 24.91,71.39 22.08,58.24 15.85,56.48 14.15,53.73 10.38,50.98 9.25,50.98 7.17,52.55 5.47,52.75 3.58,51.77 2.26",
    5: "52.39 1.70,50.43 3.77,52.20 2.26,54.55 2.26,55.53 3.40,55.53 4.91,53.57 7.17,53.57 9.43,50.63 10.57,47.68 14.34,46.31 14.53,42.78 17.74,41.60 17.92,29.24 24.53,27.08 26.60,24.92 29.81,22.17 37.55,19.23 47.92,15.70 65.85,14.72 76.23,14.52 84.72,15.11 90.38,16.68 92.26,17.07 93.40,17.07 97.74,17.66 98.30,20.02 98.68,25.12 98.68,25.71 98.11,26.10 93.40,27.86 90.94,28.45 88.30,30.02 88.30,30.42 88.68,30.61 92.83,31.40 93.58,60.44 93.96,63.19 93.58,75.16 93.77,75.94 93.02,76.33 88.49,78.30 88.30,78.89 90.94,80.85 93.58,81.44 98.30,82.03 98.87,89.29 98.49,90.07 97.92,90.07 93.21,91.84 90.75,92.03 78.49,90.66 63.58,87.91 49.06,83.40 32.83,81.44 28.49,78.10 24.72,65.74 17.92,64.36 17.55,61.03 14.53,59.65 14.34,56.51 10.19,53.96 9.25,53.96 7.36,55.73 5.28,55.93 3.40,54.55 1.89",
    8: "45.96 1.32,44.00 3.02,44.19 3.40,45.96 1.70,47.53 1.70,48.90 2.83,48.90 4.53,47.14 6.42,46.94 8.68,44.00 9.81,41.64 13.21,38.70 15.85,37.32 16.04,23.98 22.64,21.62 24.72,17.90 30.75,7.30 51.70,21.62 59.62,20.84 75.09,21.04 98.87,33.59 98.68,38.50 99.25,44.39 98.30,50.08 98.30,53.61 99.06,62.64 98.68,72.84 99.06,73.23 98.87,73.63 88.68,73.04 60.00,86.77 52.26,86.77 51.70,76.77 31.51,73.04 25.28,69.90 22.45,57.14 16.04,55.97 16.04,53.22 13.77,50.47 9.81,47.53 8.68,47.53 6.42,49.10 4.91,49.49 3.40,48.12 1.51,46.94 1.13",
    9: "45.25 1.51,43.29 3.21,43.49 3.58,45.25 1.89,47.02 1.89,48.19 3.02,48.19 4.91,46.43 6.79,46.43 9.06,43.29 10.38,34.46 11.13,29.75 12.26,28.57 13.77,28.18 15.85,25.63 20.94,25.63 22.26,20.13 25.85,16.60 32.64,13.27 43.40,10.32 55.47,7.18 73.77,6.59 79.81,6.59 87.36,7.18 91.13,8.56 92.64,8.36 97.55,8.75 98.11,16.60 98.87,17.97 93.40,19.15 92.45,19.94 90.75,21.70 90.94,22.88 96.98,23.47 97.36,35.44 96.23,45.45 96.42,46.04 98.11,46.62 97.92,46.62 96.60,47.41 96.23,56.44 96.23,69.00 97.36,69.58 96.60,70.57 91.13,72.33 90.94,73.31 92.83,74.29 93.58,75.86 99.06,83.32 98.30,83.71 97.92,83.71 92.83,84.89 91.51,85.48 88.87,85.68 81.13,85.09 72.83,82.34 55.66,79.20 42.45,76.06 32.26,72.72 25.85,67.43 22.26,67.43 20.94,66.05 18.87,64.29 13.02,61.73 11.70,56.83 10.94,50.35 10.57,48.98 9.62,47.02 9.25,46.82 6.98,48.59 5.09,48.78 3.21,47.21 1.51",
}
men_hung = {0: "winged-tee", 1: "heavy-tee", 2: "heavy-tee-white", 5: "varsity-jacket", 8: "chain-heart-tee", 9: "zip-hoodie"}
for k, name in men_hung.items():
    x0 = (k % 5) * 409.6 - 50
    y0 = [80, 700][k // 5]
    box = offcut.crop((round(x0), y0, round(x0 + 509.6), y0 + 530))
    mask = Image.new("L", box.size, 0)
    pts = [(float(p.split()[0]) / 100 * box.width, float(p.split()[1]) / 100 * box.height) for p in POLYS[k].split(",")]
    ImageDraw.Draw(mask).polygon(pts, fill=255)
    alpha = Image.composite(box.getchannel("A"), Image.new("L", box.size, 0), mask)
    box.putalpha(alpha)
    save(box, f"men/{name}.webp", True)

# ---- Men, part 2: shirts, knits and tailoring on a grey background. Background removed per cell.
from rembg import new_session, remove  # noqa: E402

session = new_session("isnet-general-use")
men_flat = [
    ("nowhere1-hi.png", 0, 1, "poplin-stripe-shirt"),
    ("nowhere1-hi.png", 1, 0, "cord-trucker"),
    ("nowhere2-hi.png", 1, 0, "rollneck-knit"),
    ("nowhere2-hi.png", 1, 1, "pleated-wool-trouser"),
    ("nowhere2-hi.png", 2, 0, "cord-sport-coat"),
    ("nowhere3-hi.png", 1, 0, "linen-camp-shirt"),
    ("nowhere3-hi.png", 2, 0, "hoop-rugby-shirt"),
]
sheets = {}
for file, row, col, name in men_flat:
    sheet = sheets.setdefault(file, Image.open(file).convert("RGB"))
    cell = sheet.width / 3
    crop = sheet.crop((round(col * cell), round(row * cell), round((col + 1) * cell), round((row + 1) * cell)))
    save(remove(crop, session=session), f"men/{name}.webp", False)

# ---- Children: twelve pieces on small wooden hangers.
hina = Image.open("hina.png").convert("RGBA")
kids = [
    ("smocked-dress", 120, 54, 560, 742, 404),
    ("gauze-flutter-dress", 982, 56, 508, 708, 1244),
    ("pointelle-cardigan", 1792, 62, 558, 588, 2067),
    ("chambray-pinafore", 2638, 54, 514, 726, 2893),
    ("ruffle-collar-blouse", 110, 865, 596, 652, 406),
    ("broderie-top", 938, 869, 610, 650, 1234),
    ("linen-pinafore", 1844, 855, 456, 718, 2067),
    ("pointelle-jumper", 2614, 861, 570, 630, 2895),
    ("frill-shoulder-dress", 112, 1661, 592, 712, 407),
    ("pocket-pinafore", 996, 1661, 492, 716, 1237),
    ("gingham-smock-dress", 1832, 1663, 478, 714, 2067),
    ("quilted-vest", 2682, 1673, 434, 630, 2894),
]
for name, x, y, w, h, _ in kids:
    save(hina.crop((x - 6, y, x + w + 6, y + h + 4)), f"children/{name}.webp", True)

# ---- Children: five basics, each photographed in four colours.
bunto = Image.open("bunto.png").convert("RGBA")
basics = ["dungarees", "knit-romper", "pocket-tee", "button-cardigan", "bucket-hat"]
colours = ["peach", "rose", "sage", "butter"]
for col, name in enumerate(basics):
    for row, colour in enumerate(colours):
        save(bunto.crop((col * 640, row * 640, col * 640 + 640, row * 640 + 640)), f"children/{name}-{colour}.webp", False)

for record in records:
    print(json.dumps(record))

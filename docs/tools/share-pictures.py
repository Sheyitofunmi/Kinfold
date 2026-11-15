"""
Make the PNG copies of the garment pictures that the share images use.

The share-image renderer (next/og) cannot draw WebP, so every front picture in
public/garments is copied to assets/share as a PNG, at most 540px tall, reduced to
256 colours to keep the files small. Visitors never download these; they are read
only while the share images are drawn at build time.

Run from the project root after adding or replacing a garment picture:
    python3 docs/tools/share-pictures.py
Needs Pillow (pip install pillow).
"""
from pathlib import Path

from PIL import Image

SOURCE = Path("public/garments")
TARGET = Path("assets/share")
MAX_HEIGHT = 540

total = 0
for picture in sorted(SOURCE.rglob("*.webp")):
    if picture.stem.endswith("-back"):
        continue  # share cards show the front only
    image = Image.open(picture).convert("RGBA")
    if image.height > MAX_HEIGHT:
        image = image.resize((round(image.width * MAX_HEIGHT / image.height), MAX_HEIGHT), Image.LANCZOS)
    out = TARGET / picture.relative_to(SOURCE).with_suffix(".png")
    out.parent.mkdir(parents=True, exist_ok=True)
    image.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(out, optimize=True)
    total += out.stat().st_size
print(f"assets/share: {total / 1024:.0f} KB")

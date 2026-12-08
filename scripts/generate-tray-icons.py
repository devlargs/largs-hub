"""Builds the tray icons in assets/tray from assets/ico/icon.png (issue #195).

Run from the repo root: python scripts/generate-tray-icons.py  (needs Pillow)

- tray.png / tray@2x.png: the full-colour app icon at 16 and 32 px (Windows).
- trayUnread.png / trayUnread@2x.png: the same with a red unread dot in the
  bottom-right corner, cut out from the icon so it reads on any taskbar.
- trayTemplate.png / trayTemplate@2x.png: a black-and-alpha macOS template
  image, a simplified glyph of the icon. Electron marks files ending in "Template" as template images, so the
  menu bar recolours it for light and dark menu bars.
"""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets" / "ico" / "icon.png"
OUT = ROOT / "assets" / "tray"
DOT = (239, 68, 68, 255)  # #ef4444, the taskbar badge red


def square(img: Image.Image) -> Image.Image:
    side = max(img.size)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(img, ((side - img.width) // 2, (side - img.height) // 2))
    return canvas


def with_dot(icon: Image.Image) -> Image.Image:
    # Drawn at 8x and scaled down for an antialiased edge.
    size = icon.width
    big = icon.resize((size * 8, size * 8), Image.LANCZOS)
    s = size * 8
    r = s * 0.25
    cx = cy = s - r - s * 0.02
    gap = s * 0.07
    mask = Image.new("L", (s, s), 255)
    ImageDraw.Draw(mask).ellipse((cx - r - gap, cy - r - gap, cx + r + gap, cy + r + gap), fill=0)
    alpha = Image.composite(big.getchannel("A"), Image.new("L", (s, s), 0), mask)
    big.putalpha(alpha)
    ImageDraw.Draw(big).ellipse((cx - r, cy - r, cx + r, cy + r), fill=DOT)
    return big.resize((size, size), Image.LANCZOS)


def template(size: int) -> Image.Image:
    # The full artwork turns to mush at 16 px in one colour, so the template is
    # a simplified glyph of it: the ring, the browser window and the crown.
    s = 512
    glyph = Image.new("L", (s, s), 0)
    d = ImageDraw.Draw(glyph)
    d.ellipse((12, 12, s - 12, s - 12), outline=255, width=40)
    d.rounded_rectangle((112, 196, 400, 392), radius=22, outline=255, width=38)
    d.rectangle((112, 196, 400, 250), fill=255)
    d.polygon([(168, 158), (184, 82), (220, 122), (256, 64), (292, 122), (328, 82), (344, 158)], fill=255)
    glyph = glyph.resize((size, size), Image.LANCZOS)
    black = Image.new("RGBA", (size, size), (0, 0, 0, 255))
    black.putalpha(glyph)
    return black


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    src = square(Image.open(SOURCE).convert("RGBA"))
    for size, suffix in ((16, ""), (32, "@2x")):
        icon = src.resize((size, size), Image.LANCZOS)
        icon.save(OUT / f"tray{suffix}.png")
        with_dot(icon).save(OUT / f"trayUnread{suffix}.png")
        template(size).save(OUT / f"trayTemplate{suffix}.png")


if __name__ == "__main__":
    main()

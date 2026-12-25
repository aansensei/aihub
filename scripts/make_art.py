"""Paint the observatory scene as oil-stroke PNGs for day and night."""
from __future__ import annotations

import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

OUT = Path("public/art")
OUT.mkdir(parents=True, exist_ok=True)

DAY_SKY = [(95, 203, 226), (123, 214, 233), (153, 225, 239), (183, 235, 244), (211, 244, 248), (235, 251, 252)]
NIGHT_SKY = [(4, 30, 44), (6, 40, 56), (8, 51, 69), (11, 63, 82), (15, 76, 95), (20, 89, 107)]


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def sky(stops, w=1600, h=900):
    im = Image.new("RGB", (w, h))
    px = im.load()
    n = len(stops) - 1
    for y in range(h):
        t = y / (h - 1) * n
        k = min(int(t), n - 1)
        f = t - k
        col = lerp(stops[k], stops[k + 1], f)
        for x in range(w):
            px[x, y] = col
    return im


def stroke(draw, x, y, length, angle, width, color, rng):
    x2 = x + math.cos(angle) * length
    y2 = y + math.sin(angle) * length
    draw.line((x, y, x2, y2), fill=color, width=width)
    if rng.random() < 0.35:
        draw.ellipse((x - width, y - width, x + width, y + width), fill=color)


def paint_sky_strokes(im, night, rng):
    overlay = Image.new("RGBA", im.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    w, h = im.size
    palette = (
        [(180, 230, 236, 70), (90, 180, 196, 80), (255, 255, 255, 50)]
        if not night
        else [(40, 110, 128, 90), (20, 70, 90, 100), (140, 210, 220, 40)]
    )
    cx, cy = w * 0.62, h * 0.28
    for i in range(900):
        ang = rng.random() * math.tau
        rad = rng.random() ** 0.6 * (420 if not night else 520)
        swirl = ang + rad / 180
        x = cx + math.cos(swirl) * rad + rng.randint(-30, 30)
        y = cy + math.sin(swirl) * rad * 0.55 + rng.randint(-20, 20)
        stroke(draw, x, y, rng.randint(18, 54), swirl + 1.2, rng.randint(4, 11), rng.choice(palette), rng)
    if night:
        for _ in range(80):
            x, y = rng.randint(20, w - 20), rng.randint(20, int(h * 0.55))
            col = rng.choice([(207, 239, 244, 220), (255, 210, 122, 180), (143, 230, 241, 160)])
            r = rng.choice([1, 2, 2, 3])
            draw.ellipse((x - r, y - r, x + r, y + r), fill=col)
            if r == 3:
                draw.line((x - 6, y, x + 6, y), fill=col, width=1)
                draw.line((x, y - 6, x, y + 6), fill=col, width=1)
    return Image.alpha_composite(im.convert("RGBA"), overlay).convert("RGB")


def cloud_bank(w, h, night, rng):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    body = (246, 254, 255, 230) if not night else (28, 97, 116, 230)
    shade = (191, 233, 241, 230) if not night else (18, 74, 92, 230)
    top = (255, 255, 255, 240) if not night else (59, 135, 152, 240)
    y0 = int(h * 0.35)
    for i in range(18):
        cx = int(i * w / 16 + rng.randint(-20, 20))
        cy = y0 + rng.randint(-18, 18)
        rx, ry = rng.randint(70, 140), rng.randint(28, 50)
        draw.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=body)
        draw.ellipse((cx - rx, cy - ry, cx + rx, cy - ry // 3), fill=top)
        draw.rectangle((0, cy + 8, w, h), fill=shade)
    return im.filter(ImageFilter.SMOOTH)


def island(w, h, night, rng):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    moss = (79, 192, 176, 255) if not night else (47, 132, 136, 255)
    rock = (65, 121, 143, 255) if not night else (23, 60, 80, 255)
    rock2 = (47, 96, 120, 255) if not night else (15, 46, 65, 255)
    pts = []
    for x in range(0, w, 8):
        y = int(h * 0.28 + 10 * math.sin(x / 28) + rng.randint(-3, 3))
        pts.append((x, y))
    pts += [(w, h), (0, h)]
    draw.polygon(pts, fill=rock)
    moss_pts = [(x, y) for x, y in pts[:-2]]
    moss_pts += [(w, pts[-3][1] + 16), (0, pts[0][1] + 16)]
    draw.polygon(moss_pts, fill=moss)
    for x in range(10, w - 10, 14):
        draw.line((x, pts[x // 8][1] + 18, x + rng.randint(-6, 6), h - 8), fill=rock2, width=3)
    return im


def observatory(night):
    im = Image.new("RGBA", (420, 360), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    stone = (90, 150, 168, 255) if not night else (32, 84, 102, 255)
    dome = (180, 220, 228, 255) if not night else (70, 140, 156, 255)
    slit = (255, 210, 122, 255)
    draw.ellipse((70, 250, 350, 330), fill=(47, 96, 120, 180) if not night else (15, 46, 65, 200))
    draw.rectangle((130, 150, 290, 270), fill=stone)
    draw.pieslice((110, 70, 310, 230), 180, 360, fill=dome)
    draw.rectangle((198, 92, 222, 168), fill=slit)
    # Armillary rings, drawn as thin ellipses.
    ring = (22, 80, 96, 255) if not night else (143, 230, 241, 255)
    draw.ellipse((168, 40, 252, 124), outline=ring, width=3)
    draw.ellipse((186, 28, 234, 136), outline=ring, width=2)
    draw.arc((40, 40, 380, 300), 200, 340, fill=ring, width=2)
    return im


def light(moon, size=84):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    c = size // 2
    draw.ellipse((c - 22, c - 22, c + 22, c + 22), fill=(255, 210, 122, 255))
    draw.ellipse((c - 16, c - 16, c + 10, c + 10), fill=(255, 231, 163, 255))
    if moon:
        draw.ellipse((c - 8, c - 24, c + 26, c + 18), fill=(0, 0, 0, 0))
        # Recut crescent by painting night sky over part of the disc.
        draw.ellipse((c - 6, c - 22, c + 28, c + 16), fill=(8, 51, 69, 0))
        mask = Image.new("L", (size, size), 0)
        md = ImageDraw.Draw(mask)
        md.ellipse((c - 22, c - 22, c + 22, c + 22), fill=255)
        md.ellipse((c - 6, c - 24, c + 28, c + 18), fill=0)
        disc = Image.new("RGBA", (size, size), (255, 210, 122, 255))
        im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        im.paste(disc, mask=mask)
    else:
        for i in range(8):
            ang = i * math.tau / 8
            x1 = c + math.cos(ang) * 28
            y1 = c + math.sin(ang) * 28
            x2 = c + math.cos(ang) * 38
            y2 = c + math.sin(ang) * 38
            draw.line((x1, y1, x2, y2), fill=(255, 210, 122, 220), width=3)
    return im


def pointer(name, fill, rim):
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    draw.polygon([(2, 2), (14, 28), (18, 18), (28, 14)], fill=fill, outline=rim)
    im.save(OUT / name)


def resident(night):
    im = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    body = (232, 248, 250, 255) if not night else (143, 210, 220, 255)
    ink = (11, 52, 64, 255) if not night else (207, 239, 244, 255)
    draw.ellipse((10, 22, 54, 54), fill=body)
    draw.ellipse((18, 10, 46, 36), fill=body)
    draw.ellipse((24, 18, 30, 24), fill=ink)
    draw.ellipse((36, 18, 42, 24), fill=ink)
    draw.polygon([(46, 30), (60, 26), (48, 36)], fill=(255, 210, 122, 255))
    return im


def main():
    rng = random.Random(21)
    day = paint_sky_strokes(sky(DAY_SKY), False, rng)
    night = paint_sky_strokes(sky(NIGHT_SKY), True, random.Random(21))
    day.save(OUT / "sky-day.png", optimize=True)
    night.save(OUT / "sky-night.png", optimize=True)
    cloud_bank(1600, 220, False, rng).save(OUT / "clouds-day.png")
    cloud_bank(1600, 220, True, rng).save(OUT / "clouds-night.png")
    island(520, 280, False, rng).save(OUT / "isle-day.png")
    island(520, 280, True, rng).save(OUT / "isle-night.png")
    observatory(False).save(OUT / "observatory-day.png")
    observatory(True).save(OUT / "observatory-night.png")
    light(False).save(OUT / "sun.png")
    light(True).save(OUT / "moon.png")
    resident(False).save(OUT / "resident-day.png")
    resident(True).save(OUT / "resident-night.png")
    pointer("cursor-rest.png", (95, 203, 226, 255), (6, 67, 74, 255))
    pointer("cursor-link.png", (200, 245, 251, 255), (6, 67, 74, 255))
    print("wrote", OUT)


if __name__ == "__main__":
    main()

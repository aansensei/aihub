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


def rgba(color, alpha):
    return (color[0], color[1], color[2], alpha)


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
    for _ in range(900):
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


def puff(draw, cx, cy, rx, ry, color, rng):
    # Wide, shallow ellipses read as a cloud sea rather than stacked bubbles.
    draw.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=color)
    for _ in range(4):
        ox = rng.randint(-rx // 2, rx // 2)
        oy = rng.randint(-ry // 4, ry // 4)
        draw.ellipse((cx + ox - rx * 0.7, cy + oy - ry * 0.38, cx + ox + rx * 0.7, cy + oy + ry * 0.32), fill=color)


def cloud_bank(w, h, night, rng):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im, "RGBA")
    body = (246, 254, 255, 210) if not night else (28, 97, 116, 210)
    shade = (191, 233, 241, 170) if not night else (18, 74, 92, 180)
    top = (255, 255, 255, 230) if not night else (59, 135, 152, 220)
    # Soft overlapping puffs, including copies shifted by width so the strip loops.
    for i in range(26):
        cx = int(i * w / 20 + rng.randint(-36, 36))
        cy = int(h * 0.38 + rng.randint(-52, 40))
        rx, ry = rng.randint(110, 210), rng.randint(26, 58)
        for shift in (-w, 0, w):
            puff(draw, cx + shift, cy + 10, rx, ry, shade, rng)
            puff(draw, cx + shift, cy, rx, ry, body, rng)
            puff(draw, cx + shift, cy - ry * 0.35, int(rx * 0.7), int(ry * 0.55), top, rng)
    # Brush marks stay inside the puff band so stray ticks do not float under the sea.
    ink = (255, 255, 255, 50) if not night else (143, 210, 220, 40)
    for _ in range(120):
        x = rng.randint(0, w)
        y = rng.randint(int(h * 0.28), int(h * 0.62))
        stroke(draw, x, y, rng.randint(16, 42), rng.uniform(-0.4, 0.4), rng.randint(3, 7), ink, rng)
    faded = im.filter(ImageFilter.GaussianBlur(radius=2.8 if night else 1.8))
    px = faded.load()
    for y in range(h):
        # Fade the lower edge so a tall viewport never shows a hard rectangle.
        edge = 1.0 if y < h * 0.72 else max(0.0, 1.0 - (y - h * 0.72) / (h * 0.28))
        if edge >= 0.999:
            continue
        for x in range(w):
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, int(a * edge))
    return faded


def island(w, h, night, rng):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im, "RGBA")
    moss = (79, 192, 176, 255) if not night else (47, 132, 136, 255)
    moss_d = (49, 159, 155, 255) if not night else (31, 104, 114, 255)
    rock = (65, 121, 143, 255) if not night else (23, 60, 80, 255)
    rock2 = (47, 96, 120, 255) if not night else (15, 46, 65, 255)
    rock3 = (169, 211, 220, 255) if not night else (63, 122, 140, 255)
    top = []
    deep = []
    mid = (w - 1) / 2
    for x in range(w):
        u = abs(x - mid) / mid
        y = int(h * 0.18 + 16 * u ** 1.8 + 7 * math.sin(x / 28) + rng.randint(-2, 2))
        top.append((x, y))
        jag = 18 * math.sin(x / 11) + 10 * math.sin(x / 5.5)
        deep.append(int(h * 0.62 * max(0.04, (1 - u ** 1.15)) + jag))
    rock_pts = top + [(x, min(h - 8, max(top[x][1] + 8, top[x][1] + deep[x]))) for x in range(w - 1, -1, -1)]
    draw.polygon(rock_pts, fill=rock)
    moss_pts = top + [(x, top[x][1] + 22) for x in range(w - 1, -1, -1)]
    draw.polygon(moss_pts, fill=moss)
    for x in range(12, w - 12, 16):
        y0 = top[x][1]
        if rng.random() < 0.45:
            draw.line((x, y0 + 4, x + rng.randint(-4, 4), y0 + 16), fill=moss_d, width=2)
        if rng.random() < 0.25:
            draw.ellipse((x, y0 - 3, x + 4, y0 + 2), fill=rock3)
    # Short diagonal strokes suggest rock without a barcode of vertical lines.
    for _ in range(260):
        x = rng.randint(16, w - 16)
        y0 = top[x][1] + 24
        y1 = min(h - 8, top[x][1] + max(deep[x], 28) - 6)
        if y1 <= y0:
            continue
        y = rng.randint(y0, y1)
        stroke(draw, x, y, rng.randint(12, 30), rng.uniform(0.7, 1.3), rng.randint(3, 6), rgba(rock2, 170), rng)
    # Irregular canopies and a tapered fall keep the island from reading as a blank rock.
    for tx, scale in ((int(w * 0.26), 1.0), (int(w * 0.44), 1.15), (int(w * 0.66), 0.9)):
        ty = top[tx][1]
        draw.ellipse((tx - int(20 * scale), ty - int(28 * scale), tx + int(16 * scale), ty - int(2 * scale)), fill=moss)
        draw.ellipse((tx - int(14 * scale), ty - int(40 * scale), tx + int(18 * scale), ty - int(14 * scale)), fill=moss_d)
        draw.ellipse((tx - int(10 * scale), ty - int(22 * scale), tx + int(12 * scale), ty - int(4 * scale)), fill=moss)
    fall_x = int(w * 0.54)
    fall_top = top[fall_x][1] + 6
    water = (255, 255, 255, 190) if not night else (143, 227, 240, 170)
    spray = (200, 245, 251, 140) if not night else (127, 211, 224, 120)
    for i in range(14):
        stroke(draw, fall_x + rng.randint(-5, 5), fall_top + i * 6, rng.randint(12, 20), 1.52, 3, water if i % 2 == 0 else spray, rng)
    return im.filter(ImageFilter.SMOOTH)


def observatory(night, rng):
    # Paint at 2x so the round tower and dome stay smooth after downscale.
    s = 2
    im = Image.new("RGBA", (520 * s, 560 * s), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im, "RGBA")
    stone = (90, 150, 168, 255) if not night else (32, 84, 102, 255)
    stone_d = (47, 96, 120, 255) if not night else (15, 46, 65, 255)
    stone_l = (169, 211, 220, 255) if not night else (63, 122, 140, 255)
    dome = (196, 228, 234, 255) if not night else (70, 140, 156, 255)
    dome_d = (123, 181, 196, 255) if not night else (45, 98, 118, 255)
    dome_l = (232, 246, 248, 255) if not night else (110, 176, 188, 255)
    slit = (255, 210, 122, 255)
    ring = (22, 80, 96, 255) if not night else (143, 230, 241, 255)
    halo = (255, 210, 122, 70) if not night else (255, 210, 122, 90)
    ink = (11, 52, 64, 180) if not night else (207, 239, 244, 140)
    cx = 260 * s

    draw.ellipse((70 * s, 28 * s, 450 * s, 408 * s), outline=halo, width=10 * s)
    draw.ellipse((98 * s, 56 * s, 422 * s, 380 * s), outline=rgba(ring, 90), width=2 * s)
    draw.arc((40 * s, 70 * s, 480 * s, 430 * s), 200, 340, fill=ring, width=3 * s)

    draw.ellipse((168 * s, 478 * s, 352 * s, 538 * s), fill=rgba(stone_d, 150))
    # Cylinder tower: ellipses at the rims keep the shaft from reading as a rectangle.
    draw.ellipse((178 * s, 456 * s, 342 * s, 508 * s), fill=stone_d)
    draw.rectangle((178 * s, 268 * s, 342 * s, 482 * s), fill=stone)
    draw.ellipse((178 * s, 246 * s, 342 * s, 292 * s), fill=stone)
    draw.pieslice((178 * s, 268 * s, 230 * s, 482 * s), 90, 270, fill=stone_d)
    draw.pieslice((300 * s, 268 * s, 342 * s, 482 * s), 270, 90, fill=stone_l)
    for _ in range(90):
        x = rng.randint(196 * s, 324 * s)
        y = rng.randint(286 * s, 460 * s)
        stroke(draw, x, y, rng.randint(10 * s, 22 * s), rng.uniform(1.2, 1.7), rng.randint(2 * s, 4 * s), rgba(stone_d, 110), rng)

    draw.ellipse((154 * s, 292 * s, 186 * s, 468 * s), fill=stone_d)
    draw.ellipse((334 * s, 292 * s, 366 * s, 468 * s), fill=stone_d)
    draw.ellipse((150 * s, 280 * s, 190 * s, 308 * s), fill=stone)
    draw.ellipse((330 * s, 280 * s, 370 * s, 308 * s), fill=stone)

    # Equator sits on the tower rim so the dome is not a floating plate.
    draw.pieslice((118 * s, 148 * s, 402 * s, 388 * s), 180, 360, fill=dome)
    draw.ellipse((118 * s, 246 * s, 402 * s, 292 * s), fill=dome_d)
    draw.pieslice((148 * s, 168 * s, 360 * s, 368 * s), 200, 330, fill=dome_l)
    draw.polygon([(248 * s, 168 * s), (274 * s, 168 * s), (280 * s, 258 * s), (242 * s, 258 * s)], fill=slit)
    draw.arc((118 * s, 148 * s, 402 * s, 388 * s), 180, 360, fill=ink, width=3 * s)
    for i in range(9):
        ang = math.pi + i * math.pi / 8
        x = cx + math.cos(ang) * 132 * s
        y = 268 * s + math.sin(ang) * 110 * s
        draw.line((cx, 268 * s, x, y), fill=rgba(ink, 90), width=2 * s)
    draw.polygon([(268 * s, 188 * s), (292 * s, 148 * s), (308 * s, 158 * s), (278 * s, 202 * s)], fill=stone_d)
    draw.ellipse((292 * s, 138 * s, 318 * s, 164 * s), fill=slit)

    for x in (214, 246, 278):
        draw.rounded_rectangle((x * s, 328 * s, (x + 28) * s, 392 * s), radius=12 * s, fill=slit if night else rgba(stone_d, 220))
        draw.arc((x * s, 318 * s, (x + 28) * s, 356 * s), 180, 360, fill=ink, width=2 * s)
    draw.rounded_rectangle((238 * s, 412 * s, 282 * s, 482 * s), radius=16 * s, fill=slit if night else stone_d)
    draw.arc((238 * s, 396 * s, 282 * s, 436 * s), 180, 360, fill=ink, width=2 * s)

    draw.ellipse((160 * s, 468 * s, 360 * s, 508 * s), fill=stone_d)
    draw.ellipse((196 * s, 18 * s, 324 * s, 146 * s), outline=ring, width=3 * s)
    draw.ellipse((214 * s, 4 * s, 306 * s, 160 * s), outline=ring, width=2 * s)
    return im.resize((520, 560), Image.Resampling.LANCZOS)


def light(moon, size=84):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    c = size // 2
    draw.ellipse((c - 22, c - 22, c + 22, c + 22), fill=(255, 210, 122, 255))
    draw.ellipse((c - 16, c - 16, c + 10, c + 10), fill=(255, 231, 163, 255))
    if moon:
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
    cloud_bank(1800, 420, False, rng).save(OUT / "clouds-day.png")
    cloud_bank(1800, 420, True, rng).save(OUT / "clouds-night.png")
    island(760, 420, False, rng).save(OUT / "isle-day.png")
    island(760, 420, True, rng).save(OUT / "isle-night.png")
    observatory(False, rng).save(OUT / "observatory-day.png")
    observatory(True, rng).save(OUT / "observatory-night.png")
    light(False).save(OUT / "sun.png")
    light(True).save(OUT / "moon.png")
    resident(False).save(OUT / "resident-day.png")
    resident(True).save(OUT / "resident-night.png")
    pointer("cursor-rest.png", (95, 203, 226, 255), (6, 67, 74, 255))
    pointer("cursor-link.png", (200, 245, 251, 255), (6, 67, 74, 255))
    print("wrote", OUT)


if __name__ == "__main__":
    main()

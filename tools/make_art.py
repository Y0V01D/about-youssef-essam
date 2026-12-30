"""Draws every sprite in src/assets/pixel from one palette. Run: python3 tools/make_art.py (needs Pillow).
The PNGs are 1:1 pixel art, so they can also be edited by hand in Aseprite or any pixel editor."""
import json
import math
import os
import random
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), "../src/assets/pixel")
# Wood is warm and ordinary; pink, cyan and blue stay for books, screens and the neon sign. BR/TAN/SAND run dark to light.
INK, BR1, BR2, BR3, TAN, SAND = "#150d1c", "#33202a", "#573540", "#85523f", "#b0744f", "#e0aa78"
CREAM, CREAM2 = "#f3ecec", "#cfc3d2"
GR0, GR1, GR2, GR3 = "#12262c", "#1d403d", "#2d6650", "#4a9164"
SG1, SG2, SG3 = "#3b6f70", "#58b59a", "#a9ecc9"
OR1, OR2, OR3 = "#a02a58", "#ec4d86", "#ff9fbd"
BL0, BL1, BL2, BL3, BL4 = "#1e2852", "#34509a", "#4d8fe0", "#7ccdf2", "#d2f1fb"
SK1, SK2 = "#d6a48c", "#f6d5be"
WALL, YEL = "#2b2850", "#ffd97a"
HAIR1, HAIR2 = "#24161f", "#46303b"
STEEL1, STEEL2, STEEL3 = "#3a3a52", "#6d6f8c", "#a9adc4"
BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]


class Art:
    def __init__(self, w, h, bg=None):
        self.im = Image.new("RGBA", (w, h), bg or (0, 0, 0, 0))
        self.w, self.h = w, h

    def r(self, x, y, w, h, c):
        if w > 0 and h > 0:
            self.im.paste(c, (int(x), int(y), int(x + w), int(y + h)))
        return self

    def box(self, x, y, w, h, c, hi=None, lo=None, line=INK):
        """Outlined block with a light top/left edge and a dark bottom/right edge."""
        self.r(x, y, w, h, line).r(x + 1, y + 1, w - 2, h - 2, c)
        if lo:
            self.r(x + 1, y + h - 2, w - 2, 1, lo).r(x + w - 2, y + 1, 1, h - 2, lo)
        if hi:
            self.r(x + 1, y + 1, w - 2, 1, hi).r(x + 1, y + 1, 1, h - 3, hi)
        return self

    def put(self, other, x, y):
        im = other.im if isinstance(other, Art) else other
        self.im.alpha_composite(im, (int(x), int(y)))
        return self

    def outline(self, c=INK):
        px, src = self.im.load(), self.im.copy().load()
        for y in range(self.h):
            for x in range(self.w):
                if src[x, y][3] == 0 and any(0 <= x + a < self.w and 0 <= y + b < self.h and src[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    px[x, y] = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
        return self

    def glow(self, x, y, w, h, c, reach=6, over=(), power=0.6):
        """Dithered light around a lamp. Paints empty pixels, and pixels of the colours in `over`."""
        rgb = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
        ok = {rgb(o) for o in over}
        for yy in range(max(0, y - reach), min(self.h, y + h + reach)):
            for xx in range(max(0, x - reach), min(self.w, x + w + reach)):
                d = math.hypot(max(x - xx, 0, xx - x - w + 1), max(y - yy, 0, yy - y - h + 1))
                p = self.im.getpixel((xx, yy))
                if d < reach and (p[3] == 0 or p in ok) and (1 - d / reach) * power * 16 > BAYER[(yy & 3) * 4 + (xx & 3)]:
                    self.im.putpixel((xx, yy), rgb(c))
        return self

    def grain(self, x, y, w, h, c, n, seed=1, long=9):
        rnd = random.Random(seed)
        for _ in range(n):
            l = rnd.randint(3, long)
            xx, yy = x + rnd.randrange(max(1, w)), y + rnd.randrange(max(1, h))
            self.r(xx, yy, min(l, x + w - xx), 1, c)
        return self

    def save(self, name):
        self.im.save(f"{OUT}/{name}.png", optimize=True)


def sheet(name, frames):
    s = Art(frames[0].w * len(frames), frames[0].h)
    for i, f in enumerate(frames):
        s.put(f, i * f.w, 0)
    s.save(name)


def leafball(a, cx, cy, rx, ry, cols, seed):
    """Foliage clump built from small leaves, lit from the upper left."""
    rnd = random.Random(seed)
    for i in range(int(rx * ry * 1.6)):
        t = rnd.random() * 6.283
        d = math.sqrt(rnd.random())
        x, y = cx + math.cos(t) * d * rx, cy + math.sin(t) * d * ry
        k = (x - cx) / rx * 0.5 + (y - cy) / ry + rnd.random() * 0.6 - 0.3
        a.r(x, y, 2, 1, cols[2] if k < -0.35 else cols[1] if k < 0.35 else cols[0])


# ---------- room surfaces ----------
def painted(name, base, dark, light, seed):
    a = Art(48, 48, base)
    a.grain(0, 0, 48, 48, dark, 26, seed, 5).grain(0, 0, 48, 48, light, 20, seed + 1, 4)
    a.save(name)


def surfaces():
    painted("wall-panel", WALL, "#282549", "#2f2c57", 3)  # plain painted plaster, one colour a room
    painted("wall-slats", "#1f3b4a", "#1c3643", "#234252", 5)
    painted("wall-concrete", "#40263f", "#3b2239", "#472b46", 7)

    a = Art(32, 32, "#2b4560")  # kitchen tiles
    for i in range(4):
        a.r(0, i * 8, 32, 1, "#21364c").r(i * 8, 0, 1, 32, "#21364c")
        for j in range(4):
            a.r(i * 8 + 2, j * 8 + 2, 2, 1, "#3a5a7a")
    a.r(9, 17, 7, 7, "#314e6b").r(25, 1, 7, 7, "#314e6b")
    a.save("wall-tiles")

    a = Art(32, 26)  # skirting board; the wall shows above it
    for x in range(32):
        for y in range(12, 19):
            if (y - 11) / 8 * 6 > BAYER[(y & 3) * 4 + (x & 3)]:
                a.r(x, y, 1, 1, "#00000038")
    a.r(0, 19, 32, 1, INK).r(0, 20, 32, 1, CREAM).r(0, 21, 32, 4, CREAM2).r(0, 25, 32, 1, STEEL2)
    a.save("wainscot")

    a = Art(96, 32, "#6b4240")  # wooden floor, low contrast
    for y, joint, tint in ((0, 70, "#6e4542"), (8, 22, "#694040"), (16, 52, "#704643"), (24, 6, "#6b4240")):  # one long board a row
        a.r(0, y, 96, 8, tint).r(0, y + 7, 96, 1, "#5d383a").r(joint, y, 1, 7, "#5d383a")
    for x, y, w in ((8, 2, 22), (40, 4, 16), (34, 11, 26), (72, 13, 14), (4, 18, 18), (64, 20, 24), (20, 27, 28), (66, 29, 16)):
        a.r(x, y, w, 1, "#643d3d")
    a.save("floor")

    a = Art(48, 20)  # concrete slab between storeys
    a.r(0, 0, 48, 16, STEEL1).r(0, 0, 48, 1, INK).r(0, 1, 48, 2, STEEL2).r(0, 12, 48, 3, "#2d2c42").r(0, 15, 48, 1, INK)
    a.grain(0, 4, 48, 8, "#33334a", 9, 4).grain(0, 4, 48, 8, "#434460", 7, 6)
    for y in range(16, 20):
        for x in range(48):
            if (20 - y) * 3 > BAYER[(y & 3) * 4 + (x & 3)]:
                a.r(x, y, 1, 1, "#00000050")
    a.save("beam")

    a = Art(64, 24)  # grass edge over soil
    a.r(0, 6, 64, 18, BR1)
    rnd = random.Random(8)
    for x in range(64):
        h = rnd.randint(0, 3)
        a.r(x, 4 - h, 1, 5 + h, GR3 if x % 3 else SG2).r(x, 8, 1, 2 + rnd.randint(0, 2), GR2)
    for _ in range(12):
        a.r(rnd.randrange(62), 13 + rnd.randrange(10), 2, 1, rnd.choice((BR2, "#271720", BR3)))
    a.save("grass")


# ---------- outdoors ----------
SKY = {
    "day": dict(sky=["#5aa5e6", "#93cdf2", "#dff1fa"], sun=CREAM, back="#a9b9d6", city=["#d8b48e", "#c79a78", "#e6cfae", "#b8866c"], dark="#8f6858", lit=["#5b7ea6", "#4a6a92", "#7fa3c4"], hill=["#6fb37a", GR3], tree=[GR1, GR2, GR3], water=["#3f7fc0", "#5a9bd6", BL4]),
    "dusk": dict(sky=["#40306e", "#c25f80", "#ffb880"], sun=YEL, back="#8a4a78", city=["#6e3f5e", "#5c3554", "#7d4a5f", "#4d2d4c"], dark="#38203c", lit=[YEL, "#ffb25e", "#4d2d4c"], hill=[GR2, GR1], tree=[GR0, GR1, GR2], water=["#4a3570", "#8a4f7c", "#ffb880"]),
    "night": dict(sky=["#0f1230", "#1f2350", "#45386f"], sun=CREAM, back="#2a2a56", city=["#262447", "#2e2a50", "#211f3e", "#342e56"], dark="#171630", lit=[YEL, "#ffb25e", "#211f3e", BL3, "#211f3e"], hill=[GR1, GR0], tree=["#0c1a1f", GR0, GR1], water=["#12163a", "#1f2752", YEL]),
}


def block(a, x, base, w, h, c, p, rnd):
    """One Cairo apartment block: balconies, air conditioners, a roof full of dishes and water tanks."""
    a.r(x, base - h, w, h, c).r(x + w - 2, base - h, 2, h, p["dark"]).r(x, base - h, w, 1, p["back"])
    for y in range(base - h + 3, base - 3, 5):
        for i, xx in enumerate(range(x + 2, x + w - 4, 4)):
            a.r(xx, y, 2, 2, rnd.choice(p["lit"]))
            if (i + (y // 5)) % 3 == 0:
                a.r(xx - 1, y + 2, 4, 1, p["dark"])
        if rnd.random() < 0.3:
            a.r(x + w - 4, y + 1, 2, 1, CREAM2)
    k = rnd.random()
    if k < 0.4:
        a.r(x + 2, base - h - 3, 4, 3, p["dark"])
    elif k < 0.8:
        a.r(x + w // 2, base - h - 2, 1, 2, p["dark"]).r(x + w // 2 - 1, base - h - 3, 3, 1, CREAM2)
    if k > 0.6:
        a.r(x + w - 5, base - h - 5, 1, 5, p["dark"]).r(x + w - 7, base - h - 5, 5, 1, p["dark"]).r(x + w - 6, base - h - 3, 3, 1, p["dark"])


def palm(a, x, y, h, tree):
    for i in range(h):
        a.r(x + round(math.sin(i / h * 1.6) * 2), y - i, 1, 1, BR2 if i % 3 else BR1)
    tx, ty = x + 2, y - h
    for dx, dy in ((-4, 1), (-3, 0), (-2, -1), (-1, -1), (0, -2), (1, -1), (2, -1), (3, 0), (4, 1), (-4, 2), (4, 2), (-1, 0), (1, 0), (-2, 1), (2, 1)):
        a.r(tx + dx, ty + dy, 1, 1, tree[2] if dy < 0 else tree[1])


def landscape(w, h, time, seed=3, sun=True):
    p = SKY[time]
    a = Art(w, h)
    small = h < 60  # window and picture sizes: closer buildings, less water
    hz = int(h * (0.76 if small else 0.62))
    for y in range(hz):
        t = y / hz * 1.99
        i = min(1, int(t))
        for x in range(w):
            a.im.putpixel((x, y), tuple(int((p["sky"][i + 1] if (t - i) * 16 > BAYER[(y & 3) * 4 + (x & 3)] else p["sky"][i])[k:k + 2], 16) for k in (1, 3, 5)) + (255,))
    rnd = random.Random(seed)
    if time == "night":
        for _ in range(w * hz // 90):
            a.r(rnd.randrange(w), rnd.randrange(int(hz * 0.7)), 1, 1, rnd.choice((CREAM, BL3)))
    r = max(4, h // 12)
    sx, sy = int(w * 0.76), int(hz * (0.3 if time != "dusk" else 0.62))
    for y in range(-r, r + 1) if sun else ():
        k = int(math.sqrt(r * r - y * y) + 0.3)
        a.r(sx - k, sy + y, 2 * k + 1, 1, p["sun"])
        if time == "night":
            a.r(sx - k + r // 2 + 1, sy + y - 1, max(0, 2 * k - r // 3), 1, p["sky"][0])
    x = -3  # far, hazy blocks
    while x < w:
        bw, bh = rnd.randint(7, 14), rnd.randint(h // 7, h // 3)
        a.r(x, hz - bh, bw, bh, p["back"])
        x += bw + rnd.choice((0, 0, 1, 3))
    tx, th = int(w * 0.3), int(h * (0.62 if small else 0.46))  # the slim lattice tower on the island
    a.r(tx, hz - th, 3, th, p["city"][2]).r(tx + 2, hz - th, 1, th, p["dark"]).r(tx - 1, hz - th, 5, 2, p["city"][2]).r(tx - 2, hz - th - 2, 7, 2, p["city"][0]).r(tx + 1, hz - th - 7, 1, 5, p["dark"]).r(tx - 1, hz - th - 1, 1, 1, p["lit"][0]).r(tx + 3, hz - th - 1, 1, 1, p["lit"][0])
    for y in range(hz - th + 4, hz, 3):
        a.r(tx + (y // 3) % 2, y, 1, 1, p["dark"])
    mx = int(w * 0.62)  # a mosque dome and minaret between the blocks
    x = -4
    while x < w:
        bw, bh = (rnd.randint(13, 19), rnd.randint(h // 4, int(h / 1.9))) if small else (rnd.randint(9, 17), rnd.randint(h // 8, int(h / 3.6)))
        if x < tx + 5 and x + bw > tx - 3:
            bh = min(bh, h // 5 if small else h // 7)
        if not (x < mx + 12 and x + bw > mx - 3):
            block(a, x, hz, bw, bh, rnd.choice(p["city"]), p, rnd)
        x += bw + rnd.choice((0, 0, 1))
    c = p["city"][2]
    a.r(mx, hz - 17, 2, 17, c).r(mx - 1, hz - 12, 4, 1, p["dark"]).r(mx, hz - 20, 2, 3, p["city"][0]).r(mx, hz - 22, 1, 2, p["lit"][0])
    a.r(mx + 3, hz - 6, 9, 6, c)
    for k, ww in enumerate((9, 9, 7, 5, 1)):
        a.r(mx + 3 + (9 - ww) // 2, hz - 7 - k, ww, 1, p["city"][0])
    a.r(mx + 6, hz - 3, 3, 3, p["lit"][0])
    for x in range(w):  # near bank
        k = int(2 + math.sin(x / w * 12.566) * 1.4 + math.sin(x / w * 31.416) * 1)
        a.r(x, hz - k, 1, k + 3, p["hill"][0]).r(x, hz + 1, 1, 3, p["hill"][1])
    a.r(0, hz + 4, w, h - hz, p["water"][1])
    for _ in range(w * (h - hz) // 34):
        x, y = rnd.randrange(w - 5), hz + 4 + rnd.randrange(max(1, h - hz - 4))
        a.r(x, y, rnd.randint(2, 5), 1, rnd.choice((p["water"][0], p["water"][2])))
    for x in range(4, w - 6, 40 if small else 23):
        palm(a, x + rnd.randint(-2, 2), hz + 1, rnd.randint(5, 7) + h // 40, p["tree"])
    return a


def outdoors():
    for t in SKY:
        landscape(72, 50, t).save(f"view-{t}")
    # wide version for the garden floor, water swapped for a meadow
    for t in SKY:
        a = landscape(320, 110, t, 5, sun=False)  # it repeats sideways, so the sun is its own sprite
        p = SKY[t]
        a.r(0, 84, 320, 26, p["hill"][1])
        for x in range(320):
            k = int(2 + 2 * math.sin(x / 320 * 25.13) + math.sin(x / 320 * 62.8))
            a.r(x, 82 - k, 1, k + 3, p["hill"][1]).r(x, 82 - k, 1, 1, p["hill"][0])
        rnd = random.Random(2)
        for _ in range(140):
            a.r(rnd.randrange(318), 86 + rnd.randrange(23), 2, 1, rnd.choice((p["hill"][0], p["tree"][2])))
        a.save(f"garden-{t}")
    for t in SKY:
        a = Art(19, 19)
        for y in range(-9, 10):
            k = int(math.sqrt(81 - y * y) + 0.3)
            a.r(9 - k, 9 + y, 2 * k + 1, 1, CREAM)
        if t == "night":
            cut = Art(19, 19)
            for y in range(-9, 10):
                k = int(math.sqrt(81 - y * y) + 0.3)
                cut.r(14 - k, 7 + y, 2 * k + 1, 1, CREAM)
            for i in range(361):
                if cut.im.getpixel((i % 19, i // 19))[3]:
                    a.im.putpixel((i % 19, i // 19), (0, 0, 0, 0))
        a.save(f"sun-{t}")
    a = Art(24, 8)
    a.r(4, 3, 16, 4, CREAM).r(1, 5, 22, 2, CREAM).r(7, 1, 6, 3, CREAM).r(13, 2, 4, 2, CREAM).r(1, 7, 22, 1, BL4).r(14, 5, 5, 1, BL4)
    a.save("cloud")
    a = Art(12, 13)
    a.r(1, 10, 10, 1, BR1).r(2, 11, 8, 1, BR2)
    for i in range(9):
        a.r(6, 1 + i, i // 2 + 1, 1, CREAM).r(5 - i // 3, 1 + i, i // 3, 1, CREAM2)
    a.r(6, 0, 1, 10, BR1)
    a.save("felucca")
    a = Art(80, 58)  # white sliding window with a sill
    a.box(0, 0, 80, 54, CREAM2, CREAM, STEEL3).r(3, 3, 74, 48, INK)
    a.im.paste((0, 0, 0, 0), (4, 4, 76, 50))
    a.r(38, 4, 5, 46, CREAM2).r(38, 4, 1, 46, CREAM).r(42, 4, 1, 46, STEEL3).r(37, 4, 1, 46, INK).r(43, 4, 1, 46, INK).r(40, 24, 1, 5, STEEL2)
    a.box(0, 51, 80, 7, CREAM2, CREAM, STEEL3)
    a.save("window")
    a = Art(100, 60)
    a.r(0, 1, 100, 2, TAN).r(0, 3, 100, 1, BR3).r(0, 0, 3, 5, SAND).r(97, 0, 3, 5, SAND)
    for side in (0, 1):
        for y in range(4, 58):
            w = int(16 - 7 * math.sin(min(1, (y - 4) / 40) * 1.57)) if y < 42 else 9 + (y - 42) // 5
            for i in range(w):
                x = i + 2 if side == 0 else 97 - i
                a.r(x, y, 1, 1, ("#5d6fb0", "#4c5c9a", "#3d4b84")[(i % 5 > 2) + (i % 5 > 3)])
        a.r(2 if side == 0 else 88, 41, 10, 3, OR2)
    a.outline().save("curtains")


# ---------- furniture ----------
BOOKS = [OR2, OR1, SG2, GR3, BL2, BL1, CREAM2, SAND, BL3]


def books(a, x, y, w, h, seed):
    rnd, end, last = random.Random(seed), x + w, None
    while x < end - 2:
        bw = min(rnd.choice((3, 3, 4, 5)), end - x)
        bh = h - rnd.choice((0, 1, 2, 4))
        c = rnd.choice([b for b in BOOKS if b != last])
        last = c
        a.r(x, y + h - bh, bw, bh, c).r(x + bw - 1, y + h - bh, 1, bh, INK)
        if bw > 2:
            a.r(x, y + h - bh + 2, bw - 1, 1, CREAM)
        x += bw


def pot(a, x, y, w, h):
    a.r(x, y, w, 2, CREAM).r(x + 1, y + 2, w - 2, h - 2, CREAM2).r(x + w - 3, y + 2, 2, h - 2, STEEL3)


def bookshelf(hover):
    a = Art(48, 118)
    leafball(a, 12, 8, 9, 6, (GR2, GR3, SG2), 4)
    pot(a, 7, 12, 10, 7)
    a.r(28, 14, 14, 4, BL1).r(29, 10, 12, 4, OR2).r(30, 7, 11, 3, CREAM2)  # book pile
    a = a.outline()
    a.box(0, 18, 48, 100, TAN, SAND, BR3).r(3, 21, 42, 93, INK).r(4, 22, 40, 91, BR2)
    for y in (42, 65, 88, 111):
        a.r(4, y, 40, 1, SAND).r(4, y + 1, 40, 1, TAN).r(4, y + 2, 40, 1, INK)
    books(a, 5, 26, 38, 16, 11)
    books(a, 21, 49, 22, 16, 5)
    # headphones on a stand
    a.r(12, 52, 1, 12, STEEL3).r(9, 64, 7, 1, STEEL3).r(8, 51, 9, 1, CREAM).r(7, 52, 1, 5, CREAM).r(17, 52, 1, 5, CREAM).r(6, 56, 3, 5, OR2).r(16, 56, 3, 5, OR2)
    books(a, 5, 72, 38, 16, 23)
    a.r(6, 97, 18, 14, STEEL1).r(6, 97, 18, 1, STEEL2).r(8, 100, 10, 1, INK).r(20, 107, 2, 1, SG2).r(9, 106, 7, 4, CREAM).r(10, 107, 1, 2, INK).r(14, 107, 1, 1, OR2)  # console and pad
    books(a, 27, 95, 16, 16, 31)
    if hover:  # one book slides out
        a.box(15, 70, 8, 20, BL3, CREAM, BL2).r(17, 74, 4, 2, CREAM)
    return a


def desk():
    a = Art(84, 44)
    a.r(8, 6, 68, 24, "#00000030")
    a.box(5, 6, 4, 38, BR3, TAN, BR2).box(56, 6, 24, 38, CREAM2, CREAM, STEEL3)
    for y in (8, 20, 32):
        a.box(58, y, 20, 11, CREAM2, CREAM, STEEL3).r(65, y + 4, 6, 2, STEEL2)
    a.box(0, 0, 84, 7, TAN, SAND, BR3).grain(2, 2, 80, 3, "#a0683f", 7, 7)
    a.box(11, 25, 11, 18, STEEL1, STEEL2, None).r(13, 28, 7, 1, INK).r(13, 30, 7, 1, INK).r(13, 39, 2, 1, BL3)  # plain PC
    # office chair, seen from behind
    c = Art(30, 38)
    c.r(6, 2, 18, 17, STEEL1).r(7, 1, 16, 1, STEEL1).r(8, 4, 14, 12, "#4a4b68").r(8, 7, 14, 1, STEEL1).r(8, 11, 14, 1, STEEL1).r(13, 19, 4, 3, STEEL2)
    c.r(4, 21, 22, 4, STEEL1).r(3, 14, 2, 8, STEEL2).r(25, 14, 2, 8, STEEL2).r(14, 25, 2, 7, STEEL3).r(5, 32, 20, 2, STEEL2).r(4, 34, 3, 2, INK).r(14, 34, 3, 2, INK).r(23, 34, 3, 2, INK)
    a.put(c.outline(), 25, 6)
    return a


def computer(frame):
    a = Art(56, 40)
    a.box(0, 3, 36, 25, STEEL1, STEEL2, None).r(2, 5, 32, 20, "#141a33")  # monitor
    a.box(15, 28, 6, 7, STEEL2, STEEL3, None).box(9, 34, 18, 3, STEEL2, STEEL3, None)
    a.box(34, 19, 21, 14, STEEL3, CREAM2, None).r(36, 21, 17, 10, BL1)  # laptop
    a.r(33, 33, 23, 4, INK).r(34, 34, 21, 2, STEEL3).r(36, 34, 17, 1, STEEL2)
    a.box(6, 36, 24, 4, CREAM2, CREAM, None).r(8, 38, 20, 1, STEEL3)
    lines = [(0, 8, OR3), (2, 12, SG3), (2, 7, BL3), (4, 11, CREAM), (4, 9, SG3), (2, 5, OR3)]
    for i, (ind, w, c) in enumerate(lines[: frame + 1]):
        a.r(4 + ind, 7 + i * 3, w, 1, c)
    if frame < 6:
        a.r(4 + lines[frame][0] + lines[frame][1] + 1, 6 + frame * 3, 2, 2, CREAM)
        a.r(38, 23, 7, 1, BL4).r(38, 25, 11, 1, BL3).r(38, 27, 5, 1, BL3)
    else:  # the build runs: a small app appears
        a.r(24, 6, 9, 18, CREAM).r(25, 8, 7, 5, OR2 if frame == 6 else SG2).r(25, 14, 5, 1, STEEL2).r(25, 16, 7, 1, CREAM2).r(25, 20, 7, 2, BL2)
        a.r(38, 23, 13, 2, SG2).r(38, 27, 9, 1, BL4)
    return a


def workspace(hover):
    a = Art(54, 112)
    a.box(1, 4, 52, 38, CREAM, None, STEEL3).box(1, 4, 52, 38, STEEL3, None, None).r(3, 6, 48, 34, CREAM).r(14, 41, 20, 2, STEEL2).r(16, 40, 5, 1, OR2).r(23, 40, 5, 1, BL2)  # whiteboard
    a.r(6, 9, 11, 1, INK).r(22, 9, 11, 1, INK).r(38, 9, 9, 1, INK).r(19, 8, 1, 30, CREAM2).r(35, 8, 1, 30, CREAM2)
    notes = [(6, 12, OR3), (6, 21, YEL), (6, 30, OR3), (22, 12, BL3), (22, 21, YEL), (38, 12, SG2), (38, 21, SG2)]
    if hover:  # a note moves to done
        notes[4] = (38, 30, YEL)
    for x, y, c in notes:
        a.r(x, y, 10, 7, c).r(x + 2, y + 2, 6, 1, BR2).r(x + 2, y + 4, 4, 1, BR2)
    a.r(6, 77, 42, 12, "#00000030")
    a.box(3, 76, 4, 36, BR3, TAN, BR2).box(47, 76, 4, 36, BR3, TAN, BR2).box(5, 97, 44, 5, TAN, SAND, BR3)
    a.box(0, 70, 54, 7, TAN, SAND, BR3)
    a.box(9, 87, 17, 11, OR1, OR2, None).r(14, 91, 6, 2, CREAM2).box(29, 90, 14, 8, BL1, BL2, None)
    a.box(5, 65, 20, 6, CREAM, None, CREAM2).r(8, 67, 9, 1, BL1).r(19, 67, 4, 1, OR2)
    m = Art(12, 11)
    m.r(1, 2, 7, 8, BL2).r(6, 2, 2, 8, BL1).r(8, 4, 2, 1, BL2).r(9, 5, 1, 2, BL2).r(8, 7, 2, 1, BL2).r(2, 2, 5, 1, BR1)
    a.put(m.outline(), 25, 60)
    l = Art(18, 26)  # desk lamp
    l.r(7, 23, 9, 2, STEEL2).r(11, 11, 1, 12, STEEL3).r(8, 6, 4, 1, STEEL3).r(11, 6, 1, 6, STEEL3).r(3, 4, 6, 2, OR2).r(2, 6, 8, 3, OR2).r(3, 9, 6, 1, YEL)
    a.put(l.outline(), 36, 45)
    return a


def toolbox(hover):
    a = Art(42, 34)
    if hover:
        for x, c, h in ((8, SAND, 12), (14, STEEL3, 10), (21, TAN, 13), (29, STEEL3, 11)):
            a.r(x, 20 - h, 3, h, c)
        a.r(19, 5, 7, 4, STEEL2).r(7, 6, 5, 3, OR2).r(28, 7, 5, 3, BL2)
        a = a.outline()
        a.box(1, 13, 40, 5, OR2, OR3, OR1)
    else:
        a.r(14, 7, 14, 2, STEEL1).r(14, 7, 2, 6, STEEL1).r(26, 7, 2, 6, STEEL1)
        a = a.outline()
        a.box(3, 11, 36, 7, OR2, OR3, OR1)
    a.box(0, 17, 42, 17, OR2, OR3, OR1).r(1, 24, 40, 1, OR1)
    a.box(17, 15, 8, 6, STEEL3, CREAM, STEEL2).r(20, 17, 2, 2, INK)
    a.r(9, 27, 24, 3, CREAM).r(12, 28, 8, 1, STEEL1).r(22, 28, 7, 1, STEEL1)
    return a


def letterbox(hover):
    m = Art(30, 24)
    m.r(3, 5, 22, 16, STEEL2).r(3, 5, 22, 2, STEEL3).r(23, 7, 2, 14, STEEL1).r(6, 9, 15, 2, INK).r(12, 15, 4, 3, STEEL3).r(13, 16, 1, 1, INK)
    if hover:
        m.r(7, 1, 13, 9, CREAM).r(7, 1, 13, 1, CREAM2).r(16, 3, 3, 3, OR2).r(9, 5, 5, 1, STEEL2).r(6, 9, 15, 2, INK)
        m.r(25, 2, 2, 9, OR2).r(25, 2, 4, 3, OR2)
    else:
        m.r(25, 9, 2, 8, OR2)
    return m.outline()


def mailbox(hover):
    m = Art(32, 50)
    m.r(14, 24, 4, 25, INK).r(15, 24, 2, 24, BR3)
    return m.put(letterbox(hover), 1, 2)


def door(hover):
    a = Art(42, 112)
    a.box(0, 0, 42, 112, CREAM2, CREAM, STEEL3).r(3, 3, 36, 109, INK)
    a.box(4, 4, 34, 108, BR3, TAN, BR2).grain(6, 6, 30, 104, "#7a4a3a", 26, 3, 8)
    a.box(9, 10, 24, 34, "#7a4a3a", BR2, TAN).box(9, 86, 24, 20, "#7a4a3a", BR2, TAN)
    a.r(20, 24, 2, 2, YEL).r(32, 80, 3, 2, YEL).r(33, 82, 2, 5, SAND)
    a.put(letterbox(hover), 6, 52)
    return a


def terminal(frame):
    a = Art(36, 48)
    a.box(1, 30, 34, 5, TAN, SAND, BR3).box(4, 34, 4, 14, BR3, TAN, BR2).box(28, 34, 4, 14, BR3, TAN, BR2).r(8, 41, 20, 2, BR2)
    a.box(4, 3, 27, 23, CREAM2, CREAM, STEEL3).r(7, 6, 21, 14, INK).r(8, 7, 19, 12, GR0)
    a.r(10, 9, 2, 1, SG3).r(13, 9, 7, 1, SG3).r(10, 12, 12, 1, SG2).r(10, 15, 2, 1, SG3)
    if frame:
        a.r(13, 14, 2, 2, SG3)
    a.r(23, 22, 4, 1, OR2).r(8, 22, 6, 1, STEEL2)
    a.box(3, 25, 30, 6, CREAM2, CREAM, STEEL3)
    for i in range(8):
        a.r(6 + i * 3, 27, 2, 1, STEEL2)
    return a


def decor():
    a = Art(30, 52)  # tall plant
    for x0, y0, dx, dy in ((15, 40, -11, -24), (15, 40, -6, -34), (15, 40, 1, -38), (15, 40, 8, -31), (15, 40, 12, -20), (15, 40, -12, -13), (15, 40, 12, -10)):
        for t in range(0, 101, 3):
            t /= 100
            w = int(math.sin(min(1, t * 1.05) * 3.14) * 3.4) + 1
            x, y = x0 + dx * t, y0 + dy * t + 6 * t * t
            a.r(x - w // 2, y, w, 2, GR3 if dx < 2 else GR2).r(x, y, 1, 1, SG2)
    pot(a, 8, 38, 14, 13)
    a.outline().save("plant")
    a = Art(38, 40)  # pendant lamp with a woven shade
    a.r(18, 0, 1, 16, STEEL2)
    a.glow(12, 28, 14, 1, "#6b4a5a", 9, power=0.7)
    p = Art(38, 40)
    for y in range(12):
        w = 8 + y * 2
        p.r(19 - w // 2, 15 + y, w, 1, SAND if y % 3 else TAN)
    p.r(9, 27, 20, 1, YEL)
    a.put(p.outline(), 0, 0)
    a.save("pendant")
    a = Art(52, 20)  # air conditioner
    a.box(0, 0, 52, 18, CREAM, None, CREAM2).r(2, 11, 48, 1, CREAM2).r(4, 13, 44, 3, STEEL2).r(4, 14, 44, 1, STEEL1).r(43, 7, 2, 1, SG2).r(5, 4, 8, 1, STEEL3)
    a.save("aircon")
    a = Art(120, 14)  # rug
    for y in range(14):
        k = int(abs(y - 6.5) * 1.6)
        a.r(k + 1, y, 118 - 2 * k, 1, OR1 if y in (0, 13) else OR2 if y in (1, 12) else CREAM2 if y in (3, 10) else GR3)
    for x in range(16, 104, 11):
        a.r(x, 6, 4, 2, OR3).r(x + 1, 5, 2, 4, OR3)
    a.save("rug")
    a = Art(30, 24)  # framed picture of a boat
    a.box(0, 0, 30, 24, OR2, OR3, OR1).r(3, 3, 24, 18, INK)
    a.im.paste(landscape(60, 30, "dusk", 2).im.crop((4, 9, 26, 25)), (4, 4))
    a.save("picture")
    a = Art(18, 18)  # wall clock
    for y in range(-8, 9):
        k = int(math.sqrt(72 - y * y))
        a.r(8 - k, 8 + y, 2 * k + 1, 1, INK)
    for y in range(-6, 7):
        k = int(math.sqrt(42 - y * y))
        a.r(8 - k, 8 + y, 2 * k + 1, 1, CREAM)
    a.r(8, 4, 1, 5, INK).r(8, 8, 4, 1, INK).r(8, 8, 1, 1, OR2)
    a.save("clock")
    a = Art(7, 5)
    for i in range(4):
        a.r(i, i, 7 - 2 * i, 1, OR3 if i < 2 else OR2)
    a.outline().save("marker")


# ---------- things that fill the rooms, the walls and the garden ----------
PROPS = {}


def prop(name, *frames):
    """Saves a sprite and records its size, so the site can place it by name (src/world/props.json)."""
    PROPS[name] = [frames[0].w, frames[0].h, len(frames)]
    sheet(name, list(frames))


def disc(a, cx, cy, r, c):
    for y in range(-r, r + 1):
        k = int(math.sqrt(r * r - y * y) + 0.4)
        a.r(cx - k, cy + y, 2 * k + 1, 1, c)
    return a


def table(a, x, y, w, h):
    return a.box(x, y, w, 5, TAN, SAND, BR3).box(x + 3, y + 4, 4, h - 4, BR3, TAN).box(x + w - 7, y + 4, 4, h - 4, BR3, TAN)


def living():
    a = Art(96, 42)  # sofa
    a.box(6, 4, 84, 22, BL1, BL2, BL0).box(10, 20, 39, 13, BL2, BL3, BL1).box(48, 20, 38, 13, BL2, BL3, BL1).box(4, 31, 88, 7, BL1, None, BL0)
    a.box(0, 13, 12, 25, BL1, BL2, BL0).box(84, 13, 12, 25, BL1, BL2, BL0).r(6, 38, 4, 4, BR2).r(86, 38, 4, 4, BR2)
    a.box(14, 9, 15, 14, OR2, OR3, OR1).box(68, 9, 15, 14, YEL, CREAM, SAND)
    prop("sofa", a)
    a = Art(34, 86)  # floor lamp
    a.glow(7, 16, 20, 2, "#6b4a5a", 11, power=0.8)
    b = Art(34, 86)
    for y in range(14):
        w = 10 + y
        b.r(17 - w // 2, 4 + y, w, 1, CREAM if y % 4 else CREAM2)
    b.r(6, 17, 22, 1, YEL).r(16, 18, 2, 62, STEEL2).r(9, 80, 16, 3, STEEL1).r(9, 80, 16, 1, STEEL3)
    prop("floorlamp", a.put(b.outline(), 0, 0))
    fr = []
    for i in range(2):  # television with a small platform game
        a = Art(86, 60)
        a.box(8, 0, 70, 40, STEEL1, STEEL2, INK).r(11, 3, 64, 34, BL1).r(11, 29, 64, 8, GR2).r(11, 29, 64, 1, SG2)
        a.r(20, 9, 12, 3, BL4).r(23, 7, 6, 2, BL4).r(54, 12, 14, 3, BL4).r(38, 22, 14, 3, TAN).r(43 - i, 14, 4, 4, YEL).r(56, 25, 5, 4, GR3).r(24 + i * 3, 23 - i * 3, 4, 6, OR2).r(24 + i * 3, 21 - i * 3, 4, 2, SK2)
        a.r(36, 40, 14, 3, INK).box(0, 42, 86, 16, TAN, SAND, BR3).box(4, 45, 24, 10, BR3, TAN).box(58, 45, 24, 10, BR3, TAN).r(31, 45, 24, 10, BR1).r(34, 50, 18, 4, STEEL2).r(36, 51, 2, 1, SG2).r(3, 58, 5, 2, BR1).r(78, 58, 5, 2, BR1)
        fr.append(a)
    prop("tv", *fr)
    a = Art(46, 54)  # record player on a crate of records
    a.box(4, 6, 38, 11, OR2, OR3, OR1).r(8, 4, 22, 3, INK).r(9, 5, 20, 1, STEEL2).r(17, 5, 4, 1, YEL).r(35, 2, 2, 5, STEEL3).r(28, 2, 8, 1, STEEL3).r(34, 11, 4, 2, CREAM)
    a.box(1, 17, 44, 33, TAN, SAND, BR3).r(4, 20, 38, 27, BR1)
    for i in range(12):
        a.r(5 + i * 3, 23 + i % 3, 2, 24 - i % 3, BOOKS[i % 9])
    a.r(3, 50, 4, 4, BR2).r(39, 50, 4, 4, BR2)
    prop("records", a)
    a = Art(46, 48)  # armchair
    a.box(7, 2, 32, 30, GR3, SG2, GR2).box(9, 24, 28, 11, SG2, SG3, GR3).box(0, 16, 10, 24, GR3, SG2, GR2).box(36, 16, 10, 24, GR3, SG2, GR2).box(6, 34, 34, 7, GR2).r(4, 40, 3, 8, TAN).r(39, 40, 3, 8, TAN)
    a.box(16, 13, 14, 12, CREAM, None, CREAM2).r(19, 18, 8, 2, OR2)
    prop("armchair", a)
    a = Art(44, 62)  # monstera
    for x0, y0, r in ((11, 18, 8), (31, 14, 9), (21, 9, 8), (9, 32, 7), (35, 30, 7), (22, 25, 9)):
        for t in range(20):
            a.r(22 + (x0 - 22) * t / 20, 46 + (y0 - 46) * t / 20, 1, 1, GR2)
        disc(a, x0, y0, r, GR3 if r < 9 else GR2)
        a.r(x0 - r + 2, y0, 2 * r - 3, 1, SG2).r(x0 - r, y0 - 3, 3, 1, GR1).r(x0 + r - 2, y0 + 3, 3, 1, GR1).r(x0 - 2, y0 - r + 1, 3, 1, SG2)
    pot(a, 13, 45, 18, 15)
    prop("monstera", a.outline())
    a = Art(24, 66)  # guitar on a stand
    disc(a, 12, 48, 9, OR2)
    disc(a, 12, 37, 7, OR2)
    a.r(5, 38, 2, 16, OR3)
    disc(a, 12, 42, 3, INK)
    a.r(8, 51, 8, 2, BR1).r(10, 9, 4, 30, BR3).r(9, 1, 6, 8, TAN).r(11, 9, 1, 42, CREAM2).r(4, 58, 3, 7, STEEL2).r(17, 58, 3, 7, STEEL2)
    prop("guitar", a.outline())


def bedroom():
    a = Art(34, 78)  # coat stand
    a.r(16, 2, 3, 70, TAN).r(16, 2, 1, 70, SAND).r(8, 72, 19, 3, BR3).r(6, 74, 4, 3, BR3).r(25, 74, 4, 3, BR3).r(7, 6, 20, 2, TAN).r(6, 3, 2, 5, TAN).r(27, 3, 2, 5, TAN)
    a.r(4, 9, 10, 32, BL1).r(4, 9, 2, 32, BL2).r(9, 12, 1, 28, BL0).r(21, 9, 8, 18, OR2).r(21, 9, 2, 18, OR3).r(21, 27, 3, 6, OR1).r(12, 0, 11, 3, GR3).r(10, 3, 15, 1, GR2)
    prop("coats", a.outline())
    a = Art(112, 56)  # bed
    a.box(0, 0, 8, 54, TAN, SAND, BR3).box(104, 18, 8, 36, TAN, SAND, BR3).box(6, 36, 100, 12, TAN, SAND, BR3)
    a.box(7, 25, 98, 13, CREAM, None, CREAM2).box(10, 13, 26, 14, CREAM, None, CREAM2).box(15, 17, 24, 11, BL3, BL4, BL2)
    a.box(36, 20, 69, 20, OR2, OR3, OR1).r(37, 21, 9, 18, OR3)
    for x in range(52, 102, 12):
        a.r(x, 24, 1, 15, OR1).r(x + 5, 28, 2, 2, YEL)
    prop("bed", a)
    a = Art(32, 50)  # bedside table, lamp and phone
    a.glow(8, 3, 16, 14, "#6b4a5a", 8, power=0.7)
    b = Art(32, 50)
    for y in range(9):
        b.r(12 - y // 2, 3 + y, 8 + y // 2 * 2, 1, CREAM if y % 3 else CREAM2)
    b.r(15, 12, 2, 8, YEL).r(12, 19, 8, 2, SAND).r(23, 18, 5, 3, BL2).outline()
    b.box(2, 21, 28, 22, TAN, SAND, BR3).box(5, 24, 22, 8, BR3, TAN).box(5, 33, 22, 8, BR3, TAN).r(15, 27, 3, 2, YEL).r(15, 36, 3, 2, YEL).r(4, 43, 3, 6, BR2).r(25, 43, 3, 6, BR2)
    prop("bedside", a.put(b, 0, 0))
    a = Art(66, 100)  # wardrobe, one door open
    a.box(0, 0, 66, 96, TAN, SAND, BR3).box(34, 5, 28, 76, BR1, BR3).box(4, 5, 28, 76, BR3, TAN).r(27, 40, 2, 9, YEL).r(8, 10, 20, 1, TAN).r(8, 74, 20, 1, TAN)
    a.r(36, 11, 24, 1, STEEL3)
    for x, c, d, h in ((37, OR2, OR3, 40), (43, BL2, BL3, 46), (49, GR3, SG2, 38), (55, CREAM, None, 43)):
        a.r(x, 13, 5, h, c).r(x, 13, 1, h, d or CREAM2).r(x + 2, 11, 1, 2, STEEL3)
    a.r(37, 68, 10, 4, BL2).r(37, 72, 10, 4, YEL).r(37, 76, 10, 4, OR2).r(50, 74, 9, 6, STEEL2)
    a.box(4, 83, 28, 10, BR3, TAN).box(34, 83, 28, 10, BR3, TAN).r(16, 87, 4, 2, YEL).r(46, 87, 4, 2, YEL).r(3, 96, 6, 4, BR2).r(57, 96, 6, 4, BR2)
    prop("wardrobe", a)
    a = Art(62, 84)  # chest of drawers with a round mirror
    disc(a, 31, 21, 20, TAN)
    disc(a, 31, 21, 17, BL3)
    for t in range(14):
        a.r(22 + t, 26 - t, 4, 1, BL4).r(31 + t, 28 - t, 2, 1, BL4)
    a.r(7, 32, 5, 9, OR3).r(8, 29, 3, 3, YEL).r(49, 34, 8, 7, SG2).outline()
    a.box(0, 41, 62, 4, SAND, CREAM2, TAN).box(2, 44, 58, 34, TAN, SAND, BR3)
    for y in (47, 57, 67):
        for x in (5, 32):
            a.box(x, y, 25, 9, BR3, TAN).r(x + 10, y + 4, 5, 2, YEL)
    a.r(5, 78, 4, 6, BR2).r(53, 78, 4, 6, BR2)
    prop("dresser", a)
    fr = []
    for i in range(2):  # standing fan
        a = Art(34, 72)
        a.r(16, 32, 2, 33, STEEL3).r(9, 65, 16, 3, CREAM).r(7, 68, 20, 3, CREAM2)
        disc(a, 16, 17, 16, STEEL3)
        disc(a, 16, 17, 14, BL0)
        for t in range(4, 13):
            if i:
                a.r(15 + t * 0.7, 15 + t * 0.7, 4, 4, BL3).r(15 - t * 0.7, 15 - t * 0.7, 4, 4, BL3).r(15 + t * 0.7, 15 - t * 0.7, 4, 4, BL2).r(15 - t * 0.7, 15 + t * 0.7, 4, 4, BL2)
            else:
                a.r(15 + t, 15, 3, 4, BL3).r(16 - t, 15, 3, 4, BL3).r(14, 16 + t, 4, 3, BL2).r(14, 17 - t, 4, 3, BL2)
        disc(a, 16, 17, 3, OR2)
        fr.append(a.outline())
    prop("fan", *fr)
    a = Art(34, 42)  # laundry basket
    a.r(5, 4, 11, 8, BL2).r(5, 4, 11, 2, BL3).r(15, 1, 12, 10, OR2).r(15, 1, 12, 2, OR3).r(24, 6, 7, 6, CREAM).r(2, 14, 4, 11, BL2)
    a.r(3, 11, 28, 3, CREAM).outline().box(4, 13, 26, 27, SAND, CREAM2, TAN)
    for y in range(17, 38, 5):
        for x in range(8, 28, 5):
            a.r(x, y, 2, 3, BR3)
    a.r(2, 13, 3, 12, BL2).r(2, 13, 1, 12, BL3)
    prop("laundry", a)


def lab():
    fr = []
    for i in range(2):  # arcade cabinet
        a = Art(44, 90)
        a.box(2, 0, 40, 88, BL1, BL2, BL0).box(4, 3, 36, 11, OR2, OR3, OR1).r(9, 7, 4, 3, CREAM).r(15, 7, 4, 3, YEL).r(21, 7, 4, 3, CREAM).r(27, 7, 4, 3, YEL)
        a.box(5, 17, 34, 28, INK, STEEL2).r(8, 20, 28, 22, "#121a33")
        for y in range(3):
            for x in range(4):
                a.r(10 + x * 6 + i, 22 + y * 4, 3, 2, (OR2, YEL, SG2)[y])
        a.r(20 - i * 4, 38, 5, 2, BL3).r(22 - i * 4, 34 - i * 3, 1, 2, CREAM)
        a.box(0, 47, 44, 12, STEEL1, STEEL3).r(9, 45, 2, 7, STEEL3).r(8, 43, 4, 4, OR2).r(24, 51, 4, 3, OR2).r(30, 51, 4, 3, YEL).r(36, 51, 3, 3, SG2)
        a.r(14, 66, 6, 10, INK).r(24, 66, 6, 10, INK).r(16, 68, 2, 3, YEL).r(26, 68, 2, 3, YEL)
        fr.append(a)
    prop("arcade", *fr)
    fr = []
    for i in range(4):  # 3D printer
        a = Art(50, 72)
        a.box(3, 0, 44, 40, STEEL1, STEEL2).r(7, 4, 36, 31, "#1c2340").r(7, 9, 36, 2, STEEL3)
        x = (12, 20, 28, 20)[i]
        a.r(x, 7, 7, 7, OR2).r(x + 3, 14, 1, 3, YEL).r(12, 32, 26, 2, STEEL3).r(20, 18, 11, 14, SG2).r(20, 18, 3, 14, SG3).r(23, 17, 5, 1, SG3).r(23, 24, 5, 8, "#1c2340").r(39, 36, 3, 2, SG2)
        table(a, 0, 40, 50, 30)
        a.r(10, 58, 30, 3, BR3)
        disc(a, 19, 53, 4, BL2)
        disc(a, 30, 53, 4, OR2)
        a.r(19, 53, 1, 1, INK).r(30, 53, 1, 1, INK)
        fr.append(a)
    prop("maker", *fr)
    a = Art(56, 50)  # parcels
    for x, y, w, h in ((2, 24, 28, 24), (28, 20, 26, 28), (10, 2, 26, 22)):
        a.box(x, y, w, h, SAND, CREAM2, TAN).r(x + w // 2 - 2, y + 1, 4, h - 2, TAN).r(x + 3, y + h - 7, 6, 3, CREAM)
    prop("parcels", a)
    a = Art(52, 78)  # easel with app wireframes
    a.r(10, 0, 3, 76, TAN).r(39, 0, 3, 76, TAN).r(24, 48, 3, 26, BR3).outline().box(1, 6, 50, 42, CREAM, None, CREAM2).box(0, 47, 52, 5, TAN, SAND, BR3)
    for x, c in ((5, BL2), (20, OR2), (35, SG2)):
        a.box(x, 11, 12, 30, "#ffffff", None, None, STEEL1).r(x + 2, 13, 8, 5, c).r(x + 2, 20, 8, 1, STEEL3).r(x + 2, 23, 6, 1, STEEL3).r(x + 2, 26, 8, 4, CREAM2).r(x + 2, 36, 8, 2, c)
    a.r(17, 25, 3, 1, INK).r(32, 25, 3, 1, INK)
    prop("easel", a)
    a = Art(24, 54)  # speaker
    a.box(1, 0, 22, 52, BR2, BR3, BR1)
    disc(a, 12, 14, 6, INK)
    disc(a, 12, 14, 4, STEEL2)
    disc(a, 12, 14, 1, OR2)
    disc(a, 12, 35, 8, INK)
    disc(a, 12, 35, 6, STEEL2)
    disc(a, 12, 35, 2, OR2)
    prop("speaker", a)
    a = Art(72, 52)  # table of test phones
    for x, c, h in ((7, BL2, 19), (22, OR2, 17), (36, SG2, 19), (50, YEL, 16)):
        a.box(x, 22 - h, 12, h, INK).r(x + 2, 24 - h, 8, h - 5, c).r(x + 3, 26 - h, 5, 2, CREAM).r(x + 3, 30 - h, 6, 1, CREAM).r(x + 3, 32 - h, 4, 1, CREAM)
    table(a, 0, 21, 72, 29)
    a.r(8, 26, 1, 8, STEEL3).r(28, 26, 1, 12, STEEL3).r(42, 26, 1, 7, STEEL3).r(8, 41, 56, 3, BR3)
    prop("phones", a)
    fr = []
    for i in range(2):  # little robot
        a = Art(32, 48)
        a.r(15, 1, 2, 6, STEEL3).r(14, 0, 4, 3, OR2 if i else SG2).r(6, 6, 20, 14, CREAM).r(6, 18, 20, 2, CREAM2).r(9, 9, 14, 7, INK).r(11, 11, 3, 3 - i, BL3).r(18, 11, 3, 3 - i, BL3)
        a.r(13, 20, 6, 3, STEEL2).r(5, 23, 22, 15, CREAM).r(5, 36, 22, 2, CREAM2).r(10, 26, 12, 7, STEEL1).r(12, 28, 3, 2, OR2).r(17, 28, 3, 2, YEL).r(2, 24, 3, 9 - i * 2, STEEL2).r(27, 24, 3, 7 + i * 2, STEEL2).r(7, 39, 18, 6, STEEL1)
        for x in (9, 14, 19):
            a.r(x, 41, 3, 3, STEEL3)
        fr.append(a.outline())
    prop("robot", *fr)


def kitchen():
    a = Art(44, 92)  # fridge
    a.box(1, 0, 42, 90, SG2, SG3, SG1).r(2, 32, 40, 2, INK).r(5, 14, 2, 13, CREAM).r(5, 40, 2, 20, CREAM).r(5, 90, 6, 2, INK).r(33, 90, 6, 2, INK)
    a.box(16, 42, 12, 14, CREAM).r(18, 45, 7, 1, STEEL2).r(18, 48, 5, 1, STEEL2).r(21, 41, 2, 2, OR2).r(30, 8, 5, 4, YEL).r(24, 14, 4, 4, OR2).r(33, 18, 4, 3, BL2).box(28, 62, 10, 9, BL3).r(32, 61, 2, 2, YEL)
    prop("fridge", a)
    fr = []
    for i in range(2):  # cooker with a pot on
        a = Art(48, 78)
        a.r(13, 13 - i * 2, 2, 5, CREAM2).r(18, 9 + i * 2, 2, 5, CREAM2)
        b = Art(48, 78)
        b.r(8, 22, 17, 8, OR2).r(8, 22, 3, 8, OR3).r(7, 20, 19, 2, OR3).r(15, 18, 3, 2, INK).r(5, 23, 3, 2, OR1).r(25, 23, 3, 2, OR1).r(31, 25, 11, 5, STEEL1).r(42, 25, 6, 2, BR3)
        a.put(b.outline(), 0, 0).box(1, 30, 46, 46, CREAM, None, CREAM2).r(2, 31, 44, 3, STEEL1)
        for x in (7, 14, 31, 38):
            a.r(x, 36, 4, 4, STEEL2).r(x + 1, 36, 1, 2, CREAM)
        a.box(6, 44, 36, 24, STEEL1, STEEL2).r(9, 49, 30, 15, "#4a2230").r(9, 60, 30, 4, "#8a3a35").r(11, 51, 6, 1, STEEL3).r(8, 46, 32, 1, STEEL3)
        fr.append(a)
    prop("cooker", *fr)
    a = Art(108, 72)  # worktop with a sink, fruit and a kettle
    a.r(26, 8, 2, 18, STEEL3).r(26, 8, 12, 2, STEEL3).r(36, 10, 2, 4, STEEL3).r(4, 14, 11, 12, OR2).r(4, 14, 3, 12, OR3).r(15, 16, 3, 7, INK).r(7, 12, 5, 2, INK)
    a.r(56, 19, 20, 7, BL2).r(58, 14, 6, 6, OR2).r(64, 12, 6, 7, YEL).r(69, 15, 6, 5, SG2).r(84, 11, 9, 15, BR3).r(86, 5, 2, 8, STEEL3).r(89, 3, 2, 10, TAN).r(91, 6, 1, 6, STEEL3).outline()
    a.box(0, 26, 108, 6, TAN, SAND, BR3).r(22, 27, 24, 3, STEEL2).box(2, 31, 104, 39, CREAM, None, CREAM2)
    for x in (5, 31, 57, 82):
        a.box(x, 35, 23, 31, BL2, BL3, BL1).r(x + 9, 39, 6, 2, CREAM)
    prop("worktop", a)
    fr = []
    for i in range(4):  # washing machine
        a = Art(44, 56)
        a.box(1, 0, 42, 54, CREAM, None, CREAM2).r(2, 9, 40, 1, CREAM2).r(5, 3, 12, 4, STEEL3).r(31, 3, 4, 4, STEEL2).r(37, 4, 2, 2, SG2)
        disc(a, 22, 31, 16, STEEL2)
        disc(a, 22, 31, 13, INK)
        disc(a, 22, 31, 11, BL1)
        for k, c in enumerate((OR2, YEL, CREAM, SG2)):
            t = i * 0.8 + k * 1.57
            a.r(20 + 6 * math.cos(t), 29 + 6 * math.sin(t), 6, 5, c)
        a.r(14, 24, 3, 5, BL3).r(4, 54, 5, 2, INK).r(35, 54, 5, 2, INK)
        fr.append(a)
    prop("washer", *fr)
    a = Art(92, 54)  # breakfast table and stools
    for x, c in ((2, OR2), (74, SG2)):
        a.box(x, 26, 16, 5, c, CREAM).r(x + 2, 31, 2, 21, TAN).r(x + 12, 31, 2, 21, TAN).r(x + 3, 41, 10, 2, BR3)
    a.r(33, 4, 9, 12, BL3).r(35, 0, 2, 5, GR3).r(39, 1, 2, 4, OR2).r(34, 1, 2, 2, YEL).r(50, 12, 16, 4, CREAM).r(53, 8, 10, 4, SAND).outline()
    table(a, 22, 16, 48, 36)
    prop("breakfast", a)
    a = Art(80, 52)  # bicycle
    for x in (17, 62):
        for t in range(120):
            a.r(x + 15 * math.cos(t / 19), 35 + 15 * math.sin(t / 19), 2, 2, STEEL2)
        for t in range(12):
            a.r(x, 35 - 14 + t * 2.4, 1, 1, STEEL3).r(x - 14 + t * 2.4, 35, 1, 1, STEEL3)
    for x0, y0, x1, y1 in ((17, 35, 30, 16), (30, 16, 38, 36), (38, 36, 17, 35), (30, 16, 55, 14), (38, 36, 55, 14), (53, 8, 62, 35)):
        for t in range(50):
            a.r(x0 + (x1 - x0) * t / 50, y0 + (y1 - y0) * t / 50, 2, 2, OR2)
    a.r(25, 9, 12, 3, BR3).r(30, 11, 2, 6, STEEL3).r(48, 6, 9, 2, STEEL3).r(46, 6, 4, 3, BR3).r(56, 12, 13, 9, TAN).r(56, 14, 13, 1, SAND).r(56, 18, 13, 1, SAND)
    disc(a, 38, 36, 3, STEEL3)
    prop("bicycle", a.outline())
    a = Art(24, 38)  # pedal bin
    a.box(2, 5, 20, 31, STEEL3, CREAM, STEEL2).box(0, 1, 24, 6, STEEL2, STEEL3).r(8, 35, 8, 3, INK).r(6, 10, 2, 20, CREAM)
    prop("bin", a)


def picture(i):
    """Framed picture: a view of the river, or a plain shape. Every number gives a different one."""
    w, h = ((44, 32), (34, 40), (40, 30), (32, 32), (46, 30), (30, 38))[i % 6]
    c = ((TAN, SAND, BR3), (CREAM, None, CREAM2), (OR2, OR3, OR1), (BL2, BL3, BL1), (GR3, SG2, GR2))[i % 5]
    a = Art(w, h).box(0, 0, w, h, c[0], c[1], c[2]).r(3, 3, w - 6, h - 6, INK)
    x, y, iw, ih = 4, 4, w - 8, h - 8
    if i % 3 == 0:
        a.im.paste(landscape(80, ih + 8, ("day", "dusk", "night")[i // 3 % 3], 5 + i).im.crop((9, 4, 9 + iw, 4 + ih)), (x, y))
    elif i % 3 == 1:
        bg, sun, hill = ((SAND, OR2, OR1), (BL0, YEL, BL1), (CREAM, SG2, GR2), (OR3, CREAM, BL1))[i // 3 % 4]
        a.r(x, y, iw, ih, bg)
        disc(a, x + iw // 2, y + ih // 2 - 2, min(iw, ih) // 3, sun)
        for k in range(iw):
            t = int(ih * 0.3 + 3 * math.sin(k / 5 + i))
            a.r(x + k, y + ih - t, 1, t, hill)
    else:
        a.r(x, y, iw, ih, CREAM)
        leafball(a, x + iw // 2, y + ih // 2 - 3, iw // 3, ih // 4, (GR2, GR3, SG2), i)
        a.r(x + iw // 2, y + ih // 2, 1, ih // 3, GR2).r(x + iw // 2 - 4, y + ih - 7, 9, 6, (OR2, BL2, TAN, YEL)[i // 3 % 4])
    prop(f"wall-art-{i}", a)


def ledge(i):
    """Wall shelf with books, pots and odds and ends."""
    rnd = random.Random(40 + i)
    a = Art(48, 34)
    x, kinds = 2, ["books", "plant", "mug", "camera", "candle", "globe", "books", "trophy"]
    rnd.shuffle(kinds)
    for k in kinds:
        w = {"books": 15, "plant": 13, "mug": 8, "camera": 13, "candle": 6, "globe": 11, "trophy": 9}[k]
        if x + w > 46:
            continue
        if k == "books":
            for j in range(4):
                h = rnd.randint(13, 19)
                a.r(x + j * 3, 26 - h, 3, h, rnd.choice(BOOKS)).r(x + j * 3, 29 - h, 3, 1, CREAM2)
        elif k == "plant":
            leafball(a, x + 6, 12, 6, 6, (GR2, GR3, SG2), i)
            a.r(x + 2, 18, 8, 8, rnd.choice((CREAM, OR2, BL3))).r(x + 2, 18, 8, 2, CREAM2)
        elif k == "mug":
            a.r(x, 19, 5, 7, rnd.choice((OR2, BL2, YEL))).r(x + 5, 21, 2, 3, CREAM2)
        elif k == "camera":
            a.r(x, 16, 12, 10, STEEL1).r(x + 2, 14, 4, 2, STEEL2).r(x, 18, 12, 2, TAN)
            disc(a, x + 7, 21, 3, STEEL3)
            a.r(x + 6, 20, 2, 2, BL1)
        elif k == "candle":
            a.r(x, 17, 4, 9, CREAM).r(x + 1, 13, 2, 3, YEL)
        elif k == "globe":
            disc(a, x + 5, 15, 5, BL2)
            a.r(x + 2, 13, 4, 3, GR3).r(x + 5, 17, 3, 2, GR3).r(x + 4, 21, 2, 3, TAN).r(x + 2, 24, 7, 2, TAN)
        else:
            a.r(x, 12, 7, 6, YEL).r(x + 2, 18, 3, 5, SAND).r(x, 23, 7, 3, BR3)
        x += w + 1
    a.outline().box(0, 26, 48, 5, TAN, SAND, BR3).r(7, 31, 3, 3, INK).r(38, 31, 3, 3, INK)
    prop(f"ledge-{i}", a)


def vine(i):
    rnd = random.Random(90 + i)
    a = Art(32, 48)  # hanging plant
    a.r(15, 0, 1, 12, CREAM2)
    for t in range(8):
        a.r(15 - t, 5 + t, 1, 1, CREAM2).r(15 + t, 5 + t, 1, 1, CREAM2)
    leafball(a, 16, 13, 12, 6, (GR2, GR3, SG2), i)
    for x in range(4, 29, 3):
        for y in range(14, rnd.randint(22, 44), 2):
            a.r(x + (y // 2 % 2), y, 2, 2, GR3 if y % 4 else SG2)
    a.r(9, 15, 14, 9, (OR2, CREAM, BL3, YEL)[i % 4]).r(11, 24, 10, 2, (OR1, CREAM2, BL1, SAND)[i % 4])
    prop(f"vine-{i}", a.outline())


def walls():
    for i in range(20):
        picture(i)
    for i in range(12):
        ledge(i)
    for i in range(6):
        vine(i)
    a = Art(44, 36)  # month calendar
    a.box(0, 0, 44, 36, CREAM, None, CREAM2).r(1, 1, 42, 8, OR2)
    for y in range(4):
        for x in range(7):
            a.r(4 + x * 5, 12 + y * 5, 4, 3, OR2 if (x, y) == (3, 2) else CREAM2)
    prop("calendar", a)
    a = Art(50, 36)  # cork board
    a.box(0, 0, 50, 36, SAND, TAN, TAN, BR2)
    for x, y, c in ((4, 5, YEL), (17, 4, BL3), (32, 6, OR3), (7, 20, SG3), (21, 19, CREAM), (36, 21, YEL)):
        a.r(x, y, 10, 11, c).r(x + 2, y + 4, 6, 1, STEEL2).r(x + 2, y + 7, 4, 1, STEEL2).r(x + 4, y, 2, 2, OR2)
    prop("cork", a)
    a = Art(48, 36)  # flow chart
    a.box(0, 0, 48, 36, BL1, BL2, BL0)
    a.r(12, 10, 22, 1, BL4).r(23, 10, 1, 16, BL4).r(12, 26, 24, 1, BL4)
    for x, y in ((5, 6), (30, 6), (18, 14), (5, 22), (30, 22)):
        a.box(x, y, 12, 8, CREAM, None, None, BL4).r(x + 2, y + 3, 7, 1, BL2)
    prop("flow", a)
    a = Art(52, 34)  # neon </>
    b = Art(52, 34)
    for t in range(9):
        b.r(16 - t, 8 + t, 3, 1, BL3).r(16 - t, 25 - t, 3, 1, BL3).r(33 + t, 8 + t, 3, 1, OR2).r(33 + t, 25 - t, 3, 1, OR2)
    for t in range(20):
        b.r(28 - t // 3, 7 + t, 3, 1, CREAM)
    a.put(b, 0, 0).glow(7, 8, 14, 18, BL1, 7, power=0.45).glow(33, 8, 12, 18, OR1, 7, power=0.45)
    prop("neon", a)
    a = Art(48, 36)  # pegboard
    a.box(0, 0, 48, 36, STEEL2, STEEL3, STEEL1)
    for y in range(4, 34, 4):
        for x in range(4, 46, 4):
            a.r(x, y, 1, 1, STEEL1)
    b = Art(48, 36)
    b.r(8, 6, 3, 14, TAN).r(5, 5, 9, 5, STEEL3).r(19, 6, 3, 12, STEEL3).r(18, 18, 5, 9, OR2).r(29, 6, 3, 18, STEEL3).r(27, 5, 7, 3, STEEL3).r(27, 23, 7, 4, STEEL3).r(39, 6, 4, 9, YEL).r(40, 15, 2, 12, STEEL3)
    prop("pegs", a.put(b.outline(), 0, 0))
    a = Art(54, 38)  # pans on a rail
    a.r(0, 3, 54, 2, STEEL3).r(0, 5, 54, 1, STEEL1)
    b = Art(54, 38)
    for x, r, c, l in ((9, 7, STEEL2, 12), (27, 8, OR2, 14), (45, 6, TAN, 11)):
        b.r(x, 5, 2, l, STEEL1 if c != OR2 else BR3)
        disc(b, x, 5 + l + r - 2, r, c)
        disc(b, x, 5 + l + r - 2, r - 2, STEEL1 if c == STEEL2 else OR1 if c == OR2 else BR3)
    prop("pans", a.put(b.outline(), 0, 0))
    a = Art(44, 36)  # chalk board with a cup
    a.box(0, 0, 44, 36, GR1, TAN, TAN, BR2).r(3, 3, 38, 30, GR0).r(8, 16, 14, 11, CREAM2).r(10, 18, 10, 7, GR0).r(22, 18, 3, 6, CREAM2).r(11, 8, 1, 5, CREAM2).r(15, 7, 1, 6, CREAM2).r(19, 8, 1, 5, CREAM2)
    for y, w in ((9, 11), (14, 8), (19, 10), (24, 7)):
        a.r(28, y, w, 1, OR3 if y == 9 else CREAM2)
    prop("chalk", a)
    a = Art(64, 22)  # string lights: repeats sideways
    for x in range(64):
        a.r(x, 2 + 9 * math.sin(math.pi * x / 64), 1, 1, STEEL2)
    for i, x in enumerate((5, 16, 27, 38, 49, 59)):
        y = int(3 + 9 * math.sin(math.pi * x / 64))
        a.r(x, y, 2, 2, STEEL1).r(x - 1, y + 2, 4, 4, (YEL, OR3, BL3)[i % 3]).r(x, y + 6, 2, 1, (YEL, OR3, BL3)[i % 3])
    for i, x in enumerate((5, 16, 27, 38, 49, 59)):
        a.glow(x - 1, int(5 + 9 * math.sin(math.pi * x / 64)), 4, 4, ("#6b5a50", "#6b3a60", "#345a80")[i % 3], 4, power=0.4)
    prop("lights", a)
    a = Art(76, 30)  # long shelf over the window
    books(a, 3, 8, 20, 17, 8)
    leafball(a, 34, 11, 8, 7, (GR2, GR3, SG2), 3)
    a.r(30, 17, 9, 8, OR2).r(30, 17, 9, 2, OR3).r(46, 14, 13, 11, STEEL1).r(48, 16, 9, 6, BL3).r(48, 20, 9, 2, SG2).r(63, 12, 9, 13, CREAM).r(65, 15, 5, 1, OR2).r(65, 18, 5, 1, STEEL3)
    a.outline().box(0, 25, 76, 5, TAN, SAND, BR3)
    prop("longshelf", a)
    a = Art(110, 34)  # what is on the desk: laptop, mug, notebook, plant
    a.box(4, 4, 34, 22, STEEL1, STEEL3).r(7, 7, 28, 16, BL0).r(9, 9, 10, 1, OR2).r(9, 12, 16, 1, BL3).r(11, 15, 12, 1, SG2).r(9, 18, 8, 1, YEL).box(0, 26, 42, 5, STEEL3, CREAM, STEEL2)
    a.r(50, 19, 9, 12, OR2).r(59, 21, 3, 6, OR2).r(52, 14, 1, 3, CREAM2).r(56, 12, 1, 4, CREAM2).r(68, 27, 22, 4, BL2).r(70, 24, 20, 3, YEL).r(69, 21, 18, 3, OR3)
    leafball(a, 101, 13, 8, 8, (GR2, GR3, SG2), 6)
    a.r(96, 20, 10, 11, CREAM).r(96, 20, 10, 2, CREAM2)
    prop("desktop", a.outline())


def loose():
    a = Art(44, 14)  # skateboard
    a.r(3, 4, 38, 3, OR2).r(1, 2, 4, 3, OR2).r(39, 2, 4, 3, OR2).r(3, 4, 38, 1, OR3)
    for x in (9, 31):
        a.r(x, 8, 5, 5, CREAM).r(x + 2, 10, 1, 1, INK)
    prop("skateboard", a.outline())
    a = Art(18, 18)  # football
    disc(a, 8, 8, 7, CREAM)
    a.r(6, 6, 5, 4, INK).r(8, 1, 2, 2, INK).r(1, 7, 2, 3, INK).r(14, 7, 2, 3, INK).r(4, 13, 3, 2, INK).r(11, 13, 3, 2, INK)
    prop("ball", a.outline())
    a = Art(50, 18)  # games console and pads
    a.box(12, 2, 26, 9, CREAM, None, CREAM2).r(15, 5, 9, 2, STEEL1).r(32, 5, 3, 2, SG2)
    for x, c in ((1, OR2), (34, BL2)):
        a.box(x, 9, 15, 8, c).r(x + 3, 12, 3, 1, CREAM).r(x + 4, 11, 1, 3, CREAM).r(x + 10, 12, 2, 2, YEL)
    prop("console", a)
    a = Art(34, 24)  # rucksack
    a.box(4, 3, 26, 20, BL2, BL3, BL1).r(12, 0, 10, 4, INK).r(14, 2, 6, 2, BL1).box(8, 12, 18, 9, BL1, BL2).r(16, 13, 3, 2, YEL)
    prop("rucksack", a)


def garden():
    a = Art(26, 92)  # lamp post
    a.glow(8, 7, 10, 10, "#8a7a5a", 9, power=0.6)
    b = Art(26, 92)
    b.r(8, 6, 10, 11, YEL).r(10, 8, 3, 7, CREAM).r(7, 4, 12, 2, STEEL1).r(10, 2, 6, 2, STEEL1).r(8, 17, 10, 2, STEEL1).r(12, 19, 3, 66, STEEL1).r(12, 19, 1, 66, STEEL2).r(9, 84, 9, 6, STEEL1).r(9, 84, 9, 1, STEEL3)
    prop("lamppost", a.put(b.outline(), 0, 0))
    a = Art(70, 38)  # bench
    for y in (2, 8, 19):
        a.box(1, y, 68, 5, TAN, SAND, BR3)
    a.r(6, 23, 4, 14, STEEL1).r(60, 23, 4, 14, STEEL1).r(6, 6, 3, 14, STEEL1).r(61, 6, 3, 14, STEEL1)
    prop("bench", a)
    a = Art(76, 96)  # tree
    a.r(34, 48, 8, 46, BR3).r(34, 48, 2, 46, TAN).r(40, 52, 2, 42, BR2).r(30, 91, 16, 3, BR3).r(28, 46, 7, 4, BR3).r(42, 44, 8, 4, BR3)
    for x, y, rx, ry, k in ((22, 38, 18, 14, 1), (54, 36, 18, 14, 2), (38, 22, 24, 18, 3), (38, 42, 20, 12, 4)):
        leafball(a, x, y, rx, ry, (GR1, GR2, GR3), k)
    prop("tree", a.outline())
    a = Art(48, 30)  # flowering bush
    leafball(a, 15, 18, 13, 11, (GR1, GR2, GR3), 7)
    leafball(a, 32, 16, 14, 13, (GR1, GR2, GR3), 8)
    for x, y in ((8, 14), (15, 9), (20, 20), (28, 8), (34, 16), (41, 13), (26, 24), (11, 23), (38, 24)):
        a.r(x, y, 3, 3, OR3).r(x + 1, y + 1, 1, 1, YEL)
    prop("bush", a.outline())
    a = Art(78, 42)  # picnic table
    a.box(18, 4, 42, 5, TAN, SAND, BR3).box(0, 20, 24, 5, TAN, SAND, BR3).box(54, 20, 24, 5, TAN, SAND, BR3).r(22, 14, 34, 3, BR3)
    a.r(30, 0, 8, 4, OR2).r(42, 0, 4, 4, BL3)
    for t in range(33):
        a.r(27 - t // 3, 9 + t, 3, 1, BR3).r(48 + t // 3, 9 + t, 3, 1, BR3)
    prop("picnic", a.outline())
    a = Art(34, 46)  # barbecue
    a.r(6, 6, 22, 9, OR2).r(9, 3, 16, 3, OR2).r(8, 5, 3, 8, OR3).r(15, 0, 4, 3, INK).r(4, 15, 26, 2, STEEL3).r(6, 17, 22, 7, STEEL1).r(10, 24, 14, 3, STEEL1).r(9, 27, 2, 16, STEEL2).r(23, 27, 2, 16, STEEL2).r(16, 27, 2, 14, STEEL2)
    disc(a, 9, 42, 2, STEEL3)
    prop("barbecue", a.outline())
    a = Art(56, 30)  # picket fence
    a.r(0, 10, 56, 3, CREAM2).r(0, 21, 56, 3, CREAM2)
    for x in range(2, 54, 9):
        a.r(x, 5, 6, 24, CREAM).r(x + 1, 3, 4, 2, CREAM).r(x + 5, 5, 1, 24, CREAM2)
    prop("fence", a.outline())
    a = Art(24, 72)  # bird house
    a.r(11, 28, 3, 42, TAN).r(4, 12, 17, 17, BL2).r(4, 12, 2, 17, BL3)
    for t in range(10):
        a.r(12 - t, 3 + t, 2 * t + 1, 1, OR2)
    disc(a, 12, 19, 3, INK)
    a.r(11, 24, 3, 1, YEL)
    prop("birdhouse", a.outline())
    a = Art(40, 58)  # hot air balloon
    for y in range(-17, 22):
        k = int(math.sqrt(324 - y * y)) if y < 8 else int(16 - (y - 8) * 0.85)
        for x in range(-k, k + 1):
            a.r(19 + x, 19 + y, 1, 1, (OR2, CREAM, BL2)[int((x / max(k, 1) + 1) * 3.49) % 3])
    a.r(15, 41, 1, 7, CREAM2).r(24, 41, 1, 7, CREAM2).r(14, 48, 12, 8, TAN).r(14, 48, 12, 2, SAND).r(14, 52, 12, 1, BR3)
    prop("balloon", a.outline())


# ---------- living things ----------
def curls(a, *at):
    """A few loose curls, each a small lit hook. They follow no grid, or they read as bricks."""
    for n, (x, y) in enumerate(at):
        a.r(x, y, 2, 1, HAIR2).r(x + n % 2, y + 1, 1, 1, HAIR2)


def hero_front(blink=False, dy=0, wave=0):
    a = Art(24, 42)
    # legs and boots stay planted, the upper body breathes
    a.r(7, 28, 4, 9, BL1).r(13, 28, 4, 9, BL1).r(10, 28, 1, 9, BL0).r(16, 28, 1, 9, BL0).r(6, 37, 5, 3, HAIR2).r(13, 37, 5, 3, HAIR2).r(6, 39, 5, 1, HAIR1).r(13, 39, 5, 1, HAIR1)
    y = dy
    a.r(6, 16 + y, 12, 13 - y, OR2).r(16, 17 + y, 2, 12 - y, OR1).r(6, 27, 12, 2, OR1)
    a.r(9, 15 + y, 6, 2, OR1).r(10, 17 + y, 1, 4, CREAM).r(13, 17 + y, 1, 3, CREAM).r(9, 23 + y, 6, 3, OR1)
    a.r(4, 17 + y, 2, 8, OR2).r(4, 25 + y, 2, 2, SK2)
    if wave:
        a.r(18, 14 + y, 2, 5, OR1).r(19 + (wave == 2), 9 + y, 2, 5, OR1).r(19 + (wave == 2), 7 + y, 2, 2, SK2)
    else:
        a.r(18, 17 + y, 2, 8, OR1).r(18, 25 + y, 2, 2, SK1)
    a.r(6, 5 + y, 12, 9, SK2).r(7, 14 + y, 10, 1, SK1).r(5, 8 + y, 1, 3, SK1).r(18, 8 + y, 1, 3, SK1).r(16, 6 + y, 2, 8, SK1)
    a.r(6, 1 + y, 12, 4, HAIR1).r(5, 3 + y, 2, 5, HAIR1).r(17, 3 + y, 2, 5, HAIR1).r(7, 5 + y, 3, 1, HAIR1).r(12, 5 + y, 1, 1, HAIR1).r(14, 5 + y, 3, 1, HAIR1)
    curls(a, (8, 1 + y), (12, 2 + y), (15, 1 + y), (6, 3 + y), (9, 4 + y), (15, 4 + y))
    a.r(8, 7 + y, 2, 1, HAIR1).r(14, 7 + y, 2, 1, HAIR1)
    if blink:
        a.r(8, 9 + y, 2, 1, SK1).r(14, 9 + y, 2, 1, SK1)
    else:
        a.r(8, 8 + y, 2, 2, INK).r(14, 8 + y, 2, 2, INK).r(8, 8 + y, 1, 1, CREAM).r(14, 8 + y, 1, 1, CREAM)
    a.r(11, 10 + y, 2, 1, SK1).r(10, 12 + y, 4, 1, "#b8705f")
    return a.outline()


def hero_side(step):
    a = Art(24, 42)
    dy = (0, 1, 0, 1)[step]
    fx, bx = ((4, -4), (1, -1), (-4, 4), (-1, 1))[step]
    for off, c, b in ((bx, BL0, HAIR1), (fx, BL1, HAIR2)):
        for j in range(9):
            a.r(10 + off * j / 9, 28 + j, 4, 1, c)
        lift = 1 if step in (1, 3) and off < 0 else 0
        a.r(9 + off, 37 - lift, 6, 3, b)
    a.r(8, 16 + dy, 9, 13 - dy, OR2).r(8, 17 + dy, 2, 12 - dy, OR1).r(8, 27, 9, 2, OR1).r(8, 14 + dy, 5, 3, OR1)
    for j in range(9):
        a.r(11 - fx * j / 10, 17 + dy + j, 3, 1, OR1)
    a.r(11 - fx * 0.9, 26 + dy, 3, 2, SK2)
    a.r(8, 5 + dy, 10, 9, SK2).r(9, 14 + dy, 7, 1, SK1).r(18, 9 + dy, 1, 2, SK2)
    a.r(7, 1 + dy, 11, 4, HAIR1).r(6, 3 + dy, 5, 7, HAIR1).r(11, 5 + dy, 3, 1, HAIR1).r(15, 5 + dy, 2, 1, HAIR1).r(10, 8 + dy, 2, 3, SK1)
    curls(a, (9, 1 + dy), (13, 2 + dy), (15, 4 + dy), (7, 4 + dy), (10, 4 + dy), (7, 7 + dy))
    a.r(15, 7 + dy, 2, 1, HAIR1).r(15, 8 + dy, 2, 2, INK).r(16, 8 + dy, 1, 1, CREAM).r(15, 12 + dy, 3, 1, "#b8705f")
    return a.outline()


def hero_climb(frame):
    a = Art(24, 42)
    k = 2 if frame else -2
    a.r(7, 28, 4, 8 + k, BL1).r(13, 28, 4, 8 - k, BL1).r(10, 28, 1, 8 + k, BL0).r(16, 28, 1, 8 - k, BL0)
    a.r(6, 35 + k, 5, 3, HAIR2).r(13, 35 - k, 5, 3, HAIR2)
    a.r(6, 16, 12, 13, OR2).r(16, 17, 2, 12, OR1).r(6, 27, 12, 2, OR1).r(8, 14, 8, 5, OR1)
    a.r(4, 11 + k, 2, 9, OR2).r(4, 9 + k, 2, 2, SK2).r(18, 11 - k, 2, 9, OR1).r(18, 9 - k, 2, 2, SK2)
    a.r(6, 1, 12, 12, HAIR1).r(5, 3, 14, 8, HAIR1).r(8, 13, 8, 1, SK1)
    curls(a, (8, 1), (13, 2), (6, 5), (10, 5), (16, 5), (13, 8), (8, 9))
    return a.outline()


def cat(frame):
    a = Art(34, 18)
    b = frame % 2
    a.r(9, 6 - b, 19, 10 + b, SAND).r(12, 5 - b, 13, 1, SAND).r(9, 14, 19, 2, TAN)
    for x in (15, 19, 23):
        a.r(x, 5 - b, 2, 4, TAN)
    a.r(26, 13, 5, 3, SAND).r(29, 10, 2, 4, TAN).r(20, 14, 8, 2, TAN)
    a.r(3, 6, 11, 9, SAND).r(3, 3, 3, 3, SAND).r(11, 3, 3, 3, SAND).r(4, 4, 1, 2, OR3).r(12, 4, 1, 2, OR3).r(7, 6, 1, 2, TAN).r(9, 6, 1, 2, TAN)
    if frame < 2:
        a.r(5, 10, 2, 1, BR1).r(10, 10, 2, 1, BR1)
    else:
        a.r(5, 9, 2, 2, GR2).r(10, 9, 2, 2, GR2)
    a.r(8, 11, 1, 1, OR1).r(6, 13, 5, 1, CREAM).r(5, 15, 5, 1, CREAM)
    return a.outline()


def life():
    sheet("hero-idle", [hero_front(), hero_front(), hero_front(dy=1), hero_front(dy=1), hero_front(), hero_front(blink=True), hero_front(dy=1), hero_front(dy=1)])
    sheet("hero-wave", [hero_front(wave=1), hero_front(wave=2)])
    sheet("hero-walk", [hero_side(i) for i in range(4)])
    sheet("hero-climb", [hero_climb(0), hero_climb(1)])
    a = Art(26, 10)
    a.box(1, -1, 4, 12, BR3, TAN, None).box(21, -1, 4, 12, BR3, TAN, None).r(4, 3, 18, 4, INK).r(4, 4, 18, 2, TAN).r(4, 5, 18, 1, BR3)
    a.save("ladder")
    sheet("cat-sleep", [cat(0), cat(1)])
    sheet("cat-awake", [cat(2), cat(3)])
    h = Art(9, 8)
    h.r(1, 1, 3, 3, OR2).r(5, 1, 3, 3, OR2).r(1, 3, 7, 1, OR2).r(2, 4, 5, 1, OR2).r(3, 5, 3, 1, OR2).r(4, 6, 1, 1, OR2).r(2, 2, 1, 1, CREAM)
    h.outline().save("heart")


# ---------- project scenes ----------
def projects():
    a = landscape(192, 108, "night", 6)
    a.r(0, 62, 192, 46, GR2)
    rnd = random.Random(12)
    for _ in range(110):
        a.r(rnd.randrange(190), 64 + rnd.randrange(40), 2, 1, rnd.choice((GR3, GR1)))
    for x in range(0, 192, 24):  # low town in palette colours, no real place
        h = (17, 11, 21, 14, 9, 19, 12, 16)[x // 24]
        c, d = (("#4a3558", "#3a2947"), ("#6e3f5e", "#55304a"), ("#3a4a7a", "#2c395f"), ("#5a4660", "#46364c"))[x // 24 % 4]
        a.box(x + 1, 66 - h, 22, h + 4, c, None, d)
        for j in range(4, h - 1, 6):
            for i in range(4, 18, 6):
                a.r(x + i + 1, 66 - h + j, 3, 3, (YEL, "#ffb25e", INK, YEL, BL3)[(x // 24 + i + j) % 5])
    a.r(0, 69, 192, 4, GR3)
    a.r(0, 73, 192, 1, INK).r(0, 74, 192, 3, CREAM2).r(0, 77, 192, 1, TAN).r(0, 78, 192, 24, "#33334a").r(0, 78, 192, 1, INK).r(0, 102, 192, 1, INK).r(0, 103, 192, 5, GR2)
    for x in range(4, 192, 16):
        a.r(x, 89, 8, 2, CREAM2)
    a.save("mwsla-street")
    s = Art(12, 34)
    s.r(5, 10, 2, 23, BR2).r(1, 1, 10, 9, BL1).r(3, 3, 6, 4, CREAM).r(4, 7, 1, 1, CREAM).r(7, 7, 1, 1, CREAM)
    s.outline().save("stop")
    fr = []
    for i in range(2):
        b = Art(58, 28)
        o = i
        b.r(2, 2 + o, 54, 20, CREAM).r(2, 14 + o, 54, 5, OR2).r(2, 19 + o, 54, 3, OR1).r(3, 1 + o, 50, 1, CREAM)
        for x in (5, 14, 23, 32):
            b.r(x, 5 + o, 7, 7, BL2).r(x, 5 + o, 7, 1, BL1).r(x + 1, 7 + o, 2, 3, BL4)
        b.r(41, 4 + o, 6, 16, BL2).r(44, 4 + o, 1, 16, INK).r(49, 5 + o, 7, 8, BL2).r(51, 7 + o, 2, 3, BL4).r(54, 16 + o, 2, 2, CREAM)
        for x in (10, 44):
            b.r(x, 19, 8, 8, INK).r(x + 2, 21, 4, 4, SAND).r(x + 3 + i, 22, 1, 1, BR1)
        fr.append(b.outline())
    sheet("bus", fr)

    a = Art(192, 108, WALL)  # XAM: a tidy desk of documents
    a.grain(0, 0, 192, 60, "#2f2c57", 60, 3, 5)
    a.r(0, 60, 192, 48, BR3).r(0, 60, 192, 1, INK).r(0, 61, 192, 2, SAND).grain(0, 64, 192, 44, BR2, 60, 6, 16)
    a.box(118, 12, 62, 38, BR3, TAN, BR2).r(122, 16, 54, 30, INK)
    for i in range(6):
        for j in range(3):
            a.r(124 + i * 9, 18 + j * 9, 7, 7, CREAM if (i, j) != (4, 1) else OR2)
    a.save("xam-desk")

    def doc(name, c, hi, lo, draw):
        d = Art(38, 50)
        d.box(0, 0, 38, 50, c, hi, lo)
        draw(d)
        d.save(name)

    def passport(d):
        d.r(12, 10, 14, 14, SAND).r(14, 12, 10, 10, GR1).r(18, 10, 2, 14, SAND).r(12, 16, 14, 2, SAND).r(9, 31, 20, 2, SAND).r(12, 36, 14, 1, SAND)

    def license_(d):
        d.r(4, 5, 30, 5, BL1).box(5, 14, 13, 16, BL3).r(9, 17, 5, 5, SK2).r(9, 16, 5, 2, BR1).r(7, 23, 9, 6, OR2)
        d.r(21, 15, 12, 1, BR2).r(21, 19, 9, 1, BR3).r(21, 23, 12, 1, BR3).r(5, 35, 28, 1, BR3).r(5, 39, 22, 1, BR3)

    def visa(d):
        d.r(4, 5, 14, 3, OR1).r(5, 13, 26, 1, BR3).r(5, 17, 20, 1, BR3).r(5, 21, 24, 1, BR3)
        for t in range(40):
            d.r(24 + 7 * math.cos(t / 6.36), 35 + 7 * math.sin(t / 6.36), 1, 1, OR1)
        d.r(20, 34, 9, 2, OR1)

    def warranty(d):
        d.r(4, 4, 30, 1, OR2).r(4, 45, 30, 1, OR2).r(4, 4, 1, 42, OR2).r(33, 4, 1, 42, OR2).r(10, 10, 18, 2, BR2).r(8, 16, 22, 1, BR3).r(8, 20, 22, 1, BR3)
        d.r(15, 26, 8, 10, OR2).r(14, 27, 10, 8, OR2).r(16, 28, 6, 6, OR3).r(15, 36, 3, 5, BL1).r(20, 36, 3, 5, BL1)

    doc("doc-passport", GR1, GR2, GR0, passport)
    doc("doc-license", CREAM, None, CREAM2, license_)
    doc("doc-visa", BL4, None, BL3, visa)
    doc("doc-warranty", CREAM, None, CREAM2, warranty)
    b = Art(18, 20)
    b.r(8, 1, 2, 2, OR3).r(5, 3, 8, 3, OR3).r(4, 6, 10, 7, OR3).r(11, 4, 2, 9, OR2).r(2, 13, 14, 2, OR2).r(7, 16, 4, 2, OR1)
    b.outline().save("bell")
    for n, f in (("mwsla", "mwsla.webp"), ("xam", "xam.webp")):  # the real app icons, brought to this pixel size
        im = Image.open(f"{OUT}/../projects/{f}").convert("RGB")
        k = 24 if n == "xam" else 30
        im = im.crop((k, k, 256 - k, 256 - k)).resize((36, 36), Image.LANCZOS).quantize(14).convert("RGBA")
        t = Art(40, 40)
        t.r(1, 0, 38, 40, INK).r(0, 1, 40, 38, INK)
        t.im.paste(im, (2, 2))
        t.save(f"icon-{n}")


def sign():
    """Youssef's own logo, traced down to this pixel size as a neon wall sign. The small tagline is left out: it can't be read this small."""
    src = Image.open(os.path.join(os.path.dirname(__file__), "logo-source.png")).convert("L")
    src.paste(0, (372, 612, 1024, 1024))
    for name, crop, w, h in (("logo-sign", (120, 335, 932, 690), 96, 42), ("logo-mark", (125, 338, 340, 688), 16, 26)):
        im = src.crop(crop).resize((w, h), Image.BOX)
        a = Art(w + 16, h + 16)
        for y in range(h):
            for x in range(w):
                v = im.getpixel((x, y))
                if v > 92:
                    a.r(x + 8, y + 8, 1, 1, CREAM if v > 178 else BL3 if v > 125 else BL2)
        if name == "logo-sign":
            lit = a.im.copy()
            for y in range(h + 16):
                for x in range(w + 16):
                    if lit.getpixel((x, y))[3] == 0 and BAYER[(y & 3) * 4 + (x & 3)] < 4 and any(0 <= x + i < w + 16 and 0 <= y + j < h + 16 and lit.getpixel((x + i, y + j))[3] for i in range(-3, 4) for j in range(-3, 4)):
                        a.r(x, y, 1, 1, BL1)
        else:
            a.im = a.im.crop((8, 8, 8 + w, 8 + h))
        a.save(name)


def furniture():
    sheet("bookshelf", [bookshelf(0), bookshelf(1)])
    desk().save("desk")
    sheet("computer", [computer(i) for i in (0, 1, 2, 3, 4, 5, 6, 6, 7, 7)])
    sheet("workspace", [workspace(0), workspace(1)])
    sheet("toolbox", [toolbox(0), toolbox(1)])
    sheet("door", [door(0), door(1)])
    sheet("mailbox", [mailbox(0), mailbox(1)])
    sheet("terminal", [terminal(0), terminal(1)])


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for f in (surfaces, outdoors, furniture, decor, living, bedroom, lab, kitchen, walls, loose, garden, life, projects, sign):
        f()
    with open(os.path.join(os.path.dirname(__file__), "../src/world/props.json"), "w") as out:
        json.dump(PROPS, out)
    Image.open(f"{OUT}/hero-idle.png").crop((3, 0, 21, 18)).resize((72, 72), Image.NEAREST).save(f"{OUT}/../../../public/favicon.png")

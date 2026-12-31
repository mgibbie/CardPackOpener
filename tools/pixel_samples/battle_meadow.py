"""Practice sample: a battle background for the overworld's grass fights (overworld/battle.js drawStage: today a gradient
and one flat band). 240 x 160, shown 3 times as large on the 720 x 480 scene. Not used by the game.

  python tools/pixel_samples/battle_meadow.py <out.png>

What the layout must respect (battle.js spritePose, 3:2 frame): the foe's feet at (168, 67), yours at (56, 113), the
foe's box over the top left, your box over the lower right, the buttons under row 121.
"""
import math
import random
import sys
from PIL import Image

W, H = 240, 160
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
SKY = [rgb(c) for c in ('6fb2e4', '8cc6ec', 'aad8f0', 'cbe8ee')]          # top to horizon
CLOUD, CLOUD_SH = rgb('f4f8f2'), rgb('cbe0ee')
FAR, FAR_SH = rgb('9dc6da'), rgb('8ab6d0')                                 # mountains: nearly the sky
MID, MID_SH = rgb('97cbb8'), rgb('88bfb2')                                 # hills: bluer, paler than the grass
WOOD_HI, WOOD, WOOD_SH = rgb('8cc49a'), rgb('74ae91'), rgb('5f9988')       # the line of trees: hazy, so a green creature stands out from it
G4, G3, G2, G1, G0 = map(rgb, ('9fce74', '86bd60', '6da851', '548f45', '3f763b'))   # grass, far (pale) to near (deep)
HORIZON = 44


def paint():
    rnd = random.Random(4)
    im = Image.new('RGB', (W, H))
    p = im.load()

    def put(x, y, c):
        if 0 <= x < W and 0 <= y < H:
            p[x, y] = c
    # 1 sky: flat bands, their seams broken by long flat strokes, not by a gradient or dots
    for y in range(HORIZON + 2):
        for x in range(W):
            p[x, y] = SKY[0 if y < 9 else 1 if y < 20 else 2 if y < 32 else 3]
    for y0, c in ((9, 0), (20, 1), (32, 2)):
        for _ in range(5):
            x, n = rnd.randrange(-10, W), rnd.randrange(8, 30)
            for k in range(n):
                put(x + k, y0, SKY[c])
                if 5 < k < n - 5:
                    put(x + k, y0 + 1, SKY[c])

    def cloud(cx, cy, puffs):
        """Round tops, one flat foot, its shade under each puff."""
        body = {(x, y) for dx, r in puffs for y in range(cy - 2 * r, cy + 1) for x in range(cx + dx - r - 1, cx + dx + r + 2)
                if (x - cx - dx) ** 2 + ((y - cy + r * .55) * 1.25) ** 2 <= r * r + r * .6}
        for x, y in body:
            lit = any((x - cx - dx + r * .25) ** 2 + ((y - cy + r * .85) * 1.25) ** 2 <= (r * .85) ** 2 for dx, r in puffs)
            p_ok = 0 <= x < W and 0 <= y <= cy
            if p_ok:
                p[x, y] = CLOUD if lit else CLOUD_SH
    cloud(126, 21, ((-15, 4), (-7, 7), (3, 9), (13, 6), (20, 4)))
    cloud(222, 14, ((-10, 4), (-2, 6), (8, 7), (16, 5)))
    cloud(200, 31, ((-8, 2), (0, 4), (8, 3)))
    cloud(28, 27, ((-14, 4), (-4, 7), (7, 5), (15, 3)))

    # 2 far mountains, then hills: each nearer plane is darker, greener, and has more in it
    def ridge(pts, x):
        for (a, b), (c, d) in zip(pts, pts[1:]):
            if a <= x <= c:
                return b + (d - b) * (x - a) / (c - a)
    peaks = [(0, 36), (18, 29), (30, 33), (52, 24), (74, 35), (96, 31), (112, 36), (140, 27), (154, 31), (176, 22), (200, 33), (218, 28), (240, 35)]
    for x in range(W):
        top = round(ridge(peaks, x))
        for y in range(top, HORIZON + 4):
            p[x, y] = FAR
    for (a, b), (c, d) in zip(peaks[1::2], peaks[2::2]):      # the side turned from the light: ONE slanting face a peak
        for x in range(a, min(c + 1, W)):
            for y in range(round(ridge(peaks, x)), HORIZON + 4):
                if x - a > (y - b) * .45 + 2 * math.sin(y * .9):
                    p[x, y] = FAR_SH
    for x in range(W):
        top = round(40 - 4 * math.sin(x / 37 + 1) - 2 * math.sin(x / 13))
        for y in range(top, HORIZON + 6):
            p[x, y] = MID if y < top + 3 else MID_SH if (y - top) < 6 and (x // 7) % 3 == 0 else MID
    # 3 the wood: crowns in two rows, lit from above
    for row, (base, r0, cols) in enumerate(((HORIZON + 1, 4, (WOOD_SH, WOOD, WOOD)), (HORIZON + 4, 5, (WOOD_SH, WOOD, WOOD_HI)))):
        x = -4
        while x < W + 6:
            r = r0 + rnd.choice((-1, 0, 0, 1))
            lift = round(2 * math.sin(x / 19 + row * 2)) + (3 if abs(x - 168) > 44 else 0) * row
            cy = base - r - lift
            for yy in range(cy - r, base + 1):
                for xx in range(x - r, x + r + 1):
                    d = (xx - x) ** 2 + (yy - cy) ** 2 if yy < cy else (xx - x) ** 2
                    if d <= r * r + 1:
                        k = (x - xx) * .5 + (cy - yy)
                        put(xx, yy, cols[2] if k > r * .55 else cols[1] if k > -r * .35 else cols[0])
            x += r + rnd.choice((2, 3, 4))
    # 4 the meadow: bands that get deeper and darker toward you; the band edges are grass, not lines
    ends = [HORIZON + 5, 58, 78, 104, 134, H]
    cols = [G4, G3, G2, G1, G0]
    edge = [[round(e + (0 if not k or e == H else (1 + k) * (math.sin(x / (17 + 9 * k) + k * 2) + .5 * math.sin(x / (7 + 2 * k) + k)))) for x in range(W)]
            for k, e in enumerate(ends)]
    band = lambda x, y: next(i for i in range(5) if y < edge[i + 1][x])
    for y in range(HORIZON + 5, H):
        for x in range(W):
            p[x, y] = cols[band(x, y)] if y > HORIZON + 5 + (math.sin(x / 5) + math.sin(x / 11 + 2) > -.2) else G2     # (the shade at the foot of the wood)
    BLADES = {1: [(1,)], 2: [(1, 2), (2, 0, 1)], 3: [(2, 3, 0, 1), (1, 0, 3, 1)], 4: [(2, 4, 1, 0, 3, 1), (1, 3, 5, 2, 0, 2), (3, 1, 0, 2)]}
    for i in range(1, 5):                  # tufts of the nearer band stand up into the farther one: some, with gaps, never a comb
        x = rnd.randrange(6)
        while x < W:
            for k, h in enumerate(rnd.choice(BLADES[i])):
                for y in range(h):
                    if x + k < W:
                        put(x + k, edge[i][x + k] - 1 - y, cols[i])
            x += rnd.choice((3, 4, 6, 9, 15)) + i
    # long strokes of light and shade, flat in the distance
    for _ in range(44):
        y = rnd.randrange(HORIZON + 7, 132)
        x = rnd.randrange(W)
        i = band(x, y)
        s = (y - HORIZON) / 60
        n = int(8 + 16 * s * rnd.random())
        c = cols[min(4, i + 1)] if rnd.random() < .55 else cols[max(0, i - 1)]
        for k in range(n):
            if p[(x + k) % W, y] == cols[i]:
                put(x + k, y, c)
    # 5 the two places to stand: mown ground, lit on top, with a shaded near edge. The quietest part of the picture
    for cx, cy, rx, ry, lt, md, dk in ((168, 68, 45, 9, G4, G3, G1), (56, 114, 56, 12, G3, G2, G0)):
        for y in range(cy - ry - 1, cy + ry + 5):
            for x in range(cx - rx - 3, cx + rx + 4):
                a = math.atan2((y - cy) / ry, (x - cx) / rx)
                wob = 1 + .035 * math.sin(a * 7) + .025 * math.sin(a * 13 + 1)
                d = math.hypot((x - cx) / rx, (y - cy) / ry) / wob
                e = math.hypot((x - cx) / rx, (y - cy - 2 - ry // 6) / ry) / wob
                if d <= 1:
                    put(x, y, lt if math.hypot((x - cx + 3) / rx, (y - cy + 1.5) / ry) < .82 * wob else md)
                elif e <= 1:
                    put(x, y, dk)
        for y in range(cy - 4, cy + 5):          # the creature's own shadow, small and right under it
            for x in range(cx - 30, cx + 31):
                if math.hypot((x - cx) / (rx * .52), (y - cy) / (ry * .42)) <= 1:
                    put(x, y, G2 if lt == G4 else G1)
    # 6 tufts, bigger as they come near, none where a creature or a box stands
    TUFT = {1: ['h.h', '.h.'], 2: ['h..h.', '.h.hh', '.hhd.', '..d..'], 3: ['...h...h', 'h..hh.h.', 'hh.hhdh.', '.hhhddhh', '.dhhdhd.', '..dddd..']}
    for _ in range(300):
        x, y = rnd.randrange(W), rnd.randrange(56, 150)
        if math.hypot((x - 168) / 54, (y - 68) / 15) < 1 or math.hypot((x - 56) / 66, (y - 114) / 19) < 1:
            continue
        s = 1 if y < 72 else 2 if y < 106 else 3
        if rnd.random() < (.35, .22, .16)[s - 1]:
            i = band(x, y)
            for b, row in enumerate(TUFT[s]):
                for a, c in enumerate(row):
                    if c != '.':
                        put(x + a, y + b, cols[max(0, i - 1)] if c == 'h' else cols[min(4, i + 1)])
    return im


if __name__ == '__main__':
    paint().save(sys.argv[1])

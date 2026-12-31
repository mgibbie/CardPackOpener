#!/usr/bin/env python3
"""Draw GALAR's page of the fly map: townmap/galar.png, 240x160, with the brush of UNOVA's (build_unova_townmap.py).

The picture is ours: the tall main land on the left, N up, with the WILD AREA in its waist, a lake in each half and snow at the
top; the ISLE OF ARMOR in the sea to the east; the CROWN TUNDRA, white, in the southeast. The notes (Plans/regions/GALAR.md) ask
for three pages; the fly map gives a region one, so all three lands lie on it.

    python -B tools/build_galar_townmap.py [--out=FILE] [--big=FILE] [--rows]
"""
import json
import math
import sys
from PIL import Image
from build_unova_townmap import GREEN, H, ROAD, SAND, SAND2, SEA, W, blob, marker, mid, wave

SNOW, SNOW2 = (232, 240, 248), (192, 216, 232)
LAKE, LAKE2 = (112, 184, 240), (88, 160, 232)

# name, map, cell, kind (C a city, T a town, P a place that is no town)
PLACES = [
    ('Postwick', 'POSTWICK', (6, 14), 'T'), ('Wedgehurst', 'WEDGEHURST', (8, 13), 'T'), ('Meetup Spot', 'MEETUP_SPOT', (8, 11), 'P'),
    ('Motostoke', 'MOTOSTOKE', (9, 10), 'C'), ('Turffield', 'TURFFIELD', (3, 9), 'T'), ('Hulbury', 'HULBURY', (14, 9), 'T'),
    ('Hammerlocke', 'HAMMERLOCKE', (9, 5), 'C'), ('Stow-on-Side', 'STOW_ON_SIDE', (3, 5), 'T'),
    ('Ballonlea', 'BALLONLEA', (4, 2), 'T'), ('Circhester', 'CIRCHESTER', (14, 3), 'C'), ('Spikemuth', 'SPIKEMUTH', (15, 6), 'T'),
    ('Wyndon', 'WYNDON', (9, 0), 'C'),
    ('Armor Station', 'FIELDS_OF_HONOR_BEACH', (23, 6), 'P'), ('Master Dojo', 'FIELDS_OF_HONOR', (22, 4), 'T'),
    ('Crown Tundra Station', 'SLIPPERY_SLOPE', (20, 9), 'P'), ('Max Lair', 'SLIPPERY_SLOPE_EAST', (22, 10), 'P'), ('Freezington', 'FREEZINGTON', (20, 11), 'T'),
]
ROADS = [
    [(6, 14), (6, 13), (8, 13)], [(8, 13), (8, 10), (9, 10)],                          # ROUTE 1; the WILD AREA's south gate
    [(9, 10), (3, 10), (3, 9)], [(3, 9), (3, 8), (14, 8), (14, 9)], [(14, 9), (14, 10), (9, 10)],   # ROUTES 3 and 4, 5, the second mine
    [(9, 10), (9, 5)], [(9, 5), (3, 5)], [(3, 5), (3, 2), (4, 2)],                      # the WILD AREA, ROUTE 6, GLIMWOOD TANGLE
    [(9, 5), (12, 5), (12, 3), (14, 3)], [(14, 3), (16, 3), (16, 6), (15, 6)], [(12, 5), (15, 5), (15, 6)],   # ROUTES 7, 8, 9
    [(9, 5), (9, 0)],                                                                  # ROUTE 10
    [(23, 6), (23, 4), (22, 4)], [(23, 4), (25, 4), (25, 3)],                          # the Isle
    [(20, 9), (22, 9), (22, 10)], [(20, 9), (20, 11)], [(20, 11), (20, 13), (25, 13)],   # the Tundra
]


def main_land(x, y):
    d = max(blob(x, y, 78, 28, 60, 30, 0.07, 1.1), blob(x, y, 84, 66, 62, 26, 0.07, 3.3), blob(x, y, 82, 96, 58, 22, 0.08, 0.7),
            blob(x, y, 72, 126, 34, 24, 0.10, 2.4), blob(x, y, 132, 54, 20, 26, 0.10, 4.4))
    return max(d, blob(x, y, 60, 142, 22, 12, 0.10, 1.9))


def isle(x, y):
    return max(blob(x, y, 194, 52, 25, 20, 0.12, 0.8), blob(x, y, 206, 66, 13, 9, 0.12, 2.7), blob(x, y, 222, 40, 7, 5, 0.15, 1.4), blob(x, y, 172, 70, 5, 4, 0.15, 3.0))


def tundra(x, y):
    return max(blob(x, y, 184, 108, 32, 19, 0.10, 3.9), blob(x, y, 202, 126, 27, 15, 0.12, 1.2), blob(x, y, 170, 126, 18, 13, 0.12, 5.1))


def land(x, y):
    return max(main_land(x, y), isle(x, y), tundra(x, y))


LAKES = [(60, 92, 9, 5), (104, 94, 7, 4), (112, 76, 9, 5), (190, 128, 12, 5), (50, 116, 6, 4)]   # MILOCH, AXEWELL, OUTRAGE, BALLIMERE, ROUTE 2's
# (x, y, how wide, how deep, how high)
PEAKS = [(36, 78, 14, 9, 0.6), (56, 40, 15, 8, 0.6), (104, 22, 16, 12, 0.8), (128, 34, 14, 11, 0.9), (66, 12, 14, 9, 0.7), (110, 104, 14, 7, 0.55),
         (192, 44, 12, 8, 0.5), (206, 52, 8, 8, 0.6), (178, 98, 14, 9, 1.0), (202, 108, 12, 9, 1.2), (58, 124, 12, 7, 0.5)]


def height(x, y, d):
    """0 the rim, 4 the highest"""
    if d < 2.2:
        return 0
    up = sum(h * math.exp(-((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2) for cx, cy, rx, ry, h in PEAKS)
    up = (up + 0.07 * math.sin(x / 8.0 + y / 10.0) + 0.06 * math.sin(y / 7.0 - x / 12.0)) * min(1, d / 7)
    return 1 + (up > 0.24) + (up > 0.46) + (up > 0.74)


def draw():
    im = Image.new('RGB', (W, H))
    px, level = im.load(), {}
    for y in range(H):
        for x in range(W):
            d = land(x, y)
            if d <= 0:
                px[x, y] = SEA[y // 2 % 2]
                continue
            h = level[x, y] = height(x, y, d)
            px[x, y] = GREEN[h]
            wavy = wave((x + 3 * y) / 9.0, 1.0) > 0.5
            white = tundra(x, y) > 1.2 and y < 122 + 3 * math.sin(x / 6.0)      # the Tundra is white down to BALLIMERE LAKE
            if d > 1.5 and (white or blob(x, y, 118, 26, 22, 14, 0.16, 0.9) > 0):   # CIRCHESTER and ROUTE 8
                px[x, y], level[x, y] = SNOW2 if wavy or h < 2 else SNOW, 4
            elif d > 1.5 and blob(x, y, 28, 60, 13, 8, 0.16, 2.4) > 0 or blob(x, y, 206, 48, 8, 6, 0.16, 1.4) > 0:   # ROUTE 6; POTBOTTOM DESERT
                px[x, y], level[x, y] = SAND2 if wavy else SAND, 3
            if any(blob(x, y, *lake, 0.16, i * 1.7) > 0 for i, lake in enumerate(LAKES)):
                px[x, y] = LAKE if y // 2 % 2 else LAKE2

    for r in ROADS:
        pts = [mid(c) for c in r]
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            for y in range(min(ay, by) - 3, max(ay, by) + 3):
                for x in range(min(ax, bx) - 3, max(ax, bx) + 3):
                    if 0 <= x < W and 0 <= y < H:
                        px[x, y] = ROAD[level.get((x, y), 0)]
    for _, _, c, kind in PLACES:
        marker(px, c, kind)
    return im


if __name__ == '__main__':
    opt = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '') for a in sys.argv[1:] if a.startswith('--'))
    im = draw()
    if opt.get('out'):
        im.quantize(64, dither=Image.Dither.NONE).save(opt['out'], optimize=True)
    if opt.get('big'):
        im.resize((W * 4, H * 4), 0).save(opt['big'])
    if 'rows' in opt:
        for name, m, c, _ in PLACES:
            print(json.dumps({'name': name, 'map': 'MAP_GALAR_' + m, 'dot': list(c), 'px': list(mid(c))}))

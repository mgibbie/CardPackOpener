#!/usr/bin/env python3
"""Draw UNOVA's page of the fly map: overworld/data/townmap/unova.png, 240x160, in the palette and manner of Hoenn's.

The picture is ours: a round country, its west and north running off the page as high ground, the sea to the east and the
south, a desert in the middle, the great city on the south coast. Only what joins what is the game's own (its maps' joins).
It is a 28x15 grid of 8 px cells like Hoenn's: the middle of cell (c, r) is pixel (8c + 12, 8r + 20).

    python -B tools/build_unova_townmap.py [--out=FILE] [--big=FILE] [--rows]
"""
import json
import math
import sys
from PIL import Image

W, H = 240, 160
SEA = ((152, 208, 248), (160, 176, 248))
GREEN = ((0, 112, 0), (56, 168, 8), (80, 192, 8), (112, 216, 16), (168, 232, 48))   # the coast's rim, then higher and higher
ROAD = ((224, 160, 0), (232, 184, 56), (232, 192, 64), (240, 208, 80), (232, 224, 112))    # a road is lighter on higher ground
SAND, SAND2 = (230, 222, 164), (205, 205, 148)
BLUE, BLUE2 = (72, 152, 224), (40, 128, 224)
INK, WHITE = (32, 72, 192), (248, 248, 248)
RED, RED2, RED3 = (248, 56, 16), (144, 0, 0), (248, 152, 120)
AZURE, AZURE2, AZURE3 = (64, 104, 200), (32, 72, 192), (152, 208, 248)

# name, map, cell, kind: C a city (red), G a great one (red, two cells wide), T a town (blue), P a place that is no town
PLACES = [
    ('Humilau City', 'HUMILAU_CITY', (26, 4), 'C'), ('Undella Town', 'UNDELLA_TOWN', (22, 7), 'T'),
    ('Lacunosa Town', 'LACUNOSA_TOWN', (20, 3), 'T'), ('Lentimas Town', 'LENTIMAS_TOWN', (17, 5), 'T'),
    ('Nimbasa City', 'NIMBASA_CITY', (12, 7), 'C'), ('Castelia City', 'CASTELIA_CITY_SOUTH', (12, 11), 'G'),
    ('Aspertia City', 'ASPERTIA_CITY', (2, 13), 'C'), ('Floccesy Town', 'FLOCCESY_TOWN', (4, 12), 'T'),
    ('Virbank City', 'VIRBANK_CITY', (7, 12), 'C'), ('Nacrene City', 'NACRENE_CITY', (17, 11), 'C'),
    ('Striaton City', 'STRIATON_CITY', (21, 9), 'C'), ('Accumula Town', 'ACCUMULA_TOWN', (23, 11), 'T'),
    ('Nuvema Town', 'NUVEMA_TOWN', (23, 14), 'T'), ('Driftveil City', 'DRIFTVEIL_CITY', (6, 8), 'C'),
    ('Mistralton City', 'MISTRALTON_CITY', (4, 5), 'C'), ('Icirrus City', 'ICIRRUS_CITY_SOUTH', (8, 2), 'C'),
    ('Opelucid City', 'OPELUCID_CITY', (13, 3), 'C'), ('Victory Road', 'VICTORY_ROAD_ENTRANCE_NORTH', (18, 1), 'P'),
    ('Pokemon League', 'PKMN_LEAGUE_ENTRANCE', (16, 0), 'P'),
]
ROADS = [
    [(26, 4), (25, 4), (25, 1), (22, 1)], [(22, 1), (22, 7)], [(20, 3), (22, 3)],                 # ROUTE 22, GIANT CHASM, ROUTE 13
    [(22, 1), (18, 1), (16, 1), (16, 0)], [(22, 7), (22, 8)],                           # ROUTE 23 and the League; ROUTE 14
    [(20, 3), (13, 3)], [(13, 3), (10, 3), (10, 2), (8, 2)], [(8, 2), (8, 1)],          # ROUTES 12, 11, 9, 8; DRAGONSPIRAL TOWER
    [(8, 2), (4, 2), (4, 8), (6, 8)], [(6, 8), (7, 8), (7, 7), (12, 7)],                # ROUTES 7, 6, 5
    [(12, 7), (18, 7), (18, 5), (17, 5)], [(18, 5), (20, 5), (20, 7), (22, 7)],         # ROUTE 16, LOSTLORN; REVERSAL MOUNTAIN
    [(12, 7), (12, 11)], [(12, 9), (10, 9)], [(12, 11), (17, 11)],                      # ROUTE 4, the DESERT RESORT; SKYARROW BRIDGE
    [(17, 11), (19, 11), (19, 9), (21, 9)], [(21, 9), (21, 11), (23, 11), (23, 14)],    # ROUTES 3, 2, 1
    [(2, 13), (2, 12), (7, 12)], [(5, 12), (5, 11)],                                    # ROUTES 19 and 20, the RANCH
]
SEAROADS = [[(26, 4), (27, 4), (27, 7), (23, 7)], [(23, 13), (16, 13)], [(7, 12), (7, 15), (12, 15), (12, 12)]]   # 21; 17 and 18; the ferry


def mid(c):
    return 8 * c[0] + 12, 8 * c[1] + 20


def wave(a, seed):
    return (math.sin(a * 3 + seed) + 0.7 * math.sin(a * 7 + seed * 2.3) + 0.5 * math.sin(a * 13 + seed * 0.7) + 0.35 * math.sin(a * 23 + seed * 3.1)) / 2.55


def blob(x, y, cx, cy, rx, ry, rough, seed):
    """how far inside a rough ellipse, in pixels (negative: outside)"""
    dx, dy = (x - cx) / rx, (y - cy) / ry
    return (1 + rough * wave(math.atan2(dy, dx), seed) - math.hypot(dx, dy)) * min(rx, ry)


def line(x, y, pts, half):
    """how far inside a stroke through these points"""
    best = 1e9
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        t = max(0, min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / max(1e-9, (bx - ax) ** 2 + (by - ay) ** 2)))
        best = min(best, math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
    return half - best


# the water let into the land: the river under the two bridges of the west, the one under VILLAGE BRIDGE, the bay east of the city
RIVERS = [([(70, 160), (74, 132), (84, 108), (80, 92), (83, 70), (92, 52), (90, 30), (95, 14), (93, 0)], 3.2),
          ([(147, 0), (150, 24), (145, 44), (147, 54)], 2.6), ([(134, 124), (135, 108), (131, 97)], 7.5)]


COVES = [(9, 143, 13, 14), (53, 139, 11, 13), (92, 139, 7, 11), (120, 137, 6, 9), (168, 134, 17, 15), (212, 88, 12, 11), (214, 121, 8, 6)]   # bays cut into the south and the east


def land(x, y):
    d = max(blob(x, y, 98, 66, 112, 68, 0.05, 1.7), blob(x, y, 40, 14, 100, 60, 0.05, 4.1),   # the round country, and its high north-west
            blob(x, y, 176, 88, 34, 38, 0.10, 2.2), blob(x, y, 196, 122, 16, 20, 0.12, 5.0),
            blob(x, y, 30, 118, 44, 17, 0.12, 0.6), blob(x, y, 108, 112, 13, 12, 0.10, 3.3),
            blob(x, y, 205, 34, 24, 13, 0.12, 2.9), blob(x, y, 222, 52, 9, 7, 0.16, 1.1))
    for pts, half in RIVERS:
        d = min(d, -line(x, y, pts, half + 0.8 * math.sin(y / 5.0)))
    d = min(d, *(-blob(x, y, *c, 0.16, i * 2.1) for i, c in enumerate(COVES)))
    return max(d, blob(x, y, 226, 104, 5, 3.4, 0.2, 0.3), blob(x, y, 150, 148, 7, 3, 0.2, 2.0), blob(x, y, 96, 148, 4, 2.6, 0.2, 5.2))


# high ground, each peak a round hill (x, y, how wide, how deep, how high) that runs into its neighbours: the west and the
# north, TWIST MOUNTAIN and DRAGONSPIRAL, REVERSAL MOUNTAIN, the way to the League, the hills of the south
PEAKS = [(14, 48, 17, 26, 1.1), (44, 24, 20, 13, 1.0), (70, 14, 14, 12, 0.6), (52, 74, 13, 9, 0.5), (24, 88, 16, 9, 0.4),
         (112, 16, 14, 11, 0.7), (134, 22, 10, 13, 0.7), (112, 56, 20, 6, 0.65), (163, 24, 8, 11, 0.9), (176, 53, 11, 11, 1.05),
         (206, 32, 10, 8, 0.6), (172, 86, 11, 7, 0.65), (188, 118, 8, 11, 0.5), (36, 110, 16, 7, 0.75), (112, 126, 9, 7, 0.45)]


def height(x, y, d):
    """0 the rim, 4 the highest"""
    if d < 2.6:
        return 0
    up = sum(h * math.exp(-((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2) for cx, cy, rx, ry, h in PEAKS)
    up = (up + 0.07 * math.sin(x / 7.0 + y / 11.0) + 0.06 * math.sin(y / 6.0 - x / 13.0)) * min(1, d / 9)   # (low by the shore)
    return 1 + (up > 0.24) + (up > 0.46) + (up > 0.74)


def draw():
    im = Image.new('RGB', (W, H))
    px = im.load()
    level = {}
    for y in range(H):
        for x in range(W):
            d = land(x, y)
            if d <= 0:
                px[x, y] = SEA[y // 2 % 2]
                continue
            h = level[x, y] = height(x, y, d)
            px[x, y] = GREEN[h]
            s = blob(x, y, 98, 90, 19, 13, 0.14, 0.9)          # the desert
            if s > 0 and d > 1.5:
                px[x, y] = SAND2 if s < 1.6 or (wave((x + 3 * y) / 9.0, 1.0) > 0.55) else SAND
                level[x, y] = 3
            g = math.hypot((x - 200) / 1.3, y - 41)            # GIANT CHASM: a bright ring round a dark floor
            if g < 6:
                level[x, y] = 1 if g < 3.4 else 4
                px[x, y] = GREEN[0] if g < 3.4 else GREEN[4]
    def stroke(cells, half, paint):
        pts = [mid(c) for c in cells]
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            for y in range(min(ay, by) - half, max(ay, by) + half):
                for x in range(min(ax, bx) - half, max(ax, bx) + half):
                    if 0 <= x < W and 0 <= y < H:
                        paint(x, y)
    for r in SEAROADS:
        stroke(r, 3, lambda x, y: px.__setitem__((x, y), px[x, y] if (x, y) in level else (BLUE if y // 2 % 2 else BLUE2)))
    for r in ROADS:                                             # over water a road is a bridge: the darkest of its colours
        stroke(r, 3, lambda x, y: px.__setitem__((x, y), ROAD[level.get((x, y), 0)]))
    for _, _, c, kind in PLACES:
        marker(px, c, kind)
    return im


BALL = ['..WWWW..', '.WKKKKW.', 'WKLLMMKW', 'WKLMMMKW', 'WKMMMMKW', 'WKMMMDKW', '.WKKKKW.', '..WWWW..']
WIDE = [r[:4] + r[3] * 6 + r[4:] for r in BALL]
WIDE = [r.replace('KLLLLLLL', 'KLLLLLLM') for r in WIDE]
PLACE = ['...WW...', '..WKKW..', '.WKLMKW.', 'WKLMMMKW', 'WKMMMDKW', '.WKMDKW.', '..WKKW..', '...WW...']


def marker(px, c, kind):
    art = {'G': WIDE, 'P': PLACE}.get(kind, BALL)
    look = {'T': (AZURE2, AZURE3, AZURE, INK), 'P': (RED2, WHITE, ROAD[2], ROAD[0])}.get(kind, (RED2, RED3, RED, RED2))
    mx, my = mid(c)
    x0, y0 = mx - len(art[0]) // 2, my - 4
    for j, row in enumerate(art):
        for i, ch in enumerate(row):
            if ch != '.':
                px[x0 + i, y0 + j] = {'W': WHITE, 'K': look[0], 'L': look[1], 'M': look[2], 'D': look[3]}[ch]


if __name__ == '__main__':
    opt = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '') for a in sys.argv[1:] if a.startswith('--'))
    im = draw()
    if opt.get('out'):
        im.quantize(64, dither=Image.Dither.NONE).save(opt['out'], optimize=True)
    if opt.get('big'):
        im.resize((W * 4, H * 4), 0).save(opt['big'])
    if 'rows' in opt:
        for name, m, c, _ in PLACES:
            print(json.dumps({'name': name, 'map': 'MAP_UNOVA_' + m, 'dot': list(c), 'px': list(mid(c))}))

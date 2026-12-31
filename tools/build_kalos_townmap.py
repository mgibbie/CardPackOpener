#!/usr/bin/env python3
"""Draw KALOS's page of the fly map: townmap/kalos.png, 240x160, with the brush of UNOVA's (build_unova_townmap.py).

The picture is ours: open country round a great white city, the sea in the west and the north, snow in the north-east, the
high mountains along the east. Only what joins what is the game's own (the joins of tools/regions/KALOS/ground/atlas.json).

    python -B tools/build_kalos_townmap.py [--out=FILE] [--big=FILE] [--rows]
"""
import json
import math
import sys
from PIL import Image
from build_unova_townmap import BLUE, BLUE2, GREEN, H, ROAD, SEA, W, blob, line, marker, mid, wave

SNOW, SNOW2 = (232, 240, 248), (192, 216, 232)
STONE, STONE2 = (216, 208, 192), (184, 176, 160)   # the paved ground of the great city

# name, map, cell, kind (C a city, G the great one, T a town, P a place that is no town)
PLACES = [
    ('Vaniville Town', 'VANIVILLE_TOWN', (17, 13), 'T'), ('Aquacorde Town', 'AQUACORDE_TOWN', (17, 11), 'T'),
    ('Santalune City', 'SANTALUNE_CITY', (19, 9), 'C'), ('Lumiose City', 'LUMIOSE_CITY_SOUTH_BOULEVARD_EAST', (14, 6), 'G'),
    ('Camphrier Town', 'CAMPHRIER_TOWN', (9, 8), 'T'), ('Ambrette Town', 'AMBRETTE_TOWN', (3, 11), 'T'),
    ('Cyllage City', 'CYLLAGE_CITY', (3, 8), 'C'), ('Geosenge Town', 'GEOSENGE_TOWN', (5, 5), 'T'),
    ('Shalour City', 'SHALOUR_CITY', (6, 3), 'C'), ('Coumarine City', 'COUMARINE_CITY_CLIFF', (11, 2), 'C'),
    ('Laverre City', 'LAVERRE_CITY', (18, 3), 'C'), ('Dendemille Town', 'DENDEMILLE_TOWN', (21, 5), 'T'),
    ('Anistar City', 'ANISTAR_CITY', (25, 4), 'C'), ('Couriway Town', 'COURIWAY_TOWN', (25, 8), 'T'),
    ('Snowbelle City', 'SNOWBELLE_CITY', (23, 12), 'C'), ('Pokemon Village', 'POKEMON_VILLAGE', (20, 13), 'P'),
    ('Pokemon League', 'POKEMON_LEAGUE', (22, 7), 'P'), ('Kiloude City', 'KILOUDE_CITY', (8, 12), 'C'),
]
ROADS = [
    [(17, 13), (17, 9), (19, 9)],                                             # ROUTES 1, 2 and 3 through the forest
    [(19, 9), (19, 8), (14, 8), (14, 6)], [(14, 8), (9, 8)],                  # ROUTE 4; ROUTE 5
    [(9, 8), (6, 8), (6, 9), (3, 9)], [(8, 8), (8, 6)],                       # ROUTE 7 and the CONNECTING CAVE; ROUTE 6 to the PALACE
    [(3, 11), (3, 8)], [(3, 11), (6, 11)],                                    # ROUTE 8; ROUTE 9 to the GLITTERING CAVE
    [(3, 8), (3, 5), (5, 5)], [(5, 5), (6, 5), (6, 3)],                       # ROUTE 10; ROUTE 11 and the REFLECTION CAVE
    [(6, 3), (11, 3), (11, 2)], [(11, 3), (11, 6), (14, 6)],                  # ROUTE 12; ROUTE 13
    [(14, 6), (14, 3), (18, 3)], [(18, 3), (18, 2)],                          # ROUTE 14; the BALL FACTORY
    [(14, 6), (21, 6), (21, 4)], [(21, 5), (25, 5), (25, 4)],                 # ROUTES 16 and 15, FROST CAVERN; ROUTE 17
    [(25, 4), (25, 8)], [(25, 8), (25, 12), (23, 12)],                        # ROUTE 18; ROUTE 19
    [(23, 12), (23, 13), (20, 13)], [(23, 12), (21, 12), (21, 9)],            # ROUTE 20; ROUTE 21
    [(19, 9), (22, 9), (22, 7)],                                              # ROUTE 22 and VICTORY ROAD
]
SEAROADS = [[(9, 3), (9, 0)], [(6, 3), (6, 1)]]                               # AZURE BAY; the causeway of the TOWER OF MASTERY

# the river that parts the city, from a spring in the east to the northern sea; and the one of the south
RIVERS = [([(168, 97), (158, 93), (148, 84), (136, 72), (116, 62), (112, 46), (118, 24), (120, 0)], 2.4),
          ([(100, 160), (94, 138), (100, 122), (112, 110), (134, 104), (150, 88)], 2.2)]
COVES = [(16, 88, 9, 7), (52, 128, 13, 10), (76, 30, 10, 9), (20, 54, 8, 7), (120, 18, 9, 9)]


def land(x, y):
    d = max(blob(x, y, 170, 84, 106, 82, 0.05, 1.1),                          # the wide east, off the page on two sides
            blob(x, y, 96, 84, 66, 58, 0.06, 3.7), blob(x, y, 44, 88, 34, 40, 0.10, 0.8),
            blob(x, y, 60, 48, 24, 15, 0.12, 2.6), blob(x, y, 100, 36, 18, 14, 0.12, 4.4),
            blob(x, y, 78, 118, 24, 18, 0.10, 5.6), blob(x, y, 210, 26, 60, 30, 0.06, 2.0))
    for pts, half in RIVERS:
        d = min(d, -line(x, y, pts, half + 0.7 * math.sin((x + y) / 7.0)))
    d = min(d, *(-blob(x, y, *c, 0.16, i * 1.9 + 0.4) for i, c in enumerate(COVES)))
    return max(d, blob(x, y, 60, 27, 6, 4, 0.15, 0.3), blob(x, y, 84, 12, 6, 4, 0.2, 2.0), blob(x, y, 14, 134, 5, 3, 0.2, 5.2))


# (x, y, how wide, how deep, how high)
PEAKS = [(232, 72, 18, 40, 1.1), (222, 116, 20, 18, 0.9), (204, 80, 13, 10, 0.85), (190, 44, 22, 12, 0.8), (222, 28, 22, 14, 0.7),
         (42, 66, 9, 12, 0.75), (50, 104, 14, 8, 0.8), (60, 52, 9, 7, 0.7), (188, 134, 18, 9, 0.6), (124, 128, 18, 10, 0.5),
         (84, 104, 10, 7, 0.45), (170, 30, 12, 9, 0.35)]


def height(x, y, d):
    """0 the rim, 4 the highest"""
    if d < 2.6:
        return 0
    up = sum(h * math.exp(-((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2) for cx, cy, rx, ry, h in PEAKS)
    up = (up + 0.07 * math.sin(x / 8.0 + y / 10.0) + 0.06 * math.sin(y / 7.0 - x / 12.0)) * min(1, d / 9)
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
            if d > 1.5:
                # the snow: FROST CAVERN and ROUTE 17, and round SNOWBELLE
                s = max(blob(x, y, 200, 48, 24, 12, 0.16, 0.9), blob(x, y, 198, 119, 15, 9, 0.16, 2.4))
                if s > 0:
                    px[x, y] = SNOW2 if s < 1.4 or wave((x + 3 * y) / 9.0, 1.0) > 0.5 else SNOW
                    level[x, y] = 4
                c = 11 - math.hypot((x - 124) / 1.35, y - 68)           # the paved ring of LUMIOSE
                if c > 0:
                    px[x, y] = STONE2 if c < 1.6 else STONE
                    level[x, y] = 3

    def stroke(cells, paint):
        pts = [mid(c) for c in cells]
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            for y in range(min(ay, by) - 3, max(ay, by) + 3):
                for x in range(min(ax, bx) - 3, max(ax, bx) + 3):
                    if 0 <= x < W and 0 <= y < H:
                        paint(x, y)
    for r in SEAROADS:
        stroke(r, lambda x, y: px.__setitem__((x, y), px[x, y] if (x, y) in level else (BLUE if y // 2 % 2 else BLUE2)))
    for r in ROADS:                                             # over water a road is a bridge: the darkest of its colours
        stroke(r, lambda x, y: px.__setitem__((x, y), ROAD[level.get((x, y), 0)]))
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
            print(json.dumps({'name': name, 'map': 'MAP_KALOS_' + m, 'dot': list(c), 'px': list(mid(c))}))

#!/usr/bin/env python3
"""Draw ALOLA's page of the fly map: townmap/alola.png, 240x160, with the brush of UNOVA's (build_unova_townmap.py).

The picture is ours: four islands in a bright sea and the white made one in the middle; each island's places lie as its maps
join (tools/regions/ALOLA/ground/atlas.json). WELA smokes, LANAKILA is white, the desert of ULA'ULA is sand.

    python -B tools/build_alola_townmap.py [--out=FILE] [--big=FILE] [--rows]
"""
import json
import math
import sys
from PIL import Image
from build_unova_townmap import BLUE, BLUE2, GREEN, H, ROAD, SAND, SAND2, SEA, W, blob, marker, mid, wave

SNOW, SNOW2 = (232, 240, 248), (192, 216, 232)
STONE, STONE2 = (240, 240, 240), (184, 184, 200)      # AETHER PARADISE
LAVA, ROCK = (232, 96, 40), (152, 104, 72)            # WELA's mouth

# name, map, cell, kind (C a city, T a town, P a place that is no town)
PLACES = [
    ('Iki Town', 'IKI_TOWN', (7, 2), 'T'), ("Hau'oli City", 'HAUOLI_CITY_SHOPPING_DISTRICT', (2, 3), 'C'),
    ("Hau'oli Marina", 'HAUOLI_MARINA', (2, 5), 'P'), ('Route 2', 'ROUTE_2', (2, 1), 'P'),
    ("Hau'oli Cemetery", 'HAUOLI_CEMETERY', (4, 2), 'P'), ('Berry Fields', 'BERRY_FIELDS', (4, 1), 'P'),
    ('Melemele Meadow', 'MELEMELE_MEADOW', (6, 0), 'P'), ("Kala'e Bay", 'KALAE_BAY', (9, 2), 'P'),
    ('Heahea City', 'HEAHEA_CITY', (18, 5), 'C'), ('Paniola Town', 'PANIOLA_TOWN', (18, 3), 'T'),
    ('Paniola Ranch', 'PANIOLA_RANCH', (20, 3), 'P'), ('Route 5', 'ROUTE_5', (19, 1), 'P'),
    ('Royal Avenue', 'ROYAL_AVENUE', (22, 4), 'T'), ('Wela Volcano Park', 'WELA_VOLCANO_PARK', (23, 2), 'P'),
    ('Route 8', 'ROUTE_8_WEST', (21, 0), 'P'), ('Lush Jungle', 'LUSH_JUNGLE_SOUTH', (17, 0), 'P'),
    ('Konikoni City', 'KONIKONI_CITY', (20, 7), 'C'), ('Memorial Hill', 'MEMORIAL_HILL', (22, 7), 'P'),
    ('Akala Outskirts', 'AKALA_OUTSKIRTS', (24, 7), 'P'), ('Ruins of Life', 'RUINS_OF_LIFE', (24, 5), 'P'),
    ('Hano Grand Resort', 'HANO_GRAND_RESORT', (21, 5), 'P'), ('Aether Paradise', 'AETHER_PARADISE_FRONT_DOCK', (12, 6), 'C'),
    ('Malie City', 'MALIE_CITY', (24, 11), 'C'), ('Mount Hokulani', 'MOUNT_HOKULANI', (21, 11), 'P'),
    ('Hokulani Summit', 'MOUNT_HOKULANI_TOP', (21, 9), 'P'), ('Blush Mountain', 'BLUSH_MOUNTAIN', (23, 13), 'P'),
    ('Tapu Village', 'TAPU_VILLAGE', (19, 14), 'T'), ('Aether House', 'AETHER_HOUSE', (16, 13), 'P'),
    ('Route 16', 'ROUTE_16', (14, 13), 'P'), ('Lake of the Moone', 'LAKE_OF_THE_MOONE', (17, 11), 'P'),
    ('Po Town', 'PO_TOWN', (14, 10), 'T'), ('Mount Lanakila', 'MOUNT_LANAKILA', (19, 12), 'P'),
    ('Lanakila Summit', 'MOUNT_LANAKILA_PLAZA', (19, 10), 'P'), ('Seafolk Village', 'SEAFOLK_VILLAGE', (3, 14), 'T'),
    ('Poni Beach', 'PONI_BEACH', (1, 12), 'P'), ('Poni Breaker Coast', 'PONI_BREAKER_COAST', (7, 13), 'P'),
    ('Exeggutor Island', 'EXEGGUTOR_ISLAND', (10, 13), 'P'), ('Altar of the Sunne', 'ALTAR_OF_THE_SUNNE', (5, 9), 'P'),
    ('Battle Tree', 'BATTLE_TREE', (7, 7), 'P'),
]
ROADS = [
    [(2, 5), (2, 1), (4, 1), (4, 0), (6, 0)], [(2, 3), (4, 3), (4, 2)], [(4, 3), (7, 3), (7, 2), (9, 2)], [(6, 0), (7, 0), (7, 2)],   # MELEMELE
    [(18, 5), (18, 3), (20, 3)], [(19, 3), (19, 1), (17, 1), (17, 0)], [(19, 1), (21, 1), (21, 0)],                                    # AKALA: ROUTES 4, 5, 8
    [(20, 3), (22, 3), (22, 4)], [(22, 3), (23, 3), (23, 2), (21, 1)], [(18, 5), (21, 5)],                                              # ROUTES 6, 7; the resort's road
    [(18, 5), (18, 7), (24, 7), (24, 5)],                                                                                             # DIGLETT'S TUNNEL, ROUTE 9
    [(24, 11), (21, 11), (21, 9)], [(24, 11), (24, 13), (23, 13), (23, 14), (19, 14)],                                                 # ULA'ULA: ROUTES 10, 11, 12, 13
    [(19, 14), (19, 10)], [(19, 14), (16, 14), (16, 13), (14, 13), (14, 10)], [(17, 14), (17, 11)],                                     # LANAKILA; ROUTES 15, 16, 17; the desert
    [(3, 14), (3, 12), (1, 12)], [(3, 12), (5, 12), (5, 9)], [(5, 12), (7, 12), (7, 7)], [(7, 12), (7, 13)],                            # PONI
]
SEAROADS = [[(2, 5), (2, 6), (12, 6), (16, 6), (16, 5), (18, 5)], [(12, 6), (12, 8), (26, 8), (26, 11), (24, 11)], [(12, 8), (12, 14), (3, 14)]]   # the ferries


def land(x, y):
    return max(blob(x, y, 58, 36, 44, 24, 0.09, 1.1), blob(x, y, 30, 48, 15, 18, 0.10, 2.0),                       # MELEMELE
               blob(x, y, 174, 40, 38, 28, 0.08, 3.7), blob(x, y, 186, 70, 36, 14, 0.12, 0.8), blob(x, y, 158, 28, 20, 16, 0.12, 4.2),   # AKALA
               blob(x, y, 168, 118, 48, 23, 0.08, 2.6), blob(x, y, 126, 114, 17, 21, 0.10, 5.0), blob(x, y, 202, 114, 17, 22, 0.1, 1.5), blob(x, y, 182, 98, 14, 13, 0.12, 0.6),  # ULA'ULA
               blob(x, y, 46, 108, 32, 26, 0.09, 0.4), blob(x, y, 66, 84, 13, 18, 0.12, 3.0), blob(x, y, 24, 120, 14, 10, 0.12, 2.2),     # PONI
               blob(x, y, 92, 124, 8, 6, 0.14, 0.9), blob(x, y, 36, 130, 11, 8, 0.12, 4.0))                        # EXEGGUTOR ISLAND, the village's rocks


# (x, y, how wide, how deep, how high)
PEAKS = [(66, 26, 20, 9, 0.75), (196, 36, 11, 10, 1.1), (164, 34, 18, 9, 0.45), (180, 78, 16, 5, 0.6), (180, 96, 11, 13, 0.95),
         (164, 106, 12, 16, 1.2), (124, 100, 10, 10, 0.6), (198, 124, 12, 9, 0.6), (52, 96, 13, 15, 1.1), (68, 84, 9, 12, 0.7)]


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
            d, made = land(x, y), 9 - max(abs(x - 108) / 1.3, abs(y - 68), (abs(x - 108) / 1.3 + abs(y - 68)) * 0.7)
            if made > 0:                                                  # AETHER PARADISE, eight-sided and white
                px[x, y], level[x, y] = STONE2 if made < 1.4 else STONE, 4
                continue
            if d <= 0:
                px[x, y] = SAND if d > -1.3 else SEA[y // 2 % 2]          # a line of beach round every island
                continue
            h = level[x, y] = height(x, y, d)
            px[x, y] = GREEN[h]
            if d > 1.5:
                wavy = wave((x + 3 * y) / 9.0, 1.0) > 0.5
                if blob(x, y, 164, 104, 11, 12, 0.16, 0.9) > 0:            # LANAKILA's snow
                    px[x, y], level[x, y] = SNOW2 if wavy else SNOW, 4
                elif blob(x, y, 148, 116, 12, 8, 0.16, 2.4) > 0:           # HAINA DESERT
                    px[x, y] = SAND2 if wavy else SAND
                    level[x, y] = 3
                v = math.hypot(x - 206, y - 31)                          # WELA, east of its park
                if v < 6:
                    px[x, y] = LAVA if v < 2.3 else ROCK

    def stroke(cells, paint):
        pts = [mid(c) for c in cells]
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            for y in range(min(ay, by) - 3, max(ay, by) + 3):
                for x in range(min(ax, bx) - 3, max(ax, bx) + 3):
                    if 0 <= x < W and 0 <= y < H:
                        paint(x, y)
    for r in SEAROADS:
        stroke(r, lambda x, y: px.__setitem__((x, y), px[x, y] if (x, y) in level else (BLUE if y // 2 % 2 else BLUE2)))
    for r in ROADS:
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
            print(json.dumps({'name': name, 'map': 'MAP_ALOLA_' + m, 'dot': list(c), 'px': list(mid(c))}))

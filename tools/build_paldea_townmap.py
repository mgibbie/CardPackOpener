#!/usr/bin/env python3
"""Draw PALDEA's page of the fly map: townmap/paldea.png, 240x160, with the brush of UNOVA's (build_unova_townmap.py).

The picture is ours: one broad dry land, N up, with the GREAT CRATER in the middle of it, the white massif of GLASEADO to the north, the
lake of CASSEROYA in the north-west, sand in the west and red quarries in the east. Two far places have a corner each, for they lie off
the page: the glass roof of the BLUEBERRY ACADEMY's garden (top right) and the mountain village of KITAKAMI (bottom right).

    python -B tools/build_paldea_townmap.py [--out=FILE] [--big=FILE] [--rows]
"""
import json
import math
import sys
from PIL import Image
from build_unova_townmap import GREEN, H, INK, ROAD, SAND, SAND2, SEA, W, WHITE, blob, line, marker, mid, wave

SNOW, SNOW2, ROCK = (240, 246, 250), (200, 220, 236), (136, 128, 152)
OLIVE = ((88, 104, 32), (136, 160, 56), (160, 184, 72), (184, 200, 96), (208, 216, 128))
RED = ((120, 64, 32), (184, 120, 72), (200, 140, 88), (216, 160, 104), (232, 184, 128))
DUNE = ((152, 120, 64), (224, 200, 136), (232, 212, 152), (240, 224, 168), (248, 236, 192))
LAKE, LAKE2 = (112, 184, 240), (88, 160, 232)
WALL, WALL2, CLOUD, CLOUD2, GLOW = (104, 80, 88), (160, 128, 120), (240, 240, 248), (208, 212, 232), (152, 136, 232)
STEEL, STEEL2 = (96, 104, 136), (176, 184, 208)

# name, map, cell, kind: T where people live, G the capital, P a place
PLACES = [
    ('Cabo Poco', 'CABO_POCO', (13, 14), 'T'), ('Los Platos', 'LOS_PLATOS', (13, 13), 'T'), ('South Province Area One', 'STAIR_ROAD', (15, 12), 'P'),
    ('Mesagoza', 'MESAGOZA', (12, 11), 'G'), ('Pokemon League', 'LEAGUE', (10, 9), 'P'), ('South Province Area Two', 'AREA_TWO', (9, 12), 'P'),
    ('Cortondo', 'CORTONDO', (6, 11), 'T'), ('South Province Area Three', 'AREA_THREE', (17, 10), 'P'), ('Artazon', 'ARTAZON', (20, 11), 'T'),
    ('South Province Area Five', 'FIVE_SWAMP', (18, 12), 'P'), ('Alfornada', 'ALFORNADA', (4, 13), 'T'), ('West Province Area One', 'WEST_MILLS', (4, 10), 'P'),
    ('Segin Squad Base', 'SEGIN_CAMP', (7, 8), 'P'), ('West Province Area One 2', 'WEST_ROAD', (6, 9), 'P'), ('East Province Area One', 'EAST_SLOPES', (22, 10), 'P'),
    ('East Province Area Two', 'EAST_SHELF', (19, 8), 'P'), ('Levincia', 'LEVINCIA', (22, 7), 'T'), ('East Province Area Three', 'QUARRY', (20, 6), 'P'),
    ('Zapapico', 'ZAPAPICO', (17, 6), 'T'), ('Tagtree Thicket', 'TAGTREE_THICKET', (17, 4), 'P'), ('Dalizapa Passage', 'DALIZAPA_EAST', (14, 5), 'P'),
    ('West Province Area Three', 'MOOR_SOUTH', (9, 7), 'P'), ('Medali', 'MEDALI', (10, 5), 'T'), ('Cascarrafa', 'CASCARRAFA', (7, 6), 'T'),
    ('Asado Desert', 'ASADO_EAST', (4, 8), 'P'), ('Porto Marinada', 'PORTO_MARINADA', (2, 6), 'T'), ('West Province Area Two', 'ROUND_BAY', (4, 5), 'P'),
    ('Casseroya Lake', 'CASSEROYA_SHORE', (6, 4), 'P'), ('Glaseado Mountain', 'GLASEADO_WEST', (11, 3), 'P'), ('Glaseado Mountain 2', 'GLASEADO_SOUTH', (12, 4), 'P'),
    ('Montenevera', 'MONTENEVERA', (13, 2), 'T'), ('North Province Area Three', 'BLOOM_BAY', (11, 1), 'P'), ('Tower Hill', 'TOWER_HILL', (18, 2), 'P'),
    ('Bamboo Grove', 'BAMBOO_GROVE', (21, 4), 'P'),
    ('Mossui Town', 'MOSSUI', (25, 13), 'T'), ('Kitakami Hall', 'KITAKAMI_HALL', (24, 12), 'P'), ('Loyalty Plaza', 'LOYALTY_PLAZA', (26, 12), 'P'),
    ('Blueberry Academy', 'BLUEBERRY_DECK', (27, 1), 'T'), ('Terarium Plaza', 'TERARIUM_PLAZA', (25, 1), 'P'), ('Savanna Biome', 'SAVANNA_SOUTH', (26, 2), 'P'),
    ('Coastal Biome', 'COASTAL_NORTH', (24, 2), 'P'), ('Canyon Biome', 'CANYON_NORTH', (24, 0), 'P'), ('Polar Biome', 'POLAR_NORTH', (26, 0), 'P'),
]
ROADS = [
    [(13, 14), (13, 13), (13, 11)], [(13, 12), (15, 12), (18, 12)], [(12, 11), (9, 12), (6, 11), (6, 9), (4, 10)], [(12, 11), (10, 9)], [(6, 11), (4, 13)],
    [(14, 11), (17, 10), (20, 11), (22, 10), (19, 8), (22, 7)], [(19, 8), (20, 6), (17, 6), (14, 5), (10, 5)], [(6, 9), (7, 8), (7, 6), (10, 5)], [(7, 8), (9, 7), (10, 5)],
    [(4, 10), (4, 8), (7, 6)], [(4, 8), (2, 6), (4, 5), (6, 4)], [(10, 5), (12, 4), (11, 3), (13, 2)], [(11, 3), (11, 1)], [(17, 6), (17, 4), (18, 2), (21, 4), (20, 6)],
]
CRATER = (13.5 * 8 + 12, 8 * 8 + 20, 25, 17)   # middle and radii
DOME, KITA = (212, 28, 20, 19), (213, 122, 19, 14)


def paldea(x, y):
    return max(blob(x, y, 110, 74, 88, 50, 0.07, 1.3), blob(x, y, 60, 112, 44, 24, 0.12, 0.4), blob(x, y, 122, 120, 46, 22, 0.10, 2.9), blob(x, y, 160, 108, 34, 20, 0.12, 4.0),
               blob(x, y, 110, 36, 60, 20, 0.12, 5.1), blob(x, y, 172, 62, 32, 28, 0.10, 2.0), blob(x, y, 40, 66, 24, 24, 0.14, 3.6))


LAKES = [(70, 42, 13, 7), (54, 46, 8, 5), (88, 124, 5, 3), (172, 122, 5, 3)]   # CASSEROYA; SOUTH AREA FOUR; the swamp
PEAKS = [(126, 42, 26, 10, 1.1), (96, 40, 12, 8, 0.5), (44, 126, 12, 7, 0.6), (180, 66, 14, 9, 0.6), (150, 30, 12, 8, 0.4), (36, 84, 14, 8, 0.3), (146, 104, 10, 6, 0.5), (60, 100, 10, 6, 0.3)]


def height(x, y, d):
    """0 the rim, 4 the highest"""
    if d < 2:
        return 0
    up = sum(h * math.exp(-((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2) for cx, cy, rx, ry, h in PEAKS)
    up = (up + 0.08 * math.sin(x / 8.0 + y / 10.0) + 0.06 * math.sin(y / 7.0 - x / 12.0)) * min(1, d / 7)
    return 1 + (up > 0.24) + (up > 0.46) + (up > 0.74)


def country(x, y):
    w = 4 * wave((x + 2 * y) / 40.0, 0.6)
    if blob(x, y, 118, 42, 36, 14, 0.14, 2.1) > 0:
        return 'snow'
    if x + w < 66 and 62 < y + w < 100:
        return 'dune'
    if x + w > 148 and 54 < y + w < 92:
        return 'red'
    return 'olive' if x + w < 96 or y + w > 104 else 'green'


def draw():
    im = Image.new('RGB', (W, H))
    px = im.load()
    for y in range(H):
        for x in range(W):
            px[x, y] = SEA[y // 2 % 2]
            d, wavy = paldea(x, y), wave((x + 3 * y) / 9.0, 1.0) > 0.5
            if d > 0:
                h, c = height(x, y, d), country(x, y)
                px[x, y] = (ROCK if h < 1 else SNOW2 if wavy or h < 2 else SNOW) if c == 'snow' else {'dune': DUNE, 'red': RED, 'olive': OLIVE, 'green': GREEN}[c][h]
                if h == 0 and c != 'snow':
                    px[x, y] = SAND2 if d < 1 else SAND
                if any(blob(x, y, *lake, 0.16, i * 1.7) > 0 for i, lake in enumerate(LAKES)):
                    px[x, y] = LAKE if y // 2 % 2 else LAKE2
            # the far village: one blue-green mountain with terraces of rice round it
            k = blob(x, y, *KITA, 0.10, 2.2)
            if k > 0:
                up = math.hypot((x - 212) / 1.3, y - 110)
                px[x, y] = SAND2 if k < 1 else SAND if k < 2.2 else ROCK if up < 4 else GREEN[1] if up < 9 else LAKE if int(k) % 4 == 3 else GREEN[3]
    for r in ROADS:
        pts = [mid(c) for c in r]
        for y in range(H):
            for x in range(W):
                if paldea(x, y) > 1 and line(x, y, pts, 1.1) > 0:
                    px[x, y] = ROAD[2] if country(x, y) != 'dune' else ROAD[0]
    # the crater: a wall, and cloud in it with something shining underneath
    cx, cy, rx, ry = CRATER
    for y in range(H):
        for x in range(W):
            d = blob(x, y, cx, cy, rx, ry, 0.05, 1.9)
            if d > 0:
                px[x, y] = WALL if d < 1.6 else WALL2 if d < 4 else GLOW if math.hypot((x - cx) / 1.6, y - cy) < 3 else CLOUD2 if wave((x + 2 * y) / 11.0, 0.3) > 0.25 else CLOUD
    # the garden under the sea: four climates under one round roof, and the steel deck beside it
    cx, cy, rx, ry = DOME
    for y in range(H):
        for x in range(W):
            d = (1 - math.hypot((x - cx) / rx, (y - cy) / ry)) * ry
            if d > 0:
                q = (RED[2] if x < cx else SNOW2) if y < cy else (LAKE if x < cx else DUNE[2])
                px[x, y] = STEEL if d < 1.2 else STEEL2 if d < 2.4 or abs(x - cx) < 1 or abs(y - cy) < 1 else q
    for y in range(22, 35):
        for x in range(222, 236):
            if abs(x - 228.5) + abs(y - 28) < 10:
                px[x, y] = STEEL2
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
            print(json.dumps({'name': name, 'map': 'MAP_PALDEA_' + m, 'dot': list(c), 'px': list(mid(c))}))

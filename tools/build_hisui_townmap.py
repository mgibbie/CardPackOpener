#!/usr/bin/env python3
"""Draw HISUI's page of the fly map: townmap/hisui.png, 240x160, with the brush of UNOVA's (build_unova_townmap.py).

The picture is ours: one old island, N up. The green FIELDLANDS in the west with the village on their south shore, the rust red
MIRELANDS in the south, the COASTLANDS with their isles in the east, the grey HIGHLANDS round MOUNT CORONET in the middle, and the
ICELANDS, white, across the whole north. No roads are drawn: nobody has built one yet. What is trodden is a thin trail.

    python -B tools/build_hisui_townmap.py [--out=FILE] [--big=FILE] [--rows]
"""
import json
import math
import sys
from PIL import Image
from build_unova_townmap import GREEN, H, SAND, SAND2, SEA, W, blob, marker, mid, wave

SNOW, SNOW2 = (232, 240, 248), (192, 216, 232)
LAKE, LAKE2 = (112, 184, 240), (88, 160, 232)
RUST = ((120, 48, 24), (168, 88, 48), (192, 112, 56), (208, 136, 72), (224, 160, 96))
STONE = ((72, 64, 96), (120, 112, 144), (144, 136, 168), (168, 160, 192), (200, 192, 216))
TRAIL = (240, 216, 152)

# name, map, cell, kind (T where people live, P a camp or a place)
PLACES = [
    ('Jubilife Village', 'JUBILIFE_VILLAGE', (4, 12), 'T'), ('Fieldlands Camp', 'FIELDLANDS_CAMP', (6, 10), 'P'),
    ('Deertrack Heights', 'DEERTRACK_HEIGHTS', (8, 11), 'P'), ('Golden Lowlands', 'GOLDEN_LOWLANDS', (11, 11), 'P'),
    ('Diamond Settlement', 'DIAMOND_SETTLEMENT', (14, 10), 'T'), ('Bogbound Camp', 'BOGBOUND_CAMP', (16, 13), 'P'),
    ('Coastlands Camp', 'COASTLANDS_CAMP', (19, 10), 'P'), ('Beachside Camp', 'BEACHSIDE_CAMP', (22, 11), 'P'),
    ('Ancient Retreat', 'ANCIENT_RETREAT', (18, 7), 'P'), ('Highlands Camp', 'HIGHLANDS_CAMP', (12, 8), 'P'),
    ('Lonely Spring', 'LONELY_SPRING', (9, 7), 'P'), ('Sacred Plaza', 'SACRED_PLAZA', (13, 6), 'P'),
    ('Snowfields Camp', 'SNOWFIELDS_CAMP', (16, 4), 'P'), ('Icepeak Camp', 'ICEPEAK_CAMP', (11, 3), 'P'),
    ('Pearl Settlement', 'PEARL_SETTLEMENT', (14, 2), 'T'),
]
TRAILS = [
    [(4, 12), (6, 10), (8, 11), (11, 11), (14, 10), (16, 13)], [(4, 12), (4, 10), (6, 10)], [(14, 10), (16, 11), (19, 10), (22, 11)],
    [(19, 10), (18, 7)], [(11, 11), (12, 8), (13, 6)], [(12, 8), (9, 7)], [(13, 6), (16, 4), (14, 2), (11, 3)],
]


def island(x, y):
    return max(blob(x, y, 62, 92, 44, 30, 0.10, 1.1), blob(x, y, 118, 104, 50, 30, 0.09, 3.3), blob(x, y, 160, 94, 30, 30, 0.12, 0.7),
               blob(x, y, 112, 62, 48, 36, 0.08, 2.4), blob(x, y, 124, 34, 52, 24, 0.10, 4.4), blob(x, y, 88, 42, 30, 20, 0.14, 1.9))


ISLES = [(196, 110, 11, 7), (212, 92, 7, 5), (204, 72, 8, 5), (26, 62, 7, 5), (36, 132, 6, 3), (188, 128, 6, 4)]   # FIRESPIT, the COASTLANDS' isles; RAMANAS


def land(x, y):
    return max([island(x, y)] + [blob(x, y, *i, 0.14, n * 1.3) for n, i in enumerate(ISLES)])


LAKES = [(40, 96, 6, 4), (132, 88, 6, 4), (96, 26, 6, 4)]   # VERITY, VALOR, ACUITY
PEAKS = [(112, 66, 18, 16, 1.25), (92, 74, 14, 8, 0.5), (132, 30, 18, 9, 0.7), (86, 40, 14, 10, 0.7), (196, 110, 6, 5, 1.1), (60, 84, 14, 7, 0.45), (166, 78, 9, 12, 0.5), (110, 118, 13, 6, 0.5), (140, 112, 12, 7, 0.42)]


def height(x, y, d):
    """0 the rim, 4 the highest"""
    if d < 2.2:
        return 0
    up = sum(h * math.exp(-((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2) for cx, cy, rx, ry, h in PEAKS)
    up = (up + 0.07 * math.sin(x / 8.0 + y / 10.0) + 0.06 * math.sin(y / 7.0 - x / 12.0)) * min(1, d / 7)
    return 1 + (up > 0.24) + (up > 0.46) + (up > 0.74)


def country(x, y):
    """which of the five lands a spot belongs to"""
    w = 5 * wave((x + 2 * y) / 40.0, 0.6)
    if y + w < 54 and x < 184:
        return 'ice'
    if blob(x, y, 112, 72, 34, 24, 0.14, 2.1) > 0:
        return 'stone'
    if x + w > 146 and y + 2 * wave(x / 11.0, 2.0) < 106 - (x - 146) / 9 or x > 180 or x < 32 and y < 70:
        return 'coast'
    return 'mire' if x + w > 92 and y > 84 else 'field'


def draw():
    im = Image.new('RGB', (W, H))
    px = im.load()
    for y in range(H):
        for x in range(W):
            d = land(x, y)
            if d <= 0:
                px[x, y] = SEA[y // 2 % 2]
                continue
            h, c, wavy = height(x, y, d), country(x, y), wave((x + 3 * y) / 9.0, 1.0) > 0.5
            if c == 'ice':
                px[x, y] = STONE[1] if d < 1.5 else SNOW2 if wavy or h < 2 else SNOW
            elif c == 'coast' and d < 4:
                px[x, y] = SAND2 if wavy or d < 1.5 else SAND
            else:
                px[x, y] = {'stone': STONE, 'mire': RUST}.get(c, GREEN)[h]
            if any(blob(x, y, *lake, 0.16, i * 1.7) > 0 for i, lake in enumerate(LAKES)):
                px[x, y] = LAKE if y // 2 % 2 else LAKE2
    for r in TRAILS:
        pts = [mid(c) for c in r]
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            n = max(abs(bx - ax), abs(by - ay))
            for i in range(n + 1):
                x, y = ax + (bx - ax) * i / n, ay + (by - ay) * i / n + 2 * math.sin(i / 5.0) * min(1, i / 6, (n - i) / 6)
                if i % 4 < 3 and land(x, y) > 0:
                    px[round(x), round(y)] = TRAIL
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
            print(json.dumps({'name': name, 'map': 'MAP_HISUI_' + m, 'dot': list(c), 'px': list(mid(c))}))

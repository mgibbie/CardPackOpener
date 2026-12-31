"""AlolaUltraJungle: the world of the Ultra Beast of muscle: trunks as thick as houses tied together by vines, under a red sky with a volcano."""
import math

from build import Layer
from canvas import Canvas
from grounds import LEAF
from gymkit import ellipse, line
from plants import clump, fern, leafy
from worlds import earth, holes, lay_sky, leaves, RIFT, sky, stone, water, wood, world

GROUND = 'b0b468 84944c 5c7440'
PLANT = 'd4d858 88a83c 4c7438 28483c'
SKY = '3c1c30 641c34 902838 c03c38 e06038 f48c44 fcb860 ffe09c 50283c 743440 ffffff fff4c8 2c1828 b05040 40203c'.split()
S = {' ': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, 'm': 9, 'M': 10, '*': 11, 'l': 12, 'K': 13, 'r': 14, 'n': 15}
WOOD = '2c1c2c 4c3038 6c4440 906050 b48464 d8ac80 28483c 4c7438 88a83c d4d858 f0705c a83c58 ffffff 5c7440 84944c'.split()
W = {' ': 0, 'K': 1, 'e': 2, 'd': 3, 'c': 4, 'b': 5, 'a': 6, 'D': 7, 'G': 8, 'g': 9, 'l': 10, 'r': 11, 'R': 12, '*': 13, 's': 14, 't': 15}


def dusk(x, y):
    """a long thin cloud here and there"""
    x, y = x % 16, y % 16
    return '4' if y == 4 and 2 <= x <= 12 or y == 5 and 5 <= x <= 14 else '2' if y == 12 and (x >= 11 or x <= 3) else '3'


def horizon(x, y):
    top = (9, 8, 7, 7, 6, 7, 8, 9, 10, 9, 8, 8, 9, 10, 10, 9)[x % 16]
    if y >= top:
        return 'n' if y > top + 3 or (x + y) % 4 else 'm'
    return '5' if y < 3 else '6' if y < 6 else '7'


def volcano():
    """far away on the sky: eight wide and four high, its foot on the horizon"""
    c = Canvas(128, 64, S)
    for y in range(8, 64):
        t = (y - 8) / 56
        half = 11 + 50 * t ** 1.5 + (1.5 if y % 7 < 3 else 0)
        for x in range(128):
            dx = x - 63.5
            if abs(dx) <= half and not (y < 12 and abs(dx) < 8 and y < 11 - abs(dx) * .2):
                edge = abs(dx) > half - 1.2
                c.dot(x, y, 'K' if edge else 'r' if dx < -half * .52 + (y * 7 % 5) else 'M' if dx < half * .1 + (y * 5 % 7) else 'm')
    for pts in ([(63, 11), (61, 20), (65, 29), (60, 40), (62, 52)], [(67, 11), (71, 20), (70, 30), (78, 41)], [(58, 11), (52, 22), (51, 32)]):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            line(c, x0, y0, x1, y1, 1.9, '4')
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            line(c, x0, y0, x1, y1, .9, '7')
    ellipse(c, 63.5, 10, 10, 2.6, lambda dx, dy, d: '5' if d > .8 else '7' if d > .45 else '8')
    for x, y, r in ((62, 5, 4), (69, 3, 4), (56, 2, 3), (76, 2, 3)):
        ellipse(c, x, y, r + 2, r * .7, lambda dx, dy, d: '5' if dy > 0 else '6')
    return c


def bark(c, x0, x1, y0, y1, flare=0):
    """a thick trunk, ridged; its foot spreads into roots"""
    mid, w = (x0 + x1) / 2, (x1 - x0) / 2
    for y in range(y0, y1 + 1):
        t = max(0, (y - (y1 - flare)) / max(1, flare))
        half = w + (12 * t ** 2.2)
        for x in range(int(mid - half), int(mid + half) + 2):
            u = (x - mid) / half
            if abs(u) > 1:
                continue
            ridge = int((u + 1) * 4.5 + .35 * math.sin(y * .22 + int(u * 5)))
            f = ((u + 1) * 4.5 + .35 * math.sin(y * .22 + int(u * 5))) % 1
            v = 'K' if abs(u) > 1 - 1.3 / half else ('a', 'b', 'b', 'c', 'c', 'd', 'd', 'e', 'e', 'e')[min(9, ridge)]
            if v != 'K' and f < .22:
                v = {'a': 'c', 'b': 'd', 'c': 'e', 'd': 'e', 'e': 'K'}[v]
            c.dot(x, y, v)
    return c


def great_trunk():
    """seven wide and nine high; the three rows of its foot are solid, all above is walked behind"""
    c = Canvas(112, 144, W)
    bark(c, 27, 84, 24, 139, 34)
    c.fill(lambda x, y: y > 130 + 8 * abs(math.sin((x + 3) * .27)), 0, (0, 128, 111, 143))
    c.outline('K')
    ellipse(c, 64, 82, 8, 11, lambda dx, dy, d: 'K' if d > .84 or dx + dy > -1 else 'e')
    ellipse(c, 64, 82, 9.8, 13, lambda dx, dy, d: 'c' if d > .88 else None)
    for x, y, rx, ry in ((20, 22, 19, 12), (91, 23, 19, 12), (56, 13, 28, 12), (37, 32, 19, 11), (75, 33, 19, 11), (56, 40, 16, 9)):
        one = Canvas(112, 144, {**W, 'L': W['g'], 'd': W['G']})
        clump(one, x, y, rx, ry, 'lLdD')
        one.outline('D')
        c.paste(one, 0, 0)
    for x, y0, y1 in ((33, 43, 76), (44, 46, 62), (72, 43, 68), (79, 41, 58)):       # vines that hang from the crown
        for y in range(y0, y1):
            c.dot(x + (y // 5 % 2), y, 'g').dot(x + 1 + (y // 5 % 2), y, 'D')
            if y % 5 == 2:
                c.dot(x - 1, y, 'l').dot(x + 3, y, 'g')
    for k in range(60):                                                              # and one round the trunk
        x, y = 26 + k, int(103 + 6 * math.sin(k / 59 * math.pi))
        c.rect(x, y, x, y + 3, 'g').dot(x, y, 'l').dot(x, y + 3, 'G').dot(x, y + 4, 'K')
    return c


def tied():
    """two great trunks and the ropes of vines between them, sixteen wide and nine high"""
    c = Canvas(256, 144, W)
    for y0, sag in ((50, 30), (78, 22)):
        for k in range(97):
            x, y = 79 + k, int(y0 + sag * (1 - ((k - 48) / 48) ** 2))
            for d, v in enumerate('KKlgGDKK'):
                c.dot(x, y + d - 1, v if d < 2 or d > 5 or (k + d) % 7 else 'D')
            if k % 9 == 4:
                c.art(x - 2, y + 6, ['KgK', 'KGK', ' K '])
            if k % 20 == 12:
                c.art(x - 2, y - 1, [' rr ', 'r*rR', ' RR '])
    return c.paste(great_trunk(), 0, 0).paste(great_trunk(), 144, 0)


def root():
    """a root as high as a man that comes out of the ground: three wide and two high"""
    c = Canvas(48, 32, W)
    for k in range(200):
        t = k / 199
        x, y, r = 4 + 40 * t, 27 - 17 * math.sin(math.pi * t) + 2 * t, 6 - 1.8 * t
        ellipse(c, x, y, r, r, 'K')
    for k in range(200):
        t = k / 199
        x, y, r = 4 + 40 * t, 27 - 17 * math.sin(math.pi * t) + 2 * t, 5 - 1.8 * t
        ellipse(c, x, y, r, r, lambda dx, dy, d: 'a' if dy < -r * .5 else 'b' if dy < 0 else 'c' if dy < r * .55 else 'e')
    return c.rect(0, 31, 47, 31, 0)


def make(general):
    s = world('UltraJungle', general, leaves(PLANT, GROUND, '3c6040'), stone('e8c0a8 c89080 a06864 7c4c54 5c3848 442c40 2c1c2c', GROUND),
              water('ffe8c8 f4a878 d06850 98404c 6c2c40', GROUND), earth('dca478 bc7c5c 945848 6c3c40', GROUND), {'sky': SKY, 'wood': WOOD, 'rift': RIFT}, 
              letters=('.', ',', 'd', 's', 'w', 'C', 'm', 'S', 'v', '<', '>'))
    sky(s, 'sky', S, horizon, dusk)
    wood(s)
    lay_sky(s, 'volcano', volcano(), 'sky')
    s.thing('great trunk', [Layer(great_trunk(), 'wood')], 2, grounds=('lawn',), on=True, note='one walks behind the two upper rows of its crown')
    s.thing('two trunks tied by vines', [Layer(tied(), 'wood')], 2, on=True, behaviour={(x, y): 'over' for x in range(6, 10) for y in range(4, 7)}, note='one walks between the trunks, under the vines')
    s.thing('root', [Layer(root(), 'wood')], 1, grounds=('lawn', 'road'), on=True)
    s.thing('fern', [Layer(fern(), 'leaf')], 0, on=True)
    s.thing('jungle plant', [Layer(leafy(), 'leaf')], 1, on=True)
    holes(s, ('lawn', 'road'))
    return s, NOTE


NOTE = 'A world under a red sky. k is the sky, solid, four rows or more at the north edge; "volcano" 8x4 stands in it with its lowest row on the lowest row of k. "great trunk" 7x9 and the two tied ones 16x9 need whole lawn. T is the edge of the wood. "hole back": the warp is the middle of its lowest row; "landing ring" is where one arrives.'

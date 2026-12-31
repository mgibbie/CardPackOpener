"""BALLIMERE LAKE, the warm end of the Tundra: its colours, the white cliff that falls into the lake, the river's mouth where blue water
turns green, a pot on three stones, ferns, red leaves adrift. No set of its own."""
import math

from build import Layer
from canvas import Canvas
from galar import cut_corner, depth, E, LEAF, N, ripple, ROCK, S, still, turf, W, WATER
from galar_ruins import RUIN
from gymkit import ellipse

BALMY = {'lawn': 'b8ee94 94d874 5cb058 3a8450'.split(), 'leaf': {1: 'd4ee7c', 2: '94c84c', 3: '4c8c40', 4: '285438'},
         'water': {1: 'e4faf0', 2: '9ce4d0', 3: '66c8b4', 4: '4cac9e', 5: '388888', 6: '205460', 7: 'd8c8a0', 8: 'ac9470', 9: '80705c', 10: '4a4440'},
         'rock': {2: 'e4ebe8', 3: 'c4d0d0', 4: '9cacb2', 5: '748490', 8: '37424e', 9: 'ffffff', 10: 'eef1ea', 11: 'd2dad6', 12: 'acbabe', 13: '8896a0', 14: '647484'}}
# BED's order; white stone, iron-red, blue, straw
WHITE_STONE = '37424e fbfaf2 e2e4da c2c8c0 9ca6a6 76828a 52606c d4ee7c 94c84c 4c8c40'.split() + BALMY['lawn'][2:] + 'd45c4c 8cb4d8 f0cc74'.split()
# the river's water as everywhere in GALAR, and in the reeds' places the lake's
from galar import WATER_COLOURS
RIVER = WATER_COLOURS[:10] + ['9ce4d0', '66c8b4', '4cac9e', '388888', 'ffffff']


def chalk(x, y, near):
    """A white cliff that falls straight into the water: a lip of grass, courses of rock with upright clefts, foam at its foot. It lies on
    the water's ground; letters of ROCK"""
    up, foot, west, east = not near & N, not near & S, not near & W, not near & E
    if west and x < 1 + (y * 5 // 4 % 3 == 0) or east and x > 14 - (y * 3 // 5 % 3 == 0):
        return None
    if up and y < 5:
        hang = 2 + (0, 1, 2, 1, 0, 1, 1, 2, 3, 2, 1, 0, 1, 2, 1, 0)[x]
        if y < hang:
            return 'L' if y < hang - 1 else 'G'
        if y == hang:
            return 'K'
    if foot and y > 11:
        k = (0, 1, 1, 0, 0, 1, 2, 2, 1, 0, 0, 0, 1, 1, 0, 0)[x]
        if y > 13 + k - 1:
            return None if y > 14 + k else 'w'
        if y == 12 + k:
            return 'K'
    if west and x < 3 or east and x > 13:
        return 'K' if (west and x < 2 + (y % 5 == 0)) or (east and x > 13) else 'a'
    k = (x + (0, 0, 1, 1, 1, 0, 0, 0, -1, -1, 0, 0, 0, 1, 1, 0)[y]) % 16
    left = k < 10                                                                 # a broad block in the light, a narrow one behind it
    k, last = (k, 9) if left else (k - 10, 5)
    seam = (y - (4 if left else 11)) % 16
    if k == last:
        return 'f' if 3 < seam < 10 else 'd'
    if seam == 0 and k > 0 and (k != 5 or left):
        return 'd'
    if seam == 1 or k == 0 and left:
        return 'a'
    if foot and y > 10 or up and y < 6:
        return 'd'
    return ('c' if k > 6 or seam > 13 else 'a' if k < 3 else 'b') if left else 'c'


CHALK = {**ROCK, 'L': 15, 'G': 6}


def river_mouth(wide=3, high=5):
    """the river comes in from the north between its banks, blue; in the lake's bay it turns green in long tongues. Letters of WATER"""
    c = Canvas(wide * 16, high * 16, WATER)
    green = {'*': 'l', 'a': 'l', 'A': 'L', 'B': 'D', 'C': 'b', 'K': 'K'}
    for y in range(high * 16):
        for x in range(wide * 16):
            near = N | S | (W if x >= 16 else 0) | (E if x < wide * 16 - 16 else 0)
            if near & W:
                near |= 128 | 64
            if near & E:
                near |= 16 | 32
            k = still(x % 16, y % 16, near)
            if k is None:
                continue
            tongue = 26 + 15 * math.sin(x / 7.6) + 9 * math.sin(x / 3.1 + 1) + (y % 3 == 0) * 3
            c.dot(x, y, green.get(k, k) if y > tongue + 8 or y > high * 16 - 17 or y > tongue and (y // 2) % 2 else k)
    return c


def cooking_pot():
    """2 x 2: a black pot on three stones, a ladle in it, something good still steaming; letters of RUIN"""
    c = Canvas(32, 32, RUIN)
    ellipse(c, 16, 27, 13, 4, 's')
    for x, y, r in ((6, 26, 4), (26, 26, 4), (16, 28, 4)):
        ellipse(c, x, y, r, r * .8, 'K')
        ellipse(c, x, y, r - 1, r * .8 - 1, '4')
        c.dot(x - 1, y - 1, '2').dot(x, y - 1, '2')
    for x, y in ((11, 26), (20, 26), (13, 25), (19, 25)):
        c.dot(x, y, 'r').dot(x, y - 1, 'g')
    ellipse(c, 16, 18, 11, 8, 'K')
    ellipse(c, 16, 18, 10, 7, '6')
    for y in range(13, 24):
        for x in range(7, 12):
            if math.hypot((x - 16) / 9, (y - 18) / 6) < 1:
                c.dot(x, y, '5' if x > 8 else '4')
    ellipse(c, 16, 12, 11, 4, 'K')
    ellipse(c, 16, 12, 10, 3, '5')
    ellipse(c, 16, 12, 8, 2, 'r')
    c.h_line(11, 15, 11, 'g').dot(19, 12, 'g').dot(20, 12, 'M').dot(13, 13, 'M')
    for i in range(9):
        c.dot(20 + i // 2, 11 - i, 'K').dot(21 + i // 2, 11 - i, 'g').dot(22 + i // 2, 11 - i, 'K')
    c.box(3, 14, 5, 17, 'K').box(27, 14, 29, 17, 'K')
    return c


def fern():
    from galar_woods import FERN
    return Canvas(16, 16, LEAF).art(0, 0, [r.translate(str.maketrans('lLd', 'LdD')).replace('y', 'l') for r in FERN])


def bush():
    """2 x 2: a round shrub with red berries"""
    from galar import tufts
    c = Canvas(32, 32, LEAF)
    ellipse(c, 17, 27, 14, 4, 'G')
    return tufts(c, [(16, 11, 9), (8, 17, 7), (24, 17, 7), (16, 20, 9)], 'lLdD', 'K', (15, 14, 15))


def adrift(which=0):
    """red leaves that float: a layer for water; letters of RUIN (r red, g the lit edge)"""
    c = Canvas(16, 16, RUIN)
    for x, y in (((3, 4), (11, 10)), ((8, 2), (2, 11), (12, 13)))[which]:
        c.art(x - 1, y - 1, ['  rr', ' rgr', 'rrr ', '6   '])
    return c

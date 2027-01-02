"""KITAKAMI, far from the rest of PALDEA: an evening light on rice and cedars, red gates, straw roofs, paper lanterns, masks. Six open lands, two kinds of cave,
rooms with straw mats. The lands share their things; field() makes a set of them by name."""
import math
import random

import hisui
import hisui_houses as houses
import hisui_kit
import hisui_plants as plants
import paldea_city as city
import paldea_kit as kit
import paldea_plants
import paldea_snow as snow
from build import Layer
from canvas import Canvas
from hisui import LEAF, ROCK, ground, land as colours
from hisui_inside import ellipse, line, polygon, sheet
from paldea import KIT_COLOURS, SAND_COLOURS, Paldea, land
from paldea_kit import KIT

RED = '342834 c8986c 986848 5c3c34 fffcf4 e4e0dc b4b0b4 7c7880 5c94d4 345c9c dc4838 f4c850 fff4b0 98243c 5c9c54'      # the kit, its red a little deeper
# ripe rice in the evening: a gold green lawn, cedars nearly blue, brown earth, a red-brown cliff
RICE = colours('e4e088 c8c85c 98a048 687c40', 'b8c858 7c9c44 4c7048 2c4c40', 'f0d8c0 d8b494 b88c70 90685c 6c4c50 4c3844', 'f4d8a4 dcb880 b88c5c 8c6448 a47c5c 805c48 604440 443038 f4e080 e0bc58 b88c40 8c6834 e4d8c8 bcac9c 8c8078',
               'f8fce8 a4dce0 78bcd4 4c8cb4 c4ecec a8dce0', stone='fcf8ec e8e0d0 ccc0b4 a09490 706870', flowers='ffffff f4d860 e04438', moss='a8ac58 707c44', hole='241c28', line='40303c',
               sand=SAND_COLOURS, bark='c89878 946454 644448 3c2c38', kit=RED)
TOWN = {**RICE}
GRASS = colours('f4f0b8 e0dc94 b8b470 88905c', 'dce08c b0b868 788c58 4c6450', 'f0e4d4 d4c0ac b09c90 84747c 605464 44404c', 'f0dcb0 d8bc88 b4946c 886c58 a08468 7c6454 5c4c4c 403840 f8ec9c e4cc70 bc9c50 8c7440 e8e0d4 c0b4ac 90888c',
                'f4fcfc 9cd4ec 70b4dc 4484b8 bce8f0 a0d8ec', stone='fcf8f0 e8e4dc c8c4c4 9c98a0 6c6c7c', flowers='ffffff f8c860 c890e4', moss='b0b870 7c8858', hole='241c28', line='3c3440',
                sand=SAND_COLOURS, bark='ece4d8 b0a498 706870 3c3440', kit=RED)
VIOLET = 'f0d8fc c8a0ec 9870c8 604890'
QUARRY = colours('d0bcac b4a090 8c7c74 685c60', 'b8b068 888850 606848 404840', 'ecdccc ccb4a4 a88c84 7c6870 5c4c5c 403848', 'ecd8bc d4b898 ac8c78 806864 988078 746064 544850 3c343c e0cc94 c4a870 988058 705c48 dcd4cc b0a8a8 807880',
                 'dcf4f4 88b8c4 6498ac 44708c a4ccd4 88bcc8', stone='c8dcfc 90acec 5c78cc 40509c 2c3468', flowers='ffffff f0d070 d88870', moss='a49c64 74744c', hole='201824', line='38303c',
                 sand=SAND_COLOURS, bark='c4a48c 8c7068 5c4c50 383038', kit=RED)
MOUNT = colours('a8c080 88a464 64804c 486444', '8ca858 5c7c48 385c48 1c3c3c', 'e4dce0 c0b4bc 9c8c9c 74687c 54485c 3c3444', 'e0ccac c4a888 9c8068 745c54 887464 685850 4c4444 343034 dcd088 bca868 8c7c4c 645c3c dcd8d8 b0acb0 7c7a84',
                'ecfcfc 84c4d8 549cc0 347098 a0d4e0 84c4d4', stone='f4f0e8 d8d4cc b4b0b0 888890 5c5c6c', flowers='ffffff f4d468 d86868', moss='88a060 587048', hole='181820', line='302c38',
                sand=SAND_COLOURS, bark='b48c74 80605c 584448 342c34', kit=RED)
PASS = colours('ece8dc d4d0c4 a8a4a0 7c7c84', 'c8b878 988c5c 6c6c54 444c4c', 'fcf8f4 e4dcdc c4b4bc 9c8c9c 706478 504860', 'f4dcc8 e0b8a0 b88c80 8c6468 a88078 845c60 604450 443440 f4d4a0 e4a878 b87858 885044 ece8ec c4bcc8 9490a0',
               'f4fff8 78f0d8 34ccc4 1c94a4 a8fce8 78e8d8', stone='ffffff f4f0f0 dcd4dc b0a8b8 7c7890', flowers='ffffff f8c070 e87c64', moss='b0b090 7c8070', hole='281820', line='40303c',
               sand=SAND_COLOURS, bark='a89c98 787074 504c58 302c38', kit=RED)
GORGE = colours('98cc80 74ac64 50844c 386444', '7cbc60 448c50 28644c 184440', 'd4d8c8 acb4a8 848c8c 606874 444c5c 303844', 'dcd0b0 bca888 948070 6c5c58 807868 5c5c54 444448 2c3034 c8cc80 a0a860 747c48 50583c d4d8d0 a4a8a8 747c84',
                'e8fcf4 74d0cc 48acb8 2c7c94 98e4d8 74d0cc', stone='f4f4e4 d4d8c4 acb4a8 7c8888 545c6c', flowers='ffffff f0e070 f0a0b8', moss='78b058 4c8048', hole='141c20', line='283038',
                sand=SAND_COLOURS, bark='b89c7c 84705c 58504c 303038', kit=RED)
WILD = colours('c0dc80 a0c460 749c50 547c48', 'acd058 70a048 40744c 284c40', 'f4e4d0 d8c0a4 b49884 88706c 645058 483c48', 'f0d8a8 d4b480 ac8860 806450 9c8060 786050 584840 3c3438 ece488 d0c064 a49448 78703c e4dcd0 b8b0a8 888480',
               'ecfcfc 88d0ec 5caedc 3c80b4 a8e4f0 8cd4e8', stone='fcf8ec e4e0d4 c4c0b8 949498 64687c', flowers='ffffff f8dc60 f09070', moss='a0b860 6c8848', hole='1c1c24', line='38343c',
               sand=SAND_COLOURS, bark='d4b490 9c7860 685048 382c34', kit=RED)
WOODS = colours('789c84 5c8070 44645c 344c4c', '5c8860 3c6450 244848 142c38', 'a8b0b0 848c94 646c7c 4c5064 383a4c 28283a', 'b4a898 948880 70686c 504c58 706c68 545058 3c3c48 28283a b0b080 888c68 606850 444c44 b8bcc4 8c909c 646878',
                'ccecf0 4c8498 346880 204c64 6ca0ac 508898', stone='dce4e0 b8c4c4 909ca4 687084 484c64', flowers='f4fcff d8e8f0 a8c8f0', moss='5c8868 3c6454', hole='0c101c', line='1c2030',
                sand=SAND_COLOURS, bark='8c7c78 645860 443c4c 242434', kit=RED)
STRAW = ('302428 f0dca0 d0b06c a48448 74583c' + houses.WALLS + 'c84838 a49c96').split()
TEAL = ('242c38 a4dcd0 64b0ac 3c8088 285864' + houses.WALLS + 'c84838 a49c96').split()
SHRINE = '302028 a4dcd0 64b0ac 3c8088 285864 fcf0dc e4d0b8 b8a08c f07858 d04438 882838 fce8b0 c89c5c e8c048 a49c96'.split()


# ---- things ------------------------------------------------------------------------------------------------------------------------------

def torii(w=4, h=4):
    """a red gate: two posts that lean in, a straight beam, a curved one over it with black tips, a small board between them"""
    c = Canvas(w * 16, h * 16, KIT)
    e, b = w * 16 - 1, h * 16 - 1
    for s_ in (0, 1):
        for y in range(8, b - 1):
            x = 6 + round((b - y) * .05)
            for k, ink in enumerate('KyrrrqK' if False else 'KrrrrqK'):
                c.dot(x + k if not s_ else e - x - 6 + k, y, ink)
            c.dot(x + 1 if not s_ else e - x - 5, y, 'y' if y % 24 == 3 else 'r')
        x = 4 if not s_ else e - 14
        c.box(x, b - 6, x + 10, b - 1, 'K', '7' if False else 'V').h_line(x + 1, x + 9, b - 5, 'v')
    c.box(4, 20, e - 4, 26, 'K', 'r').h_line(5, e - 5, 21, 'r').h_line(5, e - 5, 25, 'q')
    for x in range(0, e + 1):
        u = abs(x - e / 2) / (e / 2)
        y = round(7 - 5 * u ** 2.4)
        c.dot(x, y, 'K').rect(x, y + 1, x, y + 2, 'V' if u < .96 else 'K').rect(x, y + 3, x, y + 6, 'r').dot(x, y + 7, 'q').dot(x, y + 8, 'K')
    m = e // 2
    c.box(m - 4, 13, m + 5, 21, 'K', 'y').v_line(m, 15, 19, 'T').v_line(m + 2, 15, 19, 'T')
    return c


def stone_lamp():
    """a lantern of stone with moss on its hat, 1 x 2"""
    c = Canvas(16, 32, ROCK)
    c.box(3, 27, 12, 30, 'K', 't').h_line(4, 11, 28, 's').box(6, 18, 9, 27, 'K', 't').v_line(7, 19, 26, 's')
    c.box(3, 15, 12, 18, 'K', 't').h_line(4, 11, 16, '*').box(4, 9, 11, 15, 'K', 's').rect(6, 11, 9, 13, 'x').dot(6, 11, 'a')
    for y, h in ((4, 2), (5, 4), (6, 5), (7, 7)):
        c.h_line(8 - h, 7 + h, y, 't' if y > 5 else 's').dot(8 - h, y, 'K').dot(7 + h, y, 'K')
    return c.h_line(1, 14, 8, 'K').h_line(6, 9, 3, 'K').h_line(4, 7, 5, 'm').h_line(3, 8, 6, 'M').rect(7, 1, 8, 3, 'K')


def hero(kind=0):
    """one of the three statues of the plaza, 1 x 2: a broad one, a long one, one with a crest; a red cloth about the neck is left to the kit"""
    c = Canvas(16, 32, ROCK)
    c.box(1, 24, 14, 30, 'K', 't').h_line(2, 13, 25, '*').h_line(2, 13, 29, 'u')
    if kind == 0:
        ellipse(c, 7.5, 17, 7, 7.6, 'K'), ellipse(c, 7.5, 17, 6, 6.6, 't'), ellipse(c, 6, 15, 3.6, 4, 's'), ellipse(c, 7.5, 9, 4.6, 4.4, 'K'), ellipse(c, 7.5, 9, 3.6, 3.4, 's')
        c.rect(3, 4, 5, 6, 'K').rect(10, 4, 12, 6, 'K')
    elif kind == 1:
        line(c, 8, 23, 7, 9, 7, 'K'), line(c, 8, 23, 7, 9, 5, 't'), line(c, 6, 22, 5.6, 9, 1.6, 's'), line(c, 12, 21, 13, 12, 2.4, 'K'), ellipse(c, 7, 7, 5, 4.6, 'K'), ellipse(c, 7, 7, 4, 3.6, 's')
    else:
        ellipse(c, 7.5, 18, 5.6, 6.6, 'K'), ellipse(c, 7.5, 18, 4.6, 5.6, 't'), ellipse(c, 6.4, 16, 2.4, 4, 's')
        for a in (-50, -25, 0, 25, 50):
            line(c, 7.5, 11, 7.5 + 8 * math.sin(math.radians(a)), 11 - 9 * math.cos(math.radians(a)), 2.4, 'K'), line(c, 7.5, 11, 7.5 + 7.4 * math.sin(math.radians(a)), 11 - 8 * math.cos(math.radians(a)), 1, 's')
        ellipse(c, 7.5, 10.4, 3.6, 3.4, 'K'), ellipse(c, 7.5, 10.4, 2.6, 2.4, '*')
    return c


def mask(c, x, y, ink, kind=0):
    """a paper mask, 7 x 8"""
    ellipse(c, x + 3, y + 4, 3.6, 4.2, 'K'), ellipse(c, x + 3, y + 4, 2.7, 3.3, ink)
    c.dot(x + 2, y + 3, 'K').dot(x + 4, y + 3, 'K').h_line(x + 2, x + 4, y + 6, 'K')
    if kind:
        c.dot(x + 1, y - 1, 'y').dot(x + 5, y - 1, 'y').dot(x + 1, y, 'y').dot(x + 5, y, 'y')


def stall(ink='r', dark='q', goods='masks'):
    """a stall of the festival: a striped cloth on four poles, a counter; masks on a string, or sweets on sticks; 3 x 3"""
    c = Canvas(48, 48, KIT)
    for x in (3, 42):
        c.rect(x, 12, x + 2, 46, 'K').v_line(x + 1, 13, 45, 't')
    c.rect(6, 16, 41, 30, 'u')
    if goods == 'masks':
        for k, (i, o) in enumerate((('r', 1), ('*', 0), ('c', 1), ('y', 0))):
            mask(c, 7 + k * 9, 19, i, o)
    else:
        for k in range(8):
            c.v_line(9 + k * 4, 23, 29, 't').rect(8 + k * 4, 19, 10 + k * 4, 22, 'r' if k % 2 else 'y').dot(8 + k * 4, 19, '*')
    c.box(1, 30, 46, 45, 'K', 'T').rect(2, 31, 45, 33, 't').h_line(2, 45, 34, 'u')
    for x in range(8, 46, 8):
        c.v_line(x, 35, 44, 'u')
    c.rect(4, 36, 43, 40, ink).h_line(4, 43, 41, dark)
    for x in range(8, 42, 10):
        c.rect(x, 37, x + 3, 39, '*')
    for y in range(1, 15):
        d = (14 - y) // 3
        for x in range(d, 48 - d):
            c.dot(x, y, 'K' if x in (d, 47 - d) or y == 1 else ink if (x // 6) % 2 else '*' if y < 11 else 'w')
    for x in range(48):
        c.dot(x, 15 + (1 if x % 6 in (2, 3) else 0), 'K')
    return c


def drum_tower():
    """the tower of the festival: four legs, a deck with a great drum, a small roof, lanterns at its corners; 3 x 5"""
    c = Canvas(48, 80, KIT)
    for x in (6, 38):
        c.box(x, 14, x + 3, 78, 'K', 'T').v_line(x + 1, 15, 77, 't')
    for a, b in ((8, 40), (40, 8)):
        line(c, a, 76, b, 48, 2.4, 'K'), line(c, a, 76, b, 48, 1, 'T')
    c.box(1, 42, 46, 49, 'K', 'r').h_line(2, 45, 43, 'r').h_line(2, 45, 48, 'q')
    for x in range(4, 46, 6):
        c.rect(x, 44, x + 2, 46, '*')
    ellipse(c, 23.5, 31, 11, 10.6, 'K'), ellipse(c, 23.5, 31, 10, 9.6, 'r'), ellipse(c, 23.5, 31, 8, 7.6, 'K'), ellipse(c, 23.5, 31, 7.2, 6.8, 'w'), ellipse(c, 22, 29, 4, 4, '*'), ellipse(c, 23.5, 31, 2, 2, 'T')
    for y in range(2, 17):
        h = 7 + (y - 2) * 1.2
        for x in range(round(23.5 - h), round(23.5 + h) + 1):
            c.dot(x, y, 'K' if abs(x - 23.5) > h - 1 or y in (2, 16) else 'T' if x % 4 == 0 else 't')
    for x in (4, 43):
        c.v_line(x, 17, 19, 'K')
        ellipse(c, x, 23, 3.4, 4, 'K'), ellipse(c, x, 23, 2.4, 3, 'r'), c.v_line(x, 21, 25, '1')
    return c


def coach_stop():
    """a roof of tin on four poles, a bench, a board with the times; 4 x 3"""
    c = Canvas(64, 48, KIT)
    for x in (5, 56):
        c.rect(x, 12, x + 2, 46, 'K').v_line(x + 1, 13, 45, 'v')
    c.box(12, 20, 27, 32, 'K', '*').h_line(14, 25, 22, 'C')
    for y in (25, 27, 29):
        c.h_line(14, 24, y, 'V')
    c.box(30, 32, 53, 37, 'K', 't').h_line(31, 52, 33, 'y').rect(32, 38, 33, 44, 'K').rect(50, 38, 51, 44, 'K')
    for y in range(2, 16):
        for x in range(1, 63):
            c.dot(x, y, 'K' if x in (1, 62) or y in (2, 15) else 'c' if x % 6 < 2 else 'C' if x % 6 == 5 or y > 12 else 'c')
    return c.h_line(2, 61, 3, 'v')


def stone_finger(s_=0):
    """a standing stone with a straw rope round it, 1 x 3"""
    c = Canvas(16, 48, ROCK)
    r = random.Random(s_ + 3)
    for y in range(4 + s_ * 3, 46):
        h = 6 - max(0, 12 + s_ * 3 - y) * .45 + math.sin(y * .5 + s_) * .5
        for x in range(round(7.5 - h), round(7.5 + h) + 1):
            u = (x - 7.5) / max(1, h)
            c.dot(x, y, 'K' if abs(u) > .88 or y in (4 + s_ * 3, 45) else '*' if u < -.5 else 's' if u < -.05 else 't' if u < .5 else 'u')
    for _ in range(9):
        c.dot(r.randrange(4, 11), r.randrange(14, 42), 'v')
    c.h_line(2, 12, 41, 'm').h_line(3, 9, 42, 'M')
    for x in range(1, 15):
        c.dot(x, 21 + (x % 2), 'K').dot(x, 22 + (x % 2), 'a' if x % 3 else 'c').dot(x, 23 + (x % 2), 'K')
    return c


def vent():
    """a hole that breathes steam, 1 x 2"""
    c = Canvas(16, 32, KIT)
    ellipse(c, 8, 27, 6.6, 3.6, 'V'), ellipse(c, 8, 27, 4.6, 2.2, 'K')
    for x, y, r, k in ((8, 21, 3.4, 'v'), (6, 16, 4, 'v'), (9, 11, 4.4, 'w'), (7, 5, 4, 'w')):
        ellipse(c, x, y, r, r * .8, k), ellipse(c, x - 1, y - 1, r * .6, r * .45, '*')
    return c


def rice():
    """four tufts of rice in the water, 1 x 1, leaf bank"""
    c = Canvas(16, 16, LEAF)
    for x, y in ((3, 6), (11, 6), (3, 14), (11, 14)):
        for dx, h, k in ((-2, 3, 'd'), (-1, 5, 'L'), (0, 5, 'l'), (1, 5, 'L'), (2, 3, 'd')):
            c.v_line(x + dx, y - h, y, k)
        c.h_line(x - 2, x + 2, y + 1, 'D')
    return c


def radish():
    """a row of leaves in the earth, 1 x 1"""
    c = Canvas(16, 16, LEAF)
    for x in (4, 12):
        for y in (6, 14):
            c.h_line(x - 3, x + 3, y + 1, 'D')
            for dx, dy, k in ((-3, -2, 'L'), (-2, -3, 'l'), (-1, -1, 'd'), (0, -4, 'l'), (0, -2, 'L'), (1, -1, 'd'), (2, -3, 'L'), (3, -2, 'd'), (-1, -2, 'L'), (1, -3, 'l')):
                c.dot(x + dx, y + dy, k)
    return c


def horn():
    """the FALLEN HORN: a great crooked horn of stone that stands in the ground, 3 x 5"""
    c = Canvas(48, 80, ROCK)
    pts = [(23 - 12 * math.sin(t * 1.7) + 16 * t * t, 74 - 66 * t, 15 * (1 - t) ** .8 + 1.4) for t in [k / 60 for k in range(61)]]
    for x, y, r in pts:
        ellipse(c, x, y, r + 1, (r + 1) * .55, 'K')
    for n, (x, y, r) in enumerate(pts):
        ring = n % 8 == 0
        ellipse(c, x, y, r, r * .5, 'u' if ring else 't')
        ellipse(c, x - r * .25, y, r * .62, r * .42, 't' if ring else 's'), ellipse(c, x - r * .5, y, r * .24, r * .3, 's' if ring else '*')
    ellipse(c, 23, 75, 20, 3.4, 'v'), ellipse(c, 23, 74, 15, 2.4, 'u')
    return c


def old_trunk():
    """a cedar so old that one sees only its foot and the first boughs: 4 x 5"""
    c = plants.shade(Canvas(64, 80, LEAF), 33, 74, 28, 5, False)
    for y in range(14, 77):
        h = 11 + max(0, y - 52) ** 1.5 * .09 + math.sin(y * .3) * .8
        for x in range(round(31.5 - h), round(31.5 + h) + 1):
            u = (x - 31.5) / h
            c.dot(x, y, 'K' if abs(u) > .95 else 'b' if (x * 2 + y // 7) % 7 == 0 else 'o' if u < -.5 else 'e' if u < .3 else 'b')
    for x in (26, 27, 36):
        c.v_line(x, 52, 60, 'K')
    crown = Canvas(64, 80, LEAF)
    plants.tufts(crown, [(32, 10, 9), (18, 13, 9), (46, 13, 9), (9, 21, 7), (55, 21, 7), (30, 20, 9), (20, 26, 7), (43, 27, 7), (8, 30, 5), (56, 31, 5)], 'lLdD', 'D', (26, 14, 30))
    c.paste(crown, 0, 0)
    return c


def straw_bed():
    """a heap of straw with a hollow in it, 2 x 2"""
    c = Canvas(32, 32, KIT)
    ellipse(c, 16, 19, 15, 11, 'K'), ellipse(c, 16, 18.4, 14, 10, 't'), ellipse(c, 16, 17, 12.4, 8.4, 'y'), ellipse(c, 16, 18, 8.6, 5.4, 'T'), ellipse(c, 16, 19.4, 7.6, 4, 't')
    for k in range(40):
        a = k * 2.4
        x, y = 16 + 11.4 * math.cos(a), 18 + 8 * math.sin(a)
        line(c, x, y, x + 2.6 * math.cos(a + 1.4), y + 2 * math.sin(a + 1.4), .7, 'tT1'[k % 3])
    return c


SMALL = {
    'sign': (kit.sign, 'kit', 0), 'bench': (kit.bench, 'kit', 0), 'bush': (plants.bush, 'leaf', 0), 'stone lantern': (stone_lamp, 'rock', 1), 'paper lantern': (snow.lantern, 'kit', 1),
    'broad hero': (hero, 'rock', 1), 'long hero': (lambda: hero(1), 'rock', 1), 'crested hero': (lambda: hero(2), 'rock', 1), 'mask stall': (stall, 'kit', 1), 'sweet stall': (lambda: stall('c', 'C', 'sweets'), 'kit', 1),
    'drum tower': (drum_tower, 'kit', 3), 'coach stop': (coach_stop, 'kit', 1), 'standing stone': (stone_finger, 'rock', 2), 'low standing stone': (lambda: stone_finger(2), 'rock', 2), 'steam vent': (vent, 'kit', 1),
    'radishes': (radish, 'leaf', 0), 'FALLEN HORN': (horn, 'rock', 4), 'old cedar': (old_trunk, 'leaf', 3), 'bed of straw': (straw_bed, 'kit', 0), 'apple tree': (lambda: plants.fruit_tree('p'), 'leaf', 1),
    'scarecrow': (hisui_kit.dummy, 'kit', 1), 'crate': (kit.crate, 'kit', 0), 'cold hearth': (lambda: hisui_kit.camp_fire(False), 'kit', 0), 'CENTER': (kit.centre, 'kit', 1),
}


def put(s, *names):
    for n in names:
        f, bank, over = SMALL[n]
        s.thing(n, [Layer(f(), bank)], over, on=True)


def gates(s, ring=True, walk=True):
    """`red gate` one walks through, 4 x 4 (its two middle columns); `ring gate`, 3 x 3, the way into a court of the clan"""
    if walk:
        s.thing('red gate', [Layer(torii(), 'kit')], 3, open_=[(x, y) for x in (1, 2) for y in range(4)], on=True)
    if ring:
        s.thing('ring gate', [Layer(torii(3, 3), 'kit')], 1, door=(1, 2), on=True)


def houses_(s, *names):
    T = {'farm': ('.dw.', 'thatch', 'straw', {}), 'long farm': ('w.wdw.', 'thatch', 'straw', {}), 'teal house': ('.wdw.', 'tiles', 'teal', {}), 'shop': ('ooDw.', 'tiles', 'teal', {}), 'COMMUNITY CENTER': ('hwhdhwh', 'tiles', 'teal', {'high': 4}),
         'SHRINE': ('hhhdhhh', 'tiles', 'shrine', {'high': 4}), 'small shrine': ('hdh', 'tiles', 'shrine', {})}
    for n in names:
        bays, kind, bank, more = T[n]
        houses.put(s, n, bays, 'thatch' if kind == 'thatch' else 'tiles', bank=bank, **more)
        if bank == 'shrine':                       # its door stays shut: no one goes in to the god
            s.things[n].pop('door', None)


def fall_trees(s, letter, draw, name, leaves=None, theme=None):
    """more trees beside `T`, which is the one that shuts the edges"""
    plants.species(s, letter, draw, 'leaf')


def field(name, theme, tree, general, banks=None, water=True, rocks=True, holds=False):
    s = Paldea('gTileset_Paldea' + name, theme, banks or {}, general)
    land(s, tree, water=water, rocks=rocks, holds=holds)
    return s


def court(s):
    """paving and the way out at a court's S end"""
    if '#' not in s.letters:
        ground(s, '#', 'paving')
    city.put_steps_out(s)

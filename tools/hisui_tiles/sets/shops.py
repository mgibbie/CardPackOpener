"""HisuiShops: the shops of JUBILIFE VILLAGE: the craft works with its forge, the general store, the clothier, the hairdresser, the photo
studio, the trading post. Walls, boards and mats are those of the homes (rooms)."""
import math

import hisui_home as home
from hisui_home import MATS, room
from hisui_inside import CLOTH, GLASS, ball, banked, basket, books, drawers, ellipse, flame, flipped, jar, line, paper, polygon, sheet, shelf, swapped, top


# ---- craft works

def forge():
    """a forge of stone under a hood, 3 x 3: the coals glow, tongs lean beside"""
    c = sheet(3, 3, 'glow')
    polygon(c, ((14, 0), (33, 0), (42, 14), (5, 14)), 'K')
    c.fill(lambda x, y: y <= 13 and abs(x - 23.5) < 8.5 + y * .64, lambda x, y: 'I' if x < 16 + (13 - y) * .3 else 'i').h_line(6, 41, 13, 'j')
    c.box(1, 14, 46, 46, 'K', 'A').h_line(2, 45, 15, 'b')
    for y in range(16, 46):
        for x in range(2, 46):
            row = (y - 16) // 6
            u = (x + row % 2 * 6) % 12
            c.dot(x, y, 'a' if (y - 16) % 6 == 5 or u == 11 else 'b' if (y - 16) % 6 == 0 else 'A')
    c.box(8, 19, 39, 35, 'K', 'k').h_line(8, 39, 36, 'B').h_line(8, 39, 37, 'b').h_line(8, 39, 38, 'K')
    return c


def coals():
    """only what glows in the forge"""
    c = sheet(3, 3, 'glow')
    c.fill(lambda x, y: 10 <= x <= 37 and 29 - 2 * math.sin((x - 10) / 27 * math.pi) <= y <= 34, lambda x, y: '1' if (x * 3 + y * 5) % 11 < 2 else '2' if (x + y * 2) % 7 < 3 else '3' if (x * 2 + y) % 9 else '4')
    for x in (15, 24, 33):
        flame(c, x, 30)
    return c


def anvil():
    c = sheet(1, 2, 'glow')
    c.box(2, 24, 13, 30, 'K', 'c').h_line(3, 12, 25, 'b').box(5, 20, 10, 24, 'K', 'i')
    c.fill(lambda x, y: 14 <= y <= 20 and (0 if y < 17 else 3) <= x <= 15 - (y > 17) * 2, 'K')
    return c.rect(1, 15, 14, 16, 'j').rect(4, 17, 13, 18, 'I').h_line(1, 14, 15, 'j').rect(9, 10, 10, 13, 'c').box(6, 8, 13, 11, 'K', 'I')


def bench():
    """a work bench, 4 x 2: a vice, a half made ball of wood, tools"""
    c = top(sheet(4, 2, 'wood'), 0, 3, 63, 29, 9, 0)
    c.rect(3, 22, 60, 27, 'u')
    for x in (0, 30, 60):
        c.box(x, 21, x + 3, 30, 'K', 'T')
    c.box(7, 5, 15, 13, 'K', 'C').h_line(8, 14, 6, 'c').rect(9, 9, 13, 10, 'K')
    ball(c, 26, 11, 5, 'IHTt', 'K'), c.h_line(22, 30, 11, 'K').rect(25, 10, 27, 12, 'w')
    ball(c, 37, 12, 4.4, 'rrrR', 'K'), c.h_line(33, 41, 13, 'K').rect(34, 14, 40, 15, 'I').dot(37, 13, 'w')
    line(c, 46, 14, 54, 7, 1, 'K'), line(c, 46, 14, 54, 7, .4, 'H'), c.box(52, 4, 58, 8, 'K', 'C').h_line(53, 57, 5, 'c')
    return c.rect(50, 13, 58, 15, 'K').h_line(51, 57, 14, 'v')


def tools():
    """tools on a board at the wall, 3 x 2"""
    c = sheet(3, 2, 'wood')
    c.box(1, 8, 46, 27, 'K', 't').h_line(2, 45, 9, 'T')
    line(c, 8, 24, 8, 13, .6, 'H'), c.box(4, 11, 12, 15, 'K', 'c')
    line(c, 18, 24, 18, 18, .8, 'H'), c.rect(16, 11, 20, 18, 'v').h_line(16, 20, 11, 'w').v_line(20, 12, 18, 'V')
    for d in (-1, 1):
        line(c, 28 + 3 * d, 24, 28 - d, 15, .6, 'v'), line(c, 28 - d, 15, 28 + 2 * d, 11, .6, 'w')
    c.rect(36, 12, 42, 20, 'v').h_line(36, 42, 12, 'w').rect(38, 21, 40, 25, 'H')
    for x in range(36, 43, 2):
        c.dot(x, 20, 't')
    return c


def logs():
    """cut wood, stacked, 2 x 1 and a half"""
    c = sheet(2, 2, 'wood')
    for x, y in ((0, 20), (10, 20), (20, 20), (5, 11), (15, 11), (10, 2)):
        ellipse(c, x + 5.5, y + 5, 5.8, 5.4, 'K'), ellipse(c, x + 5.5, y + 5, 4.8, 4.4, 'H'), ellipse(c, x + 5.5, y + 5, 3, 2.8, 'I'), ellipse(c, x + 5.5, y + 5, 1.2, 1.2, 'T')
    return c


# ---- the store

def goods(kinds, w=2):
    """straw baskets side by side, one tile each, full of something. kinds: letters light, main, dark of what lies in each"""
    c = sheet(w, 1, 'wood')
    for k, t in enumerate(kinds):
        x = k * 16
        basket(c, x, 5, x + 15, 15)
        ellipse(c, x + 7.5, 5.5, 7.6, 3.6, 'K'), ellipse(c, x + 7.5, 5.6, 6.6, 2.7, 'u')
        for a, b in ((3, 5), (7, 3), (11, 5), (5, 6), (9, 6)):
            ellipse(c, x + a + .5, b + .5, 2.6, 2.5, 'K'), ellipse(c, x + a + .5, b + .5, 1.7, 1.6, t[1]), c.dot(x + a, b, t[0]).dot(x + a + 1, b + 1, t[2])
    return c


def scale():
    """a counter with a balance: goods in one pan, a wooden BIDOOF for a weight in the other, 3 x 3"""
    c = sheet(3, 3, 'wood')
    c.paste(home.counter(3), 0, 16)
    c.box(17, 27, 30, 30, 'K', 'y').rect(23, 6, 24, 27, 'y').v_line(22, 6, 27, 'K').v_line(25, 6, 27, 'K')
    line(c, 7, 9, 40, 6, 1.3, 'K'), line(c, 7, 9, 40, 6, .5, 'y'), ellipse(c, 23.5, 5.5, 2.6, 2.6, 'K'), c.rect(23, 5, 24, 6, 'y')
    for x, y in ((7, 10), (40, 7)):
        line(c, x, y, x - 6, y + 13, .4, 'V'), line(c, x, y, x + 6, y + 13, .4, 'V')
    for x, y in ((7, 23), (40, 20)):
        c.fill(lambda a, b: abs(a - x) <= 7.5 - (b - y) and y <= b <= y + 3, 'K').h_line(x - 5, x + 5, y + 1, 'y')
    ball(c, 5, 19, 3.6, 'yyHH', 'K'), ball(c, 10, 20, 3, 'rrRR', 'K')
    # the weight: a round body, two teeth, a tuft
    ellipse(c, 40, 14, 6.4, 5.6, 'K'), ellipse(c, 40, 14, 5.4, 4.6, lambda x, y, d: 'H' if x + y < 0 else 'T'), c.rect(38, 7, 42, 9, 'K').rect(39, 8, 41, 9, 't')
    c.rect(37, 12, 37, 13, 'K').rect(43, 12, 43, 13, 'K').rect(39, 15, 41, 15, 'K').rect(39, 16, 40, 17, '*').v_line(41, 16, 17, 'w').dot(35, 9, 'K').dot(45, 9, 'K')
    return c


def store_shelf(seed):
    """a shelf of jars, boxes and bundles, 2 x 3"""
    import random
    r = random.Random(seed)
    c = sheet(2, 3, 'glass')
    c.box(0, 1, 31, 46, 'K', 'K').rect(1, 2, 30, 4, 'Y').h_line(1, 30, 2, 'y')
    for y in (18, 32, 44):
        x = 3
        while x < 23:
            w = r.choice((6, 7, 8))
            if r.random() < .6:
                jar(c, x, y - 1, 9, min(w, 7), r.choice(('rY', 'yY', 'bB', 'pr', 'gG')))
            else:
                c.box(x, y - 8, x + w - 1, y - 1, 'K', 'r').h_line(x + 1, x + w - 2, y - 7, 'p').v_line(x + w // 2, y - 7, y - 2, 'y')
            x += w + 1
        c.h_line(1, 30, y, 'y').h_line(1, 30, y + 1, 'Y').h_line(1, 30, y + 2, 'K')
    return c.v_line(1, 5, 45, 'y').v_line(2, 5, 45, 'Y').rect(29, 5, 30, 45, 'Y').h_line(0, 31, 46, 'K')


# ---- clothes

def robe(q='rR', sash='s'):
    """a robe on a pole, its sleeves spread, 2 x 2"""
    c = sheet(2, 2, 'cloth')
    c.rect(15, 24, 16, 28, 'K').box(10, 28, 21, 30, 'K', 'S')
    c.h_line(0, 31, 3, 'K').h_line(0, 31, 4, 'S').h_line(0, 31, 5, 'K')
    shape = lambda x, y, g: 5 + g <= y <= 26 - g and abs(x - 15.5) <= 6.8 - g + max(0, y - 16) * .22 or 5 + g <= y <= 18 - g and abs(x - 15.5) <= 14 - g and y <= 18 - g
    c.fill(lambda x, y: shape(x, y, 0), 'K').fill(lambda x, y: shape(x, y, 1), lambda x, y: q[1] if y > 23 or abs(x - 15.5) > 12 or abs(x - 15.5) in (6.5, 7.5) and y > 9 or y == 17 and abs(x - 15.5) > 8 else q[0])
    c.fill(lambda x, y: 6 <= y <= 15 and abs(abs(x - 15.5) - (15 - y) * .42) <= 1, '*').rect(9, 16, 22, 18, sash).h_line(9, 22, 18, 'S')
    for x, y in ((5, 9), (4, 14), (26, 9), (27, 14), (11, 22), (20, 22), (16, 21)):
        c.dot(x, y, sash).dot(x + 1, y, sash)
    return c


def robes():
    """robes hung close together on a pole, 3 x 2"""
    c = sheet(3, 2, 'cloth')
    for x in (1, 44):
        c.rect(x, 4, x + 2, 29, 'K').v_line(x + 1, 5, 28, 'S').h_line(x - 1, x + 3, 30, 'K')
    c.h_line(0, 47, 5, 'K').h_line(0, 47, 6, 's').h_line(0, 47, 7, 'K')
    for k, q in enumerate(('rR', 'gG', 'wv', 'bB', 'oO')):
        x, h = 5 + k * 8, (26, 24, 27, 25, 26)[k]
        c.box(x, 8, x + 7, h, 'K', q[0]).v_line(x + 5, 10, h - 1, q[1]).v_line(x + 6, 9, h - 1, q[1]).h_line(x + 1, x + 6, h - 2, 's' if k % 2 else q[1]).rect(x + 3, 6, x + 4, 8, 'K').v_line(x + 1, 9, 12, '*')
    return c


def cloth_shelf():
    """bolts of cloth on a shelf, 2 x 3"""
    c = sheet(2, 3, 'cloth')
    c.box(0, 1, 31, 46, 'K', 'O').rect(1, 2, 30, 4, 'S').h_line(1, 30, 2, 's')
    for j, y in enumerate((18, 32, 45)):
        for i in range(3):
            q = ('rR', 'bB', 'gG', 'oO', 'wv', 'bB', 'gG', 'rR', 'wv')[j * 3 + i]
            for z in (0, 5):
                x = 3 + i * 9
                c.box(x, y - 6 - z, x + 7, y - 1 - z, 'K', q[0]).h_line(x + 1, x + 6, y - 2 - z, q[1]).dot(x + 2, y - 4 - z, 's').dot(x + 5, y - 4 - z, 's')
        c.h_line(1, 30, y, 's').h_line(1, 30, y + 1, 'K') if y < 45 else None
    return c.v_line(1, 5, 45, 'S').v_line(30, 5, 45, 'S').h_line(0, 31, 46, 'K')


# ---- hair

def tall_mirror():
    """a mirror as tall as a man in a carved frame, a board before it with combs and bottles, 2 x 3; it stands at the wall"""
    c = sheet(2, 3, 'glass')
    c.fill(lambda x, y: 1 <= y <= 36 and abs(x - 15.5) <= 11.5 - max(0, 6 - y) * 1.4, 'K').fill(lambda x, y: 2 <= y <= 36 and abs(x - 15.5) <= 10.5 - max(0, 7 - y) * 1.4, lambda x, y: 'y' if x < 7 or y < 4 else 'Y')
    c.fill(lambda x, y: 6 <= y <= 34 and abs(x - 15.5) <= 7.5 - max(0, 9 - y) * 1.2, 'K').fill(lambda x, y: 7 <= y <= 34 and abs(x - 15.5) <= 6.5 - max(0, 10 - y) * 1.2, lambda x, y: '*' if (x + y) % 17 < 4 else 'a' if x + y < 36 else 'A')
    c.box(1, 34, 30, 45, 'K', 'Y').rect(2, 35, 29, 38, 'y').h_line(1, 30, 39, 'K')
    for x, f in ((4, 'rY'), (22, 'bB')):
        jar(c, x, 37, 8, 5, f)
    return c.h_line(12, 18, 36, 'w').h_line(12, 18, 37, 'K').rect(14, 41, 17, 42, 'y')


def barber_chair():
    """the one chair, 1 x 2, a white cloth over its back"""
    c = sheet(1, 2, 'cloth')
    c.box(2, 3, 13, 18, 'K', 'r').rect(3, 4, 12, 10, 'w').h_line(3, 12, 4, '*').h_line(3, 12, 10, 'v').v_line(12, 11, 17, 'R')
    c.box(1, 16, 14, 24, 'K', 'r').h_line(2, 13, 17, 's').h_line(2, 13, 22, 'R').h_line(2, 13, 23, 'R').rect(6, 24, 9, 28, 'K').box(3, 27, 12, 30, 'K', 'S')
    return c


# ---- the studio

def camera():
    """a camera of wood on three legs, a black cloth behind it, 1 x 2 and a half"""
    c = sheet(1, 3, 'wood')
    for a, b in ((7, 1), (8, 14), (7, 8)):
        line(c, a, 22, b, 45, 1.3, 'K'), line(c, a, 22, b, 44, .4, 'H')
    c.box(1, 7, 14, 21, 'K', 'T').rect(2, 8, 13, 9, 'H').rect(2, 19, 13, 20, 't').rect(3, 2, 12, 7, 'K').h_line(4, 11, 3, 'C').rect(4, 4, 11, 6, 'C')
    ellipse(c, 7.5, 14, 5, 5, 'K'), ellipse(c, 7.5, 14, 4, 4, 'y'), ellipse(c, 7.5, 14, 2.8, 2.8, 'K'), ellipse(c, 7.5, 14, 1.8, 1.8, 'C')
    return c.dot(7, 13, '*')


def backdrop(kind):
    """a painted cloth on a frame, 5 x 3: the great mountain, or the sea"""
    c = sheet(5, 3, 'glass')
    for x in (1, 75):
        c.rect(x, 2, x + 3, 45, 'K').rect(x + 1, 3, x + 2, 44, 'Y')
    c.box(0, 1, 79, 5, 'K', 'Y').h_line(1, 78, 2, 'y').box(3, 5, 76, 42, 'K', 'a')
    if kind == 'mountain':
        peak = lambda x: 9 + abs(x - 40) * .62 + 2 * math.sin(x * .5) + (3 if abs(x - 52) < 5 else 0)
        c.fill(lambda x, y: 4 <= x <= 75 and 6 <= y <= 41 and y >= peak(x), lambda x, y: '*' if y < 19 + 3 * math.sin(x * .8) else 'b' if x < 41 + (y - 10) * .3 else 'B')
        c.fill(lambda x, y: 4 <= x <= 75 and 33 + 1.6 * math.sin(x * .7) <= y <= 41, lambda x, y: 'g' if y < 35 + 1.6 * math.sin(x * .7) else 'G')
        for x, y, n in ((8, 11, 11), (60, 9, 12)):
            c.h_line(x, x + n, y, '*').h_line(x + 2, x + n - 3, y - 1, '*')
    else:
        c.fill(lambda x, y: 4 <= x <= 75 and 23 <= y <= 41, lambda x, y: 'B' if y == 23 else 'A' if (x + y * 6) % 19 < 6 and y % 3 == 0 else 'b')
        ellipse(c, 57, 14, 5.4, 5.4, 'y'), polygon(c, ((4, 30), (17, 33), (28, 42), (4, 42)), 'y')
        c.rect(30, 26, 42, 28, 'K').rect(31, 26, 41, 27, 'Y').v_line(36, 13, 26, 'K').fill(lambda x, y: 14 <= y <= 24 and 37 <= x <= 38 + (y - 14) * .7, 'w')
    return c.h_line(4, 75, 41, 'w').h_line(4, 75, 40, 'v')


def photos():
    """brown photographs in frames on the wall, 2 x 2"""
    c = sheet(2, 2, 'wood')
    for x, y, w, h in ((1, 8, 13, 11), (16, 10, 14, 15), (4, 20, 10, 8)):
        c.box(x, y, x + w, y + h, 'K', 'y').box(x + 2, y + 2, x + w - 2, y + h - 2, 'K', 'I').fill(lambda a, b: x + 3 <= a <= x + w - 3 and y + 3 <= b <= y + h - 3 and b > y + h * .5 + abs(a - x - w / 2) * .6, 'T')
    return c


# ---- the trading post

def satchel_wall():
    """a rack of lost satchels, a label on each, 4 x 3; it stands at the wall"""
    c = sheet(4, 3, 'wood')
    look = (('T', 't'), ('c', 'C'), ('r', 'R'), ('H', 'T'))
    c.box(0, 0, 63, 47, 'K', 'u')
    for j, y in enumerate((14, 30, 46)):
        for i in range(4):
            x, (l, d) = i * 16, look[(i * 3 + j) % 4]
            c.box(x + 2, y - 9, x + 13, y - 1, 'K', l).h_line(x + 3, x + 12, y - 5, d).h_line(x + 3, x + 12, y - 2, d).h_line(x + 5, x + 10, y - 10, 'K').h_line(x + 6, x + 9, y - 11, 'K').rect(x + 6, y - 6, x + 7, y - 4, 'y')
            c.rect(x + 9, y - 4, x + 14, y, 'K').rect(x + 10, y - 3, x + 13, y - 1, '*').h_line(x + 11, x + 12, y - 2, 'r')
        c.h_line(0, 63, y, 'H').h_line(0, 63, (y + 1) % 48, 'K')
    return c.h_line(0, 63, 0, 'K').v_line(0, 0, 47, 'K').v_line(63, 0, 47, 'K')


def treasures():
    """a counter with a cloth and rare things on it: a stone of fire, a scale, a bright coat of metal, 3 x 2"""
    c = home.counter(3)
    c.rect(4, 5, 43, 14, 'K').rect(5, 6, 42, 13, 'R').h_line(5, 42, 6, 'r')
    ball(c, 10, 9, 3.4, 'yyrr', 'K'), polygon(c, ((18, 4), (22, 9), (18, 13), (14, 9)), 'K'), polygon(c, ((18, 6), (20.5, 9), (18, 11.5), (15.5, 9)), lambda x, y: '*' if x < 18 else 'c')
    ellipse(c, 27, 9, 4, 3.6, 'K'), ellipse(c, 27, 9, 3, 2.6, lambda x, y, d: 'c' if (x + y) % 2 else 'w'), c.box(33, 5, 40, 12, 'K', 'v').h_line(34, 39, 6, '*').v_line(39, 7, 11, 'V')
    return c


def make(general):
    s = room('Shops', without=('cloth2', 'cloth3'))
    A, P = ['plaster', 'planks'], ['plaster']
    home.common(s, homes=False)
    s.put('counter', home.counter(3), P, 0)
    s.put('forge', [forge(), coals()], ['planks', 'plaster'], 2, note='it stands at the wall; its coals glow and will move')
    s.put('anvil', anvil(), P, 0, over=1)
    s.put('work bench', bench(), P, 0, note='one works here')
    s.put('tools on the wall', tools(), ['planks'], 2)
    s.put('logs', logs(), P, 0, over=1)
    s.put('baskets of red and yellow fruit', goods(('*rR', 'IyT')), P, 0)
    s.put('baskets of roots and nuts', goods(('IHT', 'HTt')), P, 0)
    s.put('baskets of blue fruit and salt', goods(('vcC', '*wv')), P, 0)
    s.put('counter with a scale', scale(), P, 0, over=1, note='a wooden BIDOOF is the weight')
    s.put('shelf of goods', store_shelf(4), A, 2)
    s.put('second shelf of goods', flipped(store_shelf(4)), A, 2)
    s.put('red robe on a pole', robe('rR'), P, 0, over=1)
    s.put('blue robe on a pole', robe('bB'), P, 0, over=1)
    s.put('green robe on a pole', robe('gG'), P, 0, over=1)
    s.put('robes in a row', robes(), P, 0, over=1)
    s.put('shelf of cloth', cloth_shelf(), P, 2)
    s.put('tall mirror', tall_mirror(), A, 2)
    s.put('chair of the hairdresser', barber_chair(), P, 0, over=1)
    s.put('camera on three legs', camera(), P, 0, over=1)
    s.put('painted mountain', backdrop('mountain'), A, 2, note='it stands at the wall: a picture on cloth')
    s.put('painted coast', backdrop('coast'), A, 2, note='a picture on cloth')
    s.put('photographs', photos(), A, 2)
    s.put('rack of lost satchels', satchel_wall(), A, 2)
    s.put('counter with rare things', treasures(), P, 0)
    return s, 'the shops of JUBILIFE VILLAGE'

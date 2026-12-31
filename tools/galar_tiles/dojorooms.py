"""GalarDojorooms: behind the MASTER DOJO's cloth doors: a tiled kitchen with a pot as big as a bath, and a room of straw mats in two rows."""
import math

from dojo import ROOM, THINGS, beam_top, cloth_door, panel_low, post
from galar_inside import cut, dark, ellipse, hall, line, oval, polygon

STRAW = 'K 3c3040 s e0d8a0 t ccc084 u a89c60 g 6c9468 G 4c7450'
COOK = 'K 383848 * ffffff a f0f0ea b d4dadc c a8b4c0 d 788898 e 525e74 t 9cccc4 T 6ca0a0 r e46c4c R a43c38 y fcd860 o f09c3c w d09860 m 8c5838'


# ---- the kitchen

def tile_top(x, y):
    return 'Kdc**'[y] if y < 5 else tiles(x, y)


def tiles(x, y):
    return 'b' if x % 8 == 7 or y % 8 == 7 else '*' if (x % 8, y % 8) == (1, 1) else 'a'


def tile_low(x, y):
    if y < 4:
        return 'KtTK'[y] if y != 1 else 't'
    if y > 12:
        return 'deK'[y - 13]
    return 'c' if x % 8 == 7 else 'a' if x % 8 == 0 else 'b'


def checks(x, y):
    """floor of large tiles in two quiet greens"""
    if x % 16 == 15 or y % 16 == 15:
        return 'T'
    return '*' if (x, y) == (1, 1) else 't' if (x + y) % 32 != 6 else 't'


def pot(s):
    """THE pot: six wide and five high, a rim like a bath's, the soup gold and steaming, the fire red under it"""
    c = s.paper(6, 6, 'cook')
    ellipse(c, 47.5, 84, 46, 11, 'e'), ellipse(c, 47.5, 83, 44, 9.6, 'K')           # the ring of stones with the fire
    for k in range(13):
        a = k * math.pi / 12
        x, y = 47.5 + 43 * math.cos(a), 82 + 9.5 * math.sin(a)
        ellipse(c, x, y, 6.4, 5, 'K'), ellipse(c, x, y, 5.4, 4, lambda u, v, d: 'b' if u + v < -1 else 'c' if u + v < 3 else 'd')
    c.fill(lambda x, y: 32 <= y <= 80 and abs(x - 47.5) <= 41 * math.sqrt(max(0, 1 - ((y - 32) / 52) ** 2.6)), 'K')

    def body(x, y):
        u = (x - 47.5) / 41 + (y - 32) / 150
        return 'c' if u < -.84 else '*' if u < -.74 else 'c' if u < -.5 else 'd' if u < .45 else 'e'
    c.fill(lambda x, y: 34 <= y <= 78 and abs(x - 47.5) <= 39.6 * math.sqrt(max(0, 1 - ((y - 32) / 50) ** 2.6)), body)
    for x in range(14, 82):                                                 # flames lick up the belly
        h = 7 + 5 * math.sin(x * .55) + 3 * math.sin(x * 1.3 + 1) - ((x - 47.5) / 20) ** 2
        for y in range(int(80 - h), 81):
            if h > 1:
                c.dot(x, y, 'R' if y < 82 - h else 'r' if y < 84 - h else 'o' if y < 87 - h else 'y')
    for x in (0, 84):                                                        # two ears
        ellipse(c, x + 6, 42, 6, 7, 'K'), ellipse(c, x + 6, 42, 5, 6, 'c'), ellipse(c, x + 6, 42, 2.6, 3.4, 'K')
    ellipse(c, 47.5, 29, 46, 17, 'K'), ellipse(c, 47.5, 28.5, 45, 16, 'c'), ellipse(c, 46.5, 27.8, 43.6, 15, 'b'), ellipse(c, 47.5, 29.5, 41, 13.6, 'K')
    ellipse(c, 47.5, 31, 39.4, 11.8, 'o')
    ellipse(c, 47.5, 30.4, 38, 10.6, lambda u, v, d: 'y' if d < .82 and not .55 < d < .66 else 'o')
    for x, y, a, r in ((26, 30, 'r', 4), (39, 25, 't', 3), (56, 27, 'r', 3), (67, 32, 'w', 4), (47, 34, 'T', 3), (34, 35, 'w', 3), (59, 36, 't', 3)):
        ellipse(c, x, y, r + 1, r * .7 + .6, 'R' if a == 'r' else 'm' if a == 'w' else 'T'), ellipse(c, x - .4, y - .5, r, r * .6, a), c.dot(x - 1, y - 1, '*')
    line(c, 74, 30, 90, 3, 2.4, 'K'), line(c, 74, 30, 90, 3, 1.3, 'w')               # a ladle like an oar
    for x, y in ((22, 12), (44, 8), (62, 13)):                                 # steam
        for k in range(14):
            c.dot(round(x + 2.4 * math.sin(k / 2.2)), y - k + 4, 'a' if k < 11 else 'b').dot(round(x + 1 + 2.4 * math.sin(k / 2.2)), y - k + 4, '*' if k < 9 else 'b')
    return c


def stool(s):
    """steps to look into the pot, one wide and two high"""
    c = s.paper(1, 2, 'cook')
    c.box(2, 4, 13, 9, 'K', 'w').h_line(3, 12, 5, 'y').box(2, 9, 13, 17, 'K', 'm').box(1, 17, 14, 22, 'K', 'w').h_line(2, 13, 18, 'y')
    return c.box(1, 22, 14, 30, 'K', 'm')


def worktop(s, kind):
    """against the wall, 3 x 3: cupboards above, a top with its things, doors below"""
    c = s.paper(3, 3, 'cook')
    if kind == 'sink':
        c.box(4, 2, 43, 18, 'K', 'w').box(7, 5, 40, 16, 'K', 't').fill(lambda x, y: 8 <= x <= 39 and 6 <= y <= 15 and (x + y) % 17 in (0, 1, 2), '*').v_line(23, 5, 16, 'm').v_line(24, 5, 16, 'K')
    else:
        c.box(1, 1, 46, 14, 'K', 'w').h_line(2, 45, 2, 'y')
        for x in (3, 25):
            c.box(x, 4, x + 19, 12, 'm', 'w').dot(x + (17 if x == 3 else 2), 8, 'K')
        for k, x in enumerate((6, 15, 24, 34)):                               # pans on hooks
            ellipse(c, x + 1, 21, 4, 4, 'K'), ellipse(c, x + 1, 21, 3, 3, 'cde'[k % 3]), c.v_line(x + 1, 14, 17, 'K')
    c.box(0, 27, 47, 33, 'K', 'a').h_line(1, 46, 28, '*').h_line(1, 46, 32, 'c').box(0, 33, 47, 46, 'K', 'w')
    for x in (2, 17, 32):
        c.box(x, 35, x + 13, 44, 'm', 'w').h_line(x + 1, x + 12, 36, 'y').rect(x + 5, 38, x + 8, 38, 'K')
    if kind == 'sink':
        c.box(12, 28, 35, 32, 'K', 'd').h_line(13, 34, 31, 't').v_line(23, 20, 28, 'K').rect(24, 20, 25, 28, 'c').h_line(22, 26, 20, 'K').h_line(17, 23, 21, 'c').h_line(17, 23, 20, 'K').v_line(17, 21, 24, 'd')
        c.box(3, 24, 9, 29, 'K', '*').h_line(4, 8, 26, 'c').h_line(4, 8, 24, 'b')
    else:
        c.box(5, 25, 20, 30, 'K', 'w').h_line(6, 19, 26, 'y').art(7, 22, [' KoK KoK ', 'KooKKooK ', ' KKK KKK '])
        c.art(29, 20, ['  KK    ', ' KttK   ', ' KttK KK', 'KtttTKrK', 'KtttTKrK', 'KttTTKRK', ' KKKK KK'])
    return c


def stove(s):
    """an iron stove with four plates and a hood, 3 x 3"""
    c = s.paper(3, 3, 'cook')
    polygon(c, [(12, 0), (35, 0), (45, 15), (2, 15)], 'K'), polygon(c, [(13, 0), (34, 0), (43, 14), (4, 14)], 'c')
    c.fill(lambda x, y: y < 15 and c.get(x, y) == c.letters['c'] and x > 30 + y * .5, 'd').rect(3, 13, 44, 15, 'b').h_line(2, 45, 16, 'K')
    c.box(0, 27, 47, 33, 'K', 'e').h_line(1, 46, 28, 'd').box(0, 33, 47, 46, 'K', 'd').h_line(1, 46, 34, 'c')
    for x in (3, 26):
        c.box(x, 37, x + 18, 45, 'K', 'e').rect(x + 3, 40, x + 15, 42, 'r').h_line(x + 3, x + 15, 41, 'o')
    for x in (5, 14, 28, 38):
        c.dot(x, 35, '*').dot(x + 1, 35, 'e')
    c.box(5, 19, 19, 29, 'K', 'r').h_line(6, 18, 20, 'o').h_line(6, 18, 28, 'R').rect(3, 18, 21, 19, 'K').h_line(4, 20, 18, 'b').h_line(10, 14, 16, 'K')
    return c.box(28, 23, 42, 29, 'K', 'c').h_line(29, 41, 24, '*').rect(43, 24, 46, 25, 'K')


def cold_box(s):
    c = s.paper(2, 4, 'cook')
    c.box(1, 6, 30, 62, 'K', 'a').v_line(2, 7, 61, '*').v_line(29, 7, 61, 'c').v_line(28, 7, 61, 'b').h_line(1, 30, 26, 'K').h_line(2, 29, 27, '*').rect(4, 17, 5, 23, 'd').rect(4, 30, 5, 40, 'd').h_line(2, 29, 60, 'c').h_line(2, 29, 61, 'd')
    c.box(12, 11, 18, 17, 'K', 'y').box(20, 13, 26, 20, 'K', 't').dot(15, 10, 'r').dot(23, 12, 'r')
    return c.box(13, 34, 24, 46, 'K', '*').h_line(15, 22, 37, 'r').h_line(15, 21, 40, 'd').h_line(15, 22, 43, 'd').dot(18, 33, 'r')


def table(s):
    """a long table laid for many: four wide, three high"""
    c = s.paper(4, 3, 'cook')
    c.box(0, 4, 63, 33, 'K', 'w').h_line(1, 62, 5, 'y').h_line(1, 62, 32, 'm').rect(1, 34, 62, 37, 'm').h_line(0, 63, 38, 'K')
    for x in (3, 56):
        c.box(x, 38, x + 4, 46, 'K', 'm')
    for y in (15, 24):
        c.h_line(2, 61, y, 'm')
    for k in range(4):
        for y in (7, 23):
            c.art(4 + k * 15, y, ['  KKKKKK  ', ' K******K ', 'K*KooooKbK', 'KbKyyyoKcK', ' KcKKKKcK ', '  KKKKKK  '])
    return c.art(27, 13, ['    KK     ', '  KKKKKK   ', ' KaaaaabK  ', 'KKKKKKKKKK ', 'KrrrrrrrRK ', ' KrrrrrRK  ', '  KKKKKK   '])


def sacks(s):
    c = s.paper(2, 2, 'cook')
    for x, y in ((1, 11), (15, 13), (8, 1)):
        c.fill(oval(x + 7.5, y + 9.5, 7.5, 8), 'K').fill(oval(x + 7.5, y + 9.5, 6.4, 7), 'a').fill(lambda a, b: oval(x + 7.5, y + 9.5, 6.4, 7)(a, b) and a - x + (b - y) * .6 > 15, 'b')
        c.rect(x + 5, y, x + 10, y + 2, 'K').rect(x + 6, y, x + 9, y + 1, 'b').h_line(x + 5, x + 10, y + 3, 'r')
        c.rect(x + 5, y + 8, x + 10, y + 12, 'w')
    return c


# ---- the room of mats

def straw(x, y):
    """a straw mat on every tile, its cloth hem along the top and the bottom"""
    if y in (0, 15):
        return 'G' if y else 'g'
    return 'u' if x == 15 else 't' if y % 3 == 0 and (x + y * 2) % 8 < 6 else 's'


def futon(s, k):
    """a mattress on the floor with its blanket thrown back, one wide and two high"""
    a, b = (('b', 'B'), ('r', 'R'))[k]
    c = s.paper(1, 2, 'things')
    c.box(1, 1, 14, 30, 'K', 'w').v_line(13, 2, 29, 'v').box(3, 3, 12, 8, 'K', '*').h_line(4, 11, 7, 'v')
    c.box(1, 11, 14, 30, 'K', a).rect(2, 12, 13, 14, '*').h_line(2, 13, 15, b).v_line(13, 16, 29, b).h_line(2, 13, 29, b)
    for x, y in ((4, 19), (9, 19), (6, 24), (11, 24)):
        c.dot(x, y, '*').dot(x + 1, y, '*')
    return c


def cubbies(s):
    """where twenty students keep their things: four wide, four high"""
    c = s.paper(4, 4, 'things')
    c.box(0, 4, 63, 62, 'K', 'm').h_line(1, 62, 5, 'y')
    for j in range(3):
        for k in range(4):
            x, y = 3 + k * 15, 8 + j * 17
            c.box(x, y, x + 12, y + 13, 'K', 'o')
            n = (j * 4 + k) % 5
            if n == 0:
                c.box(x + 2, y + 6, x + 10, y + 13, 'K', 'b').h_line(x + 3, x + 9, y + 7, '*')
            elif n == 1:
                for q in range(3):
                    c.box(x + 1, y + 10 - q * 3, x + 11, y + 13 - q * 3, 'K', 'wrg'[q])
            elif n == 2:
                c.fill(oval(x + 6, y + 9, 4.5, 4.2), 'K').fill(oval(x + 6, y + 9, 3.5, 3.2), 'r').fill(lambda a, b: oval(x + 6, y + 9, 3.5, 3.2)(a, b) and b > y + 9, 'w').h_line(x + 2, x + 9, y + 9, 'K')
            elif n == 3:
                c.box(x + 2, y + 3, x + 6, y + 13, 'K', 'y').box(x + 7, y + 5, x + 10, y + 13, 'K', 'g')
    return c.h_line(1, 62, 61, 'o')


def night_window(s):
    """a round window with a cross of wood and the sky, three wide"""
    c = s.paper(3, 3, 'things')
    ellipse(c, 23.5, 21, 17, 16, 'K'), ellipse(c, 23.5, 21, 16, 15, 'm'), ellipse(c, 23.5, 21, 14, 13, 'K')
    ellipse(c, 23.5, 21, 13, 12, lambda x, y, d: '*' if oval(-3, -2, 6, 2)(x, y) or oval(5, 1, 6, 1.8)(x, y) else 'g' if y > 7 + math.sin(x / 3) else 'b')
    return c.rect(23, 9, 24, 33, 'o').rect(11, 21, 36, 22, 'o')


NOTES = """GalarDojorooms: the MASTER DOJO's kitchen and its sleeping room, two looks. Sheet ["hoenn","GalarDojorooms","Building"]. Every wall is THREE rows high (y 0 to 2).
Kitchen: A tiled wall, k tiled floor, 'kitchen mat'; 'great pot' 6x6 needs a free place, 'steps' beside it, worktops, stove, sink and cold box against the wall.
Sleeping room: W the hall's wall, t straw floor; 'blue mat' and 'red mat' 1x2 in two rows (they are solid), 'shelves of the students' 4x4, 'round window' 3x3, 'mat', 'door with a cloth' (in the kitchen 'kitchen door')."""


def make(general):
    del general
    s = hall('Dojorooms', {'room': ROOM, 'things': THINGS, 'cook': COOK, 'straw': STRAW})
    s.wall('straw', 'W', 'plaster between posts, panels below', 'room', beam_top, post, panel_low)
    s.floor('straw', 't', 'floor of straw', 'straw', straw, dark('st tu ut gG'))
    s.wall('kitchen', 'A', 'white tiles, a green line', 'cook', tile_top, tiles, tile_low)
    s.floor('kitchen', 'k', 'floor of green tiles', 'cook', checks, dark('tT *t Td'))
    s.put('kitchen mat', _mat(s), ['kitchen'], solid=[[0, 0]], doors=[[0, 0], [1, 0]], way={(0, 0): 0x65, (1, 0): 0x65}, elevation=0)
    s.put('great pot', pot(s), ['kitchen'], over=1)
    s.put('steps', stool(s), ['kitchen'])
    s.put('sink', worktop(s, 'sink'), ['kitchen'], rows=['mid', 'low', 'floor'])
    s.put('worktop', worktop(s, 'pans'), ['kitchen'], rows=['mid', 'low', 'floor'])
    s.put('stove', stove(s), ['kitchen'], rows=['mid', 'low', 'floor'])
    s.put('cold box', cold_box(s), ['kitchen'], wall=3)
    s.put('long table', table(s), ['kitchen'])
    s.put('sacks', sacks(s), ['kitchen'])
    s.put('blue mat', futon(s, 0), ['straw'])
    s.put('red mat', futon(s, 1), ['straw'])
    s.put('shelves of the students', cubbies(s), ['straw'], wall=3)
    s.put('round window', night_window(s), ['straw'], wall=3)
    s.mat('things', 'K', 'y', 'R', 'r', 'straw')
    cloth_door(s, 'kitchen', 'kitchen door')
    cloth_door(s, 'straw')
    return s, NOTES


def _mat(s):
    c = s.paper(2, 1, 'cook')
    return c.box(0, 0, 31, 15, 'K', 'y').rect(3, 3, 28, 12, 'r').fill(lambda x, y: 4 <= x <= 27 and y in (6, 10) and x % 4 in (0, 3), 'R')

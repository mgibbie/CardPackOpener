"""GalarDojo: the MASTER DOJO inside: a long hall of wood and plaster with a blue court between yellow pillars, scrolls and paper doors, two back
doors that can be barred, the machine with the great funnel, a drinks machine. Its kitchen and its sleeping room are GalarDojorooms."""
import math

from galar_inside import WAY, dark, doorway, ellipse, hall, line, oval, polygon

ROOM = 'K 40303c * fffaee a f4ead0 b dccba6 w dc9c5c m b4703c d 844a30 D 5a3430 l ecc484 f dcac6c n c08e54 B 4884c4 C 74acdc E 34609c y f8cc4c'
THINGS = 'K 3c3040 * ffffff w ece6da v b8b0b0 u 807c8c r e0584c R a03440 y f8d050 Y cc8c38 o 9c5c30 b 60a8dc B 38689c g 70b464 G 3c7450 m d8a068'


# ---- the hall

def beam_top(x, y):
    return 'KwwmmmdK'[y] if y < 8 else 'D' if y < 9 else post(x, y)


def post(x, y):
    """plaster between thin posts"""
    return 'b' if y < 0 else 'dwm'[x] if x < 3 else 'b' if x == 3 else 'a'


def panel_low(x, y):
    if y < 3:
        return ('K', 'w', 'm')[y]
    if y > 13:
        return 'DK'[y - 14]
    return 'D' if x % 8 == 7 else 'w' if x % 8 == 0 else 'd' if y > 11 else 'm'


def court(x, y, d, near):
    """blue boards inside a white line, one tile from the rim"""
    if d < 2:
        return 'K' if d == 0 else 'E'
    if 9 <= d <= 11:
        return '*'
    v = y % 8
    return 'E' if v == 7 and (x + (y // 8) * 9) % 16 != 2 else 'C' if v == 0 and (x + (y // 8) * 5) % 16 < 7 else 'B'


def court_floor(x, y):
    return court(x % 16, y % 16, 99, 255)


def boards(x, y):
    """long pale boards; only one in four ends in this tile"""
    if y % 5 == 4 and y < 15 or y == 15:
        return 'n'
    return 'n' if x == 11 and 5 <= y < 9 else 'l' if y == 0 and 2 < x < 9 or y == 10 and x > 9 else 'f'


def half_end(s, low):
    """where that line meets the white one at the far or the near side"""
    c = s.paper(2, 1, 'room')
    d = (lambda y: 15 - y) if low else (lambda y: y)
    return c.fill(lambda x, y: True, lambda x, y: '*' if 14 <= x <= 16 and d(y) > 9 else court(x % 16, y, d(y), 255))


def ring(s):
    """the round mark in the middle of the court, 6 x 4, with the line that halves it"""
    c = s.paper(6, 4, 'room')

    def colour(x, y):
        d = math.hypot((x - 47.5) / 46, (y - 31.5) / 30.5)
        if d <= 1 and d > .93:
            return '*'
        if d <= .34:
            return '*' if d > .24 else 'y' if d > .12 else '*'
        return '*' if abs(x - 47.5) < 1.6 and d > .34 else court_floor(x, y)
    return c.fill(lambda x, y: True, colour)


def half(s):
    """the line that halves the court, one tile"""
    c = s.paper(2, 1, 'room')
    return c.fill(lambda x, y: True, lambda x, y: '*' if x in (15, 16, 14) else court_floor(x, y))


def pillar(s):
    """a yellow lacquered pillar on a round stone, one wide and four high"""
    c = s.paper(1, 4, 'things')
    ellipse(c, 7.5, 58, 7.5, 5, 'K'), ellipse(c, 7.5, 57, 6.6, 4, 'v'), ellipse(c, 6.5, 56, 5, 3, 'w')
    c.rect(3, 3, 12, 56, 'y').v_line(2, 2, 56, 'K').v_line(13, 2, 56, 'K').v_line(4, 3, 56, '*').rect(10, 3, 12, 56, 'Y').h_line(3, 12, 57, 'K')
    for y in (8, 46):
        c.rect(3, y, 12, y + 4, 'r').rect(10, y, 12, y + 4, 'R').h_line(3, 12, y - 1, 'K').h_line(3, 12, y + 5, 'K')
    return c.box(0, 0, 15, 4, 'K', 'o').h_line(1, 14, 1, 'm')


def brush(c, x, y, seed):
    """strokes of a broad brush: no writing anybody could read"""
    for k in range(3):
        a = (seed * 7 + k * 5) % 5
        line(c, x + a, y + k * 8 + 1, x + 9 - a // 2, y + k * 8 + (seed + k) % 3, 1.2, 'K')
        line(c, x + 3 + a, y + k * 8, x + 4 + (seed + k) % 4, y + k * 8 + 6, 1, 'K')


def scroll(s, k):
    c = s.paper(1, 3, 'things')
    c.box(1, 9, 14, 43, 'K', 'rgB'[k]).rect(3, 12, 12, 40, 'w').v_line(12, 12, 40, 'v')
    if k == 0:
        brush(c, 3, 14, 1)
    elif k == 1:                                                           # a mountain and the sun
        c.fill(lambda x, y: 3 <= x <= 12 and y < 38 and y > 24 + abs(x - 7) * 2, 'u').fill(oval(9.5, 17.5, 2.6, 2.6), 'r')
    else:
        brush(c, 3, 14, 4)
    return c.box(0, 7, 15, 10, 'K', 'm').box(0, 42, 15, 45, 'K', 'm')


def paper_doors(s):
    """four wide: sliding doors of paper"""
    c = s.paper(4, 3, 'room')
    c.box(0, 9, 63, 47, 'K', 'm').rect(1, 10, 62, 11, 'w')
    for x in (2, 17, 32, 47):
        c.box(x, 13, x + 14, 46, 'K', 'd').rect(x + 2, 15, x + 12, 36, '*').rect(x + 2, 38, x + 12, 44, 'w').h_line(x + 2, x + 12, 44, 'm')
        for v in (x + 5, x + 9):
            c.v_line(v, 15, 36, 'b')
        for h in (20, 26, 31):
            c.h_line(x + 2, x + 12, h, 'b')
    return c


def back_door(s, barred):
    """a double door of planks under a small roof; `barred`: a beam lies across it"""
    c = doorway(s.paper(3, 3, 'room'), ('w', 'm', 'd'), hole='D', x0=5, x1=42)
    if not barred:
        return c.fill(lambda x, y: 12 <= x <= 35 and y > 36, 'C').fill(lambda x, y: 12 <= x <= 35 and 36 < y < 39, '*')      # daylight on the sill
    for x in (11, 24):
        c.box(x, 9, x + 12, 47, 'K', 'm')
        for v in range(x + 3, x + 12, 3):
            c.v_line(v, 10, 46, 'd')
        c.v_line(x + 1, 10, 46, 'w')
    c.box(3, 24, 44, 32, 'K', 'l').h_line(4, 43, 25, '*').h_line(4, 43, 31, 'n')
    for x in (6, 37):
        c.box(x, 21, x + 4, 35, 'K', 'E').v_line(x + 1, 22, 34, 'C')
    return c


def side_door(s):
    """the way to the kitchen and to the sleeping room: a cloth in two halves hangs in it"""
    c = doorway(s.paper(3, 3, 'room'), ('w', 'm', 'd'), hole='D', x0=5, x1=42)
    for a, b in ((11, 22), (24, 35)):
        c.rect(a, 9, b, 27 - (a > 20), 'B').v_line(a, 9, 27, 'C').h_line(a, b, 27, 'E').v_line(b, 9, 27, 'E')
    c.fill(oval(23, 17, 6, 6), '*').fill(oval(23, 17, 4, 4), 'B').v_line(23, 9, 28, 'D')
    return c


def funnel_machine(s):
    """HYDE's machine that makes one thing of four: a round blue boiler, a great open funnel, four lamps, a tray; three wide, four high"""
    c = s.paper(3, 4, 'things')
    ellipse(c, 23.5, 60, 22, 3.6, 'u')
    c.fill(lambda x, y: 26 <= y <= 60 and abs(x - 23.5) <= 19 + 2 * math.sin((y - 26) / 34 * math.pi), 'K')

    def body(x, y):
        u = (x - 23.5) / 20
        return 'w' if u < -.72 else 'b' if u < .3 else 'B'
    c.fill(lambda x, y: 27 <= y <= 59 and abs(x - 23.5) <= 18 + 2 * math.sin((y - 26) / 34 * math.pi), body)
    polygon(c, [(1, 5), (46, 5), (33, 27), (14, 27)], 'K'), polygon(c, [(4, 7), (43, 7), (32, 26), (15, 26)], 'y')
    c.fill(lambda x, y: c.get(x, y) == c.letters['y'] and x > 30 - (y - 7) * .1, 'Y')
    ellipse(c, 23.5, 6, 23, 5.4, 'K'), ellipse(c, 23.5, 6, 21.6, 4.2, 'y'), ellipse(c, 23.5, 6.6, 18, 2.8, 'K')
    c.rect(12, 27, 35, 30, 'v').h_line(12, 35, 27, 'K').h_line(12, 35, 30, 'K').h_line(12, 24, 28, '*')
    for k, a in enumerate('rygb'):
        ellipse(c, 11.5 + k * 8, 36.5, 3.2, 3.2, 'K'), ellipse(c, 11.5 + k * 8, 36.5, 2.2, 2.2, a), c.dot(10 + k * 8, 35, '*')
    c.box(12, 43, 35, 55, 'K', 'u').box(14, 45, 33, 53, 'K', 'K').rect(15, 50, 32, 53, 'v').h_line(15, 32, 50, '*')
    ellipse(c, 23, 49, 3, 3, 'R'), ellipse(c, 23, 48.6, 2.2, 2.2, 'r')
    c.v_line(43, 30, 44, 'K').rect(44, 32, 45, 44, 'u').v_line(46, 30, 44, 'K')                # the lever
    ellipse(c, 44.5, 30, 2.9, 2.9, 'K'), ellipse(c, 44.5, 30, 1.9, 1.9, 'r')
    return c


def drinks(s):
    """two wide, three high"""
    c = s.paper(2, 3, 'things')
    c.box(1, 1, 30, 46, 'K', 'r').v_line(2, 2, 44, 'y').v_line(29, 2, 45, 'R').v_line(28, 2, 45, 'R').h_line(2, 28, 2, 'y').box(4, 5, 22, 29, 'K', 'w')
    for j, y in enumerate((7, 15)):
        for k in range(4):
            a = 'bgyrybgr'[j * 4 + k]
            c.box(6 + k * 4, y, 8 + k * 4, y + 6, 'K', a).dot(7 + k * 4, y + 1, '*')
        c.h_line(5, 21, y + 7, 'v')
    c.rect(5, 24, 21, 28, 'b').h_line(6, 12, 25, '*').box(24, 8, 27, 16, 'K', 'u').dot(25, 10, 'g').dot(25, 13, 'y')
    return c.box(5, 33, 22, 40, 'K', 'K').rect(6, 38, 21, 39, 'u').h_line(2, 29, 45, 'R')


def upgrades(s):
    """the board on which the dojo's upgrades hang: wooden tags in rows, some turned to their red side"""
    c = s.paper(4, 2, 'things')
    c.box(0, 1, 63, 28, 'K', 'o').rect(2, 3, 61, 26, 'Y')
    for j in range(2):
        c.h_line(3, 60, 4 + j * 12, 'o')
        for k in range(8):
            red = (j, k) in ((0, 0), (0, 1), (0, 2), (1, 0))
            c.box(4 + k * 7, 4 + j * 12, 9 + k * 7, 13 + j * 12, 'K', 'r' if red else 'w').v_line(7 + k * 7, 6 + j * 12, 11 + j * 12, 'y' if red else 'u').dot(6 + k * 7, 8 + j * 12, 'y' if red else 'u')
    return c


def drum(s):
    """the big drum on its frame, three wide and three high"""
    c = s.paper(3, 3, 'things')
    for x in (4, 38):
        c.box(x, 12, x + 5, 46, 'K', 'o').v_line(x + 1, 13, 45, 'm')
    c.box(1, 41, 46, 46, 'K', 'o').h_line(2, 45, 42, 'm')
    ellipse(c, 23.5, 21, 20, 20, 'K'), ellipse(c, 23.5, 21, 19, 19, 'R'), ellipse(c, 23, 20.5, 17.6, 17.6, 'r'), ellipse(c, 23.5, 21, 15.6, 15.6, 'K'), ellipse(c, 23.5, 21, 14.6, 14.6, 'w')
    c.fill(lambda x, y: oval(23.5, 21, 14.6, 14.6)(x, y) and not oval(21.5, 19, 14.6, 14.6)(x, y), 'v')
    for k in range(3):                                                    # three drops that chase each other
        a = k * 2.094 - .6
        ellipse(c, 23.5 + 5.4 * math.cos(a), 21 + 5.4 * math.sin(a), 3.6, 3.6, 'K')
        line(c, 23.5 + 8 * math.cos(a + .3), 21 + 8 * math.sin(a + .3), 23.5 + 9 * math.cos(a + 1), 21 + 9 * math.sin(a + 1), 1, 'K')
    for k in range(16):
        a = k * math.pi / 8
        c.dot(round(23.5 + 17 * math.cos(a)), round(21 + 17 * math.sin(a)), 'y')
    return c


def dummy(s):
    """a post with arms to strike at, one wide and three high"""
    c = s.paper(1, 3, 'things')
    ellipse(c, 7.5, 43, 7, 3.6, 'K'), ellipse(c, 7.5, 42, 6, 2.6, 'o')
    c.box(4, 5, 11, 42, 'K', 'm').v_line(5, 6, 41, 'y').rect(9, 6, 10, 41, 'o')
    for y, a, b in ((11, 0, 15), (18, 1, 14), (29, 0, 15)):
        c.box(a, y, b, y + 3, 'K', 'm').h_line(a + 1, b - 1, y + 2, 'o')
    return c.rect(5, 22, 10, 27, 'r').rect(9, 22, 10, 27, 'R').h_line(4, 11, 21, 'K').h_line(4, 11, 28, 'K')


def weights(s):
    """a rack of weights, two wide and two high"""
    c = s.paper(2, 2, 'things')
    c.box(1, 11, 30, 14, 'K', 'm').box(1, 23, 30, 27, 'K', 'm').rect(3, 14, 5, 30, 'o').rect(26, 14, 28, 30, 'o').v_line(2, 14, 30, 'K').v_line(6, 14, 30, 'K').v_line(25, 14, 30, 'K').v_line(29, 14, 30, 'K')
    for y in (4, 16):
        for x, a in ((3, 'rR'), (12, 'bB'), (21, 'uK')):
            c.box(x, y, x + 2, y + 7, 'K', a[0]).box(x + 5, y, x + 7, y + 7, 'K', a[0]).v_line(x + 6, y + 1, y + 6, a[1] if a[1] != 'K' else 'v').rect(x + 3, y + 3, x + 4, y + 4, 'v')
    return c


def shrine(s):
    """a low cupboard with a bowl, a small tree and a bell under a round window; three wide, three high (hangs on the wall)"""
    c = s.paper(3, 3, 'things')
    ellipse(c, 23.5, 15, 14, 13, 'K'), ellipse(c, 23.5, 15, 13, 12, 'm'), ellipse(c, 23.5, 15, 11, 10, 'K'), ellipse(c, 23.5, 15, 10, 9, lambda x, y, d: 'w' if x + y < -4 else 'b')
    c.box(2, 31, 45, 46, 'K', 'o').rect(3, 32, 44, 34, 'm').h_line(3, 44, 35, 'K')
    for x in (5, 18, 31):
        c.box(x, 37, x + 11, 45, 'K', 'm').dot(x + 9, 41, 'y')
    c.art(17, 16, ['     KKKK     ', '   KKgggGKK   ', '  KgggGGggGK  ', '   KKKGGGGGK  ', 'KKKK KmKKKK   ', 'KgGgK KmK     ', ' KKKKKKmK     ', '     KmK      ', '   KKKKKKKK   ', '   KBbbbbBK   ', '    KBBBBK    ', '     KKKK     '])
    c.art(5, 23, ['   KK   ', '  KyyK  ', ' KyyYYK ', ' KyyYYK ', ' KyyYYK ', 'KyyyYYYK', 'KKKKKKKK', '   YY   '])
    return c.art(34, 25, ['  rrr    ', ' KrRrRKK ', 'KKKKKKKKK', 'K*wwwwwvK', ' K*wwwvK ', '  KKKKK  '])


def cushions(s):
    c = s.paper(1, 1, 'things')
    ellipse(c, 7.5, 9, 7, 6, 'K'), ellipse(c, 7.5, 8, 6, 5, 'r'), ellipse(c, 7.5, 8.6, 2, 1.4, 'R')
    return c.h_line(4, 7, 5, 'y')


def low_table(s):
    """round tea bowls on a low table, two wide and two high"""
    c = s.paper(2, 2, 'things')
    c.box(1, 6, 30, 22, 'K', 'm').h_line(2, 29, 7, 'y').h_line(2, 29, 21, 'o').box(3, 22, 7, 27, 'K', 'o').box(24, 22, 28, 27, 'K', 'o')
    for x, y in ((4, 9), (20, 13)):
        c.art(x, y, [' KKKKK ', 'K*wwwvK', 'K*GGGvK', ' K*wvK ', '  KKK  '])
    return c.art(11, 5, ['    KK    ', '  KKKKKK  ', ' KbbbbBBKK', 'K*bbbbBBKK', 'KbbbbBBK  ', ' KKKKKK   '])


NOTES = """GalarDojo: the MASTER DOJO's hall. Sheet ["hoenn","GalarDojo","Building"]. The wall is THREE rows high (y 0 to 2). Its kitchen and sleeping room: GalarDojorooms.
W plaster and posts over panels, b boards; c the blue court with its white line, a rug of any size (16 x 12 in the middle), 'court ring' 6x4 in its middle and 'court line' 2x1 on every row of it above and below the ring, 'court line, far end' and 'near end' on its first and last row.
'yellow pillar' 1x4 along both sides of the court, every five tiles. 'back door' 3x3 (y 0) and the same 'back door, barred' without a way: lay the one or the other. 'door with a cloth' 3x3 to the kitchen and to the mats."""


def cloth_door(s, look, name='door with a cloth'):
    s.put(name, side_door(s), [look], wall=3, solid=[[1, 1, 1], [1, 1, 1], [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})


def wooden(s):
    s.wall('hall', 'W', 'plaster between posts, panels below', 'room', beam_top, post, panel_low)


def make(general):
    del general
    s = hall('Dojo', {'room': ROOM, 'things': THINGS})
    wooden(s)
    s.floor('hall', 'b', 'boards of the hall', 'room', boards, dark('lf fn nm'), 'ct')
    s.rug('c', 'court', 'room', court)
    s.letters['c']['name'] = 'the blue court with its white line, walked on'
    s.mat('things', 'K', 'y', 'R', 'r', 'hall')
    s.put('court ring', ring(s), ['court'], free=4, shadow=False)
    s.put('court line', half(s), ['court'], free=1, shadow=False)
    s.put('court line, far end', half_end(s, False), ['court'], free=1, shadow=False)
    s.put('court line, near end', half_end(s, True), ['court'], free=1, shadow=False)
    s.put('yellow pillar', pillar(s), ['hall'], over=3)
    for n, name in enumerate(('scroll of strokes', 'scroll of a mountain', 'blue scroll of strokes')):
        s.put(name, scroll(s, n), ['hall'], wall=3)
    s.put('paper doors', paper_doors(s), ['hall'], wall=3)
    s.put('back door', back_door(s, False), ['hall'], wall=3, solid=[[1, 1, 1], [1, 1, 1], [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
    s.put('back door, barred', back_door(s, True), ['hall'], wall=3)
    s.put('machine with a funnel', funnel_machine(s), ['hall'], over=1)
    s.put('drinks machine', drinks(s), ['hall'], wall=2, rows=['mid', 'low', 'floor'])
    s.put('board of upgrades', upgrades(s), ['hall'], rows=['mid', 'low'])
    s.put('big drum', drum(s), ['hall'], over=1)
    s.put('striking post', dummy(s), ['hall'], over=1)
    s.put('rack of weights', weights(s), ['hall'])
    s.put('cupboard under a round window', shrine(s), ['hall'], rows=['mid', 'low', 'floor'])
    s.put('low table', low_table(s), ['hall'])
    s.put('cushion', cushions(s), ['hall'], free=1, shadow=False)
    cloth_door(s, 'hall')
    return s, NOTES

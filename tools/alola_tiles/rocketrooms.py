"""AlolaRocketrooms: the rooms of the five bosses in TEAM ROCKET'S CASTLE, each with the colour of its master at the edge of its
floor, and the room of the mirror. Wall, floor and doors are rocketcastle's.
"""
import math

import greatkit as g
import greatthings as t
import gymkit as k
import rocketcastle as castle

COLOURS = {
    'dark': castle.DARK,
    'rim': 'K 100c1c a ffffff x a8a8c0 c 4c98ec d 2c58ac e 2c2648 f 1c1830 g 64f0c0 h 247c70 r e84838 m 8c2838 z 5c5c78 o f89038 b b8dcf8 G 8c5c28',      # e to h stand where they stand in `dark`: one floor inside and outside
    'paint': 'K 100c1c a ffffff b b8dcf8 c 4c98ec d 2c58ac e 1c2c64 y fce878 o f89038 r e84838 m 8c2838 Y d8a040 G 8c5c28 x a8a8c0 z 5c5c78 k 1c1830',
}
WALL = ['top', 'mid', 'low']


def edge(body, dark):
    """a black floor with a broad coloured edge"""
    def colour(x, y, d, side, near):
        if d < 10:
            return 'K' if d in (0, 9) else 'a' if d == 1 else dark if d in (7, 8) else body
        return castle.black_floor(x, y)
    return colour


def pillar(s):
    """a pillar of white light that stands out of the floor: hot in the middle, blue at its edge, thinner the higher it goes"""
    l = s.layer(2, 5, 'rim')
    c = l.canvas
    g.oval(c, 15.5, 70, 14.4, 7.4, 'd'), g.oval(c, 15.5, 70, 12.8, 6, 'c'), g.oval(c, 15.5, 70, 11, 4.8, 'a')

    def beam(x, y):
        """how wide the light is at y, and that its top breaks up into rays"""
        a = abs(x - 15.5)
        return y > (4, 10, 2, 13, 6, 0, 8, 15, 5, 12, 20)[int(a)] if a < 11 else False
    c.fill(lambda x, y: y <= 70 and beam(x, y), lambda x, y: 'abcd'[min(3, max(0, int((abs(x - 15.5) - 4) // 2)) + (y < 9) + (y < 16 and x % 4 == 1))])      # its rays are faint
    s.thing_on('pillar of white light', l, ['floor'] * 5, [''], solid=[[0, 0]] * 4 + [[1, 1]], over=4, note='2 x 5, a pair of them beside each master')


def storm(x, y):
    """a sea in a storm: dark sky, a bolt, one wave that stands over a small ship"""
    if abs(x - (44 - (y - 4) * .5 + (5 if 11 < y < 17 else 0))) < 1.6 and y < 22:
        return 'y'
    if y < 9 + 3 * math.sin(x / 6):
        return 'z' if y < 5 + 2 * math.sin(x / 5 + 1) else 'e'
    crest = 30 - 16 * math.exp(-((x - 20) / 10) ** 2)
    if y >= crest:
        u = y - crest
        return 'a' if u < 2 or 14 < x < 30 and u < 4 and x > 20 else 'b' if u < 4 else 'c' if u < 9 else 'd' if (y + round(2 * math.sin(x / 4))) % 7 else 'c'
    if 52 <= x <= 62 and 27 - abs(x - 57) * .9 < y < 29:
        return 'K'
    return 'd' if y > 20 else 'e'


def volcano(x, y):
    """a mountain that breaks open"""
    slope = 14 + abs(x - 39.5) * .74
    if y >= slope and not (abs(x - 39.5) < 6 and y < 17):
        flow = abs(x - 39.5 - 3 * math.sin(y / 4)) < 2.4 or abs(x - 48 - (y - 24) * .5) < 1.6 and y > 24 or abs(x - 31 + (y - 26) * .6) < 1.6 and y > 26
        return 'y' if flow and (x + y) % 5 == 0 else 'o' if flow else 'z' if y < slope + 2 else 'k' if x > 40 else 'm'
    d = math.hypot((x - 39.5) * .8, y - 14)
    if any(abs(x - a) < 1.6 and abs(y - b) < 1.6 for a, b in ((22, 10), (56, 8), (29, 17), (51, 18), (62, 14))):
        return 'y'
    return 'y' if d < 5 else 'o' if d < 9 else 'r' if d < 15 else 'm' if y < 26 else 'r'


def picture(s, name, inside, even=False):
    l = s.layer(5, 3, 'paint')
    c = l.canvas
    t.frame(c, 2, 2, 77, 44, 'yYG', inside, wide=3)
    if even:
        k.even(c)
    s.thing_on(name, l, WALL, [''], note='5 x 3, on the wall')


def behind(s):
    """the same place with the painting swung open: a hole in the blocks and a lever"""
    for up in (True, False):
        l = s.layer(5, 3, 'paint')
        c = l.canvas
        c.box(20, 4, 74, 43, 'K', 'k').box(22, 6, 72, 41, 'z', 'k')
        k.polygon(c, [(2, 2), (18, 5), (18, 43), (2, 46)], 'K'), k.polygon(c, [(3, 4), (17, 6), (17, 42), (3, 44)], 'Y'), k.polygon(c, [(6, 9), (14, 10), (14, 38), (6, 39)], 'G')
        g.box(c, 36, 12, 58, 37, 'axz'), c.box(44, 15, 50, 34, 'K', 'k')
        k.line(c, 47, 25, 55 if up else 55, 13 if up else 36, 1.8, 'K'), k.line(c, 47, 25, 55, 13 if up else 36, .8, 'x')
        k.ball(c, 55.5, 12 if up else 36, 4.6, 'aorm' if not up else 'abcd', 'K')
        c.box(39, 15, 42, 18, 'K', 'y' if not up else 'z').box(39, 31, 42, 34, 'K', 'z' if not up else 'y')
        s.thing_on('switch behind a painting' + ('' if up else ', thrown'), l, WALL, [''], note='5 x 3, in the place of a painting')


def button(s, name, tones):
    l = s.layer(3, 3, 'paint')
    c = l.canvas
    g.block(c, 4, 24, 43, 45, 'ax', 'xzk', 14), c.h_line(5, 42, 38, 'Y')
    g.oval(c, 23.5, 27, 16, 7, 'K'), g.oval(c, 23.5, 26, 15, 6, 'Y')
    c.fill(lambda x, y: abs(x - 23.5) <= 13 and 14 <= y <= 24 or math.hypot((x - 23.5) / 13, (y - 24) / 6) <= 1, 'K').fill(lambda x, y: abs(x - 23.5) <= 12 and 14 <= y <= 24 or math.hypot((x - 23.5) / 12, (y - 24) / 5) <= 1, tones[2])
    g.oval(c, 23.5, 14, 13, 6.6, 'K'), g.oval(c, 23.5, 14, 12, 5.6, tones[1]), g.oval(c, 20, 12, 6, 2, tones[0])
    s.thing_on(name, l, ['floor'] * 3, [''], solid=[[0] * 3, [1] * 3, [1] * 3], over=1)


def bosses(s):
    """each master's mark in the middle of his floor, the plan he hangs on the wall, the lamp on his floor"""
    def flower(x, y):
        """the plan of a machine like a flower: white lines on blue"""
        dx, dy = x - 39.5, (y - 23) * 1.15
        r, a = math.hypot(dx, dy), math.atan2(dy, dx)
        petal = 15.5 * abs(math.cos(a * 3)) ** .7 + 1.5
        if r < 3.4:
            return 'y' if r < 2 else 'r'
        if abs(r - petal) < 1:
            return 'a'
        if r < petal:
            return 'b' if r > 7 else 'r'
        if abs(dx) > 22:
            return 'a' if y % 6 == 2 and abs(dx) < 33 - y % 4 * 2 else 'o' if y % 6 == 4 and abs(dx) < 28 else 'e'
        return 'c' if abs(int(abs(dx))) % 8 == 3 or y % 8 == 0 else 'd'
    picture(s, 'plan of a flower machine', flower, True)

    def drop(x, y):
        return y > -9 and (math.hypot(x, y - 3) < 6.4 if y > 0 else abs(x) < (y + 9) * .66)

    def flame_(x, y):
        return drop(x + 1.6 * math.sin(y / 3), y) and not (math.hypot(x, y - 6) < 2.4)

    def rays(x, y):
        a = math.atan2(y, x)
        return math.hypot(x, y) < 4 or math.hypot(x, y) < 6 + 4 * abs(math.cos(a * 3)) ** 6

    def ring(x, y):
        return 5.4 < math.hypot(x, y) < 8.4 or math.hypot(x, y) < 2.4
    for name, tones, mark in (('drop', 'bcde', drop), ('flame', 'orme', flame_), ('sun', 'yoGe', rays), ('ring', 'axze', ring)):
        l = s.layer(5, 4, 'paint')
        c = l.canvas
        for rx, ry, col in ((39, 31, 'z'), (37, 29, 'K'), (34, 26, 'x'), (32, 24.4, 'z'), (25, 18, 'x'), (23.6, 16.8, 'k')):
            g.oval(c, 39.5, 31.5, rx, ry, col)
        c.fill(lambda x, y: mark((x - 39.5) * .8, (y - 31.5) * .86), lambda x, y: tones[0] if not mark((x - 41) * .8, (y - 33) * .86) or (x + y) % 9 == 0 else tones[1])
        k.even(c)
        for y in range(18):
            c.px[63 - y] = c.px[y]
        s.thing_on('mark in the floor, ' + name, l, ['floor'] * 4, [''], solid=[[0] * 5] * 4, note='5 x 4, walked on, inside an edge')

    l = s.layer(1, 3, 'paint')                                                 # a lamp in which red wax goes up and down
    c = l.canvas
    k.polygon(c, [(4, 36), (11, 36), (13, 46), (2, 46)], 'K'), k.polygon(c, [(5, 37), (10, 37), (11.6, 45), (3.4, 45)], 'x'), c.v_line(5, 39, 44, 'a')
    k.polygon(c, [(5, 5), (10, 5), (13.4, 30), (10, 37), (5, 37), (1.6, 30)], 'K'), k.polygon(c, [(6, 6), (9, 6), (12, 30), (9, 36), (6, 36), (3, 30)], 'm')
    for x, y, r in ((7.4, 31, 3.4), (8.4, 22, 2.6), (6.6, 14, 1.9), (8, 9, 1)):
        g.oval(c, x, y, r + .8, r + 1, 'r'), g.oval(c, x, y, r, r, 'o'), g.oval(c, x - .6, y - .8, r * .4, r * .4, 'y')
    c.box(4, 1, 11, 5, 'K', 'x').h_line(5, 10, 2, 'a')
    s.thing_on('lamp of red wax', l, ['floor'] * 3, [''], solid=[[0], [1], [1]], over=1)


def letter_g(c, cx, cy, r):
    """the sign of the men from the stars: a G of straight strokes, drawn anew"""
    def inside(x, y, m=0):
        d, a = math.hypot(x - cx, (y - cy) * 1.0), math.degrees(math.atan2(y - cy, x - cx))
        arc = r - 8 - m <= d <= r + m and not (-48 + m < a < 2 - m)
        bar = cy - 2 - m <= y <= cy + 5 + m and cx - m <= x <= cx + r + m
        return arc or bar
    c.fill(lambda x, y: inside(x, y, 1.4), 'K').fill(lambda x, y: inside(x, y), lambda x, y: 'a' if not inside(x - 1, y - 1) else 'Y' if not inside(x + 1.4, y + 1.4) else 'y')


def make(general):
    s = g.Great('Rocketrooms', COLOURS)
    s.mass('dark', 'KsrdceefK')
    s.wall('dark', castle.castle_wall(), name='dark blocks with a red line, 3 rows')
    s.floor('dark', castle.black_floor, {'f': 'K', 'e': 'f', 'd': 'e', 'h': 'h', 'g': 'h'}, name='black plates with thin green lines', joins='brog')
    s.look('')
    for c, name, body, dark in (('b', 'blue', 'c', 'd'), ('r', 'red', 'r', 'm'), ('o', 'orange', 'o', 'G'), ('g', 'grey', 'x', 'z')):
        s.area(c, 'black floor with a %s edge, 3 wide or more' % name, 'rim', edge(body, dark), key=name)
        s.letters[c]['blob'][4] = s.letters['.']['blob'][4]                    # inside its edge it is the floor of the whole house

    picture(s, 'painting of a storm', storm), picture(s, 'painting of a volcano', volcano), behind(s)
    button(s, 'blue button', 'bcd'), button(s, 'orange button', 'yor')
    bosses(s)
    l = s.layer(4, 3, 'paint')
    letter_g(l.canvas, 31.5, 23.5, 21)
    s.thing_on('yellow G', l, WALL, [''], note='4 x 3, on the wall')
    for n, lit in (('panel in the wall', 0), ('panel in the wall, lit', 1)):
        l = s.layer(2, 3, 'paint')
        c = l.canvas
        g.box(c, 3, 6, 28, 41, 'axz'), c.box(6, 9, 25, 19, 'K', 'cd'[1 - lit] if lit else 'e').h_line(8, 20 if lit else 12, 12, 'b' if lit else 'd').h_line(8, 16, 15, 'b' if lit else 'd')
        for i in range(9):
            c.box(7 + i % 3 * 6, 22 + i // 3 * 6, 11 + i % 3 * 6, 26 + i // 3 * 6, 'K', 'y' if lit else 'z')
        s.thing_on(n, l, WALL, [''], note='2 x 3, on the wall')

    l = s.layer(2, 3, 'dark')                                                  # a black chair with a high back
    c = l.canvas
    k.polygon(c, [(5, 8), (15.5, 1), (26, 8), (27, 36), (4, 36)], 'K'), k.polygon(c, [(6, 9), (15.5, 2.6), (25, 9), (26, 35), (5, 35)], 'c'), k.polygon(c, [(9, 11), (15.5, 7), (22, 11), (22, 28), (9, 28)], 'K'), k.polygon(c, [(10, 12), (15.5, 8), (21, 12), (21, 27), (10, 27)], 'd')
    c.v_line(7, 10, 34, 'b').box(5, 28, 26, 38, 'K', 'd').h_line(6, 25, 29, 'b').box(3, 22, 7, 39, 'K', 'c').box(24, 22, 28, 39, 'K', 'c').box(5, 38, 8, 44, 'K', 'c').box(23, 38, 26, 44, 'K', 'c')
    s.thing_on('black chair', l, ['floor'] * 3, [''], solid=[[0, 0], [1, 1], [1, 1]], over=1)
    l = s.layer(3, 3, 'dark')                                                  # a red curtain as high as the wall
    c = l.canvas
    c.box(0, 1, 47, 5, 'K', 'Y').h_line(1, 46, 2, 'y')
    c.fill(lambda x, y: 6 <= y <= 46 + (1 if x % 8 in (3, 4) else 0), lambda x, y: {0: 'K', 1: 't', 2: 's', 3: 'r', 4: 'r', 5: 's', 6: 's', 7: 't'}[x % 8] if y < 45 else 'K')
    s.thing_on('red curtain', l, WALL, [''], note='3 x 3, on the wall; they join side by side')
    l = s.layer(4, 5, 'dark')                                                  # a great mirror, from behind
    c = l.canvas
    for r, col in ((1.4, 'K'), (0, 'G'), (-3, 'K'), (-4, 't')):
        c.fill(lambda x, y, r=r: math.hypot((x - 31.5) / (27 + r), (y - 28) / (26 + r)) <= 1 or 28 <= y <= 64 + r and abs(x - 31.5) <= 27 + r, col)
    T = c.letters['t']
    c.fill(lambda x, y: c.get(x, y) == T and x % 9 == 4, 'K').fill(lambda x, y: c.get(x, y) == T and x % 9 in (5, 6), 's')
    for a, b, p, q in ((10, 20, 53, 60), (53, 20, 10, 60)):
        k.line(c, a, b, p, q, 3, 'K'), k.line(c, a, b, p, q, 2, 'G'), k.line(c, a, b - 1, p, q - 1, .5, 'Y')
    for x in (4, 50):
        g.box(c, x, 60, x + 9, 74, 'YGt')
    c.box(24, 0, 39, 6, 'K', 'Y').h_line(25, 38, 1, 'y')
    s.thing_on('back of a mirror', l, ['floor'] * 5, [''], solid=[[0] * 4] * 3 + [[1] * 4] * 2, over=3, note='4 x 5, stands free')

    pillar(s)
    castle.black_door(s)
    return s, ('TEAM ROCKET\'S CASTLE, the bosses\' rooms. M the wall from above, W its face (3 rows), . black plates with green lines; '
               'black floor with an edge: b blue, r red, o orange, g grey (3 wide or more, lay it one tile inside the room); two pillars of white light on it. Each master has a wall of his own: blue the storm; red the volcano and the lamp of wax; orange the plan of the flower machine and the buttons; grey the yellow G, the panels; and a mark in the floor (drop, flame, sun, ring). The way out is `mat`.')

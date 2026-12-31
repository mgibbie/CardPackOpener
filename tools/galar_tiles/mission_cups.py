"""GalarMissionCups: the hall of STOW-ON-SIDE's gym mission. Pinball tables as wide as a street lie one below the other; the lacquer carries a
cup down, painted arrows turn it, rails of brass and round bumpers stand in its way, and gloves on springs lean in from the side."""
import math

from canvas import Canvas
from galar_inside import cylinder, ellipse, oval, polygon
from galar_mission import by_neighbours, ground, hanging_banner, mission
from galar_stadium import emblem, flipped, stand_things
from grounds import depth, letter

TABLE = 'K 2c2448 * ffffff a a49ce8 b 8880d4 c 746cc0 d 6058a4 e 4c4488 y fce070 o f0a040 O c87030 R 8c4438 w fce8c4 v f0d0a0 V d8b080 D b08858'
TOYS = 'K 30203c * ffffff y fce468 Y e0a030 o f08848 O c05c30 r e85060 R a83048 v b48ce4 V 7c54b0 g d8d4e4 G 9c98b4 h 645c80 s f8c8a0 n 6c4030'
SIDES = {'E': 0x44, 'W': 0x45, 'N': 0x46, 'S': 0x47}


def turned(way, f):
    """a colour(x, y) drawn for S, for another way"""
    return {'S': f, 'N': lambda x, y: f(x, 15 - y), 'E': lambda x, y: f(y, x), 'W': lambda x, y: f(y, 15 - x)}[way]


def slope(variant):
    """lacquer that carries one down: thin gleams that run with it; variant 1 has the arrow"""
    def colour(x, y):
        if variant == 1:
            z = y - (7 - int(abs(x - 7.5)))                              # one broad arrow head
            return 'b' if abs(x - 7.5) < 7 and 1 <= z < 5 else 'd' if abs(x - 7.5) < 7 and z == 5 else 'c'
        return 'b' if x == 3 and y < 9 or x == 11 and y > 4 else 'd' if x == 15 and 3 < y < 12 else 'c'
    return colour


def turner(x, y):
    """a bright panel that sends the cup another way, drawn for S"""
    if x in (0, 15) or y in (0, 15):
        return 'd'
    if x in (1, 14) or y in (1, 14):
        return 'O'
    z = y - 2 - (7.5 - abs(x - 7.5)) * .8
    if abs(x - 7.5) < 6 and (0 <= z < 3 or 5 <= z < 8):
        return 'w'
    return 'y' if x == 2 or y == 2 else 'o'


def coast(variant):
    """polished table without a slope: the cup keeps its way (ice)"""
    def colour(x, y):
        if variant and ((x - 7.5) ** 2 + (y - 7.5) ** 2) ** .5 < 3.2:
            return 'e' if math.hypot(x - 7.5, y - 7.5) > 2.2 else 'y' if x + y < 16 else 'o'
        return 'a' if (x + y) % 16 in (5, 6) and 2 < x < 9 else 'd' if x == 15 or y == 15 else 'b'
    return colour


def seam(x, y):
    """the row that ends a slope before a level table: a strip of felt between two brass lines, on which one comes to rest"""
    return 'cdKyOeeeeeeOyKdb'[y] if y not in (5, 6, 7, 8, 9, 10) else 'd' if (x * 3 + y * 5) % 8 == 0 else 'e'


def boards(variant):
    """the rest floors: pale boards with a brass nail here and there"""
    def colour(x, y):
        v, row = y % 8, y // 8
        if v == 7:
            return 'V'
        if x == (5, 13)[row] and variant != 1:
            return 'V'
        return 'w' if v == 0 and (x + row * 5) % 16 > 4 else 'V' if variant and (x, v) in ((2, 3), (3, 3), (4, 3), (5, 3)) else 'v'
    return colour


def lip(x, y):
    """where a table begins or ends: a round brass nose over the boards"""
    return ('d', 'K', 'w', 'y', 'o', 'O', 'R', 'K', 'D', 'D', 'V', 'V', 'v', 'v', 'v', 'V')[y]


def top_lip(x, y):
    """the step from the boards on to a table"""
    return ('v', 'V', 'K', 'w', 'y', 'o', 'O', 'K', 'e', 'e', 'd', 'd', 'c', 'c', 'c', 'c')[y]


def lane(x, y, near):
    """a round pool of light painted on the boards, to stand on"""
    d, _ = depth(x, y, near)
    return ('V', 'O', 'o', 'w')[d] if d < 4 else 'o' if (x + y) % 8 < 1 else 'y' if 0 else 'V' if (x - y) % 16 == 4 else 'v'


def rail(near):
    """a tube of brass on short posts, by its neighbours; it stands four pixels high"""
    c = Canvas(16, 16, Canvas_letters)
    arms = [(dx, dy) for bit, dx, dy in ((1, 0, -1), (2, 1, 0), (4, 0, 1), (8, -1, 0)) if near & bit]
    def off(x, y):
        best = 99, 99
        for dx, dy in arms or [(0, 0)]:
            t = max(0, min(12, (x - 7.5) * dx + (y - 6) * dy))
            o = x - 7.5 - dx * t, y - 6 - dy * t
            best = o if math.hypot(*o) < math.hypot(*best) else best
        return best
    for y in range(16):
        for x in range(16):
            o = off(x, y - 5)
            if math.hypot(*o) <= 4:
                c.dot(x, y, 'e')
    for y in range(16):
        for x in range(16):
            o = off(x, y)
            d = math.hypot(*o)
            if d <= 4.6:
                v = (o[0] * .6 + o[1] * .8) / 4.6
                c.dot(x, y, 'K' if d > 3.7 else 'w' if -.7 < v < -.35 else 'y' if v < .1 else 'o' if v < .5 else 'O')
    return c


def bumper(s, tones, sign='star'):
    """a mushroom of glass with a light in it, two by two"""
    a, d = tones
    c = s.paper(2, 2, 'toys')
    c.fill(oval(15.5, 21, 14.5, 10), 'K').fill(oval(15.5, 20.5, 13.5, 9), 'G').fill(oval(15.5, 19.5, 12.5, 7.6), 'g').rect(6, 14, 25, 20, 'h')
    c.fill(oval(15.5, 12, 14.5, 11.6), 'K').fill(oval(15.5, 12, 13.5, 10.6), d).fill(oval(15.5, 11, 13, 9.4), a).fill(oval(15.5, 11, 8.6, 6.4), 'K').fill(oval(15.5, 11, 7.6, 5.6), '*')
    c.fill(lambda x, y: oval(15.5, 11, 13, 9.4)(x, y) and not oval(16.5, 12.2, 12.4, 9)(x, y), '*')
    if sign == 'star':
        c.art(11, 6, ['    YY    ', '    yy    ', '   YyyY   ', 'YyyyyyyyyY', ' YyyyyyyY ', '  YyyyyY  ', '  YyYYyY  ', '  YY  YY  '])
    elif sign == 'fist':
        c.art(11, 6, [' OOOOOOO  ', 'OsOsOsOsO ', 'OsOsOsOsO ', 'OsssssssOO', 'OsssssOssO', 'OssssssssO', ' OssssssO ', '  OOOOOO  '])
    else:
        c.art(11, 6, ['  VVVVV   ', ' VvvvvvV  ', 'VvKvvKvvV ', 'VvKvvKvvV ', 'VvvvvvvvvV', 'VvvKKvvvV ', 'VvvvvvvVV ', 'VV VV VV  '])
    return c


def spinner(s):
    """a cross of four paddles on a brass hub, two by two"""
    c = s.paper(2, 2, 'toys')
    c.fill(oval(15.5, 19, 14, 9), 'h')
    for k in range(4):
        t = math.pi * (k / 2 + .18)
        dx, dy = math.cos(t), math.sin(t) * .8
        for w, p in ((4.4, 'K'), (3.4, ('r', 'v')[k % 2]), (1.2, '*')):
            for q in range(30):
                r = q * .5
                if p != '*' or 5 < r < 12:
                    c.fill(oval(15.5 + dx * min(r, 13.4 - (p != 'K')), 14 + dy * min(r, 13 - (p != 'K')), w * .72, w * .6), p)
    return c.fill(oval(15.5, 14, 6, 5.4), 'K').fill(oval(15.5, 13.6, 5, 4.4), 'Y').fill(oval(14.5, 12.6, 3, 2.4), 'y').dot(13, 12, '*').dot(14, 12, '*')


def glove(s):
    """a red boxing glove on a spring that comes from a box at the W edge, three by two"""
    c = s.paper(3, 2, 'toys')
    c.fill(oval(24, 26, 21, 3), 'h')
    c.box(0, 5, 8, 25, 'K', 'V').v_line(1, 6, 24, 'v').box(3, 9, 8, 21, 'K', 'h')
    for x in range(8, 24, 4):                                             # the coil
        for k in range(12):
            c.dot(x + k // 4, 9 + k, 'K').dot(x + 1 + k // 4, 9 + k, 'g').dot(x + 2 + k // 4, 9 + k, 'G')
        c.dot(x, 8, 'K').dot(x + 1, 8, 'K').dot(x + 4, 21, 'K').dot(x + 3, 21, 'K')
    c.box(22, 7, 28, 23, 'K', 'g').v_line(27, 8, 22, 'G').h_line(23, 26, 9, '*')
    fist = lambda r: lambda x, y: oval(37, 15, 10.5 - r, 11 - r)(x, y) and x > 27 + r or oval(35, 6.5, 7 - r, 5 - r)(x, y)
    c.fill(fist(0), 'K').fill(fist(1), lambda x, y: 'R' if y > 21 or x > 44 else 'r').fill(oval(39, 9, 3, 2), '*')
    return c.fill(lambda x, y: y in (11,) and 29 < x < 39 or x == 39 and 9 < y < 12, 'R').fill(lambda x, y: x in (43,) and 11 < y < 20 and y % 4 != 3, 'R')


def corner(s):
    """a padded wedge that fills the corner, for a cup that slides S and shall go E: two by two"""
    c = s.paper(2, 2, 'toys')
    polygon(c, [(1, 1), (6, 1), (30, 25), (30, 30), (1, 30)], 'K')
    polygon(c, [(2, 3), (6, 3), (28, 25), (28, 28), (2, 28)], 'O')
    polygon(c, [(2, 3), (5, 3), (28, 26), (24, 26), (2, 8)], 'y')
    polygon(c, [(4, 13), (17, 25), (4, 25)], 'K')
    return polygon(c, [(5, 15), (15, 24), (5, 24)], 'o')


SHIRTS = {'S': 'rR', 'N': 'vV', 'E': 'yY', 'W': 'yY'}


def cup(s, facing=None):
    """a big tea cup on a saucer; with facing N, E, S, W somebody sits in it: two by two"""
    c = s.paper(2, 2, 'toys')
    c.fill(oval(15.5, 25, 15, 6), 'K').fill(oval(15.5, 24.4, 14, 5), 'g').fill(oval(15.5, 25.6, 11, 3), 'G')
    ear = 1 if facing in (None, 'S', 'E') else -1                        # the handle is behind the one who sits in it, or beside
    ex = 15.5 + ear * 12 * (-1 if facing == 'E' else 1)
    c.fill(oval(ex, 18, 5, 5), 'K').fill(oval(ex, 18, 4, 4), 'Y').fill(oval(ex, 18, 2, 2), 'K')
    body = lambda r: lambda x, y: 13 <= y <= 27 - r and abs(x - 15.5) <= (12 - r) * (1 - ((y - 13) / 17) ** 2.4)
    c.fill(body(0), 'K').fill(body(1), lambda x, y: 'O' if x > 21 else 'o').fill(lambda x, y: body(1)(x, y) and 17 <= y <= 20, lambda x, y: '*' if (x // 2 + y // 2) % 2 else 'v')
    c.fill(oval(15.5, 13, 12, 5), 'K').fill(oval(15.5, 13, 11, 4), 'y').fill(oval(15.5, 13.4, 9.4, 2.9), 'n')
    if facing is None:
        return c.fill(oval(15.5, 14.4, 8, 1.8), 'R').h_line(11, 19, 14, 'r')
    front = body(0)
    keep = [(x, y, c.get(x, y)) for y in range(14, 32) for x in range(32) if front(x, y) and not oval(15.5, 12.6, 10, 3.6)(x, y)]
    shirt, fold = SHIRTS[facing]
    c.box(10, 9, 21, 17, 'K', shirt).h_line(11, 20, 10, '*' if facing != 'N' else shirt).v_line(20, 10, 16, fold)
    c.fill(oval(15.5, 5, 6.6, 6), 'K').fill(oval(15.5, 5, 5.6, 5), 'n')
    if facing == 'S':
        c.rect(11, 5, 20, 8, 's').rect(12, 9, 19, 9, 's').h_line(11, 20, 4, 'n').dot(13, 6, 'K').dot(13, 7, 'K').dot(18, 6, 'K').dot(18, 7, 'K').dot(12, 5, 'n').dot(19, 5, 'n')
    elif facing in 'EW':
        a = (lambda x: x) if facing == 'E' else (lambda x: 31 - x)
        for x in range(16, 21):
            for y in range(5, 10):
                c.dot(a(x), y, 's')
        c.dot(a(18), 6, 'K').dot(a(18), 7, 'K').dot(a(20), 9, 'K').dot(a(16), 5, 'n')
    else:
        c.fill(oval(14.5, 3.5, 2.4, 1.6), 'O')
    for x, y, p in keep:
        c.px[y, x] = p
    for x in ((8, 9, 10), (21, 22, 23)):                                 # hands on the rim
        for q in x:
            c.dot(q, 14, 's').dot(q, 15, 's').dot(q, 16, 'K')
    return c


def stage_light(s):
    """a lamp on a stand that leans over the table's edge, one wide and three high"""
    c = s.paper(1, 3, 'toys')
    c.box(6, 16, 9, 42, 'K', 'G').v_line(7, 17, 41, 'g')
    polygon(c, [(7, 38), (1, 46), (14, 46), (8, 38)], 'K').h_line(3, 12, 45, 'G')
    c.box(1, 3, 14, 17, 'K', 'h').h_line(2, 13, 4, 'G')
    return c.fill(oval(7.5, 10.5, 5.6, 5.4), 'K').fill(oval(7.5, 10.5, 4.6, 4.4), 'y').fill(oval(6.5, 9.5, 2.4, 2.2), '*')


def gate(s, last=False):
    """an arch of lamps over the way, six wide and three high: the start of a table, or its end"""
    c = s.paper(6, 3, 'toys')
    for x in (2, 82):
        c.box(x, 14, x + 11, 45, 'K', 'V').v_line(x + 2, 15, 44, 'v').v_line(x + 9, 15, 44, 'h')
        for y in range(20, 42, 7):
            c.fill(oval(x + 5.5, y + .5, 2.6, 2.6), 'y').dot(x + 5, y, '*')
        c.box(x - 1, 42, x + 12, 47, 'K', 'G').h_line(x, x + 11, 43, 'g')
    c.box(0, 1, 95, 21, 'K', 'O').box(2, 3, 93, 19, 'K', 'r' if last else 'V')
    for x in range(1, 95):
        for y in (2, 20):
            if x % 4 < 2:
                c.dot(x, y, 'y')
    if last:
        for x in range(5, 91):
            for y in range(5, 18):
                c.dot(x, y, '*' if (x // 4 + y // 4) % 2 else 'K')
        c.fill(oval(47.5, 11, 15, 9), 'K').fill(oval(47.5, 11, 13.6, 7.8), 'y')
        c.art(40, 6, ['K  KKKKKKKK  K', 'KKKo*ooooOKKKK', ' K Ko*oooOK K ', '  KKoo*ooOKK  ', '    KooooK    ', '     KooK     ', '     KooK     ', '    KKKKKK    ', '   KYYYYYYK   ', '   KKKKKKKK   '])
    else:
        for i, x in enumerate((12, 30, 48, 66)):                          # four arrows that point down
            for k in range(7):
                c.h_line(x + k, x + 17 - k, 6 + k, 'y' if k < 5 else 'Y')
    return c


def scoreboard(s, kind):
    """the head of the table: lamps, a glass with the town's sign, two gloves; seven wide and four high, over the stand"""
    c = s.paper(7, 4, 'toys')
    c.fill(lambda x, y: 1 <= x <= 110 and 4 + (x - 55.5) ** 2 / 420 <= y <= 60, 'K').fill(lambda x, y: 2 <= x <= 109 and 5 + (x - 55.5) ** 2 / 420 <= y <= 59, 'O').fill(lambda x, y: 3 <= x <= 108 and 6 + (x - 55.5) ** 2 / 420 <= y <= 58, 'o')
    c.fill(lambda x, y: 7 <= x <= 104 and 11 + (x - 55.5) ** 2 / 420 <= y <= 54, 'K').fill(lambda x, y: 8 <= x <= 103 and 12 + (x - 55.5) ** 2 / 420 <= y <= 53, lambda x, y: 'V' if (math.atan2(y - 34, x - 55.5) * 16 / math.pi) % 2 < 1 else 'h')
    for x in range(6, 108, 6):
        y = int(8.5 + (x - 55.5) ** 2 / 420)
        c.dot(x, y, 'y').dot(x + 1, y, 'y').dot(x, y + 1, 'y').dot(x + 1, y + 1, '*').rect(x, 56, x + 1, 57, 'y')
    for k in (0, 1):
        x0, a = (12, 1) if not k else (99, -1)
        f = lambda r: lambda x, y: oval(x0 + a * 10, 28, 11 - r, 11 - r)(x, y) or oval(x0 + a * 17, 21, 6 - r, 6 - r)(x, y)
        c.fill(f(0), 'K').fill(f(1), 'r').fill(lambda x, y: f(1)(x, y) and y > 33, 'R').box(min(x0, x0 + a * 14), 38, max(x0, x0 + a * 14), 45, 'K', '*').h_line(min(x0, x0 + a * 14) + 1, max(x0, x0 + a * 14) - 1, 43, 'G').fill(oval(x0 + a * 7, 23, 3, 2), '*')
    c.fill(oval(55.5, 28, 17, 16), 'K').fill(oval(55.5, 28, 16, 15), 'y').fill(oval(55.5, 28, 13.5, 12.6), 'K').fill(oval(55.5, 28, 12.5, 11.6), 'v')
    star(c, 55.5, 28.5, 10, 'K'), star(c, 55.5, 28.5, 8, '*')
    c.box(34, 45, 77, 53, 'K', 'K')
    for i in range(6):
        x = 37 + i * 7
        c.h_line(x, x + 3, 47, 'r').h_line(x, x + 3, 51, 'r').v_line(x, 47, 51, 'r').v_line(x + 3, 47, 51, 'r')
    return c


def star(c, cx, cy, r, p):
    points = [(cx + math.sin(k * math.pi / 5) * (r if k % 2 == 0 else r * .46), cy - math.cos(k * math.pi / 5) * (r if k % 2 == 0 else r * .46)) for k in range(10)]
    return polygon(c, points, p)


def flipper(s):
    """a pair of paddles at the foot of a table with the hole between them: six wide, one high"""
    c = s.paper(6, 2, 'toys')
    for k in (0, 1):
        X = (lambda x: x) if not k else (lambda x: 95 - x)
        for t in range(41):
            q = t / 40
            c.fill(oval(X(7 + q * 27), 9 + q * 12, 6.4 - q * 3, 6 - q * 2.8), 'K')
        for t in range(41):
            q = t / 40
            c.fill(oval(X(7 + q * 27), 8.4 + q * 12, 5.2 - q * 3, 4.8 - q * 2.8), 'r')
        for t in range(28):
            q = t / 40
            c.dot(int(X(6 + q * 27)), int(5.4 + q * 12.6), '*')
        c.fill(oval(X(7), 8.4, 2.6, 2.4), 'g').dot(int(X(7)), 8, 'K')
    return c


def make(general):
    global Canvas_letters
    del general
    s, kind = mission('Cups', 'Stow', {'table': TABLE, 'toys': TOYS})
    Canvas_letters = s.alphabet['table'][0]
    q = lambda f, b=0: s.square('table', f, b)
    a, b = q(slope(0), SIDES['S']), q(slope(1), SIDES['S'])
    s.letters['s'] = {'name': 'table that carries one S', 'fill': [a, a, b, a, a, a, b, a, a, a, a, b, a]}
    for w in 'NESW':
        s.letters['n>v<'['NESW'.index(w)]] = {'name': 'arrow panel that sends one ' + w, 'fill': [q(turned(w, turner), SIDES[w])]}
    c, d = q(coast(0), 0x20), q(coast(1), 0x20)
    s.letters['o'] = {'name': 'level table, one coasts on', 'fill': [c, c, c, d, c, c, c, c]}
    s.letters['L'] = {'name': 'seam of felt between a slope and a level table: one comes to rest', 'fill': [q(seam)]}
    p = [q(boards(n)) for n in range(3)]
    s.letters['.'] = {'name': 'rest floor', 'fill': [p[0], p[0], p[1], p[0], p[2], p[0], p[0]]}
    s.letters['t'] = {'name': 'step on to a table', 'fill': [q(top_lip, SIDES['S'])]}
    s.letters['l'] = {'name': 'nose at the foot of a table', 'fill': [q(lip, SIDES['S'])]}
    ground(s, 'floor', p[0], q(lambda x, y: {'v': 'V', 'w': 'v', 'V': 'D'}[boards(0)(x, y)]))
    ground(s, 'slope', q(slope(0)))
    s.letters['r'] = by_neighbours(s, 'table', rail, 'brass rail on the table', 'slope')
    s.letters['R'] = by_neighbours(s, 'table', rail, 'brass rail on the boards', 'floor')
    T = ['slope']
    for n, tones in (('red', 'rR'), ('violet', 'vV'), ('orange', 'oO')):
        s.put('%s bumper' % n, bumper(s, tones, {'red': 'fist', 'violet': 'ghost', 'orange': 'star'}[n]), T, shadow=False)
    s.put('spinner', spinner(s), T, shadow=False)
    g = glove(s)
    s.put('glove on a spring, to the E', g, T, shadow=False), s.put('glove on a spring, to the W', flipped(s, g), T, shadow=False)
    k = corner(s)
    s.put('wedge SW', k, T, solid=[[1, 0], [1, 1]], shadow=False), s.put('wedge SE', flipped(s, k), T, solid=[[0, 1], [1, 1]], shadow=False)
    s.put('paddles', flipper(s), T, solid=[[1, 1, 0, 0, 1, 1], [0, 1, 0, 0, 1, 0]], shadow=False)
    s.put('empty cup', cup(s), ['floor'], shadow=False)
    for f in 'NESW':
        s.put('cup with a rider, facing ' + f, cup(s, f), ['floor', 'slope'] if f == 'S' else ['slope'], shadow=False)
    s.put('stage light', stage_light(s), ['floor'], over=2)
    s.put('arch at the start', gate(s), ['floor'], over=2, solid=[[0] * 6, [0] * 6, [1, 0, 0, 0, 0, 1]], shadow=False)
    s.put('arch at the end', gate(s, True), ['floor'], over=2, solid=[[0] * 6, [0] * 6, [1, 0, 0, 0, 0, 1]], shadow=False)
    s.put('head of the table', scoreboard(s, kind), ['A'], rows=['open'] * 4, shadow=False)
    stand_things(s, kind, 'floor', False)
    hanging_banner(s, kind)
    return s, NOTES


NOTES = """GalarMissionCups: the hall of STOW-ON-SIDE's gym mission. Primary Building: sheet ["hoenn","GalarMissionCups","Building"]. The stands (H A a E e V | _ W i u j) and their stamps are those of GalarPitch.
. rest floor of boards; t the step on to a table, s the table that carries one S, l its nose at the foot (all three carry one S, facing kept); n > v < bright panels that send one N, E, S, W; o level table (ice: one coasts on the way one faces); L the seam of felt, plain floor, one row right below an s that ends at an o.
Never an o right below an s: whoever faces N there is thrown up and down between the two for ever. Always a row of L between them.
r brass rail on a table, R on the boards, by their neighbours, solid.
red / violet / orange bumper 2x2, spinner 2x2, glove on a spring, to the E / to the W 3x2 (its box against the rail), wedge SW / SE 2x2, paddles 6x2 (the way between them is 2 wide). empty cup and 'cup with a rider, facing N' E S W 2x2 (they stand on the table; facing S is for the boards, '.. facing S on slope' for the table). arch at the start / at the end 6x3 on the boards, 4 wide to walk through; stage light 1x3; head of the table 7x4 over the stand."""

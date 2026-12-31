"""GalarRoselift: high over WYNDON at night. The glass lift that climbs the ROSE TOWER, its roof of blue glass under the stars, and the square
of light on top where the winner of the BATTLE TOWER stays."""
import math

import grounds
from build import COVERED, Layer
from galar_inside import WAY, ellipse, hall, oval
from galar_mission import by_neighbours
from rosehall import floor_at
from rosetower import rose

NIGHT = 'K 0e1228 n 161c3c m 1e2750 l 2a3566 b 3c4c8c s 8c9cd4 * f8f8ff y ffe0a0 o e89850 t 111634 T 1f2850 u 2e3a70 g 58c8a0 p e080b8 P 7c4078'
GLASS = 'K 14204c a 2450a0 b 2c62b4 c 3a78cc d 58a0e4 e 98d4f8 f e4f8ff s 5c6c98 S 98a8cc w d0d8ec r f48cb0 R c05088 * ffffff g 3c8468 G 8ceab4'
STEEL = 'K 14141f n 20222e m 2a2c3c l 383b50 s 5c6480 S 8c94ac j c4ccdc * f8fcff g 3c8468 G 8ceab4 y ffe890 h 343c58 H 50648c L dcecfc r f48cb0'
STARS = ((5, 7, 2), (23, 13, 1), (44, 4, 1), (58, 21, 2), (14, 30, 1), (35, 35, 3), (52, 44, 1), (8, 52, 1), (27, 57, 2), (47, 60, 1), (61, 53, 1), (19, 43, 1))
FALLS = ((9, 2, 22), (21, 34, 24), (30, 10, 16), (41, 40, 20), (52, 6, 30), (60, 44, 14), (3, 46, 12), (36, 50, 13))


EW = next(k for k, v in grounds.SIDES.items() if v == 10)


def night(x, y):
    """a still sky, sixty-four by sixty-four, that joins itself: a few stars and one veil"""
    for a, b, size in STARS:
        d = abs(x - a) + abs(y - b)
        if d == 0:
            return '*' if size > 1 else 's'
        if size == 3 and d == 1 or size == 2 and d == 1:
            return 's' if size == 3 else 'b'
    v = math.sin((x + 2 * y) * math.pi / 32) + .7 * math.sin((3 * x - y) * math.pi / 32) + .4 * math.sin((2 * x + 5 * y) * math.pi / 32)
    return 'm' if v > 1.45 else 'n'


def climbing(x, y):
    """the sky seen out of the lift: every light has become a line that falls"""
    for a, b, high in FALLS:
        if a <= x <= a + (high > 20) and 0 <= y - b < high:
            t = y - b
            return '*' if t > high - 4 else 's' if t > high * .6 else 'b' if t > high * .25 else 'l'
    return 'm' if x % 32 in (15, 16, 17, 18, 26, 27) else 'n'


def town(x, y):
    """the towers of the town far below, a hundred and twenty-eight wide and forty-eight high; joins itself from left to right"""
    x %= 128
    for near, houses in ((1, ((2, 15, 30, 0), (20, 13, 36, 1), (36, 20, 27, 0), (60, 12, 34, 2), (75, 17, 29, 1), (95, 14, 37, 0), (112, 14, 31, 2))),
                         (0, ((0, 9, 18, 0), (11, 12, 23, 1), (30, 9, 12, 0), (43, 13, 20, 2), (58, 8, 9, 0), (68, 14, 24, 0), (86, 9, 15, 1), (98, 12, 21, 0), (114, 11, 16, 0)))):
        for a, wide, top, head in houses:
            u, v = x - a, y - top
            if head and v < 0:
                peak = 8 if head == 1 else 5
                if head == 1 and abs(u - wide // 2) <= max(0, (v + peak) // 4) and v >= -peak or head == 2 and v >= -peak and abs(u - wide / 2) < wide / 3.2:
                    return 'p' if v == -peak and head == 1 else 'u' if near else 'T'
            if 0 <= u < wide and v >= 0:
                if near and (u in (0, wide - 1) or v == 0):
                    return 'u' if u == 0 or v == 0 else 't'
                if (u - 2) % 4 < 2 and 1 < u < wide - 2 and v % 5 in (2, 3):
                    k = (a * 7 + u // 4 * 5 + v // 5 * 11) % 9
                    if k < (4 if near else 2):
                        return 'yyog'[k] if near else 'b'
                return 'T' if near else 'm'
    return 'l' if y > 44 else 'n' if y < 8 else 'n'


def pane(x, y):
    """the glass of the roof with light under it, in steel, two tiles a pane"""
    u, v = x % 32, y % 32
    if u >= 30 or v >= 30:
        return 'S' if (u == 30 and v < 30) or (v == 30 and u < 30) else 's'
    if u in (0, 29) or v in (0, 29):
        return 'a'
    return 'c' if 17 <= u + v <= 23 or 27 <= u + v <= 29 else 'b'


def walk(x, y, near):
    """pale plates laid over the glass, with a rim: a way to the doors"""
    d = grounds.depth(x, y, near)[0]
    return 'K' if d == 0 else '*' if d == 1 else 'S' if d == 2 else 's' if x == 15 or y == 15 else 'w'


def rail(s, bank):
    """the edge of the roof: a pane of glass between steel, by its neighbours"""
    def draw(near):
        c = s.paper(1, 1, bank)
        n, e, w, down = near & 1, near & 2, near & 8, near & 4
        c.fill(lambda x, y: True, 'a')
        if e or w or not (n or down):
            a, b = 0 if w else 4, 15 if e else 11
            c.rect(a, 3, b, 13, 'b').rect(a, 0, b, 0, 'K').rect(a, 1, b, 1, '*').rect(a, 2, b, 2, 'S').rect(a, 3, b, 3, 'K').rect(a, 13, b, 14, 's').rect(a, 15, b, 15, 'K')
            for x in range(a, b + 1):
                for y in range(4, 13):
                    if 9 <= (x + y) % 16 <= 11:
                        c.dot(x, y, 'd')
        if n or down:
            a, b = 0 if n else 0, 15 if down else 15
            for x, p in zip(range(5, 11), 'K*SSsK'):
                c.v_line(x, a, b, p)
        return c
    return draw


def side(x, y, near):
    """the black glass of the tower under the roof's south edge"""
    v = y % 16
    if not near & 1 and y < 3:
        return 'KsK'[y]
    return 'G' if x == 7 else 'g' if x in (6, 8) else 'K' if v == 15 else 'h' if 3 < (x + v) % 16 < 6 else 'm' if v < 12 else 'n'


def light(x, y, near):
    """a floor that is a lamp: light on the slabs round it, a white line, and pale plates"""
    d = grounds.depth(x, y, near)[0]
    if grounds.cut_corner(x, y, near, 3):
        return None
    return 'h' if d < 2 else 'H' if d < 5 else 'S' if d == 5 else '*' if d < 9 else 'j' if d == 9 else 'j' if x == 15 or y == 15 else 'L'


def rose_in_glass(s, bank):
    """the house's sign let into the roof, eight by eight, walked on: two arms wind out of its heart"""
    c = s.paper(8, 8, bank)
    def petal(x, y):
        dx, dy = x - 63.5, y - 63.5
        q, a = math.hypot(dx, dy), math.atan2(dy, dx)
        if q > 60:
            return 'S' if q < 62.5 else 'K'
        if q > 57:
            return 'K'
        turn = (a / math.pi + q / 57 * 3.2) % 1
        return 'R' if turn < .2 or q < 3.5 else '*' if .2 <= turn < .27 and q > 12 else 'r'
    return c.fill(lambda x, y: math.hypot(x - 63.5, y - 63.5) <= 63.6, petal)


def turret(s, bank, wide=False):
    """where the lift comes up, five by four; or the glass front of ROSE's own rooms, nine by five"""
    if not wide:
        c = s.paper(5, 4, bank)
        c.box(2, 8, 77, 62, 'K', 'm').box(0, 2, 79, 12, 'K', 's').h_line(1, 78, 3, 'S').h_line(1, 78, 11, 'l').rect(6, 13, 73, 14, 'g').h_line(6, 73, 13, 'G')
        for x in (6, 62):
            c.box(x, 18, x + 11, 58, 'K', 'h').fill(lambda u, v: x < u < x + 11 and 18 < v < 58 and (u + v) % 20 < 5, 'H')
        c.box(20, 16, 59, 63, 'K', 's').h_line(21, 58, 17, 'S').v_line(21, 18, 62, 'S')
        for a, b in ((24, 39), (40, 55)):
            c.box(a, 21, b, 63, 'K', 'S').v_line(a + 1, 22, 62, 'j').h_line(a + 1, b - 1, 22, 'j').v_line(b - 1, 23, 62, 's').h_line(a + 1, b - 1, 54, 's')
        c.v_line(38, 23, 62, 'G').v_line(41, 23, 62, 'G')
        return c.box(33, 5, 46, 17, 'K', 'n').art(37, 8, ['  GG  ', ' GGGG ', 'GGGGGG', '  GG  ', '  GG  '])
    c = s.paper(9, 5, bank)
    c.box(2, 14, 141, 78, 'K', 'm').box(0, 8, 143, 18, 'K', 's').h_line(1, 142, 9, 'S').h_line(1, 142, 17, 'l').rect(4, 19, 139, 20, 'g').h_line(4, 139, 19, 'G')
    for x in (8, 24, 104, 120):
        c.box(x, 24, x + 15, 74, 'K', 'h').fill(lambda u, v: x < u < x + 15 and 24 < v < 74 and (u + v) % 16 < 4, 'H').h_line(x + 1, x + 14, 47, 'K').h_line(x + 1, x + 14, 48, 's')
    c.box(48, 22, 95, 79, 'K', 'j').box(53, 26, 90, 79, 'K', 'y').rect(54, 27, 89, 38, 'L').v_line(71, 27, 78, 'K').v_line(72, 27, 78, 'K')
    for x in (57, 75):
        c.box(x, 30, x + 11, 68, 'j', 'L').box(x + 3, 34, x + 8, 64, '*', '*')
    c.v_line(69, 46, 56, 's').v_line(74, 46, 56, 's')
    ellipse(c, 71.5, 10.5, 11, 10.5, 'K'), ellipse(c, 71.5, 10.5, 10, 9.5, 'r')
    for k in range(120):
        a, q = k / 120 * 4 * math.pi, 9 * k / 120
        c.dot(int(71.5 + q * math.cos(a)), int(10.5 + q * .95 * math.sin(a)), '*' if k > 80 and k < 100 else 'K')
    return c


def car(s, bank):
    """the lift itself, eleven by eleven, all glass: its back wall with the doors, its floor with a ring of light, the rail in front and the lamps under it"""
    c = s.paper(11, 11, bank)
    c.box(0, 6, 175, 47, 'K', 'h')
    for x in (16, 32, 48, 112, 128, 144):                                            # the back: panes with the night in them
        c.box(x, 14, x + 15, 40, 'K', 'h').fill(lambda u, v: x < u < x + 15 and 14 < v < 40 and (u + v) % 16 < 4, 'H')
    c.box(0, 2, 175, 11, 'K', 's').h_line(1, 174, 3, 'S').h_line(1, 174, 10, 'l').rect(6, 12, 169, 13, 'g').h_line(6, 169, 12, 'G')
    c.box(0, 40, 175, 47, 'K', 's').h_line(1, 174, 41, 'S')
    c.box(66, 4, 109, 47, 'K', 's').v_line(67, 5, 46, 'S').box(80, 0, 95, 11, 'K', 'n').art(84, 2, ['   GG   ', '  GGGG  ', ' GGGGGG ', 'GGGGGGGG', '   GG   ', '   GG   '])
    for a, b in ((70, 87), (88, 105)):
        c.box(a, 13, b, 47, 'K', 'S').v_line(a + 1, 14, 46, 'j').h_line(a + 1, b - 1, 14, 'j').v_line(b - 1, 15, 46, 's').h_line(a + 1, b - 1, 39, 's')
    c.v_line(86, 15, 46, 'G').v_line(89, 15, 46, 'G')
    c.fill(lambda x, y: 48 <= y < 144, lambda x, y: 'n' if x % 88 in (31, 56) or x == 87 or y in (72, 119) else 'm')   # the floor
    cx, cy = 87.5, 95.5
    for rx, ry, p in ((62, 41, 'h'), (59, 38, 'H'), (56, 35, '*'), (53.5, 32.5, 'H'), (50, 29.5, 'h')):
        c.fill(oval(cx, cy, rx, ry), p)
    c.fill(oval(cx, cy, 47, 27), lambda x, y: 'l' if y % 48 in (23, 24) else 'm')
    for x in (0, 168):                                                                # glass at the two sides
        c.box(x, 40, x + 7, 160, 'K', 's').v_line(x + 1 if x == 0 else x + 2, 41, 159, 'S').v_line(x + 5, 48, 143, 'H')
    c.box(0, 144, 175, 163, 'K', 'h').fill(lambda x, y: 0 < x < 175 and 147 < y < 158 and (x + y) % 16 < 4, 'H').h_line(1, 174, 145, '*').h_line(1, 174, 146, 'S').h_line(1, 174, 147, 'K').rect(1, 158, 174, 162, 's').h_line(1, 174, 158, 'S')
    for x in (47, 87, 127):
        c.box(x, 147, x + 1, 158, 'K', 'K')
    c.box(14, 163, 161, 170, 'K', 'l').h_line(15, 160, 164, 's')
    for x in (32, 80, 128):                                                          # three lamps under it
        c.box(x, 168, x + 15, 173, 'K', '*').h_line(x + 1, x + 14, 172, 'G')
    return c


def truss(s, bank):
    """a piece of the steel rail the lift runs on"""
    c = s.paper(1, 1, bank).fill(lambda x, y: True, 'n')
    for y in range(15):
        for x in (4 + y // 2, 11 - y // 2):
            c.dot(x, y, 's')
    for x, p in ((0, 'K'), (1, 'S'), (2, 's'), (3, 'K'), (12, 'K'), (13, 'S'), (14, 's'), (15, 'K')):
        c.v_line(x, 0, 15, p)
    return c.h_line(4, 11, 15, 'l')


def mark(s, bank):
    """the ball drawn in the middle of the square of light, six by six"""
    c = s.paper(6, 6, bank)
    ring = lambda a, b: lambda x, y: a <= math.hypot(x - 47.5, y - 47.5) <= b
    c.rect(0, 45, 95, 50, 'S').rect(0, 46, 95, 49, 's')
    c.fill(ring(0, 45), 'L').fill(ring(39, 45), 'S').fill(ring(40, 44), 's')
    c.fill(lambda x, y: ring(0, 40)(x, y) and y < 47, lambda x, y: 'r' if ring(0, 38.5)(x, y) else 'L').rect(4, 45, 91, 50, 'S').rect(4, 46, 91, 49, 's')
    return c.fill(ring(0, 16), 'S').fill(ring(0, 15), 's').fill(ring(0, 11), '*')


def beacon(s, bank):
    """a post with a lamp, one wide and three high"""
    c = s.paper(1, 3, bank)
    c.box(5, 16, 10, 42, 'K', 's').v_line(6, 17, 41, 'S').box(3, 38, 12, 46, 'K', 's').h_line(4, 11, 39, 'S')
    return c.box(2, 2, 13, 17, 'K', '*').rect(11, 3, 12, 16, 'L').h_line(3, 12, 13, 'G').h_line(3, 12, 6, 'G')


def on_panes(s, c):
    """a stamp let into the glass: the panes go on round it where it lies at an even x and y; walked on"""
    out = []
    for y in range(c.h // 16):
        out.append([])
        for x in range(c.w // 16):
            up = [0] * 4
            for k in range(4):
                px = c.px[y * 16 + k // 2 * 8:, x * 16 + k % 2 * 8:][:8, :8]
                up[k] = s.piece(px, c.bank) if px.any() else 0
            out[-1].append(s.metatile(list(s.words(s.letters['.']['carpet'][y % 2][x % 2])), up, COVERED))
    return {'ids': out, 'solid': [[0] * len(r) for r in out], 'note': 'x and y even'}


def make(general):
    del general
    s = hall('Roselift', {'sky': NIGHT, 'glass': GLASS, 'steel': STEEL})
    skies = lambda f: [[s.square('sky', lambda x, y: f(x + i * 16, y + j * 16)) for i in range(4)] for j in range(4)]
    s.letters['*'] = {'name': 'the night sky, still', 'solid': True, 'carpet': skies(night)}
    s.letters['v'] = {'name': 'the night sky out of the climbing lift', 'solid': True, 'carpet': skies(climbing)}
    panes = [[s.square('glass', lambda x, y: pane(x + i * 16, y + j * 16)) for i in (0, 1)] for j in (0, 1)]
    s.letters['.'] = {'name': 'blue glass, walked on', 'carpet': panes}
    s.grounds['glass'] = s.under['glass', 'open'] = s.under['glass', 'floor'] = s.words(panes[0][0])
    slabs = [[s.square('steel', lambda x, y: floor_at(x + i * 16, y + j * 16)) for i in range(4)] for j in range(4)]
    s.letters[','] = {'name': 'black slabs', 'carpet': slabs}
    s.grounds['slabs'] = s.under['slabs', 'open'] = s.under['slabs', 'floor'] = s.words(slabs[0][2])
    alphabet = lambda bank: s.alphabet[bank][0]
    s.letters['o'] = grounds.letter(s, 'pale plates over the glass, 2x2 or more', 'glass', alphabet('glass'), walk, ground=None)
    s.letters['F'] = grounds.letter(s, 'the square of light, 4x4 or more', 'steel', alphabet('steel'), light, ground='slabs')
    s.letters['r'] = by_neighbours(s, 'glass', rail(s, 'glass'), 'rail of glass, 1 thick, the edge of the roof', 'glass')
    s.letters['T'] = grounds.letter(s, "the tower's side under the south rail", 'steel', alphabet('steel'), side, ground=None, solid=True)
    s.letters['|'] = {'name': "the lift's rail up the tower, 1 wide", 'solid': True, 'carpet': [[s.ground_tile([Layer(truss(s, 'steel'), 'steel')], 0, None)]]}
    tiles = [[s.square('sky', lambda x, y: town(x + i * 16, y + j * 16)) for i in range(8)] for j in range(3)]
    for wide in (8, 4, 2, 1):
        s.things['town far below, %d wide' % wide] = {'ids': [r[:wide] for r in tiles], 'solid': [[1] * wide] * 3}
    s.under['open sky', 'open'] = s.words(s.letters['v']['carpet'][0][2])
    plate = [[1] * 11] * 3 + [[1] + [0] * 9 + [1]] * 6 + [[1] * 11] * 2
    s.put('lift car', car(s, 'steel'), ['open sky'], solid=[[1] * 5 + [0] + [1] * 5 if j == 2 else r for j, r in enumerate(plate)], door=[5, 2], way={(5, 2): WAY}, shadow=False)
    s.things['rose in the glass'] = on_panes(s, rose_in_glass(s, 'glass'))
    s.under['light', 'open'] = s.words(s.letters['F']['blob'][4])
    s.put('ball on the light', mark(s, 'steel'), ['light'], solid=[[0] * 6] * 6, shadow=False)
    s.put('beacon', beacon(s, 'steel'), ['slabs', 'glass'], over=2, shadow=False)
    for look in ('glass', 'slabs'):
        s.under[look, 'rail'] = s.words(s.letters['r']['mask'][EW])
    for name, how in (('lift turret', {'over': 1}), ('lift turret in the rail', {'rows': ['rail'] + ['open'] * 3})):
        s.put(name, turret(s, 'steel'), ['glass', 'slabs'], solid=[[int('rail' in name)] * 5, [1] * 5, [1] * 5, [1, 1, 0, 1, 1]], door=[2, 3], way={(2, 3): WAY}, shadow=False, **how)
    s.put("ROSE's door", turret(s, 'steel', True), ['glass'], rows=['rail'] + ['open'] * 4, solid=[[1] * 9] * 4 + [[1] * 4 + [0] + [1] * 4], door=[4, 4], way={(4, 4): WAY}, shadow=False)
    return s, NOTES


NOTES = """GalarRoselift: high over WYNDON at night. Primary Building: sheet ["hoenn","GalarRoselift","Building"].
* still sky, v sky out of the climbing lift, | the lift's rail 1 wide; . blue glass (panes of 2x2: begin the roof on an odd x and y so that the rail takes the first line), , black slabs, o pale plates (2x2 or more), F the square of light on black slabs, r rail of glass all round a roof, T the tower's side, one row or more under the south rail.
lift car 11x11 on v: floor (1..9,3..8), its doors (5,2). town far below 8, 4, 2 or 1 wide, 3 high: side by side along the last three rows. ROSE's door 9x5 with its first row on the north rail, way (4,4). lift turret 5x4, way (2,3), also ' on slabs'; 'lift turret in the rail' has its first row on the north rail.
rose in the glass 8x8 (even x, even y) and ball on the light 6x6 are walked on. beacon 1x3, also ' on glass'."""

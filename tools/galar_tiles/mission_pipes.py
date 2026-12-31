"""GalarMissionPipes: the wet hall of HULBURY's gym mission. Thick copper pipes on the floor make the maze, thin ones of steel run on stilts
above; from pipes in red, yellow and blue fall curtains of water, and the valve of the same colour shuts them off."""
import math

from canvas import Canvas
from galar_inside import ellipse, oval
from galar_mission import by_neighbours, ground, hanging_banner, mission
from galar_stadium import flipped, stand_things
from grounds import depth, letter

FLOOR = 'K 283048 * ffffff f ecf6fc a d0e0ec b bcd0e0 c a4bcd0 d 84a0bc e 5c7498 w d0f0ff W 80d0f4 u 4c9cdc U 3070b0 g 8898b0 h 485474 k 343c5c'
PIPE = 'K 3c2838 * ffffff a fce0b0 b e8ac70 c c07c4c d 885038 r f06058 R a83444 y fcd84c Y c08c28 B 6090f4 N 3854b4 w dcf6ff W 88d4f8 u 50a4e4'
COLOURS = {'red': 'rR', 'yellow': 'yY', 'blue': 'BN'}


def wet(variant):
    """slabs of pale concrete with a film of water: long soft gleams that slant"""
    def colour(x, y):
        if variant == 1 and (x + y) % 16 in (3, 4) and 3 < x < 10:
            return 'f'
        if variant == 2 and ((x - 8) / 5.5) ** 2 + ((y - 8) / 3.2) ** 2 < 1:
            return 'f' if x + y < 12 and y < 8 else 'a'
        return 'c' if x == 15 or y == 15 else 'a' if (x == 0 or y == 0) and variant != 2 else 'b'
    return colour


def channel(x, y, near):
    """a gutter as wide as one likes, with a stone rim and running water"""
    d, side = depth(x, y, near)
    if d < 3:
        return ('d', 'a', 'e')[d]
    if d == 3 or side == 'n' and d < 6:
        return 'h' if side == 'n' or d == 3 else 'U'
    k = (x + y * 5) % 16
    return 'w' if y % 8 == 4 and k in (1, 2, 3) else 'W' if y % 8 == 5 and k in (6, 7, 8, 9) else 'u'


def grate(x, y, near):
    """a bridge of iron grating: bars from side to side, a yellow edge would be too loud, so a pale one"""
    d, side = depth(x, y, near)
    if d < 3:
        return ('K', 'f', 'g')[d]
    if d == 3:
        return 'h'
    return 'g' if y % 4 == 0 else 'd' if x % 8 == 0 and y % 4 != 3 else 'h' if y % 4 == 1 else 'k'


def round_pipe(letters, tones, half, ring=None, lift=0, stilts=None, shade=None):
    """draw(near) of a pipe that goes by its neighbours N 1, E 2, S 4, W 8. tones: from the lit side to the dark one, the line last"""
    cx, cy, line = 7.5, 7.5 - lift, tones[-1]

    def draw(near):
        c = Canvas(16, 16, letters)
        arms = [(dx, dy) for bit, dx, dy in ((1, 0, -1), (2, 1, 0), (4, 0, 1), (8, -1, 0)) if near & bit]
        elbow = len(arms) == 2 and arms[0][0] + arms[1][0] and arms[0][1] + arms[1][1]
        def off(x, y):
            if elbow:                                                   # a bend: a quarter of a ring round the corner between its arms
                sx, sy = arms[0][0] + arms[1][0], arms[0][1] + arms[1][1]
                ox, oy = 7.5 + sx * 8, 7.5 + sy * 8 - (lift if sy < 0 else -0) * 1.0
                r = 8 + (lift if sy > 0 else -lift) * 0
                vx, vy = x - ox, y - oy
                d = math.hypot(vx, vy) or 1
                if vx * sx > 0 or vy * sy > 0:
                    return 9, 9
                return vx / d * (d - r), vy / d * (d - r)
            best = (9, 9)
            for dx, dy in arms or [(0, 0)]:
                t = max(0, min(12, (x - cx) * dx + (y - cy) * dy))
                o = x - cx - dx * t, y - cy - dy * t
                if math.hypot(*o) < math.hypot(*best):
                    best = o
            return best
        if stilts and (near & 10) and not near & 5:                     # two short legs and the shadow of the pipe
            for x in (3, 12):
                c.rect(x - 1, 10, x + 1, 14, stilts[0]).v_line(x - 1, 9, 14, line).v_line(x + 1, 9, 14, line).h_line(x - 1, x + 1, 14, line)
        for y in range(16):
            for x in range(16):
                o = off(x, y)
                d = math.hypot(*o)
                if d <= half:
                    v = (o[0] * .62 + o[1] * .78) / half
                    k = line if d > half - 1 else tones[0] if -.72 < v < -.42 else tones[1] if v < .12 else tones[2] if v < .58 else tones[3]
                    c.dot(x, y, k)
                elif shade and d <= half + 2.4 and o[1] > 0 and c.get(x, y) == 0:
                    c.dot(x, y, shade)
        if ring and (len(arms) != 2 or elbow):                          # a flange on every arm of a bend or a branch
            for dx, dy in arms:
                for k in range(-int(half) - 1, int(half) + 3):
                    for deep, tone in ((13, ring[0]), (14, ring[1]), (12, line), (15, tones[3])):
                        q = 7.5 + dx * (deep - 7.5), 7.5 - (lift if dx else 0) + dy * (deep - 7.5)
                        x, y = (round(q[0]), int(cy - half + k + half + 1)) if dx else (int(k + 8), round(q[1]))
                        edge = abs((y - cy) if dx else (x - 7.5)) > half
                        if abs((y - cy) if dx else (x - 7.5)) <= half + 1:
                            c.dot(x, y, line if edge else tone if ((y - cy) if dx else (x - 7.5)) < half * .4 else ring[1])
        return c
    return draw


def lying_pipe(c, x0, x1, y0, two, extra='*'):
    """nine pixels thick, in one of the three colours, with a ring at each end"""
    a, d = two
    for k, p in enumerate(('K', a, extra, a, a, a, d, d, 'K')):
        c.h_line(x0, x1, y0 + k, p)
    for x in (x0, x1 - 3):
        c.box(x, y0 - 1, x + 3, y0 + 9, 'K', a).rect(x + 1, y0 + 6, x + 2, y0 + 8, d).h_line(x + 1, x + 2, y0 + 1, extra)
    return c


def sheet(x, y):
    """falling water: streaks of unequal length, sixteen wide"""
    k = (x * 7) % 16
    v = (y + k * 3) % 16
    return '*' if x % 4 == 1 and v < 7 else 'w' if x % 4 == 1 or x % 4 == 2 and v < 9 else 'W' if x % 4 != 3 or v > 11 else 'u'


def curtain(s, colour, on=True, wide=2):
    """from a pipe over the way down to the floor, three high"""
    c, m = s.paper(wide, 3, 'pipe'), wide * 16 - 1
    if on:
        c.fill(lambda x, y: 1 <= x <= m - 1 and 10 <= y <= 42, sheet)
        c.v_line(1, 10, 41, 'u').v_line(m - 1, 10, 41, 'u')
        for x in range(0, m + 1):                                       # where it hits the floor it foams
            h = (0, 2, 3, 2, 4, 3, 1, 2)[x % 8]
            c.rect(x, 41 - h, x, 44 + (x % 5 < 3), '*' if (x + h) % 3 else 'w')
            if x % 4 != 2:
                c.dot(x, 46, 'W')
    else:
        for x, y in ((6, 14), (15, 20), (25, 13), (m - 5, 24)):         # the last drops
            c.v_line(x, y, y + 2, 'W').dot(x, y + 3, 'u')
        for x, y in ((8, 40), (20, 43)):
            c.h_line(x, x + 5, y, 'W').h_line(x + 1, x + 4, y + 1, 'w')
    lying_pipe(c, 0, m, 1, COLOURS[colour])
    for x in range(8, m - 5, 6):
        c.rect(x, 10, x + 2, 11, 'K').dot(x + 1, 11, 'w' if on else 'K')
    return c


def side_curtain(s, colour, on=True):
    """the same across a way that runs from W to E: one sees its narrow side; one wide and four high"""
    c = s.paper(1, 4, 'pipe')
    a, d = COLOURS[colour]
    if on:
        c.fill(lambda x, y: 6 <= x <= 13 and 6 <= y <= 60, lambda x, y: 'u' if x in (6, 13) else sheet(x, y))
        for y in range(14, 58, 6):                                      # drops that spring off it
            c.dot(15, y, 'w').dot(14, y + 2, 'W').dot(1, y + 3, 'w')
        c.fill(lambda x, y: 4 <= x <= 14 and 58 <= y <= 62, lambda x, y: '*' if (x + y) % 3 else 'w')
    else:
        for x, y in ((9, 14), (10, 27), (8, 40)):
            c.v_line(x, y, y + 2, 'W').dot(x, y + 3, 'u')
        c.h_line(6, 11, 52, 'W').h_line(7, 10, 53, 'w')
    c.box(3, 0, 11, 8, 'K', a).rect(8, 1, 10, 7, d).v_line(5, 1, 7, '*')
    c.v_line(3, 0, 47, 'K').v_line(4, 0, 47, a).v_line(5, 0, 47, d).v_line(6, 0, 47, 'K')
    return c.box(2, 9, 7, 12, 'K', a).box(2, 45, 7, 48, 'K', a).v_line(6, 10, 11, d).v_line(6, 46, 47, d)


def valve(s, colour, turned=False):
    """a wheel as large as a head on a stub of pipe, one wide and two high"""
    a, d = COLOURS[colour]
    c = s.paper(1, 2, 'pipe')
    c.box(5, 14, 10, 29, 'K', 'b').v_line(6, 15, 28, 'a').v_line(9, 15, 28, 'c').box(2, 26, 13, 30, 'K', 'c').h_line(3, 12, 27, 'b')
    r = lambda x, y: math.hypot(x - 7.5, y - 9.5)
    c.fill(lambda x, y: r(x, y) < 8, lambda x, y: 'K' if r(x, y) > 7.1 else a if r(x, y) > 5 else 'K' if r(x, y) > 4.2 else 0)
    c.fill(lambda x, y: 5 < r(x, y) < 7.1 and x + y > 20, d).fill(lambda x, y: 5.6 < r(x, y) < 6.8 and x + y < 12, '*')
    for x in range(2, 14):
        for y in range(4, 16):
            u, v = x - 7.5, y - 9.5
            on = (abs(u) < 1 or abs(v) < 1) if not turned else abs(abs(u) - abs(v)) < 1
            if r(x, y) <= 4.6 and on:
                c.dot(x, y, a if u + v < 1 else d)
    return c.fill(lambda x, y: r(x, y) < 2.4, 'K').fill(lambda x, y: r(x, y) < 1.5, '*')


def overhead(s):
    """a thick pipe high over a way, four wide: one walks under it, on its shadow"""
    c = s.paper(4, 2, 'pipe')
    for k, p in enumerate('KabbbccccddK'):
        c.h_line(0, 63, 2 + k, p)
    c.h_line(0, 63, 4, 'a')
    for x in (4, 54):
        c.box(x, 1, x + 5, 14, 'K', 'b').rect(x + 1, 9, x + 4, 13, 'd').h_line(x + 1, x + 4, 3, '*')
    return c


def tank(s):
    """a boiler with a round window half full of water, three wide and four high"""
    c = s.paper(3, 4, 'pipe')
    c.fill(oval(23.5, 12, 20.5, 10), 'K').rect(3, 12, 44, 58, 'K').fill(oval(23.5, 12, 19.5, 9), 'b').rect(4, 12, 43, 57, 'b')
    c.fill(lambda x, y: 4 <= x <= 43 and (y >= 12 and y <= 57 or oval(23.5, 12, 19.5, 9)(x, y)), lambda x, y: 'a' if 8 <= x <= 12 else 'b' if x < 26 else 'c' if x < 37 else 'd')
    for y in (15, 48):
        c.h_line(4, 43, y, 'K').h_line(4, 43, y + 1, 'a').h_line(4, 43, y + 2, 'c').h_line(4, 43, y + 3, 'K')
        for x in range(8, 42, 6):
            c.dot(x, y + 1, '*')
    w = lambda r: lambda x, y: math.hypot(x - 23.5, y - 33.5) < r
    c.fill(w(12), 'K').fill(w(11), 'y').fill(lambda x, y: w(11)(x, y) and x + y > 60, 'Y').fill(w(9), 'K').fill(w(8), lambda x, y: 'N' if y < 31 else 'w' if y == 31 + (x // 3) % 2 else 'W' if y < 36 else 'u')
    c.h_line(18, 21, 28, '*').h_line(18, 19, 29, '*')
    return c.box(6, 57, 14, 62, 'K', 'd').box(33, 57, 41, 62, 'K', 'd').box(19, 0, 28, 5, 'K', 'c').h_line(20, 27, 1, 'a')


def drain(s):
    """a round grate in the floor, walked over"""
    c = s.paper(1, 1, 'floor')
    c.fill(oval(7.5, 7.5, 7, 6.5), 'e').fill(oval(7.5, 7.5, 6, 5.5), 'k')
    c.fill(lambda x, y: oval(7.5, 7.5, 6, 5.5)(x, y) and x % 3 == 0, 'g')
    return c


def puddle(s):
    """water that stands on the floor, two wide, walked through"""
    c = s.paper(2, 1, 'floor')
    b = lambda g: lambda x, y: oval(11, 8, 10 + g, 5.4 + g)(x, y) or oval(22, 9, 8 + g, 4.4 + g)(x, y)
    return c.fill(b(0), 'c').fill(b(-1), 'W').h_line(6, 11, 5, '*').h_line(5, 7, 6, 'w').h_line(20, 25, 10, 'w').h_line(14, 16, 11, 'u').h_line(22, 24, 7, '*')


def make(general):
    del general
    s, kind = mission('Pipes', 'Hulbury', {'floor': FLOOR, 'pipe': PIPE})
    plain, gleam, pool = (s.square('floor', wet(n)) for n in range(3))
    s.letters['.'] = {'name': 'wet floor', 'fill': [plain, plain, gleam, plain, plain, plain, pool, plain, plain, gleam, plain]}
    ground(s, 'floor', plain, s.square('floor', lambda x, y: {'b': 'c', 'c': 'd', 'a': 'b'}[wet(0)(x, y)]))
    s.letters['~'] = letter(s, 'gutter with water, 2 wide or more', 'floor', s.alphabet['floor'][0], channel, ground=None, solid=True, joins='g?')
    s.letters['g'] = letter(s, 'bridge of grating, walked on', 'floor', s.alphabet['floor'][0], grate, ground=None)
    s.under['grate', 'open'] = s.under['grate', 'floor'] = s.words(s.letters['g']['blob'][4])
    thick = round_pipe(s.alphabet['pipe'][0], 'abcdK', 7.3, 'bc')
    s.letters['p'] = by_neighbours(s, 'pipe', thick, 'thick pipe on the floor', 'floor')
    thin = round_pipe(s.alphabet['floor'][0], 'fcdeK', 4.4, 'ce', lift=2, stilts='e', shade='d')
    s.letters['q'] = by_neighbours(s, 'floor', thin, 'thin pipe on stilts', 'floor')
    for n in COLOURS:
        s.put('curtain ' + n, curtain(s, n), ['floor'], over=1, shadow=False)
        s.put('curtain %s, off' % n, curtain(s, n, False), ['floor'], over=2, free=1, shadow=False)
        s.put('side curtain ' + n, side_curtain(s, n), ['floor'], over=1, shadow=False)
        s.put('side curtain %s, off' % n, side_curtain(s, n, False), ['floor'], over=3, free=1, shadow=False)
        s.put('valve ' + n, valve(s, n), ['floor'], over=1)
        s.put('valve %s, turned' % n, valve(s, n, True), ['floor'], over=1)
    s.put('pipe overhead', overhead(s), ['floor'], over=1, shadow=False)
    s.put('tank', tank(s), ['floor'], over=1)
    s.put('drain', drain(s), ['floor'], free=1, shadow=False)
    s.put('puddle', puddle(s), ['floor'], free=1, shadow=False)
    stand_things(s, kind, 'floor', False)
    hanging_banner(s, kind)
    return s, NOTES


NOTES = """GalarMissionPipes: the hall of HULBURY's gym mission. Primary Building: sheet ["hoenn","GalarMissionPipes","Building"]. The stands (H A a E e V | _ W i u j) and their stamps are those of GalarPitch.
. wet floor; p thick pipes, the walls of the maze, and q thin ones on stilts, both by their neighbours; ~ a gutter 2 wide or more, g a bridge of grating over it.
Ways are 2 wide. 'curtain red' 2x3 (yellow, blue) shuts a way that runs N to S: its first row hangs over the player, its last two are water; 'curtain red, off' is the same open. 'side curtain red' 1x4 shuts a way that runs W to E, its last three rows are solid; '.., off' open. 'valve red' 1x2 and 'valve red, turned'. 'pipe overhead' 4x2 is walked under."""

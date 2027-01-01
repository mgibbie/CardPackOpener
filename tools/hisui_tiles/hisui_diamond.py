"""The settlement of the DIAMOND CLAN: round homes of wood and felt with bands of blue, the standing stone whose shadow tells the hour on a dial of paving,
the clan's gate."""
import math

from build import Layer
from canvas import Canvas
from hisui import ROCK
from hisui_houses import HOUSE
from hisui_mire import LAND

# the letters of a home in the order of HOUSE:  K dark, r R q Q blues, w W v felt, t T u timber, g G gold and light wood, c the dark inside, s the felt's deepest fold
FELT = '30283a a8d0f0 5c94d0 3c68a8 284478 f8f0dc e0d0b4 bca488 a06c44 74482f 4a2e26 f4d070 cc9c58 1e1a26 8e7864'.split()
STONES = [*LAND['rock'][:5], '6c9cd4', '34589c', *LAND['rock'][7:]]                    # 6 and 7 of the rock: the dial's blue inlay


def lozenge(u, v, wide, high):
    """0 in the middle of a row of lozenges, 1 at their edge, more outside"""
    return abs((u / wide + .5) % 1 - .5) * 2 + abs(v) / high


def home(wide, high, door=True, ring=False):
    """A round home: `wide` x `high` tiles, the middle one of the last row its door (open, or shut by a flap of felt). `ring`: a flat board on its crown"""
    w, h = wide * 16, high * 16
    c, mid = Canvas(w, h, HOUSE), w / 2 - .5
    big = wide > 5
    a, flat = w / 2 - 6, .2                                              # the wall's half width; how flat its round is seen
    foot, tall = h - 3 - a * flat, 34 if big else 29                     # the middle of its foot's ellipse, its height
    eave, crown, out = foot - tall + 3, 9 if big else 8, a + 5
    inner = 9 if big else 7

    def shade(q, steps):
        """a step of shade from how far round the wall we are, -1 .. 1. Both halves are alike (a sheet cannot hold seven homes otherwise): lit in front"""
        return steps[0 if abs(q) < .42 else 1 if abs(q) < .74 else 2 if abs(q) < .93 else 3]

    for y in range(h):                                                   # the wall
        for x in range(w):
            q = (x - mid) / a
            if abs(q) > 1:
                continue
            low = foot + a * flat * math.sqrt(1 - q * q)
            v = low - y                                                  # height over the ground
            if v < 0 or v > tall + 6:
                continue
            u = math.asin(q) * a                                         # along the wall
            k = shade(q, 'wWvs')
            if v < 1.2 or abs(q) > 1 - 1.4 / a:
                k = 'K'
            elif v < 4:
                k = shade(q, 'GtTu') if v > 2 else 'u'
            elif 12 <= v < 21:                                           # the blue band with its lozenges
                z = lozenge(u, v - 16, 12, 3.6)
                k = shade(q, 'RqQQ') if v < 13 or v >= 20 else shade(q, 'wWvs') if z < .75 else shade(q, 'RRqQ')
            elif v > tall - 7:
                k = shade(q, 'Wvss')                                     # the roof's shadow
            elif abs(u) > 12 and abs((u + a * 9) % 18 - 9) < .55:
                k = shade(q, 'Wvsu')                                     # the poles under the felt
            c.dot(x, y, k)
    low = round(foot + a * flat)                                         # the door
    x0, x1, y0 = int(mid - 9.5), int(mid + 9.5), low - 25
    c.box(x0, y0, x1, low, 'K', 'T').rect(x0 + 1, y0 + 1, x1 - 1, y0 + 2, 'G').v_line(x0 + 1, y0 + 1, low - 1, 't').v_line(x1 - 1, y0 + 3, low - 1, 'u')
    if door:
        c.box(x0 + 3, y0 + 4, x1 - 3, low, 'K', 'c')
        for k in range(5):                                               # the flap, tied back on both sides
            y = y0 + 5 + k * 3
            c.rect(x0 + 4, y, x0 + 6 - k // 2, y + 2, 'R')
        c.rect(x0 + 4, y0 + 5, x1 - 4, y0 + 6, 'q').h_line(x0 + 4, x1 - 4, y0 + 7, 'Q').h_line(x0 + 3, x1 - 3, low - 1, 'T').h_line(x0 + 3, x1 - 3, low, 'K')
    else:
        c.box(x0 + 3, y0 + 4, x1 - 3, low, 'K', 'R')
        for v in range(-6, 7):
            for x in range(-5, 1):
                z = abs(x) / 5 + abs(v) / 6
                if z <= 1:
                    c.dot(int(mid) + x, y0 + 14 + v, 'w' if z > .62 else 'R' if z > .3 else 'g')

    for y in range(h):                                                   # the roof: the smallest of its rings that holds the pixel
        for x in range(w):
            for n in range(101):
                t = n / 100
                r = inner + (out - inner) * t
                q, v = (x - mid) / r, (y - (crown + (eave - crown) * t ** 1.35)) / (r * (.34 - .14 * t))
                if q * q + v * v <= 1:
                    break
            else:
                continue
            if n == 0:
                continue
            turn = math.atan2(q, max(v, .02)) / math.pi * 2               # -1 .. 1 round the front
            k = shade(turn * .95, 'wWvs')
            if t > .985:
                k = 'K'
            elif t > .93:
                k = shade(turn, 'RqQQ')
            elif t > .78:
                z = lozenge(turn * 7 if big else turn * 5, (t - .855) * 100, 1, 6)
                k = shade(turn, 'wWvs') if z < .8 else shade(turn, 'RRqQ')
            elif t > .75:
                k = shade(turn, 'RqQQ')
            elif t < .1 or .3 < t < .36:
                k = shade(turn, 'RRqQ')
            elif abs((turn * (5 if big else 4) + .5) % 1 - .5) * r < .75 * (5 if big else 4) / 2:
                k = shade(turn, 'Wvss')                                  # its seams
            c.dot(x, y, k)
    if ring:                                                             # a flat round board with a gilded edge
        for y in range(h):
            for x in range(w):
                q, v = (x - mid) / 15, (y - 7.5) / 6
                d = q * q + v * v
                if d <= 1.12:
                    c.dot(x, y, 'K' if d > .94 else 'g' if d > .72 else 'G' if d > .6 else 't')
                elif q * q + ((y - 9.5) / 6) ** 2 <= 1.12:
                    c.dot(x, y, 'K')
    else:                                                                # the smoke hole and its ring of wood
        for y in range(h):
            for x in range(w):
                d = ((x - mid) / inner) ** 2 + ((y - crown) / (inner * .42)) ** 2
                if d <= 1.15:
                    c.dot(x, y, 'K' if d > .85 else 'G' if d > .5 and y < crown else 't' if d > .5 else 'c')
    c.px[:, w // 2:] = c.px[:, w // 2 - 1::-1]
    px = c.px.copy()                                                     # a dark line round the whole
    for y in range(h):
        for x in range(w):
            if px[y, x] and any(not (0 <= y + j < h and 0 <= x + i < w) or not px[y + j, x + i] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                c.dot(x, y, 'K')
    return c


def dial(wide=10):
    """the round paving under the standing stone: a kerb, twelve plates of blue for the hours, rays between them. Its quarters are alike"""
    n = wide * 8
    c, r1 = Canvas(n * 2, n * 2, ROCK), n - 1
    for y in range(n):
        for x in range(n):
            a, b = n - .5 - x, n - .5 - y
            d, v = math.hypot(a, b), math.atan2(b, a)
            if d > r1:
                continue
            off = (v * 6 / math.pi + .5) % 1 - .5                        # which of the twelve hours, -.5 .. .5
            side = off * math.pi / 6 * d
            z = abs(side) / 5.5 + abs(d - (r1 - 20)) / 9
            k = 's'
            if d > r1 - 1.2:
                k = 'K'
            elif d > r1 - 3:
                k = '*'
            elif d > r1 - 8:
                k = 'u' if abs((v * 24 / math.pi + .5) % 1 - .5) * math.pi / 24 * d < .5 else 't'
            elif d > r1 - 9:
                k = 'v'
            elif z < 1:
                k = 'v' if z > .8 else 'm' if side + (d - r1 + 20) * .4 > 0 else 'M'
            elif r1 - 33 < d < r1 - 31:
                k = 'v'
            elif d < r1 - 33:
                k = 't' if abs(side) > d * math.pi / 12 - .6 and d > 26 else 's'
            c.dot(x, y, k)
    c.px[:, n:] = c.px[:, n - 1::-1]
    c.px[n:] = c.px[n - 1::-1]
    return c


def shadow(c, x, y, long=30):
    """the stone's shadow on the dial, falling to the lower right: it is the hand of the clock"""
    for k in range(long * 2):
        t = k / 2
        for i in range(-20, 21):
            i /= 4
            if abs(i) <= 5 - t * .13:
                c.dot(round(x + t * .92 + i * .4), round(y + t * .42 + i * .8), 'v')
    return c


def standing_stone():
    """the stone, 2 x 4, on a canvas as large as the dial: dark, leaning a little, its edges knocked off, a pale rope with three papers, the clan's lozenge cut into it"""
    c = Canvas(160, 160, ROCK)
    left = lambda y: 7 + (y < 6) * (6 - y) * .9 - (y > 50) * 2 + (y in (22, 23, 24, 25)) * 1 - y * .03 + .8 * math.sin(y * .3)
    right = lambda y: 23 + (y > 50) * 2 - (y < 9) * (9 - y) * .8 - (y in (34, 35, 36)) * 1.4 + y * .05 + .7 * math.sin(y * .24 + 1)
    for y in range(1, 61):
        a, b = round(left(y)), round(right(y))
        for x in range(a, b + 1):
            q = (x - a) / (b - a)
            k = 'a' if q < .16 else 'b' if q < .5 + .05 * math.sin(y * .5) else 'c' if q < .78 + .04 * math.sin(y * .4) else 'd'
            c.dot(x, y, 'K' if x in (a, b) or y in (1, 60) else 'e' if y > 57 and q > .3 else k)
    for x, y, m in ((10, 9, 5), (19, 44, 6), (12, 50, 4), (20, 15, 4)):
        for i in range(m):
            c.dot(x + i // 2, y + i, 'e' if x > 15 else 'c')
    for v in range(-7, 8):                                               # the lozenge
        for x in range(-5, 6):
            z = abs(x) / 5 + abs(v) / 7
            if .62 < z <= 1.02 or z < .22:
                c.dot(15 + x, 21 + v, '*' if x + v > 0 else 's')
    for x in range(round(left(36)), round(right(36)) + 1):               # the rope
        y = 34 + round(2.6 * math.sin((x - 6) / 18 * math.pi))
        c.dot(x, y - 1, 'K').dot(x, y, '*' if x % 4 < 2 else 't').dot(x, y + 1, 't' if x % 4 < 2 else 'v').dot(x, y + 2, 'K')
    for x, y in ((9, 38), (15, 40), (21, 38)):
        c.art(x - 1, y, ['KKK', '*sK', '*sK', 'K*s', 'K*s', ' KK'])
    stone = c.px[:64, :32].copy()
    c.px[:] = 0
    c.px[26:90, 64:96] = stone
    return c


def put_dial(s, name='standing stone on its dial'):
    """the dial with the stone's shadow, and the stone standing in its middle; one goes behind the stone"""
    s.fitted(name, [Layer(shadow(dial(), 86, 86), 'rock')], walk={(x, y) for x in range(10) for y in range(10)})
    t = s.things[name]
    at = lambda x, y: 'dial %d %d' % (x, y)
    for x in (4, 5):
        for y in range(1, 6):
            s.grounds[at(x, y)] = s.meta[t['ids'][y][x] - 512][:4]
    s.fitted('stone', [Layer(standing_stone(), 'black')], at, over={(x, y) for x in (4, 5) for y in range(1, 5)}, on=0)
    stone = s.things.pop('stone')
    for x in (4, 5):
        for y in range(1, 6):
            t['ids'][y][x], t['solid'][y][x], t['over'][y][x] = (stone[k][y][x] for k in ('ids', 'solid', 'over'))
    return s


def clan_gate():
    """two tall posts with a beam and a long blue cloth hung between them, 6 x 4; one walks through its middle four"""
    c = Canvas(96, 64, HOUSE)
    for x in (5,):
        c.box(x, 6, x + 8, 61, 'K', 't').rect(x + 1, 7, x + 2, 60, 'G').rect(x + 6, 7, x + 7, 60, 'T').box(x - 2, 54, x + 10, 62, 'K', 'v').h_line(x - 1, x + 9, 55, 'w').h_line(x - 1, x + 9, 61, 's')
        c.box(x - 1, 2, x + 9, 6, 'K', 'g').h_line(x, x + 8, 5, 'G')
        c.rect(x, 26, x + 8, 28, 'R').h_line(x, x + 8, 29, 'Q')
    c.box(1, 9, 94, 15, 'K', 't').h_line(2, 93, 10, 'G').h_line(2, 93, 14, 'T')
    for x in range(14, 82):                                              # the cloth, cut into four
        u = (x - 14) % 17 if x < 48 else 0
        end = 27 + (2 if u in (0, 16) else 0) + round(2 * math.sin(x * .12))
        for y in range(16, end + 1):
            z = abs(u - 8) / 5 + abs(y - 21) / 4.5
            k = 'K' if y == end or u == 16 else 'q' if y == 16 else 'w' if .5 < z <= 1.1 else 'g' if z < .3 else 'q' if u in (1, 2, 14, 15) or y > end - 3 else 'R'
            c.dot(x, y, k)
    c.px[:, 48:] = c.px[:, 47::-1]
    return c


def drying_rack():
    """hides and a blue cloth over a rail, 3 x 2"""
    c = Canvas(48, 32, HOUSE)
    for x in (3, 42):
        c.box(x, 3, x + 3, 30, 'K', 't').v_line(x + 1, 4, 29, 'G')
    c.box(1, 5, 46, 8, 'K', 't').h_line(2, 45, 6, 'G')
    for x0, x1, y1, a, b in ((8, 18, 24, 'W', 'v'), (20, 30, 20, 'R', 'q'), (32, 40, 25, 'G', 't')):
        c.box(x0, 4, x1, y1, 'K', a).rect(x1 - 3, 5, x1 - 1, y1 - 1, b).h_line(x0 + 1, x1 - 1, y1 - 2, b)
    c.h_line(21, 29, 9, 'w').h_line(21, 29, 16, 'w')
    return c

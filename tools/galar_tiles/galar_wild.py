"""The Wild Area and what other open country borrows from it: flowers by the hundred, single trees that stand like landmarks, sandy
shores, wooden bridges, a horizon with chimneys, mist, great stones."""
import math

from build import Layer
from canvas import Canvas
from galar import edge, LEAF, letter, ROCK, ripple, tufts, turf, WALL, WATER
from galar_fit import fitted
from gymkit import ellipse, line, polygon

# ---- flowers ------------------------------------------------------------------------------------------------------------------------------

BLOOM = {'big': [' 11 ', '1221', '1331', ' 33 '], 'small': [' 1 ', '121', ' 3 '], 'spike': [' 1', '12', '23', '13', ' 3']}
SPOTS = (((1, 1, 'big'), (8, 0, 'small'), (12, 5, 'big'), (4, 7, 'small'), (8, 10, 'big'), (1, 12, 'small')),
         ((3, 2, 'small'), (9, 3, 'big'), (0, 7, 'big'), (6, 9, 'small'), (12, 11, 'small')),
         ((5, 0, 'small'), (11, 1, 'small'), (2, 5, 'big'), (9, 7, 'big'), (4, 12, 'big'), (13, 12, 'small')),
         ((1, 3, 'small'), (12, 8, 'big'), (5, 10, 'small')))


def flowers(s, c, name, bank, petals, stem='G', leaf='d', kinds=4):
    """A meadow of one colour as a letter; petals: light, middle, heart. The stems' colours stand in the leaf palette below them."""
    out = []
    for places in SPOTS[:kinds]:
        under, top = turf(), Canvas(16, 16, s.keys[bank])
        for x, y, kind in places:
            rows = BLOOM[kind]
            w, h = len(rows[0]), len(rows)
            under.dot(x + 1, y + h, leaf).dot(x + w // 2, y + h + 1, leaf).dot(x - 1, y + h - 1, stem).dot(x + w, y + h, stem).dot(x + w, y + h - 1, leaf).dot(x, y + h + 1, stem)
            (under if bank == 'leaf' else top).art(x, y, rows, dict(zip('123', petals)))
        out.append(s.ground_tile([Layer(under, 'leaf')] + ([Layer(top, bank)] if bank != 'leaf' else [])))
    s.letters[c] = {'name': name, 'fill': out}


# ---- trees that stand alone ---------------------------------------------------------------------------------------------------------------

def broad_tree(w=64, h=80, seed=0, fruit=None, ramp='lLdD'):
    """A tree far bigger than those of a wood: a wide crown of many tufts over a stout trunk with roots and a wide pool of shade."""
    c = Canvas(w, h, LEAF)
    cx, r = w / 2 - .5, w / 2 - 2
    ellipse(c, cx + 2, h - 9, r * .92, w * .125, 'G')
    ellipse(c, cx + 1, h - 9, r * .72, w * .09, 'E')
    t = w * .085 + 1
    foot = h - 5
    for y in range(int(h * .55), foot + 1):
        k = max(0, y - foot + 9)
        a, b = cx - t - k * k * .07, cx + t + k * k * .07
        for x in range(round(a), round(b) + 1):
            u = (x - a) / (b - a)
            v = 'K' if x in (round(a), round(b)) or y == foot and (x * 5) % 7 > 1 else 'o' if u < .28 else 'b' if u < .72 else 'e'
            if v in 'ob' and (x * 7 + y // 5 * 3) % 9 == 0:
                v = 'e'
            if y < h * .68:
                v = 'K' if x in (round(a), round(b)) or v == 'e' else 'e'
            c.dot(x, y, v)
    crown, cy, ry = Canvas(w, h, LEAF), h * .4, h * .39
    blobs = []
    for ring, n in ((0, 1), (.4, 6), (.72, 11)):
        for k in range(n):
            a = 2 * math.pi * (k + (ring > .5) * .5 + seed * .13) / n
            size = w * (.142 if ring else .17) * (1 + .1 * math.sin(k * 2.6 + seed))
            blobs.append((cx + math.cos(a) * ring * r * .98, cy + math.sin(a) * ring * ry * .98, size))
    blobs.sort(key=lambda b: b[1] + (abs(b[0] - cx) < w * .2) * 3)
    tufts(crown, blobs, ramp, 'D', (cx, cy + 3, r))
    for x, y in fruit or ():
        crown.art(x, y, ['KKK ', 'K1YK', 'KYYK', ' KK '], {'1': 'y', 'K': 'D'})
    return c.paste(crown, 0, 0)


# ---- sand and water -----------------------------------------------------------------------------------------------------------------------

# 1-5 sand, light to deep; 6-8 bleached wood; 9-10 a shell; 11-13 the wet edge, 14 foam, 15 outline
SAND_COLOURS = 'f8ecc4 f0dca8 e4c88c ccaa70 a88654 dcd0bc b0a08c 80705f f8c8b8 d88c80 c8b488 9cc4cc 6cacd0 ffffff 5c4838'.split()
SAND = {' ': 0, **dict(zip('*abcdopqrRwvVfK', range(1, 16)))}
GRAINS = {(2, 3): 'b', (3, 3): 'b', (9, 1): '*', (12, 6): 'b', (5, 8): '*', (6, 8): '*', (10, 11): 'b', (11, 11): 'c', (1, 13): '*', (14, 14): 'b', (7, 14): 'b'}


def sand(x, y, near):
    d, side = edge(x, y, near)
    if d < 0:
        return None
    if d == 0:
        return 'd' if side in ('n', 'w', 'nw') else 'c'
    if d == 1:
        return 'c' if side in ('n', 'w', 'nw') else 'b'
    return 'b' if d == 2 and (x + y) % 3 else GRAINS.get((x, y), 'a')


def sand_shore(x, y, near):
    """the lake where it runs out on sand: a wet edge, a line of foam, then pale water"""
    d, side = edge(x, y, near, 7, (1, 1, 2, 3, 3, 3, 2, 2, 1, 1, 0, 0, 0, 1, 1, 1))
    if d < 0:
        return None
    return 'e' if d == 0 else 'w' if d == 1 else '*' if d < 4 else 'a' if d < 7 else ripple(x, y)


def shore(s, c='b', water='~'):
    """`b` sand on the lawn, `~` the lake's edge on sand: it lies between b and p, two wide; wants the bank 'sand'"""
    s.letters[c] = letter(s, 'sand of a lake shore', 'sand', SAND, sand, 0x21, joins='~B')
    s.know('sand', s.letters[c]['blob'])
    s.letters[water] = letter(s, 'the edge of the lake on sand, between b and p', 'water', WATER, sand_shore, 0x10, 'sand', level=1, joins='pCB')
    s.letters['p']['joins'] += water


def driftwood():
    return Canvas(32, 16, SAND).art(3, 4, ['   KK                  ', '  KooK      KK        ', 'KKopooKKKKKKooKKKK    ', 'KooppoooooooopoooooKK ', 'KqppppopppopppppopppoK',
                                          ' KqqqqppqqqppqqqqppqqK', '  KKKKKKKKKKKKKKKKKKK ']).h_line(6, 23, 11, 'c')


# ---- wooden bridges ------------------------------------------------------------------------------------------------------------------------

def rail(c, y, x0, x1):
    """a handrail along the bridge from W to E with a post every tile"""
    c.box(x0, y + 1, x1, y + 4, 'K', 'T').h_line(x0 + 1, x1 - 1, y + 2, 't')
    c.h_line(x0, x1, y + 7, 'K').h_line(x0, x1, y + 8, 'T').h_line(x0, x1, y + 9, 'K')
    for x in range(x0 + 2, x1, 16):
        c.box(x, y, x + 5, y + 12, 'K', 'T').v_line(x + 1, y + 1, y + 11, 't').h_line(x + 1, x + 4, y + 1, 't').v_line(x + 4, y + 2, y + 11, 'u')


def bridge(wide=6):
    """from W to E, four high, the two middle rows walked: planks, two rails, piles in the water below"""
    c, m = Canvas(16 * wide, 64, WALL), 16 * wide - 1
    c.rect(0, 8, m, 46, 'T')
    for x in range(0, m, 4):
        c.v_line(x, 8, 46, 'u').v_line(x + 1, 8, 46, 't')
    for x, y in ((6, 20), (10, 33), (2, 40), (14, 26)):
        for k in range(wide):
            c.dot(x + 16 * k, y, 'u').dot(x + 16 * k, y + 1, 'u')
    c.h_line(0, m, 47, 'K').rect(0, 48, m, 50, 'u').h_line(0, m, 51, 'K')
    for x in range(18, m - 16, 16):                     # piles
        c.box(x, 51, x + 5, 61, 'K', 'u').v_line(x + 1, 52, 60, 'T')
    for x in (16, m - 23):                              # where it leaves the bank
        c.box(x, 48, x + 7, 63, 'K', 'u').v_line(x + 2, 49, 62, 'T').v_line(x + 5, 49, 62, 'T')
    rail(c, 0, 0, m)
    rail(c, 36, 0, m)
    return c


def bridge_down(high=6, wide=4):
    """from N to S, `wide` tiles, all but the two outer columns walked"""
    c, m, e = Canvas(16 * wide, 16 * high, WALL), 16 * high - 1, 16 * wide
    c.rect(4, 0, e - 5, m, 'T')
    for y in range(0, m, 4):
        c.h_line(4, e - 5, y, 'u').h_line(4, e - 5, y + 1, 't')
    for x, y in ((18, 6), (30, 10), (41, 2), (24, 14), (58, 6)):
        for k in range(high):
            if x < e - 12:
                c.h_line(x, x + 2, y + 16 * k, 'u')
    for x in (0, e - 8):
        c.box(x, -1, x + 7, m + 1, 'K', 'T').v_line(x + 1, 0, m, 't').v_line(x + 2, 0, m, 't').v_line(x + 6, 0, m, 'u')
        for y in range(1, m, 16):
            c.box(x, y, x + 7, y + 10, 'K', 'T').rect(x + 1, y + 1, x + 6, y + 3, 't').h_line(x + 1, x + 6, y + 4, 'K').v_line(x + 6, y + 5, y + 9, 'u')
    return c


def bridges(s, wide=6, high=6, end='lawn', across=4):
    """`wooden bridge` W to E and `wooden bridge down` N to S; their ends lie one tile deep on the land. A None leaves one out."""
    if wide:
        walk = {(x, y): 3 for x in range(wide) for y in (1, 2)}
        fitted(s, 'wooden bridge', [(bridge(wide), 'wall')], lambda x, y: end if x in (0, wide - 1) else 'water', walk=walk, high=walk, on='p')
    if high:
        walk = {(x, y): 3 for y in range(high) for x in range(1, across - 1)}
        fitted(s, 'wooden bridge down', [(bridge_down(high, across), 'wall')], lambda x, y: end if y in (0, high - 1) else 'water', walk=walk, high=walk, on='p')


# ---- the horizon --------------------------------------------------------------------------------------------------------------------------

def horizon(wide=20):
    """What one sees over the brink of the land at the N edge of a map: sky, far hills, and a town's chimneys, blue with distance; a
    great dark hedge of trees frames it left and right. Four high. Gives the far picture and the near one."""
    w = wide * 16
    far, near = Canvas(w, 64, WATER), Canvas(w, 64, LEAF)
    hill = lambda x, k: 41 + k * 5 - 3.6 * math.sin((x + k * 19) * math.pi / 32) - 1.6 * math.sin((x + k * 5) * math.pi / 16)
    for y in range(64):
        for x in range(16, w - 16):
            band = '*' if y > 27 + (x % 16 > 5) - (x % 32 > 20) else 'a'
            far.dot(x, y, 'B' if y > hill(x, 1) else 'A' if y > hill(x, 0) else band)
    def cloud(x, y, blobs):
        for dx, dy, r in blobs:
            ellipse(far, x + dx, y + dy, r * 1.5, r * .8, 'w')
    cloud(52, 12, ((0, 0, 6), (11, -1, 7), (22, 1, 5)))
    cloud(w - 68, 12, ((0, 0, 6), (11, -1, 7), (22, 1, 5)))
    town = w // 2 - 40
    for x, y, b in ((0, 32, 10), (12, 29, 12), (26, 33, 12), (40, 28, 10), (52, 31, 16), (70, 34, 9)):      # roofs
        far.rect(town + x, y, town + x + b, 44, 'B').h_line(town + x, town + x + b, y, 'A')
        for k in range(3, b - 1, 4):
            far.dot(town + x + k, y + 4, '*')
    for x, top, b in ((6, 12, 4), (20, 18, 4), (33, 8, 5), (47, 15, 4), (62, 20, 4)):                         # chimneys and their smoke
        x += town
        far.rect(x, top, x + b, 38, 'B').v_line(x, top, 38, 'A').v_line(x + b, top, 38, 'C').h_line(x - 1, x + b + 1, top, 'C').h_line(x - 1, x + b + 1, top + 1, 'B')
        for k, (dx, dy, r) in enumerate(((4, -3, 2.2), (8, -6, 3), (14, -8, 3.6), (21, -9, 3))):
            ellipse(far, x + dx, top + dy, r * 1.4, r, 'w')
    brink = lambda x: 55 + (0, 1, 1, 2, 2, 1, 0, 0, 1, 2, 3, 2, 1, 1, 0, 0)[x % 16]
    tile = turf()
    for x in range(16, w - 16):
        for y in range(brink(x), 64):
            near.dot(x, y, 'D' if y == brink(x) else 'd' if y == brink(x) + 1 or (x % 5 == 1 and y == brink(x) + 2) else tile.get(x % 16, y % 16))
    side = Canvas(32, 64, LEAF)
    tufts(side, [(15, 9, 8.5), (8, 20, 7.5), (22, 20, 8), (15, 28, 9), (7, 36, 7), (24, 37, 7), (15, 42, 9), (7, 51, 6.6), (24, 51, 6.8), (15, 54, 7.5)], 'lLdD', 'D', (15, 32, 24))
    for x in range(3, 29):
        for y in range(60, 64):
            if not side.get(x, y) and abs(x - 16) < 15 - (y - 60) * 2:
                side.dot(x, y, 'E')
    near.paste(side, 0, 0).paste(side, w - 32, 0, True)
    return far, near


def horizon_stamp(s, wide=20, name='horizon with chimneys'):
    far, near = horizon(wide)
    fitted(s, name, [(far, 'water'), (near, 'leaf')], lambda x, y: 'lawn', note='only at the N edge of a map, where no other map joins')

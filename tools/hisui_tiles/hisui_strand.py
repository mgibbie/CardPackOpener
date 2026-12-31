"""The beaches of the COASTLANDS: palms bent by the wind, warm round pools, the landing with the guild's goods and the small ship, what the sea throws up
(shells, pods, old iron, the ribs of boats) and shingle."""
import math

from build import Layer
from canvas import Canvas
from hisui import (COAST, FOAM_WAVES, GROUNDS, LEAF, LETTERS, ROCK, SAND, SEA, body, cliff, country, dune, grass, ground, ledges, meet, rim, around, sea, stairs, tile)
from hisui_houses import HOUSE
import hisui_fields as fields
import hisui_vapour as vapour

# the bank `dead`: bleached wood, withered blades, their shade on sand
DEAD = 'e8dcb4 ccbc8c a48c60 746448 dcd8cc a8a298 746e68 3c3638 fffaf0 f0d060 8c5a3c e4d4a4 dcc798 bfa577 9c8860'.split()
LETTERS.setdefault('dead', LEAF)
# `shingle`: the sand's own letters in grey
SHINGLE = 'ffffff d8f0f0 9c9ea0 34343c 8c8a8c 64646c 4a4a54 f4b8a8 88a070 54704c dcdcd8 c8c8c4 b4b4b2 94969a 7c7e84'.split()
LETTERS.setdefault('shingle', SAND)
# `ash`: the grey sand of DEADWOOD HAUNT, a ground of its own, and GLOOM: the dead wood on it
ASH = 'ffffff d4f0ec a49c94 3c383c a4a098 847e78 5c5854 f4b8a8 889078 545c4c e6e2d8 d4cec2 beb6aa a0968a 8c867c'.split()
GLOOM = DEAD[:13] + ['a89e90', 'a0968a']
LETTERS.setdefault('ash', SAND)
GROUNDS.setdefault('ash', ('grey sand', 'ash') + GROUNDS['sand'][2:])


def _ashen(x, y, near):
    d, at = rim(x, y, near, 8, FOAM_WAVES, 2)
    return None if d < 0 else body('ash')(x, y) if not at else '**aqqdS'[d] if d < 7 else 's'


def strand(s, holds='X', dry=False, floor=True, fresh_=False, steps=True, tall=True, ash='', more=None, top='lawn'):
    """What all the beaches have: lawn, tall grass, flowers, earth, sand with dune grass, the sea, cream cliffs that may stand on all of it.
    `more`: makes further letters a cliff may stand on, and returns them. `top` floor: bare rock on
    the cliffs, and the floor has its own edge against sand"""
    ground(s, 'b', 'sand')
    country(s, trees=False, rocks=False, water=fresh_)
    if ash:                                                             # the grey sand under this letter; it foams as the pale one does
        ground(s, ash, 'ash', joins=';:TCKX')
    sea(s)
    if ash:
        for o, k in (('w', 'sea'), ('~', 'shallow')):
            a = around(lambda near: s.cell([Layer(tile(near, _ashen, SAND), 'ash')], 0, 0, s.grounds[k], False, 0x21))
            s.letters[ash].setdefault('against', {})[o] = {'blob': a['blob'], 'inner': a['inner']}
        s.letters['~']['joins'] += ash
        meet(s, ash, 'bd')
    if floor:
        ground(s, 'm', 'floor', joins='CX')
    also = more(s) if more else ''
    bare = top != 'lawn'
    if bare:
        meet(s, 'm', 'b')
    cliff(s, 'C', top=top, out=top, holds=holds, against=('.' if bare else '') + 'db~w' + ash + also + ('m' if floor and not bare else '') + ('p' if fresh_ else ''))
    if steps:
        stairs(s)
        ledges(s)
    s.letters['b']['joins'] += ';:CKXh'
    meet(s, 'd', 'b')
    if tall:
        grass(s, ';', 'dune grass, tall', 'sand', dune)
    if ash:
        s.letters[':'] = {'name': 'withered grass, tall', 'fill': [s.ground_tile([Layer(dune(k), 'dead')], 2, 'ash') for k in (0, 1)]}
    if dry:
        fields.dye(s, ';', ':', {'leaf': 'dead'}, 'withered dune grass, tall')
    return s


def sheer(s, c='K', of='C', bank_='rock', last='k', first='c'):
    """the rows of a high face under its first: `of` stands in the topmost row of the face and this letter in all the others, so that no lip of turf
    comes back in the corner of every row; `last` for the lowest cell at either end of the face, where its foot turns,
    `first` for the two ends of the topmost. Few pieces, some twelve metatiles"""
    from hisui import FOOT, WALL_A, WALL_B, plain_words, rock_pieces
    p = rock_pieces(s, True, (WALL_A, WALL_B, FOOT), bank_)
    wall, feet, lip, (west, east) = [*p['a'], *p['b']], p['foot'], p['lip'], p['end']
    bare = lambda q, ground: s.metatile(ground, q, 0)
    sides = [bare([west[0], wall[1], west[1], wall[3]], s.grounds['lawn']), bare([wall[0], east[0], wall[2], east[1]], s.grounds['lawn'])]
    flat = s.metatile(wall, [0] * 4, 0)
    nine = [sides[0], flat, sides[1]] * 3
    rock = {'flat': flat, 'outer': nine, 'inner': nine, 'joint': {}, 'tall': {'top': flat, 'middle': flat, 'foot': s.letters[of]['rock']['tall']['foot']}, 'against': {}}
    s.letters[c] = {'name': 'high face: every row of it under the first, which is `%s`' % of, 'solid': True, 'rock': rock}

    def foot_of(o):
        g = plain_words(s, o) if o else s.grounds['lawn']
        return [bare([west[0], wall[1], p['last'][0], feet[1]], g), flat, bare([wall[0], east[0], feet[0], p['last'][1]], g)] * 3
    if first:
        (m, m1, *_), (n0, n, *_) = p['s']
        up = s.grounds['lawn']
        nine = [bare([m, m1, west[1], wall[3]], up), rock['flat'], bare([n0, n, wall[2], east[1]], up)] * 3
        s.letters[first] = {'name': 'the two ends of the topmost row of a high face', 'solid': True, 'rock': {**rock, 'outer': nine, 'inner': nine}}
    if last:
        turn = foot_of('')
        s.letters[last] = {'name': 'the two ends of the lowest row of a high face', 'solid': True,
                           'rock': {**rock, 'outer': turn, 'inner': turn, 'against': {o: foot_of(o) for o in s.letters[of]['rock']['against']}}}
    return s


def swash(s):
    """foam that beats on the foot of a face in the open sea: 2 x 1, on the row of water right below it, laid side by side"""
    c = Canvas(32, 16, SEA)
    for x in range(32):
        n = (3, 3, 4, 5, 5, 4, 3, 2, 2, 3, 4, 4, 3, 2, 1, 1)[x % 16] + (x > 15 and x % 16 in (3, 4, 9, 10))
        c.rect(x, 0, x, n - 1, '*').dot(x, n, 'q')
        if x % 11 in (2, 3, 4):
            c.dot(x, n + 3, '*')
    s.fitted('foam at the foot of a high face', [Layer(c, 'sea')], lambda x, y: 'sea', walk={(0, 0), (1, 0)}, behaviour={(0, 0): 0x15, (1, 0): 0x15}, note='on `w`, the row right below a high face')


# ---- shingle -------------------------------------------------------------------------------------------------------------------------------

ROUND = ['.aab.', 'abbcd', 'bbcdK', '.dKK.'], ['.ab.', 'abcd', '.dK.'], ['aab', 'cdK'], ['ab', 'dK']


def cobbles(kind=0):
    """a plain tile of round stones, no two rows alike"""
    c = Canvas(16, 16, SAND)
    c.rect(0, 0, 15, 15, 'S')
    ramp = {'a': 'l', 'b': 's', 'c': 's', 'd': 'S', 'K': 'd'}
    spots = (((0, 0, 0), (6, 1, 1), (11, 0, 0), (4, 5, 0), (10, 5, 1), (14, 5, 2), (0, 6, 2), (1, 10, 0), (7, 10, 0), (13, 9, 1), (5, 14, 2), (11, 13, 3), (9, 14, 3)),
             ((1, 1, 1), (6, 0, 0), (12, 2, 0), (0, 6, 0), (6, 5, 1), (10, 7, 0), (5, 9, 0), (0, 12, 1), (11, 12, 0), (15, 11, 3), (6, 14, 2)))[kind]
    for x, y, k in spots:
        for j, row in enumerate(ROUND[k]):
            for i, a in enumerate(row):
                if a != '.':
                    c.dot((x + i) % 16, (y + j) % 16, ramp[a])
    return c


COBBLES = cobbles(0)


def _letter(v, _m={}):
    if not _m:
        _m.update({n: a for a, n in SAND.items()})
    return _m[v]


def _stony(x, y, near):
    """the shingle's edge on lawn and sand: a hem of single stones"""
    d, at = rim(x, y, near, 8)
    return None if d < 0 else 'd' if at and d == 0 else _letter(int(COBBLES.px[y, x]))


def _washed(x, y, near):
    """its edge at the water: wet stones, thin water, foam"""
    d, at = rim(x, y, near, 8, FOAM_WAVES, 2)
    v = _letter(int(COBBLES.px[y, x]))
    return None if d < 0 else v if not at or d > 6 else '**a'[d] if d < 3 else {'l': 'S', 's': 'd', 'S': 'k', 'd': 'k'}.get(v, 'k')


def shingle(s, c='h', name='grey shingle', meets='bd', wet=('w', '~')):
    """round grey stones in place of sand; they have the sea's foam"""
    s.edges[c] = lambda near, low: s.cell([Layer(tile(near, _stony, SAND), 'shingle')], 0, 0, low, False, 0x21)
    s.letters[c] = {'name': name, **around(lambda near: s.edges[c](near, s.grounds['lawn'])), 'joins': ';CKXDSTU'}
    s.grounds['shingle'] = s.meta[s.letters[c]['blob'][4] - 512][:4]
    s.letters[c]['rare'] = [s.cell([Layer(cobbles(1), 'shingle')], 0, 0, None, False, 0x21)] * 3
    for o in wet:
        low = s.grounds['sea' if o == 'w' else 'shallow']
        a = around(lambda near: s.cell([Layer(tile(near, _washed, SAND), 'shingle')], 0, 0, low, False, 0x21))
        s.letters[c].setdefault('against', {})[o] = {'blob': a['blob'], 'inner': a['inner']}
        if o == '~':
            s.letters[o]['joins'] += c
    meet(s, c, meets)
    return s


# ---- warm pools ----------------------------------------------------------------------------------------------------------------------------

SPRING = {' ': 0, 'l': 1, 's': 2, 'S': 3, 'd': 4, 'y': 5, 'o': 6, 'r': 7, 'R': 8, 'w': 9, 'a': 10, 'b': 11, 'c': 12, 'D': 13, '*': 14, 'K': 15}
SPRING_COLOURS = [COAST['sand'][i] for i in (10, 11, 12, 13)] + 'f4d078 e8a050 c87040 8c4c38 d8f4e4 a4e4d8 74ccd0 4cb4c8 34a0bc ffffff 5c4438'.split()
LETTERS['spring'] = SPRING


def warm(x, y, near):
    """a pool that the ground heats: sand, a crust of pale, yellow and orange stone in steps, thin green water, then the clear"""
    d, at = rim(x, y, near, 8, ((0, 1, 1, 2, 2, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0),) * 2, 2)
    if not at:
        return None
    if d < 0:
        v = SAND_AT(x, y)
        return v if v in ('s', 'l', 'S') else 's'
    inks = '*yyoorRcb' if at in ('n', 'nw', 'in') else '*yyyoorwa'
    return inks[d] if d < len(inks) else None


SAND_AT = body('sand')


def warm_pool(s, c='o', name='warm pool (~), its rim yellow and orange'):
    from hisui import general_water
    water, flat = general_water(s, 414, 0x10)
    s.letters[c] = {'name': name, 'level': 1, **around(lambda near: s.cell([Layer(tile(near, warm, SPRING), 'spring')], 0, 0, water, False, 0x10) or flat), 'joins': ''}
    s.letters['b']['joins'] += c
    s.grounds['warm'] = water
    return s


def put_steam(s):
    """over a warm pool: one swims under it"""
    four = [(x, y) for x in (0, 1) for y in (0, 1)]
    for k, name in enumerate(('steam (~)', 'more steam (~)')):
        s.fitted(name, [Layer(steam(k), 'spring')], lambda x, y: 'warm', over=set(four), behaviour=dict.fromkeys(four, 0x10), high=dict.fromkeys(four, 1))
    return s


def steam(kind=0):
    """thin steam over a warm pool, 2 x 2; in inks of its own"""
    return vapour.wisp(32, 32, SPRING, '*w', kind, 2 - kind)


# ---- palms ---------------------------------------------------------------------------------------------------------------------------------

def palm(kind=0):
    """a palm the wind has bent to the right, 3 x 4; 1: a young one, 2 x 3"""
    w, h, foot, top, r = ((48, 64, (11, 61), (25, 21), 20), (32, 48, (11, 45), (17, 19), 13))[kind]
    c = Canvas(w, h, LEAF)
    n = foot[1] - top[1]
    for i in range(n + 1):
        t = i / n
        x = foot[0] + (top[0] - foot[0]) * t ** 1.7
        k = 3 if t < .1 else 2
        a, b = round(x) - k, round(x) + 2
        y = foot[1] - i
        c.dot(a, y, 'K').dot(b, y, 'K')
        for j in range(a + 1, b):
            c.dot(j, y, 'K' if i % 5 == 4 and j > a + 1 else 'o' if j == a + 1 else 'e' if j < b - 1 else 'b')
    c.h_line(foot[0] - 3, foot[0] + 3, foot[1] + 1, 'K')
    for x, y in ((-7, 0), (4, 0), (7, -1)) if not kind else ((-6, 0), (4, 0)):   # sand grass at its foot
        c.art(foot[0] + x, foot[1] + y - 3, ['l  l ', ' LlL ', ' dLd ', '  D  '])
    cx, cy = top[0], top[1] - 2
    fronds = ((-2.75, .8, 13), (-2.2, .82, 9), (-.35, 1.0, 12), (-.95, .95, 9), (-1.55, .72, 4), (2.9, .86, 14), (.2, 1.02, 15), (2.35, .62, 12), (.85, .72, 12))
    for a, long, fall in fronds:
        m = round(r * long * 1.5)
        back = math.cos(a) < -.2
        for i in range(m + 1):
            t = i / m
            x, y = cx + math.cos(a) * r * long * t, cy + math.sin(a) * r * long * t * .9 + fall * t * t * r / 20
            wide = 1 + 4.6 * (r / 20) * math.sin(math.pi * min(1, t * .9 + .12)) ** .8
            for j in range(round(wide) + 1):
                if (round(x) + j) % 3 == 2 and j > wide * .55:
                    continue
                ink = 'l' if j == 0 and t > .35 else 'L' if j <= wide * .4 else 'd' if j < wide * .8 else 'D'
                c.dot(round(x + (j * .3 if back else -j * .5)), round(y) + j, 'd' if a > 1.5 and ink == 'L' else ink)
    for x, y in ((-3, 2), (1, 3), (-1, 5)) if kind == 0 else ((-1, 3),):
        c.art(cx + x, cy + y, [' KK ', 'KobK', 'KbbK', ' KK '])
    return c


# ---- the landing ---------------------------------------------------------------------------------------------------------------------------

def ship():
    """The small ship to KANTO, 7 x 7: one mast, one great square sail of cream cloth in long strips, a high stern. (wood, water round it)"""
    c, f = Canvas(112, 112, HOUSE), Canvas(112, 112, SEA)
    top = lambda x: round(82 - (max(0, 34 - x) / 34) ** 1.6 * 19 - (max(0, x - 78) / 28) ** 1.7 * 15)
    keel = lambda x: 103 if 16 <= x <= 88 else 103 - round((16 - x) * 1.5) if x < 16 else 103 - round(((x - 88) / 20) ** 1.3 * 34)
    for x in range(5, 109):
        a, b = top(x), keel(x)
        if b <= a:
            continue
        if 12 < x < 100:
            c.rect(x, a - 5, x, a - 1, 'u').dot(x, a - 5, 'K').dot(x, a - 4, 't')
        for y in range(a, b + 1):
            d = y - a
            k = 'K' if d in (0, 6) or y == b else 'g' if d == 1 else 'G' if d < 4 else 'T' if d < 6 else 'W' if d in (8, 9) else 'v' if d == 10 else 'K' if d == 11 else 'u' if (y - 103) % 5 == 0 else 't' if (y - 103) % 5 == 1 else 'T'
            c.dot(x, y, k)
        if x % 13 == 5 and 14 < x < 100:
            c.rect(x, a + 12, x, b - 1, 'u')
        if x < 17 or x > 88:
            c.dot(x, b, 'K').dot(x, b - 1, 'K')
        if x == 5:
            c.v_line(x, a, b, 'K')
    for x in range(8, 30, 5):                                          # the rail of the stern
        c.v_line(x, top(x) - 11, top(x) - 4, 'K').v_line(x + 1, top(x) - 10, top(x) - 5, 't')
    for x in range(6, 31):
        c.dot(x, top(x) - 12, 'K').dot(x, top(x) - 11, 'G').dot(x, top(x) - 10, 'K')
    c.rect(54, 0, 58, 80, 'K').v_line(55, 1, 80, 'G').v_line(56, 1, 80, 't').v_line(57, 1, 80, 'T')
    for x in range(27, 88):                                            # the sail
        low = 62 + round(5 * math.sin(math.pi * (x - 27) / 60))
        for y in range(8, low + 1):
            left = round(1.6 * math.sin((y - 8) / 54 * math.pi))
            if x < 27 + left or x > 85 + left:
                continue
            seam = (x - 27) % 10
            k = 'v' if seam == 9 else 'w' if seam < 5 and y < low - 7 else 'W'
            if 26 <= y <= 31:
                k = 'c' if seam != 9 else 'u'
            if y == low or x == 27 + left or x == 85 + left:
                k = 'K'
            c.dot(x, y, k)
    c.rect(24, 5, 90, 9, 'K').h_line(25, 89, 6, 'G').h_line(25, 89, 7, 't').h_line(25, 89, 8, 'T')
    for i in range(38):                                                # ropes
        if i % 3:
            c.dot(24 - i // 3, 9 + i, 'K').dot(90 + i * 14 // 38, 9 + round(i * 1.45), 'K')
    for x, y in ((40, 74), (47, 76), (66, 75), (74, 74)):                  # bales on deck
        c.box(x, y, x + 6, y + 6, 'K', 'G').h_line(x + 1, x + 5, y + 1, 'g').v_line(x + 3, y + 1, y + 5, 'T')
    for x in range(10, 98):
        f.dot(x, 104, 'A').dot(x, 105, '*' if x % 7 < 4 else 's')
        if x % 11 in (3, 4, 5, 6):
            f.dot(x, 106, 's')
    return c, f


def goods(wide=3):
    """a heap of crates under a cloth, roped down, 3 x 2 or 2 x 2"""
    w = wide * 16
    c = Canvas(w, 32, HOUSE)
    heads = ((13, 11, 12), (32, 4, 14)) if wide == 3 else ((15, 6, 13),)
    top = {}
    for x in range(1, w - 1):
        hs = [y + (max(0, abs(x - m) - r + 5) ** 1.6) * .35 + max(0, abs(x - m) - r) * 1.7 for m, y, r in heads]
        top[x] = round(min(hs) + .8 * math.sin(x * .9))
    for x in top:
        a = top[x]
        if a > 27:
            continue
        hem = 27 - (0, 0, 1, 2, 2, 1, 0)[x % 7]
        for y in range(a, 30):
            d = y - a
            fold = (x - d // 3) % 9
            k = 'w' if d < 6 else 'W' if fold < 5 else 'v' if fold < 7 or d < 9 else 's' if fold == 8 and d > 10 else 'v'
            if y > 24 and k == 'W':
                k = 'v'
            if y > hem:
                k = 'K' if y in (hem + 1, 29) else 'T' if (x // 2) % 5 else 'u'
            c.dot(x, y, k)
    c.outline('K', True)
    for m, y, r in heads:                                               # the ropes over it
        for x in range(m - r, m + r + 1):
            if x in top and top[x] < 24:
                q = min(24, round(y + 9 + 3 * ((x - m) / r) ** 2))
                if q > top[x] + 1:
                    c.dot(x, q, 'T').dot(x, q + 1, 'u')
        for v in range(y + 1, 26):
            q = m + round((v - y) * .15)
            c.dot(q, v, 'T').dot(q + 1, v, 'u')
    return c


# ---- what the sea throws up ----------------------------------------------------------------------------------------------------------------

def pods(kind=0):
    """great ribbed seed pods, 2 x 2: 0 two of them, one split; 1 one lying"""
    c = Canvas(32, 32, HOUSE)
    for x, y, rx, ry, split in (((11, 13, 8.4, 10.4, 0), (23, 22, 7, 6.6, 1)) if not kind else ((15, 19, 13, 7.6, 0),)):
        for j in range(32):
            for i in range(32):
                a, b = (i - x) / rx, (j - y) / ry
                d = a * a + b * b
                if d > 1:
                    continue
                along = b / max(.2, math.sqrt(max(.04, 1 - a * a))) if kind else a / max(.2, math.sqrt(max(.04, 1 - b * b)))
                f = a * .5 + b * .85
                k = 'K' if d > .82 else 'u' if min(abs(along - g) for g in (-.62, -.16, .3, .72)) < .09 else 'g' if f < -.55 else 'G' if f < -.1 else 't' if f < .5 else 'T'
                if split and -.35 < a < .45 and -.5 < b < .3:
                    k = 'u' if b < .1 else 'K'
                c.dot(i, j, k)
    if kind:
        c.art(26, 15, ['KKK', 'KtTK', 'KKK'])
    else:
        c.art(10, 1, [' KK', 'KtK', 'KTK'])
    return c


def anchor():
    """an old anchor, brown and red with rust, leaning in the sand, 2 x 2"""
    c = Canvas(32, 32, HOUSE)
    body_ = set()
    def way(pts, r):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            for i in range(41):
                x, y = x0 + (x1 - x0) * i / 40, y0 + (y1 - y0) * i / 40
                body_.update((round(x) + p, round(y) + q) for p in range(r) for q in range(r))
    way([(20, 6), (13, 25)], 3)
    way([(13, 7), (27, 13)], 3)
    way([(2, 15), (3, 20), (7, 24), (13, 26), (19, 25), (24, 21)], 3)
    body_.update((x, y) for x, y in ((1, 13), (2, 12), (2, 13), (5, 15), (6, 16), (1, 14), (26, 17), (26, 18), (27, 19), (27, 18), (22, 19), (23, 19), (24, 19), (25, 19), (25, 18)))
    for a in range(24):
        x, y = 23 + 3.2 * math.cos(a * math.pi / 12), 3.6 + 3 * math.sin(a * math.pi / 12)
        body_.add((round(x), round(y)))
    for x, y in body_:
        c.dot(x, y, 'G' if (x, y - 1) not in body_ or (x - 1, y) not in body_ and (x + y) % 3 else 'c' if (x * 5 + y * 3) % 11 < 2 else 'T' if (x + 1, y) not in body_ or (x, y + 1) not in body_ else 't')
    return c.outline('K')


def iron():
    """scraps of old iron, 2 x 1"""
    c = Canvas(32, 16, HOUSE)
    c.box(2, 4, 13, 12, 'K', 't').h_line(3, 12, 5, 'G').rect(3, 10, 12, 11, 'T').rect(6, 7, 9, 9, 'K').rect(7, 8, 8, 8, 'u').dot(12, 12, 0).dot(2, 4, 0)
    c.box(17, 8, 30, 13, 'K', 'Q').h_line(18, 29, 9, 's').box(20, 3, 25, 9, 'K', 'q').h_line(21, 24, 4, 'R').dot(22, 7, 'c').dot(28, 11, 'c').dot(19, 11, 'c')
    return c


def shells(kind=0):
    c = Canvas(16, 16, SAND)
    if kind == 0:
        c.art(2, 3, [' KKKK ', 'Kp*p*K', 'K*p*pK', ' Kp*K ', '  KK  ']).art(10, 9, [' KK ', 'K*lK', 'KldK', ' KK '])
    else:
        c.art(8, 2, ['  K  ', ' KpK ', 'KKpKK', 'KpppK', ' KpK ', 'KpKpK', ' K K ']).art(1, 9, [' KKK ', 'K**lK', 'KlSdK', ' KKK '])
    return c


def ribs(kind=0):
    """the ribs of a small boat that the sand has half swallowed, 4 x 2"""
    c = Canvas(64, 32, HOUSE)
    for i in range(6):                                                  # the far ribs
        x = 9 + i * 9
        for k in range(12 + (i in (2, 3)) * 3 - (i == 4) * 6):
            q = x - round(2.6 * math.sin(k * .16))
            c.dot(q - 1, 19 - k, 'K').dot(q, 19 - k, 'T').dot(q + 1, 19 - k, 'u').dot(q + 2, 19 - k, 'K')
    for x in range(3, 60):                                              # the keel
        y = 20 + round(3 * math.sin((x - 3) / 57 * math.pi))
        for k, a in enumerate('KGtTuK'):
            c.dot(x, y + k - 2, a)
    for i in range(6):                                                  # the near ones, lit
        x, h = 8 + i * 9, (9, 14, 16, 10, 15, 11)[i]
        for k in range(h + 1):
            q, y = x + round(4 * (k / 16) ** 1.7), 26 - k
            if k == h:
                c.h_line(q, q + 2, y, 'K')
            else:
                c.dot(q - 1, y, 'K').dot(q, y, 'r' if k > h - 4 else 'G').dot(q + 1, y, 't').dot(q + 2, y, 'T').dot(q + 3, y, 'K')
    for k in range(20):                                                 # the stem
        x = 57 + round(3 * (k / 18) ** 1.4)
        c.dot(x - 1, 24 - k, 'K').dot(x, 24 - k, 'G').dot(x + 1, 24 - k, 'T').dot(x + 2, 24 - k, 'K')
    return c


def tooth(kind=0):
    """jagged rock that stands on the beach: 0 three teeth, 3 x 3; 1 one, 1 x 2. Lit from the left"""
    w, h, all_ = ((48, 48, ((10, 45, 14, 26), (36, 45, 18, 20), (23, 46, 22, 42))), (16, 32, ((7, 30, 12, 26),)))[kind]
    c = Canvas(w, h, ROCK)
    for cx, foot, wide, high in all_:                                   # foot's middle, width, height
        lean = high // 9
        for y in range(foot - high, foot + 1):
            t = (y - (foot - high)) / high
            half = max(.6, wide / 2 * t ** .75)
            mid = cx + lean * (1 - t)
            a, b = round(mid - half + (y // 5 % 2)), round(mid + half * .9 - (y // 4 % 2) * (t > .2))
            ridge = round(mid - half * .1 + (y // 6 % 3) * .7)
            for x in range(a, b + 1):
                k = 'K' if x in (a, b) or y == foot - high else 'a' if x <= a + 1 else 'b' if x < ridge - 1 else 'c' if x < ridge + 1 else 'd' if x < b - 1 else 'e'
                if k == 'b' and y % 9 == 4 and x > a + 2:
                    k = 'd'
                c.dot(x, y, k)
        for x in range(round(cx - wide / 2) + 1, round(cx + wide / 2) - 1):
            if 0 <= x < w and foot + 1 < h:
                c.dot(x, foot + 1, 'K')
    return c

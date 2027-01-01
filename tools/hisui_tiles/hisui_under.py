"""HISUI's caves, what they share: a floor, the dark mass of the rock with its wall, a shelf one climbs to, still water, light on the floor, the ways in
and out, and the things that lie there. Every cave brings its own colours.

    s = under.cave('HisuiCave', under.BROWN, {'gem': under.GEMS}, general)     # palettes rock, sea, kit, lit, then its own
    under.common(s)                                                            # . C X K m S p l and the ways out

The bank `rock` is the land's own with the pale stone's five places taken by the floor: * light, s plain, t mark, u shade, v deep.
"""
import math

import hisui
import hisui_kit as kit
import hisui_plants as plants
from build import COVERED, Layer
from canvas import Canvas
from gymkit import ellipse, line, polygon
from hisui import KIT, LETTERS, ROCK, around, dots, rim, tile

LIT = {' ': 0, '*': 1, 's': 2, 't': 3, 'u': 4, 'v': 5, 'A': 6, 'S': 7, 'T': 8, 'U': 9, 'V': 10, 'w': 11, 'W': 12, 'x': 13, 'X': 14, 'y': 15}      # in full light, in half light, light itself
GEM = {' ': 0, 'K': 1, '*': 2, 'b': 3, 'B': 4, 'D': 5, 'r': 6, 'R': 7, 'Q': 8, 'y': 9, 'Y': 10, 'O': 11, '1': 12, '2': 13, '3': 14, '4': 15}      # three stones that shine, the rock they sit in
LETTERS.update(lit=LIT, gem=GEM)
GEMS = '241c30 ffffff b8ecfc 58b0ec 2c60b0 ffb898 ec5844 9c2c3c fff0a0 f0b83c a86c28'.split()


def mix(a, b, t):
    return ''.join('%02x' % round(int(a[k:k + 2], 16) * (1 - t) + int(b[k:k + 2], 16) * t) for k in (0, 2, 4))


def rock(floor, stone, moss='8c9458 646c44', line_='2a2028', hole='161018'):
    """floor: light, plain, mark, shade, deep; stone: light to dark, six"""
    return floor.split() + moss.split() + [line_] + stone.split() + [hole]


def lit(floor, glow='ffe8a8', full=.55, half=.26, air='fffcec fff0c0 f8d880 e8b860 c08848'):
    f = floor.split()
    return [mix(c, glow, full) for c in f] + [mix(c, glow, half) for c in f] + air.split()


FLOORS = {
    'plain': ((3, 3, ['tt  ', ' tt*']), (11, 9, ['tt', ' *']), (5, 12, ['*'])),
    'pebbles': ((3, 4, [' uu ', 'u**u', ' vv ']), (10, 9, ['uu ', '**u', 'vv ']), (12, 3, ['*u', 'uv'])),
    'crack': ((2, 5, ['uu     ', '  uu   ', '    u  ', '    uu ', '      u']), (10, 11, ['tt'])),
    'chips': ((5, 3, ['*t', 'tu']), (12, 7, ['*u']), (3, 11, ['**t', 'tuu']), (10, 13, ['t'])),
}


class Under(hisui.Hisui):
    """a set of one cave. Its ground is the cave's floor, wherever the shared drawings say `lawn`"""

    def __init__(self, name, banks, general, marks=None):
        hisui.Set.__init__(self, name, banks, general)
        self.theme, self.noted, self.noting, self.edges = banks, {}, False, {}
        self.marks = {**FLOORS, **(marks or {})}
        self.shown = '.'
        f = self.floor('plain')
        self.grounds = {k: [self.piece(f.px[y:y + 8, x:x + 8], 'rock') for y in (0, 8) for x in (0, 8)] for k in ('lawn', 'floor')}

    def fit(self):
        """the rock beside a wall's end: where it meets a floor it has its rim, whatever lies below it"""
        rock_, floors_ = self.letters.get('C', {}), ''.join(c for c, r in self.letters.items() if not r.get('solid'))
        if 'W' in rock_.get('against', {}) and floors_:
            rock_['against'] = {floors_: {'blob': rock_['blob']}, **rock_['against']}
        super().fit()

    def floor(self, kind):
        at = dots('s', self.marks[kind])
        return tile(255, lambda x, y, n: at(x, y), ROCK)


def cave(name, colours, own, general, marks=None):
    """colours: {'rock': .., 'sea': .., 'kit': .., 'lit': ..}"""
    return Under('gTileset_' + name, {**colours, **own}, general, marks)


# ---- the ground --------------------------------------------------------------------------------------------------------------------------

def floors(s, name='cave floor', loose=('pebbles', 'crack', 'chips')):
    s.letters['.'] = {'name': name, 'fill': [s.metatile(s.grounds['floor'], [0] * 4, 0)], 'loose': [s.ground_tile([Layer(s.floor(k), 'rock')]) for k in loose]}


def roof(s, ink='e', marks=((4, 4, ['ff ', ' f']), (11, 10, ['ff'])), bank='rock'):
    """the top of the rock that nobody treads: nearly flat, darker than the floor"""
    at = dots(ink, marks)
    c = tile(255, lambda x, y, n: at(x, y), LETTERS[bank])
    s.grounds['roof'] = [s.piece(c.px[y:y + 8, x:x + 8], bank) for y in (0, 8) for x in (0, 8)]
    return s


def shelf(s, c='m', name='floor of the high shelf'):
    """the floor again, a step lighter, for what lies above: one sees at once which floor is the higher one"""
    at = dots('*', ((3, 3, ['ss  ', ' ss']), (11, 9, ['ss']), (6, 12, ['ss ', ' s'])))
    t = tile(255, lambda x, y, n: at(x, y), ROCK)
    s.grounds['shelf'] = [s.piece(t.px[y:y + 8, x:x + 8], 'rock') for y in (0, 8) for x in (0, 8)]
    s.letters[c] = {'name': name, 'fill': [s.metatile(s.grounds['shelf'], [0] * 4, 0)]}


def walls(s, holds='X', high='K', faces=None):
    """`C` the rock from above, dark, with a light rim; `W` its wall towards the room, two rows; `X` the climbable face; `K` the edge of a shelf
    whose top is `m`. faces: other rows of eight for the wall: (upper, middle, foot)"""
    H = hisui
    hisui.cliff(s, '?C', top='roof', holds='', out='floor', faces=faces)
    r = s.letters.pop('?C')['rock']
    o, f = r['outer'], r['flat']
    s.letters['C'] = {'name': 'the rock from above, dark', 'solid': True, 'blob': o, 'inner': {k: r['joint'][k] for k in ('tl', 'tr')},
                      'thin': {'h': [o[6], o[7], o[8]], 'v': [f, f, f], 'one': o[7]}, 'against': {'W': {'blob': [*o[:3], *o[3:6], *o[3:6]]}}}
    p = H.rock_pieces(s, False, faces or (H.WALL_A, H.WALL_B, H.FOOT))
    lip, a, b, foot, (west, east), (fl, fr) = p['lip'], p['a'], p['b'], p['foot'], p['end'], p['last']
    (sl, *_), (_, sr, *_) = p['s']
    up, floor = s.grounds['roof'], s.grounds['floor']
    cell = lambda q, ground: s.metatile([ground[k] for k in range(4)], q, COVERED)
    T = [cell([sl, p['s'][0][1], west[1], b[1]], up), cell([*lip, *b], up), cell([p['s'][1][0], sr, b[0], east[1]], up)]
    M = [cell([west[0], a[1], west[1], b[1]], up), cell([*a, *b], up), cell([a[0], east[0], b[0], east[1]], up)]
    F = [cell([west[0], a[1], fl, foot[1]], floor), cell([*a, *foot], floor), cell([a[0], east[0], foot[0], fr], floor)]
    s.letters['W'] = {'name': 'wall of the cave, two rows', 'solid': True, 'blob': [*T, *M, *F], 'thin': {'h': [o[6], o[7], o[8]], 'v': [T[1], M[1], F[1]], 'one': o[7]}, 'joins': 'C'}
    s.wall_ids = T[1], F[1]
    if high:                                                           # the edge of the shelf is of the same make as the wall
        hisui.cliff(s, high, top='shelf', holds=holds, out='floor', name='edge of the high shelf', faces=faces)
    return s


def tarn(x, y, near):
    """still water in a hollow of the floor: the far bank shows its broken side, the near one a lip"""
    d, at = rim(x, y, near, 8)
    if not at:
        return None
    if d < 0:
        return 's'
    inks = {'n': '*cdeK', 'nw': '*cdK', 'in': '*eK', 's': 't*K', 'sw': '*dK', 'is': '*K', 'w': '*dK'}[at]
    return inks[d] if d < len(inks) else None


def water(s, c='p', name='still water of the cave', edge=tarn):
    hisui.fresh(s, c, edge, name, 'rock')
    s.letters[c]['joins'] = 'CKW'


# ---- light -------------------------------------------------------------------------------------------------------------------------------

def pool(s, c='l', name='light on the floor, walked on', marks='plain', joins=''):
    """a round pool of light in two steps, soft at the rim; three by three or more"""
    at = dots('s', s.marks[marks])

    def colour(x, y, near):
        d, side = rim(x, y, near, 15 if near & 5 and near & 10 else 9, ((0, 0, 1, 1, 2, 2, 1, 1, 0, 0, 1, 1, 2, 2, 1, 1), (0, 1, 1, 2, 2, 1, 1, 0, 0, 1, 1, 2, 2, 1, 1, 0)), 2.5)
        k = at(x, y)
        if not side:
            return k
        if d < 1 or d == 1 and (x + y) % 2:
            return None
        return k if d > 7 or d == 7 and (x + y) % 2 else 'A' if k == '*' else k.upper()
    s.letters[c] = {'name': name, **around(lambda near: s.ground_tile([Layer(tile(near, colour, LIT), 'lit')], 0, 'floor')), 'joins': joins}
    s.grounds['light'] = s.meta[s.letters[c]['blob'][4] - 512][:4]


def oval(w, h, bank_marks, air=False, full=.6):
    """a light on the floor, w x h tiles: full in the middle, half round it, the two steps joined by a row of broken dots. No light falls in a true
    round: its rim swells and shrinks. full: how much of it is in full light"""
    c = Canvas(w * 16, h * 16, LIT)
    at = dots('s', bank_marks)
    for y in range(c.h):
        for x in range(c.w):
            u, v = (x - c.w / 2 + .5) / (c.w / 2 - .5), (y - c.h / 2 + .5) / (c.h / 2 - .5)
            turn = math.atan2(v, u)
            d = math.hypot(u, v) * (1.07 + .05 * math.sin(3 * turn + .7) + .035 * math.sin(5 * turn + 2) + .02 * math.sin(11 * turn))
            k = at(x % 16, y % 16)
            if d < full or d < full + .05 and (x + y) % 2:
                c.dot(x, y, 'w' if air and d < .2 else k)
            elif d < .96 or d < 1 and (x + y) % 2:
                c.dot(x, y, 'A' if k == '*' else k.upper())
    return c


def ovals(s, name='round light on the floor', sizes=((5, 4),), ground='floor'):
    """pools of light one walks on, for a gap in the roof, a fire, a thing that glows"""
    for n, (w, h) in enumerate(sizes):
        s.fitted(name + ('' if not n else ', large' if n == 1 else ', small'), [Layer(oval(w, h, s.marks['plain']), 'lit')], lambda x, y: ground,
                 walk={(x, y) for x in range(w) for y in range(h)}, on=0, note='one walks through it')


def lit_floor(s, light, over):
    """what is drawn over the walker cannot carry the light under it as well: in those cells the light is the ground, and leaves the stamp's picture"""
    for x, y in over:
        px = light.px[y * 16:y * 16 + 16, x * 16:x * 16 + 16]
        s.grounds['lit %d %d' % (x, y)] = [s.piece(px[b:b + 8, a:a + 8], 'lit') for b in (0, 8) for a in (0, 8)]
        px[:] = 0


def in_light(s, name, thing, bank, w=5, h=4, at=(2, 1), shut=(), over=(), full=.44):
    """`thing` (a canvas) with its round light under it, all one stamp. shut: the cells one cannot walk on"""
    c = Canvas(w * 16, h * 16, LETTERS[bank])
    c.px[at[1] * 16:at[1] * 16 + thing.h, at[0] * 16:at[0] * 16 + thing.w] = thing.px
    light = oval(w, h, s.marks['plain'], full=full)
    lit_floor(s, light, over)
    s.fitted(name, [Layer(light, 'lit'), Layer(c, bank)], lambda x, y: 'lit %d %d' % (x, y) if (x, y) in over else 'floor',
             walk={(x, y) for x in range(w) for y in range(h)} - set(shut), over=set(over), on=0, note='its light lies on the floor round it and is walked on')


def way_out(s, wide=3, name='way out'):
    """the last two rows before the open air, on the plan's south rim: daylight comes in over the floor. One leaves by the lower row"""
    w = wide * 16
    c = Canvas(w, 32, LIT)
    at = dots('s', s.marks['plain'])
    for y in range(32):
        for x in range(w):
            d = math.hypot((x - w / 2 + .5) / (w / 2 - 1), (31.5 - y) / 27)
            k = at(x % 16, y % 16)
            if d < .52 or d < .56 and (x + y) % 2:
                c.dot(x, y, 'w' if y > 28 - abs(x - w / 2) * .15 else k)
            elif d < .9 or d < .96 and (x + y) % 2:
                c.dot(x, y, 'A' if k == '*' else k.upper())
    s.fitted(name, [Layer(c, 'lit')], lambda x, y: 'floor', walk={(x, y) for x in range(wide) for y in (0, 1)}, behaviour={(x, 1): 0x65 for x in range(wide)}, on=0,
             note='on the last two rows of the plan, over the floor; one leaves by its lower row, southward')
    s.things[name]['doors'] = [[x, 1] for x in range(wide)]


def mouths(s, day=True, dark=True, wide=()):
    """ways on in the wall to the north: `cave mouth` leads deeper, `mouth to the daylight` out. 3 x 2 into the wall `W`, foot on foot"""
    for w in (1, *wide):
        said = 'wide ' if w == 2 else ''
        for how in ('dark', 'day'):
            if not (dark if how == 'dark' else day):
                continue
            c = kit.mouth(w)
            layers = [Layer(c, 'rock')]
            if how == 'day':
                air = Canvas(c.w, c.h, LIT).rect(0, 0, c.w - 1, c.h - 1, 'w')
                for y in range(c.h):
                    for x in range(c.w):
                        if c.px[y, x] == ROCK['x']:
                            c.px[y, x] = 0
                            if y < 12:
                                air.dot(x, y, 'x')
                air.rect(0, 12, c.w - 1, 14, 'W')
                for y in range(0, c.h, 8):                              # a tile has two pictures at most: the air fills its tile, or is not there
                    for x in range(0, c.w, 8):
                        if c.px[y:y + 8, x:x + 8].all():
                            air.px[y:y + 8, x:x + 8] = 0
                layers = [Layer(air, 'lit'), Layer(c, 'rock')]
            name = said + ('cave mouth' if how == 'dark' else 'mouth to the daylight')
            s.thing(name, layers, 0, door=(1, 1), on=True)
            if w == 2:
                i, t = s.things[name]['ids'][1][2], s.things[name]
                t['ids'][1][2] = s.metatile(s.meta[i - 512][:4], s.meta[i - 512][4:], s.attr[t['ids'][1][1] - 512])


# ---- what lies about ---------------------------------------------------------------------------------------------------------------------

def crystal(c, x, foot, lean, h, r, inks):
    """one six-sided crystal: three faces, a cut top. inks: light, plain, dark"""
    a, b, d = inks
    tx = x + lean
    polygon(c, [(x - r - 1, foot + 1), (tx - r - 1, foot - h + r), (tx, foot - h - r - 1), (tx + r + 1, foot - h + r), (x + r + 1, foot + 1)], 'K')
    polygon(c, [(x - r, foot), (tx - r, foot - h + r), (tx, foot - h - r), (tx + r, foot - h + r), (x + r, foot)], b)
    polygon(c, [(x - r, foot), (tx - r, foot - h + r), (tx, foot - h - r), (tx - r * .2, foot - h + r * 1.3), (x - r * .2, foot)], a)
    polygon(c, [(x + r * .5, foot), (tx + r * .5, foot - h + r), (tx + r, foot - h + r), (x + r, foot)], d)
    c.dot(round(tx - r * .5), round(foot - h + r), '*').dot(round(tx - r * .5), round(foot - h + r) + 1, '*')
    return c


KINDS = {'blue': 'bBD', 'red': 'rRQ', 'gold': 'yYO'}


def gems(rock_):
    """the bank `gem` of a cave whose rock is `rock_` (its bank's colours)"""
    return GEMS + [rock_[8], rock_[10], rock_[11], rock_[12]]


def lumps(s, kinds=('blue', 'red', 'gold')):
    """ore to break: a rock with crystals out of its top, 2 x 2, and small ones in the ground, 1 x 1"""
    for k in kinds:
        c = plants.stone(Canvas(32, 32, GEM), 15.5, 21.5, 14.4, 9.4, '12334')
        for x, y, lean, h, r in ((8, 21, -4, 8, 3), (24, 22, 4, 7, 3), (16, 23, 0, 13, 4)):
            crystal(c, x, y, lean, h, r, KINDS[k])
        plants.stone(c, 26, 27, 4.6, 3.6, '12334'), plants.stone(c, 5, 27.4, 3.8, 3.2, '12334')
        s.thing('lump of ore, ' + k, [Layer(c, 'gem')], 0, on=True)
        c = Canvas(16, 16, GEM)
        crystal(c, 5, 12, -2, 4, 2, KINDS[k]), crystal(c, 10, 13, 1, 7, 2, KINDS[k])
        c.h_line(2, 13, 14, '4')
        s.thing('crystals in the ground, ' + k, [Layer(c, 'gem')], 0, on=True)


def on_wall(s, name, canvas, bank, on=1):
    """a stamp for the two rows of a rock's wall: the picture lies on the wall's own pieces; nothing may be drawn on the first eight rows, where
    the dark top hangs over"""
    w, ids = canvas.w // 16, []
    for y, i in enumerate(s.wall_ids):
        m, row = s.meta[i - 512], []
        for x in range(w):
            tiles = [canvas.px[y * 16 + b:y * 16 + b + 8, x * 16 + a:x * 16 + a + 8] for b in (0, 8) for a in (0, 8)]
            words = [s.piece(q, bank) if q.any() else 0 for q in tiles]
            low = [m[4 + k] if y or k > 1 else m[k] for k in range(4)]
            up = [words[k] if y or k > 1 else m[4 + k] for k in range(4)]
            row.append(s.metatile(low, up, COVERED))
        ids.append(row)
    s.things[name] = {'ids': ids, 'solid': [[1] * w] * 2, 'over': [[0] * w] * 2, 'on': on, 'note': 'on the two rows of the wall `W`'}
    s.used[name] = '-'
    return s


def glitter(s, kinds=('blue', 'red', 'gold')):
    """ore that glints in the wall, one tile wide, for the wall of `C`"""
    for n, k in enumerate(kinds):
        c, (a, b, d) = Canvas(16, 32, GEM), KINDS[k]
        for x, y, r in (((3, 12, 2), (10, 17, 3), (4, 23, 2)), ((10, 11, 2), (4, 17, 3), (11, 24, 2)), ((7, 12, 3), (12, 19, 2), (3, 21, 2)))[n % 3]:
            for v in range(-r, r + 1):
                e = r - abs(v)
                c.h_line(x - e, x + e, y + v, b).dot(x - e, y + v, a).dot(x + e, y + v, d)
            c.dot(x, y - r, a).dot(x - 1, y - r + 1, '*').dot(x, y + r, 'K').dot(x + r, y + 1, 'K').dot(x + r - 1, y + r - 1, 'K')
        on_wall(s, 'glitter in the wall, ' + k, c, 'gem')


# ---- rock that stands ----------------------------------------------------------------------------------------------------------------------

def needle(c, x, foot, h, r, ramp='abcde', line_='K'):
    """a stone grown up from the floor drop by drop: a cone with rings"""
    for y in range(h + 1):
        w = r * (y / h) ** .75 + .6 + (.7 if y % 7 in (5, 6) and y > 4 else 0)
        for i in range(math.floor(x - w - 1), math.ceil(x + w + 1) + 1):
            f = (i - x) / (w + .01)
            if abs(f) <= 1 + 1 / w:
                k = line_ if abs(f) > 1 else ramp[0 if f < -.55 else 1 if f < -.1 else 2 if f < .3 else 3 if f < .65 else 4]
                c.dot(i, foot - h + y, ramp[4] if y % 7 == 6 and k != line_ and f > -.3 else k)
    c.h_line(math.floor(x - r + .5), math.ceil(x + r - .5), foot + 1, line_)
    return c.dot(round(x), foot - h - 1, line_)


def needles(s, ramp='abcde', bank='rock', said='', on=True):
    """drip stones: one of 1 x 2, a group of 2 x 2"""
    letters = LETTERS[bank]
    c = needle(needle(Canvas(16, 32, letters), 7.5, 29, 24, 5.4, ramp), 12, 30, 7, 2.4, ramp)
    s.thing(said + 'drip stone', [Layer(c, bank)], 1, on=on)
    c = needle(needle(needle(Canvas(32, 32, letters), 9, 27, 21, 5, ramp), 21, 28, 15, 4.6, ramp), 14.5, 30, 9, 3.6, ramp)
    s.thing(said + 'drip stones', [Layer(c, bank)], 1, on=on)


def grown(wide=2, high=4, ramp='abcde', bank='rock', broken=False, pool_='', seed=0):
    """a column where the stone of the roof and of the floor have met: a lumpy cap with drip stones hanging round it, a waist that no two sides have
    alike, long ridges down it, smaller stones grown up at its foot. `pool_`: two inks of a frozen or wet place round the foot"""
    w, h = wide * 16, high * 16
    c, m, big = Canvas(w, h, LETTERS[bank]), w / 2 - .5, w / 2 - 1.5
    top, last = h * .42 if broken else 0, len(ramp) - 1
    if pool_:
        ellipse(c, m, h - 5, m, 4.6, pool_[1]), ellipse(c, m - .6, h - 5.4, m - 1.4, 3.4, pool_[0])
    wave = lambda y, k: math.sin(y * .19 + k + seed) * .055 + math.sin(y * .47 + 2.1 * k + seed) * .035

    def body(y0, y1, half, dx=0, tilt=0):
        for y in range(round(y0), round(y1)):
            t = max(0, min(1, (y - y0) / max(1, y1 - 1 - y0)))
            l, r = half(t, 0), half(t, 1)
            x0, x1 = m + dx + tilt * t - l, m + dx + tilt * t + r
            for x in range(max(0, round(x0)), min(w - 1, round(x1)) + 1):
                f = 2 * (x - x0) / max(1, x1 - x0) - 1
                ridge = math.sin(f * (5.5 if wide < 3 else 9) + .9 * math.sin(y * .11 + seed) + seed)
                k = (f + .75) * last / 1.6 + ridge * .75
                k = max(0, min(last, round(k)))
                edge = x <= round(x0) or x >= round(x1)
                c.dot(x, y, 'K' if edge or y == round(y1) - 1 and abs(f) < .95 else ramp[k])
    waist = lambda t, side: big * (.56 + .3 * abs(2 * t - .9) ** 2.4 + (wave(t * h, side * 1.7)))
    body(top, h - 3, waist)
    if broken:
        for x in range(w):
            for y in range(int(top), int(top + 5 + 3 * math.sin(x * .9))):
                c.dot(x, y, 0)
        c.outline('K', True)
    else:
        n = 5 if wide < 3 else 9                                              # the drip stones that hang from the cap, the outer ones free of the waist
        for i in range(n):
            u = -1 + 2 * i / (n - 1)
            long_, r0 = h * (.30 + .16 * ((i * 5 + seed) % 3) - .10 * (1 - abs(u))), (2.7 if wide < 3 else 3.8) + (i * 7 % 3) * .5
            body(5, 5 + long_, lambda t, side: r0 * max(0, 1 - t) ** .8 + .3, u * (big - r0 - .3))
        depth = 5 if wide < 3 else 7
        for x in range(w):                                                    # the cap: broken stone, lit from above
            q = 1 - abs((x - m) / m) ** 5
            y0, y1 = round((1 - q) * depth * .9 + 1 + math.sin(x * .8 + seed) * .9), round(depth + 3 + math.sin(x * 1.1 + seed) * 1.4 - (1 - q) * 3)
            c.rect(x, 0, x, max(0, y0), 0)
            for y in range(y0, y1 + 1):
                c.dot(x, y, 'K' if y in (y0, y1) or x in (0, w - 1) else ramp[0] if y < y0 + 3 and (x * 5) % 13 else ramp[1] if y < y1 - 1 else ramp[min(last, 3)])
    n = 4 if wide < 3 else 7
    for i in range(n):                                                        # and what grew at the foot
        u = -1 + 2 * i / (n - 1)
        up, r0 = (4, 9, 6, 11, 5, 8, 6)[(i + seed) % 7] * (1 if wide < 3 else 1.5), (2.6 if wide < 3 else 3.6)
        foot = h - 1 - (2 if abs(u) > .9 else 0)
        body(foot - up, foot, lambda t, side: r0 * t ** .7 + .3, u * (big - r0 - .4))
    return c


def rubble(s, on=True):
    s.thing('fallen rocks', [Layer(kit.fallen(), 'rock')], 0, on=on)
    s.thing('fallen rocks, cleared', [Layer(kit.fallen(True), 'rock')], 0, [(1, 0), (2, 0), (1, 1), (2, 1)], on=on)


# ---- fire ----------------------------------------------------------------------------------------------------------------------------------

def torches(s, lit_=True, out=True):
    """a torch on a pole, burning or cold, 1 x 2. The burning one belongs on the light `l`"""
    if lit_:
        s.thing('burning torch', [Layer(kit.torch(), 'kit')], 1, on=True)
        in_light(s, 'burning torch in its light', kit.torch(), 'kit', 5, 4, (2, 1), {(2, 2)}, {(2, 1)})
    if out:
        c = kit.torch()
        c.rect(3, 0, 12, 9, 0).rect(6, 7, 9, 9, 'V').h_line(6, 9, 6, 'K').v_line(5, 7, 9, 'K').v_line(10, 7, 9, 'K').dot(7, 7, 'v')
        s.thing('cold brand on a pole', [Layer(c, 'kit')], 1, on=True)

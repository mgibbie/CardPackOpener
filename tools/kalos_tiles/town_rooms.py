"""What the cafes, shops, offices and hotels of Kalos share: the room itself (wall, floor, its shade, partitions) and how a thing stands in it.

A room's look has a palette of its own in the letters ROOM; furniture is drawn in FIT, so that one drawing serves a cream cafe and a red one,
and bright small things in furniture.GEAR. Every thing throws its shade on the floor to the right of it and below it, by the 8 pixels of a piece.
"""
import base64
import math

import numpy as np

import furniture as f
import gamedata
from build import COVERED, Layer, Set
from canvas import Canvas
from grounds import depth, letter

# K line  * w v wall  l m d D wainscot, light to deep  a b floor and its second tone  f its line  c e h the same three in the shade  y accent
ROOM = {c: i for i, c in enumerate(' K*wvlmdDabfcehy')}
# K line  * w v white cloth and its shade  l m d D wood  r R u cloth  y Y gold  g G metal
FIT = {c: i for i, c in enumerate(' K*wvlmdDrRuyYgG')}
GEAR = f.GEAR
SHADE = {'a': 'c', 'b': 'e', 'f': 'h'}
WALL, LOW, AGAINST, FREE, FREE3 = ('top', 'low'), ('low', 'floor'), ('top', 'low', 'floor'), ('open', 'open'), ('open',) * 3
WAY, COUNTER, OUT = 0x60, 0x80, 0x65
OLD = 'generic_building'


def colours(line):
    c = line.split()
    assert len(c) == 15, line
    return c


def tile(letters, colour):
    return Canvas(16, 16, letters).fill(lambda x, y: True, colour)


def cap(y):
    """the top of every wall: the pale edge of the ceiling and the line under it"""
    return '*' if y < 5 else 'v' if y == 5 else 'K' if y == 6 else None


def rim(edge, line, body, dot):
    """a carpet: a dark line, a border, a thin line of gold and a body with dots"""
    def colour(x, y, near):
        d = depth(x, y, near)[0]
        return 'K' if d == 0 else edge if d < 3 else line if d == 3 else dot if d > 5 and x % 8 in (3, 4) and y % 8 in (3, 4) else body
    return colour


class Rooms:
    def __init__(self, name, banks):
        old = gamedata.read('tilesets/emerald_%s_pal.json' % OLD)
        self.metas = gamedata.read('tilesets/emerald_secondary_%s_metatiles.json' % OLD)
        raw = np.frombuffer(base64.b64decode(old['idx']), np.uint8)
        self.flat = np.stack([raw >> 4, raw & 15], 1).reshape(old['h'], old['w'])
        banks = dict({k: colours(v) for k, v in banks.items()}, plant=[c[1:] for c in old['pals'][10]][1:], gear=f.GEAR_COLOURS)
        self.s = s = Set(name, banks, gamedata.read('tilesets/emerald_building_pal.json')['pals'][:6])
        s.table = {'primary': 'gTileset_Building'}
        self.ground, self.dark, self.tall = {}, {}, set()

    def words(self, i):
        return self.s.meta[i - 512][:4]

    def look(self, look, bank, wall, floor, top, low, under, mid=None, names=('wall', 'floor'), joins='ro', tall=False):
        """a wall of two or three rows and its floor. top, low, mid, under: colour(x, y) of a 16x16 tile in ROOM.
        tall: the wall always has its middle row, so a thing against it stands in the two lower ones"""
        s = self.s
        if tall:
            self.tall.add(look)
        plain = lambda colour: s.ground_tile([Layer(tile(ROOM, colour), bank)], 0, None)
        t, l = plain(lambda x, y: cap(y) or top(x, y)), plain(low)
        m = plain(mid or top)
        shade = lambda x, y: SHADE.get(under(x, y), under(x, y))
        L, D = plain(under), plain(shade)
        H = s.metatile([self.words(D)[0], self.words(L)[1], self.words(D)[2], self.words(L)[3]], [0] * 4, 0)
        s.letters[wall] = {'name': names[0], 'solid': True, 'edges': True, 'blob': [t] * 3 + [m] * 3 + [l] * 3, 'thin': {'h': [l] * 3, 'v': [t, m, l]}}
        s.letters[floor] = {'name': names[1], 'edges': True, 'joins': joins, 'blob': [D] * 3 + [H, L, L] * 2, 'thin': {'v': [D, H, H], 'h': [D] * 3, 'one': D}}
        for row, i in (('top', t), ('mid', m), ('low', l), ('floor', D), ('open', L)):
            self.ground[look, row] = self.words(i)
            self.dark[look, row] = self.words(D) if row in ('floor', 'open') else self.words(i)
        return self

    def tiled(self, c, name, bank, letters, pattern, **rule):
        """a patch of another floor: the same tile everywhere"""
        i = self.s.ground_tile([Layer(tile(letters, pattern), bank)], 0, None)
        self.s.letters[c] = dict({'name': name, 'fill': [i]}, **rule)
        return i

    def partition(self, c, bank, name='partition seen from above'):
        """the top of a wall inside a room: white, a line where the floor meets it. Its face is the wall's own two rows, set right below"""
        def colour(x, y, near):
            if y == 0 and not near & 1 or x == 0 and not near & 8 or x == 15 and not near & 2 or (x, y) == (0, 0) and not near & 128 \
                    or (x, y) == (15, 0) and not near & 16 or near & 4 and ((x, y) == (0, 15) and not near & 64 or (x, y) == (15, 15) and not near & 32):
                return 'K'
            return 'v' if x == 14 and not near & 2 else '*'
        s = self.s
        l = letter(s, name, bank, ROOM, colour, ground=None, solid=True, edges=True)
        # at the map's upper edge the top of a wall going down runs into the ceiling line of the walls beside it
        first = tile(ROOM, lambda x, y: '*' if y < 5 else 'K' if x in (0, 15) else 'v' if x == 14 else '*')
        l['thin']['v'][0] = s.ground_tile([Layer(first, bank)], 0, None)
        s.letters[c] = l

    def rug(self, c, name, look, bank, letters, colour, dark):
        """colour(x, y, near) in the bank's letters; dark: {letter: the letter for it in the shade}"""
        s = self.s
        l = s.letters[c] = letter(s, name, bank, letters, colour, ground=None)
        self.ground[look, 'open'] = self.words(l['blob'][4])
        shade = tile(letters, lambda x, y: dark.get(colour(x, y, 255), colour(x, y, 255)))
        self.dark[look, 'open'] = self.words(s.ground_tile([Layer(shade, bank)], 0, None))

    def put(self, name, quads, rows, looks, solid=None, doors=None, behaviour=None, over=(), shade=True, elevation=None, by_wall=False, near=False):
        """quads: {(x, y): (word, how much of it is filled)} by 8 pixels. One stamp for every look, the first under the bare name.
        near: the same again with its first row in the shaded row under the wall"""
        if near:
            self.put(name + ' next to the wall', quads, ('floor',) + tuple(rows[1:]), looks, solid, doors, behaviour, over, shade, elevation)
        s = self.s
        w, h = max(x for x, y in quads) // 2 + 1, len(rows)
        full = lambda x, y: quads.get((x, y), (0, 0))[1]
        for look, side in [(k, False) for k in looks] + ([(k, True) for k in looks] if by_wall else []):
            stand = ['mid' if row == 'top' and look in self.tall else row for row in rows]
            ids, hard = [], []
            for y in range(h):
                ids.append([]), hard.append([])
                for x in range(w):
                    lower, upper, any_, share, top = [0] * 4, [0] * 4, False, 0, y in over
                    for k in range(4):
                        a, b = x * 2 + k % 2, y * 2 + k // 2
                        word, part = quads.get((a, b), (0, 0))
                        dim = shade and b // 2 not in over and (full(a - 1, b - 1) >= .5 or full(a, b - 1) >= .5) or side and a == 0
                        base = (self.dark if dim and rows[y] == 'open' else self.ground)[look, stand[y]][k]
                        if part == 1 and not top:
                            lower[k] = word
                        else:
                            lower[k], upper[k] = base, word
                        any_, share = any_ or bool(word) or dim and rows[y] == 'open', share + part / 4
                    if not any_:
                        ids[-1].append(None), hard[-1].append(0)
                        continue
                    attribute = (behaviour or {}).get((x, y), 0) | (COVERED if any(upper) and not top else 0)
                    ids[-1].append(s.metatile(lower, upper, attribute))
                    hard[-1].append(1 if rows[y] in ('top', 'mid', 'low') else 0 if top or share < .3 else 1)
            t = {'ids': ids, 'solid': solid or hard}
            if doors:
                t['doors'] = [list(d) for d in doors]
            if elevation is not None:
                t['elevation'] = [[elevation] * w for _ in rows]
            title = name + (' at the left wall' if side else '')
            s.things[title if look == looks[0] else '%s on %s' % (title, look)] = t

    def drawn(self, name, canvas, bank, rows, looks, **how):
        s, quads = self.s, {}
        if canvas.w % 16 or canvas.h != len(rows) * 16:
            raise ValueError('%s is %dx%d for %d rows' % (name, canvas.w, canvas.h, len(rows)))
        before = len(s.pieces), len(s.meta)
        for b in range(canvas.h // 8):
            for a in range(canvas.w // 8):
                px = canvas.px[b * 8:b * 8 + 8, a * 8:a * 8 + 8]
                quads[a, b] = s.piece(px, bank), float((px > 0).mean())
        self.put(name, quads, rows, looks, **how)
        s.used[name] = '%d/%d' % (len(s.pieces) - before[0], len(s.meta) - before[1])

    def hoenn(self, name, ids, rows, looks, **how):
        """a thing of Hoenn's own houses, standing in these"""
        quads = {}
        for y, row in enumerate(ids):
            for x, i in enumerate(row):
                for k, t in enumerate(self.metas['metatiles'][i - 512][4:]):
                    n, flip = (t & 0x3FF) - 512, t & 0xC00
                    if n > 0:
                        px = self.flat[n // 16 * 8:n // 16 * 8 + 8, n % 16 * 8:n % 16 * 8 + 8]
                        word = self.s.piece(px, 'plant')
                        quads[x * 2 + k % 2, y * 2 + k // 2] = word ^ flip if word else 0, float((px > 0).mean())
        self.put(name, quads, rows, looks, **how)

    def plants(self, looks):
        self.hoenn('plant', [[546], [554]], FREE, looks, solid=[[0], [1]], over=(0,), by_wall=True)
        self.hoenn('plant by the wall', [[656], [664]], LOW, looks, solid=[[1], [1]])

    def mat(self, bank, look, name='mat'):
        self.drawn(name, mat(), bank, ('open',), [look], solid=[[0, 0]], doors=[(0, 0), (1, 0)], behaviour={(0, 0): OUT, (1, 0): OUT}, elevation=0, shade=False)

    def stairs(self, bank, looks, name='stairs up', up=True):
        self.drawn(name, stairwell(up), bank, WALL, looks, solid=[[1, 1, 1], [1, 0, 1]], doors=[(1, 1)], behaviour={(1, 1): WAY})

    def lift(self, bank, looks, name='lift'):
        self.drawn(name, lift(), bank, WALL, looks, solid=[[1, 1], [0, 0]], doors=[(0, 1), (1, 1)], behaviour={(0, 1): WAY, (1, 1): WAY})


# ---- things in FIT that more than one of the sets has

def mat():
    c = Canvas(32, 16, FIT)
    c.box(0, 0, 31, 15, 'K', 'R').box(2, 2, 29, 13, 'Y').rect(3, 3, 28, 12, 'r')
    for x in range(5, 28, 4):
        for y in (5, 9):
            c.rect(x, y, x + 1, y + 1, 'R')
    return c


def stairwell(up):
    """a stair in the wall, three wide; its middle is the way"""
    c = Canvas(48, 32, FIT)
    c.box(9, 3, 38, 31, 'K', 'm').h_line(10, 37, 4, 'l').v_line(10, 5, 31, 'l').v_line(37, 5, 31, 'd').box(13, 7, 34, 32, 'K', 'D')
    for k in range(6 if up else 5):
        # up: every step shows and the light is above; down: the steps grow narrow and are lost in the dark
        y, a = 28 - k * 4, k // 2 if up else k + k // 2
        c.rect(14 + a, y, 33 - a, y + 2, 'dmmllv'[k] if up else 'lmmdd'[k]).h_line(14 + a, 33 - a, y + 3, 'D' if up and k < 2 else 'd' if up or k < 3 else 'K')
        if up:
            c.rect(14, y, 13 + a, y + 3, 'D').rect(34 - a, y, 33, y + 3, 'D')
    return c


def lift():
    """two steel doors in a frame, the floor shown above them"""
    c = Canvas(32, 32, FIT)
    c.box(1, 1, 30, 31, 'K', 'G').h_line(2, 29, 2, 'g').v_line(2, 2, 31, 'g').box(10, 3, 21, 7, 'K', 'D').rect(12, 5, 13, 5, 'Y').rect(15, 5, 16, 5, 'y')
    c.box(4, 9, 27, 32, 'K', 'g').v_line(5, 10, 31, '*').v_line(14, 10, 31, 'G').h_line(5, 15, 10, 'w')
    for k in range(4):
        c.dot(12 - k, 13 + k, '*').dot(12 - k, 14 + k, '*')
    return c.v_line(15, 9, 31, 'K').mirror()


def ellipse(cx, cy, rx, ry):
    return lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1


def plate(c, x, y, food=''):
    c.art(x, y, ['  GGGG  ', ' G****G ', 'G**ww**G', 'G*wwww*G', 'G**ww**G', ' G****G ', '  GGGG  '])
    return c.art(x + 2, y + 2, {'': [], 'fish': ['rRr ', 'RrrR'], 'steak': [' dd ', 'dmmd'], 'cake': [' yy ', 'YddY']}[food])


def cup(c, x, y):
    return c.art(x, y, [' KKKK  ', 'K*DD*KK', 'Kw**vKK', 'KvwwvK ', ' KKKK  '])


def side_chair():
    """a chair seen from its side, its back to the left"""
    return Canvas(16, 16, FIT).art(1, 1, [
        '  KKK         ',
        ' KlmdK        ',
        ' KlmdK        ',
        ' KlmdK        ',
        ' KlmdKKKKKK   ',
        ' KlmdrrrrrrK  ',
        ' KlmdrrrrrRRK ',
        ' KlmdRRRRRRRK ',
        ' KlmdKKKKKKKK ',
        ' KlmmmmmmmddK ',
        ' KmdKKKKKKmdK ',
        ' KmdK    KmdK ',
        ' KmdK    KmdK ',
        '  KK      KK  '])


def flipped(c):
    d = c.copy()
    d.px = c.px[:, ::-1].copy()
    return d


def stool():
    c = Canvas(16, 16, FIT)
    c.rect(4, 8, 5, 14, 'd').rect(10, 8, 11, 14, 'd').h_line(5, 10, 12, 'd')
    c.fill(ellipse(7.5, 6.5, 6, 4.6), 'R').fill(ellipse(7.5, 5.5, 6, 4.2), 'r').fill(ellipse(6.5, 4.5, 3, 1.6), 'w')
    return c.outline('K', inside=False)


def sofa(w=3):
    """a sofa that faces the room, two high"""
    c, r = Canvas(w * 16, 32, FIT), w * 16 - 1
    c.box(3, 3, r - 3, 18, 'K', 'R').rect(4, 4, r - 4, 5, 'r')
    n = w - 1
    for k in range(n):
        a, b = 7 + k * (r - 14) // n, 7 + (k + 1) * (r - 14) // n
        c.box(a, 15, b, 22, 'K', 'r').h_line(a + 1, b - 1, 21, 'R')
        if k:
            c.v_line(a, 6, 14, 'u')
    c.box(4, 22, r - 4, 27, 'K', 'R').h_line(5, r - 5, 26, 'u')
    for x in (0, r - 7):
        c.box(x, 10, x + 7, 27, 'K', 'R').rect(x + 1, 11, x + 6, 13, 'r').v_line(x + 6, 14, 26, 'u').rect(x + 2, 28, x + 5, 29, 'K')
    return c


def armchair():
    c = Canvas(32, 32, FIT)
    c.box(6, 4, 25, 18, 'K', 'R').rect(7, 5, 24, 6, 'r').box(8, 15, 23, 22, 'K', 'r').h_line(9, 22, 21, 'R').box(6, 22, 25, 27, 'K', 'R').h_line(7, 24, 26, 'u')
    for x in (3, 22):
        c.box(x, 11, x + 6, 27, 'K', 'R').rect(x + 1, 12, x + 5, 13, 'r').v_line(x + 5, 14, 26, 'u').rect(x + 2, 28, x + 4, 29, 'K')
    return c


def low_table():
    """a low table with a book and a cup, two wide and one high"""
    c = Canvas(32, 16, FIT)
    c.box(3, 10, 5, 15, 'K', 'd').box(26, 10, 28, 15, 'K', 'd').box(1, 1, 30, 11, 'K', 'l').h_line(2, 29, 9, 'm').h_line(2, 29, 10, 'd')
    return cup(c.art(6, 3, ['KKKKKKKK', 'K**vK**K', 'K*wvK*wK', 'KKKKKKKK']), 20, 3)


def panelled(c, x0, y0, x1, y1, step=8):
    """the front of a counter: wood in panels"""
    c.box(x0, y0, x1, y1, 'K', 'm').h_line(x0 + 1, x1 - 1, y0 + 1, 'l').h_line(x0 + 1, x1 - 1, y1 - 1, 'd')
    for x in range(x0 + step, x1 - 1, step):
        c.v_line(x, y0 + 2, y1 - 1, 'd').v_line(x + 1, y0 + 2, y1 - 2, 'l')
    return c


def chandelier():
    """hangs in the air over what is below it, three wide and two high"""
    c = Canvas(48, 32, FIT)
    c.v_line(23, 0, 12, 'Y')
    for y in range(1, 12, 3):
        c.dot(23, y, 'y')
    c.fill(lambda x, y: x < 24 and y > 12 and 17 <= math.hypot(x - 23.5, (y - 13) * 1.5) <= 19.2, 'Y')
    c.fill(lambda x, y: x < 24 and y > 15 and 9 <= math.hypot(x - 23.5, (y - 15) * 1.6) <= 11, 'Y')
    for x, y in ((5, 14), (13, 15), (18, 20), (9, 22)):
        c.art(x - 1, y - 7, [' y ', 'y*y', 'yYy', '***', '*wv', '*wv', 'YYY'])
    c.rect(21, 12, 23, 22, 'Y').v_line(22, 12, 22, 'y').rect(20, 14, 23, 16, 'y').rect(21, 25, 23, 28, 'g').dot(22, 26, '*').dot(23, 29, 'g')
    c.mirror()
    return c.outline('K', inside=False)

"""KalosRooms: the houses of Kalos inside. Five looks of wall and floor, and furniture that stands in the looks that want it.

Hoenn's house (GenericBuilding) gives its cream and its yellow room and its cupboards, beds, chairs and plants: their pictures lie in
the upper layer, so the wall and floor under them can be another. The rest is drawn in furniture.py.
"""
import base64

import numpy as np

import furniture as f
import gamedata
from build import Layer, Set
from canvas import Canvas

OLD = 'generic_building'
W1, W2, FLOOR = 'top', 'low', 'floor'
AGAINST = (W1, W2, FLOOR)                    # the three rows of what stands against the wall
SOLID3 = lambda w: [[1] * w, [1] * w, [0] * w]


def tile(letters, colour):
    c = Canvas(16, 16, letters)
    return c.fill(lambda x, y: True, colour)


def timber_top(x, y):
    return 'K' if y < 2 else 'l' if y == 2 else 'd' if y < 6 else 'D' if y == 6 else 'v' if y == 7 or (x * 7 + y * 5) % 37 == 0 else 'w'


def timber_low(x, y):
    if y < 6:
        return 'v' if (x * 5 + y * 7) % 31 == 0 else 'w'
    return 'D' if y in (6, 15) else 'l' if y == 7 else 'd' if x % 8 == 7 else 'l' if x % 8 == 0 else 'm'


def stone_top(x, y):
    return 'K' if y < 2 else f.rubble(x, y, period=16)


def stone_low(x, y):
    return 'K' if y == 15 else f.rubble(x, y + 16, period=16)


def salon_top(x, y):
    return 'K' if y < 2 else 'Y' if y == 2 else 'y' if y == 3 else 'K' if y == 4 else 'q' if x % 8 in (0, 4) else 'p' if x % 8 < 4 else 'P'


def salon_low(x, y):
    if y < 4:
        return 'q' if x % 8 in (0, 4) else 'p' if x % 8 < 4 else 'P'
    if y in (4, 15):
        return 'K'
    return 'l' if y == 5 else 'd' if y in (6, 14) else 'd' if x in (2, 13) and 7 < y < 13 or y in (8, 12) and 2 <= x <= 13 else 'm'


def attic_top(x, y):
    return 'K' if y < 2 else 'd' if y == 2 else 'd' if (y - 2) % 5 == 0 else 'l' if (y - 2) % 5 == 1 and (x + y) % 9 < 6 else 'D' if y < 7 and x == 4 or 7 <= y < 12 and x == 12 else 'm'


def attic_low(x, y):
    return attic_top(x, y + 15) if y < 5 else 'D' if y in (5, 15) else 'l' if y == 6 else 'v' if y > 12 or (x * 5 + y * 7) % 31 == 0 else 'w'


def dark(colour, to):
    """the row of floor right under a wall lies in its shadow"""
    return lambda x, y: to.get(colour(x, y), colour(x, y)) if y < 5 else colour(x, y)


boards = lambda x, y: f.planks(x, y, 'l', 'l', 'm', 16, 5 if y < 15 else 4) if y < 15 else 'm'
flag = lambda x, y: 'j' if x == 15 or y == 15 else 'b' if x == 0 or y == 0 else 'h' if (x * 5 + y * 7) % 23 == 0 else 'f'
# look: palette, letters, wall above, wall below, floor, its shadow, the letters of wall and floor, their names
LOOKS = {
    'timber': ('oak', f.OAK, timber_top, timber_low, boards, {'l': 'm', 'm': 'd'}, 'B', 'b', 'white wall with timber, pale boards'),
    'stone': ('stone', f.STONEWORK, stone_top, stone_low, flag, {'f': 'h', 'b': 'f', 'h': 'j'}, 'S', 's', 'wall of rough stone, flagstones'),
    'salon': ('salon', f.SALON, salon_top, salon_low, f.parquet, {'m': 'd', 'd': 'D'}, 'G', 'g', 'green striped paper, parquet'),
    'attic': ('oak', f.OAK, attic_top, attic_low, None, None, 'A', None, 'slope of a roof, its boards seen from inside'),
}


def post():
    """a timber post in the wall, one wide and two high"""
    c = Canvas(16, 32, f.OAK)
    return c.box(5, 6, 10, 22, 'D', 'm').v_line(6, 7, 21, 'l')


def rafter():
    c = Canvas(16, 32, f.OAK)
    return c.box(4, 2, 11, 21, 'D', 'd').v_line(5, 3, 20, 'm').v_line(6, 3, 20, 'l')


def slope(right):
    """the corner of the room, cut off by the roof, one wide and three high"""
    c = Canvas(16, 48, f.OAK)
    for y in range(34):
        for x in range(16):
            d = x + y * .46
            if d < 15.6:
                c.dot(x, y, 'K' if d > 14.4 else 'l' if d > 13 else 'd' if d > 11 else 'K')
    if right:
        c.px = c.px[:, ::-1].copy()
    return c


def stairwell(up):
    """a stair in the wall, three wide and two high; its middle is the way"""
    c = Canvas(48, 32, f.OAK)
    c.box(9, 5, 38, 31, 'K', 'd').h_line(10, 37, 6, 'l').v_line(10, 7, 31, 'm').v_line(37, 7, 31, 'm').rect(13, 9, 34, 31, 'k').h_line(13, 34, 9, 'K')
    for k in range(5):
        y = 28 - k * 4 if up else 13 + k * 4
        a = k if up else 4 - k
        c.rect(14 + a, y, 33 - a, y + 2, 'l' if up and k < 3 or not up and k > 2 else 'm' if k == 2 or up else 'd').h_line(14 + a, 33 - a, y + 3, 'D')
    return c


def rug(letters, rim, line, body, dots):
    def colour(x, y, near):
        d = min([x if not near & 8 else 99, 15 - x if not near & 2 else 99, y if not near & 1 else 99, 15 - y if not near & 4 else 99])
        return 'K' if d == 0 else rim if d < 3 else line if d == 3 else dots if (x % 8, y % 8) in ((3, 3), (4, 3), (3, 4), (4, 4)) and d > 5 else body
    return colour


def make(general):
    del general
    old, metas = gamedata.read('tilesets/emerald_%s_pal.json' % OLD), gamedata.read('tilesets/emerald_secondary_%s_metatiles.json' % OLD)
    banks = {'old%d' % p: [c[1:] for c in old['pals'][p]][1:] for p in range(6, 12)}
    banks.update(oak=f.OAK_COLOURS, stone=f.STONE_COLOURS, salon=f.SALON_COLOURS, gear=f.GEAR_COLOURS)
    s = Set('gTileset_KalosRooms', banks, gamedata.read('tilesets/emerald_building_pal.json')['pals'][:6])
    raw = np.frombuffer(base64.b64decode(old['idx']), np.uint8)
    flat = np.stack([raw >> 4, raw & 15], 1).reshape(old['h'], old['w'])

    def word(t):
        """a word of Hoenn's set in this one"""
        i, flip = (t & 0x3FF) - 512, t & 0xC00
        if i < 0:
            return t
        n = s.piece(flat[i // 16 * 8:i // 16 * 8 + 8, i % 16 * 8:i % 16 * 8 + 8], 'old%d' % (t >> 12))
        return n ^ flip if n else 0

    def copy(i):
        w = [word(t) for t in metas['metatiles'][i - 512]]
        return s.metatile(w[:4], w[4:], metas['attributes'][i - 512])

    ground = {}                                    # (look, row): the four words of the lower layer
    for look, ids in (('cream', (517, 525, 548, 547)), ('yellow', (824, 832, 811, 812))):
        t, l, u, b = (copy(i) for i in ids)
        for row, i in ((W1, t), (W2, l), (FLOOR, u), ('open', b)):
            ground[look, row] = s.meta[i - 512][:4]
    wall = lambda name, t, l: {'name': name, 'solid': True, 'edges': True, 'blob': [t] * 3 + [l] * 6, 'thin': {'h': [l] * 3}}
    floor = lambda name, u, b, joins: {'name': name, 'edges': True, 'joins': joins, 'blob': [u] * 3 + [b] * 6, 'thin': {'v': [u, b, b], 'h': [u] * 3, 'one': u}}
    s.letters['W'], s.letters['.'] = wall('cream wall, 2 rows', copy(517), copy(525)), floor('olive boards', copy(548), copy(547), 'ro')
    s.letters['Y'], s.letters['c'] = wall('yellow wall, 2 rows', copy(824), copy(832)), floor('checked tiles', copy(811), copy(812), 'ro')
    for look, (bank, letters, top, low, under, shade, w, g, what) in LOOKS.items():
        plain = lambda colour: s.ground_tile([Layer(tile(letters, colour), bank)], 0, None)
        t, l = plain(top), plain(low)
        ground[look, W1], ground[look, W2] = s.meta[t - 512][:4], s.meta[l - 512][:4]
        s.letters[w] = wall(what.split(', ')[0] + ', 2 rows', t, l)
        if g:
            u, b = plain(dark(under, shade)), plain(under)
            s.letters[g] = floor(what.split(', ')[1], u, b, 'ro')
        else:
            u, b = (s.letters['b']['blob'][k] for k in (0, 4))
        ground[look, FLOOR], ground[look, 'open'] = s.meta[u - 512][:4], s.meta[b - 512][:4]
    from grounds import letter
    s.letters['r'] = letter(s, 'red rug', 'oak', f.OAK, rug(None, 'R', 'y', 'r', 'o'), ground=None)
    s.letters['o'] = letter(s, 'green rug', 'salon', f.SALON, rug(None, 'q', 'y', 'P', 'p'), ground=None)
    for c, look in (('r', 'red rug'), ('o', 'green rug')):
        s.letters[c].pop('inner')
        ground[look, 'open'] = s.meta[s.letters[c]['blob'][4] - 512][:4]

    def put(name, cells, rows, looks, solid=None, door=None, on=True):
        """cells: rows of (four words, attribute) or None; one stamp for each look, the first under the bare name"""
        for look in looks:
            ids = [[None if c is None else s.metatile(ground[look, r], *c) for c in row] for r, row in zip(rows, cells)]
            t = {'ids': ids, 'solid': solid or [[1] * len(cells[0]) for _ in cells]}
            if door:
                t['door'] = door
            if on:
                t['on'] = 1
            s.things[name if look == looks[0] else '%s on %s' % (name, look)] = t

    def hoenn(name, ids, rows, looks, solid=None):
        put(name, [[([word(t) for t in metas['metatiles'][i - 512][4:]], metas['attributes'][i - 512]) for i in row] for row in ids], rows, looks, solid)

    def drawn(name, canvas, bank, rows, looks, solid=None, door=None, behaviour=None):
        cells = []
        for y in range(canvas.h // 16):
            cells.append([])
            for x in range(canvas.w // 16):
                px = canvas.px[y * 16:y * 16 + 16, x * 16:x * 16 + 16]
                words = [s.piece(px[j:j + 8, i:i + 8], bank) for j in (0, 8) for i in (0, 8)]
                cells[-1].append((words, 1 << 29 | (behaviour or {}).get((x, y), 0)))
        put(name, cells, rows, looks, solid, door)

    s.things['mat'] = {'ids': [[copy(520), copy(521)]], 'solid': [[0, 0]], 'elevation': [[0, 0]], 'doors': [[0, 0], [1, 0]]}
    every = ['cream', 'yellow', 'timber', 'stone', 'salon']
    free = ('open', 'open')
    hoenn('cupboard', [[646, 647], [654, 655], [662, 663]], AGAINST, ['cream', 'yellow', 'timber'], SOLID3(2))
    hoenn('drawers', [[633, 634], [641, 642], [649, 650]], AGAINST, ['cream', 'timber', 'salon', 'attic'], SOLID3(2))
    hoenn('bookcase', [[622, 623], [630, 631], [638, 639]], AGAINST, every + ['attic'], SOLID3(2))
    hoenn('kitchen', [[616, 620, 621], [624, 628, 629]], (W2, FLOOR), ['cream', 'yellow', 'timber', 'stone'], [[1] * 3, [0] * 3])
    hoenn('fridge', [[632], [640], [648]], AGAINST, ['cream', 'yellow'], SOLID3(1))
    hoenn('plant by the wall', [[656], [664]], (W2, FLOOR), every + ['attic'], [[1], [1]])
    hoenn('plant', [[546], [554]], free, every, [[0], [1]])
    hoenn('bed', [[602, 603], [610, 611]], free, ['cream', 'timber', 'yellow'])
    for name, i in (('chair, faces right', 555), ('chair, faces left', 556)):
        hoenn(name, [[i]], ('open',), every[:4] + ['red rug'], [[0]])
    s.things['window'] = {'ids': [[copy(519)], [copy(527)]], 'solid': [[1], [1]], 'on': 1}
    drawn('small window', f.cottage_window(), 'gear', (W1, W2), ['timber', 'yellow', 'stone', 'salon'])
    drawn('dormer', f.dormer(), 'gear', (W1, W2), ['attic'])
    drawn('painting', f.painting(), 'gear', (W1,), ['salon', 'cream', 'yellow', 'timber'])
    drawn('post', post(), 'oak', (W1, W2), ['timber'])
    drawn('rafter', rafter(), 'oak', (W1, W2), ['attic'])
    for word_, right in (('left', False), ('right', True)):
        drawn('slope, ' + word_, slope(right), 'oak', AGAINST, ['attic'], [[1], [1], [1]])
    for word_, up, looks in (('up', True, ['cream', 'yellow', 'timber', 'stone', 'salon']), ('down', False, ['attic', 'cream'])):
        drawn('stairs ' + word_, stairwell(up), 'oak', (W1, W2), looks, [[1, 1, 1], [1, 0, 1]], [1, 1], {(1, 1): 0x60})
    drawn('hearth', f.hearth(), 'stone', AGAINST, ['stone', 'timber', 'salon'], [[1] * 3, [1] * 3, [1] * 3])
    drawn('copper pans', f.copper_pans(), 'stone', (W1,), ['stone', 'timber'])
    drawn('round table', f.round_table(), 'oak', free, ['timber', 'cream', 'yellow'])
    drawn('long table', f.long_table(), 'oak', free, ['stone', 'yellow', 'timber'])
    drawn('low table', f.low_table(), 'oak', ('open',), ['red rug', 'green rug', 'cream', 'timber'])
    drawn('sofa', f.sofa(), 'salon', free, ['salon', 'cream', 'yellow', 'green rug'])
    drawn('armchair', f.armchair(), 'salon', free, ['salon', 'green rug'])
    drawn('trophy case', f.trophy_case(), 'gear', AGAINST, ['cream'], SOLID3(2))
    drawn('big television', f.television(), 'gear', AGAINST, ['cream', 'salon', 'attic'], SOLID3(2))
    drawn('console', f.console(), 'gear', ('open',), ['red rug', 'attic'])
    drawn('moving boxes', f.crates(), 'oak', free, ['timber', 'cream', 'yellow'])
    drawn('desk with a computer', f.desk(), 'gear', free, ['timber', 'cream', 'yellow'])
    drawn('healing machine', f.healing_machine(), 'gear', AGAINST, ['timber', 'cream'], SOLID3(2))
    drawn('bottle rack', f.bottle_rack(), 'gear', AGAINST, ['timber', 'stone', 'salon'], SOLID3(2))
    for t in s.things.values():
        t.pop('on', None)
    s.table = {'primary': 'gTileset_Building'}
    return s, ('The houses of Kalos inside, in five looks. Walls (two rows) and their floors: W . cream wall and olive boards (family house); Y c yellow wall and checked '
               'tiles (town flat); B b white wall with timber and pale boards (cottage, shop of a healer); S s rough stone and flagstones (old house, mill, inn); G g green striped paper and parquet '
               '(parlour); A over b the slope of a roof (upstairs). One look a room. Rugs: r red, o green. Furniture bears the look it stands in: "bookcase on stone"; the bare name '
               'is its first look, and "stamps" shows them. Against the wall: three rows, the lowest is floor. "post" belongs in the timber wall every three or four tiles, "rafter" '
               'and "dormer" in the attic wall, "slope, left" and "slope, right" in its two corners.')

"""What the halls of Kalos share: gyms, PRISM TOWER, the BATTLE MAISON. Each has colours of its own, but one way to be built.

A hall is black where nobody is. `M`, the wall seen from above, ends in a pale band towards every room, so a room may have any shape;
`W` is the wall's face below it, one to three rows high; the floor lies in the shade of both. Things stand on a named ground, and
throw a shadow on it when they are told to.
"""
import math

import gamedata
from build import FIRST, Layer, Set
from canvas import Canvas
from grounds import E, N, S, W, depth, letter

BLACK = 1                                     # Building's black tile


def palette(text):
    """'K 302838 a f8f0e0 ..' -> ({letter: number}, [colours])"""
    words = text.split()
    assert len(words) <= 30, 'more than 15 colours'
    return {' ': 0, **{c: i + 1 for i, c in enumerate(words[::2])}}, words[1::2]


class Hall(Set):
    def __init__(self, name, palettes):
        """palettes: {name: text for palette()}"""
        self.pal = {k: palette(v) for k, v in palettes.items()}
        super().__init__('gTileset_Kalos' + name, {k: v[1] for k, v in self.pal.items()}, gamedata.read('tilesets/emerald_building_pal.json')['pals'][:6])
        self.table = {'primary': 'gTileset_Building'}
        old = gamedata.read('tilesets/emerald_primary_building_metatiles.json')['metatiles']
        self.grounds = {'black': old[BLACK][:4]}
        self.floors = {}
        self.things['mat'] = {'ids': [[6, 7]], 'solid': [[0, 0]], 'elevation': [[0, 0]], 'doors': [[0, 0], [1, 0]]}

    def canvas(self, w, h, bank):
        """w and h in tiles"""
        return Canvas(w * 16, h * 16, self.pal[bank][0])

    def words(self, i):
        return self.meta[i - FIRST][:4]

    def paint(self, bank, colour, behaviour=0, ground=None):
        """one tile from colour(x, y)"""
        return self.ground_tile([Layer(self.canvas(1, 1, bank).fill(lambda x, y: True, colour), bank)], behaviour, ground)

    def mass(self, bank, band, c='M', name='the wall from above, black inside', joins='X', **rule):
        """band: the letters from the room inwards; what lies further in is black"""
        def colour(x, y, near):
            d, _ = depth(x, y, near)
            return band[d] if d < len(band) else None
        self.letters[c] = letter(self, name, bank, self.pal[bank][0], colour, ground='black', solid=True, joins=joins, **rule)

    def wall(self, bank, rows, c='W', name='the wall, 2 rows', ink='K'):
        """rows: colour(x, y) of the top row, the one in between and the lowest"""
        ids = []
        for part, colour in zip(('top', 'mid', 'low'), rows):
            line = [self.paint(bank, lambda x, y, side=side: ink if x in side else colour(x, y)) for side in ((0,), (), (15,), (0, 15))]
            self.grounds[part if c == 'W' else c + part] = self.words(line[1])
            ids.append(line)
        self.letters[c] = {'name': name, 'solid': True, 'edges': True, 'blob': [i for line in ids for i in line[:3]],
                           'thin': {'v': [line[3] for line in ids], 'h': ids[2][:3], 'one': ids[2][3]}}

    def floor(self, bank, colour, dark, c='.', name='floor', joins='', key='floor', deep=(5, 3), behaviour=0, **rule):
        """dark: {letter: the letter it has in the shade}; the shade lies under a wall in the north and beside one in the west"""
        self.floors[key] = bank, colour, dark, deep

        def shaded(x, y, near):
            north, west = not near & N, not near & W
            corner = near & N and near & W and not near & 128
            v = colour(x, y)
            return dark.get(v, v) if north and y < deep[0] or west and x < deep[1] or corner and y < deep[0] and x < deep[1] else v
        self.letters[c] = letter(self, name, bank, self.pal[bank][0], shaded, behaviour, None, joins=joins, edges=True, **rule)
        self.grounds[key] = self.words(self.letters[c]['blob'][4])
        self.grounds[key + '^'] = self.words(self.letters[c]['blob'][1])

    def shaded(self, key, w, h, rects):
        """a piece of floor with shadows on it; key^ has the wall's own shade in its top row"""
        plain = key.rstrip('^')
        bank, colour, dark, deep = self.floors[plain]
        c = self.canvas(w, h, bank)

        def one(x, y):
            v = colour(x % 16, y % 16)
            return dark.get(v, v) if key != plain and y < deep[0] or any(a <= x <= p and b <= y <= q for a, b, p, q in rects) else v
        return Layer(c.fill(lambda x, y: True, one), bank)

    def put(self, name, layers, rows, solid=None, over=0, shadow=(), door=None, doors=None, behaviour=None, level=None, note=None):
        """A thing on the grounds `rows` (one for each of its rows; a list of names stands for its tiles). solid: rows of 0 and 1, or a
        number of open rows at its foot. over: so many of its top rows are drawn over the player. shadow: rectangles in pixels."""
        layers = [layers] if isinstance(layers, Layer) else layers
        w, h = layers[0].canvas.w // 16, layers[0].canvas.h // 16
        open_ = solid if isinstance(solid, int) else 0
        ids, shut, above = [], [], []
        for y in range(h):
            ids.append([]), shut.append([]), above.append([])
            for x in range(w):
                g = rows[y] if isinstance(rows[y], str) else rows[y][x]
                stack = layers
                if g.rstrip('^') in self.floors and any(a <= x * 16 + 15 and p >= x * 16 and b <= y * 16 + 15 and q >= y * 16 for a, b, p, q in shadow):
                    under = self.shaded(g, 1, 1, [(a - x * 16, b - y * 16, p - x * 16, q - y * 16) for a, b, p, q in shadow])
                    full = self.canvas(w, h, under.bank)
                    full.px[y * 16:y * 16 + 16, x * 16:x * 16 + 16] = under.canvas.px
                    stack = [Layer(full, under.bank)] + layers
                top = y < over
                i = self.cell(stack, x, y, self.grounds[g], top, (behaviour or {}).get((x, y), 0))
                ids[-1].append(i)
                shut[-1].append(0 if i is None or top or y >= h - open_ else 1)
                above[-1].append(1 if top and i is not None else 0)
        t = {'ids': ids, 'solid': solid if isinstance(solid, list) else shut}
        if over:
            t['over'] = above
        if door:
            t['door'] = list(door)
        if doors:
            t['doors'] = [list(d) for d in doors]
        if level is not None:
            t['elevation'] = level
        if note:
            t['note'] = note
        self.things[name] = t
        self.used[name] = '%dx%d' % (w, h)
        return t

    def layer(self, w, h, bank):
        """a new empty picture, to be drawn on through .canvas"""
        return Layer(self.canvas(w, h, bank), bank)


# ---------------------------------------------------------------- drawing

def ellipse(c, cx, cy, rx, ry, colour):
    """colour: a letter, or colour(dx, dy, d) with d from 0 in the middle to 1 at the rim"""
    def d(x, y):
        return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
    return c.fill(lambda x, y: d(x, y) <= 1, (lambda x, y: colour(x - cx, y - cy, d(x, y) ** .5)) if callable(colour) else colour)


def ball(c, cx, cy, r, ramp, ink, squash=1.0):
    """a round thing lit from the upper left; ramp: light to dark"""
    def colour(dx, dy, d):
        if d > 1 - 1.1 / r:
            return ink
        v = (dx + dy) / r * .55 + .42 + (d - .5) * .25
        return ramp[max(0, min(len(ramp) - 1, int(v * len(ramp))))]
    return ellipse(c, cx, cy, r, r * squash, colour)


def tube(c, x0, x1, y0, y1, ramp, ink):
    """an upright round pillar, lit from the left"""
    w = x1 - x0
    for x in range(x0, x1 + 1):
        t = (x - x0) / max(1, w)
        c.v_line(x, y0, y1, ink if x in (x0, x1) else ramp[min(len(ramp) - 1, int(abs(t - .28) * 1.5 * len(ramp)))])
    return c


def slab(c, x0, y0, x1, y1, lit, body, dark, ink):
    """a box face with a lit upper left and a dark lower right edge"""
    c.box(x0, y0, x1, y1, ink, body)
    c.h_line(x0 + 1, x1 - 1, y0 + 1, lit).v_line(x0 + 1, y0 + 1, y1 - 1, lit)
    return c.h_line(x0 + 2, x1 - 1, y1 - 1, dark).v_line(x1 - 1, y0 + 2, y1 - 1, dark)


def line(c, x0, y0, x1, y1, r, colour):
    """a thick line; colour: a letter or colour(distance from its middle)"""
    n = ((x1 - x0) ** 2 + (y1 - y0) ** 2) or 1

    def d(x, y):
        t = max(0, min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / n))
        return ((x - x0 - t * (x1 - x0)) ** 2 + (y - y0 - t * (y1 - y0)) ** 2) ** .5
    box = (int(min(x0, x1) - r - 1), int(min(y0, y1) - r - 1), int(max(x0, x1) + r + 2), int(max(y0, y1) + r + 2))
    return c.fill(lambda x, y: d(x, y) <= r, (lambda x, y: colour(d(x, y))) if callable(colour) else colour, box)


def polygon(c, points, colour):
    def inside(x, y):
        hit, j = False, len(points) - 1
        for i, (a, b) in enumerate(points):
            p, q = points[j]
            if (b > y) != (q > y) and x < (p - a) * (y - b) / (q - b) + a:
                hit = not hit
            j = i
        return hit
    xs, ys = [p[0] for p in points], [p[1] for p in points]
    return c.fill(inside, colour, (int(min(xs)), int(min(ys)), int(max(xs)) + 1, int(max(ys)) + 1))


def statue(hall, bank, ramp, stone, ink, rows=('floor', 'floor'), name='ball statue'):
    """the round stone that stands on both sides of a gym's way in: a ball on a block. ramp and stone: light to dark, 4 and 3 letters"""
    l = hall.layer(1, 2, bank)
    c = l.canvas
    slab(c, 1, 17, 14, 30, stone[0], stone[1], stone[2], ink)
    c.h_line(2, 13, 20, stone[2]).h_line(2, 13, 21, stone[0])
    ball(c, 7.5, 10, 7.4, ramp, ink)
    c.h_line(1, 14, 11, ink).rect(6, 9, 9, 13, ink).rect(7, 10, 8, 12, ramp[0])
    return hall.put(name, l, rows, [[0], [1]], over=1, shadow=[(2, 28, 15, 31)])


def dais(hall, bank, rim, top, panel, ink, w=5, h=4, ground='floor', name='leader\'s place', mark=None):
    """The LEADER's place: a low round-cornered block one walks onto. rim: lit, body, dark; top: two letters; panel: three"""
    l = hall.layer(w, h, bank)
    c = l.canvas
    W_, H_ = w * 16, h * 16

    def inside(x, y, m, r=6):
        a, b = max(0, m + r - x, x - (W_ - 1 - m - r)), max(0, m + r - y, y - (H_ - 6 - m - r))
        return m <= x <= W_ - 1 - m and m <= y <= H_ - 6 - m and a * a + b * b <= r * r + 1
    c.fill(lambda x, y: inside(x, y, 0) or inside(x, y - 5, 0), ink)
    c.fill(lambda x, y: inside(x, y - 4, 1), rim[2])
    c.fill(lambda x, y: inside(x, y, 1), rim[0])
    c.fill(lambda x, y: inside(x, y, 3, 5), rim[1])
    c.fill(lambda x, y: inside(x, y, 6, 4), ink)
    c.fill(lambda x, y: inside(x, y, 7, 4), lambda x, y: top[(x // 8 + y // 8) % 2])
    if panel:
        c.fill(lambda x, y: inside(x, y, 13, 4), panel[2])
        c.fill(lambda x, y: inside(x, y, 14, 3), lambda x, y: panel[0] if inside(x, y, 14, 3) and not inside(x, y, 16, 3) else panel[1])
    if mark:
        mark(c)
    return hall.put(name, l, [ground] * h, [[0] * w for _ in range(h)], note='walked on; it stands clear of the wall')


def stones(seeds, ramp, gap, w=16, h=16, tall=1.0):
    """a wall of rounded stones that repeats: seeds (x, y), ramp light to dark, gap = the crack between them"""
    grid = {}
    for y in range(h):
        for x in range(w):
            near = sorted((math.hypot(x - sx + a * w, (y - sy + b * h) / tall), x - sx + a * w, (y - sy + b * h) / tall) for sx, sy in seeds for a in (-1, 0, 1) for b in (-1, 0, 1))
            d, dx, dy = near[0]
            edge = near[1][0] - d
            v = (dx * .55 + dy * .85) / 5
            grid[x, y] = gap if edge < 1.1 else ramp[max(0, min(len(ramp) - 1, int((v + 1) / 2 * len(ramp))))]
    return lambda x, y: grid[x % w, y % h]


def even(c, x0=0, x1=None):
    """the left half mirrored to the right: a thing that is the same on both sides costs half the pieces"""
    x1 = c.w - 1 if x1 is None else x1
    for x in range((x1 - x0 + 1) // 2):
        c.px[:, x1 - x] = c.px[:, x0 + x]
    return c

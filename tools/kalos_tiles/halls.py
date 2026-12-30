"""What the sets of the great rooms share (keep, court, tower, league, ruin): a wall of two rows or more, inner walls, floors, and stamps
that stand in one look or in several. Drawn for the first set 'Building'.

A look is a wall and its floor. Its ground lies in the lower layer, what stands on it in the upper one, so a thing costs its pieces once
and four words for every look it is laid in.
"""
import gamedata
from build import COVERED, FIRST, Layer, Set
from canvas import Canvas

WAY = 0x60                                     # a stair or a passage in a wall: the engine takes it as a way out when one walks on it
DOWN, UP, LEFT, RIGHT = 0x65, 0x64, 0x63, 0x62  # a mat that is left by walking that way


def palette(text):
    """'K 414a6a  * ffffff ..' -> (letters, colours)"""
    words = text.split()
    assert len(words) % 2 == 0 and len(words) <= 30, text
    return {' ': 0, **{c: i + 1 for i, c in enumerate(words[::2])}}, words[1::2]


class Hall(Set):
    def __init__(self, name, palettes, high=2):
        """high: how many rows the back wall has, two or three; what hangs on it is drawn for that"""
        self.high = high
        self.alphabet = {b: palette(t) if isinstance(t, str) else t for b, t in palettes.items()}
        super().__init__(name, {b: c for b, (_, c) in self.alphabet.items()}, gamedata.read('tilesets/emerald_building_pal.json')['pals'][:6])
        self.under = {}                        # (look, row): the four words of its ground
        self.table = {'primary': 'gTileset_Building'}

    def paper(self, w, h, bank):
        """an empty picture, w by h tiles, in the letters of a palette"""
        c = Canvas(w * 16, h * 16, self.alphabet[bank][0])
        c.bank = bank
        return c

    def square(self, bank, colour, behaviour=0):
        """a full tile, colour(x, y)"""
        return self.ground_tile([Layer(self.paper(1, 1, bank).fill(lambda x, y: True, colour), bank)], behaviour, None)

    def words(self, i):
        return self.meta[i - FIRST][:4]

    def wall(self, look, letter, name, bank, top, mid, low, joins=''):
        """a wall of two rows or more: its first row, those between, and the last with its foot"""
        t, m, l = (self.square(bank, c) for c in (top, mid, low))
        for row, i in (('top', t), ('mid', m), ('low', l)):
            self.under[look, row] = self.words(i)
        self.letters[letter] = {'name': '%s, %d rows' % (name, self.high), 'solid': True, 'edges': True, 'joins': joins, 'blob': [t] * 3 + [m] * 3 + [l] * 3,
                                'thin': {'v': [t, m, l], 'h': [l] * 3, 'one': l}}

    def floor(self, look, letter, name, bank, colour, shade, joins='', behaviour=0):
        """a floor whose first row, right under a wall, lies in its shadow: `shade` maps the letters of the lit floor"""
        dark = lambda x, y: shade.get(colour(x, y), colour(x, y))
        u, b = self.square(bank, dark, behaviour), self.square(bank, colour, behaviour)
        self.under[look, 'floor'], self.under[look, 'open'] = self.words(u), self.words(b)
        self.letters[letter] = {'name': name, 'edges': True, 'joins': joins, 'blob': [u] * 3 + [b] * 6, 'thin': {'v': [u, b, b], 'h': [u] * 3, 'one': u}}

    def inner_wall(self, letter, foot, name, bank, cap, face_top, face_low):
        """a wall that runs away from us: its top seen from above (letter), and its end, two rows of face (foot)"""
        c, t, l = (self.square(bank, p) for p in (cap, face_top, face_low))
        self.letters[letter] = {'name': name + ', seen from above, 1 wide; begin it in the first row of the back wall', 'solid': True, 'fill': [c]}
        self.letters[foot] = {'name': 'its end, 2 rows, right under ' + letter, 'solid': True, 'blob': [t] * 3 + [l] * 6, 'thin': {'v': [t, l, l], 'h': [l] * 3, 'one': l}}

    def rug(self, letter, name, bank, colour, joins=''):
        """a carpet of any size; colour(x, y, d, near): d is how far the pixel lies from the rug's edge"""
        import grounds
        def paint(x, y, near):
            d = min([far for bit, far in ((1, y), (4, 15 - y), (8, x), (2, 15 - x)) if not near & bit] or [99])
            return colour(x, y, d, near)
        self.letters[letter] = grounds.letter(self, name, bank, self.alphabet[bank][0], paint, ground=None, joins=joins)
        self.letters[letter].pop('inner')
        self.under[name, 'open'] = self.under[name, 'floor'] = self.words(self.letters[letter]['blob'][4])

    def put(self, name, pictures, looks, wall=0, over=0, solid=None, door=None, doors=None, way=None, free=0, note=None, elevation=None, rows=None, shadow=True):
        """One stamp for each look, the first under the bare name, the others 'name on look'.
        pictures: a canvas or a list of them, the lowest first. A tile may show the ground and one picture, or a picture without a gap and
        another on it. wall: how many of its rows hang on the wall; the next is the floor in the shadow; `rows` says it otherwise.
        over: how many of the top rows are drawn over the player and walked behind. free: how many of the last rows are walked on.
        solid: rows of 0 and 1 when that is not enough. way: {(x, y): behaviour}. shadow: the floor round
        the feet of what stands on it is the darker one. Where nothing is drawn the room stays as it is."""
        pictures = pictures if isinstance(pictures, list) else [pictures]
        w, h = pictures[0].w // 16, pictures[0].h // 16
        rows = rows or (['top', 'mid', 'low'] if self.high == 3 else ['top', 'low'])[self.high - wall:] + (['floor' if wall else 'open'] + ['open'] * h)[:h - wall]
        shadow = shadow and not solid and h > wall + over and free < h
        for look in looks:
            ids, hard, above = [], [], []
            for y in range(h):
                ids.append([]), hard.append([]), above.append([])
                for x in range(w):
                    ground, up, any_ = list(self.under[look, rows[y]]), [0] * 4, False
                    if shadow and y == h - 1 and rows[y] == 'open':
                        dark = self.under[look, 'floor']
                        for k in (2, 3):
                            a, b = x * 16 + k % 2 * 8, y * 16 + 8
                            if any(c.px[b:b + 8, a:a + 8].any() for c in pictures):
                                ground[k] = dark[k]
                    for c in pictures:
                        for k in range(4):
                            a, b = x * 16 + k % 2 * 8, y * 16 + k // 2 * 8
                            px = c.px[b:b + 8, a:a + 8]
                            if not px.any():
                                continue
                            any_, piece = True, self.piece(px, c.bank)
                            if px.all() and y >= over and len(pictures) > 1:
                                ground[k], up[k] = piece, 0
                            elif up[k]:
                                raise ValueError('%s: too many pictures at %d,%d' % (name, x, y))
                            else:
                                up[k] = piece
                    top = y < over
                    b = (way or {}).get((x, y), 0)
                    ids[-1].append(self.metatile(ground, up, b | (0 if top else COVERED if any(up) else 0)) if any_ or b else None)
                    hard[-1].append(1 if any_ and not top and y < h - free and not b else 0)
                    above[-1].append(1 if top and any_ else 0)
            t = {'ids': ids, 'solid': solid or hard}
            if any(map(any, above)):
                t['over'] = above
            if door:
                t['door'] = door
            if doors:
                t['doors'] = doors
            if elevation is not None:
                t['elevation'] = [[elevation] * w for _ in range(h)]
            if note:
                t['note'] = note
            self.things[name if look == looks[0] else '%s on %s' % (name, look)] = t

    def mat(self, bank, line, rim, body, dots, look, wide=(2, 3)):
        """the way out in the last row, two wide ('mat') and three wide ('wide mat'): as wide as the carpet that leads to it"""
        for n in wide:
            c, e = self.paper(n, 1, bank), n * 16 - 1
            c.box(0, 0, e, 15, line, rim).rect(3, 3, e - 3, 12, body)
            c.fill(lambda x, y: 4 <= x <= e - 4 and 5 <= y <= 11 and x % 4 in (1, 2) and y % 4 == 0 or 4 <= x <= e - 4 and y in (6, 10) and x % 4 in (0, 3), dots)
            self.put('mat' if n == 2 else 'wide mat', c, [look], solid=[[0] * n], doors=[[k, 0] for k in range(n)], way={(k, 0): DOWN for k in range(n)}, elevation=0)


def bank(c, name):
    """a picture of furniture.py, with the palette it is drawn in"""
    c.bank = name
    return c


def mix(*parts):
    """the first of (inside(x, y), letter) that fits"""
    def colour(x, y):
        for inside, c in parts:
            if inside is True or inside(x, y):
                return c(x, y) if callable(c) else c
    return colour


def blocks(x, y, light, main, shade, joint, high=8, long=16, shift=8):
    """a wall of cut stone: long blocks, every second row shifted"""
    row, v = y // high, y % high
    u = (x + row % 2 * shift) % long
    if v == high - 1 or u == long - 1:
        return joint
    if v == 0 or u == 0:
        return light
    return shade if v == high - 2 else main


def cylinder(c, x0, x1, y0, y1, tones, line='K'):
    """something round that stands upright: tones from the light side to the dark one"""
    n = x1 - x0 - 1
    for x in range(x0 + 1, x1):
        c.v_line(x, y0, y1, tones[min(len(tones) - 1, (x - x0 - 1) * len(tones) // n)])
    return c.v_line(x0, y0, y1, line).v_line(x1, y0, y1, line)


def column(c, tones, line='K', cap=None, x=0, w=16):
    """a column over the whole height of the picture, w wide"""
    cap = cap or tones
    h = c.h
    cylinder(c, x + 3, x + w - 4, 9, h - 9, tones, line)
    for a, y0, y1 in ((0, 1, 4), (2, 5, 8), (2, h - 9, h - 7), (0, h - 6, h - 2)):
        cylinder(c, x + a, x + w - 1 - a, y0, y1, cap, line)
        c.h_line(x + a + 1, x + w - 2 - a, y0, line if y0 in (1, h - 9) else cap[0]).h_line(x + a + 1, x + w - 2 - a, y1, line)
    return c.h_line(x + 1, x + w - 2, 2, cap[0]).h_line(x + 1, x + w - 2, h - 6, cap[0])


def doorway(c, frame, line='K', hole='k', inside=None, x0=9, x1=38, arch=False):
    """an opening in the wall, three wide: frame = (light, middle, dark)"""
    h, light, mid, dark = c.h, *frame
    mx = (x0 + x1) / 2
    def edge(x, y, r):                         # the arch: how wide the opening is at that height
        half = (x1 - x0) / 2 - r
        if not arch:
            return abs(x - mx) <= half and y >= 3 + r
        top = 3 + r + half
        return abs(x - mx) <= half and (y >= top or (x - mx) ** 2 + (y - top) ** 2 <= half * half + 1)
    c.fill(lambda x, y: edge(x, y, 0), line).fill(lambda x, y: edge(x, y, 1), lambda x, y: light if x < mx - 8 or y < 7 and x < mx + 6 else mid)
    c.fill(lambda x, y: edge(x, y, 4), dark).fill(lambda x, y: edge(x, y, 5), line).fill(lambda x, y: edge(x, y, 6), hole)
    if inside:
        c.fill(lambda x, y: edge(x, y, 6), inside)
    return c


def flight(up, tones, hole='k', y0=9, step=4, bottom=31, mx=23.5):
    """steps seen through an opening; tones from the nearest to the farthest"""
    def inside(x, y):
        k, v = (bottom - y) // step, (bottom - y) % step
        if up:
            narrow = k * .7
            return hole if k >= len(tones) or abs(x - mx) > 10 - narrow else tones[min(k + (v == 0), len(tones) - 1)]
        k = (y - y0) // step
        return hole if y > y0 + step * len(tones) or y < y0 else tones[min(len(tones) - 1, k)] if (y - y0) % step else hole
    return inside

"""The Isle of Armor: its warm lawn, its sea and sand (Hoenn's own moving water in our colours), palms, red flowers, plank ways with
lanterns, the white rope, the round station house, the dojo with its yellow roof, the towers of five storeys. No set of its own.

    s = isle('Name', {'dojo': DOJO, ..}, general)       # ground letters: . , ; d q T C m v < > S and the shore: p (= w) sea, ~ shallows, b beach
"""
import math

from build import Layer
from canvas import Canvas, HOUSE
import gamedata
import sheets
from galar import country, Galar, LEAF, recolour, ROCK, shown, WALL
from galar_fit import fitted
from galar_soft import grain, past
from galar import turf
from galar_wild import flowers
from grounds import ALL, BLOB, cut_corner, depth, INNER, letter, tile

SUN_LAWN = 'c4e8a0 9cd47e 68b06a 408c5a'.split()
SUN = {'lawn': SUN_LAWN, 'leaf': {1: 'cce87c', 2: '84bc4e', 3: '46863e', 4: '265838'},
       'way': {1: 'ecd49c', 2: 'dcb87c', 3: 'bc9460', 4: '94704a'},
       'rock': {1: 'ffffff', 2: 'e8dcc4', 3: 'd0bc98', 4: 'b49a78', 5: '907458', 8: '4a3a34', 9: 'f4e8c8', 10: 'dcc8a0', 11: 'c0a47c', 12: 'a0825e', 13: '7e624a', 14: '5c4638'},
       'water': {1: 'dcf8f4', 2: '94dcec', 3: '58b4e0', 4: '3c94c8', 5: '2c74a8', 6: '205688', 7: 'dcc08c', 8: 'b08c60', 9: '806044', 10: '54403a'}}
# in place of General's palette 4: 14 and 13 the open sea, 6 and 11 the shallows, 8 to 10 the shade of a bank
SEA = 'ffffff dcf8f4 a6ece2 5accc6 39aeb4 84e0da 247a9c 2f8cc8 2a6ea8 25588c c9f8ee a8e0f4 70c4f0 48a4e0'.split() + [SUN_LAWN[1]]
# in place of General's palette 5: 11 to 14 the sand; 1 to 3 surf and wet sand, 4 to 10 for wood, red flowers and what lies on a beach
SAND = 'ffffff dcf8f4 d8b888 5c4034 9c6c48 d4a06c fc9c88 dc4850 5accc6 48a4e0 fffae8 f8ecc8 ecd4a0 cca870'.split() + [SUN_LAWN[1]]
YELLOW_SAND = SAND[:2] + ['d0a464'] + SAND[3:10] + 'fff4c4 fce49c f0c878 cc9c54'.split() + SAND[14:]
SANDS = {' ': 0, **dict(zip('*aqKTtprcBlsSdg', range(1, 16)))}
SHORE = (0, 0, 1, 1, 2, 2, 1, 1)
SPECKS = {(3, 2): 'l', (4, 2): 'l', (11, 5): 'S', (12, 5): 'S', (6, 10): 'l', (13, 12): 'l', (14, 12): 'l', (2, 13): 'S'}


def surf(x, y, near):
    """the rim of a beach towards the water: sand, a dark wet line, foam"""
    if cut_corner(x, y, near, 4):
        return None
    d, side = depth(x, y, near)
    d -= SHORE[((x if side in 'ns' else y) + (3 if side in 'se' else 0)) % 8] if len(side) == 1 else 1
    if d < 0:
        return None
    return '*' if d < 2 else 'a' if d == 2 else 'q' if d < 5 else 'S' if d == 5 else SPECKS.get((x, y), 's')


SWELL = (3, 2, 2, 3, 3, 2, 2, 3)                  # the same from both ends, so that a tile and its mirror share their pieces


def shoal(x, y, near):
    """where the shallows end in deep water: round corners, a rim that swells, two pixels in which the one goes over into the other"""
    from galar_caves import far
    d, side = far(x, y, near, 8)
    if d > 8:
        return ' '
    a, b = min(x, 15 - x), min(y, 15 - y)
    d -= SWELL[(a if side in ('n', 's') else b) % 8] if len(side) == 1 else 2.5 if near & {'nw': 9, 'ne': 3, 'sw': 12, 'se': 6}[side] == 0 else 2
    k = d - 1.5 + grain(a, b) * 5
    return 'S' if k < 0 else ' '


def coast(s, beach='sand', wade=None, soft=True):
    """`p` (and `w`, the same) the open sea or a river, `~` shallows, `b` beach, rock that stands in them. `wade`: a letter for shallows
    one walks through (behaviour 17 at the level of the land)."""
    recolour(s, 'w', {3: 'rock', 4: 'sea', 5: beach})
    recolour(s, '~', {4: 'sea', 5: beach})
    recolour(s, 'b', {4: 'sea', 5: beach})
    corner = s.letters['~']['inner']                       # General's sheet has them the wrong way round
    s.letters['~']['inner'] = {'tl': corner['br'], 'tr': corner['bl'], 'bl': corner['tr'], 'br': corner['tl']}
    b, sea, low = s.letters['b'], s.letters['w'], s.letters['~']
    flat = low['blob'][4]
    if soft:
        tile_ = lambda near: s.cell([Layer(tile(near, shoal, SEAS), 'sea')], 0, 0, s.meta[flat - 512][:4], False, s.attr[flat - 512])
        low['blob'] = [flat if k == 4 else tile_(n) for k, n in enumerate(n for row in BLOB for n in row)]
        low['inner'] = {k: tile_(v) for k, v in INNER.items()}
    for c, water in (('w', sea['fill'][0]), ('~', low['blob'][4])):
        ground = s.meta[water - 512][:4]
        one = lambda near: s.cell([Layer(tile(near, surf, SANDS), beach)], 0, 0, ground, False, 0x21)
        blob = [one(n) for row in BLOB for n in row]
        blob[4] = b['against'][c]['blob'][4]
        b['against'][c] = {'blob': blob, 'inner': {k: one(v) for k, v in INNER.items()}}
    if 'C' in s.letters:
        recolour(s, 'C', {2: 'leaf', 3: 'rock', 5: beach, 4: 'sea'})
        rock = s.letters['C']['rock']['against']
        rock['wp'] = rock.pop('w')
        rock.pop('p', None)
    b['against']['wp'] = b['against'].pop('w')
    b['joins'] = 'skKCm'
    sea['coast'] = 'plain'                                 # the rock is drawn with the sea at its foot
    sea['against'] = {'.,;fdqVYTnRge': list(sea['against'].values())[0]}
    s.letters['p'] = dict(sea, name='sea, and the rivers that run into it')
    low['joins'] = low.get('joins', '') + 'VYqkK'
    s.know('sand', b['blob'])
    s.grounds['sea'] = s.grounds['water'] = s.meta[sea['fill'][0] - 512][:4]
    s.grounds['shallow'] = s.meta[low['blob'][4] - 512][:4]
    if wade:
        same = lambda i: s.metatile(s.meta[i - 512][:4], s.meta[i - 512][4:], 0x17)
        s.letters[wade] = {'name': 'shallows to wade through on foot', 'blob': [same(i) for i in low['blob']], 'inner': {k: same(i) for k, i in low['inner'].items()},
                           'joins': low['joins'] + '~'}
        b['against']['~' + wade] = b['against'].pop('~')
        low['joins'] += wade
    return s


def isle(name, own, general, beach=SAND, shared=('leaf', 'rock', 'way', 'wall'), theme=SUN, daisies=False, wade=None, **woods):
    s = Galar('gTileset_Galar' + name, {'sea': SEA, 'sand': beach, **own}, general, theme=theme, shared=shared)
    s.keys = {'leaf': LEAF, 'wall': WALL, 'sand': SANDS}
    country(s, conifers=False, water=False, flowers=daisies, **woods)
    coast(s, wade=wade)
    return s


BLADES = (2, 1, 0, 1, 2, 3, 2, 1)                 # how far the lawn stays behind its edge, along a quarter of a tile


def soft_lawn(s):
    """The lawn ends in blades over the sand and over the shallows, with round corners, and the sand runs up to it. Four pieces, a quarter of a
    tile each, the rest are their mirrors; call it last in make()"""
    if len(s.pieces) > 500:
        s.squeeze()
    lawn, quarter = turf(), {}
    for side in ('n', 'w', 'nw', 'in'):
        c = Canvas(8, 8, LEAF)
        for y in range(8):
            for x in range(8):
                d = y - BLADES[x] if side == 'n' else x - BLADES[y] if side == 'w' else 7.5 - math.hypot(7.5 - x, 7.5 - y) - BLADES[(x + y) % 8] * .5 if side == 'nw' else math.hypot(x, y) - 3
                if d >= 0:
                    c.px[y, x] = LEAF['E'] if d < 1 else LEAF['G'] if d < 2 and (x + y) % 3 else lawn.px[y, x]
        quarter[side] = s.piece(c.px, 'leaf')
    flat = s.grounds['lawn']

    def one(under, near, notch=None):
        low, up = list(flat), [0] * 4
        for k in range(4):
            x, y = not near & (2 if k % 2 else 8), not near & (4 if k > 1 else 1)
            if x or y or k == notch:
                low[k] = under[k]
                up[k] = quarter['nw' if x and y else 'n' if y else 'w' if x else 'in'] ^ (0x400 if k % 2 else 0) ^ (0x800 if k > 1 else 0)
        return s.metatile(low, up, 0)
    rule = s.letters['.']
    for group, ground in (('b', 'sand'), ('~x' if 'x' in s.letters else '~', 'shallow')):
        under = s.grounds[ground]
        rule.setdefault('against', {})[group] = {'blob': [one(under, n) for row in BLOB for n in row], 'inner': {c: one(under, 255, k) for k, c in enumerate(('tl', 'tr', 'bl', 'br'))}}
    s.letters['b']['joins'] += '.'


def beach_stones(s, names=('boulder', 'boulder on sand', 'boulder on rock', 'small boulder on rock', 'small rock')):
    """General's stones in our own stone, sand and lawn. Metatiles only; call it last in make()"""
    for name in names:
        t = sheets.tables()[('emerald', gamedata.GENERAL)]['things'][name]
        s.things[name] = {**t, 'ids': [[i if i is None else shown(s, i, {2: 'leaf', 3: 'rock', 5: 'sand'}) for i in row] for row in t['ids']]}


def red_flowers(s, c='V', kinds=3):
    flowers(s, c, 'red flowers', 'sand', 'prr', kinds=kinds)


# ---- plants --------------------------------------------------------------------------------------------------------------------------------

def frond(c, x0, y0, x1, y1, sag, wide, light):
    """one leaf from the crown's heart to its tip: leaflets hang from the rib, side by side, every third one in the dark"""
    n = max(abs(x1 - x0), abs(y1 - y0)) * 2 or 1
    way, steep = 1 if x1 >= x0 else -1, abs(y1 - y0) > abs(x1 - x0) * 1.2
    a, b, m, d = light
    rib = [(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), t) for t in (k / n for k in range(n + 1))]
    for x, y, t in rib:
        long = wide * min(1, .35 + 2.2 * t) * min(1, (1.08 - t) * 2.6)
        k3 = int(y if steep else x) % 3
        tone = {0: b, 1: m, 2: d}[k3]
        long -= {0: 0, 1: 0, 2: 1.5}[k3]
        for side in (-1, 1) if steep else (1,):
            for k in range(int(long * (.6 if steep else 1)) + 1):
                px, py = (x + side * k, y + k * .8 * (1 if y1 > y0 else .6)) if steep else (x + way * k * .4, y + k)
                c.dot(int(px), int(py), d if k > long * .75 and k3 else tone)
    for x, y, t in rib:
        if t < .85:
            c.dot(int(x), int(y), a)


BACK, MID, FRONT = ('d', 'd', 'D', 'D'), ('L', 'L', 'd', 'D'), ('l', 'L', 'd', 'D')


def palm(lean=0, tall=48, nuts=True):
    """three tiles wide, three high; the foot stands in the middle one of the lowest row"""
    c = Canvas(48, tall, LEAF)
    cx, cy, foot = 23 + lean, 15, 23
    for y in range(cy + 2, tall - 1):                           # the trunk, ringed, thicker at the foot
        t = (y - cy) / (tall - 2 - cy)
        x, w = round(cx + (foot - cx) * t ** .6), 2 if t < .85 else 3
        c.h_line(x - w + 1, x + w, y, 'K').h_line(x - w + 2, x + w - 1, y, 'b').dot(x - w + 2, y, 'o').dot(x + w - 1, y, 'e')
        if y % 4 == 3:
            c.h_line(x - w + 3, x + w - 1, y, 'e')
    c.h_line(foot - 3, foot + 4, tall - 1, 'K')
    for x1, y1, sag, wide, light in ((cx - 12, cy - 11, 2, 6, BACK), (cx + 12, cy - 11, 2, 6, BACK), (cx + 1, cy - 14, 0, 5, BACK),
                                     (cx - 21, cy - 1, 6, 8, MID), (cx + 21, cy - 1, 6, 8, MID),
                                     (cx - 16, cy + 9, 9, 7, FRONT), (cx + 16, cy + 9, 9, 7, FRONT), (cx - 6, cy + 13, 2, 5, MID), (cx + 7, cy + 13, 2, 5, MID)):
        frond(c, cx, cy, x1, y1, sag, wide, light)
    c.outline('D', inside=False, box=(0, 0, 47, 31))
    if nuts:
        for x, y in ((cx - 3, cy + 2), (cx + 2, cy + 3)):
            c.art(x, y, [' KK ', 'KobK', 'KbeK', ' KK '])
    return c


BLOOM = [' rr ', 'rppr', 'rplr', ' rr ']


def bush():
    """a round bush of red flowers: the leaves in one palette, the flowers in the sand's"""
    c = Canvas(16, 16, LEAF)
    for y in range(1, 15):
        for x in range(16):
            a, b = (x - 7.5) / 7.6, (y - 7.8) / 6.6
            r, tooth = a * a + b * b, (0, .10, .18, .06)[(x + 2 * (y // 2)) % 4]
            if r <= 1 - tooth * .5:
                v = a * .45 + b * .8 + tooth * 1.4
                c.dot(x, y, 'l' if v < -.4 else 'L' if v < .1 else 'd' if v < .7 else 'D')
    c.outline('D')
    c = turf().paste(c, 0, 0)                                   # on its own lawn: two pictures are all a cell can hold
    top = Canvas(16, 16, SANDS)
    for x, y in ((3, 2), (9, 3), (2, 8), (7, 8), (11, 8)):
        top.art(x, y, BLOOM)
    return [Layer(c, 'leaf'), Layer(top, 'sand')]


# ---- planks, lanterns, rope, crates ---------------------------------------------------------------------------------------------------------

def planks(near):
    """a way of planks laid across, two beams under their ends; it runs N-S or W-E alike: the boards lie across the longer way"""
    c = Canvas(16, 16, WALL)
    n, e, s_, w = near & 1, near & 2, near & 4, near & 8
    c.rect(0, 0, 15, 15, 'T')
    for y in range(0, 16, 4):
        c.h_line(0, 15, y, 't').h_line(0, 15, y + 3, 'u')
    for x, y in ((3, 1), (11, 5), (6, 9), (13, 14)):
        c.h_line(x, x + 1, y, 'u')
    if not w:
        c.v_line(0, 0, 15, 'K').v_line(1, 0, 15, 'u').v_line(2, 0, 15, 't')
    if not e:
        c.v_line(15, 0, 15, 'K').v_line(14, 0, 15, 'u').v_line(13, 0, 15, 't')
    if not n:
        c.h_line(0, 15, 0, 'K').h_line(0, 15, 1, 't')
    if not s_:
        c.h_line(0, 15, 15, 'K').h_line(0, 15, 14, 'u').h_line(0, 15, 13, 'u')
    return c


def plank_way(s, c='k', over='K'):
    """`k` planks laid on sand and lawn; `K` the same over water, on piles, at the height of the land"""
    def rule(name, ground, foot=False, **more):
        def one(near):
            p = planks(near)
            if foot and not near & 4:                                 # the piles below the near edge
                p.rect(0, 11, 15, 12, 'u').h_line(0, 15, 13, 'K').rect(0, 14, 15, 15, 0)
                for x in (3, 11):
                    p.rect(x, 14, x + 2, 15, 'u')
            return s.ground_tile([Layer(p, 'wall')], 0, ground)
        return {'name': name, 'blob': [one(n) for row in BLOB for n in row], **more}
    if c:
        s.letters[c] = rule('planks on the sand', 'sand', joins=over or '')
    if over:
        s.letters[over] = rule('planks over the water, on piles', 'sea', True, joins=c or '')


LANTERN = ['     KKKK       ',
           '    KTttTK      ',
           '     KttK       ',
           '   KKKKKKKK     ',
           '  KrrrrrrrrK    ',
           ' KrpppprrrrrK   ',
           ' KrplllprrrrK   ',
           ' KppllllprrrK   ',
           ' KrpllllprrrK   ',
           ' KrpppprrrrrK   ',
           '  KrrrrrrrrK    ',
           '   KKKKKKKK     ',
           '     KttK       ',
           '     KTTK       ']


def lantern_post():
    """a wooden post with a round red lantern on it, one wide and two high"""
    c = Canvas(16, 32, SANDS)
    c.rect(5, 12, 10, 29, 'T').v_line(5, 12, 29, 'K').v_line(10, 12, 29, 'K').v_line(6, 12, 29, 't').rect(4, 29, 11, 30, 'K')
    return c.art(1, 2, LANTERN)


def crate(marks=True):
    c = Canvas(16, 16, SANDS)
    c.box(1, 1, 14, 14, 'K', 't').rect(2, 2, 13, 5, 'S').h_line(2, 13, 6, 'K').rect(2, 7, 13, 13, 'T')
    for x in (5, 9):
        c.v_line(x, 7, 13, 'K').v_line(x + 1, 7, 13, 't')
    c.v_line(2, 7, 13, 't')
    return c.h_line(3, 12, 3, 'd') if marks else c


def crates():
    """a stack: two wide, two high"""
    c = Canvas(32, 32, SANDS)
    one = crate()
    return c.paste(one, 0, 16).paste(one, 15, 17).paste(one, 6, 4)


def rope_posts(near):
    """the white rope the dojo's people string across a way: pale posts, a double line"""
    c = Canvas(16, 16, SANDS)
    n, e, s_, w = near & 1, near & 2, near & 4, near & 8
    if e or w or not (n or s_):
        for x in range(0 if w else 8, 16 if e else 8):
            y = 5 + round(2.2 * math.sin(math.pi * ((x + 8) % 16) / 15))
            c.dot(x, y, '*').dot(x, y + 1, '*').dot(x, y + 2, 'q').dot(x, y + 3, 'K')
    if n or s_:
        for y in range(0 if n else 8, 16 if s_ else 8):
            c.dot(7, y, '*').dot(8, y, '*').dot(9, y, 'q')
    c.box(5, 2, 10, 15, 'K', 's').v_line(6, 3, 14, 'l').v_line(9, 3, 14, 'd').h_line(6, 9, 6, 'r').h_line(6, 9, 7, 'r')
    return c


GLOW = SEA[:9] + ['1c8cdc'] + 'b4fcff 84ecff b8fcff 2cbcff'.split() + SEA[14:]


def glow_water(s, c='j', bank='glow', steps='BeLe', spark='L'):
    """`j` inside `p`: water with a light in its depth, brighter by three steps; it moves as the sea does. Wants the bank 'glow': GLOW"""
    centre = shown(s, sheets.tables()[('emerald', gamedata.GENERAL)]['letters']['w']['fill'][0], {4: bank})

    def rim(x, y, near):
        from galar_caves import far
        d, _ = far(x, y, near, 9)
        if not past(d, 5, 8, x, y):
            return ' '
        return spark if d > 6 and not (x * 5 + y * 3) % 23 else steps[-1]
    s.grounds['glow'] = s.meta[centre - 512][:4]
    s.letters[c] = letter(s, 'water with a light in its depth', bank, SEAS, rim, 0x10, 'sea', level=1, joins='')
    s.letters[c]['blob'][4] = centre
    for w in 'pw':                                         # not the shallows: they keep their own soft rim against it
        s.letters[w]['joins'] = s.letters[w].get('joins', '') + c
    return s


def logs():
    return Canvas(32, 16, SANDS).art(3, 3, ['   KK                  ', '  KttK      KK        ', 'KKtSttKKKKKKttKKKK    ', 'KttSStttttttTtttttKK ', 'KTttttTtttTtttTttttttK',
                                            ' KTTTTttTTTttTTTTttTTK', '  KKKKKKKKKKKKKKKKKKK '])


def bench(wide=3):
    """a long bench of planks to watch a battle from"""
    w = 16 * wide
    c = Canvas(w, 16, SANDS)
    c.box(1, 3, w - 2, 9, 'K', 't').h_line(2, w - 3, 4, 'S').h_line(2, w - 3, 7, 'T')
    for x in (4, w - 8):
        c.box(x, 9, x + 3, 14, 'K', 'T')
    return c


CABBAGE = ['  KKKK  ', ' KLllLK ', 'KLlLLlLK', 'KdLlldLK', 'KDdLLdDK', ' KDddDK ', '  KKKK  ']


def vegetables(s, c='e'):
    """cabbages in the furrows of `q`"""
    p = Canvas(16, 16, LEAF)
    swap = {'K': 'D'}
    p.art(0, 1, CABBAGE, swap).art(8, 1, CABBAGE, swap).art(0, 9, CABBAGE, swap).art(8, 9, CABBAGE, swap)
    s.know('field', s.letters['q']['blob'])
    s.letters[c] = {'name': 'cabbages in the ploughed field', 'solid': True, 'fill': [s.ground_tile([Layer(p, 'leaf')], 0, 'field')]}
    s.letters['q']['joins'] = s.letters['q'].get('joins', '') + c


def hall_from_behind(s):
    """The dojo's back seen from its own court, for the lowest rows of that map: a yellow roof `Y` from side to side with a ridge at its far
    edge, and in it `back way`, the passage into the hall: one walks down into it."""
    def roof(x, y, near):
        d, side = depth(x, y, near)
        if side[:1] == 'n':
            if d < 7:
                return 'K' if d in (0, 6) else 'r' if d < 3 else 'R' if d < 5 else 'q'
        return 'q' if y % 8 == 7 else 'r' if x % 8 == 2 else 'Q' if x % 8 == 7 else 'q' if x % 8 in (6, 0) else 'R'
    s.letters['Y'] = letter(s, "the hall's roof seen from behind", 'dojo', HOUSE, roof, ground=None, thin=False, solid=True)
    c = Canvas(64, 48)
    tiles(c, 0, 16, 63, 47)
    c.rect(0, 16, 63, 22, 'R').h_line(0, 63, 16, 'K').h_line(0, 63, 17, 'r').h_line(0, 63, 18, 'r').h_line(0, 63, 21, 'q').h_line(0, 63, 22, 'K')
    c.rect(8, 8, 55, 47, 't').box(8, 8, 55, 48, 'K').rect(9, 9, 54, 12, 'r').h_line(9, 54, 13, 'K').h_line(9, 54, 14, 'T')       # a porch let into the roof
    c.rect(14, 15, 49, 47, 'T').v_line(13, 14, 47, 'K').v_line(50, 14, 47, 'K')
    for y in range(18, 48, 5):                                                  # boards that go down into the dark
        c.h_line(14, 49, y, 'K')
    c.rect(14, 40, 49, 47, 'K')
    for x in (9, 52):
        c.v_line(x, 14, 47, 'r')
    hanging(c, 2, 4), hanging(c, 56, 4)
    fitted(s, 'back way', [(c, 'dojo')], lambda x, y: 'lawn', walk={(1, 0), (2, 0), (1, 1), (2, 1), (1, 2), (2, 2)}, behaviour={(1, 2): 0x65, (2, 2): 0x65},
           note="stands in the roof `Y`, its first row on the lawn; one walks in from above, the two middle cells of the lowest row lead into the hall")
    s.things['back way']['warp'] = [1, 2]


def white_rope(s, c='R'):
    from grounds import fence
    s.letters[c] = fence(s, 'sand', rope_posts, 'the white rope between posts')


def reef():
    """rocks awash, two wide: sharks go round behind them"""
    from galar_sea import foam_foot
    from gymkit import ellipse
    c = Canvas(32, 32, ROCK)
    for cx, cy, rx, ry in ((9, 14, 8, 9), (23, 19, 7, 6)):
        ellipse(c, cx, cy + 2, rx, ry, 'e')
        ellipse(c, cx - 1, cy, rx - 1.5, ry - 1.5, 'c')
        ellipse(c, cx - 2, cy - 2, rx - 4, ry - 4, 'b')
        c.h_line(int(cx - 4), int(cx - 2), int(cy - ry / 2), 'a')
    c.outline('K')
    return foam_foot(c)


def fin():
    """a dark fin cutting the sea, and its wake"""
    c = Canvas(16, 16, {' ': 0, 'K': 9, 'd': 8, 'b': 7, 'm': 5, 'a': 12, '*': 1, 'l': 13})
    c.art(2, 2, ['      KK   ', '     KbK   ', '    KbmK   ', '   KbmmK   ', '  KbmmdK   ', '  KbmddK   ', ' KbmmddK   ', ' KKKKKKKK  '])
    return c.h_line(0, 4, 11, '*').h_line(9, 14, 11, '*').h_line(1, 13, 12, 'a').h_line(4, 11, 13, '*')


# ---- the great things -----------------------------------------------------------------------------------------------------------------------

# HOUSE letters: K outline, r R q Q roof, w W v V wall, g G glass or paper, t T wood, * white, e accent
DOJO = '4a3028 fce488 f0bc48 c88830 8c5828 fff4dc e8d4a8 c8a878 94704c f8f4e4 d8ccac b87c4c 7c4c30 ffffff d8443c'.split()
TOWER_BLUE = '20304c 9cd8f8 5ca4e4 3870bc 284c88 e8f4fc c4dcf0 94b8dc 6488b4 fff0b8 f4c860 7494b8 446088 ffffff f8d468'.split()
TOWER_RED = '3c1c28 fca480 e46450 b43c44 782838 fff0dc f0d0b4 d0a08c a06c64 fff0b8 f4c860 b07458 744038 ffffff f8d468'.split()
STATION = '3c4660 f8dc70 e8b440 b88438 6c5a50 fdfdff e4e8f2 bcc6da 8c9ab8 b4e8f8 64b0dc a88870 74584c ffffff e4584c'.split()


def tiles(c, x0, y0, x1, y1, lit=0):
    """a band of roof tiles, ribs every eight pixels, a course line every eight rows"""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            k = x % 8
            c.dot(x, y, 'q' if y % 8 == 7 else 'r' if k == 2 or y - y0 < lit else 'Q' if k == 7 else 'q' if k in (6, 0) else 'R')
    return c


def storey(c, cx, y, w, door=False):
    """16 rows of eaves, `w` wide, and 16 rows of wall under them, 16 narrower"""
    a, b = cx - w // 2, cx + w // 2 - 1
    tiles(c, a, y, b, y + 12, 1)
    for k in range(13):                                             # the slope at both ends, and the tips turned up
        cut = max(0, 9 - k) if k < 9 else 0
        for x in range(cut):
            c.dot(a + x, y + k, 0).dot(b - x, y + k, 0)
        c.dot(a + cut, y + k, 'K').dot(b - cut, y + k, 'K')
        c.dot(a + cut + 1, y + k, 'r').dot(b - cut - 1, y + k, 'Q')
    c.h_line(a + 9, b - 9, y, 'K').h_line(a + 9, b - 9, y + 1, 'r')
    c.h_line(a, b, y + 11, 'r').h_line(a, b, y + 12, 'R').h_line(a, b, y + 13, 'Q').h_line(a + 1, b - 1, y + 14, 'K')
    for x, d in ((a, 1), (b, -1)):
        c.dot(x, y + 14, 'K').dot(x, y + 8, 'K').dot(x + d, y + 8, 'r').dot(x + d, y + 7, 'K')
    p, q = a + 8, b - 8
    c.rect(p, y + 15, q, y + 31, 'W').h_line(p, q, y + 15, 'V').h_line(p, q, y + 16, 'v')
    for x in range(p, q, 16):                                       # a post, a window of paper
        c.rect(x, y + 15, x + 2, y + 31, 't').v_line(x + 2, y + 15, y + 31, 'T')
        c.box(x + 4, y + 19, x + 12, y + 27, 'T', 'g').v_line(x + 8, y + 20, y + 26, 't').h_line(x + 5, x + 11, y + 23, 't')
    c.v_line(p, y + 15, y + 31, 'K').v_line(q, y + 15, y + 31, 'K').v_line(q - 1, y + 15, y + 31, 'T').v_line(q - 2, y + 15, y + 31, 't')
    c.h_line(p, q, y + 30, 'T').h_line(p, q, y + 31, 'V')
    return c


def hanging(c, x, y, small=True):
    """a paper lantern under the eaves"""
    c.art(x, y, ['  KK  ', ' KeeK ', 'KegeeK', 'KegeeK', 'KegeeK', ' KeeK ', '  KK  ', '  ee  '])
    return c


def tower(storeys=5, wide=9):
    """A tower of `storeys` floors, each 16 pixels narrower than the one under it: nine wide and thirteen high, the door in the middle of
    the lowest row"""
    h = 16 * (2 * storeys + 3)
    c = Canvas(16 * wide, h)
    cx = 8 * wide
    for k in range(storeys):                                        # from the top one down
        storey(c, cx, 32 + 32 * k - (0 if k < storeys else 0), 16 * wide - 16 * (storeys - 1 - k))
    c.rect(cx - 2, 3, cx + 1, 32, 't').v_line(cx - 3, 4, 32, 'K').v_line(cx + 2, 4, 32, 'K').v_line(cx + 1, 4, 32, 'T')      # the spire with its rings
    for y, r in ((8, 5), (14, 6), (20, 7)):
        c.box(cx - r, y, cx + r - 1, y + 3, 'K', 'e').h_line(cx - r + 1, cx - 1, y + 1, '*')
    c.art(cx - 3, 0, ['  KK  ', ' KeeK ', 'Ke*eeK', ' KeeK ', '  KK  '])
    y = 32 + 32 * storeys
    c.rect(8, y - 2, 16 * wide - 9, y + 15, 'v').h_line(8, 16 * wide - 9, y - 2, 'K').h_line(8, 16 * wide - 9, y - 1, '*').h_line(8, 16 * wide - 9, y, 'w')         # the stone foot
    for x in range(8, 16 * wide - 8, 16):
        c.v_line(x, y + 1, y + 14, 'V')
    c.h_line(8, 16 * wide - 9, y + 8, 'V').h_line(8, 16 * wide - 9, y + 15, 'K').v_line(8, y - 2, y + 15, 'K').v_line(16 * wide - 9, y - 2, y + 15, 'K')
    a, b = cx - 13, cx + 12                                         # the door, two storeys of light round it
    c.box(a, y - 18, b, y + 15, 'K', 't').rect(a + 1, y - 17, b - 1, y - 15, 'r').h_line(a + 1, b - 1, y - 14, 'K')
    c.box(a + 4, y - 11, b - 4, y + 15, 'K', 'g').v_line(cx - 1, y - 11, y + 15, 'K').v_line(cx, y - 11, y + 15, 'K')
    for yy in range(y - 6, y + 12, 6):
        c.h_line(a + 5, cx - 2, yy, 't').h_line(cx + 1, b - 5, yy, 't')
    c.rect(a + 5, y + 8, cx - 2, y + 14, 'T').rect(cx + 1, y + 8, b - 5, y + 14, 'T')
    for x in (a - 8, b + 3):
        hanging(c, x, y - 15)
    return c


def dojo(wide=14):
    """The dojo from outside: fourteen wide, eight high. A long hall of wood and plaster, a hipped roof of yellow tiles, a gable over the
    way in, red lanterns under the eaves. The door is the cell (7, 7)."""
    w = 16 * wide
    c = Canvas(w, 128)
    cx = w // 2
    for y in range(8, 80):                                          # the great roof: it widens by a pixel a side on every row until the eaves
        cut = max(0, 48 - (y - 8)) if y < 56 else 0
        cut = min(cut, 48)
        tiles(c, cut, y, w - 1 - cut, y)
        c.dot(cut, y, 'K').dot(w - 1 - cut, y, 'K').dot(cut + 1, y, 'r').dot(cut + 2, y, 'r').dot(w - 2 - cut, y, 'Q').dot(w - 3 - cut, y, 'q')
    c.rect(44, 2, w - 45, 9, 'R').h_line(44, w - 45, 2, 'K').h_line(44, w - 45, 3, 'r').h_line(44, w - 45, 4, 'r').h_line(44, w - 45, 8, 'Q').h_line(44, w - 45, 9, 'K')
    for x, d in ((44, 1), (w - 45, -1)):                            # the ridge and its two horns
        c.v_line(x, 0, 9, 'K').rect(min(x, x + 5 * d), 0, max(x, x + 5 * d), 9, 'R').h_line(min(x, x + 5 * d), max(x, x + 5 * d), 0, 'K').h_line(min(x, x + 5 * d), max(x, x + 5 * d), 9, 'K')
        c.v_line(x, 0, 9, 'K').v_line(x + 5 * d, 0, 9, 'K').v_line(x + d, 1, 8, 'r')
    c.h_line(0, w - 1, 76, 'r').h_line(0, w - 1, 77, 'R').h_line(0, w - 1, 78, 'Q').h_line(0, w - 1, 79, 'K')
    for x, d in ((0, 1), (w - 1, -1)):                              # tips turned up
        for k, y in ((0, 66), (1, 69), (2, 72)):
            c.v_line(x + d * k, 56, y - 10, 0)
        c.v_line(x, 60, 79, 'K')
    c.rect(8, 80, w - 9, 119, 'W').h_line(8, w - 9, 80, 'V').rect(8, 81, w - 9, 82, 'v')                                 # the wall
    for x in range(8, w - 16, 16):
        c.rect(x, 80, x + 3, 119, 't').v_line(x + 3, 80, 119, 'T').v_line(x, 80, 119, 'T')
        c.box(x + 5, 87, x + 14, 105, 'T', 'g')
        c.v_line(x + 9, 88, 104, 'G').v_line(x + 10, 88, 104, 'G')
        for y in (93, 99):
            c.h_line(x + 6, x + 13, y, 'G')
    c.rect(w - 12, 80, w - 9, 119, 't').v_line(w - 9, 80, 119, 'K').v_line(8, 80, 119, 'K')
    c.rect(8, 108, w - 9, 118, 'T').h_line(9, w - 10, 108, 't').h_line(9, w - 10, 113, 'K').rect(4, 119, w - 5, 125, 'v').h_line(4, w - 5, 119, 'K').h_line(4, w - 5, 120, 'w').h_line(4, w - 5, 126, 'K')
    for x in range(4, w - 4, 16):
        c.v_line(x, 119, 126, 'V' if x > 4 else 'K')
    c.v_line(w - 5, 119, 126, 'K')
    for y in range(34, 84):                                         # the gable over the door
        half = 4 + (y - 34) * 1.02
        if half > 47:
            half = 47
        a, b = round(cx - half), round(cx + half - 1)
        for x in range(a, b + 1):
            rim = min(x - a, b - x)
            c.dot(x, y, 'K' if rim < 1 else 'r' if rim < 4 and x < cx else 'R' if rim < 4 else 'q' if rim < 7 else 'K' if rim < 8 else 'w' if x < cx + 8 else 'W')
    c.h_line(cx - 47, cx + 46, 84, 'K')
    c.rect(cx - 40, 77, cx + 39, 83, 't').h_line(cx - 40, cx + 39, 77, 'K').h_line(cx - 40, cx + 39, 83, 'T')
    for y in range(52, 75):                                         # a round red sign with a pale sun in it
        for x in range(cx - 12, cx + 12):
            d = math.hypot(x + .5 - cx, y + .5 - 63.5)
            if d < 11.4:
                c.dot(x, y, 'K' if d > 10.2 else 'e' if d > 7.6 else 'w' if d > 6 else 'e' if d > 4 else 'w')
    c.rect(cx - 40, 85, cx + 39, 119, 'V').h_line(cx - 40, cx + 39, 85, 'K').rect(cx - 40, 86, cx + 39, 88, 'T')          # the porch in the shade
    for x in (cx - 40, cx - 18, cx + 13, cx + 35):
        c.box(x, 84, x + 4, 119, 'K', 't').v_line(x + 1, 85, 118, 'r')
    c.box(cx - 13, 92, cx + 12, 127, 'K', 'g').v_line(cx - 1, 92, 127, 'K').v_line(cx, 92, 127, 'K')
    for y in (98, 104, 110):
        c.h_line(cx - 12, cx - 2, y, 'G').h_line(cx + 1, cx + 11, y, 'G')
    for x in (cx - 7, cx + 6):
        c.v_line(x, 93, 114, 'G')
    c.rect(cx - 12, 115, cx - 2, 126, 't').rect(cx + 1, 115, cx + 11, 126, 't').h_line(cx - 12, cx + 11, 115, 'T')
    c.rect(cx - 13, 122, cx - 13, 127, 'K').rect(cx + 12, 122, cx + 12, 127, 'K')
    for x in (cx - 32, cx + 20):                                    # the great lanterns in the porch
        c.art(x, 89, ['     KK     ', '    KTTK    ', '  KKKKKKKK  ', ' KeeeeeeeeK ', 'KegwgeeeeeeK', 'KeggwgeeeeeK', 'KeggwgeeeeeK', 'KegwgeeeeeeK', ' KeeeeeeeeK ', '  KKKKKKKK  ', '    KrrK    ', '     KK     '])
    for x in (18, 50, w - 26, w - 58):
        hanging(c, x, 81)
    return c


def station(wide=7):
    """The isle's station: a round white house, seven wide and six high: a drum with a band of windows, a yellow rim, a low dome with a
    round light in it. The door is the cell (3, 5)."""
    w, h = 16 * wide, 96
    c = Canvas(w, h)
    cx = w / 2 - .5
    top, foot, r = 46, h - 3, w / 2 - 2
    for x in range(w):
        u = (x - cx) / r
        if abs(u) > 1:
            continue
        bow = math.sqrt(1 - u * u)
        lo = round(foot - 9 + 9 * bow)
        hi = round(top - 6 + 10 * bow)
        for y in range(hi, lo + 1):                                 # the drum, lit from the left
            k = '*' if abs(u) < .3 else 'w' if abs(u) < .62 else 'W' if abs(u) < .86 else 'v'
            v = y - hi
            if v < 3:
                k = 'r' if abs(u) < .6 else 'R'
            elif v < 5:
                k = 'q'
            elif v == 5:
                k = 'K'
            elif 10 <= v <= 23:                                     # the band of windows round it
                k = 'K' if v in (10, 23) or int((math.asin(u) + 1.6) * 9) % 3 == 0 else 'g' if v < 16 or (x + v) % 9 < 3 else 'G'
            elif y > lo - 6:
                k = 'v' if abs(u) < .6 else 'V'
            c.dot(x, y, 'K' if abs(u) > .985 or y == lo else k)
    for y in range(4, top + 6):                                     # the dome
        for x in range(w):
            u, v = (x - cx) / (r + 1), (y - (top - 4)) / 36
            if v < 0 and u * u + v * v < 1 or v >= 0 and u * u + (v * 3.4) ** 2 < 1:
                t = abs(u) * .9 + v * .75
                k = '*' if t < -.3 else 'w' if t < .3 else 'W' if t < .66 else 'v'
                if u * u + v * v > .955 and v < 0 or v >= 0 and u * u + (v * 3.4) ** 2 > .93:
                    k = 'K'
                c.dot(x, y, k)
    for a in (-.62, -.22, .22, .62):                                # its seams
        for k in range(26):
            y = top - 3 - k
            x = round(cx + r * a * math.sqrt(max(0, 1 - (k / 34) ** 2)))
            if c.get(x, y) not in (0, 1):
                c.dot(x, y, 'v')
    for y in range(0, 30):                                          # the round light with its yellow ring
        for x in range(w):
            d = math.hypot(x - cx, (y - 17) * 1.15)
            if d < 13:
                c.dot(x, y, 'K' if d > 12 else 'R' if d > 9.4 and y > 17 else 'r' if d > 9.4 else 'K' if d > 8.4 else 'g' if x + y < cx + 15 else 'G')
    c.mirror()
    x = round(cx)
    c.box(x - 15, h - 38, x + 16, h - 1, 'K', 'W').rect(x - 14, h - 37, x + 15, h - 33, 'e').h_line(x - 14, x + 15, h - 32, 'K').h_line(x - 14, x + 15, h - 37, '*')
    c.box(x - 10, h - 29, x + 11, h - 1, 'K', 'G').rect(x - 9, h - 28, x + 10, h - 20, 'g').v_line(x, h - 29, h - 1, 'K').v_line(x + 1, h - 29, h - 1, 'K')
    c.rect(x - 14, h - 31, x - 11, h - 2, 'w').rect(x + 12, h - 31, x + 15, h - 2, 'v')
    return c


def faces(s):
    """the face of a cliff as grounds: top row, middle rows and foot; for what is cut into it"""
    swap = {2: 'leaf', 3: 'rock'}
    from galar import shown
    for name, i in (('rock top', 113), ('face', 169), ('face foot', 121)):
        s.grounds[name] = s.meta[shown(s, i, swap) - 512][:4]


def hole(wide=4, high=3):
    """a cave's mouth in a cliff: an arch of worn blocks round the dark, its middle columns open"""
    c = Canvas(16 * wide, 16 * high, ROCK)
    cx, foot, r = 8 * wide - .5, 16 * high - 1, 8 * wide - 9
    up = 16 * high - 5
    def d(x, y):
        a = abs(x - cx) / r
        b = (foot - y) / (up - 5)
        return (1 - (a ** 2.6 + max(0, b) ** 2.6) ** (1 / 2.6)) * r + 1.2 * math.sin(y * .5 + (x > cx) * 2) * (a > .5)
    for y in range(16 * high):
        for x in range(16 * wide):
            q = d(x, y)
            if q >= 0:
                c.dot(x, y, 'K' if q < 9 + 2 * math.sin(x * .7) or foot - y > 12 or q < 13 and foot - y > 8 else 'f')
            elif q > -6.4:
                ang = math.atan2(foot - y, x - cx)
                joint = int(ang * 9 / math.pi * 1.5) != int((ang + .055) * 9 / math.pi * 1.5)
                c.dot(x, y, 'K' if q < -5.6 or q > -.8 else 'e' if joint else 'a' if q < -4.4 and x < cx + 6 else 'b')
    return c.mirror()


def mouths(s, land=True, river=False):
    """`cave mouth` two wide on foot; `river mouth` three wide, a river running out of the dark"""
    from galar_camp import way_in
    from galar_fit import rows
    faces(s)
    if land:
        for name, first, how in (('cave mouth', 'rock top', 'its top row on the flat over a face two rows high'), ('cave mouth, high face', 'face', 'in a face three rows high or more')):
            way_in(s, name, [(hole(), 'rock')], [(1, 2), (2, 2)], how + '; both middle cells of its lowest row are ways in', rows(first, 'face', 'face foot'))
    if river:
        c, w = hole(5), Canvas(80, 48, SEAS)
        for y in range(34, 48):
            for x in range(80):
                if abs(x - 39.5) < 28.6 - max(0, 40 - y) * .2:
                    k = (x + (y // 3) * 5) % 13
                    w.dot(x, y, 'D' if y < 38 else 'e' if y % 3 == 0 and k < 5 and y > 40 else 'd' if y < 43 else 'S')
        way_in(s, 'river mouth', [(c, 'rock'), (w, 'sea')], [(1, 2), (2, 2), (3, 2)], 'its top row on the flat over a face two rows high, the river three wide before it; one rides in at its lowest row',
               rows('rock top', 'face', 'face foot'))
        bank = next(v for k, v in s.letters['p']['against'].items() if '.' in k)['blob']
        s.things['river start'] = {'ids': [[bank[3], bank[4], bank[5]]], 'solid': [[0, 0, 0]], 'elevation': [[1, 1, 1]], 'on': 'p',
                                   'about': 'on the first row of the river, right under the river mouth: water without a bank at its top'}


SEAS = {' ': 0, **dict(zip('*flcCtdbDBLasS', range(1, 15))), 'e': 14}


def standing(s, name, canvas, bank, door=None, grounds=('lawn',), over=2, note=None):
    s.thing(name, [Layer(canvas, bank)], over, grounds=grounds, door=door, note=note)


def fins(s):
    from galar_things import in_water
    in_water(s, 'fin', fin(), 'sea')
    s.things['fin']['solid'] = [[0]]


def reefs(s):
    from galar_things import in_water
    in_water(s, 'reef', reef(), 'rock')
    c = reef()
    c.px = c.px[:, ::-1].copy()
    in_water(s, 'reef, turned', c, 'rock')

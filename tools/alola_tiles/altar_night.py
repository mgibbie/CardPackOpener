"""AlolaAltarNight: the altar in the mirrored world: the same white stairs by night, stars all round, a great disc of the moon that shines."""
import math

from alola import recolour, recolour_things
from build import Layer, Set
from canvas import Canvas
from grounds import letter, steps
from gymkit import ellipse
from land import rock
from temples import A, back_wall, beast, pool, stand, terrace, white_wall
from worlds import holes, lay_sky, RIFT, sky

GRASS = '6c98b8 48749c 305480 1c3458 7c6878 38384c 5c4860 1c1c34 a08898 7c4c84 583468 54789c 38587c 2c4c70 1c3454'.split()
STONE = '141834 f4f6ff b8c0e4 949cc8 7078a8 505888 282c60 c8ecff 6cb8f8 3868c0 fff4c0 e8c868 a07840 e0d4ff a894e8'.split()
NIGHT = '0c0e28 141838 1c2450 28346c 3c4c8c ffffff d4e4ff 98b0f0 fffbe0 f4e8b0 d8c088 6c5ca8 443c80 201c48 5870b8'.split()
N = {' ': 0, **{c: i + 1 for i, c in enumerate('KdDlLwabmMnvVsc')}}
WATER = 'ffffff d4e4ff 98b0f0 5870b8 3c4c8c 7088c8 1c2450 28346c 243064 1c2450 b8ccf8 8098d8 485ca0 34488c 38587c'.split()
STARS = {(4, 3): 'L', (12, 10): 'l'}


def heaven(x, y):
    """the night: blue bands, a star or two to a tile"""
    return STARS.get((x, y), 'd')


def verge(x, y):
    """where the raft of stone ends: a glow, then the dark"""
    return 'l' if y > 12 else 'D' if y > 8 or y > 6 and x % 2 else STARS.get((x, y), 'd')


def broken(x, y, near):
    """the raft of rock seen from the night: it breaks off below the ground in lumps, thinner at its sides"""
    lump = (6, 7, 8, 8, 9, 9, 8, 8, 9, 10, 11, 11, 10, 9, 7, 6)
    if not near & 1:
        h = lump[x]
        if y < h:
            lit = x in (0, 1, 2, 7, 8, 9)
            return 'l' if y == 0 else 'V' if y < 3 or lit and y < h - 4 else 's' if y < h - 3 else 'c'
        return 'K' if y == h else None
    for bit, d in ((8, x), (2, 15 - x)):
        if not near & bit:
            h = (2, 2, 3, 4, 4, 3, 2, 1)[y // 2 % 8]
            if d <= h:
                return 'K' if d == h else 'V' if d == 0 else 's'
    for bit, u, v in ((128, x, y), (16, 15 - x, y)):          # beside a lump that hangs in the next tile
        if near & 1 and near & (8 if bit == 128 else 2) and not near & bit and u + v < 4:
            return 'K' if u + v == 3 else 's'
    return None


def moon():
    """the moon, huge and near, six wide and five high: it hangs in the night"""
    c = Canvas(96, 80, N)
    ellipse(c, 47.5, 39.5, 47, 39.5, lambda dx, dy, d: 'D' if (int(dx) + int(dy)) % 2 or d < .92 else None)
    ellipse(c, 47.5, 39.5, 40, 35, lambda dx, dy, d: 'l' if d < .95 or int(dx) % 2 else 'D')
    ellipse(c, 47.5, 39.5, 31, 31, lambda dx, dy, d: 'n' if dx + dy > 22 else 'M' if dx + dy > -4 else 'm')
    for x, y, r in ((36, 30, 5), (56, 48, 7), (58, 28, 4), (40, 52, 4), (48, 38, 2.5), (30, 44, 2.5), (66, 38, 3)):
        ellipse(c, x, y, r, r * .9, lambda dx, dy, d: 'M' if dx + dy > r * .6 else 'n')
    return c


def stars(w, h, marks):
    """a loose handful of stars, for the plain night"""
    c = Canvas(w * 16, h * 16, N)
    for x, y, big in marks:
        c.dot(x, y, 'w' if big else 'a')
        if big > 1:
            for a, b in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                c.dot(x + a, y + b, 'a' if big > 2 else 'b')
        if big > 2:
            for a, b in ((-2, 0), (2, 0), (0, -2), (0, 2)):
                c.dot(x + a, y + b, 'L')
    return c


def make(general):
    banks = {'grass': GRASS, 'sea': WATER, 'rock': rock('a094cc 8074b0 605894 484078 34305c 24244c 181c3c', 'c0b8e4 a89cd4 8c80bc 6c64a0 504a84'), 'sky': STONE, 'night': NIGHT, 'rift': RIFT}
    r = banks['rock']
    r[5], r[6], r[14] = GRASS[13], GRASS[11], GRASS[12]     # the lawn at the rock's foot
    s = Set('gTileset_AlolaAltarNight', banks, general)
    swap = {2: 'grass', 3: 'rock', 4: 'sea', 5: 'sea'}
    a = s.letters
    recolour(s, '.', swap)
    s.grounds['lawn'] = s.meta[a['.']['fill'][0] - 512][:4]
    for c in 'CS/d':
        recolour(s, c, swap)
    recolour_things(s, ['boulder', 'boulder on rock', 'small boulder on rock', 'small rock'], swap)
    a['#'] = letter(s, 'white paving under the moon', 'sky', A, terrace, joins='kqn')
    s.know('white', a['#']['blob'])
    a['k'] = steps(s, 'sky', A, '*acdK', 'white stairs, five wide or more', lip=False)
    a['W'] = letter(s, 'the wall of a platform, any height', 'sky', A, white_wall, ground=None, solid=True, joins='k')
    a['q'] = letter(s, 'a still pool inside #', 'sky', A, pool, 0x10, ground=None, level=1)
    sky(s, 'night', N, lambda x, y: verge(x, y), lambda x, y: heaven(x, y), c='n', name='the night all round, solid', under=broken)
    s.table['border'] = [[a['n']['blob'][4]] * 2] * 2
    lay_sky(s, 'moon', moon(), 'night', hangs=True)
    lay_sky(s, 'stars', stars(4, 3, ((7, 9, 1), (21, 30, 2), (38, 5, 1), (52, 20, 3), (33, 41, 1), (11, 43, 2), (59, 44, 1), (45, 34, 0), (27, 15, 0))), 'night', hangs=True)
    lay_sky(s, 'few stars', stars(3, 2, ((5, 22, 1), (19, 7, 2), (30, 25, 0), (41, 12, 1), (12, 13, 0))), 'night', hangs=True)
    c, w = back_wall('moon'), ('sky', 'sky', 'skyline')
    ids = [[s.cell([Layer(c, 'sky')], x, y, s.grounds[w[y] if y < 3 else 'white']) for x in range(9)] for y in range(7)]
    s.things['altar wall'] = {'ids': ids, 'solid': [[int(i is not None) for i in row] for row in ids], 'note': 'stands on the far edge of the platform: its three upper rows before the night n, the lowest four on #'}
    s.used['altar wall'] = '9x7'
    s.thing('flute stand', [Layer(stand('moon'), 'sky')], 1, grounds=('white',))
    s.thing('beast of the moon', [Layer(beast('moon'), 'sky')], 2, grounds=('white', 'lawn'))
    s.thing('beast of the sun', [Layer(beast('sun'), 'sky')], 2, grounds=('white', 'lawn'))
    holes(s, ('white', 'lawn'))
    return s, NOTE


NOTE = 'The altar in the mirrored world. # white paving under the moon, k stairs set in a gap of W, W the wall of a platform (any height), q a still pool inside #, n the night all round (solid, and the border; the ground breaks off into it in lumps of rock), . and C S / d the dark hill. "altar wall" 9x7: its three upper rows on n, the lowest four on #. "moon" 6x5 and the two handfuls of stars lie on n alone and must not touch the stone. "hole back": the warp is the middle of its lowest row. Keep one tile between a pool and a beast. The one who sits there is a sprite. The same letters as the altar by day, so its ground plan can be laid again.'

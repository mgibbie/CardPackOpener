"""What the worlds behind the holes in the sky share: Hoenn's ground shown in the colours of another world, a sky along the north
side of the map, and the hole one came through.

Every join of road, grass, rock and water stays the kit's own, because its pieces are only shown in other palettes. What makes a
world strange are its colours, its sky and its great things.
"""
import math

from alola import recolour, recolour_things
from build import Layer, ROCKFACE, Set
from canvas import Canvas
from grounds import depth, letter
from plants import trees

GROUND = ('.', ',', ';', 'd', 's', 'C', 'm', 'S', '/', 'v', '<', '>')
RIFT = 'ffffff dcfcff a0ecff 58c4fc 3c88ec 4c54d4 6838bc 482890 2c1a5c 180f36 f4c8ff dc84fa a848d8 ffe48c 1c1640'.split()
Z = {' ': 0, '*': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, 'f': 7, 'g': 8, 'h': 9, 'k': 10, 'p': 11, 'P': 12, 'V': 13, 'y': 14, 'K': 15}


def leaves(plant, ground, tuft, bark='c08868 5c4c58 8c5450 34283c', bloom='f0c090 d86868 a83c58'):
    """in the order of General's palette 2. plant: four greens, light to dark; ground: the light, the middle and the dark of the open ground; tuft: tall grass's shade"""
    p, g, b, o = plant.split(), ground.split(), bark.split(), bloom.split()
    return p + b + o + g + [tuft]


def stone(rock, ground):
    """in the order of General's palette 3. rock: seven steps, light to dark"""
    r, g = rock.split(), ground.split()
    return [r[0], r[0], r[1], r[2], r[3], g[2], g[0], r[6]] + r[:6] + [g[1]]


def water(steps, ground):
    """in the order of General's palette 4. steps: foam, light, middle, deep, dark"""
    a, b, c, d, e = steps.split()
    return [a, b, b, c, c, b, e, d, d, e, a, b, c, d, ground.split()[1]]


def earth(sand, ground):
    """in the order of General's palette 5. sand: light, body, shade, rim"""
    s = sand.split()
    return ['ffffff', s[0], s[1], s[3], s[3], s[2], s[3], s[3], s[2], s[1]] + s + [ground.split()[1]]


def world(name, general, leaf, rock, sea, sand, banks, letters=GROUND, things=('boulder', 'small boulder on rock', 'boulder on rock', 'small rock', 'cave mouth')):
    """a set whose General ground is shown in four palettes of its own; the four must be the first ones. A world without water gives sea=None"""
    s = Set('gTileset_Alola' + name, {k: v for k, v in {'leaf': leaf, 'stone': rock, 'sea': sea, 'earth': sand, **banks}.items() if v}, general)
    swap = {k: v for k, v in {2: 'leaf', 3: 'stone', 4: 'sea', 5: 'earth'}.items() if v in s.banks}
    recolour(s, [c for c in letters if c != 'm'], swap)
    s.letters['m'] = {'name': 'rock to walk on', 'like': 'C'} if 'C' in letters else None
    if s.letters['m'] is None:
        del s.letters['m']
    recolour_things(s, things, swap)
    lawn = s.letters['.']['fill'] if 'fill' in s.letters['.'] else None
    s.grounds['lawn'] = s.meta[lawn[0] - 512][:4]
    if 's' in letters:
        s.know('road', s.letters['s']['blob'])
    if 'C' in letters:
        s.grounds['rock'] = [t & 0xFFF | s.banks['stone'] << 12 for t in ROCKFACE]
    s.table['border'] = [[lawn[0]] * 2] * 2
    return s


def sky(s, bank, letters, far, colour, c='k', joins='', name='the sky behind this world, solid: along the north side, two rows or more', under=None):
    """far(x, y) paints its lowest row, where the ground's far edge lies against it; colour(x, y) all the rows above; under(x, y, near) what hangs into it from the ground on its other sides"""
    def one(x, y, near):
        return under and under(x, y, near) or (far(x, y) if not near & 4 else colour(x, y))
    s.letters[c] = letter(s, name, bank, letters, one, ground=None, solid=True, thin=False, joins=joins)
    s.know('sky', s.letters[c]['blob'])
    s.grounds['skyline'] = s.meta[s.letters[c]['blob'][7] - 512][:4]


def ring():
    """the mark a hole leaves on the ground: a ring of light, flat, three wide and three high"""
    c = Canvas(48, 48, Z)
    for y in range(48):
        for x in range(48):
            d = math.hypot((x - 23.5) / 23.5, (y - 23.5) / 21)
            a = math.atan2(y - 23.5, x - 23.5)
            if d <= 1 and (d > .82 or .52 < d < .62 or .62 <= d <= .82 and (a * 16 / math.pi) % 4 < 1):
                c.dot(x, y, 'e' if d > .94 else 'b' if d > .88 else 'd' if d > .82 else 'c' if d >= .62 else 'P')
    return c


def rift():
    """the hole in the sky, upright, its light on the ground: three wide and four high"""
    c = ring()
    d = Canvas(48, 64, Z)
    d.px[16:] = c.px
    d.rect(0, 16, 47, 40, 0)
    for y in range(64):
        for x in range(48):
            a = math.atan2((y - 28) / 1.28, x - 23.5)
            r = math.hypot(x - 23.5, (y - 28) / 1.28)
            r += 1.6 * math.sin(a * 7 + .6) * (r / 20)
            swirl = math.sin(a * 3 + r * .55)
            if r < 21.5:
                v = 'f' if r > 20 else 'V' if r > 18 else 'P' if r > 16.6 else 'e' if r > 14 + swirl else 'd' if r > 11 + swirl else 'c' if r > 8 + swirl else 'b' if r > 5.6 + swirl * .7 else 'a' if r > 3.4 else '*'
                d.dot(x, y, v)
    for x, y in ((8, 8), (40, 12), (5, 40), (43, 44)):
        d.dot(x, y, '*').dot(x - 1, y, 'p').dot(x + 1, y, 'p').dot(x, y - 1, 'p').dot(x, y + 1, 'p')
    return d


def holes(s, grounds=('lawn',), bank='rift'):
    s.thing('landing ring', [Layer(ring(), bank)], 0, open_=[(x, y) for x in range(3) for y in range(3)], grounds=grounds, on=True, note='where one lands; walked on')
    s.thing('hole back', [Layer(rift(), bank)], 2, open_=((1, 3),), grounds=grounds, on=True, note='the way home: the warp lies on the middle of its lowest row')


def stars(x, y, marks, back):
    """a few stars in a tile: marks {(x, y): letter}"""
    return marks.get((x % 16, y % 16), back)


def lay_sky(s, name, c, bank, hangs=False):
    """a far thing on the sky: its lowest row lies on the horizon, or it hangs in the sky"""
    w, h = c.w // 16, c.h // 16
    ids = [[s.cell([Layer(c, bank)], x, y, s.grounds['skyline' if y == h - 1 and not hangs else 'sky']) for x in range(w)] for y in range(h)]
    s.things[name] = {'ids': ids, 'solid': [[int(i is not None) for i in r] for r in ids], 'note': 'hangs in the sky: every tile of it on k, none on its lowest row' if hangs else 'far away: its lowest row takes the place of the lowest row of k'}
    s.used[name] = '%dx%d' % (w, h)


def wood(s, grounds=('.', ',', 's'), bank='leaf', picture=None):
    """the letter T, its crowns also over this world's own tall grass"""
    grass = s.letters.get(',', {})
    if 'fill' in grass:
        s.letters[','] = {**grass, 'blob': grass['fill'][:1] * 5}
    trees(s, bank, grounds=[g for g in grounds if g in s.letters], picture=picture)
    if 'fill' in grass:
        s.letters[','] = grass

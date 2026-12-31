"""The open country of the four islands: meadows, rock in the island's own colour, boardwalks, bridges, trees.

One base for several sets: the same letters and things everywhere, General's rock shown in another palette, and a few things of
each place's own."""
from alola import coast, recolour, recolour_things, SAND, SEA
from bridges import pier, pier_joins, rope_bridge, rope_bridge_down, rope_end
from build import Layer, Set
from canvas import Canvas
from grounds import fence, letter, steps
from huts import HUT, sign
from isle import rail_fence
from plants import fern, hibiscus, palm, trees

GRASS = 0x02


def rock(shades, greys='ffffff d5d5d5 bdbdbd a4a4a4 83838b'):
    """General's palette 3 with the rock's seven steps, light to dark, in place of its own"""
    a = shades.split()
    return greys.split() + ['41b483', 'a4d5c5', a[6]] + a[:6] + ['73c5a4']


TAN = rock('f8e8c0 e8c694 cc9c68 a87850 80563e 5c3e38 3c2c36', 'ffffff f4ead0 e0cca4 c8ac84 9c8064')
ORANGE = rock('ffe4a8 f6bc70 dc9050 b86c40 8e4e3c 663a38 40283a', 'ffffff f8dcb0 e8bc88 cc9868 a07050')
RUST = rock('fcdcc0 eaae88 cc805e a65e4a 7e4640 5a3438 3a2636', 'ffffff f4d8c4 e0b49c c08c78 946458')
PURPLE = rock('ece0f0 cab8d8 a694bc 8478a2 665a88 4c4270 322c54', 'ffffff e4dcf0 c8bcdc aca0c8 80749c')
GREY = rock('f0f2f0 d0d6d6 a8b0b8 848e9c 64708a 4a5070 343852')
MOSSED = rock('f4ead2 dccdac b8a684 907e66 6c5c50 4c4040 342e3a', 'f8f4e4 d8d0bc b8b0a0 989084 74706c')   # old weathered stone, round the ruins
BLACK = rock('b4b0bc 8e8a98 6e6a7c 565266 423e54 322e46 242036', 'e4e4ec a4a4b4 888898 6e6e80 54546a')

# the four meadows: three greens, then a light, a full and a dark tone for each flower
BLOOMS = '2c6c40 48a048 8cd05c fff6a8 ffd23c d8902c ffdce8 ff94bc d05a90 e0ccff ac80ec 7048b4 ff9c70 e83c40 a02848'.split()
BLOOM = {' ': 0, 'D': 1, 'L': 2, 'l': 3}
KINDS = {'y': ('yellow', 4), 'i': ('pink', 7), 'z': ('purple', 10), 'a': ('red', 13)}
FIELD = [                      # upright leaves in tufts, the lawn between them; o a full flower, k a bud half hidden
    '    D       D   ',
    '   DlD  D  DlD  ',
    'D  DlLDDlD DlLD ',
    'lD DlLDDlLDDlLDD',
    'LlDDLLDDLLDDLLDl',
    'LlDDLLD DLD DLDl',
    'DLD DD   D   DDL',
    ' D            D ',
    '    D       D   ',
    'D  DlD  D  DlD D',
    'lD DlLDDlD DlLDD',
    'LD DlLDDlLDDlLDl',
    'LlDDLLDDLLDDLLDl',
    'DLDDLLD DLD DLDL',
    ' D  DD   D   D D',
    '                ']
HEADS = ((1, 0), (9, 1), (5, 5), (13, 6), (1, 9), (9, 10))
HEAD = [' aa  ', 'aabb ', 'abKbc', ' bbcc', '  cc ']
SIDE = ['  aa ', 'aabbb', 'bbKbc', ' bbc ', '  c  ']


def bloom(kind):
    """a tile of flowers as deep as tall grass: heads over tufts of leaves; it joins itself on every side"""
    c = Canvas(16, 16, BLOOM).art(0, 0, FIELD)
    first = KINDS[kind][1]
    for n, (hx, hy) in enumerate(HEADS):
        for j, row in enumerate(SIDE if n % 2 else HEAD):
            for i, k in enumerate(row):
                if k != ' ':
                    x, y = (hx + i) % 16, (hy + j) % 16
                    c.px[y, x] = first + 'abc'.index(k) if k != 'K' else (6 if kind == 'y' else 4 if kind != 'a' else 5)
    return c


def meadows(s, which='yiza'):
    for k in which:
        s.letters[k] = {'name': KINDS[k][0] + ' flowers, walked through like tall grass', 'fill': [s.ground_tile([Layer(bloom(k), 'bloom')], GRASS)]}


def stones(s, beach='sand'):
    """rock, what lies on it and leads up it, all in the bank 'rock'"""
    swap = {3: 'rock', 4: 'sea', 5: 'sand'}
    for c in 'CS/d':
        recolour(s, c, swap)
    from joins import track
    track(s)
    s.tracked = True
    recolour_things(s, [n for n in ('boulder', 'boulder on sand', 'boulder on rock', 'small boulder on rock', 'small rock', 'cave mouth', 'waterfall')], {**swap, 5: beach})


def stairs(s):
    """S: steps hewn into the rock, a cheek of stone on each side"""
    was = s.letters['S']
    s.letters['S'] = {**was, **steps(s, 'rock', {'l': 8, 'm': 9, 'd': 10, 'D': 11, 'K': 14}, 'lmdDK', 'steps hewn in the rock, any width and length', lip=False)}
    s.letters['S'].pop('pair', None)


def bridges(s, down=True):
    walk = ((0, 1),)
    s.thing('rope bridge', [Layer(rope_bridge(), 'hut')], 0, open_=walk, grounds=('sea',))
    s.thing('rope bridge west end', [Layer(rope_end(), 'hut')], 0, open_=walk)
    s.thing('rope bridge east end', [Layer(rope_end(True), 'hut')], 0, open_=walk)
    if down:
        s.thing('rope bridge down', [Layer(rope_bridge_down(), 'hut')], 0, open_=((1, 0),), grounds=('sea',))
        s.thing('rope bridge down head', [Layer(rope_bridge_down('head'), 'hut')], 1, open_=((1, 1),))
        s.thing('rope bridge down foot', [Layer(rope_bridge_down('foot'), 'hut')], 0, open_=((1, 0),))


def land(name, general, shades, more=None, flowers='yiza', wood=True, leaves='g2', beach=None, boards=True, surf=True):
    """the set all the open country is built on; `leaves` is the bank its trees, palms and ferns are shown in, `beach` a palette for sand of another colour"""
    banks = {'sea': SEA, 'sand': SAND, **({'ash': beach} if beach else {}), 'hut': HUT, 'rock': shades}
    if flowers:
        banks['bloom'] = BLOOMS
    s = Set('gTileset_Alola' + name, {**banks, **(more or {})}, general)
    coast(s, rock=False, surf=surf, beach='ash' if beach else 'sand')
    stones(s, 'ash' if beach else 'sand')
    stairs(s)
    a = s.letters
    if boards:
        a['p'] = pier(s, 'hut', 'boardwalk: planks over water or grass', joins='bs')
        pier_joins(s)
    a['x'] = fence(s, 'hut', rail_fence, 'wooden fence')
    if wood:
        trees(s, leaves)
    meadows(s, flowers)
    s.thing('palm', [Layer(palm(), leaves)], 2, grounds=('lawn', 'sand'), on=True)
    s.thing('hibiscus', [Layer(hibiscus(), leaves)], 0, on=True)
    s.thing('fern', [Layer(fern(), leaves)], 0, on=True)
    if boards:
        s.thing('wooden board', [Layer(sign(), 'hut')], 0, on=True)
    return s


def sunk_slabs(letters='pPR'):
    """flat stones that have sunk into a path, two wide and one high: the end of a paving, going over into the track"""
    from grounds import ROCK
    c = Canvas(32, 16, ROCK)
    a, b, r = letters
    for x, y, w, h in ((0, 0, 8, 6), (9, 0, 6, 4), (16, 0, 9, 7), (26, 0, 6, 5), (4, 7, 5, 4), (12, 6, 4, 3), (20, 9, 6, 4), (28, 8, 3, 3), (9, 12, 4, 3)):
        c.box(x, y, x + w - 1, y + h - 1, r, b).h_line(x + 1, x + w - 2, y + (y > 0), a)
        for u, v in ((x, y), (x + w - 1, y), (x, y + h - 1), (x + w - 1, y + h - 1)):
            c.dot(u, v, 0) if y or v else None
    return c


def ruins(s, bank='rock', beast=True, gate=True, wall=True):
    """what is left of the old kingdom, in the colour of its rock"""
    from grounds import paved, ROCK
    from wilds import arch, dance_floor, guardian, pillar, ruin_wall
    a = s.letters
    a['k'] = letter(s, 'old paving of great flat stones', bank, ROCK, paved(dance_floor, 'pP', 'R'))
    s.know('stones', a['k']['blob'])
    if wall:
        a['M'] = fence(s, bank, ruin_wall, 'a low ruined wall')
    where = ('lawn', 'stones')
    s.thing('sunk slabs', [Layer(sunk_slabs(), bank)], 0, open_=((0, 0), (1, 0)), grounds=('dirt',), on=True, note='walked on: a row of them on the first tiles of a path d that leads away from the paving k')
    s.thing('pillar', [Layer(pillar(), bank)], 2, grounds=where)
    s.thing('broken pillar', [Layer(pillar(True), bank)], 1, grounds=where)
    if gate:
        s.thing('old gate', [Layer(arch(), bank)], 2, open_=((1, 2), (2, 2), (1, 3), (2, 3)), grounds=where)
    if beast:
        s.thing('stone guardian', [Layer(guardian(), bank)], 1, grounds=where)

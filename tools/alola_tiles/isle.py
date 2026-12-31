"""AlolaIsle: the thatched villages and the woods round them: Iki Town, Mahalo Trail, the upper half of Route 1."""
from alola import coast, recolour_things, doors, FOAM, SAND, SEA
from bridges import rope_bridge, rope_bridge_down, rope_end
from build import Layer, Set
from canvas import Canvas, HOUSE
from grounds import fence, LEAF, letter, steps
from joins import frost
from huts import great_hut, HUT, hut, sign, stage, tiki, torch
from plants import fern, hibiscus, leafy, palm, plumeria, trees
from seaside import white_rail
from street import hedge
from temples import hall, TAPU

BLOSSOM = [' RR ', 'RrrR', 'RroR', ' RR ']


def in_flower(near):
    """a hedge with hibiscus in it"""
    c = hedge(near)
    for x, y in ((2, 3), (9, 5)):
        if c.get(x + 1, y + 1) and c.get(x + 2, y + 2):
            c.art(x, y, BLOSSOM)
    return c


def flowers():
    c = Canvas(16, 16, LEAF)
    for x, y, swap in ((1, 1, None), (9, 8, None), (10, 1, {'R': 'o', 'r': 'p', 'o': 'r'}), (2, 9, {'R': 'o', 'r': 'p', 'o': 'r'})):
        c.art(x, y + 2, ['d    d', 'Ld  dL', ' LddL ', '  dD  ']).art(x + 1, y, BLOSSOM, swap)
    return c


def rail_fence(near):
    """two rails of split wood between posts"""
    c = Canvas(16, 16)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if e or w or not (n or s):
        for y in (4, 9):
            for k, line in enumerate('KWTK'):
                c.h_line(0 if w else 6, 15 if e else 9, y + k, line)
    if n or s:
        a = 0 if n else 4
        c.rect(6, a, 9, 15, 't').v_line(6, a, 15, 'K').v_line(9, a, 15, 'K').v_line(7, a, 15, 'W')
    return c.box(5, 1, 10, 15, 'K', 't').v_line(6, 3, 14, 'W').rect(6, 2, 9, 3, 'w').v_line(9, 4, 14, 'T').h_line(6, 9, 4, 'T')


def village(s, wood='hut', earth=True):
    """what the villages and the open road share: earth, fences, hedges, flowers, trees"""
    a = s.letters
    if earth:
        a['e'] = letter(s, 'beaten earth', 'sand', FOAM, frost('StdT'), joins='s')
        s.know('earth', a['e']['blob'])
        a['s']['joins'] = a['s'].get('joins', '') + 'e'
    a['='] = fence(s, 'g5', white_rail, 'white rail')
    a['x'] = fence(s, wood, rail_fence, 'wooden fence')
    a['h'] = fence(s, 'g2', in_flower, 'hibiscus hedge')
    a['f'] = {'name': 'hibiscus in the grass', 'fill': [s.ground_tile([Layer(flowers(), 'g2')])]}
    trees(s)


def plants(s, grounds=('lawn', 'sand', 'earth'), all_of_them=True):
    s.thing('palm', [Layer(palm(), 'g2')], 2, grounds=grounds, on=True)
    if all_of_them:
        s.thing('palm leaning', [Layer(palm(-5), 'g2')], 2, grounds=grounds, on=True)
    s.thing('plumeria', [Layer(plumeria(), 'g2')], 1, on=True)
    if all_of_them:
        s.thing('banana plant', [Layer(leafy(), 'g2')], 1, on=True)
    s.thing('hibiscus', [Layer(hibiscus(), 'g2')], 0, on=True)
    s.thing('fern', [Layer(fern(), 'g2')], 0, on=True)


def make(general):
    s = Set('gTileset_AlolaIsle', {'sea': SEA, 'sand': SAND, 'hut': HUT, 'temple': TAPU['yellow']}, general)
    coast(s)
    recolour_things(s, ['boulder on sand'], {5: 'sand'})
    village(s)
    s.letters['k'] = steps(s, 'hut', HOUSE, 'wWvVK', 'steps of trodden earth and logs')
    s.letters['S'] = dict(s.letters['k'], name='steps of logs in a rock face, one row a level', level=0)
    both = ('lawn', 'earth')
    s.thing('hut', [Layer(hut(), 'hut')], 1, door=(2, 4), grounds=both)
    s.thing('small hut', [Layer(hut(4, 32, (8,)), 'hut')], 1, door=(2, 4), grounds=both)
    s.thing('great hut', [Layer(great_hut(), 'hut')], 1, door=(3, 5), grounds=both)
    s.thing('stage', [Layer(stage(), 'hut')], 0, open_=[(x, y) for x in range(1, 6) for y in range(1, 4)] + [(3, 4), (3, 5)], grounds=('lawn', 'earth'))
    plants(s)
    s.thing('tiki post', [Layer(tiki(), 'hut')], 1, grounds=both, on=True)
    s.thing('torch', [Layer(torch(), 'hut')], 1, grounds=both, on=True)
    s.thing('wooden board', [Layer(sign(), 'hut')], 0, grounds=both, on=True)
    walk = ((0, 1),)
    s.thing('rope bridge', [Layer(rope_bridge(), 'hut')], 0, open_=walk, grounds=('sea',))
    s.thing('rope bridge west end', [Layer(rope_end(), 'hut')], 0, open_=walk)
    s.thing('rope bridge east end', [Layer(rope_end(True), 'hut')], 0, open_=walk)
    s.thing('rope bridge down', [Layer(rope_bridge_down(), 'hut')], 0, open_=((1, 0),), grounds=('sea',))
    s.thing('rope bridge down head', [Layer(rope_bridge_down('head'), 'hut')], 1, open_=((1, 1),))
    s.thing('rope bridge down foot', [Layer(rope_bridge_down('foot'), 'hut')], 0, open_=((1, 0),))
    doors(s, 'hall yellow', [Layer(hall(), 'temple')], [(3, 5)], over=1, note='the Ruins of Conflict')
    return s, NOTE


NOTE = ('Thatched villages in the woods. Letters: s sandy road, e beaten earth (the village square; it joins s), w sea, ~ shallows, b beach, C rock, T island trees (two wide, crowns over the tile above), '
        'h hibiscus hedge, f flowers, x wooden fence, = white rail, k steps in a wall. The stage is walked on: go up at its middle, its rim is solid. A rope bridge is laid from pieces: west end, as many middles over water as '
        'needed, east end; the middle row is walked on.')

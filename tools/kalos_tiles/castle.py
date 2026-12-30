"""KalosCastle: Shabboneau, the Battle Chateau and Route 7. Its grounds serve palace.py too."""
from build import Layer, Set
from castles import castle, chateau, drawbridge, well
from grounds import fence, gravel as road, gravel_colours, letter, paved, ROCK, rock_boulder
from houses import big_house, cottage
from small_things import compost, easel, ploughed
from street import FLOWER_COLOURS, hedge
from town import flowers, GLASS, GROUND, GROUND_COLOURS, pictures, props, water

GREY = '39415a b4c5de 8b9cbd 6a7ba4 4a5a83 f2f2ee dedede bdbdc5 8b8b9c 94bdde 4a73a4 ac7b52 6a4a39 ffffff 4a6ac5'.split()
PALE = ('414a6a a4bde6 7b94c5 5a73ac 4a5a8b fffaee f2ecd9 d5cdb4 a49c8b %s c59462 7b5a41 ffffff 4a7be6' % GLASS).split()
PARK = [{'f6dcb4': 'f6ecc9', 'e6c59c': 'decfa4', 'c59c7b': 'b49f7b'}.get(c, c) for c in GROUND_COLOURS]     # its gravel is paler than peach slabs


def lozenges(x, y):
    """Parfum: grey stone with a dark lozenge in every slab"""
    a, b = x % 16, y % 16
    d = abs(a - 7.5) + abs(b - 7.5)
    return 'c' if a == 15 or b == 15 else 'c' if 4 < d < 6 else 'b' if d <= 4 else 'a'


def gravel(x, y):
    s = (x * 7 + y * 11 + x * y * 3) % 23
    return 'p' if s in (0, 9) else 'q' if s in (4,) else 'P'


FLOWERS = {'Y': ('yellow', 'y', 'Y'), 'R': ('red', 'P', 'T'), 'V': ('purple', 'U', 'V')}


def grounds(s, colours):
    """lozenge paving (#), gravel (r), a moat (c), hedges (h), flowers"""
    a = s.letters
    for c, g, name, texture, rim, line in (('#', 'paving', 'grey slabs with lozenges', lozenges, 'ab', 'd'), ('r', 'gravel', 'pale gravel with a stone kerb', gravel, 'ab', 'd')):
        a[c] = letter(s, name, 'ground', GROUND, paved(texture, rim, line))
        s.know(g, a[c]['blob'])
    road(s, '#r')
    water(s)
    s.grounds['water'] = s.meta[a['c']['blob'][4] - 512][:4]
    a['h'] = fence(s, 'g2', hedge, 'clipped hedge')
    for c in colours:
        flowers(s, c, *FLOWERS[c])
    return 'lawn', 'paving', 'gravel'


def make(general):
    s = Set('gTileset_KalosCastle', {'grey': GREY, 'pale': PALE, 'ground': PARK, 'flower': FLOWER_COLOURS, 'gravel': gravel_colours(general)}, general)
    walks = grounds(s, 'YRV')
    s.thing('castle', [Layer(castle(), 'grey')], 2, door=(4, 8), grounds=walks)
    s.thing('drawbridge deck', [Layer(drawbridge('deck'), 'g5')], 0, open_=[(0, 0), (1, 0), (2, 0)], grounds=('water',))
    s.thing('drawbridge foot', [Layer(drawbridge('foot'), 'g5')], 0, open_=[(0, 0), (1, 0), (2, 0)], grounds=walks)
    s.thing('chateau', [Layer(chateau(), 'pale')], 2, door=(5, 7), grounds=('lawn', 'gravel'))
    s.thing('well', [Layer(well(), 'grey')], 1, grounds=walks)
    s.thing('stone cottage', pictures(s, 'grey', cottage()), 1, door=(2, 4), grounds=walks)
    s.thing('stone house', pictures(s, 'grey', big_house()), 1, door=(2, 5), grounds=walks)
    props(s, walks, ('round bush', 'cone bush', 'street lamp', 'town sign', 'flower tub'))
    rock_boulder(s)
    s.thing('easel', [Layer(easel(), 'flower')], 1, grounds=('lawn', 'road'), on=True)
    s.thing('compost bin', [Layer(compost(), 'flower')], 1)
    s.letters['z'] = letter(s, 'ploughed soil, for a row of berries', 'g3', ROCK, ploughed)
    return s, ('Shabboneau, the Battle Chateau and Route 7: grey castle with a drawbridge, pale chateau with flags, two grey stone houses, well, clipped bushes; lozenge paving (#), pale '
               'gravel (r), moat (c), hedge (h), a pale gravel road without a kerb (s), yellow, red and purple flowers as tall grass (Y R V), ploughed soil (z), a compost bin, a painter\'s easel (also "on road"). A thing by its plain name stands on the lawn; '
               '"x on paving", "x on gravel" on those.')

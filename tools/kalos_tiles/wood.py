"""KalosWood: Laverre in its autumn wood, and Geosenge with its standing stones."""
from build import Layer, Set
from country import BARK_COLOURS, CAP_COLOURS, dolmen, frost, great_tree, log_fence, log_house, MEGALITH_COLOURS, mushroom, plank_bridge, stone, VIOLET_COLOURS
from grounds import fence, gravel, gravel_colours, letter, rock_boulder
from street import FLOWER_COLOURS
from town import flowers, GROUND, props

LOG = '414a6a b4d5b4 7bac8b 528373 395a5a f6d5a4 d5a46a a4734a 6a4a41 ffee9c f6c55a a4734a 62413a ffffff cd5a5a'.split()
FLOOR_COLOURS = '414a6a e6de94 cdc573 b4a45a 8b8341 f6e6cd e6cda4 cda97b a47b5a c5945a a4734a 7b524a ffffff 31395a ffe683'.split()


def make(general):
    s = Set('gTileset_KalosWood', {'bark': BARK_COLOURS, 'cap': CAP_COLOURS, 'violet': VIOLET_COLOURS, 'stone': MEGALITH_COLOURS, 'log': LOG, 'floor': FLOOR_COLOURS, 'gravel': gravel_colours(general), 'flower': FLOWER_COLOURS}, general)
    s.letters['q'] = letter(s, 'autumn grass', 'floor', GROUND, frost('pPqQ'))
    s.grounds['autumn'] = s.meta[s.letters['q']['blob'][4] - 512][:4]
    gravel(s, 'q')
    s.letters['='] = fence(s, 'bark', log_fence, 'log fence')
    flowers(s, 'R', 'pink', 'p', 'P')
    both = ('lawn', 'autumn')
    s.thing('great tree', [Layer(great_tree(), 'bark')], 6, door=(4, 10), grounds=both)
    s.thing('log house', [Layer(log_house(), 'log')], 1, door=(2, 4), grounds=both)
    s.thing('wide log house', [Layer(log_house(7, 48, (16, 80)), 'log')], 1, door=(3, 4), grounds=both)
    for size, word in ((3, 'huge'), (2, 'big'), (1, 'small')):
        for colour, bank in (('red', 'cap'), ('violet', 'violet')):
            s.thing('%s %s mushroom' % (word, colour), [Layer(mushroom(size), bank)], {3: 2, 2: 1, 1: 0}[size], grounds=both, on=True)
    s.thing('plank bridge', [Layer(plank_bridge(), 'bark')], 0, open_=((0, 1), (0, 2)), on=True)
    for name, w, h, seed, over in (('small stone', 14, 26, 2, 1), ('standing stone', 28, 46, 1, 1), ('great stone', 44, 76, 5, 2)):
        s.thing(name, [Layer(stone(w, h, seed), 'stone')], over, grounds=both, on=True)
    s.thing('stone gate', [Layer(dolmen(), 'stone')], 2, on=True)
    props(s, both, ('parasol table', 'bench', 'flower tub', 'town sign'))
    rock_boulder(s)
    return s, ('Laverre: the gym in a great hollow tree, log houses, mushrooms in three sizes, red and violet, log fence (=), a pale gravel road (s), autumn grass (q), pink flowers as tall '
               'grass (R), a plank bridge (one stamp for each tile of its length). Geosenge: small, standing and great stones, a stone gate that is walked through. "x on autumn".')

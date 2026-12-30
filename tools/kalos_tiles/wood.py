"""KalosWood: Laverre in its autumn wood, and Geosenge with its standing stones."""
import gamedata
import sheets
from build import Layer, Set
from country import BARK_COLOURS, CAP_COLOURS, dolmen, frost, great_tree, log_fence, log_house, MEGALITH_COLOURS, mushroom, plank_bridge, stone, swing, VIOLET_COLOURS
from grounds import fence, gravel, gravel_colours, letter, rock_boulder
from street import FLOWER_COLOURS
from town import flowers, GROUND, props

LOG = '414a6a b4d5b4 7bac8b 528373 395a5a f6d5a4 d5a46a a4734a 6a4a41 ffee9c f6c55a a4734a 62413a ffffff cd5a5a'.split()
PAINT = 'ff9a78 f07a5c e0604c c84a42'.split()          # beside the stones' greys, for the slide
FLOOR_COLOURS = '414a6a e6de94 cdc573 b4a45a 8b8341 f6e6cd e6cda4 cda97b a47b5a c5945a a4734a 7b524a ffffff 31395a ffe683'.split()


LEAVES = {'T': ('rust', 'ffd27a e8943c b85a2c 6a3420'.split()), 'n': ('gold', 'fff09a f0c44c b4822c 6a4a20'.split())}


def in_leaf(s, c):
    """General's trees `c` in the leaves of autumn. The trees' four greens change and nothing else: a crown leaves the ground behind it as it is"""
    metas = gamedata.read('tilesets/emerald_primary_general_metatiles.json')
    rule = sheets.tables()[('emerald', 'gTileset_General')]['letters'][c]
    turn = lambda words, tree: [w & 0xFFF | s.banks[LEAVES[tree][0]] << 12 if w >> 12 == 2 and w & 0x3FF else w for w in words]

    def tiles(v, behind):
        if isinstance(v, list):
            return [tiles(x, behind) for x in v]
        lower, upper = metas['metatiles'][v][:4], metas['metatiles'][v][4:]
        return s.metatile(turn(lower, behind) if behind else lower, turn(upper, c), metas['attributes'][v])
    part = 'trees' if c == 'T' else 'narrow'
    out = {k: {g: tiles(i, 'n' if g == 'n' else None) for g, i in v.items()} if k == 'crown' else tiles(v, c) for k, v in rule[part].items()}
    for g in 'qs':                      # and a crown over the grounds of this set
        ground = s.meta[s.letters[g]['blob'][4] - 512][:4]
        out['crown'][g] = [s.metatile(ground, turn(metas['metatiles'][i][4:], c), 0) for i in rule[part]['crown']['.']]
    return {part: out}


def make(general):
    leaves = {bank: greens + [c[1:] for c in general[2]][5:] for bank, greens in LEAVES.values()}      # first, for General's pieces want a palette up to 12
    s = Set('gTileset_KalosWood', {**leaves, 'floor': FLOOR_COLOURS, 'gravel': gravel_colours(general), 'flower': FLOWER_COLOURS,
                                  'bark': BARK_COLOURS, 'stone': (MEGALITH_COLOURS + ['000000'] * 8)[:8] + PAINT, 'violet': VIOLET_COLOURS, 'cap': CAP_COLOURS, 'log': LOG}, general)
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
    s.table['colours'] = {'autumn': {c: in_leaf(s, c) for c in LEAVES}}
    s.thing('swing', [Layer(swing(), 'bark')], 1)
    metas = gamedata.read('tilesets/emerald_primary_general_metatiles.json')      # General's slope to slide down, painted red
    words = [w & 0xFFF | s.banks['stone'] << 12 if w & 0x3FF else w for w in metas['metatiles'][232]]
    s.things['red slide'] = {'ids': [[s.metatile(words[:4], words[4:], metas['attributes'][232])] * 2] * 2, 'solid': [[0, 0], [0, 0]], 'elevation': [[None, None], [0, 0]]}
    return s, ('Laverre: the gym in a great hollow tree, log houses, mushrooms in three sizes, red and violet, log fence (=), a pale gravel road (s), autumn grass (q), pink flowers as tall '
               'grass (R), a plank bridge (one stamp for each tile of its length). Geosenge: small, standing and great stones, a stone gate that is walked through. A swing, and a red slide (its foot at height 0). "x on autumn". Colour "autumn": the big trees in rust, the narrow ones in gold.')

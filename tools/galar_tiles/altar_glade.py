"""GalarAltarGlade: the glade at the heart of SLUMBERING WEALD. Gold light on grass and water, a causeway of old slabs over the pool, a broken
arch and the round altar with the sword and the shield, and the same altar bare."""
from build import Layer
from galar import broken, Galar, hills, lake, slab, slabs
from galar_caves import far
from galar_fit import fitted
from galar_ruins import altar, broken_arch, fallen, RUIN_COLOURS
from galar_things import in_water, pads, reeds
from galar_woods import bare_tree, FERN, grove, ground, mixed, moss, MOSS_DOTS, on_floor, roots, stone
from galar_soft import past
from grounds import letter
from weald import WOOD_COLOURS

GOLD = 'e4e4a0 bccc80 8cac64 547c50'.split()
GLADE_COLOURS = GOLD + 'c8ac80 9c8060 705848 3c3438 dce88c a8c860 6c9850 406c48 f4f0b0 e8d0a0 fffce8'.split()
LIGHT_COLOURS = 'fcf8cc f0eca0 d4d880 a4b868'.split() + mixed(GLADE_COLOURS, 'fcf4b4', .4)[4:]
GLADE = {'lawn': GOLD, 'leaf': {1: 'dce88c', 2: 'a8c860', 3: '6c9850', 4: '406c48'},
         'way': {5: 'ece4c8', 6: 'd8ccac', 7: 'bcae90', 8: '8c8270'},
         'rock': {1: 'ece4cc', 2: 'd0c4a8', 3: 'b0a488', 4: '908470', 5: '6c645c', 8: '3c3438', 9: 'd8d0b4', 10: 'bcb498', 11: 'a09880', 12: '847c6c', 13: '686058', 14: '4c4644'},
         'water': {1: 'fcf4c0', 2: 'a8d4c0', 3: '78b8b4', 4: '64a4a8', 5: '4c8898', 6: '386878', 7: 'c4b48c', 8: '988a68', 9: '6c6450', 10: '484440'}}
BANKS_ = {'glade': GLADE_COLOURS, 'light': LIGHT_COLOURS, 'wood': WOOD_COLOURS, 'ruin': RUIN_COLOURS}


def sun(x, y, near):
    """light on the grass, two steps that melt into the lawn and into each other: a patch of it is an oval"""
    d = far(x, y, near, 14)[0]
    if not past(d, 4, 5, x, y):
        return None
    if not past(d, 9, 5, x, y):
        return 'G'
    return MOSS_DOTS.get((x, y), 'g')


def make(general):
    s = Galar('gTileset_GalarAltarGlade', BANKS_, general, theme=GLADE, shared=('leaf', 'rock', 'way', 'water'))
    s.letters['.'] = {'name': 'gold lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    slabs(s)
    lake(s)
    hills(s)
    ground(s, 'i', 'light, a pool of sun on the lawn', sun, 'light')
    ground(s, 'g', 'wood, the dark floor of the weald for the way out', moss, 'wood', joins='#T')
    s.letters['k'] = letter(s, 'a causeway of old slabs over the water', 'way', __import__('galar').WAY, slab, 0, 'water', joins='#.i')
    on_floor(s, 'f', 'ferns in the sun', [FERN], 'glade', 'lawn')
    trunk = bare_tree()
    s.letters['T'] = {'name': 'trunks in gold light', 'solid': True, 'level': 0, 'trees': grove(s, trunk, 'glade', 'lawn', '.ifg'),
                      'mist': {'I': grove(s, trunk, 'wood', 'wood', 'g.')}}
    s.table['border'] = s.letters['T']['mist']['I']['body']
    fitted(s, 'broken arch', [(broken_arch(7, inner=26), 'ruin')], lambda x, y: 'slabs' if x in (2, 3, 4) else 'lawn', walk={(x, y) for x in (2, 3, 4) for y in (4, 5)}, over={(x, y) for x in range(7) for y in range(4)})
    s.grounds['light, its far edge'] = s.meta[s.letters['i']['blob'][1] - 512][:4]           # the pool of sun ends in the row of the sword's tip
    for name, relics in (('altar with sword and shield', True), ('altar, bare', False)):
        fitted(s, name, [(altar(relics), 'ruin')], lambda x, y: 'light' if y else 'light, its far edge', over={(x, y) for x in range(5) for y in (0, 1)})
    s.thing('fallen stones', [Layer(fallen(), 'ruin')], over=0)
    s.thing('mossy stone', [Layer(stone(), 'glade')], over=0)
    s.thing('roots', [Layer(roots(), 'glade')], over=0)
    in_water(s, 'reeds', reeds())
    in_water(s, 'lily pads', pads())
    return s, 'The glade behind SLUMBERING WEALD. The altar stands in a pool of `i`, one tile wider than itself on every side.'

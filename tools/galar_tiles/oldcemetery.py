"""GalarOldcemetery: the OLD CEMETERY: leaning stones in mist and dark dull grass, one of them with fresh flowers, a broken wall round them,
bare trees. Fourth set of the wish `giantsbed`."""
from build import Layer
from galar import dirt, field, Galar, grass, hills, LEAF, letter, trees
from galar_fit import fitted
from galar_stones import broken_wall
from galar_things import den, DEN_COLOURS, dry_wall
from galar_titan import claw_tree, flipped, gate_posts, GLOOM, grave, lone_grave, MEADOW, mist, spruce, spruce_colours, YARD_COLOURS
from galar_woods import ground, home_colours, mixed, moss
from grounds import fence


def make(general):
    from galar import colours
    d = list(DEN_COLOURS)
    d[7:11] = d[11:15]
    s = Galar('gTileset_GalarOldcemetery', {'yard': YARD_COLOURS, 'mist': mixed(colours('leaf', GLOOM), 'd8e0e4', .55), 'den': DEN_COLOURS, 'den 2': d,
              'spruce': spruce_colours(GLOOM['lawn'][2], '94a890 78907c 607868', '4c6860 3c544e 2c403c 202e2c'), 'home': home_colours(colours('leaf', MEADOW))}, general, GLOOM, shared=('leaf', 'rock', 'way', 'wall'))
    s.letters['.'] = {'name': 'dull grass', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s)
    s.letters['i'] = letter(s, 'mist, thin, on the grass', 'mist', LEAF, mist, 0, joins='IC')
    s.know('mist', s.letters['i']['blob'])
    dirt(s)
    trees(s, spruce, 'spruce', '.,;', name='dark spruces')
    hills(s, stairs=False)
    field(s)
    s.letters['W'] = fence(s, 'wall', dry_wall, 'dry-stone wall')
    ground(s, 'g', "the meadow's yellow-green, for the last rows before GIANT'S BED", moss, 'home', joins='dT')
    both = ('lawn', 'mist')
    for name, light, bank, over in (('den', '', 'den', 0), ('den red', 'red', 'den', 2), ('den purple', 'red', 'den 2', 2)):
        s.thing(name, [Layer(den(light), bank)], over, grounds=both, on=True)
    for k, name in enumerate(('grave', 'leaning grave', 'broken grave', 'grave with flowers')):
        s.thing(name, [Layer(grave(k), 'yard')], 1, grounds=both, on=True)
    s.thing('leaning grave 2', [Layer(flipped(grave(1)), 'yard')], 1, grounds=both, on=True)
    s.thing('lone grave', [Layer(lone_grave(), 'yard')], 1, grounds=both, on=True)
    s.thing('bare tree', [Layer(claw_tree(), 'yard')], 2, grounds=both, on=True)
    s.thing('bare tree 2', [Layer(flipped(claw_tree()), 'yard')], 2, grounds=both, on=True)
    wall = broken_wall(5, 3)
    s.thing('broken wall', [Layer(wall, 'yard')], 1, grounds=both, on=True)
    s.thing('broken wall 2', [Layer(flipped(wall), 'yard')], 1, grounds=both, on=True)
    s.thing('broken wall low', [Layer(broken_wall(4, 2, 1), 'yard')], 0, grounds=both, on=True)
    s.thing('gate posts', [Layer(gate_posts(), 'yard')], 1, road=(1, 3))
    return s, 'OLD CEMETERY.'

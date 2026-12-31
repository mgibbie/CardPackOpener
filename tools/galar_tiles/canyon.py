"""GalarCanyon: ROUTE 6. A canyon of red rock in five heights with ladders bolted to it, a pool at its bottom, DIGLETT carved as tall as houses."""
from build import Layer
from galar import Galar, grass, hills, lake, LEAF, LEAF_COLOURS, letter, slabs, WAY
from galar_camp import CAMP_COLOURS, camp, way_in
from galar_canyon import CANYON, climbs, fossil_machine, hole, mole, RED_STONE, scatter
from galar_rocks import cracked, dead_trees, golden, stones
from galar_things import props
from galar_woods import ground, home_colours, moss

BANKS_ = {'ruin': RED_STONE, 'camp': CAMP_COLOURS, 'home': home_colours(LEAF_COLOURS)}


def make(general):
    s = Galar('gTileset_GalarCanyon', BANKS_, general, theme=CANYON, shared=('leaf', 'rock', 'way', 'water', 'town'))
    s.letters['.'] = {'name': 'dry earth', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s)
    scatter(s)
    slabs(s)
    lake(s)
    hills(s, stairs=False)
    climbs(s)
    s.letters['y'] = letter(s, 'golden meadow, dry grass to walk in', 'leaf', LEAF, golden, 0, 'lawn', joins='T')
    s.letters['e'] = letter(s, 'cracked red earth', 'way', WAY, cracked, 0, 'lawn')
    s.know('cracked', s.letters['e']['blob'])
    ground(s, 'g', 'home, the green lawn of the north for the last three rows before it', moss, 'home', joins='dT')
    s.thing('DIGLETT in stone', [Layer(mole(), 'ruin')], 3, grounds=('lawn', 'cracked'), on=True)
    s.thing('DIGLETT in stone, small', [Layer(mole(3, 4), 'ruin')], 2, grounds=('lawn', 'cracked'), on=True)
    stones(s, ('boulder', 'pillar of red rock'), 'ruin', ('lawn', 'cracked'))
    dead_trees(s, 'ruin', ('lawn', 'cracked'))
    s.thing('machine for fossils', [Layer(fossil_machine(), 'town')], 1, on=True)
    way_in(s, 'tunnel mouth', [(hole(), 'rock')], [(1, 2)], 'in a rock face three rows deep; one walks in at the middle of its lowest row')
    camp(s, ('tent', 'camp fire', 'berry tree'))
    props(s, ('notice board',))
    return s, 'ROUTE 6, the red canyon.'

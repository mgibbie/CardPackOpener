"""GalarDigs: ROUTE 8. A dead town of orange brick in its own pits: floors, walls, arches and columns below, golden grass above, diggers between."""
from galar import Galar, grass, hills, LEAF, LEAF_COLOURS, letter, slabs, WAY
from galar_camp import CAMP_COLOURS, camp, way_in
from galar_canyon import climbs, scatter
from galar_digs import CLAY, DIGS, mouth, paving, pits, town
from galar_rocks import golden
from galar_things import props
from galar_woods import ground, home_colours, moss

BANKS_ = {'clay': CLAY, 'camp': CAMP_COLOURS, 'home': home_colours(LEAF_COLOURS)}


def make(general):
    s = Galar('gTileset_GalarDigs', BANKS_, general, theme=DIGS, shared=('leaf', 'rock', 'way', 'town'))
    s.letters['.'] = {'name': 'short golden grass', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s)
    scatter(s, kinds=2)
    slabs(s)
    hills(s, stairs=False)
    pits(s)
    climbs(s)
    s.letters['r'] = letter(s, 'floor of the dead town, tiles of burnt clay', 'way', WAY, paving, 0, 'lawn', joins='CSMR')
    s.know('old floor', s.letters['r']['blob'])
    s.letters['y'] = letter(s, 'golden meadow, high grass to walk in', 'leaf', LEAF, golden, 0, 'lawn', joins='T')
    ground(s, 'g', 'home, the green lawn of ROUTE 7 and of STEAMDRIFT WAY for the last three rows before them', moss, 'home', joins='dT')
    town(s)
    way_in(s, 'tunnel mouth', [(mouth(), 'clay')], [(1, 2)], 'in a brick face three rows deep; one walks in at the middle of its lowest row')
    camp(s, ('tent', 'camp fire'))
    props(s, ('notice board',))
    return s, 'ROUTE 8, the ruins in their pits.'

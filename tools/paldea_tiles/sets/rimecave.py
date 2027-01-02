import hisui_frost as frost
import hisui_plants as plants
import hisui_under as under
from build import Layer
from paldea import KIT_COLOURS

FLOOR = 'f0ecfc d4d0f0 b0a8dc 8880bc 686098'
ROCK = under.rock(FLOOR, 'f8f0ff d8c8f0 ac98d4 8068ac 5c4884 402f60', moss='c4bce0 9c90c4', line_='241838', hole='140c24')
SEA = 'ffffff e4fcfc b4dcf8 84b4e8 4c70b4 9cccf4 3c5498 6894d4 4468ac 344c8c d8ffff d8ffff 78a4e0 6894d4 d4d0f0'.split()


def make(general):
    s = under.cave('PaldeaRimecave', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'ffffff', .7, .35), 'ice': frost.ICE_COLOURS}, {'gem': under.gems(ROCK)}, general, frost.RIME)
    s.shown = '.m'
    under.floors(s, 'floor of rime')
    under.roof(s)
    under.shelf(s)
    under.walls(s, faces=frost.facets())
    under.hisui.stairs(s, 'S', 'steps in the ice')
    under.water(s)
    frost.sheet(s)
    under.way_out(s)
    under.mouths(s)
    s.thing('column of ice', [Layer(frost.column(), 'ice')], 3, on=True)
    s.squeeze(3)
    under.ovals(s, 'round light from above', ((5, 4), (3, 3)))
    plants.boulders(s, (0, 1, 2))
    under.lumps(s, ('blue',))
    under.glitter(s, ('blue',))
    return s, 'the ICE CAVE: lilac rime, walls in tall facets, sheets one slides on, columns of ice'

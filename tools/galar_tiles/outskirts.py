"""GalarOutskirts: MOTOSTOKE OUTSKIRTS, a road on a ledge with the Wild Area seen the whole way; fourth set of the wish downs."""
from galar import brick, cobbles, country, Galar, hoenn, lake, slabs
from galar_camp import CAMP_COLOURS, FAR_COLOURS, far_land, fences, mine
from galar_city import wall_letters
from galar_mill import gate_in, MILL_COLOURS
from galar_things import fall, props
from build import Layer
from downs import TAN

BANKS_ = {'camp': CAMP_COLOURS, 'mill': MILL_COLOURS, 'far': FAR_COLOURS}


def make(general):
    s = Galar('gTileset_GalarOutskirts', BANKS_, general, theme=TAN, shared=('leaf', 'rock', 'way', 'wall', 'town', 'water'))
    country(s, water=False, conifers=False)
    brick(s)
    wall_letters(s, 'mill')
    gate_in(s)
    mine(s)
    fences(s, iron=None)
    s.thing('the long view', [Layer(far_land(8, 5), 'far')], over=0, note='solid; side by side along the southern border, the rope one row above')
    props(s, ('signpost', 'round bush', 'street lamp', 'notice board'), grounds=('lawn', 'brick'))
    s.thing('the long view, woods', [Layer(far_land(8, 5, False, ((10, 45, 21, 8), (122, 70, 14, 8), (56, 62, 25, 7), (90, 43, 14, 5)), False), 'far')], over=0,
            note='between two of the other, so that the farm is not seen twice')
    lake(s)
    s.thing('beck falls', [Layer(fall(), 'water')], over=0, grounds=('water',), note='a beck `p`, two wide, comes over a rock two rows high; its first row lies on the beck, its last on the pool')
    hoenn(s, 'h', ('small rock', 'boulder', 'wooden sign'))
    return s, 'MOTOSTOKE OUTSKIRTS, between the town gate and GALAR MINE NO. 2.'

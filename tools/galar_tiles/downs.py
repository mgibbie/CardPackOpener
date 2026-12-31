"""GalarDowns: ROUTE 3, the long climb over tan hills to the mine, the mills of MOTOSTOKE behind it."""
from galar import country, Galar, hoenn, setts, way
from galar_camp import camp, CAMP_COLOURS, mine
from galar_things import props, walls
from galar_wild import horizon_stamp

TAN = {'rock': {1: 'f0dcb4', 2: 'dcc294', 3: 'c4a478', 4: 'a88860', 5: '86684c', 8: '4c3c38', 9: 'e8d0a4', 10: 'd0b48c', 11: 'b89874', 12: '98785c', 13: '765c4c', 14: '54443c'}}
BANKS_ = {'camp': CAMP_COLOURS}


def make(general):
    s = Galar('gTileset_GalarDowns', BANKS_, general, theme=TAN, shared=('leaf', 'rock', 'way', 'water', 'wall', 'fir'))
    country(s, water=False)
    way(s, 'r', 'grey setts within a kerb', setts, joins='#cdkS%', thin=False)      # as MOTOSTOKE's terrace has it at the border
    walls(s, stone=None, green=None)
    mine(s)
    camp(s)
    horizon_stamp(s, 12, 'mills on the skyline')
    props(s, ('signpost', 'round bush', 'blue conifer'))
    hoenn(s, 'h', ('small rock', 'boulder', 'wooden sign'))
    return s, 'ROUTE 3.'

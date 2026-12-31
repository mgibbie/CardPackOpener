"""GalarWheat: ROUTE 4, ripe wheat on golden terraces with the brown road through it."""
from build import Layer
from galar import country, Galar, hoenn, lake, way
from galar_camp import camp, CAMP_COLOURS, mine
from galar_farm import farm, HAY, HAY_COLOURS
from galar_things import props, walls
from galar_wheat import crate, sheaves, stubble, wheat, wheelbarrow

GOLD = {'rock': {1: 'f8e8b8', 2: 'e8cc8c', 3: 'd8b87c', 4: 'c09c64', 5: '9c7c54', 8: '4c3c34', 9: 'f8e8c0', 10: 'ecd4a0', 11: 'dcc08c', 12: 'c0a070', 13: '9c8058', 14: '74603c'}}
BANKS_ = {'camp': CAMP_COLOURS, 'hay': HAY_COLOURS}


def make(general):
    s = Galar('gTileset_GalarWheat', BANKS_, general, theme=GOLD, shared=('leaf', 'rock', 'way', 'water', 'wall'))
    country(s, water=False, conifers=False)
    lake(s)
    wheat(s)
    way(s, 'q', 'stubble', stubble, 'hay', HAY)
    s.know('stubble', s.letters['q']['blob'])
    walls(s, stone=None, green=None)
    mine(s)
    camp(s, ('tent', 'camp fire', 'berry tree'))
    farm(s, ('round bale', 'hay cart', 'scarecrow'))
    s.thing('sheaves', [Layer(sheaves(), 'hay')], over=1, grounds=('lawn', 'stubble') if 'stubble' in s.grounds else ('lawn',))
    s.thing('wheelbarrow', [Layer(wheelbarrow(), 'hay')], over=0)
    s.thing('crate', [Layer(crate(), 'hay')], over=0)
    props(s, ('signpost', 'round bush'))
    hoenn(s, 'h', ('small rock', 'boulder', 'wooden sign'))
    return s, 'ROUTE 4. Wheat is `;`: one walks in it to the waist, and something may live in it.'

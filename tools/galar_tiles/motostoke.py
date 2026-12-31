"""GalarMotostoke: the lower streets of the mill town, brick from wall to wall, the gear lift at their head, the gate on the great steps."""
from build import Layer
from galar import cobbled_stairs, Galar, hoenn, trees
from galar_city import wall_letters
from galar_camp import way_in
from galar_houses import HOUSES, put
from galar_mill import brick_shop, flagstones, gear_lift, MILL_COLOURS, put_gate
from galar_shops import center, station
from galar_things import props

BANKS_ = {'mill': MILL_COLOURS, 'brick': HOUSES['brick']}
ON = ('brick',)


def lift(s, name='gear lift'):
    return way_in(s, name, [(gear_lift(), 'mill')], [(3, 8), (4, 8)], 'its first two rows lie on the wall top b, the next five on the wall B, the last two on brick; the platform is the way in',
                  grounds=lambda x, y: 'wall top' if y < 2 else 'wall' if y < 7 else 'brick')


def shops(s, which):
    for name, sign, shown in which:
        put(s, name, brick_shop(sign, shown), 'mill', (3, 4), grounds=ON)


def make(general):
    s = Galar('gTileset_GalarMotostoke', BANKS_, general, shared=('leaf', 'rock', 'way', 'wall', 'town'))
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    trees(s, grounds='.')
    flagstones(s)
    cobbled_stairs(s)
    wall_letters(s, 'mill')
    lift(s)
    put_gate(s, road='flagstones', top='brick')
    put(s, 'CENTER', center(), 'town', (2, 4), grounds=ON)
    put(s, 'station', station()[0], 'brick', (3, 5), grounds=ON)
    shops(s, (('boutique', 'hanger', 'hanger'), ('battle cafe', 'cup', 'cup'), ('record shop', 'disc', 'clock'), ('hair salon', 'scissors', 'scissors'), ('uniform shop', 'shirt', 'hanger')))
    props(s, ('street lamp', 'letter box', 'flower tub'), grounds=('lawn', 'brick'))
    hoenn(s, 'fh')
    return s, 'MOTOSTOKE, the lower streets.'

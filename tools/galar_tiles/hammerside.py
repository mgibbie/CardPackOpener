"""GalarHammerside: the quarters W and E of HAMMERLOCKE's castle. Houses of dark stone under steep roofs, three shops with picture signs, a
hopscotch chalked on the cobbles, a POKé BALL carved in stone, the vault's door in the castle wall, a railway on arches."""
from build import Layer
from galar import cobbled_stairs, cobbles, Galar, hoenn, MASONRY, slabs
from galar_castle import (arches, castle_letters, CASTLE_COLOURS, hopscotch, QUARTER_COLOURS, round_tower, set_in, shop_house, steep_house, stone_ball,
                          train_on_arches, vault_door)
from galar_houses import put
from galar_shops import center
from galar_things import props, walls


def make(general):
    s = Galar('gTileset_GalarHammerside', {'castle': CASTLE_COLOURS, 'quarter': QUARTER_COLOURS}, general, theme=MASONRY, shared=('leaf', 'way', 'town'))
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    slabs(s)
    cobbles(s)
    castle_letters(s, moat=None)
    s.letters['#']['joins'] += 'Bb'                                          # paving runs up to the wall, no thread of lawn between
    s.table['border'] = [[s.letters['B']['blob'][4]] * 2] * 2
    walls(s, None, 'H', None)
    cobbled_stairs(s)
    on = ('cobbles', 'lawn')
    put(s, 'steep house', steep_house(), 'quarter', (1, 5), grounds=on)
    for name, sign in (('cafe', 'cup'), ('boutique', 'hanger'), ('salon', 'scissors'), ('station', 'clock')):
        put(s, name, shop_house(sign), 'quarter', (3, 4), grounds=('cobbles',))
    put(s, 'CENTER', center(), 'town', (2, 4), grounds=('cobbles',))
    s.thing('tower', [Layer(round_tower(flag=False), 'castle')], 2, grounds=('cobbles', 'wall'))
    set_in(s, 'vault door', [Layer(vault_door(), 'castle')], lambda x, y: 'wall', door=(2, 3), note='in a front of `B` four rows high')
    s.thing('hopscotch', [Layer(hopscotch(), 'way')], 0, open_={(x, y) for x in range(3) for y in range(7)}, grounds=('cobbles',), note='walked on')
    s.thing('stone ball', [Layer(stone_ball(), 'castle')], 1, grounds=('cobbles',))
    s.thing('arches', [Layer(arches(), 'quarter')], 1, grounds=('cobbles',), note='one beside the other: a railway on arches; its rails are over the player')
    s.thing('train on arches', [Layer(c, b) for c, b in train_on_arches()], 2, grounds=('cobbles',), note='eight wide: two `arches` and one row more above')
    props(s, ('street lamp',), grounds=('cobbles',))
    hoenn(s, 'Tnfh')                                                 # its trees and beds on this lawn, not on Hoenn's
    return s, 'HAMMERLOCKE W and E. The castle wall runs along the side that lies towards the middle map.'

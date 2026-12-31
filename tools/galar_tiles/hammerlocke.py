"""GalarHammerlocke: the middle of the castle town. The S gate with its two dragons' heads over the drawbridge, the dry moat, one straight
road, and the castle that is a stadium, its tower too tall for the picture. The streets W and E of it are GalarHammerside."""
from galar import cobbles, Galar, hoenn, MASONRY, slabs, small_trees
from galar_castle import castle_front, castle_letters, CASTLE_COLOURS, drawbridge, gatehouse, round_tower, set_in
from galar_houses import put
from galar_shops import center
from galar_things import props


def make(general):
    s = Galar('gTileset_GalarHammerlocke', {'castle': CASTLE_COLOURS}, general, theme=MASONRY, shared=('leaf', 'way', 'town', 'fir'))
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    slabs(s)
    cobbles(s)
    castle_letters(s)
    s.letters['#']['joins'] += 'Bbo'                                          # paving runs up to the wall and the moat, no thread of lawn between
    small_trees(s, grounds='.')
    s.table['border'] = [[s.letters['B']['blob'][4]] * 2] * 2
    on = ('lawn', 'cobbles')
    way_in = {(x, y) for x in range(3, 7) for y in (5, 6, 7)}
    set_in(s, 'S gate', [L(gatehouse())], lambda x, y: 'cobbles' if y < 3 or (x, y) in way_in else 'wall top' if y < 5 else 'wall',
           {(x, y) for x in range(10) for y in range(3)} | {(x, y) for x in range(3, 7) for y in (3, 4, 5)}, way_in,
           note='rows 4 and 5 of it lie in two rows of `b`, rows 6 to 8 in three rows of `B`; walk its middle four columns')
    set_in(s, 'castle', [L(castle_front())], lambda x, y: 'wall top' if y < 2 else 'wall' if y < 6 else 'cobbles', door=(9, 11),
           note='its first row is the first row of the map: the tower goes on out of sight. Beside it two rows of `b`, four of `B`, then the street')
    s.thing('tower', [L(round_tower())], 2, grounds=on)
    s.thing('drawbridge', [L(drawbridge())], 0, open_={(x, y) for x in range(4) for y in range(3)}, grounds=('moat',))
    put(s, 'CENTER', center(), 'town', (2, 4), grounds=on)
    props(s, ('street lamp',), grounds=on)
    hoenn(s, 'Tfh=')                                                 # its trees and beds on this lawn, not on Hoenn's
    return s, 'HAMMERLOCKE, the middle. The castle at the very top of the map, a straight road of cobbles to the S gate, moat and drawbridge below it.'


def L(canvas):
    from build import Layer
    return Layer(canvas, 'castle')

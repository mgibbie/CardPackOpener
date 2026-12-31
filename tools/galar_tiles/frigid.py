"""GalarFrigid (second set of the wish icebay): FRIGID SEA and THREE-POINT PASS. The sea of `icebay` with great rock arches, spires, cave
mouths, the door of the SPLIT-DECISION RUINS and the dens of the open land."""
from galar import Galar, SNOW
from galar_camp import way_in
from galar_sea import BLACK_COLOURS, cave_mouth, flat_rim, rock_arch, stamp_on
from galar_snow import SEE
from galar_temple import door_in_rock, TEMPLE_COLOURS
from galar_things import DEN_COLOURS, dens
from build import Layer
from icebay import shore


def make(general):
    s = Galar('gTileset_GalarFrigid', {'sfir': SEE['sfir'], 'ice': SEE['ice'], 'black': BLACK_COLOURS, 'den': DEN_COLOURS, 'temple': TEMPLE_COLOURS}, general, SNOW, shared=('leaf', 'rock', 'way', 'water'))
    shore(s, small=True)
    dens(s, ('lawn',))
    way_in(s, 'cave mouth', [(cave_mouth().mirror(), 'rock')], [(1, 2)], 'in a rock face three rows deep; one walks in at the middle of its lowest row')
    way_in(s, 'temple door', [(door_in_rock(), 'temple')], [(1, 3)], 'SPLIT-DECISION RUINS: in a rock face three or four rows deep; the way in is the middle of its lowest row')
    under = {(x, y) for x in range(10) for y in range(7) if y < 2 or 2 <= x <= 7}
    stamp_on(s, 'rock arch', [Layer(rock_arch(), 'rock')], lambda x, y: 'water', lambda x, y: 0 if 2 <= x <= 7 and y > 3 else 1, over=under, on=None, note='one swims through its middle six columns')
    rim = lambda i: flat_rim(s, s.letters['p']['blob'][i])
    s.grounds['water, land to its east'], s.grounds['water, land to its west'] = rim(5), rim(3)
    path = lambda x, y: {3: 'water, land to its east', 4: 'lawn', 5: 'water, land to its west'}.get(x, 'water') if y < 4 else 'water'
    stamp_on(s, 'rock arch over a path', [Layer(rock_arch(), 'rock')], path, lambda x, y: 0 if x == 4 or 2 <= x <= 7 and y > 3 else 1, over=under, on=None,
             note='the same with a path one wide through its fifth column, snow under the arch itself')
    return s, 'FRIGID SEA and THREE-POINT PASS. `p` is the sea, `s` the beach; floes, rocks, spires and the arch stand in `p`.'

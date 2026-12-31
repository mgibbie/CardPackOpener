"""GalarSnowslide: SNOWSLIDE SLOPE: white birches, ruins of red brick, the pond with a hole in its ice, a poor plot, the ICEBERG RUINS under
the path, the tunnel's mouth behind a wall of old ice. Second set of the wish `tundra`."""
from build import Layer
from galar import field, Galar, small_trees, WAY_COLOURS
from galar_camp import berry_tree, way_in
from galar_crown import great_birch, ice_hole, ice_mouth, in_rock, RED_BRICK, snowfield, theme, winter_birch
from galar_snow import DUSTED_FIR, SEE as SNOWS, trodden, wood_fir
from galar_stones import broken_wall
from galar_temple import door_in_rock, temple, TEMPLE_COLOURS
from galar_fit import fitted
from galar_things import DEN_COLOURS
from galar_woods import mixed, neighbour


def make(general):
    s = Galar('gTileset_GalarSnowslide', {'sfir': SNOWS['sfir'], 'ice': SNOWS['ice'], 'den': DEN_COLOURS, 'temple': TEMPLE_COLOURS, 'red brick': RED_BRICK, 'dusted': DUSTED_FIR, 'thawed way': mixed(theme()['way'].values(), 'd4b98c', .5) + WAY_COLOURS[4:]}, general, theme(),
              shared=('leaf', 'rock', 'way'))
    snowfield(s, slim=False)
    small_trees(s, winter_birch, 'leaf', grounds='.,', c='n', name='white birches')
    field(s)
    neighbour(s, wood_fir(1), 'dusted', 'lawn', lane='thawed way', draw=trodden)
    s.know('ice', s.letters['i']['blob'])
    for name, dots in (('', ''), (' with dots', 'iceberg')):
        s.thing('ICEBERG RUINS' + name, [Layer(temple(dots, True), 'temple')], 1, door=(3, 5))
    fitted(s, 'ICEBERG RUINS in rock', [(temple('', True), 'temple')], in_rock(s, 6), door=(3, 5), note='for a rock face six rows deep')
    fitted(s, 'tunnel behind ice', [(ice_mouth(4, 4), 'ice')], in_rock(s, 4), note='solid, in a rock face four rows deep')
    fitted(s, 'alcove behind ice', [(ice_mouth(3, 3), 'ice')], in_rock(s, 3))
    way_in(s, 'tunnel', [(ice_mouth(4, 4, False), 'ice')], [(1, 3), (2, 3)], 'in a rock face four rows deep, the wall of ice broken', in_rock(s, 4))
    way_in(s, 'alcove', [(ice_mouth(3, 3, False), 'ice')], [(1, 2)], 'the same, three wide', in_rock(s, 3))
    s.thing('old birch', [Layer(great_birch(), 'leaf')], 2, on=True)
    s.thing('hole in the ice', [Layer(ice_hole(), 'ice')], 0, grounds=('ice',))
    wall = broken_wall(5, 3)
    s.thing('ruin', [Layer(wall, 'red brick')], 1, on=True)
    wall = wall.copy()
    wall.px[:] = wall.px[:, ::-1].copy()
    s.thing('ruin 2', [Layer(wall, 'red brick')], 1, on=True)
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, on=True)
    return s, 'SNOWSLIDE SLOPE.'

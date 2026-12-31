"""GalarBallimere: BALLIMERE LAKE: a clear green lake after all the snow, islets, white cliffs that fall into it, broken walls, a single
gravestone, a pot on an islet. The hill of the red tree: redtree.py."""
from build import Layer
from galar import colours, country, Galar, LEAF_COLOURS, letter, WATER
from galar_balmy import adrift, BALMY, bush, CHALK, chalk, cooking_pot, fern, RIVER, river_mouth, WHITE_STONE
from galar_camp import berry_tree, way_in
from galar_fit import fitted, rows
from galar_isle import faces
from galar_stones import broken_wall, slab
from galar_things import den, DEN_COLOURS, in_water
from galar_titan import cave_mouth, flipped, grave, MEADOW, standing_in_water
from galar_woods import ground, home_colours, moss


def make(general):
    d = list(DEN_COLOURS)
    d[7:11] = d[11:15]
    s = Galar('gTileset_GalarBallimere', {'white': WHITE_STONE, 'den': DEN_COLOURS, 'den 2': d, 'home': home_colours(colours('leaf', MEADOW)), 'river': RIVER}, general, BALMY, shared=('leaf', 'rock', 'way', 'water'))
    country(s, conifers=False)
    s.letters['B'] = letter(s, 'white cliff that falls into the lake', 'rock', CHALK, chalk, 0, 'water', solid=True)
    ground(s, 'g', "the meadow's yellow-green, for the last rows before GIANT'S BED", moss, 'home', joins='dT')
    s.letters['F'] = {'name': 'ferns', 'fill': [s.ground_tile([Layer(fern(), 'leaf')])]}
    for k in (0, 1):
        in_water(s, 'red leaves adrift' + ' 2' * k, adrift(k), 'white')
        s.things['red leaves adrift' + ' 2' * k]['solid'] = [[0]]
    c = river_mouth()
    cells = {(x, y): 0x10 for x in range(3) for y in range(5)}
    fitted(s, 'river mouth', [(c, 'river')], lambda x, y: 'lawn', walk=set(cells), behaviour=cells, high={k: 1 for k in cells}, on='p', note='rows 0-4 at the N edge of the map; the lake opens below it')
    for name, light, bank, over in (('den', '', 'den', 0), ('den red', 'red', 'den', 2), ('den purple', 'red', 'den 2', 2)):
        s.thing(name, [Layer(den(light), bank)], over, on=True)
    wall = broken_wall(5, 3)
    s.thing('broken wall', [Layer(wall, 'white')], 1, on=True)
    s.thing('broken wall 2', [Layer(flipped(wall), 'white')], 1, on=True)
    standing_in_water(s, 'broken wall in water', wall, 'white')
    s.thing('broken wall low', [Layer(broken_wall(4, 2, 1), 'white')], 0, on=True)
    for k, lean in (('', .3), (' 2', 0)):
        standing_in_water(s, 'leaning slab in water' + k, slab(lean), 'white')
    s.thing('leaning slab', [Layer(slab(.3), 'white')], 1, on=True)
    s.thing('gravestone', [Layer(grave(0), 'white')], 1, on=True)
    s.thing('cooking pot', [Layer(cooking_pot(), 'white')], 1, on=True)
    s.thing('shrub', [Layer(bush(), 'leaf')], 1, on=True)
    faces(s)
    way_in(s, 'cave mouth', [(cave_mouth(), 'white')], [(1, 2)], 'its top row on the flat over a face two rows high', rows('rock top', 'face', 'face foot'))
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, on=True)
    return s, 'BALLIMERE LAKE.'

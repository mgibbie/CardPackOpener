"""KalosLandmarks: Lumiose's great buildings, for the squares they stand on: the tower, the station, the museum."""
from build import Layer, Set
from city_houses import museum, station, STEEL_COLOURS, tower
from lumiose import CREAM_GROUND, streets
from small_things import cab
from street import FLOWER_COLOURS
from town import BLUE, GLASS, INK, WOOD

BRICK = ('%s b4c5d5 8b9cb4 6a7b94 525a7b eecda4 d5a47b bd8362 8b5a52 %s %s ffffff 6a83c5' % (INK, GLASS, WOOD)).split()


def make(general):
    s = Set('gTileset_KalosLandmarks', {'cream': BLUE, 'bricks': BRICK, 'ground': CREAM_GROUND, 'flower': FLOWER_COLOURS, 'steel': STEEL_COLOURS}, general)
    house = streets(s, 'paving', 'brick')
    house('museum', museum(), 'cream', (3, 6))
    house('station', station(), 'bricks', (3, 6))
    s.thing('tower', [Layer(tower(), 'steel')], 11, door=(4, 15), grounds=('brick',))
    s.thing('cab', [Layer(cab(), 'cream')], 1, grounds=('paving',))
    return s, ('Lumiose, its great squares: the tower (on brick), the station, the museum, a cab, and the same terraces, trees, slabs (#), brick (q), canal (c) and '
               'railing (=) as KalosLumiose.')

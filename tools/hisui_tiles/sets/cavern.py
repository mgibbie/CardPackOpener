from build import Layer
from hisui import KIT_COLOURS
import hisui_lakecave as lake
import hisui_plants as plants
import hisui_under as under

FLOOR = 'c8c4dc aeaaca 9690b6 767098 5a547a'
STONE = 'dcd6ec b6acd0 9086b0 6e6490 504870 3a3454'
SEA = 'ffffff e8f4fc 90c0e0 6090c4 4c78b4 7ca8d4 34508c 4c78b4 446ca8 3c6098 a8d8f0 a8d8f0 6090c4 4c78b4 9690b6'.split()


def make(general, name='HisuiCavern', floor=FLOOR, stone=STONE, sea=SEA, light='f0e4ff', lake_='the first of the three lakes, violet'):
    rock = under.rock(floor, stone, line_='242440', hole='121424')
    s = under.cave(name, {'rock': rock, 'sea': sea, 'kit': KIT_COLOURS.split(), 'lit': under.lit(floor, light)}, {'lines': lake.colours(rock)}, general)
    s.shown = '.m'
    under.floors(s, 'floor of the round chamber')
    under.roof(s)
    under.shelf(s)
    under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    under.water(s)
    under.ovals(s, 'round light on the floor')
    under.way_out(s)
    under.mouths(s, day=False)
    lake.put(s)
    s.fitted('flat stone in the water', [Layer(lake.flat_stone(), 'lines')], lambda x, y: 'water', walk={(1, 1), (2, 1), (1, 0), (2, 0)}, on=0, note='wholly on the still water `p`')
    plants.boulders(s, (0, 1))
    under.needles(s)
    return s, 'the round chamber under ' + lake_ + ': a sign of water in the floor, a still pool, pillars with marks of the flood and pillars that stand on their heads'

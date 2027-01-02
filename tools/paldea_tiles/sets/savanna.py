import hisui_kit
import hisui_plants as plants
import paldea_sand as sand
import paldea_terra as terra
from build import Layer
from hisui import ground


def make(general):
    s = terra.dome('Savanna', terra.SAVANNA, general)
    terra.glass(s)
    plants.species(s, 'A', terra.acacia)
    ground(s, '#', 'paving')
    s.squeeze(3)
    s.thing('gate of the school', [Layer(terra.hatch(), 'dome')], 0, door=(1, 2), on=True)
    terra.stops(s)
    s.thing('round cactus', [Layer(sand.barrel_cactus(), 'leaf')], 0, on=True)
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    plants.boulders(s, (0, 1, 2, 3))
    return s, 'the SAVANNA BIOME: yellow grass, flat trees, green swamps, stacks of rock, behind glass'

import hisui_kit
import hisui_plants as plants
import paldea_terra as terra
from hisui import ground


def make(general):
    s = terra.dome('Terrapolar', terra.POLAR, general)
    s.letters['.']['name'] = 'snow'
    terra.glass(s)
    plants.species(s, 'A', plants.fir)
    ground(s, '#', 'paving')
    hisui_kit.mouths(s)
    s.squeeze(3)
    terra.stops(s)
    terra.put(s, 'table of ice')
    plants.boulders(s, (0, 1, 2))
    return s, 'the POLAR BIOME: snow with blue shade, a cold sea, tables of ice, behind glass'

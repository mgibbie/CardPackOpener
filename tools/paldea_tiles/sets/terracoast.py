import hisui_kit
import hisui_plants as plants
import paldea_plants
import paldea_terra as terra
from hisui import ground, sea


def make(general):
    s = terra.dome('Terracoast', terra.COAST, general, water=False)
    ground(s, 'b', 'sand')
    sea(s)
    terra.glass(s)
    s.letters['b']['joins'] += 'T'
    plants.species(s, 'P', paldea_plants.palm)
    plants.species(s, 'Q', paldea_plants.palm, 'leaf', 'b', 'sand')
    ground(s, '#', 'paving')
    hisui_kit.mouths(s)
    s.squeeze(3)
    terra.stops(s)
    plants.boulders(s, (0, 1, 2))
    plants.in_water(s, 'rock in the sea', plants.boulder(1), 'rock', 'sea')
    return s, 'the COASTAL BIOME: white sand, palms, a clear shallow sea, behind glass'

import paldea_terra as terra
import paldea_zero as zero
import hisui_plants as plants
from build import Layer
from hisui import ground


def make(general):
    s = terra.dome('Teraplaza', terra.PLAZA, general, {'zero': zero.ZERO_COLOURS})
    terra.glass(s)
    plants.species(s, 'A', plants.oak)
    ground(s, '#', 'paving')
    s.squeeze(3)
    g = s.letters['#']['blob'][4]
    s.grounds['court'] = s.meta[g - 512][:4]
    s.thing('TERA CORE', [Layer(terra.core(), 'zero')], 6, grounds=('court',), on=False)
    zero.stuff(s, ['small crystals', 'crystals'])
    terra.stops(s)
    return s, 'the CENTRAL PLAZA: white steps, clean grass, and the great crystal over them'

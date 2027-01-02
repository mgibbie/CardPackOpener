import hisui_plants as plants
import paldea_terra as terra
import paldea_zero as zero
from hisui import ground


def make(general):
    s = terra.dome('Bluedeck', terra.DECK, general, {'zero': zero.ZERO_COLOURS})
    s.letters['.']['name'] = 'plates of steel'
    ground(s, '#', 'paving')
    i = s.letters['p']['blob'][4]
    s.table['border'] = [[i, i], [i, i]]                       # nothing but sea beyond it
    zero.stuff(s, ['lift house'])
    terra.put(s, 'gate post', 'parasol with a table', 'drinks machine', 'sign', 'bench')
    return s, 'the deck of the BLUEBERRY ACADEMY: steel in the open sea'

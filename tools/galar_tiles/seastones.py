"""GalarSeastones: STEPPING-STONE SEA and the INSULAR SEA: flat stones and islets in a row like stones across a brook, tall rocks nobody can
climb, a wide tree on the last one, and the round island that is a single bed of flowers."""
from build import Layer
from galar_camp import berry_tree
from galar_isle import beach_stones, isle, palm, soft_lawn
from galar_seas import BLOOM_COLOURS, blooms, flat_stone, on_sea, ragged, stacks, swimmers
from galar_things import dens, DEN_COLOURS
from galar_wild import broad_tree


def make(general):
    s = isle('Seastones', {'bloom': BLOOM_COLOURS, 'den': DEN_COLOURS}, general)
    blooms(s)
    dens(s, ('lawn', 'sand'), lights=('',))
    stacks(s, ('tall rock', 'broad rock', 'needle'))
    on_sea(s, 'flat stone', [Layer(flat_stone(), 'rock')])
    on_sea(s, 'flat stone, small', [Layer(flat_stone(2, 2), 'rock')])
    s.thing('palm', [Layer(palm(), 'leaf')], 2, grounds=('lawn', 'sand'), on=True)
    s.thing('wide tree', [Layer(broad_tree(), 'leaf')], 3, on=True)
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 1, on=True)
    swimmers(s)
    ragged(s, 'VYne')
    beach_stones(s)
    soft_lawn(s)
    return s, 'STEPPING-STONE SEA and INSULAR SEA. The Isle and its shore; V red, Y yellow, n violet, e pink flowers for the island that is one bed of flowers.'

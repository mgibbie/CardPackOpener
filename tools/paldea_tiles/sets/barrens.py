import hisui_plants as plants
import paldea_kita as kita
import paldea_north as north
from build import Layer


def make(general):
    s = kita.field('Barrens', kita.QUARRY, (plants.bare, 'dead trees'), general)
    kita.court(s)
    s.squeeze(3)
    s.thing('pillar of rock', [Layer(north.spire(), 'rock')], 4, on=True)
    kita.gates(s)
    kita.put(s, 'sign', 'bush', 'stone lantern')
    plants.boulders(s, (0, 1, 2))
    s.squeeze(3)
    plants.boulders(s, (1, 2), ramp='*stuv', name='slag')
    return s, 'PARADISE BARRENS: an old quarry, grey-brown, ridges and pillars, slag as blue as a bruise'

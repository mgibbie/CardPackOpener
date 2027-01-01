"""The top of the CORONET HIGHLANDS: shelf over shelf, the far sea between two trees, the pond on top, the disc of stone over the sky."""
import hisui_crags as crags
import hisui_fields as fields
import hisui_heights as heights
import hisui_kit as kit
import hisui_plants as plants
import hisui_sky as sky
from build import Layer
from hisui import HIGH, Hisui, but, cliff, country


def make(general):
    s = Hisui('gTileset_HisuiSkyline', but(HIGH, rock={6: HIGH['leaf'][12], 7: HIGH['leaf'][13]}), {'view': sky.VIEW_COLOURS}, general, without=('sand',))
    s.shown = '.m'
    country(s)
    cliff(s, 'K', 'floor', 'x', 'floor', 'cliff, bare on top', against='.d')
    s.letters['m']['joins'] += 'Kx'
    plants.small(s)
    s.squeeze(3)
    sky.put_sky(s)
    s.letters['O']['joins'] += 'Kx'
    disc = crags.disc()
    on = {(x, y) for x in range(12) for y in range(9) if disc.get(x * 16 + 8, y * 16 + 8) in [disc.n(k) for k in '*stuv'] and ((x - 5.5) / 5.6) ** 2 + ((y - 4) / 4.2) ** 2 <= 1.02}
    s.fitted('disc of stone', [Layer(disc, 'rock')], lambda x, y: 'sky', walk=on, on=0, note='on the sky `O`; one comes on to it over the middle four tiles of its first row')
    s.things['disc of stone']['on'] = 1
    s.squeeze(3)
    s.fitted('the far sea', [Layer(crags.far_sea(10), 'view')], lambda x, y: 'sky', walk=(), on=0, note='wholly on the sky `O`, sky on every side of it')
    s.things['the far sea']['on'] = 1
    sky.put_clouds(s, (0,))
    s.fitted('gate of rock', [Layer(crags.gate_of_rock(), 'rock')], lambda x, y: 'floor', walk={(x, y) for x in (2, 3) for y in range(5)}, over={(x, y) for x in range(6) for y in (0, 1)})
    s.squeeze(3)
    s.thing('column', [Layer(heights.column(3), 'rock')], 2)
    s.thing('broken column', [Layer(heights.column(2, 'broken'), 'rock')], 1)
    plants.boulders(s, (1, 2))
    s.thing('tree with berries', [Layer(plants.fruit_tree('y'), 'leaf')], 1)
    s.squeeze(4)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the top of the CORONET HIGHLANDS: shelves, the far sea, the pond with the flat rock, the disc of stone over the sky'

"""HEAVENWARD LOOKOUT: the balcony with the two statues, the great peak and the rift over it, the bridge of planks over the gorge, the twin falls."""
import hisui_borders as borders
import hisui_high as high
import hisui_kit as kit
import hisui_plants as plants
import hisui_sky as sky
from build import Layer
from hisui import HIGH, Hisui, but, country, waterfall


def make(general):
    s = Hisui('gTileset_HisuiLookout', but(HIGH, rock={6: HIGH['leaf'][12], 7: HIGH['leaf'][13]}), {'view': sky.VIEW_COLOURS, 'mire': borders.mire(HIGH['way'])}, general, without=('sand',))
    s.shown = '.m'
    country(s, trees=False)
    plants.trees(s, plants.fir, name='firs')
    s.squeeze(2)
    waterfall(s, 2, 4)
    sky.put_sky(s), sky.put_peak(s), sky.put_clouds(s, (0,))
    s.fitted('statue that stands', [Layer(high.standing_statue(), 'rock')], over={(x, y) for x in range(4) for y in (0, 1)}, walk=())
    s.fitted('statue that fell', [Layer(high.laid(), 'rock')], over={(x, 0) for x in range(5)}, walk=())
    shade, planks = high.high_bridge()
    way = {(1, y) for y in range(6)}
    s.fitted('bridge of planks', [Layer(planks, 'kit')], lambda x, y: 'lawn' if y in (0, 5) else 'water', walk=way, on=0, note='3 x 6; first and last row on the rims, the gorge between is 4 deep; middle column the way')
    s.things['bridge of planks']['on'] = 1
    rocks, wet = high.fall_rocks()
    s.fitted('rocks under a fall', [Layer(wet, 'sea'), Layer(rocks, 'rock')], lambda x, y: 'water', walk=(), on=0, note='in water, under the foot of a fall')
    s.squeeze(3)
    s.thing('cave mouth', [Layer(kit.mouth(1), 'rock')], 0, door=(1, 1))
    plants.boulders(s, (0, 1, 2))
    kit.put(s, 'sign', kit.sign(), 0)
    s.squeeze(12)
    borders.red_earth(s)
    return s, 'HEAVENWARD LOOKOUT: great peak, two statues, bridge of planks, twin falls'

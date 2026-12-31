"""The roof of the temple at the end of the land: slabs under the open sky, a low wall round them, one corner broken off, and the nest of whole trees."""
import hisui_frost as frost
import hisui_sky as sky
import hisui_snowpoint as roof
import hisui_temple as temple
import hisui_under as under
from build import Layer
from hisui import ICE


def make(general):
    s = under.cave('HisuiSnowroof', {'rock': roof.BLUE, 'leaf': ICE['leaf'], 'ice': frost.ICE_COLOURS}, {'view': roof.FAR}, general, temple.FLOOR)
    s.shown = '.n'
    under.floors(s, 'slabs of the roof')
    temple.frosted(s, name='snow on the slabs')
    roof.open_air(s)
    roof.under_the_roof(s)
    s.thing('stairs down', [Layer(temple.stairs(False), 'ice')], 0, door=(1, 1), on=True)
    s.fitted('nest of whole trees', [Layer(roof.nest(), 'leaf')], lambda x, y: 'floor', walk={(4, 6), (4, 5), (3, 4), (4, 4), (5, 4), (3, 3), (4, 3), (5, 3), (4, 2)})
    s.squeeze(3)
    s.thing('corner post under snow', [Layer(roof.post(), 'rock')], 1, on=True)
    s.thing('fallen blocks', [Layer(roof.fallen(), 'rock')], 0, on=True)
    s.thing('fallen block', [Layer(roof.fallen(1), 'rock')], 0, on=True)
    s.fitted('long feathers', [Layer(roof.feathers(), 'leaf')], lambda x, y: 'floor', walk={(0, 0)})
    s.squeeze(3)
    s.fitted('far land under snow', [Layer(sky.land_and_cloud(), 'view')], lambda x, y: 'sky', walk=(), on=0)
    sky.put_clouds(s, (0, 1))
    return s, 'the roof of the temple at the end of the land: slabs and snow under the open sky, a low wall, a corner broken off, a nest of whole trees'

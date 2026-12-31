from build import Layer
from hisui import Hisui, country, grass, ground, meet
import hisui_bog as bog
import hisui_fields as fields
import hisui_heights as heights
import hisui_kit as kit
import hisui_lake as lake
import hisui_mire as mire
import hisui_plants as plants


def make(general):
    s = Hisui('gTileset_HisuiMirebog', mire.LAND, {'rust': lake.RUST, 'brown': bog.BROWN, 'green': bog.GREEN}, general, without=('sand',))
    s.shown = '.ob#'
    country(s)
    s.squeeze(8)
    ground(s, 'o', 'slop', joins='O=i')
    fields.dye(s, 'o', 'b', {'way': 'brown'}, 'wet brown mud one wades through')
    ground(s, '#', 'slabs')
    bog.mud_pool(s)
    mire.crossings(s)
    fields.dye(s, 'C', 'R', {'rock': 'rust'}, 'cliff of red earth')
    plants.species(s, 'G', plants.oak, 'green')
    plants.species(s, 'H', bog.half_dead)
    plants.species(s, 'D', plants.bare)
    s.squeeze(6)
    for name, (mud, stone), over in (('sunken house', bog.house(), 1), ('roof of a sunken house', bog.roof(), 0)):
        s.thing(name, [Layer(mud, 'way'), Layer(stone, 'rock')], over)
    c = bog.stair_arch()
    s.fitted('stair with an arch', [Layer(c, 'rock')], walk={(x, y) for x in (1, 2, 3) for y in range(1, 6)}, over={(x, 0) for x in (1, 2, 3)})
    s.squeeze(6)
    for name, c, over in (('old column', heights.column(3), 2), ('broken column', heights.column(2, 'broken'), 1), ('fallen column', heights.lying_column(), 0)):
        s.thing(name, [Layer(c, 'rock')], over)
    for name, k in (('dead trunk', 0), ('low dead trunk', 1)):
        s.thing(name, [Layer(bog.snag(k), 'leaf')], 1)
    s.thing('steam over the mud', [Layer(bog.bubbles(), 'way')], 1, open_=((0, 1),))
    fields.ore(s, 'fire ore', 'fire')
    plants.boulders(s, (0, 1, 2))
    s.thing('reeds', [Layer(plants.reeds(0), 'leaf')], 0)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the CRIMSON MIRELANDS, their bog: rings of mud, sunken white houses, the stair with an arch, trees that die'

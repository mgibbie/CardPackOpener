from build import Layer
from hisui import Hisui, cliff, country, ground, stairs
import hisui_fields as fields
import hisui_heights as heights
import hisui_kit as kit
import hisui_mire as mire
import hisui_plants as plants
import hisui_ruin as ruin


def make(general):
    s = Hisui('gTileset_HisuiRuins', mire.LAND, {'night': ruin.NIGHT, 'wet': ruin.WET, 'marble': ruin.MARBLE}, general, without=('sand',))
    s.shown = '.u#'
    country(s, rocks=False, water=False)
    ground(s, 'm', 'floor', joins='K')
    cliff(s, 'C', against='dm', holds='')
    stairs(s)
    s.squeeze(8)
    fields.dye(s, 'd', 'u', {'way': 'wet'}, 'flat wet ground')
    s.grounds['wet earth'] = s.meta[s.letters['u']['blob'][4] - 512][:4]
    s.letters['u']['rare'] = [s.ground_tile([Layer(ruin.puddle(k), 'wet')], 0, 'wet earth') for k in (0, 1)]
    ground(s, '#', 'slabs', joins='VY', more=False)
    s.letters['u']['joins'] += 'VY'
    cliff(s, 'V', top='slabs', holds='', out='wet earth', name='marble')
    fields.dye(s, 'V', 'V', {'rock': 'marble'}, 'platform of white stone')
    fields.dye(s, 'S', 'Y', {'rock': 'marble'}, 'white steps')
    s.squeeze(4)
    s.fitted('inner room', [Layer(ruin.inner_room(), 'rock')], lambda x, y: 'slabs', over={(x, y) for x in range(7) for y in (0,)} - {(3, 0)}, walk={(3, 0), (0, 4), (6, 4)}, door=(3, 5))
    s.fitted('inner room, closed by slabs', [Layer(ruin.inner_room(True), 'rock')], lambda x, y: 'slabs', over={(x, 0) for x in range(7)} - {(3, 0)})
    s.squeeze(6)
    s.fitted('white arch', [Layer(ruin.arch(), 'rock')], walk={(1, 2), (2, 2), (1, 3), (2, 3)}, over={(x, y) for x in range(4) for y in (0, 1)})
    s.thing('dark keystone', [Layer(ruin.keystone(), 'night')], 2)
    for name, c, over in (('old column', heights.column(3), 2), ('broken column', ruin.broken(), 1), ('fallen column', heights.lying_column(), 0),
                          ('column that hangs in the air', ruin.hanging(), 3), ('slanted pillar', ruin.slanted(), 1), ('fallen piece of an arch', ruin.fallen_arch(), 1),
                          ('cairn', ruin.cairn(), 1), ('small cairn', ruin.cairn(1), 1)):
        s.thing(name, [Layer(c, 'night' if 'cairn' in name else 'rock')], over)
    s.squeeze(6)
    s.thing('steps down into the dark', [Layer(ruin.shaft(), 'rock')], 0, door=(1, 2))
    for k, name in ((0, 'fog'), (1, 'thin fog')):
        s.fitted(name, [Layer(ruin.fog(k), 'way')], walk={(x, y) for x in range(3) for y in range(2)}, over={(x, y) for x in range(3) for y in range(2)})
    kit.gates(s, 'h')
    fields.ore(s, 'water ore', 'water')
    fields.ore(s, 'thunder ore', 'thunder')
    s.squeeze(8)
    plants.boulders(s, (1, 2))
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the CRIMSON MIRELANDS, their white ruins: the inner room with four doors, arch and columns, cairns, the dark keystone in the fog'

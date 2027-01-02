"""What VIOLIGHT, CHRYSALIA and PUGILIS share: the rooms of their houses, the power plant, the blocks of turf in the sky"""
import hisui_plants as plants
import hisui_sky as sky
import paldea_inside as inside
import ransei
import ransei_caves as caves
import ransei_inside as rooms
import ransei_inwest as west
import ransei_themes as themes
import ransei_volt as volt
from ransei_themes import theme


def make_inwest(general):
    s = rooms.room('West', rooms.MATS, 'boards')
    rooms.props(s, *west.WEST, 'low table', 'blue futon', 'red futon', 'red cushion', 'blue cushion', 'paper lamp', "healer's desk", 'bath', 'ladder', 'heap of hay')
    inside.put_all(s, ['counter', 'bookcase with things', 'plant'])
    return inside.end(s), 'homes and lodges of the west: game machines, switches, looms, vats, a drum, a ring'


def make_inplant(general):
    s = rooms.room('Plant', 'K 1c1830 p c8c8dc P b4b4cc q 8c8cac D 6c6890 d 504c74 e 343054 F 9894ac f 7c7894 l 5c5878 m 8c5cb8 M 6c4494 n 442c68 h f0c850 y fcf0a0', 'slabs', 'steel')
    rooms.props(s, *west.PLANT, 'paper lamp', 'ladder', 'door')
    inside.put_all(s, ['counter', 'stool', 'plant'])
    return inside.end(s), 'the power plant of VIOLIGHT: coils, dials, a floor of bars, the lever'


def make_skygarden(general):
    t = theme('a8e8b4 7ccc98 50a884 38806c', 'b0ec90 68bc78 348068 1c5058', 'f0e4d8 ccb8ac a48c88 7c6870 584858 3c3448', 'f0e4c0 d4c498 a89870 786c58', '8c8070 6c6058 504848 383440', 'ece89c ccc468 a09848 746c44', 'f0f0f4 c0c4d0 888ca4',
              'ffffff b0f0fc 74ccf4 4894dc c8f8fc a0e0f8', stone='fcfcfc e8e8f0 c0c4d8 8c90b0 5c6088', flowers='ffffff f8e060 f890c0', moss='7ccc98 50a884', hole='3c4878', line='3c3c60')
    blue = '4c5c90 8cc8f4 acdcfc d0f0ff ffffff e4f0fc b0c4ec 8ca0d4 6478b4 445890 f8fcff dceafa fff8c8 f8d070 7078c0'.split()
    s = ransei.kingdom('SkyGarden', t, (plants.oak, 'round trees'), general, {'view': blue, 'zero': caves.crystal_bank('ffffff', 'fcf0a8', 'f0c050', 'a87830', '3c3c60'), 'volt': volt.VOLT_COLOURS})
    s.shown = '.'
    sky.put_sky(s)
    caves.put_light(s)
    s.letters['B']['joins'] += '.'
    s.letters['O']['joins'] += 'B'
    s.squeeze(3)
    sky.put_clouds(s)
    volt.put(s, 'round lamp', 'nest')
    s.thing('plate that leads away', [caves.Layer(caves.plate(), 'zero')], 0, door=(0, 0), on=True)
    import paldea_kita as kita
    kita.put(s, 'bush', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the sky gardens: blocks of turf in a blue sky, ways of light between them, lamps'

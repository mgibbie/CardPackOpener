"""KalosHarbour: Coumarine, below at the harbour and above on the hill, with the monorail between."""
import gamedata
from build import Layer, Set
from coast import SEA
from country import BARK_COLOURS, great_tree
from grounds import fence, gravel, gravel_colours, letter, paved
from houses import cottage
from rail import bollard, hotel, rail_bay, rail_station, stall, yacht
from seaside import bluff_house, white_rail
from street import FLOWER_COLOURS
from town import GROUND, pictures, props

FLOOR_COLOURS = '414a6a eef2fa d5dee9 b4c5dc 7b8bb4 d5dcee b9c5de 9caacd 6a7ba4 9ca4c5 7b83ac 5a628b ffffff 31395a ffe683'.split()
SETTS = ['aabbbcaaabbbbcaa', 'abbbbcaabbbbbcab', 'bbbbccabbbbbccab', 'cccccccccccccccc', 'bcaaabbbcaaabbbb', 'bcaabbbbcaabbbbb', 'ccabbbbbccabbbbb', 'cccccccccccccccc']


def setts(x, y):
    """blue-grey cobbles, round on top"""
    return SETTS[y % 8][x % 16]


def dark_slabs(x, y):
    return 'R' if y % 8 == 7 or (x + y // 8 % 2 * 8) % 16 == 15 else 'p' if y % 8 == 0 and x % 5 == 0 else 'r'


def make(general):
    s = Set('gTileset_KalosHarbour', {'sea': SEA, 'bark': BARK_COLOURS, 'floor': FLOOR_COLOURS, 'flower': FLOWER_COLOURS, 'gravel': gravel_colours(general)}, general)
    for c, g, name, texture in (('#', 'paving', 'blue-grey cobbles', setts), ('r', 'quay', 'dark quay stones', dark_slabs)):
        s.letters[c] = letter(s, name, 'floor', GROUND, paved(texture, 'ab', 'd'))
        s.grounds[g] = s.meta[s.letters[c]['blob'][4] - 512][:4]
    s.letters['='] = fence(s, 'g5', white_rail, 'white iron rail')
    gravel(s, '#r', 'g')
    streets = ('lawn', 'paving', 'quay')
    s.thing('monorail station', [Layer(rail_station(), 'sea')], 1, door=(3, 6), grounds=streets[:2])
    for name, car in (('monorail track', ''), ('monorail car back', 'back'), ('monorail car front', 'front')):
        s.thing(name, [Layer(rail_bay(car), 'sea')], 5, grounds=streets[:2] + (() if car else ('sand', 'rock')), on=True)
    s.thing('tree gym', [Layer(great_tree(), 'bark')], 6, door=(4, 10), grounds=streets[:2])
    s.thing('harbour house', [Layer(bluff_house(), 'sea')], 1, door=(2, 3), grounds=streets)
    s.thing('cottage', pictures(s, 'sea', cottage(cover='tiles')), 1, door=(2, 4), grounds=streets[:2])
    for name, cloth, goods in (('red stall', '*P', 'yY'), ('violet stall', '*U', 'pP'), ('green stall', '*L', 'uU')):
        s.thing(name, [Layer(stall(*cloth, goods), 'flower')], 1, grounds=('paving',))
    s.thing('bollard', [Layer(bollard(), 'g5')], 0, grounds=streets[1:], on=True)
    props(s, streets, ('street lamp', 'bench', 'flower tub', 'town sign'))
    s.thing('hotel', [Layer(hotel(rail_station(), cottage(cover='tiles')[0]), 'sea')], 2, door=(2, 5))
    s.grounds['sea'] = gamedata.read('tilesets/emerald_primary_general_metatiles.json')['metatiles'][368][:4]
    boat = yacht()
    s.thing('yacht', [Layer(boat, 'sea')], 0, grounds=('sea',))
    boat.px = boat.px[:, ::-1]
    s.thing('yacht to the left', [Layer(boat, 'sea')], 0, grounds=('sea',))
    return s, ('Coumarine: monorail stations and the track between them (bays of four tiles, set side by side; the beam goes over the player, only the foot of the leg '
               'is solid; the car is two bays, back then front), the gym in a great tree, blue-roofed houses, market stalls, bollards, blue-grey cobbles (#), dark '
               'quay stones (r), white rail (=), a pale gravel road (g), a hotel of two storeys, yachts on the deep water. "x on paving", "x on quay".')

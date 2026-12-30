"""KalosCoast: Ambrette, Cyllage and Shalour, and the shore between them."""
from build import Layer, Set
from city_houses import gate_house
from canvas import Canvas
from grounds import fence, gravel, gravel_colours, letter, paved, rock_boulder
from houses import shop
from small_things import fishing_boat, rowing_boat, spikes
from seaside import aquarium, BIKE, bluff_house, cliff_house, laboratory, sea_hotel, white_rail
from street import FLOWER_COLOURS
from town import GLASS, INK, pictures, props, WOOD

SEA = ('%s 9cd5ee 5aa4de 397bbd 31528b ffffff f2f2ea d5d5cd 9c9ca4 %s %s ffffff ee7b52' % (INK, GLASS, WOOD)).split()
ROCK = ('%s 9cd5ee 5aa4de 397bbd 31528b eed5cd deb4a4 bd948b 835a5a %s %s fff4ee de6a52' % (INK, GLASS, WOOD)).split()
CREST = ('%s b4c5e6 8b9cc5 6a7bac 52628b fbfaf4 ecebe6 c5c8d2 8f94ac %s %s ffffff 5273c5' % (INK, GLASS, WOOD)).split()
# soft grey slabs, asphalt with white paint, tan earth
FLOOR_COLOURS = '414a6a f2f2ee e2e4e6 c9cdd5 a0a6b8 9ca0ac 82879a 6e7389 555b75 ffffff f6e2bd e6c998 d0ab7b a9835f 000000'.split()
FLOOR = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, 'f': 7, 'g': 8, 'h': 9, '*': 10, 'p': 11, 'P': 12, 'q': 13, 'Q': 14}


def flat_slabs(x, y):
    """square slabs, two sizes"""
    if y % 16 < 8:
        return 'c' if y % 8 == 7 or x % 16 == 15 else 'a' if y % 8 == 0 else 'b'
    return 'c' if y % 8 == 7 or x % 8 == 7 else 'a' if y % 8 == 0 else 'b'


def asphalt(x, y):
    s = (x * 5 + y * 11 + x * y) % 17
    return 'e' if s == 3 else 'g' if s in (8, 13) else 'f'


def earth(x, y):
    s = (x * 7 + y * 13 + x * y * 3) % 29
    return 'p' if s in (0, 11) else 'q' if s in (5, 17) else 'P'


def paint(across):
    """a white dash on the road, one tile"""
    c = Canvas(16, 16, FLOOR)
    return c.rect(3, 6, 12, 8, '*').h_line(3, 12, 9, 'd') if across else c.rect(6, 3, 8, 12, '*').v_line(9, 3, 12, 'd')


def shore(s, *which):
    """the pavings and the rail the coast's two sets share"""
    made = {'paving': ('#', 'soft grey slabs', flat_slabs, 'ab', 'd'), 'asphalt': ('r', 'asphalt with a pale kerb', asphalt, 'ab', 'h'),
            'earth': ('q', 'tan earth', earth, 'pP', 'q')}
    for g in which:
        c, name, texture, rim, line = made[g]
        s.letters[c] = letter(s, name, 'floor', FLOOR, paved(texture, rim, line))
        s.grounds[g] = s.meta[s.letters[c]['blob'][4] - 512][:4]
    s.letters['='] = fence(s, 'g5', white_rail, 'white iron rail')


def make(general):
    s = Set('gTileset_KalosCoast', {'sea': SEA, 'rock': ROCK, 'floor': FLOOR_COLOURS, 'flower': FLOWER_COLOURS, 'gravel': gravel_colours(general)}, general)
    shore(s, 'paving', 'asphalt', 'earth')
    gravel(s, '#rq', 'g')
    streets = ('lawn', 'asphalt', 'earth')
    s.thing('bluff house', [Layer(bluff_house(), 'sea')], 1, door=(2, 3), grounds=streets)
    s.thing('wide bluff house', [Layer(bluff_house(6, 32, (8, 64)), 'sea')], 1, door=(2, 3), grounds=streets)
    s.thing('kalos gate house', [Layer(gate_house(), 'sea')], 1, door=(2, 3), grounds=('lawn', 'asphalt'))
    s.thing('cliff house', [Layer(cliff_house(), 'rock')], 0, door=(1, 3), grounds=('rock',))
    s.thing('wide cliff house', [Layer(cliff_house(6, 32, (8, 64)), 'rock')], 0, door=(2, 3), grounds=('rock',))
    s.thing('aquarium', [Layer(aquarium(), 'sea')], 1, door=(3, 6), grounds=('lawn', 'earth'))
    s.thing('fossil laboratory', [Layer(laboratory(), 'sea')], 1, door=(3, 4), grounds=('lawn', 'earth'))
    s.thing('sea hotel', [Layer(sea_hotel(), 'sea')], 1, door=(2, 6), grounds=streets)
    s.thing('bicycle shop', pictures(s, 'sea', shop(BIKE)), 1, door=(3, 4), grounds=('asphalt',))
    for name, across in (('road dash across', True), ('road dash along', False)):
        s.thing(name, [Layer(paint(across), 'floor')], 0, open_=((0, 0),), grounds=('asphalt',))
    props(s, streets, ('street lamp', 'bench', 'parasol table', 'flower tub', 'town sign'))
    rock_boulder(s)
    s.grounds['sea'], s.grounds['stone'] = [0x41C6, 0x41C7, 0x41C7, 0x41C6], [0x3084, 0x308B, 0x309A, 0x309B]          # General's, 368 and 113
    s.thing('fishing boat', [Layer(fishing_boat(), 'sea')], 1, grounds=('sea',))
    s.thing('rowing boat', [Layer(rowing_boat(), 'sea')], 0, grounds=('sea',))
    for name, other in (('pointed rock', False), ('pointed rock 2', True)):
        s.thing(name, [Layer(spikes(other), 'g3')], 0, grounds=('stone',))
        s.things[name]['on'] = 'm'
    return s, ('Ambrette and Cyllage: white houses under blue tiles, houses cut into the cliff (their backs go against a rock wall), aquarium, fossil laboratory, '
               'sea hotel, bicycle shop; soft grey slabs (#), asphalt (r) with painted dashes, tan earth (q), white rail (=), a pale gravel road (g); a fishing boat and a rowing boat for the open sea (w), pointed rock (two kinds, solid) for the flat rock (m). A thing by its plain name stands on '
               'the lawn, or on the first ground it has; "x on asphalt", "x on earth".')

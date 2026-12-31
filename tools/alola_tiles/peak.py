"""AlolaPeak: the snow of Mount Lanakila, its lift, and the League on the summit. Everything of Hoenn's lies in snow here."""
from afar import FAR, far_island, far_paradise
from alola import _metas, doors, recolour, recolour_things, SAND, SEA, shown
from build import Layer, Set
from grounds import letter, paved, steps
from huts import HUT, sign
from jungle import mirrored
from plants import trees
from snow import flag, FROZEN, ICE, ice_block, ice_pillar, league, lift, PINE, pine, PINES, patch, snow_heap, trodden
from temples import A, SKY, sky_floor, white_wall

SWAP = {3: 'frozen', 2: 'pine', 4: 'sea', 5: 'sand'}


def make(general):
    s = Set('gTileset_AlolaPeak', {'frozen': FROZEN, 'pine': PINE, 'hut': HUT, 'ice': ICE, 'sky': SKY, 'sea': SEA, 'sand': SAND, 'far': FAR}, general)
    a = s.letters
    snow = shown(s, 1, SWAP)
    a['.'] = {'name': 'snow', 'fill': [snow]}
    s.grounds['lawn'] = s.meta[snow - 512][:4]
    recolour(s, 'CS/v<>,w', SWAP)
    s.letters['w']['name'] = 'the sea, far below'
    s.grounds['sea'] = s.meta[a['w']['fill'][0] - 512][:4]
    a['.']['name'], a[',']['name'] = 'snow', 'tall grass in the snow'
    recolour_things(s, ('boulder', 'boulder on rock', 'small boulder on rock', 'small rock', 'cave mouth'), SWAP)
    trees(s, 'pine', grounds=('.', ','), picture=pine())
    a['T']['name'] = 'snowed-up trees'
    a['d'] = letter(s, 'a path of trodden snow', 'pine', PINES, trodden)
    a['#'] = letter(s, 'the white plaza', 'sky', A, paved(sky_floor, '*b', 'd'), joins='kW')
    s.know('white', a['#']['blob'])
    a['k'] = steps(s, 'sky', A, '*acdK', 'white stairs, any width and length', lip=False)
    a['W'] = letter(s, 'the wall of a white terrace, solid', 'sky', A, white_wall, ground=None, solid=True, joins='k')
    # the POKéMON CENTER of the towns, its corners in snow
    centre = {'ids': [[shown(s, i, SWAP) for i in range(k, k + 4)] for k in (72, 80, 88, 96)], 'solid': [[0] * 4] + [[1] * 4] * 3, 'elevation': [[3] * 4] + [[0] * 4] * 3, 'door': [1, 3]}
    s.things['center in snow'] = centre
    s.grounds['green'] = _metas()['metatiles'][1][:4]
    a['N'] = letter(s, 'the edge of the snow above green grass', 'pine', PINES, patch, ground='green', joins='CT')
    s.thing('small island far below', [Layer(far_island(4, 2, 2.4), 'far')], 0, grounds=('sea',))
    s.thing('small island far below, turned', [Layer(mirrored(far_island(4, 2, 2.4)), 'far')], 0, grounds=('sea',))
    s.thing('the Paradise far below', [Layer(far_paradise(), 'far')], 0, grounds=('sea',))
    front = ('lawn', 'white')
    doors(s, 'the League', [Layer(league(), 'sky')], [(6, 9)], over=2, grounds=('white',))
    s.thing('lift', [Layer(lift(), 'ice')], 3, door=(1, 7))
    s.thing('pine', [Layer(pine(), 'pine')], 2)
    s.thing('young pine', [Layer(pine(True), 'pine')], 1)
    s.thing('ice pillar', [Layer(ice_pillar(), 'ice')], 2, grounds=front)
    s.thing('small ice pillar', [Layer(ice_pillar(False), 'ice')], 1)
    s.thing('ice block', [Layer(ice_block(), 'ice')], 1)
    s.thing('snow heap', [Layer(snow_heap(), 'ice')], 0, grounds=front)
    for k in ('blue', 'gold', 'violet'):
        s.thing('flag ' + k, [Layer(flag(k), 'sky')], 2, grounds=front)
    s.thing('wooden board', [Layer(sign(), 'hut')], 0)
    return s, NOTE


NOTE = ('The snow of Mount Lanakila: here . is snow, and C S / v < > , T are the usual letters lying in it (rock with snow on top). d trodden path, # white plaza, k white stairs in a gap of W, W wall of a white terrace. w the sea far below with its small islands, for a view from the edge; N is snow with a ragged edge on the plain green grass 9 (two wide or more, no . beside it). '
        'The League is thirteen wide and stands on #; its door is the seventh column. The lift is walked into at its cage (second column of the lowest row).')

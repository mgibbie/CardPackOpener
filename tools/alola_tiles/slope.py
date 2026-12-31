"""AlolaSlope: the foot of Mount Lanakila, where the grass ends and the snow begins: brown rock, patches of snow, the lift."""
from alola import shown
from beach import drift, paste2
from build import Layer
from grounds import letter
from land import land, rock
from snow import ICE, ice_pillar, lift, melting, patch, PINE, pine, PINES, snow_heap, trodden

BROWN = rock('ece0d0 cdb8a4 a48c7c 7c6458 5c463e 46343a 30263a', 'ffffff f0e8e0 d4c8bc b4a498 8c7c74')
RIM = [*BROWN[:5], 'c0d4e8', 'ffffff', *BROWN[7:14], 'eaf2fa']          # the same rock with snow at its foot


def make(general):
    s = land('Slope', general, BROWN, {'rim': RIM, 'pine': PINE, 'ice': ICE}, flowers='')
    a = s.letters
    a['N'] = letter(s, 'snow on the grass', 'pine', PINES, patch, joins='hC')
    s.know('snow', a['N']['blob'])
    a['h'] = letter(s, 'a path of trodden snow, inside the snow', 'pine', PINES, trodden, ground='snow', joins='d')
    a['d'] = {**a['d'], 'joins': a['d'].get('joins', '') + 'Nh'}
    outer = [104, 105, 106, 112, 113, 114, 120, 121, 122]
    ids = [shown(s, i, {3: 'rim', 2: 'pine'}) for i in outer]
    ids[4] = a['C']['rock']['flat']
    a['C']['rock']['against']['Nh'] = ids
    front = ('lawn', 'snow')
    s.thing('lift', [Layer(lift(), 'ice')], 3, door=(1, 7), grounds=front)
    s.thing('pine', [Layer(pine(), 'pine')], 2, grounds=front)
    s.thing('young pine', [Layer(pine(True), 'pine')], 1, grounds=front)
    s.thing('small ice pillar', [Layer(ice_pillar(False), 'ice')], 1, grounds=('snow',))
    s.thing('snow heap', [Layer(snow_heap(), 'ice')], 0, grounds=front)
    snow = {'a': PINES['*'], 'b': PINES['n'], 'c': PINES['s'], 'd': PINES['s']}
    upside = paste2(drift(0, snow), drift(1, snow))
    upside.px = upside.px[::-1]
    s.thing('last snow', [Layer(upside, 'pine')], 0, open_=((0, 0), (1, 0)), grounds=('dirt',), on=True)
    s.thing('melting snow', [Layer(melting(), 'pine')], 0, open_=((0, 0), (1, 0)), grounds=('lawn', 'dirt'), on=True)
    return s, NOTE


NOTE = ('Where the grass of Mount Lanakila ends and the snow begins. Letters: C brown rock (its foot is white where it meets N), N snow lying on the grass, h trodden path inside N, S / d as everywhere, p boardwalk, x wooden fence, T island trees, s b ~ w. '
        'The lift is walked into at its cage (second column of the lowest row). "last snow" (2x1) lies on the first row of a path d right below the trodden path h, "melting snow" (2x1) on grass and paths near the edge of the snow. Above it goes on in alola_peak, where all is snow.')

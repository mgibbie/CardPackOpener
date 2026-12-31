"""AlolaRain: Route 17, wet rock and dark cobbles up to the door in Po Town's wall."""
from build import Layer
from canvas import HOUSE
from estate import ESTATE, RAIN_SEA, STREAM, stream
from grounds import letter, tile
from alola import recolour
from land import GREY, land
from po import wet_street
from white import BLUE
from wreck import police_box, WRECK


def make(general):
    s = land('Rain', general, GREY, {'estate': ESTATE, 'wreck': WRECK, 'blue': BLUE, 'wet': STREAM}, flowers='')
    wet_street(s)
    recolour(s, 'v', {3: 'rock'})
    s.letters['i'] = letter(s, 'a stream', 'wet', HOUSE, stream, 0x10, level=1, solid=False, joins='p')
    plain = s.letters['i']['blob'][4]
    s.letters['i']['loose'] = [s.ground_tile([Layer(tile(255, lambda x, y, near: stream(x, y, near, True), HOUSE), 'wet')], 0x10), plain]
    s.colours['sea'] = RAIN_SEA
    s.thing('police box', [Layer(police_box(), 'blue')], 1, door=(1, 3))
    return s, NOTE


NOTE = ('Route 17, always rain. Letters: # dark wet cobbles, C wet grey rock, v < > ledges, i a stream (cross it on p), S / x p T s b ~ w as in all open land, W and h as in the set alola_po, whose wall this road meets. '
        'Paint is laid over the lowest row of W.')

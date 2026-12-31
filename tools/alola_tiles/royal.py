"""AlolaRoyal: Royal Avenue: the dome with its steps, the round flower bed, the Megamart and its car park."""
from alola import coast, doors, SAND, SEA
from build import Layer, Set
from coast import FLOOR
from grounds import depth, letter
from hauoli import streets
from marina import QUAY
from modern import bay, BED, DOME, dome, flower_bed, megamart, seat, trolley
from plants import hibiscus, palm, trees
from shops import car, shop
from street import lamp
from white import CORAL, SUNNY


def chequers(x, y, near):
    """large slabs laid cornerwise, dark ones and pale ones, in a double band"""
    d, side = depth(x, y, near)
    if d < 4:
        return 'geab'[d] if d != 1 or (x if side in ('n', 's') else y) % 8 != 7 else 'g'
    u, v = (x + y) % 16, (x - y) % 16
    if u == 15 or v == 0:
        return 'd'
    dark = (u < 8) == (v < 8)
    return ('d' if (x * 5 + y * 3) % 17 else 'e') if dark else 'b' if (x * 3 + y * 7) % 19 else 'a'


def make(general):
    s = Set('gTileset_AlolaRoyal', {'sea': SEA, 'sand': SAND, 'sunny': SUNNY, 'coral': CORAL, 'dome': DOME, 'bed': BED, 'floor': QUAY}, general)
    coast(s, rock=False, surf=False)
    streets(s)
    trees(s)
    s.letters['#']['joins'] += 't'
    s.letters['t'] = letter(s, 'a field of violet and pale slabs inside #, before the dome and along the avenue', 'floor', FLOOR, chequers, ground=None, thin=False)
    front = ('lawn', 'paving')
    doors(s, 'royal dome', [Layer(dome(), 'dome')], [(4, 7), (5, 7), (6, 7)], over=3, open_=((4, 8), (5, 8), (6, 8)), grounds=('paving',))
    doors(s, 'megamart', [Layer(megamart(), 'sunny')], [(4, 6)], over=2, grounds=front)
    s.thing('malasada shop', [Layer(shop('doughnut'), 'sunny')], 1, door=(2, 4), grounds=front)
    s.thing('flower bed', [Layer(flower_bed(), 'bed')], 0, grounds=('paving',))
    s.thing('parking space', [Layer(bay(0), 'floor')], 0, open_=((0, 0), (0, 1)), grounds=('asphalt',))
    s.thing('parked car', [Layer(car('plain'), 'sunny')], 1, grounds=('asphalt', 'paving'))
    s.thing('trolley', [Layer(trolley(), 'sunny')], 0, grounds=front, on=True)
    s.thing('street lamp', [Layer(lamp(), 'g5')], 1, grounds=front, on=True)
    s.thing('bench', [Layer(seat(), 'sunny')], 0, grounds=front, on=True)
    s.thing('palm', [Layer(palm(), 'g2')], 2, grounds=front, on=True)
    s.thing('hibiscus', [Layer(hibiscus(), 'g2')], 0, on=True)
    s.thing('fan club', [Layer(shop('star'), 'coral')], 1, door=(2, 4), grounds=front)
    return s, NOTE


NOTE = ('Royal Avenue. Letters: # pavement, r asphalt (the car park), = white rail, h clipped hedge, t a field of dark and pale slabs inside # (two wide or more), T island trees, s b as everywhere. The great square is never one paving: a band of t on both sides or round the flower bed, planters and lamps along it. The dome is eleven wide and nine high and stands on # only; one walks up its steps to three doors.')

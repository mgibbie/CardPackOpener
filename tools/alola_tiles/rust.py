"""AlolaRust: red-brown rock: Route 12, Blush Mountain with its power station, Route 13."""
from build import Layer
from grounds import fence
from land import land, RUST
from wanted import wrecked_trailer
from white import RED
from wilds import cairn, FIRE, loose_rubble, vent
from works import bus_stop, dead_truck, pipe, station, steam_tower, truck, wire_fence


def make(general):
    s = land('Rust', general, RUST, {'red': RED, 'fire': FIRE}, flowers='')
    a = s.letters
    a['X'] = fence(s, 'red', wire_fence, 'wire fence')
    both = ('lawn', 'dirt')
    s.know('dirt', a['d']['blob'])
    a['P'] = fence(s, 'red', pipe, 'steam pipe', 'dirt')
    a['d'] = {**a['d'], 'joins': a['d'].get('joins', '') + 'P'}
    s.thing('power station', [Layer(station(), 'red')], 2, door=(3, 4), grounds=both)
    s.thing('steam tower', [Layer(steam_tower(), 'red')], 3, grounds=both)
    s.thing('red truck', [Layer(truck(), 'red')], 1, grounds=both)
    s.thing('broken-down truck', [Layer(dead_truck(), 'red')], 1, grounds=both)
    s.thing('wrecked trailer', [Layer(wrecked_trailer(), 'red')], 1, grounds=both)
    s.thing('loose rubble', [Layer(loose_rubble(3, 3), 'rock')], 0, open_=[(x, y) for x in range(3) for y in range(3)], grounds=both, note='walked on: what shuts the road is the story')
    s.thing('loose rubble, wide', [Layer(loose_rubble(5, 2, 9), 'rock')], 0, open_=[(x, y) for x in range(5) for y in range(2)], grounds=both, note='walked on')
    s.thing('bus stop', [Layer(bus_stop(), 'red')], 1, grounds=('lawn', 'road'))
    s.thing('steam vent', [Layer(vent(), 'fire')], 2, grounds=both)
    s.thing('cairn', [Layer(cairn(), 'rock')], 1, grounds=both)
    for name in ('boulder on sand', 'boulder on rock', 'small boulder on rock', 'cave mouth', 'waterfall', 'bus stop', 'bus stop on road'):      # no map here wants them, and the set is full
        s.things.pop(name)
    del a['/'], a['p']
    return s, NOTE


NOTE = ('Country of red-brown rock and the power station on it. Letters: C red rock, S d as everywhere, P steam pipe on the d (solid, joins itself), X wire fence, x wooden fence, T island trees, s b ~ w. '
        'What stands on d is named plainly.')

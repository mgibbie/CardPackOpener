"""AlolaGarden: Malie Garden: a pond with islets, humped bridges, clipped pines, raked gravel, the tea house; bamboo for Route 11."""
from alola import coast, SAND, SEA
from build import Layer, Set
from grounds import fence, letter, paved
from isle import village
from pieces import cut
from plants import fern, hibiscus, plum
from street import hedge
from tiled import (bamboo, clipped_pine, GARDEN, garden_stone, GARDENS, humped, lantern_post, MALIE, malie_house, pond, raked, red_bench, red_parasol, slabs, tea_house)
from wanted import captains_gate
from works import stone_lantern


def make(general):
    s = Set('gTileset_AlolaGarden', {'sea': SEA, 'sand': SAND, 'malie': MALIE, 'garden': GARDEN}, general)
    coast(s, rock=False, surf=False)
    village(s, 'malie')
    a = s.letters
    a['#'] = letter(s, 'pale flagstones', 'garden', GARDENS, paved(slabs, 'bc', 'e'), joins='sek')
    s.know('paving', a['#']['blob'])
    a['k'] = letter(s, 'raked gravel in a rim of small stones', 'garden', GARDENS, raked)
    s.know('gravel', a['k']['blob'])
    a['W'] = letter(s, 'still garden pond between round stones', 'garden', GARDENS, pond, 0x10, level=1, solid=False)
    water = s.meta[a['W']['blob'][4] - 512][:4]
    s.grounds['pond'], s.kerbs['pond'] = water, (s.grounds['lawn'], water, s.grounds['lawn'])
    a['H'] = fence(s, 'g2', hedge, 'clipped hedge')
    both = ('lawn', 'paving')
    s.thing('tea house', [Layer(tea_house(), 'malie')], 1, door=(3, 4), grounds=both)
    walk = [(x, y) for x in range(7) for y in (1, 2)]
    for name, gold in (('red bridge', False), ('golden bridge', True)):
        s.thing(name, [Layer(humped(gold), 'malie')], 0, open_=walk, grounds=('pond',), road=(0, 6))
    r, n = 'red bridge', 17
    cut(s, 'long red bridge', [(r, 0, (0, 1, 2) + (3,) * (n + 1) + (4, 5, 6)), (r, 1, (0, 1) + (2,) * (n + 3) + (5, 6)), *[(r, y, (0, 1, 2) + (3,) * (n + 1) + (4, 5, 6)) for y in (2, 3)]],
        solid=[[1] * 24, [0] * 24, [0] * 24, [1] * 24])
    s.thing('red bench', [Layer(red_bench(), 'malie')], 0, grounds=both, on=True)
    s.thing('red parasol', [Layer(red_parasol(), 'malie')], 2, grounds=both, on=True)
    s.thing('lantern', [Layer(lantern_post(), 'malie')], 1, grounds=both, on=True)
    s.thing("captain's gate", [Layer(captains_gate(), 'malie')], 6, on=True, note='over a road from west to east: its third row (the far post) and its last are solid, one walks under the three between')
    s.things["captain's gate"]['solid'] = [[int(y in (2, 6))] * 2 for y in range(7)]
    s.thing('stone lantern', [Layer(stone_lantern(), 'malie')], 1, grounds=('lawn', 'gravel'), on=True)
    s.thing('garden stone', [Layer(garden_stone(), 'garden')], 0, grounds=('lawn', 'gravel', 'pond'), on=True)
    s.thing('clipped pine', [Layer(clipped_pine(), 'g2')], 2, grounds=('lawn', 'gravel'), on=True)
    s.thing('plum tree', [Layer(plum(), 'g2')], 2, on=True)
    s.thing('bamboo', [Layer(bamboo(), 'g2')], 3, grounds=('lawn', 'earth'), on=True)
    s.thing('hibiscus', [Layer(hibiscus(), 'g2')], 0, on=True)
    s.thing('fern', [Layer(fern(), 'g2')], 0, on=True)
    s.thing('tower', [Layer(malie_house(6, 48, (8, 24, 72), None, 2), 'malie')], 3, door=(3, 6), grounds=both)
    s.outside = True
    for c in '=xw~b':                                                  # no map here wants them, and the set is full
        del a[c]
    return s, NOTE


NOTE = ('A stroll garden. Letters: W still pond between round stones (surfing water; make it wider than the bridge is), k raked gravel (looked at; walked on), # flagstones, H clipped hedge, h hibiscus hedge, s e T. '
        'The red and the golden bridge are seven wide: their first and last column stand on the lawn, the five between over W; one walks the two middle rows.')

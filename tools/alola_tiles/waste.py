"""AlolaWaste: what the storm and the guardian left: Tapu Village, Route 14, the ruined shop."""
from alola import recolour, sea_rock
from build import Layer
from grounds import fence, letter
from huts import hut
from land import GREY, land
from beach import drifts
from snow import patch, PINE, PINES
from wreck import broken_edge, broken_wall, crack, cracked_road, DARK_SAND, floor_slab, ice_boulder, rubble_heap, ruined_mart, sunk_wall, WRECK, WRECKS


def make(general):
    s = land('Waste', general, GREY, {'wreck': WRECK, 'pine': PINE}, flowers='', wood=False, beach=DARK_SAND)
    a = s.letters
    a['k'] = letter(s, 'the bare floor of a house that is gone', 'wreck', WRECKS, slab)
    s.know('floor', a['k']['blob'])
    a['N'] = letter(s, 'snow on the grass', 'pine', PINES, patch, joins='Ck')
    s.know('snow', a['N']['blob'])
    edge = broken_edge(cracked_road)
    a['r'] = letter(s, 'old car road, cracked', 'wreck', WRECKS, edge, joins='kbs')
    s.know('car road', a['r']['blob'])
    a['r']['against'] = {'bs': letter(s, '', 'wreck', WRECKS, edge, ground='sand', thin=False)}
    a['M'] = fence(s, 'wreck', broken_wall, 'what stands of a wall')
    s.thing('crack', [Layer(crack(), 'wreck')], 0, open_=tuple((x, y) for x in range(3) for y in range(2)), grounds=('car road',))
    s.thing('ruined shop', [Layer(ruined_mart(), 'wreck')], 2, door=(4, 6), grounds=('lawn', 'sand'))
    s.thing('house still standing', [Layer(hut(), 'hut')], 2, door=(2, 4))
    s.thing('sunk walls', [Layer(sunk_wall(), 'wreck')], 0, grounds=('shallow',))
    s.thing('boulder with ice', [Layer(ice_boulder(), 'wreck')], 0, on=True)
    s.thing('rubble', [Layer(rubble_heap(), 'wreck')], 0, grounds=('lawn', 'floor', 'sand'))
    drifts(s, ('car road',), 'ash')
    sea_rock(s)
    return s, NOTE


def slab(x, y, near):
    from grounds import depth
    d, side = depth(x, y, near)
    return 'e' if d == 0 else 'a' if d == 1 and side in ('n', 'w', 'nw') else 'd' if d == 1 else floor_slab(x, y)


NOTE = ('Grey land after the storm. Letters: b dark sand (s keeps the light one, so that the road goes on from map to map), k bare floors of lost houses, M pieces of wall (stand on the lawn or on k: lay the k first and the M round it), '
        'r cracked car road, N snow lying on the grass, C grey rock, S / d as everywhere, p boardwalk, x wooden fence, ~ w.')

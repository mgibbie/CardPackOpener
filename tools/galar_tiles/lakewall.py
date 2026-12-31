"""GalarLakewall: the lakes under MOTOSTOKE: the brick town wall and its great steps, reeds, a barred gate before a wooden bridge, a weir, and the
one great tree on its island."""
from build import Layer
from galar import country, Galar, LEAF, slabs, WALL
from galar_brick import barred_gate, blind_arch, brick_wall, BRICK_COLOURS, ivy, pier, steps_stamp, weir, weir_end
from galar_fit import fitted
from galar_things import dens, DEN_COLOURS, in_water, reeds
from galar_wild import bridges, broad_tree


def make(general):
    s = Galar('gTileset_GalarLakewall', {'brick': BRICK_COLOURS, 'den': DEN_COLOURS}, general, shared=('leaf', 'rock', 'way', 'water', 'wall'))
    s.keys = {'leaf': LEAF, 'wall': WALL}
    country(s, conifers=False)
    slabs(s)
    brick_wall(s)
    steps_stamp(s)
    s.thing('pier of the wall', [Layer(pier(), 'brick')], 1, on='M')
    s.thing('blind arch', [Layer(blind_arch(), 'brick')], 0, on='M', note='two wide, let into the wall; its lowest row is the wall\'s last')
    s.grounds['wall'] = s.meta[s.letters['M']['blob'][4] - 512][:4]
    s.thing('ivy', [Layer(ivy(), 'leaf')], 0, grounds=('wall',), on='M', note='from the row under the coping down')
    dens(s)
    s.thing('great tree', [Layer(broad_tree(96, 112, 1, ((22, 30), (40, 20), (62, 26), (76, 42), (30, 50), (52, 44), (66, 58), (44, 64), (16, 46), (80, 58))), 'leaf')], 4, on=True, note='the tree of the round island')
    bridges(s, wide=0, across=5)
    for name, c in (('barred gate', barred_gate()), ('barred gate open', barred_gate(True))):
        s.thing(name, [Layer(c, 'wall')], 1, grounds=('lawn',), on=True)
    fitted(s, 'weir', [(weir(), 'water')], lambda x, y: 'water', on='p', note='from bank to bank, one beside the other')
    for name, left in (('weir end W', True), ('weir end E', False)):
        s.thing(name, [Layer(weir_end(left), 'water')], 0, on=True, note='on the bank, right beside the weir')
    in_water(s, 'reeds', reeds())
    return s, 'The lakes under MOTOSTOKE.'

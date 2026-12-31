"""GalarWyndon: the great city. Red terraces and spires on grey cobbles, worn slabs, the winged fountain, the glass station, the monorail
overhead. The park and the N bank: wyndonpark.py; the hill of the stadium: wyndonhill.py."""
from build import Layer
from galar import cobbles, Galar, slabs, trees
from galar_city import SEE as CITY, wall_letters
from galar_fit import fitted
from galar_houses import put
from galar_rail import bench
from galar_shops import center
from galar_things import props
from galar_wyndon import black_cab, fountain, glass_station, manhole, monorail, monorail_stop, motor_car, SEE, terrace, tower

ON = ('cobbles',)
RED = {'way': {5: 'd8b0a4', 6: 'c49a90', 7: 'b0847c', 8: '8a645e'}}           # the squares of the old town are paved in red


def street(s, cars=True):
    """what the three sets of the city share"""
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    cobbles(s)
    slabs(s)
    if cars:
        trees(s, grounds='.')
        s.thing('red car', [Layer(motor_car(), 'rail')], 1, grounds=ON)
        s.thing('black cab', [Layer(black_cab(), 'rail')], 1, grounds=ON)
    s.thing('manhole', [Layer(manhole(), 'way')], 0, open_={(0, 0)}, grounds=ON, on=True)


def make(general):
    s = Galar('gTileset_GalarWyndon', {**CITY, **SEE}, general, RED, shared=('leaf', 'rock', 'way', 'town'))
    street(s, cars=False)
    wall_letters(s)
    a, b = fountain()
    s.thing('fountain', [Layer(a, 'fount'), Layer(b, 'fount')], 2, grounds=('slabs',))
    put(s, 'CENTER', center().mirror(), 'town', (2, 4), grounds=ON)
    put(s, 'house', terrace(), 'brick', (3, 6), 2, ON)
    for name, sign, cloth in (('cafe', 'cup', 'e'), ('hair salon', 'scissors', 'e'), ('boutique', 'hanger', 'e')):
        put(s, name, terrace(sign, cloth), 'brick', (3, 6), 2, ON)
    for k in '#c':
        s.letters[k]['joins'] += 'bB'
    s.grounds['rim'] = s.meta[s.letters['b']['blob'][1] - 512][:4]
    put(s, 'tower', tower(), 'brick', None, 3, ON + ('slabs',))
    fitted(s, 'gate tower', [(tower(), 'brick')], lambda x, y: 'rim' if y == 8 else 'cobbles', over=[(x, y) for x in range(3) for y in range(3)], note='its foot on the first row of b')
    put(s, 'station', glass_station(), 'brick', (5, 8), 3, ON)
    for name, c in (('monorail', monorail()), ('monorail car', monorail(True)), ('monorail stop', monorail_stop())):
        s.thing(name, [Layer(c, 'rail')], 3, grounds=ON)
    s.thing('bench', [Layer(bench(), 'town')], 0, grounds=('slabs',))
    props(s, ('street lamp', 'phone box'), grounds=('cobbles', 'slabs'))
    return s, 'WYNDON. Cobbles from wall to wall, red slabs round the fountain and to the S gate.'

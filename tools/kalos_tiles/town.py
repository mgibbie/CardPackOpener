"""KalosTown: Vaniville, Aquacorde, Santalune and the roads between them (Routes 1 to 3 and 22); Camphrier's streets too."""
from build import GRASS, Layer, Set
from grounds import canal, fence, gravel, gravel_colours, letter, paved, steps, STONE, terrace, rock_boulder
from houses import BALL, big_house, cottage, garage, gate, gym, HAT, HEART, POTION, school, shop, stable, timber_house
from parts import ashlar
from street import (ball_bush, bench, bloom, bridge, cone_bush, FLOWER_COLOURS, flower_box, fountain, GARDEN_COLOURS, hay, hedge, lamp, low_wall, parasol, rose_rock,
                    side_bridge, signboard, trough, tub)

INK, CREAM, GLASS, WOOD = '414a6a', 'fff6de eee2bd cdbd94 9c9473', 'a4d5f6 62a4e6', 'bd8b62 835a4a'
BLUE = ('%s b4c5e6 8b9cc5 6a7bac 52628b %s %s %s ffffff e6735a' % (INK, CREAM, GLASS, WOOD)).split()
GREEN = ('%s acd59c 7bac7b 528b6a 416a5a %s %s %s ffffff 5a9c6a' % (INK, CREAM, GLASS, WOOD)).split()
BROWN = ('%s e6ac83 c5836a 9c5a52 734a4a fffaee f6ecd5 d5c5a4 9c8b73 %s 9c6a4a 6a4139 ffffff 5a83c5' % (INK, GLASS)).split()
GROUND_COLOURS = '414a6a ffeed5 f6dcb4 e6c59c c59c7b e6eaf2 cdd5de b4bccd 8b94ac de9c83 c57b6a 9c5a52 ffffff 31395a ffe683'.split()
GROUND = {' ': 0, 'K': 1, 'p': 2, 'P': 3, 'q': 4, 'Q': 5, 'a': 6, 'b': 7, 'c': 8, 'd': 9, 'r': 10, 'R': 11, 'B': 12, '*': 13, 'k': 14, 'y': 15}


def slabs(x, y):
    """Aquacorde: broad peach slabs"""
    rx = (x + y // 8 % 2 * 8) % 16
    return 'q' if y % 8 == 7 or rx == 15 else 'p' if y % 8 == 0 and rx < 14 or rx == 0 and y % 8 < 5 else 'P'


COBBLES = ['aabcaaabcaabcaab', 'abbcabbbcabbcabb', 'abbcabbbcabbcabb', 'cccccccccccccccc',
           'bcaabcaabcaaabca', 'bcabbcabbcabbbca', 'bcabbcabbcabbbca', 'cccccccccccccccc']


def cobbles(x, y):
    """Vaniville: small grey setts in rows"""
    return COBBLES[y % 8][x % 16]


def brick_floor(x, y):
    """Santalune: bricks laid in a weave"""
    u, v = (x % 8, y % 8) if x // 8 % 2 == y // 8 % 2 else (y % 8, x % 8)
    return 'R' if v % 4 == 3 or u == 7 else 'r'


def pictures(set_, bank, *made):
    """a house and its window boxes as layers"""
    house, flowers = made[0]
    return [Layer(house, bank)] + ([Layer(flowers, 'g2')] if flowers is not None else [])


def pavings(s, *which):
    """the pavings these sets share, and the grounds that things may stand on"""
    made = {'paving': ('#', 'peach slabs', slabs, 'pq', 'Q'), 'cobbles': ('r', 'grey setts', cobbles, 'ab', 'd'), 'brick': ('q', 'brick paving', brick_floor, 'pP', 'B')}
    for g in which:
        c, name, texture, rim, line = made[g]
        s.letters[c] = letter(s, name, 'ground', GROUND, paved(texture, rim, line))
        s.know(g, s.letters[c]['blob'])


PROPS = {
    'street lamp': (lamp, 'g5', 1), 'parasol table': (parasol, 'flower', 1), 'bench': (bench, 'flower', 0), 'planter pink': (flower_box, 'flower', 0),
    'planter white': (lambda: flower_box('w', 'y'), 'flower', 0), 'flower tub': (tub, 'flower', 0), 'round bush': (ball_bush, 'g2', 0),
    'cone bush': (cone_bush, 'g2', 1), 'rose rock': (rose_rock, 'garden', 0), 'town sign': (signboard, 'g0', 0)}


def props(s, grounds, names):
    """small things that stand on any ground"""
    for name in names:
        draw, bank, over = PROPS[name]
        s.thing(name, [Layer(draw(), bank)], over, grounds=grounds, on=True)


def bridges(s, grounds):
    s.grounds['water'] = s.meta[s.letters['c']['blob'][4] - 512][:4]
    walk = lambda rows: [(x, y) for x in (1, 2, 3) for y in rows]
    s.thing('bridge head', [Layer(bridge('head'), 'g0')], 0, open_=walk((0, 1)), grounds=grounds)
    s.thing('bridge deck', [Layer(bridge('deck'), 'g0')], 0, open_=walk((0,)), grounds=('water',))
    s.thing('bridge foot', [Layer(bridge('foot'), 'g0')], 0, open_=walk((0,)), grounds=grounds)
    s.thing('bridge east to west', [Layer(side_bridge(), 'g0')], 0, open_=[(x, y) for x in range(6) for y in (1, 2)], grounds=('water',))


def water(s):
    s.letters['c'] = letter(s, 'river or canal between stone banks', 'g0', STONE, canal, 0x10, level=1, thin=False)


def flowers(s, c, name, light, dark):
    """flowers that are walked through like tall grass"""
    s.letters[c] = {'name': name + ' flowers, as tall grass', 'fill': [s.ground_tile([Layer(bloom(light, dark), 'flower')], GRASS)]}


ON = (' A thing by its plain name stands on the lawn; "x on paving", "x on cobbles", "x on brick" is the same thing for that ground.')


def make(general):
    s = Set('gTileset_KalosTown', {'blue': BLUE, 'green': GREEN, 'brown': BROWN, 'ground': GROUND_COLOURS, 'flower': FLOWER_COLOURS, 'garden': GARDEN_COLOURS, 'gravel': gravel_colours(general)}, general)
    a = s.letters
    pavings(s, 'paving', 'cobbles')
    water(s)
    gravel(s, '#r')
    a['k'] = steps(s, 'ground', GROUND, 'pPQRK', 'broad peach steps')
    a['W'] = terrace(s, 'blue', ashlar)
    a['h'] = fence(s, 'g2', hedge, 'clipped hedge')
    a['='] = fence(s, 'blue', low_wall, 'low town wall')
    streets = ('lawn', 'paving', 'cobbles')
    for bank in ('blue', 'brown'):
        s.thing('cottage ' + bank, pictures(s, bank, cottage()), 1, door=(2, 4), grounds=streets)
    s.thing('small cottage', pictures(s, 'blue', cottage(4, (8,), 32, (24,), 44)), 1, door=(2, 4), grounds=streets[:2])
    s.thing('timber house', pictures(s, 'blue', timber_house()), 1, door=(2, 5), grounds=streets[:2])
    s.thing('wide timber house', pictures(s, 'blue', timber_house(6, 48, (8, 72), (8, 40, 72))), 1, door=(3, 5), grounds=streets[:2])
    s.thing('big house', pictures(s, 'blue', big_house()), 1, door=(2, 5), grounds=streets[:2])
    for sign, name, bank in ((BALL, 'ball shop', 'blue'), (POTION, 'potion shop', 'blue'), (HEART, 'healing shop', 'blue')):
        s.thing(name + ' on paving', pictures(s, bank, shop(sign)), 1, door=(3, 4), grounds=('paving',))
    s.thing('garage', pictures(s, 'blue', garage()), 1, grounds=('lawn', 'cobbles'))
    s.thing('stable', pictures(s, 'blue', stable()), 1)
    s.thing('water trough', [Layer(trough(), 'garden')], 0)
    s.thing('hay bale', [Layer(hay(), 'flower')], 0)
    s.thing('town gate', pictures(s, 'blue', gate()), 3, open_=((2, 3), (3, 3)), grounds=('lawn', 'paving', 'cobbles', 'road'), road=(1, 4))
    s.thing('fountain', [Layer(fountain(False), 'garden')], 1, grounds=streets[:2])
    bridges(s, streets[:2])
    props(s, streets, [n for n in PROPS if n not in ('rose rock', 'planter pink', 'bench')])
    props(s, streets[:2], ['bench'])
    rock_boulder(s)
    return s, ('Vaniville, Aquacorde, Route 1 and Camphrier\'s streets: slate cottages, half timber, three shops under blinds, a garage, a stable with its trough and hay, a town gate and its '
               'low wall (=), peach slabs (#), grey setts (r), a river between stone banks (c) with bridges, a fountain, clipped bushes, a pale gravel road (s), broad steps (k) in the wall of a terrace (W). "town gate on road", "on cobbles", "on paving": the road, four wide, comes through under it.' + ON)

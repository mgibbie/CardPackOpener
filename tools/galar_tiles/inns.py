"""GalarInns: the halls of two of GALAR's hotels: the BUDEW DROP INN in green and brown with the bronze hero, the two houses of the HOTEL IONIA
in pale blue with their tiled stove. Rooms and corridors are KalosHotel's; the great hotel of WYNDON is rondelands.py."""
import inns_things as t
from galar_inside import WAY, dark, hall, planks, rug
from goods import CLOTH, also

BRONZE = 'K 2c3034 * fffce4 y f4d888 O c89850 D 6c5038 l a8d4b8 g 6ca48c f 487868 F 38584c a f0ece8 c c4bcb8 e 8c8488 r dc6860 R a04450'
INN = 'K 3c3030 a 90b078 b 84a46c c 6c8c5c p a4c08c w e0b888 m a86c48 n 88543c o 6c4034 l d8a070 s c88c60 j a87050 y f0d088'
IONIA = 'K 383c54 a dcecf4 b d0e4f0 c b0c8dc p ffffff w f4f8fc m c0d0e0 n 94a8c4 l c0b8c0 s b0a8b4 j 9488a0 h 7c7490 y 7cace0'
SHAPES = {'inn': ['  p  ', ' ppp ', 'ppppp', ' ppp ', '  c  '], 'ionia': ['  p  ', 'p p p', ' ppp ', 'p p p', '  p  ']}


def papered(kind, part):
    """a patterned paper over a panelled foot, 48 pixels in three rows"""
    shape = SHAPES[kind]

    def colour(x, y):
        if part == 'top' and y < 5:
            return 'K' if y < 2 else 'w' if y == 2 else 'm' if y == 3 else 'c'
        if part == 'low':
            if y in (0, 15):
                return 'K'
            if kind == 'inn':
                return 'w' if y == 1 else 'o' if y == 14 or x in (0, 15) and y > 3 else 'n' if y < 4 or x in (1, 14) or y in (4, 13) else 'm'
            return 'w' if y in (1, 2) else 'n' if y == 3 or x in (2, 13) and 5 < y < 13 or y in (6, 12) and 1 < x < 14 else 'w' if y < 14 else 'c'
        for ox, oy in ((1, 6), (9, 10 if part == 'top' else 0)):
            if 0 <= x - ox < 5 and 0 <= y - oy < 5 and shape[y - oy][x - ox] != ' ':
                return shape[y - oy][x - ox]
        return 'b' if x % 8 == 7 else 'a'
    return colour


def furnish(s, look, colours, carpet, view):
    """what each of the three hotels has in its own colours"""
    end = ', ' + look
    s.put('front desk' + end, t.front_desk(s, colours, look == 'rose'), [look], solid=[[1, 0, 0, 0, 0, 1], [1] * 6])
    s.put('board of keys' + end, t.board_of_keys(s, colours), [look], rows=['mid', 'low'])
    s.put('sofa' + end, t.sofa(s, colours), [look, carpet])
    s.put('armchair, faces right' + end, t.armchair(s, colours), [look, carpet])
    s.put('armchair, faces left' + end, t.armchair(s, colours, True), [look, carpet])
    s.put('stairs to the rooms' + end, t.stairs(s, colours), [look], wall=3, solid=[[1] * 4, [1] * 4, [1, 0, 0, 1]], doors=[[1, 2], [2, 2]], way={(1, 2): WAY, (2, 2): WAY})
    s.put('window' + end, t.window(s, view), [look], wall=3)


def make(general):
    del general
    s = hall('Inns', {'cloth': also(CLOTH, w='g', V='k'), 'bronze': BRONZE, 'inn': INN, 'ionia': IONIA})
    for look, wall, floor, names, shade in (('inn', 'B', 'b', ('green paper over brown panels', 'warm boards'), 'ls sj jm'), ('ionia', 'I', 'i', ('snowy paper over white panels', 'grey boards'), 'ls sj jh')):
        s.wall(look, wall, names[0], look, *(papered(look, p) for p in ('top', 'mid', 'low')))
        s.floor(look, floor, names[1], look, planks('l', 's', 'j', 's'), dark(shade), 'ru')
    s.rug('r', 'red carpet', 'cloth', rug('K', 'y', 'R', 'r'))
    s.rug('u', 'blue carpet', 'cloth', rug('K', '*', 'B', 'b'))
    furnish(s, 'inn', t.RED, 'red carpet', 'town')
    furnish(s, 'ionia', t.BLUE, 'blue carpet', 'snow')
    looks = ['inn', 'ionia']
    s.put('low table', t.low_table(s), looks + ['red carpet', 'blue carpet'])
    s.put('table with a game on it', t.low_table(s, 'game'), ['ionia', 'blue carpet'])
    s.put('fern', t.fern(s), looks, over=1)
    s.put('tall clock', t.tall_clock(s), looks, rows=['mid', 'low', 'floor'])
    s.put('picture of a bud', t.painting(s, 'bud'), ['inn'], rows=['top', 'mid'])
    s.put('picture of a mountain', t.painting(s, 'hill'), ['ionia'], rows=['top', 'mid'])
    s.put('statue of the hero', t.hero_statue(s), ['red carpet', 'inn'], over=3)
    s.put('great stove', t.great_stove(s), ['ionia'], wall=3)
    s.put('crumbs of a berry', t.crumbs(s), ['blue carpet', 'ionia'], solid=[[0, 0]])
    s.mat('cloth', 'K', 'g', 't', 'o', 'inn', (2,))
    return s, ('The halls of two hotels of GALAR; walls are three rows, one look a room. B b green paper, brown panels and warm boards (BUDEW DROP INN); I i snowy paper and grey boards (HOTEL IONIA). '
               'Carpets r and u (4x4 or more). Furniture is named for its house: "sofa, ionia"; on a carpet "sofa, ionia on blue carpet". The clerk stands in the first row of a front desk.')

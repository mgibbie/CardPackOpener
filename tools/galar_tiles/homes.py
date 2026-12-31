"""GalarHomes: the country houses of GALAR inside. Two looks: a cottage of honey-coloured stone and a room between crooked beams. With the
furniture (homes_things.py) comes the one thing each house is remembered by: a hearth with a kettle and the dog's basket before it, a suitcase
from another land, a stove that heals and a carved wooden thing used as a pillow."""
import homes_things as t
from galar_inside import WAY, dark, hall, rug
from rooms import stairwell, stone_low, stone_top

STONE = 'K 54403c * fffcf0 a f0e4c4 b dccca4 c c8b088 d ac9070 e 7c6050 f c8ac90 h b0927a j 90745f F ff9038 Y ffe880 R d8543c k 382c34 C d08850'
OAK = 'K 48343c * ffffff w f8f0dc v e0d4b8 l dcb078 m bc8858 d 8c5c44 D 5c3c38 r ec7468 R b84c50 o f8a450 y fce484 g bcbcc8 G 84849c k 302834'
HOME = 'K 383048 k 545068 * ffffff w dce0ec g a4a8bc y fcec90 Y e8b444 o f48c40 O b45c34 r ec6060 R a83c4c b 8cccf4 B 4c7cc4 n 6cb86c t 886048'


def timber(part):
    def colour(x, y):
        if part == 'top' and y < 7:
            return 'K' if y < 2 or y == 6 else 'l' if y == 2 else 'd' if y == 5 else 'm'
        if part == 'low' and y > 10:
            return 'K' if y in (11, 15) else 'm' if y == 12 else 'd'
        return 'v' if part == 'top' and y == 7 or (x * 7 + y * 5) % 43 == 0 else 'w'
    return colour


def boards(light, main, joint):
    def colour(x, y):
        row, v = y // 8, y % 8
        if v == 7 or row and x == 10:
            return joint
        return light if v == 0 and (x + row * 7) % 16 not in (4, 5) else main
    return colour


def flags(x, y):
    """uneven flagstones"""
    row, v = y // 8, y % 8
    u = (x + row * 7) % 16
    if v == 7 or u == 15:
        return 'h' if u != 15 or v % 3 else 'j'
    return 'b' if v == 0 and 2 < u < 9 or u == 0 and v < 4 else 'f'


def make(general):
    del general
    s = hall('Homes', {'stone': STONE, 'oak': OAK, 'home': HOME}, 2)
    s.wall('cottage', 'S', 'honey stone', 'stone', stone_top, stone_low, stone_low)
    s.floor('cottage', 's', 'flagstones', 'stone', flags, dark('fh bf hj'), 'ru')
    s.wall('timber', 'B', 'white wall between old beams', 'oak', timber('top'), timber('low'), timber('low'))
    s.floor('timber', 'b', 'worn boards', 'oak', boards('v', 'l', 'm'), dark('vl lm md'), 'ru')
    every, rugs = ['cottage', 'timber'], ['red rug', 'blue rug']
    s.rug('r', 'red rug', 'oak', rug('K', 'y', 'R', 'r'))
    s.rug('u', 'blue rug', 'home', rug('K', 'w', 'B', 'b'))
    for name, picture in (('hearth with a kettle', t.kettle_hearth(s)), ('stove', t.stove(s)), ('bookcase', t.bookcase(s)), ('dresser', t.dresser(s)), ('kitchen', t.kitchen(s)), ('telly', t.telly(s)),
                          ('healing stove', t.healing_stove(s)), ('bed', t.bed(s)), ('bed with a carved pillow', t.bed(s, True)), ('window', t.window(s)), ('clock', t.clock(s))):
        s.put(name, picture, every, wall=2)
    s.put('crooked beam', t.crooked_beam(s), ['timber'], wall=2)
    t.common(s, every, rugs)
    s.put('suitcase from far away', t.suitcase(s), every)
    s.put('parcels', t.parcels(s), every)
    s.put('window on snow', t.window(s, True), ['timber'], wall=2)
    return s, ('The country houses of GALAR inside; walls are two rows, one look a room. S s cottage of honey stone and flagstones; B b white wall between beams, pale boards. Rugs r red, u blue. Things against the wall '
               'are three rows high and stand from row 0; furniture bears the look it stands in: "bookcase on timber"; the bare name is its first look.')

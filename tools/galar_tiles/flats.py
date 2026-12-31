"""GalarFlats: the town flats and the large family house of GALAR inside. Two looks: sprigged paper over polished boards, and the same in the
violet of a town without daylight. With the furniture (homes_things.py) comes what each is remembered by: a wall of cups, caps on hooks, a
fridge, a fan and a lawn mower with a face, four stones that call the weather, a stack of loudspeakers with a microphone before it."""
import homes_things as t
from galar_inside import dark, hall, rug
from homes import HOME, OAK, boards

PAPER = 'K 4c3c4c a f4ecd4 b e8dcbc c d8c8a4 p 98b890 q d89080 w fcf8ec v dccdb0 l dcb484 m c8996c d a8785c D 7c5450'
DUSK = 'K 2c2440 a 8c80b0 b 8074a4 c 706494 p a494c4 q c47ca4 w b4acd0 v 9088b0 l 9084a0 m 7c708c d 645878 D 483c5c'
SPRIG = [' q ', 'qq ', ' p ', 'pp ', ' p ']


def papered(part):
    """cream paper with a small sprig, a white dado below"""
    def colour(x, y):
        if part == 'top' and y < 5:
            return 'K' if y < 2 else 'w' if y == 2 else 'v' if y == 3 else 'c'
        if part == 'low' and y > 5:
            return 'K' if y in (6, 15) else 'w' if y == 7 else 'v' if y == 14 or x % 8 == 7 else 'w' if x % 8 == 0 else 'a'
        u, v = (x + (8 if y % 16 > 7 else 0)) % 16, y % 8
        if 1 <= v <= 5 and 3 <= u <= 5 and SPRIG[v - 1][u - 3] != ' ':
            return SPRIG[v - 1][u - 3]
        return 'b' if x % 16 in (11, 12) else 'a'
    return colour


def make(general):
    del general
    s = hall('Flats', {'oak': OAK, 'home': HOME, 'paper': PAPER, 'dusk': DUSK}, 2)
    for look, wall, floor, name, b in (('flat', 'P', 'p', 'sprigged paper', 'paper'), ('dusk', 'D', 'd', 'violet paper', 'dusk')):
        s.wall(look, wall, name, b, papered('top'), papered('low'), papered('low'))
        s.floor(look, floor, 'polished boards', b, boards('l', 'm', 'd'), dark('lm md dD'), 'ru')
    every, rugs = ['flat', 'dusk'], ['red rug', 'blue rug']
    s.rug('r', 'red rug', 'oak', rug('K', 'y', 'R', 'r'))
    s.rug('u', 'blue rug', 'home', rug('K', 'w', 'B', 'b'))
    for name, picture, looks in (('wall of cups', t.wall_of_cups(s), every[:1]), ('kitchen', t.kitchen(s), every), ('caps on hooks', t.caps(s), every[:1]), ('bookcase', t.bookcase(s), every), ('telly', t.telly(s), every),
                                 ('ROTOM fridge', t.fridge(s), every[:1]), ('ROTOM fan', t.fan(s), every[:1]), ('four weather stones', t.weather_stones(s), every[:1]), ('loudspeakers', t.loudspeakers(s), every[1:]),
                                 ('guitar', t.guitar(s), every[1:]), ('bed', t.bed(s), every), ('window', t.window(s), every), ('clock', t.clock(s), every)):
        s.put(name, picture, looks, wall=2)
    t.common(s, every, rugs)
    s.put('family table', t.family_table(s), every[:1] + rugs[:1])
    s.put('ROTOM lawn mower', t.mower(s), every[:1])
    s.put('umbrella', t.umbrella(s), every[:1])
    s.put('microphone', t.microphone(s), ['dusk', 'blue rug'], over=1)
    return s, ('The town flats of GALAR and its large family house; walls are two rows, one look a room. P p sprigged paper and polished boards; D d the same in violet (SPIKEMUTH). Rugs r red, u blue. Things against the wall '
               'are three rows high and stand from row 0; furniture bears the look it stands in: "bookcase on dusk"; the bare name is its first look.')

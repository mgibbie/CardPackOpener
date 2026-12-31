"""GalarGoods: small shops of GALAR in the half dark. Two looks: a record shop with one line of pink light, a room between old beams. Each trade
has the one wall it is remembered by (goods_things.py): records from end to end, nine jars that smoke, herbs that hang from the beams."""
import goods_things as t
from galar_inside import dark, hall, rug
from homes import OAK, boards, timber

CLOTH = 'K 3c3048 * ffffff g c0bcd4 k 5c5074 r ec6060 R ac3c50 o f09848 y fce078 n 78bc68 N 3c8050 b 84c4f0 B 4870c0 p f4a4c0 v a878cc t 9c6c4c'
NIGHT = 'K 2c2438 a 6c5884 b 5c4c74 c 4c4064 p e87ca4 q f8c0d0 d 8c809c e 7c7090 f 685c7c h 54486a t 48bcc4'


def also(text, **more):
    """a palette of the usual form with second names for some of its colours"""
    words = text.split()
    letters = {' ': 0, **{k: i for i, k in enumerate(words[::2], 1)}}
    letters.update({a: letters[b] for a, b in more.items()})
    return letters, words[1::2]


def neon(part):
    """a dark wall with one line of pink light along it"""
    def colour(x, y):
        if part == 'top':
            return 'K' if y < 2 else 'c' if y < 5 else 'p' if y in (5, 7) else 'q' if y == 6 else 'a' if y < 10 else 'b'
        return 'K' if y in (9, 15) else 'a' if y == 10 else 'c' if y > 10 else 'b'
    return colour


def tiles(light, main, other, joint):
    """square tiles, two and two of a shade"""
    def colour(x, y):
        u, v = x % 8, y % 8
        if u == 7 or v == 7:
            return joint
        return light if u + v == 0 else main if (x // 8 + y // 8) % 2 else other
    return colour


def make(general):
    del general
    s = hall('Goods', {'cloth': also(CLOTH, w='g', V='k'), 'oak': OAK, 'night': NIGHT}, 2)
    s.wall('dark', 'N', 'dark wall with a line of light', 'night', neon('top'), neon('low'), neon('low'))
    s.floor('dark', 'n', 'dark tiles', 'night', tiles('d', 'e', 'e', 'f'), dark('de ef fh'))
    s.wall('beams', 'B', 'white wall between old beams', 'oak', timber('top'), timber('low'), timber('low'))
    s.floor('beams', 'b', 'worn boards', 'oak', boards('v', 'l', 'm'), dark('vl lm md'), 'r')
    s.rug('r', 'red rug', 'cloth', rug('K', 'y', 'R', 'r'))
    night, beams = ['dark'], ['beams']
    s.put('counter', t.counter(s), night + beams, solid=[[0] * 3, [1] * 3])
    s.put('wall of records', t.wall_of_records(s), night, wall=2)
    s.put('bins of records', t.bins(s), night)
    s.put('listening post', t.listening_post(s), night)
    s.put('poster with a star', t.poster(s, 1), night, wall=2)
    s.put('poster with a guitar', t.poster(s, 0), night, wall=2)
    s.put('nine jars that smoke', t.nine_jars(s), beams, wall=2)
    s.put('beam with herbs', t.beam_of_herbs(s), beams, over=2)
    s.put('beam with herbs, 1 wide', t.beam_of_herbs(s, 1), beams, over=2)
    s.put('herbs on the wall', t.herbs_on_the_wall(s), beams, wall=2)
    s.put('chest of small drawers', t.drawers(s), beams, wall=2)
    s.put('table with a mortar', t.mortar_table(s), beams)
    s.put('stool', t.stool(s), beams)
    s.put('sacks', t.sacks(s), beams)
    s.put('table with a mortar on a rug', t.mortar_table(s), ['red rug'])
    s.mat('cloth', 'K', 'y', 'R', 'r', 'dark', (2,))
    return s, ('Small shops of GALAR; walls are two rows, one look a room. N n dark wall with a line of light over dark tiles (records); B b white wall between beams, pale boards (incense, herbs), r a red rug on them (4x4 or more). '
               'What hangs on the wall is laid from row 0. The seller stands in the first row of a counter stamp. A beam with herbs hangs over the player and is walked under.')

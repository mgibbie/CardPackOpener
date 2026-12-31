"""GalarBlooms: the bright shops of GALAR, white and green stripes over pale tiles. One is so full of flowers that its counter is hard to find,
the other hangs the shirts of all the gyms on one long rail (goods_things.py)."""
import goods_things as t
from galar_inside import dark, hall
from goods import CLOTH, also, tiles
from homes import OAK

BRIGHT = 'K 48405c a f8f4ec b e4ecd8 c c8dcc4 d a4bca8 e f0ece0 f dce0d4 h c0c8bc j a0a89c n 84b498 k 5c7868'


def striped(part):
    """white paper with broad pale green stripes, a green board at its foot"""
    def colour(x, y):
        if part == 'top' and y < 5:
            return 'K' if y < 2 else 'n' if y < 4 else 'k'
        if part == 'low' and y > 9:
            return 'K' if y in (10, 15) else 'n' if y == 11 else 'k'
        return 'd' if part == 'top' and y == 5 else 'b' if 3 < x < 12 else 'a'
    return colour


def make(general):
    del general
    s = hall('Blooms', {'cloth': also(CLOTH, w='g', V='k'), 'oak': OAK, 'bright': BRIGHT}, 2)
    s.wall('bright', 'W', 'white and green stripes', 'bright', striped('top'), striped('low'), striped('low'))
    s.floor('bright', 'w', 'pale tiles', 'bright', tiles('a', 'e', 'f', 'h'), dark('ae ef fh hj'))
    bright = ['bright']
    s.put('counter', t.counter(s), bright, solid=[[0] * 3, [1] * 3])
    s.put('wall of flowers', t.wall_of_flowers(s), bright, wall=2)
    s.put('hanging basket', t.hanging_basket(s), bright, wall=2)
    s.put('counter under flowers', t.hidden_counter(s), bright, solid=[[1, 0, 0, 1], [1] * 4])
    s.put('stand of flowers', t.flower_stand(s), bright, over=1)
    for k, name in ((0, 'red'), (1, 'yellow'), (5, 'violet')):
        s.put('bucket of %s flowers' % name, t.bucket(s, k), bright, over=1)
    s.put('long rail of shirts', t.long_rail(s), bright, wall=2)
    s.put('doll in green', t.dresser_doll(s, 0), bright, over=1)
    s.put('doll in red', t.dresser_doll(s, 2), bright, over=1)
    s.put('changing cabin', t.cabin(s), bright, wall=2)
    s.put('tall mirror', t.mirror(s), bright, wall=2)
    s.put('table of shirts', t.folded(s), bright)
    s.mat('cloth', 'K', 'y', 'R', 'r', 'bright', (2,))
    return s, ('The bright shops of GALAR (flowers, shirts); walls are two rows: W w white and green stripes over pale tiles. What hangs on the wall is laid from row 0. The seller stands in the first row of the counter.')

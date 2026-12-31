"""AlolaShadycenter: Po Town's POKéMON CENTER, which has no nurse and no light but the PC's. The drawings are shadyhouse's; its colours are cold."""
import greatkit as g
import shadyhouse

COLD = {'house': 'K 161a28 a 7888a0 b 68788f c 58677f d 46546c e 303a50 f 7c8ca0 g 627086 h 505c72 i 3a4458 r a04458 R 602c40 y d0b070 w d8e4f0 p 80c0f0', 'props': shadyhouse.COLOURS['props']}


def wall():
    def top(x, y):
        return 'KgfiK'[y] if y < 5 else 'b'

    def mid(x, y):
        return 'K' if y in (4, 12) else 'r' if 4 < y < 11 else 'R' if y == 11 else 'b' if x % 16 else 'c'

    def low(x, y):
        return 'K' if y in (3, 15) else 'c' if y == 4 else 'e' if x % 16 == 0 or y == 14 else 'd'
    return top, mid, low


def make(general):
    s = g.Great('Shadycenter', COLD)
    s.only = ('desk without a nurse', 'dark healing machine', 'PC that still runs', 'waiting bench', 'rubbish bags', 'rubbish', 'skull on the wall', 'window with rain', 'web in the left corner', 'burst sofa', 'door')
    s.mass('house', 'KihghiieK')
    s.wall('house', wall(), name='a cold wall with a red band, 3 rows')
    s.floor('house', lambda x, y: 'i' if x == 15 or y == 15 else 'g' if x == 0 and y < 6 or y == 0 and x < 6 else 'h', {'h': 'i', 'g': 'h', 'i': 'e'}, name='dark tiles')
    s.look('')
    shadyhouse.wall_things(s), shadyhouse.floor_things(s), shadyhouse.center(s)
    g.fittings(s, 'house', 'fgh', 'ghi', 'fghiK', 'K', looks=[''], far='KKei', which=('door',))
    return s, 'Po Town\'s dark CENTER. M the wall from above, W its face (3 rows), . dark tiles. The way out is `mat`.'

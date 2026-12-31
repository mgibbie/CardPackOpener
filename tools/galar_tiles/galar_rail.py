"""Railways: the track `x` on its bed of gravel, the platform `P` with its white line and its face towards the rails, a buffer stop, a
bench and a signal. They need the common banks 'way' and 'town'. The station's front is in galar_shops."""
from build import Layer
from canvas import Canvas
from galar import TOWN, way, WAY
from grounds import depth, E, N, S, W


def _gravel(x, y, near):
    """a bed of small stones, loose at its rim"""
    d, side = depth(x, y, near)
    if d == 0 and (x * 5 + y * 3) % 4 < 2:
        return None
    return 'H' if d == 0 else 'hGhgGhHG'[(x * 3 + y * 5 + x * y % 3) % 8]


def _across(x, y):
    """two rails that run east to west over sleepers, or None"""
    for r in (4, 11):
        if y in (r - 1, r, r + 1):
            return 's' if y == r - 1 else 'T' if y == r else 'd'
    if x % 8 in (2, 3, 4, 5) and 1 <= y <= 14:
        return 'd' if x % 8 == 5 or y == 14 else 'c'
    return None


def track(x, y, near):
    lies = near & (E | W) or not near & (N | S)
    return (_across(x, y) if lies else _across(y, x)) or _gravel(x, y, near)


def platform(x, y, near):
    """stone flags, a white line a foot from the edge, a dark face where it ends in the south"""
    d, side = depth(x, y, near)
    if not near & S:
        if y > 11:
            return 'H' if y in (12, 15) or x % 8 == 7 else 'h'
        if y in (7, 8):
            return 's'
        if y == 11:
            return 'g'
    if d == 0:
        return 'H'
    return 'h' if (x + (8 if y > 7 else 0)) % 16 == 15 or y % 8 == 7 else 'g' if y % 8 == 0 else 'G'


def rails(s, c='x', edge='P'):
    way(s, c, 'railway track', track, solid=True)
    way(s, edge, 'platform', platform, joins='#cr')
    s.know('platform', s.letters[edge]['blob'])


def buffer_stop():
    """the end of a line, one wide and one high, seen from the platform"""
    c = Canvas(16, 16, TOWN)
    c.box(3, 2, 6, 14, 'K', 'i').box(9, 2, 12, 14, 'K', 'i').box(0, 4, 15, 8, 'K', 'R').h_line(1, 14, 5, 'r')
    return c.rect(3, 5, 5, 7, '*').rect(10, 5, 12, 7, '*')


def signal():
    """a semaphore: a red arm on a white post, one wide and three high"""
    c = Canvas(16, 48, TOWN)
    c.box(9, 3, 12, 45, 'K', '*').v_line(11, 4, 44, 'v').box(7, 41, 14, 46, 'K', 'i').box(8, 1, 13, 3, 'K', 'i')
    return c.box(0, 8, 9, 13, 'K', 'R').h_line(1, 8, 9, 'r').v_line(3, 9, 12, '*').box(8, 18, 13, 23, 'K', 'l').dot(10, 20, '*')


def bench():
    """an iron bench with green slats, two wide and one high"""
    c = Canvas(32, 16, TOWN)
    for x in (3, 26):
        c.box(x, 2, x + 2, 15, 'K', 'i')
    return c.box(1, 2, 30, 7, 'K', 'l').h_line(2, 29, 5, 'K').h_line(2, 29, 6, 'L').box(1, 9, 30, 12, 'K', 'l').h_line(2, 29, 11, 'L')


def luggage_cart():
    """a porter's cart, two wide and two high: three cases and a hat box on a green flat bed with two wheels"""
    c = Canvas(32, 32, TOWN)
    c.box(3, 12, 16, 22, 'K', 'Y').h_line(4, 15, 13, 'y').v_line(7, 13, 21, 'K').v_line(12, 13, 21, 'K').rect(9, 12, 10, 13, 'K')
    c.box(17, 14, 27, 22, 'K', 'R').h_line(18, 26, 15, 'r').rect(20, 17, 24, 19, '*').h_line(21, 23, 13, 'K')
    c.box(5, 5, 15, 12, 'K', 'G').h_line(6, 14, 6, 'g').h_line(6, 14, 9, '*').h_line(8, 12, 4, 'K')
    c.box(18, 7, 26, 14, 'K', 'q').h_line(18, 26, 9, 'R').h_line(19, 25, 8, '*')
    c.box(1, 22, 30, 26, 'K', 'l').h_line(2, 29, 25, 'L')
    for x in (4, 21):
        c.box(x + 1, 24, x + 5, 30, 'K', 'i').box(x, 25, x + 6, 29, 'K', 'i').rect(x + 1, 25, x + 5, 29, 'i').rect(x + 2, 26, x + 4, 28, 'v').dot(x + 3, 27, 'K')
    return c.v_line(30, 11, 24, 'K').v_line(31, 11, 24, 'i').h_line(28, 31, 10, 'K')


def rail_things(s, grounds=('lawn', 'platform')):
    for name, draw, over in (('buffer stop', buffer_stop, 0), ('signal', signal, 2), ('bench', bench, 0)):
        s.thing(name, [Layer(draw(), 'town')], over, grounds=grounds, on=True)

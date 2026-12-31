"""AlolaBoatyard: the shed where a houseboat is built. The hull stands half planked on its blocks and fills the room, and under a sheet in the
corner somebody small and round is asleep."""
import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, FIT, FREE, GEAR, WALL, block, ellipse


def hull():
    """a boat half built: keel, ribs that stand up bare, planks on the lower half, on two blocks; ten wide and six high; FIT"""
    c, W = Canvas(160, 96, FIT), 159
    def edge(x):                               # the upper line of the finished boat, and its bottom
        u = (x - 79.5) / 78
        return 22 - 13 * u * u - (7 * max(0, u - .55) / .45), 78 - 30 * abs(u) ** 3.2 - (22 * max(0, abs(u) - .8) / .2)
    inside = lambda x, y: 3 <= x <= 156 and edge(x)[0] <= y <= edge(x)[1]
    c.fill(lambda x, y: ((x - 79.5) / 74) ** 2 + ((y - 86) / 8) ** 2 <= 1, 'D')            # its shade on the planks
    for x in (30, 110):                        # what it stands on
        block(c, x, 70, x + 20, 94, 74, 'l', 'm', 'd')
    c.fill(lambda x, y: inside(x, y) and y > edge(x)[0] + 5, 'D')
    for x0 in range(10, 152, 14):              # the ribs
        for x in range(x0, x0 + 6):
            y0, y1 = edge(min(156, max(3, x)))
            c.v_line(x, round(y0) - 3, round(y1), 'K' if x in (x0, x0 + 5) else 'w' if x == x0 + 1 else 'l' if x < x0 + 4 else 'm')
        c.h_line(x0, x0 + 5, round(edge(x0 + 2)[0]) - 4, 'K')
    def plank(x, y):                           # planks: four strakes, the upper ones not yet at both ends
        a, b = edge(x)
        k = (b - y) / 9
        n = int(k)
        ends = ((0, 160), (0, 160), (12, 132), (12, 90))
        if y > b or n > 3 or not ends[n][0] <= x < ends[n][1]:
            return None
        v = (b - y) % 9
        if v < 1 or x in (ends[n][0], ends[n][1] - 1) or n > 1 and x == ends[n][1] - 1:
            return 'K'
        return 'l' if v > 7 else 'd' if v < 2.2 else 'K' if (x + n * 37) % 58 == 0 else 'Y' if (x + 4) % 14 in (2,) and 4 < v < 5.2 else 'm'
    for x in range(3, 157):
        for y in range(96):
            p = plank(x, y)
            if p:
                c.dot(x, y, p)
        y0, y1 = edge(x)
        c.dot(x, round(y1) + 1, 'K').dot(x, round(y1) + 2, 'D' if 14 < x < 146 else 'K').dot(x, round(y1) + 3, 'K')
        c.dot(x, round(y0), 'K').rect(x, round(y0) + 1, x, round(y0) + 1, 'w').rect(x, round(y0) + 2, x, round(y0) + 3, 'l').dot(x, round(y0) + 4, 'K')
        if x < 150 and x > 14:
            y = round((y0 + y1) / 2) - 8
            c.dot(x, y - 1, 'K').dot(x, y, 'l').dot(x, y + 1, 'K') if y < y1 - 38 or x > 132 else None
    return c


def sheet():
    """somebody small and round asleep under a sheet: the sheet rises, a curl of hair-like leaf shows, three wide and two high; GEAR"""
    c = Canvas(48, 32, GEAR)
    heap = lambda x, y, k=0: ellipse(24, 26, 19 - k, 20 - k)(x, y) and y <= 28 - k or 2 + k <= x <= 45 - k and 25 + k - (x % 9 < 4) <= y <= 29 - k
    c.fill(heap, 'K').fill(lambda x, y: heap(x, y, 1), 'w').fill(lambda x, y: heap(x, y, 1) and ellipse(19, 18, 12, 11)(x, y), '*').fill(lambda x, y: heap(x, y, 1) and (x > 36 or y > 26), 'g')
    for a, b in ((12, 20), (30, 14), (34, 20), (21, 23)):
        for k in range(6):
            c.dot(a + k // 2, b + k, 'g')
    for x in range(9, 40, 8):                  # a pattern of blue stripes
        c.fill(lambda u, v: heap(u, v, 2) and abs(u - x - (v - 16) * (x - 24) * .02) < 1, 'b')
    c.fill(ellipse(41, 25, 5, 4), 'K').fill(ellipse(41, 25, 4, 3), 'o').fill(ellipse(40, 24, 2, 1.4), 'Y')
    return c.art(34, 1, ['KKKK    ', '  K     ', ' K   KKK', 'KKKK  K ', '     KKK'])


def timber():
    """planks piled up with a saw on them, four wide and two high; FIT"""
    c = Canvas(64, 32, FIT)
    for y, x, w in ((22, 1, 61), (15, 3, 56), (8, 6, 52)):
        c.box(x, y, x + w, y + 8, 'K', 'l').h_line(x + 1, x + w - 1, y + 1, 'w').h_line(x + 1, x + w - 1, y + 7, 'm').box(x + w - 6, y, x + w, y + 8, 'K', 'm').dot(x + w - 3, y + 4, 'D')
    c.fill(lambda x, y: 14 <= x <= 40 and 3 <= y <= 9 - (x - 14) * .1, 'K').fill(lambda x, y: 15 <= x <= 39 and 4 <= y <= 8 - (x - 14) * .1, 'g').box(8, 2, 14, 9, 'K', 'R')
    return c


def shavings():
    """curls of wood on the floor, two wide and one high; FIT"""
    return Canvas(32, 16, FIT).art(3, 3, ['  ll        ww       ', ' l  l   ll    w      ', ' l wl  l  w  mm      ', '  mm   l  m          ', '        mm    ll     ', '   ww        l  w    ', '  l  l       l lm    ', '   mm         mm     '])


def make(general):
    del general
    from in_boats import LOOKS, hold_floor, hold_low, hold_top, porthole
    from in_paniola import barrels, lantern
    from in_rooms import tools_board
    from in_rooms_sea import nets
    r = i.Rooms('gTileset_AlolaBoatyard', {'hold': LOOKS['hold'], 'fit': i.WOOD['fit'], 'sea': i.WOOD['sea']})
    r.look('hold', 'hold', 'W', '.', hold_top, hold_low, hold_floor, names=('tarred planks and posts', 'pale boards'))
    looks = ['hold']
    r.mat('fit', 'hold')
    r.drawn('hull half built', hull(), 'fit', ('open',) * 6, looks, solid=[[0] * 10] * 2 + [[1] * 10] * 4, over=(0, 1), shade=False)
    r.drawn('somebody round under a sheet', sheet(), 'gear', FREE, looks), r.drawn('timber', timber(), 'fit', FREE, looks)
    r.drawn('shavings', shavings(), 'fit', ('open',), looks, solid=[[0, 0]], shade=False)
    r.drawn('nets and floats', nets(), 'sea', WALL, looks), r.drawn('round window', porthole(), 'sea', WALL, looks), r.drawn('lantern', lantern(), 'gear', WALL, looks)
    r.drawn('barrels', barrels(), 'fit', AGAINST, looks), r.drawn('tools and bench', tools_board(), 'fit', AGAINST, looks)
    return r.s, ('One look: W . tarred planks, pale boards. "hull half built" 10x6 is the room: its upper two rows are walked behind, the lower four are solid; leave a tile free on one side. '
                 '"somebody round under a sheet" 3x2 (tell of it in the text, it does not wake), "timber" 4x2, "shavings" 2x1 walked on; "barrels" 2x3 and "tools and bench" only at the back wall; '
                 '"nets and floats" 4x2, "round window" 2x2, "lantern" 1x2 on the wall.')

"""The parts French houses are put together from: slate roofs, dormers, stone, beams, shutters, doors, awnings.

Seen as Hoenn's houses are: straight from the front, the roof laid flat behind the wall, light from above, a dark blue-grey line round
every part. Windows, doors and dormers are 16 wide and stand on the 8-pixel grid, so that they come out as the same few tiles.
"""
from canvas import Canvas

WINDOW = [                    # shutters and a box for flowers
    'KKKKKKKKKKKKKKKK',
    'KTTKvVVVVVVvKTTK',
    'KttKKKKKKKKKKttK',
    'KTTK*gg**gg*KTTK',
    'KttK*gG**gG*KttK',
    'KTTK*GG**GG*KTTK',
    'KttK********KttK',
    'KTTK*gg**gg*KTTK',
    'KttK*gG**gG*KttK',
    'KTTK*GG**GG*KTTK',
    'KKKKKKKKKKKKKKKK',
    '  KwwwwwwwwwwK  ',
    '  KVVVVVVVVVVK  ',
    '   KKKKKKKKKK   ']
SMALL_WINDOW = [
    '  KKKKKKKKKK  ',
    '  KvVVVVVVvK  ',
    '  K*gg**gg*K  ',
    '  K*gG**gG*K  ',
    '  K*GG**GG*K  ',
    '  K********K  ',
    '  K*gg**gg*K  ',
    '  K*GG**GG*K  ',
    ' KwwwwwwwwwwK ',
    ' KVVVVVVVVVVK ',
    '  KKKKKKKKKK  ']
TALL_WINDOW = [               # a French window with an iron balcony
    '  KKKKKKKKKKKK  ',
    '  KwwwwwwwwwwK  ',
    '  KvKKKKKKKKvK  ',
    '  KvK*gK*gKvvK  ',
    '  KvKggKggKvvK  ',
    '  KvKgGKgGKvvK  ',
    '  KvKgGKgGKvvK  ',
    '  KvK**K**KvvK  ',
    '  KvKggKggKvvK  ',
    'KKKKKKKKKKKKKKKK',
    'KgKgKgKKKKgKgKgK',
    'KGKKKGKGGKGKKKGK',
    'KGKGKGKKKKGKGKGK',
    'KKKKKKKKKKKKKKKK',
    ' VVVVVVVVVVVVVV ']
DOOR = [                      # a round-headed wooden door with a stone frame
    '    KKKKKKKK    ',
    '  KKwwwwwwwwKK  ',
    ' KwwwvKKKKvwwwK ',
    ' KwvKKTTTTKKvwK ',
    'KwvKTttTTttTKvvK',
    'KwvKTttTTttTKvvK',
    'KwKTTttTTttTTKvK',
    'KwKTTttTTttTTKvK',
    'KwKTTTTTTTTTTKvK',
    'KwKTKKKTTKKKTKvK',
    'KwKTttTTTTttTKvK',
    'KwKTttTTTe*tTKvK',
    'KwKTttTTTTttTKvK',
    'KwKTttTTTTttTKvK',
    'KwKTTTTTTTTTTKvK',
    'KVKKKKKKKKKKKKVK']
GLASS_DOOR = [
    'KKKKKKKKKKKKKKKK',
    'KttttttttttttttK',
    'KtKKKKKKKKKKKKTK',
    'KtK*ggGK*ggGKKTK',
    'KtKgggGKgggGKKTK',
    'KtKggGGKggGGKKTK',
    'KtKggGGKggGGKKTK',
    'KtKgGGGKgGGGKKTK',
    'KtKgGG*K*GGGKKTK',
    'KtKgGG*K*GGGKKTK',
    'KtKGGGGKGGGGKKTK',
    'KtKGGGGKGGGGKKTK',
    'KtKTTTTKTTTTKKTK',
    'KtKTttTKTttTKKTK',
    'KtKTTTTKTTTTKKTK',
    'KTKKKKKKKKKKKKTK']
DORMER = [                    # a window in the roof, under a little pointed gable
    '       KK       ',
    '      KrRK      ',
    '     KrRqqK     ',
    '    KrRKKqqK    ',
    '   KrRKwwKqqK   ',
    '  KrRKwwwvKqqK  ',
    ' KrRKwKKKKwKqqK ',
    'KrRKwKggGGKvKqqK',
    'KKKKwKgg*GKvKKKK',
    '   KwK****KvKQ  ',
    '   KwKgg*GKvKQ  ',
    '   KwKgG*GKvKQ  ',
    '   KwKKKKKKvKQ  ',
    '  KwwwwwwwvvvKQ ',
    '  KKKKKKKKKKKKQ ']
ROUND_DORMER = [
    '     KKKKKK     ',
    '   KKwwwwwwKK   ',
    '  KwwvKKKKvwvK  ',
    '  KwvKggGGKvvK  ',
    ' KwvKgg*GGGKvvK ',
    ' KwvKg**GGGKvvK ',
    ' KwvK******KvvK ',
    ' KwvKgg*GGGKvvK ',
    ' KwvKgG*GGGKvvKQ',
    ' KwvKgG*GGGKvvKQ',
    ' KwvKKKKKKKKvvKQ',
    'KwwwwwwwwwwwvvvK',
    'KVVVVVVVVVVVVVVK',
    'KKKKKKKKKKKKKKKK']
CHIMNEY = [
    ' KtK KtK ',
    ' KTK KTK ',
    'KKKKKKKKK',
    'KwwwwwwvK',
    'KKKKKKKKK',
    ' KwWWWvK ',
    ' KWWVWvK ',
    ' KwWWWvK ',
    ' KWVWWvK ',
    ' KwWWWvK ',
    ' KVVVVVK ']


def slates(x, y):
    """slate in courses of four: each hangs over the next, so its lower edge is dark; the joints are staggered"""
    row, ry = divmod(y, 4)
    rx = (x + row % 2 * 4) % 8
    if ry == 3:
        return 'q' if rx else 'Q'
    if rx == 0:
        return 'q'
    return 'r' if ry == 0 and rx < 4 else 'R'


SCALES = ['RrrrrRqq', 'qRrrRRqQ', 'qRRRRRqQ', 'QqRRRqQQ']


def tiles(x, y):
    """round roof tiles, row on row"""
    row, ry = divmod(y, 4)
    return SCALES[ry][(x + row % 2 * 4) % 8]


STONES = ['WWWWWWWWWWWWWWWW',
          'WWWWWWWWvvvvvWWW',
          'WvvvWWWWvWWWvWWW',
          'WWWWWWWWWWWWWWWW',
          'WWWWWWWWWWWWWWvv',
          'vWWWvvvvWWWWWWvW',
          'WWWWvWWvWWWWWWWW',
          'WWWWWWWWWWWWWWWW']


def rubble(x, y):
    """a plastered stone wall where some of the stones show"""
    return STONES[y % 8][x % 16]


def ashlar(x, y, course=8, joint=16):
    """cut stone, block on block"""
    row, ry = divmod(y, course)
    rx = (x + (row % 2) * (joint // 2)) % joint
    return 'v' if ry == course - 1 or rx == joint - 1 else 'w' if ry == 0 or rx == 0 else 'W'


def bricks(x, y):
    row, ry = divmod(y, 4)
    rx = (x + (row % 2) * 4) % 8
    return 'V' if ry == 3 else 'V' if rx == 7 else 'w' if ry == 0 and rx < 5 else 'W'


def plaster(x, y):
    return 'W'


WALLS = {'rubble': rubble, 'ashlar': ashlar, 'bricks': bricks, 'plaster': plaster}
ROOFS = {'slates': slates, 'tiles': tiles}


def hip_roof(c, x0, y0, x1, y1, lean=12, cover='slates', ridge=True):
    """A steep roof seen from the front: its sides lean in by `lean`, the left one catches the light, the right one lies in shade."""
    tall, look = y1 - y0, ROOFS[cover]

    def edge(y):
        return round(lean * (y1 - y) / tall)

    c.fill(lambda x, y: x0 + edge(y) <= x <= x1 - edge(y), look, (x0, y0, x1, y1))
    for y in range(y0, y1 + 1):
        a, b = x0 + edge(y), x1 - edge(y)
        c.dot(a, y, 'K'); c.dot(b, y, 'K')
        c.dot(a + 1, y, '*'); c.dot(a + 2, y, 'r'); c.dot(a + 3, y, 'q')
        c.dot(b - 1, y, 'Q'); c.dot(b - 2, y, 'q')
        if y < y1 and edge(y) != edge(y + 1):          # the line stays closed where it steps
            for k in range(edge(y + 1), edge(y)):
                c.dot(x0 + k, y, 'K'); c.dot(x1 - k, y, 'K')
    if ridge:
        a, b = x0 + lean, x1 - lean
        c.h_line(a, b, y0, 'K').h_line(a + 1, b - 1, y0 + 1, '*').h_line(a + 1, b - 1, y0 + 2, 'r').h_line(a + 1, b - 1, y0 + 3, 'Q')
    return c


def eave(c, x0, x1, y):
    """the gutter and the shade under it"""
    c.h_line(x0, x1, y, 'K').h_line(x0 + 1, x1 - 1, y + 1, 'w').h_line(x0 + 1, x1 - 1, y + 2, 'v').h_line(x0, x1, y + 3, 'K')
    c.dot(x0, y + 1, 'K'); c.dot(x0, y + 2, 'K'); c.dot(x1, y + 1, 'K'); c.dot(x1, y + 2, 'K')
    return y + 4


def wall(c, x0, y0, x1, y1, look='rubble', corners=True, foot=True):
    c.fill(lambda x, y: True, WALLS[look], (x0, y0, x1, y1))
    c.h_line(x0, x1, y0, 'V').h_line(x0, x1, y0 + 1, 'v')
    if corners:                       # long and short stones up the corners
        for y in range(y0 + 1, y1):
            row = (y - y0 - 1) // 4
            wide, ry = (6 if row % 2 else 4), (y - y0 - 1) % 4
            for k in range(1, wide + 1):
                last = k == wide
                c.dot(x0 + k, y, 'V' if ry == 3 or last else 'w')
                c.dot(x1 - k, y, 'V' if ry == 3 or last else 'v' if k < 3 else 'w')
    if foot:
        c.h_line(x0, x1, y1 - 4, 'V').rect(x0, y1 - 3, x1, y1 - 1, 'v').h_line(x0, x1, y1 - 3, 'w')
    c.v_line(x0, y0, y1, 'K').v_line(x1, y0, y1, 'K').h_line(x0, x1, y1, 'K')
    return c


def beams(c, x0, y0, x1, y1, posts=(), braces=()):
    """half timber: rails above and below, posts, and slanting braces between them"""
    def beam(x, y, k):
        c.dot(x, y, ('t', 'T', 'K')[k])
    for y in (y0, y1 - 2):
        for x in range(x0, x1 + 1):
            c.dot(x, y, 't'); c.dot(x, y + 1, 'T'); c.dot(x, y + 2, 'V' if y == y0 else 'K')
    for x in posts:
        for y in range(y0 + 2, y1 - 1):
            c.dot(x, y, 't'); c.dot(x + 1, y, 'T'); c.dot(x + 2, y, 'v')
    for a, b in braces:               # from (a, foot) to (b, head)
        steps = max(abs(b - a), y1 - y0 - 4)
        for k in range(steps + 1):
            x = round(a + (b - a) * k / steps)
            y = round(y1 - 3 - (y1 - y0 - 5) * k / steps)
            c.dot(x, y, 't'); c.dot(x + 1, y, 't'); c.dot(x + 2, y, 'T')
    return c


def awning(c, x0, y, x1, stripes='e*', deep=9):
    """a striped blind over a shop's window"""
    for x in range(x0, x1 + 1):
        s = stripes[(x - x0) // 4 % len(stripes)]
        for k in range(deep):
            c.dot(x, y + k, s)
        c.dot(x, y + deep - 3, {'*': 'v', 'e': 'e'}[s] if s in '*e' else s)
        k = (x - x0) % 4
        c.dot(x, y + deep, 'K' if k in (0, 3) else s)
        c.dot(x, y + deep + 1, 'V' if k in (0, 3) else 'K')
    c.h_line(x0, x1, y, 'K').v_line(x0, y, y + deep, 'K').v_line(x1, y, y + deep, 'K')
    return c


SHOP_WINDOW = [
    'KKKKKKKKKKKKKKKKKKKKKKKK',
    'KtttttttttttttttttttttTK',
    'KtKKKKKKKKKKKKKKKKKKKKTK',
    'KtK*ggggGGGK*ggggGGGGKTK',
    'KtKggggGGGgKggggGGGGgKTK',
    'KtKgggGGGggKgggGGGGggKTK',
    'KtKggGGGgggKggGGGGgggKTK',
    'KtKgGGGgggGKgGGGGgggGKTK',
    'KtKGGGgggGGKGGGGgggGGKTK',
    'KtKKKKKKKKKKKKKKKKKKKKTK',
    'KTTTTTTTTTTTTTTTTTTTTTTK',
    'KKKKKKKKKKKKKKKKKKKKKKKK']

"""The wooden houses of Alola's villages: broad thatched roofs, plank walls, a floor raised on posts with a stair to the door.

In the letters of canvas.HOUSE, so another palette makes another house of the same pieces."""
from canvas import Canvas

HUT = '4a3038 f8e0a0 dcb468 b08048 7c5236 e4b684 c08c60 946444 6a4434 b8f0f0 58a4cc a87048 6e4438 ffffff e0505c'.split()
PLANK = '4a3440 bcd4d0 8cb0b4 64868e 48626c f0d4a8 d0a878 a07c58 705040 b8f0f0 58a4cc a87048 6e4438 ffffff e8a040'.split()

STRAW = ['rrrRrrrR', 'rRrRRrRR', 'RRRRRRRR', 'RRqRRRqR', 'RRqRRRqR', 'RqqRRqqR', 'qqQqqqQq', 'QqQQqQQQ']


def straw(x, y):
    row, ry = divmod(y, 8)
    return STRAW[ry][(x + row % 2 * 3) % 8]


def boards(x, y):
    """a roof or a deck of long boards laid side to side"""
    ry = y % 6
    return 'Q' if ry == 5 or (x + y // 6 * 11) % 32 == 0 else 'r' if ry == 0 else 'R' if ry < 3 else 'q'


def planks(x, y):
    """a wall of upright planks"""
    return 'wWWWWWWv'[x % 8]


def roof(c, x0, y0, x1, y1, lean, look=straw, fringe=True, ridge='log'):
    """a broad roof laid flat behind the wall, its sides leaning in; the thatch hangs down ragged"""
    tall = y1 - y0
    edge = lambda y: round(lean * (y1 - y) / tall)
    c.fill(lambda x, y: x0 + edge(y) <= x <= x1 - edge(y), look, (x0, y0, x1, y1))
    dark = {'r': 'R', 'R': 'q', 'q': 'Q', 'Q': 'Q'}
    back = {v: k for k, v in c.letters.items()}
    for y in range(y0, y1 + 1):
        a, b = x0 + edge(y), x1 - edge(y)
        for x in range(b - 6, b):                      # the right side lies in the shade
            c.dot(x, y, dark[back[c.get(x, y)]])
        c.dot(a, y, 'K').dot(b, y, 'K').dot(a + 1, y, 'r')
        if y < y1:
            for k in range(edge(y + 1), edge(y)):
                c.dot(x0 + k, y, 'K').dot(x1 - k, y, 'K')
    if fringe:
        for x in range(x0, x1 + 1):
            k = (2, 3, 1, 2, 3, 3, 1, 2)[x % 8]
            c.v_line(x, y1 + 1, y1 + k, 'q' if x % 8 in (0, 3, 4) else 'R').dot(x, y1 + k + 1, 'K')
        c.v_line(x0, y1, y1 + 3, 'K').v_line(x1, y1, y1 + 3, 'K')
    else:
        c.h_line(x0, x1, y1, 'K')
    a, b = x0 + lean, x1 - lean
    if ridge == 'log':                                 # a tied ridge pole, its ends stand out
        c.rect(a - 3, y0 - 2, b + 3, y0 + 2, 't').h_line(a - 3, b + 3, y0 - 2, 'K').h_line(a - 3, b + 3, y0 + 2, 'K').h_line(a - 2, b + 2, y0 + 1, 'T')
        c.v_line(a - 3, y0 - 2, y0 + 2, 'K').v_line(b + 3, y0 - 2, y0 + 2, 'K')
        for x in range(a + 6, b - 5, 12):
            c.rect(x, y0 - 3, x + 2, y0 + 3, 'r').v_line(x - 1, y0 - 2, y0 + 3, 'K').v_line(x + 3, y0 - 2, y0 + 3, 'K').h_line(x, x + 2, y0 + 4, 'K').v_line(x + 2, y0 - 2, y0 + 3, 'q')
    else:
        c.h_line(a, b, y0, 'K').h_line(a + 1, b - 1, y0 + 1, 'r')
    return c


DOORWAY = [                    # a plank door under a lintel, its foot at the edge of the deck
    ' KKKKKKKKKKKKKK ',
    ' KtttttttttttTK ',
    ' KKKKKKKKKKKKKK ',
    ' KtKwWvwWvwWKTK ',
    ' KtKwWvwWvwWKTK ',
    ' KtKKKKKKKKKKTK ',
    ' KtKrRRrRRrRKTK ',
    ' KtKwWvwWvwWKTK ',
    ' KtKwWvwW*wWKTK ',
    ' KtKwWvwWKwWKTK ',
    ' KtKwWvwWvwWKTK ',
    ' KtKKKKKKKKKKTK ',
    ' KtKwWvwWvwWKTK ',
    ' KtKwWvwWvwWKTK ']
STAIR = [
    'KKKKKKKKKKKKKKKK',
    'KttttttttttttttK',
    'KTTTTTTTTTTTTTTK',
    'KKKKKKKKKKKKKKKK',
    'KttttttttttttttK',
    'KTTTTTTTTTTTTTTK',
    'KKKKKKKKKKKKKKKK',
    'KttttttttttttttK',
    'KTTTTTTTTTTTTTTK',
    'KKKKKKKKKKKKKKKK']
OPENING = [                    # a window without glass: a mat rolled up over it, a sill with a red cloth
    'KKKKKKKKKKKKKKKK',
    'KrRrRrRrRrRrRrRK',
    'KqRqRqRqRqRqRqqK',
    'KKKKKKKKKKKKKKKK',
    ' KtKGGGGGGGGKTK ',
    ' KtKGgGGGGgGKTK ',
    ' KtKggGGGggGKTK ',
    ' KtKgGGGggGGKTK ',
    ' KtKKKKKKKKKKTK ',
    'KKKKKKKKKKKKKKKK',
    'KttttttttttttttK',
    'KKKKKKKKKKKKKKKK']


def on_posts(c, x0, x1, y, foot, stair=None):
    """the deck's edge at y, posts below it down to `foot`, darkness between them, a stair before the door"""
    c.rect(x0, y, x1, y + 4, 't').h_line(x0, x1, y, 'K').h_line(x0 + 1, x1 - 1, y + 3, 'T').h_line(x0, x1, y + 4, 'K').v_line(x0, y, y + 4, 'K').v_line(x1, y, y + 4, 'K')
    c.rect(x0 + 2, y + 5, x1 - 2, foot - 2, 'K')
    for x in list(range(x0 + 2, x1 - 4, 16)) + [x1 - 6]:
        c.rect(x, y + 5, x + 4, foot, 'K').rect(x + 1, y + 5, x + 3, foot - 1, 't').v_line(x + 3, y + 5, foot - 1, 'T')
    if stair is not None:
        c.art(stair, foot - 9, STAIR)
    return c


def hut(wide=5, door=32, windows=(8, 56), eaves=43, tall=80, lean=10, look=straw):
    """a village house: roof, plank wall, deck on posts"""
    c = Canvas(wide * 16, tall)
    m, deck = c.w - 1, tall - 12
    c.fill(lambda x, y: True, planks, (4, eaves, m - 4, deck - 1))
    c.v_line(4, eaves, deck, 'K').v_line(m - 4, eaves, deck, 'K')
    c.h_line(5, m - 5, eaves + 4, 'V').h_line(5, m - 5, eaves + 5, 'v')
    for x in (5, m - 7):
        c.rect(x, eaves + 4, x + 2, deck - 1, 't').v_line(x + 2, eaves + 4, deck - 1, 'T')
    c.v_line(8, eaves + 4, deck - 1, 'K').v_line(m - 8, eaves + 4, deck - 1, 'K')
    roof(c, 0, 5, m, eaves, lean, look)
    for x in windows:
        c.art(x, deck - 15, OPENING)
    c.art(door, deck - 14, DOORWAY)
    on_posts(c, 1, m - 1, deck, tall - 1, door)
    return c


def great_hut():
    """the house of the island's old kahuna: two roofs, one over the other, seven wide"""
    c = hut(7, 48, (12, 28, 68, 84), 59, 96, 14)
    up = Canvas(112, 96)
    roof(up, 22, 7, 89, 27, 8)
    c.rect(28, 28, 83, 34, 'v').h_line(28, 83, 33, 'K').v_line(28, 27, 33, 'K').v_line(83, 27, 33, 'K')
    for x in range(32, 82, 8):
        c.rect(x, 30, x + 3, 32, 'K')
    c.rect(0, 0, 111, 4, 0)
    keep = Canvas(112, 96)
    keep.paste(c, 0, 0)
    keep.px[:20] = 0
    for y in range(20, 28):
        keep.px[y] = c.px[y]
    keep.h_line(14, 98, 20, 'K').paste(up, 0, 0)
    keep.art(41, 38, CREST)
    return keep


CREST = [                      # a painted board over the door: a yellow bird's face
    '   KKKKKKKKKKKKKKKKKKKKKKKK   ',
    '  KrrrrrrrrrrrrrrrrrrrrrrrrK  ',
    ' KrrKKKKrrrrrrrrrrrrrrKKKKrrK ',
    ' KrK****KKrrrKKKKrrrKK****KrK ',
    ' KrK**KK**KrKeeeeKrK**KK**KrK ',
    ' KRRK*****KrKeeeeKrK*****KRRK ',
    '  KRRKKKKKrrrKeeKrrrKKKKKRRK  ',
    '   KRRRRRRRRRRKKRRRRRRRRRRK   ',
    '    KKKKKKKKKKKKKKKKKKKKKK    ']


BOARD = [                      # a surfboard stood on end
    '   KK   ', '  K**K  ', ' K**cbK ', ' K*eebK ', ' K*eebK ', ' K**cbK ', ' K**cbK ', ' K*eebK ', ' K**cbK ', ' K**cbK ', ' K*eebK ', ' K*eebK ', ' K**cbK ', ' K**cbK ',
    ' K*eebK ', ' K**cbK ', ' K**cbK ', ' K**cbK ', '  K*bK  ', '  KbbK  ', '   KK   ']


def surfboard(c, x, y, flip=False):
    return c.art(x, y, [r.replace('c', 'w').replace('b', 'v') for r in BOARD], flip=flip)


def laboratory():
    """the professor's house by the sea: patched boards, a round window under a gable, nets and a surfboard; eight wide, six high"""
    c = Canvas(128, 96)
    m, deck, eaves = 127, 82, 52
    c.fill(lambda x, y: True, planks, (4, eaves, m - 4, deck - 1))
    c.v_line(4, eaves, deck, 'K').v_line(m - 4, eaves, deck, 'K').h_line(5, m - 5, eaves + 4, 'V').h_line(5, m - 5, eaves + 5, 'v')
    roof(c, 0, 8, m, eaves, 10, boards, False, None)
    c.h_line(1, m - 1, eaves - 2, 'q').h_line(1, m - 1, eaves - 1, 'Q')
    for x, y, w, h, a, b in ((14, 32, 16, 9, 'w', 'W'), (98, 14, 14, 9, 'w', 'W'), (102, 38, 13, 9, 't', 'T'), (22, 14, 13, 8, 't', 'T')):       # patches
        c.box(x, y, x + w, y + h, 'K', b).h_line(x + 1, x + w - 1, y + 1, a).h_line(x + 1, x + w - 1, y + h // 2, 'K')
        for a_, b_ in ((2, 2), (w - 2, 2), (2, h - 2), (w - 2, h - 2)):
            c.dot(x + a_, y + b_, 'K')
    for k in range(27):                                 # the gable over the door
        y = 22 + k
        c.h_line(63 - k, 64 + k, y, 'W').h_line(63 - k, 63 - k + 3, y, 'r').h_line(64 + k - 3, 64 + k, y, 'q').dot(63 - k, y, 'K').dot(64 + k, y, 'K')
        c.dot(63 - k + 4, y, 'K').dot(64 + k - 4, y, 'K')
    for y in range(30, 49):
        for x in range(64 - (y - 27), 64 + (y - 27)):
            if c.get(x, y) == c.n('W') and x % 8 == 0:
                c.dot(x, y, 'v')
    c.h_line(38, 89, 49, 'K').rect(38, 50, 89, 51, 't').h_line(38, 89, 52, 'K')
    c.fill(lambda x, y: True, planks, (38, 53, 89, 58)).h_line(38, 89, 53, 'V')
    for a in range(-8, 9):                              # its round window
        for b in range(-8, 9):
            d = (a * a + b * b) ** .5
            if d <= 8.3:
                c.dot(63 + a, 40 + b, 'K' if d > 7.3 else 't' if d > 5.6 else 'K' if d > 4.7 or a == 0 or b == 0 else 'g' if a + b < 0 else 'G')
    for x in (10, 28, 84, 102):
        c.art(x, deck - 17, OPENING)
    c.art(48, deck - 14, DOORWAY).art(64, deck - 14, DOORWAY)
    on_posts(c, 1, m - 1, deck, 95, None)
    c.rect(48, 86, 79, 95, 0).art(48, 86, STAIR).art(64, 86, STAIR)
    c.rect(62, 87, 65, 88, 't').rect(62, 90, 65, 91, 't').rect(62, 93, 65, 94, 't').h_line(62, 65, 88, 'T').h_line(62, 65, 91, 'T').h_line(62, 65, 94, 'T')
    surfboard(c, 116, 62)
    c.outline('K', box=(0, 0, 127, 20))
    return c


def tiki():
    """a carved post with a face, one wide and two high"""
    c = Canvas(16, 32)
    return c.art(1, 1, ['  KKKKKKKKKK  ', ' KrRrRrRrRrqK ', ' KKKKKKKKKKKK ', ' KtttttttttTK ', ' KtKKKttKKKTK ', ' KtK*KttK*KTK ', ' KtKKKttKKKTK ', ' KttttKKtttTK ', ' KtttKTTKttTK ',
                        ' KtttttttttTK ', ' KtKKKKKKKKTK ', ' KtK*K*K*KKTK ', ' KtKeeeeeeKTK ', ' KtK*K*K*KKTK ', ' KtKKKKKKKKTK ', ' KTTTTTTTTTTK ', ' KKKKKKKKKKKK ', '  KrRRRRRRqK  ', '  KKKKKKKKKK  ',
                        '  KttttttTTK  ', '  KtKKttKKTK  ', '  KttKKKKtTK  ', '  KttttttTTK  ', '  KeeeeeeeeK  ', '  KttttttTTK  ', '  KttttttTTK  ', '  KTTTTTTTTK  ', ' KKKKKKKKKKKK '])


def torch():
    c = Canvas(16, 32)
    return c.art(3, 0, ['    K     ', '   KeK    ', '   KeeK   ', '  KeReK   ', '  KeRReK  ', ' KeRrRReK ', ' KeRrrReK ', ' KeR**ReK ', '  KRr*RK  ', ' KKKKKKKK ', ' KtTtTtTK ', ' KTtTtTTK ', '  KtTtTK  ', '  KKKKKK  ']
                 + ['   KtTK   '] * 3 + ['   KrqK   '] * 2 + ['   KtTK   '] * 9 + ['  KKKKKK  ', '  KtTTTK  ', '  KKKKKK  '])


def sign():
    """a board on two posts"""
    c = Canvas(16, 16)
    return c.art(0, 1, [' KKKKKKKKKKKKKK ', ' KrrrrrrrrrrrqK ', ' KrKKKrKKrKKKqK ', ' KrRRRRRRRRRRqK ', ' KrKKrKKKKrKKqK ', ' KRRRRRRRRRRqqK ', ' KKKKKKKKKKKKKK ', '   KtK    KtK   ', '   KtK    KtK   ', '   KtK    KtK   ', '   KTK    KTK   ', '   KKK    KKK   '])


def stage():
    """The square stage of the island's feasts, raised, seven wide and six high. The boards inside are walked on; the stair is at the
    south in the middle, a rope between posts runs round the rest."""
    c = Canvas(112, 96)
    c.rect(2, 6, 109, 78, 'R')
    for y in range(6, 79):
        for x in range(3, 109):
            r = y % 8
            c.dot(x, y, 'q' if r == 7 or (x + y // 8 * 24) % 48 == 0 else 'r' if r == 0 else 'R')
    c.art(36, 28, MASK)
    c.box(2, 6, 109, 78, 'K')
    c.rect(2, 79, 109, 91, 'T').h_line(2, 109, 79, 't').h_line(2, 109, 80, 't').h_line(2, 109, 81, 'K').h_line(2, 109, 91, 'K').v_line(2, 79, 91, 'K').v_line(109, 79, 91, 'K')
    for x in range(4, 108, 8):
        c.v_line(x, 82, 90, 'K').v_line(x + 1, 82, 90, 't')
    for x in range(3, 109):                             # ropes
        k = (x - 3) % 21
        sag = 1 + (k * (20 - k)) // 45
        c.dot(x, 3 + sag, 'w').dot(x, 4 + sag, 'V')
        if not 40 <= x <= 71:
            c.dot(x, 71 + sag, 'w').dot(x, 72 + sag, 'V')
    for y in range(8, 78):
        c.dot(4, y, 'w').dot(5, y, 'V').dot(106, y, 'w').dot(107, y, 'V')
    for x in (1, 22, 43, 64, 85, 105):
        post(c, x, 0)
        if x not in (43, 64):
            post(c, x, 68)
    post(c, 1, 34)
    post(c, 105, 34)
    c.rect(40, 74, 71, 95, 0)
    for y in range(74, 96):
        r = (y - 74) % 5
        c.h_line(40, 71, y, 'K' if r == 4 else 't' if r < 2 else 'R' if r == 2 else 'T')
    c.v_line(40, 74, 95, 'K').v_line(71, 74, 95, 'K').h_line(40, 71, 95, 'K')
    post(c, 36, 68)
    post(c, 71, 68)
    return c


def post(c, x, y):
    c.box(x, y, x + 5, y + 11, 'K', 't').v_line(x + 1, y + 1, y + 10, 'r').v_line(x + 4, y + 1, y + 10, 'T').h_line(x + 1, x + 4, y + 1, 'r')


HALF_MASK = [                  # the painted sun-bird of the stage, our own: its left half
    '..................KK', '.........KK......Kee', '........KeeK.....Kee', '...KK...KeeeK...Kee*', '..KeeK...KeeeK..Kee*', '..KeeeK..KeeeeK.Kee*', '...KeeeK..KeeeeKKeee',
    '....KeeeKKKKKKKKKKKK', '.....KeKrrrrrrrrrrrr', '......KrrrrrrrrrrrrR', '.....KrrKKKKrrrrrrrR', '.....KrrrK**KKrrrrrr', '.....KrrrrK**KKrrrrr', '.....KRrrrrKKKKrrrrK',
    '.....KRrrrrrrrrrrrKe', '......KRrrrrrrrrrrKe', '......KRRrrrrrrrrrKe', '.......KRRrrKKrrrrrK', '........KRRrrrKKKKKK', '.........KRRRrrrrrrr', '..........KKRRRRRRRR', '............KKKKKKKK']
MASK = [(r + r[::-1]).replace('.', ' ') for r in HALF_MASK]

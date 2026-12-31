"""What only JUBILIFE VILLAGE has: GALAXY HALL with the two MAGIKARP on its roof, the stockade with its towers and gates, the bridges over
the river, the water wheel, stalls and carts."""
from build import DOOR, Layer
from canvas import Canvas
from hisui import KIT
from hisui_houses import roof

# 1 outline; 2-5 copper green, light to deep; 6-8 brick: light, plain, joint; 9-11 pale stone; 12-13 gold; 14 lit paper; 15 dark timber
HALL = {' ': 0, 'K': 1, 'r': 2, 'R': 3, 'q': 4, 'Q': 5, 'b': 6, 'n': 7, 'N': 8, 's': 9, 'S': 10, 'd': 11, 'y': 12, 'Y': 13, 'g': 14, 'W': 15}
HALL_COLOURS = '2c2428 a4d8b8 68b094 448878 2c5c58 cc6c54 b05040 8c3c34 f4ecdc d0c4b0 948a80 fcdc74 cc9434 fcf0b4 54382e'.split()

BRICK = 'nnnnnnbN', 'nnnnnnnN', 'nnnnnnnN', 'NNNNNNNN', 'nnbNnnnn', 'nnnNnnnn', 'nnnNnnnn', 'NNNNNNNN'


def bricks(c, x0, y0, x1, y1):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            c.dot(x, y, BRICK[y % 8][x % 8])
    return c


KARP = [
    '      KKK      KKK                      ',
    '     KyyYK   KKyyYK                     ',
    '     KyyyYK KyyyyYK                     ',
    '      KyyyYKyyyyYK                      ',
    '  KKK KyyyYYyyyYK          KK  KK       ',
    ' KyyyKKKyyyYyyYK     KKK  KyyKKyyK      ',
    ' KyyyyyyKyyyyYK     KyyyKKyyyyyyYK      ',
    '  KyyyyyyyyyYK      KyyyyyyyyyyYYK      ',
    '   KKYyyyyyYYK      KyyyyyyyyyyYK       ',
    '     KKYYyYYK     KKKYyyYyyyYyYYK       ',
    '       KKYYSK   KKsssKKKKKKKKKKKKK      ',
    '         KSSKKKKssssssssssssKsssssKK    ',
    '         KsSSSssssdsssdsssdKsssssssSK   ',
    '         KssssssdsssdsssdssKssKKKsssSK  ',
    '         KSssdsssdsssdsssdsKsKwwWKssSK  ',
    '          KSsssdsssdsssdsssKsKwWWKssSKK ',
    '          KSSdsssdsssdsssdsKsKWWWKsSKSSK',
    '           KSSsdsssdsssdsssKssKKKsSKSSNK',
    '           KdSSSssdsssdsssdSKssssSSKSKKK',
    '            KdSSSSssdsssdsSSKSssSSSdKSSK',
    '             KKdSSSSSSSSSSSSSKSSSSddyKK ',
    '               KKddSSSSSSSSyySKdddKyK   ',
    '                 KKKddddSKyyyYKKKKyK    ',
    '                    KKKKKyyyYK   KyK    ',
    '                       KyyyYK   KyK     ',
    '                       KKKKK    KyK     ',
    '             KKKKKKKKKKKKKKKKKKKKKKKK   ',
    '            KssssssssssssssssssssssssK  ',
    '            KSSSSSSSSSSSSSSSSSSSSSSSdK  ',
    '            KddddddddddddddddddddddddK  ',
    '            KKKKKKKKKKKKKKKKKKKKKKKKKK  ']


def karp():
    """A great MAGIKARP of pale stone on its block, tail in the air, its crown of a fin, tail, breast fin and whiskers gilded. 40 x 31, for the left
    end of a roof; it looks to the middle"""
    return Canvas(40, len(KARP), {**HALL, 'w': HALL['s']}).art(0, 0, KARP)


def upright(c, x, y0, y1, w=4):
    """a dark post"""
    return c.rect(x, y0, x + w - 1, y1, 'W').v_line(x, y0, y1, 'K').v_line(x + w - 1, y0, y1, 'K')


def tall_window(c, x, y, h=16):
    c.rect(x, y - 1, x + 11, y + h, 'S').h_line(x + 1, x + 10, y - 2, 's').rect(x + 1, y, x + 10, y + h - 1, 'K').rect(x + 2, y + 1, x + 9, y + h - 2, 'g')
    c.v_line(x + 5, y + 1, y + h - 2, 'W').v_line(x + 6, y + 1, y + h - 2, 'W').h_line(x + 2, x + 9, y + h // 2 - 1, 'W')
    return c.h_line(x - 1, x + 12, y + h, 's').h_line(x - 1, x + 12, y + h + 1, 'd')


def hall():
    """16 x 10 tiles, three storeys: brick below, timber and plaster on top, all roofs of copper gone green"""
    c, m = Canvas(256, 160, HALL), 255
    # the two storeys of brick
    bricks(c, 10, 96, m - 10, 159)
    for x in (10, m - 17):                                              # corner stones
        for y in range(96, 160, 8):
            w = 7 if y % 16 else 5
            a = x if x == 10 else x + 7 - w
            c.rect(a, y, a + w, y + 7, 's').h_line(a, a + w, y + 7, 'd').h_line(a, a + w, y + 6, 'S')
    c.rect(10, 120, m - 10, 126, 's').h_line(10, m - 10, 120, 'S').h_line(10, m - 10, 125, 'S').h_line(10, m - 10, 126, 'd').h_line(10, m - 10, 127, 'N')
    c.rect(10, 153, m - 10, 158, 'S').h_line(10, m - 10, 153, 's').h_line(10, m - 10, 158, 'd').h_line(10, m - 10, 159, 'K')
    for n in range(1, 15):
        x = n * 16 + 2
        if n in (1, 3, 12, 14):
            tall_window(c, x, 104, 14)
            tall_window(c, x, 136, 14)
    c.v_line(9, 97, 159, 'K').v_line(m - 9, 97, 159, 'K')
    # the third storey
    c.rect(48, 52, 207, 78, 's').rect(48, 52, 207, 57, 'd')
    for x in range(48, 208, 16):
        c.rect(x + 3, 60, x + 12, 70, 'W').rect(x + 4, 61, x + 11, 69, 'g').v_line(x + 7, 61, 69, 'W').v_line(x + 8, 61, 69, 'W').h_line(x + 4, x + 11, 65, 'W')
        upright(c, x - 1, 52, 78, 3)
    c.h_line(48, 207, 73, 'W').v_line(47, 52, 78, 'K').rect(206, 52, 208, 78, 'W').v_line(208, 52, 78, 'K')
    # its skirt of a roof over the bricks
    skirt = roof(Canvas(256, 24, HALL), 0, m, 0, 21, 44, ridge=False, start=0, bend_=1.15, phase=6)
    skirt.h_line(45, 210, 0, 'K').h_line(46, 209, 1, 'Q')
    c.paste(skirt, 0, 74)
    # the great roof
    roof(c, 24, m - 24, 25, 55, 18, phase=24)
    c.rect(38, 23, 217, 30, 'K').rect(39, 24, 216, 29, 'S').h_line(39, 216, 24, 's').h_line(39, 216, 29, 'd')
    for x in range(42, 216, 8):
        c.v_line(x, 25, 28, 'd')
    fish = karp()
    c.paste(fish, 25, 0)
    # a gable in the middle with the house's gilded star
    for y in range(19):
        a = 126 - y * 2
        c.rect(a, 31 + y, 255 - a, 31 + y, 's' if y > 5 else 'S')
        for k, i in enumerate('KKrrRRQQ'):
            c.dot(min(127, a + k), 31 + y, i)
    c.h_line(88, 127, 50, 'K')
    c.art(120, 37, ['      yy      ', '      yy      ', '     yyyY     ', ' yyyyyyyyyyyY ', '  yyyyyyyyYY  ', '    yyyyYY    ', '   yyyYYyYY   ', '   yyY  YYY   ', '  yY      YY  '])
    # the porch, like a gate
    c.rect(96, 126, 159, 158, 'N').rect(98, 128, 157, 152, 'K')
    for x in (112, 128):                                               # the double doors
        c.rect(x, 131, x + 15, 159, 'K').rect(x + 1, 132, x + 14, 159, 'W').rect(x + 3, 134, x + 12, 143, 'K').rect(x + 4, 135, x + 11, 142, 'g').v_line(x + 7, 135, 142, 'W').h_line(x + 4, x + 11, 138, 'W')
        c.box(x + 3, 146, x + 12, 157, 'K', 'W').h_line(x + 4, x + 11, 147, 'n')
    c.rect(126, 145, 126, 148, 'y').rect(129, 145, 129, 148, 'y')
    for x in (92, 104, 144, 156):                                      # its pillars on stone feet
        c.rect(x, 122, x + 7, 155, 'n').v_line(x, 122, 155, 'K').v_line(x + 7, 122, 155, 'K').v_line(x + 2, 122, 155, 'b').v_line(x + 5, 122, 155, 'N').v_line(x + 6, 122, 155, 'N')
        c.rect(x - 1, 154, x + 8, 159, 'S').h_line(x - 1, x + 8, 154, 's').h_line(x - 1, x + 8, 159, 'K')
    c.rect(88, 122, 167, 127, 'n').h_line(88, 167, 122, 'b').h_line(88, 167, 126, 'N').h_line(88, 167, 127, 'K')
    for x in (100, 151):                                               # lanterns
        c.rect(x, 128, x + 4, 135, 'K').rect(x + 1, 129, x + 3, 134, 'g').h_line(x + 1, x + 3, 134, 'Y')
    porch = roof(Canvas(256, 48, HALL), 76, 179, 6, 27, 14, ridge=True, start=.15, bend_=1.5, phase=4)
    c.paste(porch, 0, 100)
    c.rect(97, 153, 111, 158, 'S').h_line(97, 111, 153, 's').h_line(97, 111, 159, 'K')
    c.px[:, 128:] = c.px[:, :128][:, ::-1]                            # both halves alike
    return c


def banners():
    """two long blue cloths with a white mark, 256 x 160 to go over the hall"""
    c = Canvas(256, 160, KIT)
    for x in (66, 178):
        c.box(x - 1, 102, x + 12, 104, 'K', 'T').rect(x, 105, x + 11, 143, 'c').v_line(x, 105, 143, 'K').v_line(x + 11, 105, 143, 'K').v_line(x + 10, 105, 142, 'C')
        c.art(x, 141, ['KcccccccccCK', 'KcccKKccccCK', 'KccK  KcccCK', 'KKK    KKKKK'], {'_': ' '})
        c.art(x + 2, 111, ['   **   ', '   **   ', '*  **  *', ' ****** ', '  ****  ', ' **  ** ', '**    **', '*      *'])
        c.h_line(x + 2, x + 8, 126, '*').h_line(x + 2, x + 8, 129, 'C')
    return c


def put_hall(s):
    c, w, h = hall(), 16, 10
    over = {(x, y) for x in range(w) for y in range(5)}
    s.fitted('galaxy hall', [Layer(c, 'hall'), Layer(banners(), 'kit')], over=over, door=(7, 9), behaviour={(8, 9): DOOR},
             note='three storeys, two great stone MAGIKARP on its roof; both halves of the door, 7 and 8 along its foot, are doors; one walks behind its upper five rows')

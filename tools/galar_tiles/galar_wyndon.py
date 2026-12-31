"""What stands in WYNDON: brick terraces with pointed windows, the glass station, the monorail, the winged fountain; the palace hotel and the
great wheel of the park; the stadium in pink and gold. No set of its own. Bricks and stone in canvas.HOUSE's letters (galar_city.BRICK)."""
import math

from canvas import Canvas, HOUSE
from galar_castle import SHOWN, SIGNS as CASTLE_SIGNS
from galar_city import BRICK, pointed, spire, turret
from galar_houses import brickwork, chimney, flowers, roof, slates, wall
from galar_shops import clock
from galar_spa import BATH, bath, SIGNS as SPA_SIGNS

# the fountain: line, water a A B C, stone w W v V, marble 1 2 3, rim * g G
FOUNT_COLOURS = '46465a c4ecf8 8cccec 5c9cc4 44789c e8e4dc d4cec4 b0aaa4 8c8688 fcfcff d8dcec a4aac4 f4f2ec dcd8d0 c0bab4'.split()
# the monorail: line, concrete a b c d, glass g G x, red r R, white *, gold y Y, dark i, blue-grey l L
RAIL_COLOURS = '3c3c50 e4e4ec c8ccd8 a4a8bc 7c8098 c4ecf8 88c4e4 5488b4 ec6880 b83c60 ffffff f8d870 c89040 5c6078 b4d8b4'.split()
RAIL = {' ': 0, **dict(zip('KabcdgGxrR*yYil', range(1, 16)))}
SEE = {'fount': FOUNT_COLOURS, 'rail': RAIL_COLOURS}
SIGNS = {**CASTLE_SIGNS, **SPA_SIGNS}


def lancet(c, x, y, high=18, wide=8):
    """a pointed window in a ring of pale stone, a sill under it; x, y: the glass's upper left"""
    pointed(c, x, x + wide - 1, y, y + high - 1, ring=2)
    for yy in range(y, y + high):
        for xx in range(x, x + wide):
            if c.get(xx, yy) == HOUSE['K']:
                k = xx - x
                c.dot(xx, yy, '*' if k in (wide // 2 - 1, wide // 2) and yy > y + 5 or yy == y + high - 7 else 'G' if (xx - x + yy - y) % 9 > 5 or yy > y + high - 4 else 'g')
    return c.box(x - 3, y + high, x + wide + 2, y + high + 3, 'K', 't')


def terrace(sign=None, awning='e', wide=5):
    """a house of the red terraces, five wide and seven high, one beside the other: a steep gable with a pointed window, slates, two
    storeys. With a sign it is a shop. Door at 3,6"""
    c, m = Canvas(wide * 16, 112), wide * 16 - 1
    y = roof(c, 0, 12, m, 40, slates)
    chimney(c, 58, 2, 22, brickwork)
    wall(c, 0, y, m, 111, brickwork, 'tT')
    for x in range(4, 44):                                                               # the gable on the left
        top = 5 + int(abs(x - 23.5) * 1.5)
        for q in range(top, 50):
            c.dot(x, q, 'K' if q == top or x in (4, 43) else 't' if q < top + 4 else 'T' if q < top + 5 else brickwork(x, q))
    c.rect(23, 1, 24, 6, 'K').box(22, 0, 25, 3, 'K', 'e')
    lancet(c, 20, 27, 18)
    c.box(0, 72, m, 77, 'K', 't').h_line(1, m - 1, 76, 'T')
    lancet(c, 58, 51, 16)
    c.px[:72, 24:48] = c.px[:72, :24][:, ::-1]                                               # the gable's right half is the left one turned over
    if sign:
        lancet(c, 14, 53, 14), lancet(c, 28, 53, 14)
        c.box(5, 82, 43, 106, 'K', 't').box(7, 84, 41, 104, 'K', 'g').rect(8, 97, 40, 103, 'G').v_line(24, 85, 103, 'K')
        shown = SHOWN.get(sign) if sign == 'cup' else None
        if shown:
            c.art(10, 95, shown, {'x': 'T'}).art(28, 95, shown, {'x': 'T'})
        else:
            for x in (11, 18, 28, 35):
                c.rect(x, 93, x + 3, 101, awning).rect(x + 1, 89, x + 2, 92, '*')
        for x in range(3, 46):
            for j in range(9):
                c.dot(x, 76 + j, 'K' if j in (0, 8) or x in (3, 45) else '*' if x // 4 % 2 else awning)
        c.box(16, 60, 33, 75, 'K', '*').art(19, 62, SIGNS[sign])
    else:
        lancet(c, 9, 84, 18), lancet(c, 29, 84, 18)
    pointed(c, 51, 63, 84, 111, dark='e', ring=3)
    c.v_line(57, 84, 111, 'K').rect(53, 92, 55, 98, 'g').rect(59, 92, 61, 98, 'g').dot(59, 103, 't')
    return c.h_line(0, 46, 111, 'K').h_line(68, m, 111, 'K')


def tower():
    """a slim tower that ends a row of houses, three wide and nine high"""
    c = turret(Canvas(48, 144), 9, 38, 58, 143, 8, 72)
    c.box(7, 104, 40, 108, 'K', 't').h_line(8, 39, 107, 'T').box(7, 135, 40, 143, 'K', 't').h_line(8, 39, 141, 'T').h_line(8, 39, 142, 'T')
    lancet(c, 20, 114, 16)
    low = c.px[60:].copy()
    c.px[60:, 24:] = low[:, :24][:, ::-1]
    return c


def glass_station(wide=12):
    """the great station: a vault of glass and iron between two of the towers, clock over the doors; twelve wide, nine high, door 5,8 (and 6,8)"""
    c, k = Canvas(wide * 16, 144), wide * 8
    for x in range(40, k):
        u = (k - x) / (k - 40)
        top = 88 - 58 * math.sqrt(1 - u * u)
        for y in range(int(top), 92):
            r = math.hypot((k - x) / (k - 40), (88 - y) / 58)
            ang = math.degrees(math.atan2((88 - y) / 58, (k - x) / (k - 40)))
            rib = abs(ang % 18 - 9) > 8.2 or abs(r - .62) < .02 or abs(r - .33) < .025
            c.dot(x, y, 'K' if y < top + 1 or y == 75 else 't' if r > .92 else 'K' if r > .895 or rib else '*' if r > .84 and ang < 80 else 'g' if ang > 27 and int(ang // 18) % 2 or r > .62 else 'G')
    c.fill(lambda x, y: True, brickwork, (40, 92, k, 143)).box(40, 92, k, 97, 'K', 't').h_line(41, k, 96, 'T').h_line(40, k, 143, 'K')
    lancet(c, 58, 110, 20)
    c.box(k - 13, 106, k, 143, 'K', 't').box(k - 11, 109, k, 143, 'K', 'e').box(k - 9, 112, k - 2, 126, 'K', 'g').rect(k - 5, 119, k - 3, 125, 'G').box(k - 9, 130, k - 2, 139, 'K', 'e').dot(k - 3, 128, 't')
    c.mirror()
    c.paste(tower(), 0, 0).paste(tower(), c.w - 48, 0)
    c.rect(k - 14, 100, k + 13, 104, 'K').rect(k - 13, 101, k + 12, 103, 'e')
    clock(c, k - .5, 78.5, 11.5)
    return c


def beam(c, y=20):
    """the monorail's concrete beam from edge to edge of the canvas"""
    m = c.w - 1
    c.rect(0, y, m, y + 11, 'b').h_line(0, m, y, 'K').h_line(0, m, y + 1, '*').h_line(0, m, y + 2, 'a').h_line(0, m, y + 8, 'c').h_line(0, m, y + 9, 'd').h_line(0, m, y + 10, 'd').h_line(0, m, y + 11, 'K')
    for x in range(15, m + 1, 32):
        c.v_line(x, y + 2, y + 9, 'd')
    return c


def leg(c, x, y=31):
    """a pillar under it, two wide"""
    for i in range(32):
        d = abs(i - 15.5)
        for q in range(y, c.h):
            half = 14 - (q - y) if q < y + 6 else 8 if q < c.h - 5 else 11
            if d <= half:
                c.dot(x + i, q, 'K' if d > half - 1 or q == c.h - 1 else 'a' if i < 12 else 'd' if i > 20 else 'c' if i > 18 else 'b')
    return c


def monorail(car=False):
    """six wide and five high, one after the other from W to E: the beam lies over the player, the pillar stands in columns 2 and 3"""
    c = beam(leg(Canvas(96, 80, RAIL), 32), 24)
    if car:
        for x in range(2, 48):
            nose = max(0, 12 - x)
            for y in range(2 + int(nose * nose * .09), 29):
                c.dot(x, y, 'K' if y == 2 + int(nose * nose * .09) or x == 2 or y == 28 else '*' if y < 6 else 'g' if 9 < y < 17 and x < 11 else 'r' if 19 < y < 24 else 'y' if y == 18 else 'R' if y > 24 else 'c' if y == 17 else 'a')
        for x in (16, 32):
            c.box(x, 8, x + 11, 17, 'K', 'g').rect(x + 6, 11, x + 10, 16, 'G')
        c.v_line(12, 9, 17, 'K')
        c.mirror()
    return c


def monorail_stop():
    """where the car stops: six wide and five high under the same beam, a glass lift with a red band and a board that shows a car"""
    c = beam(Canvas(96, 80, RAIL), 24)
    c.box(20, 36, 75, 79, 'K', 'b').box(20, 34, 75, 41, 'K', 'r').h_line(21, 74, 40, 'R')
    for x in (24, 40, 56):
        c.box(x, 44, x + 15, 79, 'K', 'g').rect(x + 8, 52, x + 13, 77, 'G').h_line(x + 1, x + 14, 78, 'd')
    c.v_line(47, 44, 79, 'K').v_line(48, 44, 79, 'K').box(40, 44, 55, 47, 'K', 'a')
    c.box(36, 30, 59, 42, 'K', '*')
    return c.art(39, 32, ['  xxxxxxxxxxxxxx  ', ' xggxggxxggxxggx  ', ' xxxxxxxxxxxxxxx  ', ' xrrrrrrrrrrrrrx  ', '  xxxxxxxxxxxxx   ', '                  ', 'dddddddddddddddddd'])


def wing(c, sx, sy, scale=1.0):
    """a raised wing: seven feathers that fan out from the shoulder, each with its light and its shade"""
    for i, (ang, long) in enumerate(((196, 13), (182, 16), (168, 19), (154, 22), (140, 26), (127, 30), (115, 32))):
        a = math.radians(ang)
        for t in range(int(long * scale * 2)):
            q = t / 2
            x, y = sx + math.cos(a) * q, sy - math.sin(a) * q
            wide = 2.6 if q < long * scale - 3 else 1.6
            for j in range(-4, 5):
                u = j / 1.5
                if abs(u) <= wide + 1:
                    px, py = x + math.sin(a) * u, y + math.cos(a) * u
                    n = 'K' if abs(u) > wide else '1' if u < 0 else '2' if u < 1.4 else '3'
                    if n != 'K' or not c.get(int(px), int(py)):
                        c.dot(int(px), int(py), n)
    return c


def winged_statue():
    """a marble figure with raised wings on a tall foot: four wide and five high"""
    c = Canvas(64, 80, BATH)
    wing(c, 27, 34)
    for y in range(26, 62):                                                               # the robe
        half = 3.4 + max(0, y - 34) * .17 if y > 27 else 2.5
        for x in range(20, 33):
            d = abs(x - 31.5)
            if d <= half:
                c.dot(x, y, 'K' if d > half - 1 else '3' if (x + (y > 40)) % 4 == 0 and y > 36 else '1' if d > 1.5 else '2')
    for y in range(14, 27):                                                               # the head
        for x in range(24, 33):
            d = math.hypot(x - 31.5, (y - 20) * .9)
            if d <= 5.4:
                c.dot(x, y, 'K' if d > 4.4 else '1' if y < 21 else '2')
    c.box(20, 61, 32, 65, 'K', '1').box(22, 65, 32, 75, 'K', 'W').v_line(23, 66, 74, 'w').box(17, 74, 32, 79, 'K', 'w').h_line(18, 32, 78, 'v')
    return c.mirror()


def fountain():
    """seven wide and seven high: the round basin, jets into it, the winged statue in its middle; two pictures"""
    a = Canvas(112, 112, BATH).paste(bath(7, 5), 0, 32)
    b = Canvas(112, 112, BATH).paste(winged_statue(), 24, 8)
    for x0, s in ((44, -1), (67, 1)):                                                     # jets
        for t in range(20):
            x, y = x0 + s * t, 70 - int(9 * math.sin(t / 19 * math.pi * .85)) + t // 3
            b.dot(x, y, 'a').dot(x, y + 1, 'A')
    for y in range(0, a.h, 8):
        for x in range(0, a.w, 8):
            u, v = a.px[y:y + 8, x:x + 8], b.px[y:y + 8, x:x + 8]
            if v.any() and u.any() and not u.all():
                u[v > 0] = v[v > 0]
                v[:] = 0
    return a, b


def manhole():
    """an iron lid in the road; letters of WAY"""
    from galar import cobble, WAY
    c = Canvas(16, 16, WAY).fill(lambda x, y: True, lambda x, y: cobble(x, y, 255) or 'G')
    for y in range(16):
        for x in range(16):
            d = math.hypot(x - 7.5, y - 7.5)
            if d < 7:
                c.dot(x, y, 'T' if d > 6 else 'S' if d > 5 and y < 8 else 'h' if x % 4 == 1 or y % 4 == 2 else 'H')
    return c


def motor_car(paint='rRR'):
    """a small round car seen from the side, three wide and two high; letters of RAIL"""
    c, (a, b, d) = Canvas(48, 32, RAIL), paint
    for x in range(1, 47):
        if 9 <= x <= 38:
            u = (x - 23.5) / 15
            top = 4 + int(7 * abs(u) ** 4)
        else:
            top = 14 + int(((9 - x) if x < 9 else (x - 38)) ** 2 / 14)
        for y in range(top, 27):
            c.dot(x, y, 'K' if y == top or x in (1, 46) or y == 26 else a if y < top + 3 or 13 < y < 17 else d if y > 22 else b)
    for x0, x1 in ((12, 21), (25, 35)):
        c.box(x0, 7, x1, 14, 'K', 'g').rect(x0 + 5, 10, x1 - 1, 13, 'G')
    c.v_line(23, 15, 24, 'K').h_line(20, 21, 18, '*').h_line(33, 34, 18, '*').rect(2, 18, 4, 20, 'y').rect(43, 18, 45, 20, '*')
    for cx in (11.5, 36.5):
        for y in range(19, 31):
            for x in range(int(cx - 6), int(cx + 7)):
                q = math.hypot(x - cx, y - 24.5)
                if q < 5.6:
                    c.dot(x, y, 'K' if q > 2.6 else 'a' if q < 1.6 else 'c')
    return c


def black_cab():
    """the same car as a cab: black, a lamp on its roof and a pale band along the door"""
    c = motor_car('iKK').box(20, 1, 27, 5, 'K', 'y').h_line(14, 34, 18, 'c')
    return c


def advert():
    """a lit screen on two posts, three wide and three high: an ice in a cone before rays, a line of writing nobody can read; both halves alike"""
    c = Canvas(48, 48, RAIL)
    for x in (9, 36):
        c.rect(x, 32, x + 2, 46, 'd').v_line(x, 32, 46, 'K').v_line(x + 2, 32, 46, 'K').h_line(x - 1, x + 3, 47, 'K')
    c.box(0, 1, 47, 33, 'K', 'i').box(2, 3, 45, 31, 'K', 'G')
    for x in range(3, 45):
        for y in range(4, 31):
            a = math.atan2(y - 15, x - 23.5)
            c.dot(x, y, 'g' if int(abs(math.cos(a)) * 5) % 2 else 'G')
            if y > 25:
                c.dot(x, y, 'R')
            q = math.hypot(x - 23.5, (y - 11) * 1.1)
            if q < 6.6:
                c.dot(x, y, 'K' if q > 5.6 else '*' if y < 9 else 'r')
            elif 15 <= y < 26 and abs(x - 23.5) < (26 - y) * .55 + .6:
                c.dot(x, y, 'K' if abs(x - 23.5) > (26 - y) * .55 - .5 else 'Y' if (x + y) % 3 == 0 else 'y')
    for x in range(8, 40):
        if x % 8 not in (3, 4):
            c.dot(x, 28, '*').dot(x, 29, '*')
    return c


# ---- the park and the N bank --------------------------------------------------------------------------------------------------------------

# the hotel: cream stone, a copper roof gone green, gilt; canvas.HOUSE's order. The stadium: rose and gold in the same letters
PALACE_COLOURS = '483c50 a0d0b8 74b09c 508c80 386860 faf0dc ecdcc0 ccb498 a08874 c8ecf8 84b4d4 f4d478 c08c40 ffffff d8485c'.split()
ROSE_COLOURS = '4c2c50 f49cc0 e06898 b8447c 843064 fceef4 f0d4e0 d0a4bc a07494 c4ecfc 7cb4dc fce088 d0983c ffffff f8c030'.split()
WHEEL_COLOURS = '404058 fcfcff d4d8e4 a4acc0 707890 f890b0 d05080 fce080 d8a040 90d0f0 4c90c8 a4dc98 58a870 2c2c44 c8ecf8'.split()
WHEEL = {' ': 0, **dict(zip('K*wvVrRyYbBgGxs', range(1, 16)))}
SEE.update({'palace': PALACE_COLOURS, 'rose': ROSE_COLOURS, 'wheel': WHEEL_COLOURS})


def dressed(x, y):
    """smooth stone in high courses, their joints four tiles apart"""
    return 'v' if y % 16 == 15 or x % 32 == (y // 16 % 2) * 16 + 15 else 'w' if y % 16 == 0 else 'W'


def tall(c, x, y, high=16):
    """a tall window ten wide with a gilt keystone"""
    c.box(x, y, x + 9, y + high, 'K', '*').rect(x + 2, y + 2, x + 4, y + high - 2, 'g').rect(x + 5, y + 2, x + 7, y + high - 2, 'G').h_line(x + 1, x + 8, y + 6, '*').v_line(x + 5, y + 1, y + high - 1, '*')
    c.box(x - 1, y - 3, x + 10, y, 'K', 'w').rect(x + 4, y - 4, x + 5, y - 1, 't')
    return c.box(x - 1, y + high, x + 10, y + high + 3, 'K', 'w')


def ledge(c, x0, x1, y):
    return c.box(x0, y, x1, y + 6, 'K', 'w').h_line(x0 + 1, x1 - 1, y + 3, 't').h_line(x0 + 1, x1 - 1, y + 4, 'v').h_line(x0 + 1, x1 - 1, y + 5, 'V')


def mansard(c, x0, x1, y0, y1, lean=6):
    """a steep roof with a flat gilt ridge"""
    for y in range(y0, y1 + 1):
        a = int(lean * (1 - (y - y0) / (y1 - y0)) ** 2)
        for x in range(x0 + a, x1 - a + 1):
            c.dot(x, y, 'K' if x in (x0 + a, x1 - a) or y == y0 else 't' if y == y0 + 1 else 'T' if y == y0 + 2 else 'q' if x % 8 == 7 else 'r' if x % 8 == 0 else 'Q' if y > y1 - 2 else 'R')
    return c


def dome(c, cx, y0, half, y1):
    """a small ribbed dome with a gilt knob"""
    for y in range(y0, y1 + 1):
        r = half * math.sqrt(max(0, 1 - ((y1 - y) / (y1 - y0 + 1)) ** 2.4))
        for x in range(int(cx - half), int(cx + half + 2)):
            d = x - cx
            if abs(d) <= r:
                q = d / max(r, 1)
                c.dot(x, y, 'K' if abs(d) > r - 1 or y == y0 else 'Q' if min(abs(q + .5), abs(q), abs(q - .5)) < 1 / max(r, 3) else 'r' if q < -.3 else 'q' if q > .55 else 'R')
    c.rect(int(cx - .5), y0 - 6, int(cx + .5), y0, 'K')
    return c.box(int(cx - 2.5), y0 - 9, int(cx + 2.5), y0 - 4, 'K', 't')


def hood(c, k, y, half, high=10):
    """a striped awning over the doors, its right end the canvas's middle"""
    for x in range(k - half, k):
        for j in range(high):
            c.dot(x, y + j, 'K' if j in (0, high - 1) or x == k - half else '*' if (k - x) // 8 % 2 else 'e')
    return c


def doors(c, k, y0, wide=13):
    """the left half of tall double doors"""
    n = c.h - 1
    return c.box(k - wide, y0, k, n, 'K', 't').box(k - wide + 2, y0 + 2, k, n, 'K', 'e').box(k - wide + 4, y0 + 5, k - 2, y0 + 18, 'K', 'g').rect(k - 5, y0 + 11, k - 3, y0 + 17, 'G').box(k - wide + 4, y0 + 21, k - 2, n - 3, 'K', 'e')


def palace(wide=10):
    """THE ROSE OF THE RONDELANDS, ten wide and ten high: two pavilions under domes, a gilt ridge, five rows of tall windows; door 4,9 (and 5,9)"""
    c, k = Canvas(wide * 16, 160), wide * 8
    n = 159
    mansard(c, 34, k + 40, 30, 58)
    c.fill(lambda x, y: True, dressed, (36, 59, k, n))
    for y in (68, 95):
        for x in (43, 59):
            tall(c, x, y)
    ledge(c, 36, k, 56)
    c.fill(lambda x, y: True, dressed, (3, 50, 35, n)).v_line(3, 50, n, 'K').v_line(36, 50, n, 'K').v_line(35, 50, n, 'v')
    dome(c, 19.5, 18, 15.5, 45)
    ledge(c, 1, 38, 46)
    for y in (60, 87, 126):
        tall(c, 15, y, 18)
    ledge(c, 1, k, 113)
    for x in (45,):
        tall(c, x, 128, 18)
    c.box(2, 151, k, n, 'K', 'w').h_line(3, k, 156, 'v').h_line(3, k, 157, 'V').h_line(3, k, 158, 'V')
    for x in range(k - 24, k):                                                              # the middle's gable
        top = 34 + int((k - x) * .8)
        for y in range(top, 63):
            if x > k - 24 or y > 52:
                c.dot(x, y, 'K' if y == top or x == k - 24 else 't' if y < top + 3 else 'T' if y < top + 4 else dressed(x, y))
    c.rect(k - 18, 118, k, n, 'K').rect(k - 17, 119, k, n, 'v')
    doors(c, k, 124), hood(c, k, 112, 24)
    c.mirror()
    return c.art(k - 6, 47, ['   KKKKKK   ', '  KreeeerK  ', ' KeeKKKKeeK ', ' KeKeeeeKeK ', ' KeKeKKeKeK ', ' KeKKKeeKeK ', ' KeeeeeKeeK ', '  KeKKKeeK  ', '   KKKKKK   '], {'r': 'e'})


def roses():
    """a bed of roses, two wide and one high; letters of TOWN"""
    from galar import TOWN
    c = Canvas(32, 16, TOWN)
    c.box(0, 5, 31, 15, 'K', 'l')
    for x in range(1, 31):
        for y in range(3, 15):
            c.dot(x, y, 'L' if (x * 3 + y * 5) % 7 < 3 else 'l')
    c.h_line(1, 30, 2, 'K').h_line(1, 30, 15, 'K')
    for i, (x, y) in enumerate(((3, 4), (10, 7), (4, 10), (15, 4), (18, 10), (22, 6), (27, 10), (27, 3), (11, 12))):
        a, b = ('rR', '*v', 'rR')[i % 3]
        c.rect(x, y, x + 2, y + 2, a).dot(x + 2, y + 2, b).dot(x + 1, y + 1, b).dot(x + 2, y + 1, b)
    return c


def bin_():
    """a litter bin; letters of TOWN"""
    from galar import TOWN
    c = Canvas(16, 16, TOWN).box(3, 2, 12, 15, 'K', 'i').h_line(4, 11, 3, 'V').v_line(5, 6, 13, 'V').v_line(8, 6, 13, 'K').v_line(10, 6, 13, 'K')
    return c.box(2, 1, 13, 5, 'K', 'i').h_line(3, 12, 2, 'V')


def wheel():
    """the great wheel, ten wide and eleven high: twelve cabins in four colours on a white rim, two legs astride a landing"""
    c = Canvas(160, 176, WHEEL)
    cx, cy, r = 79.5, 77.5, 66
    for x0, x1 in ((79, 34),):                                                              # the legs behind
        for y in range(77, 172):
            x = 77 - (y - 77) * 40 / 95
            c.h_line(int(x), int(x) + 5, y, 'K').h_line(int(x) + 1, int(x) + 4, y, 'v').dot(int(x) + 1, y, '*').dot(int(x) + 4, y, 'V')
    for i in range(6):                                                                       # spokes
        a = math.radians(i * 30 + 15)
        for t in range(-int(r) * 2, int(r) * 2 + 1):
            x, y = cx + math.cos(a) * t / 2, cy + math.sin(a) * t / 2
            c.dot(int(x + .5), int(y + .5), 'V')
    for y in range(176):
        for x in range(160):
            d = math.hypot(x - cx, y - cy)
            for rr, wide in ((r, 2.6), (r * .72, 1.4)):
                if abs(d - rr) <= wide:
                    c.dot(x, y, 'K' if abs(d - rr) > wide - .9 and wide > 2 else ('*' if d < rr and y > cy or d > rr and y < cy else 'w') if wide > 2 else 'v')
            if d < 9:
                c.dot(x, y, 'K' if d > 8 else 'Y' if d > 5.5 else 'y')
    c.px[:, 80:] = c.px[:, :80][:, ::-1]
    for i in range(12):
        a = math.radians(i * 30)
        x, y = int(cx + math.cos(a) * r - 6.5 + .5), int(cy + math.sin(a) * r)
        l, d = ('rR', 'yY', 'bB', 'gG')[min(i, 12 - i) % 4 if i % 6 else 1] if 0 else ('rR', 'yY', 'bB', 'gG')[(abs(i - 3) if i <= 9 else 15 - i) % 4]
        c.box(x + 1, y - 3, x + 12, y + 11, 'K', l).h_line(x + 3, x + 10, y - 4, 'K').rect(x + 2, y + 8, x + 11, y + 10, d).box(x + 3, y, x + 10, y + 6, 'K', 's').h_line(x + 2, x + 11, y - 2, '*')
    c.box(28, 165, 131, 175, 'K', 'w').h_line(29, 130, 166, '*').h_line(29, 130, 173, 'v').h_line(29, 130, 174, 'V')
    c.box(66, 150, 93, 175, 'K', 'r').rect(67, 170, 92, 174, 'R').box(69, 156, 90, 167, 'K', 'x').h_line(66, 93, 153, 'K')
    for x in range(67, 93):
        c.rect(x, 151, x, 152, '*' if x // 4 % 2 else 'y')
    return c


# ---- the stadium on its hill --------------------------------------------------------------------------------------------------------------

def great_stadium(wide=22, high=13):
    """THE stadium: a round-shouldered bowl of white stone and rose, gilt ribs, pennants, a ring of light above and the gate in the middle
    under a golden ball; every bay two tiles wide. Doors `wide // 2 - 1` and `wide // 2` in the last row."""
    c, k, n = Canvas(wide * 16, high * 16), wide * 8, high * 16 - 1
    top = 48
    for y in range(20, top + 1):                                                            # the ring's far rim and its slope
        a = 176 * math.sqrt(max(0, 1 - ((top - y) / 30) ** 2)) - 14
        for x in range(int(k - a) if a > 0 else k, k):
            c.dot(x, y, 'K' if x == int(k - a) or a > 0 and 176 * math.sqrt(max(0, 1 - ((top - y + 1) / 30) ** 2)) - 14 < k - x else '*' if y < 26 else 'r' if y < 34 else 'R' if y < 42 else 'q')
    for x in range(24, k, 32):                                                              # gilt ribs over the roof
        for y in range(20, top):
            if c.get(x, y) and c.get(x + 1, y):
                c.rect(x, y, x + 1, y, 't').dot(x + 2, y, 'Q')
    body = lambda x, y: 'v' if y % 16 == 15 else 'w' if x % 32 < 4 or y % 16 == 0 else 'W'
    c.fill(lambda x, y: True, body, (3, top, k, n))
    c.v_line(3, top, n, 'K')
    for x0 in range(8, k - 24, 32):                                                         # the bays: a tall window over an arch, a pilaster of rose between
        c.box(x0 - 4, top + 6, x0 + 3, n, 'K', 'R').v_line(x0 - 3, top + 7, n, 'r').v_line(x0 + 2, top + 7, n, 'q')
        x = x0 + 8
        for y in range(68, 114):
            for i in range(17):
                r = math.hypot(i - 8, max(0, 77 - y))
                if r <= 8.6:
                    c.dot(x + i, y, 'K' if r > 7.5 or i in (0, 16) or y == 113 else 't' if r > 6 or i in (1, 15) or y > 110 else 'K' if i == 8 or y % 12 == 6 else 'g' if (i + y) % 24 < 9 else 'G')
        for y in range(134, n - 7):
            for i in range(17):
                r = math.hypot(i - 8, max(0, 143 - y))
                if r <= 8.6:
                    c.dot(x + i, y, 'K' if r > 7.5 or i in (0, 16) else 'v' if r > 6 or i in (1, 15) else 'Q')
    ledge(c, 1, k, top)
    for y in (118,):
        ledge(c, 1, k, y), c.box(1, y + 7, k, y + 11, 'K', 'R').h_line(2, k, y + 8, 'r')
    c.box(1, n - 8, k, n, 'K', 'w').h_line(2, k, n - 4, 'v').h_line(2, k, n - 3, 'V').h_line(2, k, n - 2, 'V').h_line(2, k, n - 1, 'V')
    gx = k - 44                                                                             # the gate's block, higher than the rest
    c.fill(lambda x, y: True, lambda x, y: 'r' if x - gx < 6 else 'q' if y % 16 == 15 or x % 16 == 15 and 0 else 'R', (gx, 36, k, n)).v_line(gx, 36, n, 'K').v_line(gx + 13, 40, n, 'K').v_line(gx + 12, 40, n, 'q')
    for x in range(gx - 2, k):                                                              # its curved gable
        t = 34 - int(24 * math.cos((k - x) / 46 * math.pi / 2) ** .8)
        for y in range(t, 44):
            c.dot(x, y, 'K' if y == t or x == gx - 2 else 't' if y < t + 3 else 'T' if y < t + 4 else 'R' if y < t + 8 else 'w')
    ledge(c, gx - 2, k, 40)
    for y in range(50, 116):                                                                # the great window, a fan of glass
        for x in range(gx + 14, k):
            d = math.hypot(x - k + .5, max(0, 80 - y))
            if d <= 29:
                c.dot(x, y, 'K' if d > 28 or y == 115 else 't' if d > 25 else 'T' if d > 24 else 'K' if y < 80 and min(abs(math.degrees(math.atan2(k - .5 - x, 80 - y)) - a) for a in (0, 30, 60)) < 1.6 or y >= 80 and ((k - x) % 12 == 0 or y % 12 == 8) else 'g' if 0 <= x - k + 30 + y - 92 < 12 else 'G')
    c.fill(lambda x, y: True, lambda x, y: 'w' if y % 16 else 'v', (gx + 13, 116, k, n)).v_line(gx + 13, 116, n, 'K')
    c.box(gx - 2, 118, k, 128, 'K', 't').h_line(gx - 1, k, 119, 'e').h_line(gx - 1, k, 126, 'T').h_line(gx - 1, k, 127, 'T')
    c.box(k - 26, 136, k, n, 'K', 't').box(k - 24, 138, k, n, 'K', 'g')
    for x in range(k - 23, k):
        for y in range(139, n + 1):
            c.dot(x, y, 'K' if x in (k - 12, k - 1) or y in (152,) else 'g' if 0 <= (x - k + 24 + y - 158) % 44 < 9 else 'G')
    c.mirror()
    for x in (7, 71, 135, c.w - 136, c.w - 72, c.w - 8):                                    # pennants on the rim, all in one wind
        d = min(x, c.w - 1 - x)
        y0 = 4 if d > 100 else 8 if d > 7 else 24
        c.v_line(x, y0, top, 'K').v_line(x + 1, y0, top, 't')
        for i in range(14 if x < c.w - 8 else 6):
            j = i // 2
            c.v_line(x + 2 + i, y0 + 1 + j, y0 + 13 - j, 'q' if i % 6 > 3 else 'R').dot(x + 2 + i, y0 + j, 'K').dot(x + 2 + i, y0 + 14 - j, 'K')
    for y in range(-15, 16):                                                                # the golden ball
        for x in range(-15, 16):
            d = math.hypot(x, y)
            if d <= 15:
                c.dot(k + x, 26 + y, 'K' if d > 14 or abs(y) < 2 and d > 5 or 5 >= d > 4 else '*' if d <= 4 else ('e' if x + y < -8 else 't' if x + y < 9 else 'T') if y < 0 else ('*' if x + y < 6 else 'w' if x + y < 14 else 'v'))
    return c


def broad_steps(s, c='S'):
    """steps of pink stone between cheeks, as wide as one likes; letters of canvas.HOUSE"""
    from grounds import letter
    from canvas import HOUSE

    def draw(x, y, near):
        if not near & 8 and x < 8:
            return 'K' if x in (0, 7) else '*' if x == 1 else 'w' if x < 5 else 'v'
        if not near & 2 and x > 7:
            return 'K' if x in (8, 15) else '*' if x == 9 else 'w' if x < 13 else 'v'
        return ('*', 'w', 'W', 'v')[y % 4] if y % 8 < 4 else ('*', 'r', 'R', 'q')[y % 4]
    s.letters[c] = letter(s, 'broad steps of rose stone', 'rose', HOUSE, draw, level=0, ground=None)


def terrace_wall(s, c='B'):
    """the wall that holds the hill, two or three rows high beside the broad steps"""
    from grounds import letter

    def draw(x, y, near):
        if not near & 1 and y < 7:
            return 'K' if y in (0, 6) else '*' if y == 1 else 'w' if y < 4 else 't' if y == 4 else 'v'
        if not near & 4 and y > 11:
            return 'K' if y == 15 else 'V' if y > 13 else 'w' if y == 12 else 'v'
        if x == 0 and not near & 8 or x == 15 and not near & 2:
            return 'K'
        return 'v' if y % 8 == 7 or x == (3 if y < 8 else 11) else 'w' if y % 8 == 0 else 'W'
    s.letters[c] = letter(s, "the hill's wall", 'rose', HOUSE, draw, ground=None, solid=True)

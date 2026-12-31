"""HALL OF ORIGIN: one round plate of bluish glassy light in black and gold, signs in its rim, a stair of light, and nothing round it. One bank, `origin`."""
import math

from build import Layer
from canvas import Canvas
from hisui import E, LETTERS, W, around

ORIGIN = {' ': 0, 'K': 1, 'n': 2, 'm': 3, 'O': 4, 'Y': 5, 'y': 6, '1': 7, '2': 8, '3': 9, '4': 10, '5': 11, '6': 12, 'w': 13, 'h': 14, 'H': 15}
# K the black round it, n m the dark band, O Y y gold, 1..6 w the light in the glass from deep to white, h H the shine on the black
ORIGIN_COLOURS = '08080e 161630 28284c 8c6424 d8a83c fcecac 24489c 3468bc 4c8cd8 70b0ec 9cd4f8 d0f0fc ffffff 0e1430 1a2a64'.split()
LETTERS['origin'] = ORIGIN
HALVES = (                                                                       # signs of our own, thirteen wide, their left halves with the middle
    '...ffff ..ff... .ff.... .ff..ff .ff..ff .ff.... ..ff... ...fff. ....ff. ....... ffff... ffff.ff .....ff',
    'ff....f ff...ff ff..fff ff..ff. ffffff. .ffff.. ....... .....ff ..fffff ..ff... ..ff.ff ..ff.ff .......',
    '.....ff ....fff ...ff.. ..ff... .ff..ff ff..fff ff.ff.. ff.ff.. ff..fff .ff..ff ..ff... ...ff.. ....ff.',
    'fffffff fffffff ff..... ff.ffff ff.ffff ff.ff.. ....... ff.ff.. ff.ffff ff.ffff ff..... fffffff .ffffff',
    '.....ff ....fff ....ff. ff..ff. ff..fff fff..ff .ffffff ..fffff ....... ff...ff fff.fff .fffff. ..fff..',
    'ff.ffff ff.ffff ff..... ffff... .ffff.. ...ff.. ff.ff.f ff.ff.f ...ff.. .ffff.. ffff... ff..fff ff..fff',
)


def off(v, k, turn=0.):
    """how far (as an angle) the direction v is from the next of k rays"""
    return abs(((v + turn) * k / math.tau + .5) % 1 - .5) * math.tau / k


def pane(d, v):
    """the glass: rings of panes round the middle, every second one lighter, each with a bright inner edge"""
    for a, b, k, turn, one, two in ((100, 136, 32, 0, '1', '2'), (62, 100, 16, 0, '2', '3'), (30, 62, 16, math.tau / 32, '3', '4')):
        if a <= d < b:
            odd = int(((v + turn) * k / math.tau) % 2)
            ink = two if odd else one
            up = {'1': '2', '2': '3', '3': '4', '4': '5', '5': '6'}
            if off(v, k, turn) * d < .7:
                return up[up[ink]] if not odd else up[ink]
            shine = (d - a) / (b - a)
            return up[up[ink]] if d < a + 1.5 else up[ink] if .30 < shine < .46 or .54 < shine < .60 else ink
    return '5' if d < 138 or d > 143 else '4'


def star(d, v):
    """a star of eight points inlaid in the glass, black with golden edges: four long, four short"""
    for k, turn, a, b, wide in ((4, 0, 34, 134, .15), (4, math.pi / 4, 34, 98, .15)):
        if a < d < b:
            q, w = off(v, k, turn) * d, (b - d) * wide + .6
            if q < w:
                return 'O' if q > w - 1 else 'Y' if q > w - 2.2 else 'n' if q > .8 or w < 4 else 'Y'
    return None


def plate(wide=23):
    """the round plate of light, wide x wide, flat (~: the panes and the signs). Its quarters are alike"""
    n = wide * 8
    c, r = Canvas(n * 2, n * 2, ORIGIN), n - 5
    for y in range(n):
        for x in range(n):
            a, b = n - .5 - x, n - .5 - y
            d, v = math.hypot(a, b), math.atan2(b, a)
            e = r - d
            if e < -4.5:
                continue
            c.dot(x, y, 'h' if e < -2 else 'H' if e < 0 else 'O' if e < 1 else 'y' if e < 2 else 'Y' if e < 5 else 'O' if e < 6 else 'm' if e < 7 else 'n' if e < 28
                  else 'O' if e < 29 else 'Y' if e < 31 else 'y' if e < 32 else 'O' if e < 33 else star(d, v) or pane(d, v))
            if 29 < d < 34:
                c.dot(x, y, 'O' if d < 30 or d > 33 else 'Y')
            elif d <= 29:
                c.dot(x, y, 'O' if 18 < d < 19 else 'Y' if 19 <= d < 20.5 else 'w' if d < 9 else '6' if d < 18 else '4' if off(v, 8) * d < 1.2 else '5')
    for k in range(6):                                                          # the signs in the dark band
        v = (k + .5) * math.pi / 12
        x0, y0 = round(n - (r - 17.5) * math.cos(v) - 6.5), round(n - (r - 17.5) * math.sin(v) - 6.5)
        for j, row in enumerate(HALVES[k].split()):
            for i, q in enumerate(row + row[-2::-1]):
                if q == 'f':
                    c.dot(x0 + i, y0 + j, '6' if j < 7 else '5')
    for k in range(7):                                                          # a golden stud between two signs
        v = k * math.pi / 12
        x0, y0 = min(n - 1, round(n - (r - 17.5) * math.cos(v))), min(n - 1, round(n - (r - 17.5) * math.sin(v)))
        for j in range(-3, 4):
            for i in range(-3, 4):
                if abs(i) + abs(j) < 4 and x0 + i < n and y0 + j < n:
                    c.dot(x0 + i, y0 + j, 'O' if abs(i) + abs(j) == 3 else 'Y' if i + j > 0 else 'y')
    c.px[:, n:] = c.px[:, n - 1::-1]
    c.px[n:] = c.px[n - 1::-1]
    for y in range(n + r, n * 2):                                                # the uppermost step, right against the rim
        for x in range(n - 21, n + 21):
            if c.get(x, y) in (0, ORIGIN['h'], ORIGIN['H']):
                c.dot(x, y, 'w' if y < n + r + 2 else '6' if y < n + r + 4 else '4')
    return c


def steps(near, fade=0):
    """the stair of light: two steps a tile; at its lower end it thins out into the black (`fade` 1 and 2 of three)"""
    c = Canvas(16, 16, ORIGIN).rect(0, 0, 15, 15, 'K')
    for y0 in (0, 8):
        end = fade
        for k, ink in enumerate('w6655433' if not end else '65544332' if end == 1 and y0 == 0 else '54433221' if end == 1 or y0 == 0 else '2211HHhh'):
            c.h_line(0, 15, y0 + k, ink)
        for side, x in ((W, 0), (E, 15)):
            if not near & side:
                d = 1 if x == 0 else -1
                c.v_line(x, y0, y0 + 7, 'h').v_line(x + d, y0, y0 + 7, 'H').v_line(x + 2 * d, y0, y0 + 7, 'H' if end else '3')
    return c


def put_hall(s, wide=23):
    dark = Canvas(16, 16, ORIGIN).rect(0, 0, 15, 15, 'K')
    i = s.cell([Layer(dark, 'origin')], 0, 0, None, False, 0)
    s.grounds['black'] = s.meta[i - 512][:4]
    s.letters['O'] = {'name': 'the black round the plate, nothing in it', 'solid': True, 'fill': [i], 'joins': 'L'}
    s.letters['L'] = {'name': 'stair of light (~), three wide, any length; the stamp of its foot ends it', **around(lambda near: s.cell([Layer(steps(near), 'origin')], 0, 0, None, False, 0))}
    c, r = plate(wide), wide * 8 - 5
    n = wide * 8
    inside = lambda x, y: math.hypot(n - .5 - x, n - .5 - y) <= r
    share = {(X, Y): sum(inside(X * 16 + x, Y * 16 + y) for y in range(16) for x in range(16)) for X in range(wide) for Y in range(wide)}
    s.fitted('round plate of light (~)', [Layer(c, 'origin')], lambda x, y: 'black', walk={q for q, k in share.items() if k > 150}, on=0,
             note='on `O`; `L` begins right under the middle of its S rim')
    s.things['round plate of light (~)']['on'] = 1
    foot = Canvas(48, 32, ORIGIN)
    for x, near in enumerate((255 - W, 255, 255 - E)):
        foot.paste(steps(near, 1), x * 16, 0).paste(steps(near, 2), x * 16, 16)
    six = {(x, y) for x in range(3) for y in (0, 1)}
    s.fitted('foot of the stair of light (~)', [Layer(foot, 'origin')], lambda x, y: 'black', walk=six, behaviour={(x, 1): 0x65 for x in range(3)}, on=0, note='the S end of `L`: one leaves by its lower row, southward')
    s.things['foot of the stair of light (~)'].update(on=1, doors=[[x, 1] for x in range(3)])

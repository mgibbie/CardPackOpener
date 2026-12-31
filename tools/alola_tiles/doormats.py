"""The mat before a way out, two wide, in the colours of its hall: Building's own one is orange everywhere. Same name, same behaviour (0x65, walk down)."""
from build import Layer
from canvas import Canvas

OUT = 0x65
MATS = {                                                       # rim, field, stripes; "bright": a sill of light instead of cloth, "torn": old and frayed
    'Aether': ('2c5c9c', 'f0f8fc', '58a8e8'), 'AetherHome': ('2c5c9c', 'f0f8fc', '58a8e8'), 'AetherLab': ('244468', 'e4ecf0', '48a0d8'),
    'Battletree': ('2c4c2c', '6c9c50', 'd8e0a0'), 'Deadmart': ('282830', '605c68', '888490', 'torn'), 'Fourhalls': ('303048', '6870a0', 'd8d8e8'),
    'GlassPark': ('285048', '58a088', 'd8f0d8'), 'Mansion': ('481c28', 'a83040', 'e8c068'), 'MegaloHall': ('3c68c8', 'ffffff', 'a8d8ff', 'bright'),
    'Megamart': ('204060', '3880b8', 'f0f0f0'), 'Recycling': ('2c3438', '586870', 'e0c040'), 'Rocketcastle': ('281828', '782838', 'c8c0c8'), 'Rockethalls': ('281828', '782838', 'c8c0c8'),
    'Rocketrooms': ('281828', '782838', 'c8c0c8'), 'Royaldome': ('40204c', '9040a0', 'f0d070'), 'Ruin': ('403c40', 'a49478', 'd8c8a0'),
    'Shadycenter': ('201c30', '504468', '8878a0', 'torn'), 'Shadyhouse': ('201c30', '584060', '907898', 'torn'), 'Shadyrooms': ('201c30', '584060', '907898', 'torn'),
    'Skythrone': ('384878', '6888c8', 'f0e0a0'), 'Stardome': ('181c44', '38489c', 'f0d878'), 'Stargaze': ('181c44', '38489c', 'f0d878'),
    'Summit': ('28405c', '5890b8', 'f0f8fc'), 'Turbines': ('303438', '606870', 'e8c848'),
}


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[k:k + 2], 16) for k in (0, 2, 4))


def nearest(s, looks):
    """(bank, colour numbers) of the palette in which these colours come out truest"""
    best = None
    for bank, colours in s.colours.items():
        picks = [min((sum((a - b) ** 2 for a, b in zip(rgb(c), rgb(look))), n + 1) for n, c in enumerate(colours)) for look in looks]
        miss = sum(d for d, _ in picks) + 4000 * (len(looks) - len({n for _, n in picks}))
        if best is None or miss < best[0]:
            best = miss, bank, [n for _, n in picks]
    return best[1:]


def mat(kind=''):
    c = Canvas(32, 16, {' ': 0, 'r': 1, 'f': 2, 's': 3})
    if kind == 'bright':
        for x in range(32):
            for y in range(16):
                d = min(x, 31 - x)
                if d + max(0, 5 - y) * 2 > 5 and y > 1:
                    c.dot(x, y, 'f' if y > 10 and d > 5 else 's' if y > 6 and (y > 8 or (x + y) % 2) and d > 2 else 'r' if y > 4 or (x + y) % 2 else ' ')
        return c
    for x in range(1, 31):
        for y in range(1, 15):
            e = min(x - 1, 30 - x, y - 1, 14 - y)
            if min(x - 1, 30 - x) + min(y - 1, 14 - y) < 2:
                continue
            c.dot(x, y, 'r' if e == 0 or min(x - 1, 30 - x) + min(y - 1, 14 - y) == 2 else 's' if e == 2 else 'f')
    for x in range(6, 26, 4):                                  # a woven row of lozenges
        for dx, dy in ((0, 7), (1, 6), (1, 8), (2, 7)):
            c.dot(x + dx, dy, 's')
    if kind == 'torn':
        for x, y in ((1, 5), (1, 6), (2, 6), (14, 14), (15, 14), (15, 13), (16, 14), (29, 2), (28, 1), (29, 1), (30, 3), (30, 11), (7, 1), (22, 9), (23, 9), (22, 10), (23, 10), (9, 5)):
            c.dot(x, y, ' ')
    return c


def lay(s):
    look = MATS.get(s.name.replace('gTileset_Alola', ''))
    if not look or 'floor' not in s.grounds or s.things.get('mat', {}).get('ids') != [[6, 7]]:
        return
    bank, (r, f, t) = nearest(s, look[:3])
    c = mat(look[3] if len(look) > 3 else '')
    px = c.px.copy()
    for a, b in ((1, r), (2, f), (3, t)):
        c.px[px == a] = b
    s.things['mat'] = {'ids': [[s.cell([Layer(c, bank)], x, 0, s.grounds['floor'], False, OUT) for x in range(2)]], 'solid': [[0, 0]], 'elevation': [[0, 0]], 'doors': [[0, 0], [1, 0]]}

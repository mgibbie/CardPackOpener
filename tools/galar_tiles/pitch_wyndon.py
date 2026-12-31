"""GalarPitchWyndon: the great pitch of WYNDON, in pink and gold; drawn in galar_stadium.py, with three things of its own."""
from galar_inside import ellipse
from galar_stadium import EMBLEMS, build, rim


def light(s, gold):
    """a round of coloured light that lies on the track, four by three: the track's own specks go on in it"""
    out, in_, speck, bright = 'GHgh' if gold else 'ABab'
    c = s.paper(4, 3, 'glow')
    far = lambda x, y: ((x - 31.5) / 31) ** 2 + ((y - 23.5) / 22.5) ** 2
    dot = lambda x, y: rim(x % 16, y % 16) != 'c'
    return c.fill(lambda x, y: far(x, y) <= 1, lambda x, y: (bright if dot(x, y) else in_) if far(x, y) < .5 else speck if dot(x, y) else out)


def crown_arch(s, kind):
    """a golden arch with the crown of the League over the mouth of the tunnel, seven wide and six high"""
    c = s.paper(7, 6, 'flag')
    mx = 55.5
    ring = lambda r0, r1: (lambda x, y: r0 <= ((x - mx) ** 2 + (y - 60) ** 2) ** .5 < r1 and y <= 60 or r0 <= abs(x - mx) < r1 and y > 60)
    c.fill(ring(26, 50), 'K').fill(ring(27, 49), 'm').fill(ring(27, 30), 'P').fill(ring(28, 29), 'y').fill(ring(46, 49), 'P').fill(ring(47, 48), 'y')
    c.fill(lambda x, y: ring(33, 44)(x, y) and int(((x - mx) + y) // 7) % 2 == 0, 'd')
    for x in (4, 81):
        c.box(x, 84, x + 26, 95, 'K', 'p').rect(x + 1, 85, x + 25, 86, 'o').rect(x + 1, 93, x + 25, 94, 'P')
    c.fill(lambda x, y: ((x - mx) / 15) ** 2 + ((y - 15) / 14.6) ** 2 <= 1, 'K').fill(lambda x, y: ((x - mx) / 14) ** 2 + ((y - 15) / 13.6) ** 2 <= 1, 'p').fill(lambda x, y: ((x - mx) / 12) ** 2 + ((y - 15) / 11.6) ** 2 <= 1, '*')
    return c.art(49, 9, EMBLEMS[kind])


def make(general):
    del general
    s, notes = build('Pitch', 'Wyndon', {'glow': 'A 94709c B c088b0 a a884ac b dcaccc G 9c8c80 H c8b48c g b0a08c h e4d4a4'})
    s.put('arch of the League', crown_arch(s, 'crown'), ['stand'], rows=['top'] * 4 + ['mid', 'low'], solid=[[1] * 7] * 4 + [[1, 1, 0, 0, 0, 1, 1]] * 2, shadow=False)
    s.put('pink light', light(s, False), ['track'], rows=['open'] * 3, free=3, shadow=False)
    s.put('golden light', light(s, True), ['track'], rows=['open'] * 3, free=3, shadow=False)
    return s, notes + " Only here: 'arch of the League' 7x6 (its last two rows on the wall W, its opening of three columns is laid before the tunnel), 'pink light' and 'golden light' 4x3 on the track, walked on."

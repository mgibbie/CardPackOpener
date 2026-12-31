"""Practice sample: MicaSurvivor's hit ('impact' in micasurvivor/js/entities/vfx.js: today 2 frames of a small cross, blown
up to 6.5 times its size by the big moves) and a fire burst, as strips with a time for each frame. Not used by the game.

  python tools/pixel_samples/hit_burst.py <hit.png> <fire.png>      prints each strip's frame times, in 1/60 s
"""
import math
import random
import sys
from PIL import Image

rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
# the game's own five steps: outline, dark, middle, light, white (vfx.js PAL)
NORMAL = [rgb(c) for c in ('3e3834', '7a7068', 'c4bcb0', 'ece6dc', 'ffffff')]
FIRE = [rgb(c) for c in ('6b1200', 'b8300a', 'ff6a1f', 'ffb22e', 'fff2a0')]
SMOKE = [rgb(c) for c in ('2e2430', '4a3c46', '6e5c60')]


def strip(w, frames):
    im = Image.new('RGBA', (w * len(frames), w), (0, 0, 0, 0))
    for i, fr in enumerate(frames):
        for (x, y), c in fr.items():
            if 0 <= x < w and 0 <= y < w:
                im.putpixel((i * w + x, y), c)
    return im


def disc(cx, cy, r):
    n = math.ceil(r) + 1
    return {(x, y) for x in range(int(cx) - n, int(cx) + n + 1) for y in range(int(cy) - n, int(cy) + n + 1) if math.hypot(x - cx, y - cy) <= r}


def dart(cx, cy, a, r0, r1, half):
    """A tapering spike along angle a from r0 to r1: widest a third of the way along, sharp at both ends."""
    out = set()
    for x in range(int(cx - r1) - 2, int(cx + r1) + 3):
        for y in range(int(cy - r1) - 2, int(cy + r1) + 3):
            u = (x - cx) * math.cos(a) + (y - cy) * math.sin(a)
            v = abs(-(x - cx) * math.sin(a) + (y - cy) * math.cos(a))
            if r0 <= u <= r1:
                k = (u - r0) / max(1e-6, r1 - r0)
                if v <= half * min(1, k * 3 if r0 else 1) * (1 - k) + .3:
                    out.add((x, y))
    return out


def rim(s, c):
    """A one pixel edge of colour c round the shape."""
    return {(x + a, y + b): c for x, y in s for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (x + a, y + b) not in s}


def hit(P):
    """24 x 24. Uneven on purpose: long spikes along one slant, short ones across it, so it has a direction."""
    c = 11.5
    arms = [(-.62, 11.5), (2.52, 10.5), (.95, 7.5), (-2.15, 7), (.2, 6), (3.3, 5.5), (1.75, 5), (-1.4, 5.5)]
    fr = []
    f = dict.fromkeys(disc(c, c, 4.4), P[4])                                     # 1 a solid white pop, already half its size
    f.update(rim(set(f), P[3]))
    fr.append(f)
    s = set().union(disc(c, c, 3.2), *(dart(c, c, a, 0, r + .5, 2.4) for a, r in arms))  # 2 the biggest frame: all spikes out
    fr.append({**rim(s, P[2]), **dict.fromkeys(s, P[4])})
    s = set().union(disc(c, c, 5), *(dart(c, c, a, 0, r * .9, 2) for a, r in arms))   # 3 it hollows from the inside
    hole = disc(c + .5, c - .5, 3.6)
    f = {q: P[3] for q in s - hole}
    f.update({q: P[4] for a, r in arms[:4] for q in dart(c, c, a, 4, r * .9, 1.4) if q in f})
    f.update({q: v for q, v in rim(s, P[1]).items()})
    fr.append(f)
    f = {}                                                                         # 4 only the spikes, loose, flying out
    for a, r in arms[:6]:
        d = dart(c, c, a, r * .62, r * 1.02, 1.6)
        f.update({**rim(d, P[1]), **{q: v for q, v in f.items()}})
        f.update(dict.fromkeys(d, P[3]))
    fr.append(f)
    f = {}                                                                         # 5 chips, smaller, darker
    for a, r in arms[:5]:
        x, y = round(c + math.cos(a) * r * .95), round(c + math.sin(a) * r * .95)
        f.update({(x, y): P[2], (x + 1, y): P[2], (x, y + 1): P[1], (x + 1, y + 1): P[1]})
    fr.append(f)
    return strip(24, fr), [2, 3, 3, 4, 5]


def fire():
    """40 x 40: flash, ball, the ball torn open, then smoke that breaks up and SHRINKS (it never fades)."""
    c, P, rnd = 19.5, FIRE, random.Random(7)
    lumps = [(a + rnd.uniform(-.25, .25), rnd.uniform(.75, 1.12)) for a in [k * math.tau / 9 for k in range(9)]]
    at = lambda a, d: (c + math.cos(a) * d, c + math.sin(a) * d)
    fr = []
    f = {**rim(disc(c, c, 6), P[3]), **dict.fromkeys(disc(c, c, 6), P[4])}
    fr.append(f)

    def ball(R, lump, white, tear=0, up=0.0):
        s = set().union(disc(c, c - up, R * .8), *(disc(at(a, R * .75 * k)[0], at(a, R * .75 * k)[1] - up, lump * k) for a, k in lumps))
        f = dict.fromkeys(s, P[2])
        for a, k in lumps:                       # each lump is lit from the hot middle and dark at its own far side
            x, y = at(a, R * .68 * k)
            f.update({q: P[3] for q in disc(x, y - up, lump * k * .62) if q in s})
        for a, k in lumps:
            x, y = at(a, R * .75 * k + lump * .8)
            f.update({q: P[1] for q in disc(x, y - up + 1, lump * .5) if q in s})
        f.update(dict.fromkeys(disc(c, c - up, white), P[4]))
        for a, k in lumps[:tear]:
            x, y = at(a + .35, R * .55)
            for q in disc(x, y - up, 2.6 + k):
                f.pop(q, None)
        f = {q: v for q, v in f.items()}
        return {**rim(set(f), P[0]), **f}
    fr.append(ball(11, 4.6, 7))
    fr.append(ball(14, 5.4, 6))
    f = ball(15, 5, 0, 0, 1)                      # hollow: smoke shows in the middle, the fire is a torn ring
    mid = set().union(disc(c, c - 1, 6), *(disc(at(a, 6 * k)[0], at(a, 6 * k)[1] - 1, 4 * k) for a, k in lumps[::2]))
    f.update({q: SMOKE[1] for q in mid})
    f.update({q: SMOKE[0] for q in mid if (q[0], q[1] + 1) not in mid or (q[0] + 1, q[1]) not in mid})
    f.update({q: SMOKE[2] for a, k in lumps[::2] for q in disc(at(a, 6 * k)[0] - 1, at(a, 6 * k)[1] - 2, 2.4 * k) if q in mid})
    fr.append(f)
    order = [lumps[i] for i in (0, 4, 7, 2, 5, 8, 3, 6, 1)]         # (so that what is left stays spread round the middle)
    for dist, size, up, n in ((11.5, 5, 1, 9), (12.5, 3.7, 2, 8), (13, 2.3, 4, 6), (13, 1.3, 5, 4)):     # puffs part, rise and shrink
        f = {}
        for i, (a, k) in enumerate(order[:n]):
            x, y = at(a, dist * (.62 if i % 3 == 1 else 1) * k * .95)          # (some hang back: a cloud, not a ring)
            d = disc(x, y - up, size * k)
            f.update({q: v for q, v in rim(d, SMOKE[0]).items() if q not in f})
            f.update(dict.fromkeys(d, SMOKE[1]))
            f.update({q: SMOKE[2] for q in disc(x - size * .25, y - up - size * .3, size * k * .6) if q in d})
            if size > 3 and i % 3 == 0:           # the last of the heat, on the under side
                f.update({q: P[2] for q in disc(x, y - up + size * .55, size * .5) if q in d})
        fr.append(f)
    return strip(40, fr), [2, 3, 4, 4, 5, 6, 6, 6]


if __name__ == '__main__':
    for (im, t), out in zip((hit(NORMAL), fire()), sys.argv[1:]):
        im.save(out)
        print(out, 'frames', len(t), 'times', t, 'total %d ms' % (sum(t) * 1000 / 60))

"""Soft edges for things that have none: light, mist, haze, deep water. A pixel is in or out by a fixed pattern of sixteen steps, so that
two colours of a bank melt into each other without a third."""
STEPS = (0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5)


def grain(x, y):
    """-.5 to .5, a different number for each pixel of a 4 x 4 square"""
    return (STEPS[(y % 4) * 4 + x % 4] + .5) / 16 - .5


def past(d, at, wide, x, y):
    """is a pixel past the line d = at, when that line is a band `wide` pixels broad in which more and more of them are"""
    return d + grain(x, y) * wide >= at


def tone(v, tones, x, y):
    """one of `tones` for v between 0 (the first) and 1 (the last), melting into each other"""
    k = v * (len(tones) - 1) + grain(x, y) * .9
    return tones[max(0, min(len(tones) - 1, round(k)))]
